// Nicosia through time: immersive 3D city (piece F, first cut).
// three.js from CDN via the import map in city.html. No build step.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { AOPass } from './film/ao.js?v=2612260142';
import { buildStadium, STADIUM_GROUND } from './film/stadium.js?v=2612260142';
import { buildAqueduct } from './film/aqueduct.js?v=2612260142';
import { buildDetails } from './film/details.js?v=2612260142'; // round 42: marble front, entrance tower, Liberty Monument after photographs
import { planBuilder, PLANS } from './film/plans.js?v=2612260142'; // round 31: the large monuments from their own plans
import { buildSuk, SUK_GROUND } from './film/suk.js?v=2612260142';
import { buildTownHall } from './film/townhall.js?v=2612260142';
import { OTTOMAN, ottomanBuilder } from './film/ottoman.js?v=2612260142';
import { buildEleftheria, squareModel, SQ_F, SQUARE_GROUND } from './film/eleftheria.js?v=2612260142';
import { buildDemarcheion } from './film/demarcheion.js?v=2612260142';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { makeWorld } from './film/fields.js?v=2612260142';
import { buildTerrain, patchTerrain } from './film/terrain.js?v=2612260142';
import { nameAt } from './film/names.js?v=2612260142'; // round 19: names by period
import { GATE_FRAMES, earthBank } from './film/gates.js?v=2612260142';
import { buildRamparts, addBridge, addCauseway, cutPiece as cutPieceXY } from './film/ramparts.js?v=2612260142';
import { T_BRITISH, T_ASPHALT, T_VENICE as T_VEN, HOUSE_THIN_SHARE, THIN_NOTE, STREET_WIDTH_EARTH, STREET_WIDTH_OUT, stableHash, landmarkModel, earlyWallClass, roadGrid, longMarket } from './film/period.js?v=2612260142';
import { earthRibbon, splitRuns } from './film/streets.js?v=2612260142';
import { buildPlots, buildRuin, wallBox, oldGardens } from './film/gardens.js?v=2612260142';
import { buildBazaar } from './film/bazaar.js?v=2612260142';
import { buildMonument, MONUMENT_MIN } from './film/monuments.js?v=2612260142';
import { worshipBuilder, WORSHIP } from './film/worship.js?v=2612260142'; // round 23: churches and mosques one by one, from the air photo of 2014 and the survey
import { buildMoatFill } from './film/moatfill.js?v=2612260142';
import { landmarkHtml, voiceFor, voiceHtml, sourcesHtml } from './film/evidence.js?v=2612260142';
import { buildWater } from './film/water.js?v=2612260142';
import { buildScatter, F as SCAT_F } from './film/scatter.js?v=2612260142';
import { createHorizon } from './film/horizon.js?v=2612260142';
let warm9 = null; const T9 = (l, f) => { if (!window.__ops) return f(); const t = performance.now(), r = f(), d = performance.now() - t; if (d > 20) window.__ops.push([Math.round(t), l, Math.round(d)]); return r; }; window.__T9 = T9; /* film edition, for the tests: which part of a frame took long (only while window.__ops is an array) */
import { createTrees } from './film/trees.js?v=2612260142';
import { createLife, LIFE_NOTE } from './film/life.js?v=2612260142';
import { AGE_COMMON, AGE_SHUTTER, AGE_EXTRAS, AGE_WALL_BEGIN, AGE_WALL_END, AGE_ROOF, MODERN_WALL, FIBRE } from './film/modern.js?v=2612260142';
import { createStory, SHOTS } from './film/story.js?v=2612260142';
import { createEvents, createEventScenes } from './film/events.js?v=2612260142'; // round 11
import { blendPose, glide, tripTime } from './film/flight.js?v=2612260142'; import { createLocator } from './film/locator.js?v=2612260142'; import { createSound } from './film/sound.js?v=2612260142'; import { ledraBuilder } from './film/ledra.js?v=2612260142'; import { KIND as EVKIND } from './film/events.js?v=2612260142';
import { createActs } from './film/acts.js?v=2612260142';
import { createBattle } from './film/battle.js?v=2612260142'; // round 29: arrows and rings for the fights // round 18: people act the events out
import { createDirector } from './film/director.js?v=2612260142'; // round 16: events as sequences
import { addFloodScenes, addBuildingScenes, addSiegeScenes, BUILD as SCENE_BUILD, FORCE as SCENE_FORCE, DOWN as SCENE_DOWN } from './film/scenes.js?v=2612260142';
import { siteUniforms, SITE_DECL, SITE_GLSL, createPuffs, createSites, createGuns } from './film/sites.js?v=2612260142';
import { createChronicle, holdSeconds } from './film/chronicle.js?v=2612260142'; import { createCinema } from './film/cinema.js?v=2612260142'; import { createThreads } from './film/threads.js?v=2612260142'; import { applyWords, notesHtml, plain } from './film/words.js?v=2612260142'; /* film edition: the film's own words */ import { createPassages } from './film/passages.js?v=2612260142'; import { fixOverlaps, clearRoads } from './film/overlaps.js?v=2612260142'; /* film edition: Play as a film */ // round 14: the event strip and Play from event to event
import { createPerf } from './film/perf.js?v=2612260142'; // piece P
import { createWarm } from './film/warm.js?v=2612260142'; // film edition: geometry and textures sent ahead
import { initPanels, drawer, drawerMode, onDrawer } from './film/panels.js?v=2612260142'; // piece P
import { chunkScene } from './film/chunks.js?v=2612260142'; // piece P
import { createPhotos, loadJson, yearGap, dateText } from './film/photos.js?v=2612260142'; // round 12
import { createCredits } from './film/credits.js?v=2612260142'; // round 12
import { drawToday, SURF_GLSL } from './film/today.js?v=2612260142'; // streets of today: pavements, crossings, car parks
import { fitRoads } from './film/fitroads.js?v=2612260142';
import { makeHill, hillMesh, buildCava, CAVA } from './film/hill.js?v=2612260142'; import { makeMason } from './film/royal.js?v=2612260142'; import { createIsles } from './film/isles.js?v=2612260142'; // round 41
import { CUT_U, CUT_DECL, CUT_TEST, CUT_GLOW, CUT_PLANTS, createCutter } from './film/cutaway.js?v=2612260142'; // round 39: buildings open for what happened inside
import { buildMedieval, MED_LABELS } from './film/medieval.js?v=2612260142'; // round 10a: medieval walls, citadel, gate roads
import { GREEN_U, GREEN_GLSL, GREEN_ROAD, GREEN_WALL, GREEN_ROOF, prepareGreenery, addMeasuredTrees } from './film/greenery.js?v=2612260142'; // round 10a: measured vegetation, buffer zone
import { orderOldWays, crossings, joinSpans, riverBridge } from './film/oldways.js?v=2612260142'; import { buildRiverFx } from './film/river.js?v=2612260142'; // round 10a: embankments, bank vegetation
import { T_PEDESTRIAN, T_ASPHALT_MINOR, PAVEMENT_FROM } from './film/paving.js?v=2612260142';

const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const CAPTURE = Q.get('capture') === '1';
const SLIDER_MAX = 10000;
const PAL = { sandstone: '#D9C08A', plaster: '#EDE6D6', terracotta: '#B5603A', mudbrick: '#A98C68', green: '#4F6B4A', river: '#5E8FA8' };

const errs = [];
function showError(msg) {
  errs.push(msg);
  const el = $('errors'); el.hidden = false;
  el.innerHTML = '<b>The city could not be shown.</b><br>' + errs.map(esc).join('<br>');
  $('loading').classList.add('done');
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function fmtYear(y) { y = y > 0 ? Math.floor(y + 1e-9) : Math.round(y); return y <= 0 ? (-y || 1) + ' BC' : 'AD ' + y; }
window.__cityBoot = true; { const e9 = document.getElementById('errors'); if (e9 && /could not be shown/.test(e9.textContent)) { e9.hidden = true; e9.innerHTML = ''; } } /* film edition: the page was only slow: the notice that it did not start goes */ // round 42: the library is here; a slow computer gets time instead of an error message
function ping(m) { if (CAPTURE) fetch('/__log?m=' + encodeURIComponent(m)).catch(() => {}); }
window.addEventListener('error', (e) => { errs.push(String(e.message)); ping('ERR ' + e.message); });
ping('module start');
const mark = (n) => { try { performance.mark(n); } catch (e) {} }; mark('module-start'); { const e = document.getElementById('errors'); if (e && /did not start/.test(e.textContent)) { e.hidden = true; e.innerHTML = ''; } } window.__hasFull = true; window.__cityStarted = true;

// loading screen progress: real bytes for the data files, then named build stages
// L2: weights follow the measured share of the load; a part never goes backwards, and the bar never goes backwards either
const PROG_W = { city: 0.04, hist: 0.01, boot: 0.01, assets: 0.12, build: 0.5, compile: 0.22, mesh: 0.1 };
const prog = { parts: {}, shown: 0, last: performance.now(), set(k, v) { this.parts[k] = Math.max(this.parts[k] || 0, v); this.draw(); }, draw() { let p = 0; for (const k in PROG_W) p += PROG_W[k] * Math.min(1, this.parts[k] || 0); this.shown = Math.max(this.shown, p); this.last = performance.now(); const el = $('load-bar'); if (el) el.style.width = Math.min(100, this.shown * 100).toFixed(1) + '%'; } };
const STAGE = { 'renderer-created': [0.01, 'Reading the maps'], 'json-parsed': [0.02, 'Choosing the stone and wood'], 'textures-hdr-env-done': [0.06, 'Drawing the horizon'], 'horizon-sun-done': [0.1, 'Preparing the light'], 'materials-done': [0.12, 'Building the landmarks'],
  'builders-done': [0.14, 'Building the landmarks'], 'landmarks-done': [0.2, 'Building the houses'], 'buildings-done': [0.45, 'Laying the streets and the river'], 'buildings-ribbons-gardens-done': [0.55, 'Raising the walls'], 'geometry-built': [0.9, 'Placing everything'], 'meshes-assembled': [0.97, 'Preparing the light'] };
async function stage(name) { mark(name); const s = STAGE[name]; if (s) { prog.set('build', s[0]); setStatus(s[1]); } await tick(); } // a mark, a bar step and a yield to the browser
window.addEventListener('unhandledrejection', (e) => { const l = $('loading'); if (l && !l.classList.contains('done')) showError('Loading failed: ' + ((e.reason && e.reason.message) || e.reason)); });
setTimeout(function watchdog() { const l = $('loading'); if (!l || l.classList.contains('done')) return; if (performance.now() - prog.last > 45000) showError('Loading has stalled at "' + ($('load-status') || {}).textContent + '". Reload the page; if it persists the data files or the network are unavailable.'); else setTimeout(watchdog, 5000); }, 5000);
async function getJSON(url, key) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Could not load ' + url + ' (HTTP ' + r.status + '). Build it with: python scripts/build_city.py');
  const total = +r.headers.get('content-length') || 0;
  if (!r.body || !total) { const j = await r.json(); prog.set(key, 1); return j; }
  const rd = r.body.getReader(), chunks = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; prog.set(key, Math.min(1, got / total)); }
  prog.set(key, 1);
  return JSON.parse(new TextDecoder().decode(await new Blob(chunks).arrayBuffer()));
}
function setStatus(s) { const el = $('load-status'); if (el) el.textContent = s; }
const tick = () => new Promise((res) => setTimeout(res, 16));
const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOINTRO = Q.get('nointro') === '1' || RM || Q.get('story') === '1' || Q.get('storyshot') !== null;
if (Q.get('noload') === '1') document.addEventListener('DOMContentLoaded', () => { loading.style.display = 'none'; }); // capture helper
const MOBILE = (() => { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700; } catch (e) { return false; } })(); /* film edition: a phone draws fewer pixels and a smaller shadow map (the owner: 'a bit laggy') */
const LOWQ = Q.get('quality') === 'low'; // ?quality=low: no soft-shadow resolution, no bloom/MSAA, half the trees, smaller textures
const RAD = 1750; // metres: radius of the rendered island (the data reaches 1400 m; the void starts beyond it)

// ---------------------------------------------------------------- small helpers
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function hash2(a, b) { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }
const C = (hex) => new THREE.Color(hex);
function mixC(a, b, t) { return a.clone().lerp(b, t); }
function tint(c, rnd, amt) { const k = 1 + (rnd - 0.5) * amt; return c.clone().multiplyScalar(k); }
function desat(c, amt) { const g = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; return new THREE.Color(g, g, g).lerp(c, 1 - amt); }

// ---------------------------------------------------------------- geometry builder (indexed, merged)
let CUR_H = 10; // height of the building being built; stored per vertex so the shader can sweep a scan line up it
let CUR_REN = 0; // round 9: per-building hash (0..1) for the age of the facade; 0 = not a house (no ageing). For modern landmarks: the style
class Builder {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.tm = []; this.ren = []; this.idx = []; this.n = 0; }
  v(x, y, z, n, u, vv, c, f, t) {
    this.pos.push(x, y, z); this.nor.push(n[0], n[1], n[2]); this.uv.push(u, vv);
    this.col.push(c.r, c.g, c.b); this.tm.push(f, t, CUR_H); this.ren.push(CUR_REN); return this.n++;
  }
  // convex polygon face, flat normal given by hint, winding fixed to match it
  face(pts, hint, uvs, c, f, t) {
    const l = Math.hypot(hint[0], hint[1], hint[2]) || 1, n = [hint[0] / l, hint[1] / l, hint[2] / l];
    const ids = pts.map((p, i) => this.v(p[0], p[1], p[2], n, uvs ? uvs[i][0] : p[0], uvs ? uvs[i][1] : p[2], c, f, t));
    const a = pts[0], b = pts[1], d = pts[2];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    const flip = cx * n[0] + cy * n[1] + cz * n[2] < 0;
    for (let i = 1; i < ids.length - 1; i++) { if (flip) this.idx.push(ids[0], ids[i + 1], ids[i]); else this.idx.push(ids[0], ids[i], ids[i + 1]); }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aTime', new THREE.Float32BufferAttribute(this.tm, 3));
    g.setAttribute('aRen', new THREE.Float32BufferAttribute(this.ren, 1));
    g.setIndex(new THREE.Uint32BufferAttribute(this.idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 4000);
    return g;
  }
}

// ring helpers: rings are arrays of [x, north]; 3D point = (x, y, -north)
function signedArea(r) { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
function centroid(r) { let x = 0, y = 0; for (const p of r) { x += p[0]; y += p[1]; } return [x / r.length, y / r.length]; }
function hullArea(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop(); return Math.abs(signedArea(lo.concat(up)));
}
function obb(r) { // minimum-area oriented box: returns centre, long axis u, short axis v, half lengths
  let best = null;
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length];
    let dx = q[0] - p[0], dy = q[1] - p[1]; const l = Math.hypot(dx, dy); if (l < 0.5) continue; dx /= l; dy /= l;
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const s of r) { const a = s[0] * dx + s[1] * dy, b = -s[0] * dy + s[1] * dx; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    const area = (a1 - a0) * (b1 - b0);
    if (!best || area < best.area) best = { area, dx, dy, a0, a1, b0, b1 };
  }
  if (!best) return null;
  const { dx, dy, a0, a1, b0, b1 } = best;
  let L = a1 - a0, W = b1 - b0, ux = dx, un = dy, vx = -dy, vn = dx;
  const ma = (a0 + a1) / 2, mb = (b0 + b1) / 2;
  const cx = ma * dx - mb * dy, cn = ma * dy + mb * dx;
  if (W > L) { [L, W] = [W, L]; const tx = ux, tn = un; ux = vx; un = vn; vx = -tx; vn = -tn; }
  return { cx, cn, ux, un, vx, vn, L, W };
}
// ---------------------------------------------------------------- GPU time shader patch
const U = {
  uYear: { value: -1050 }, uG: { value: 50 },
  uYa: { value: 1e6 },      // round 18: what stood before this year was there before the present move in time: it is not built again
  uGs: { value: 20 },       // simulation mode: length of the materialise / dematerialise window, in years
  uSim: { value: 1 },       // 1 = Simulation look, 0 = Daylight
  uTime: { value: 0 }, uFlick: { value: 1 },
  uReveal: { value: 1e6 },  // (unused now: the intro grows uRad instead)
  uRad: { value: RAD },    // radius (m) of the rendered world; beyond it is the void (fog of war). Negative = all void (intro start)
  uNew: { value: new THREE.Vector2(1e6, 0) }, // round 28: what was built after this year glows for a moment (year, strength)
  uScan: { value: new THREE.Vector4(0, 0, -1e5, 0) }, // round 27: a memory loads: centre x, z, radius of the ring of light, strength
  uWash: { value: 0 },      // era change: the void washes over the whole city for a moment
  uSkyVoid: { value: 1 },   // sky: 1 = all void (intro start / void only), 0 = real sky overhead
  ...siteUniforms(THREE), // round 16: the open building site (city/sites.js)
  uVoidAll: { value: 0 },   // 1 = "Void only" comparison look
  uAmb: { value: 1.6 },     // round 9: strength of the sky / bounce lift on shaded faces near the camera
};
Object.assign(U, CUT_U);
const COMMON_V = `#include <common>
uniform float uYear; uniform float uG; uniform float uGs; uniform float uSim; uniform float uYa;
#ifdef K_TIMED
attribute vec3 aTime; attribute float aRen;
varying vec3 vTm; varying float vRen; varying float vUp;
#endif
#ifdef K_TREE
attribute vec2 aWin;
#endif
#ifdef K_WORLDUV
uniform vec2 uTile; varying vec3 vWN;
#endif
varying vec2 vMet; varying vec3 vWP; varying float vBlk9;`;
const BEGIN_V = `#include <begin_vertex>
vMet = uv; vBlk9 = uv.y < 500.0 ? 0.0 : uv.y < 1500.0 ? 1.0 : uv.y < 2500.0 ? 2.0 : 3.0; vMet.y -= 1000.0 * vBlk9; /* 1: shut wall, 2: wall without a door, 3: the wall with the house's one door, in its middle */ // film edition: a wall that another house stands against (marked in addWalls) gets no door and no windows
#ifdef K_WORLDUV
{ // PBR maps are laid in world metres: a tangent frame per face (u along the eave / wall, v up the wall or slope), scaled by the real tile size
  vec3 wp0 = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vec3 wn0 = normalize(mat3(modelMatrix) * objectNormal);
  vec3 t0 = abs(wn0.y) > 0.985 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), wn0));
  vec3 b0 = cross(wn0, t0);
  vec2 wuv = vec2(dot(wp0, t0), dot(wp0, b0)) / uTile;
  #ifdef PLASTERUV
  wuv.x = 0.415 + 0.40 * abs(fract(wuv.x * 1.25) * 2.0 - 1.0); // round 9: the scan has dark timber strips at 0.33-0.40 and 0.83-0.90 of its width: sample only the clean plaster between them, mirrored
  #endif
  vWN = wn0;
  #ifdef USE_MAP
    vMapUv = wuv;
  #endif
  #ifdef USE_NORMALMAP
    vNormalMapUv = wuv;
  #endif
  #ifdef USE_ROUGHNESSMAP
    vRoughnessMapUv = wuv;
  #endif
}
#endif
#ifdef K_TIMED
  vTm = aTime; vRen = aRen;
  vUp = 1.0; // how far it is built: 1 = finished (per building, so it is worked out here; the same test in the pixel shader breaks the Direct3D compiler)
  if (aTime.x > uYa) vUp = clamp((uYear - aTime.x) / uGs, 0.0, 1.0);
  if (aTime.y > uYa) vUp = min(vUp, 1.0 - clamp((uYear - aTime.y) / uGs, 0.0, 1.0)); else vUp *= 1.0 - step(aTime.y, uYear);
  float rise;
  if (true) {
    // nothing grows; the fragment shader materialises / dematerialises the full-height shape
    #ifdef INSTANT
      rise = step(aTime.x, uYear) * step(uYear, aTime.y);
    #else
      rise = step(aTime.x, uYear) * step(uYear, aTime.y <= uYa ? aTime.y : aTime.y + uGs);
    #endif
  } else {
    #ifdef INSTANT
      rise = step(aTime.x, uYear) * step(uYear, aTime.y);
    #else
      rise = smoothstep(0.0, 1.0, clamp((uYear - aTime.x) / uG, 0.0, 1.0)) * smoothstep(0.0, 1.0, clamp((aTime.y + uG - uYear) / uG, 0.0, 1.0));
    #endif
    transformed.y *= rise;
  }
  if (rise < 0.002) transformed.y = -8.0;
#endif
#ifdef K_TREE
  transformed *= step(aWin.x, uYear) * step(uYear, aWin.y);
#endif
#ifdef USE_INSTANCING
  vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`;
const NOISE = `
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p *= 2.03; a *= 0.5; } return s; }`;

// "Void" = fog of war: pale-blue white world with glowing grid. voidAmt() says how void a world position is:
// beyond a wobbling, breathing radius uRad (rendered reality is an island), during an era wash, or in "Void only" mode.
const VOIDF = `
float voidAmt(vec2 p){ return 0.0; } // round 8: the fog of war is the horizon.js tile break-up (hzApply), not a colour blend
`;

// Per-fragment: real world <-> void blend, plus materialise / dematerialise from the per-vertex from/to years and world height.
// vAmt and vcol leave this block; the colour_fragment stage mixes the real (textured, vertex-coloured) albedo into vcol by vAmt.
const SIM_TIMED = `
vec3 simEmit = vec3(0.0);
float vAmt = voidAmt(vWP.xz);
vec3 vcol;
{
  float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
  vec3 stone = vec3(0.78, 0.88, 1.0);
  vcol = stone * mix(0.80, 1.06, smoothstep(0.06, 0.8, lum));
  #if defined(SIM_AO)
    vcol = vec3(1.0);
  #elif defined(SIM_ROAD)
    vcol = vec3(0.72, 0.80, 0.89) * (0.92 + 0.16 * lum);
  #elif defined(SIM_WATER)
    vcol = vec3(0.70, 0.95, 1.0); simEmit += vec3(0.14, 0.38, 0.44) * vAmt;
  #elif defined(SIM_GHOST)
    vcol = vec3(0.70, 0.95, 1.0); vAmt = 1.0;
  #else
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86), uPale); // clean roofs: flatten the mottled texture
    vcol = mix(vcol, vec3(1.0), uPale);
    vcol = mix(vcol, vec3(1.0, 0.84, 0.52) * (0.72 + 0.55 * lum), uWarmth);
  #endif
  #if !defined(SIM_ROAD) && !defined(SIM_WATER) && !defined(GROUND)
  ${SITE_GLSL}
  #endif
  #if !defined(INSTANT)
  {
    float y = vWP.y, hh = max(vTm.z, 3.0);
    #ifndef SIM_GHOST
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.70, 0.52), cutNew); // the newest stones are pale (see CUT_TOP)
    vec3 fw9 = fwidth(vWP * vec3(0.7, 0.95, 0.7)); float fq9 = max(max(fw9.x, fw9.y), fw9.z), aa9 = clamp(1.6 - fq9 * 5.0, 0.0, 1.0); // round 94: lines closer than about 3 pixels fade out (they shimmered and flashed in motion)
    { // round 25: a building that is being remembered (or forgotten) is white and drawn in fine lines; its own colours come last
      float fm = (1.0 - step(0.9999, vUp)) * step(0.0001, vUp);
      if (fm > 0.0) { float k = 1.0 - smoothstep(0.45, 1.0, vUp); vec3 gq = abs(fract(vWP * vec3(0.7, 0.95, 0.7)) - 0.5); float wire = (1.0 - smoothstep(0.0, 0.07 + fq9, min(min(gq.x, gq.z), gq.y))) * aa9;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94, 0.96, 0.98), 0.45 + 0.5 * k);
        simEmit += vec3(0.80, 0.86, 0.92) * (0.20 * k + wire * (0.3 + 0.6 * k)) + vec3(1.0) * cutNew * 0.9; }
      float nw = step(uNew.x, vTm.x) * step(vTm.x, uYear) * uNew.y; // round 28: what was built since the last memory stays white and lined for two seconds, so one sees what changed
      if (nw > 0.001) { vec3 gq = abs(fract(vWP * vec3(0.7, 0.95, 0.7)) - 0.5); float wire = (1.0 - smoothstep(0.0, 0.07 + fq9, min(min(gq.x, gq.z), gq.y))) * aa9;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94, 0.97, 1.0), nw * 0.6); simEmit += vec3(0.55, 0.85, 1.0) * nw * (0.10 + 0.55 * wire); }
    }
    #endif
  }
  #elif defined(SIM_ROAD)
  { // streets are laid in patches that grow together
    #ifdef EARTHROAD
    diffuseColor.a *= vUp;
    #else
    float front = vn(vWP.xz * 0.045) * 0.62 + vn(vWP.xz * 0.31 + 9.0) * 0.23 + h21(floor(vWP.xz / 0.9)) * 0.15;
    if (front - vUp * 1.06 > 0.0) discard;
    #endif
  }
  #endif
  #ifdef SIM_GHOST
  {
    vec2 g = abs(fract(vMet * 0.25) - 0.5); vec2 fg9 = fwidth(vMet * 0.25); float fm9 = max(fg9.x, fg9.y);
    float wire = (1.0 - smoothstep(0.0, 0.035 + fm9, min(g.x, g.y) * 1.0)) * clamp(1.6 - fm9 * 5.0, 0.0, 1.0); // round 94: no sub-pixel lines
    float y = vWP.y; float sweep = 0.5 + 0.5 * sin(uTime * 0.7 + y * 0.08 + vWP.x * 0.01);
    float dd = clamp((uYear - vTm.y) / uGs, 0.0, 1.0), flash = sin(3.14159 * dd);
    diffuseColor.a = (0.10 + 0.55 * wire + 0.08 * sweep + 0.3 * flash) * (1.0 - dd);
    simEmit += vec3(0.4, 0.9, 1.0) * (0.35 + 0.9 * wire + 0.8 * flash * (0.4 + wire)); // demolition: the ghost flares to light, then fades
  }
  #endif
  #ifdef RECON // round 10a: reconstruction = paler stone with a faint bluish edge light (grazing angles)
  { vec3 nn_ = normalize(cross(dFdx(vWP), dFdy(vWP))); float rim_ = pow(1.0 - abs(dot(nn_, normalize(cameraPosition - vWP))), 2.5); ${Q.get('edge') === '1' ? 'simEmit += vec3(0.16, 0.30, 0.52) * rim_ * 0.9; vcol = mix(vcol, vec3(0.80, 0.88, 1.0), 0.18);' : Q.get('edge') === '2' ? 'float up_ = 1.0 - smoothstep(0.45, 0.85, abs(nn_.y)); simEmit += vec3(0.16, 0.30, 0.52) * rim_ * 0.9 * up_; vcol = mix(vcol, vec3(0.80, 0.88, 1.0), 0.18);' : 'vcol = mix(vcol, vec3(0.90, 0.90, 0.88), 0.16);'} } /* film edition: no blue edge light (courts and floors of reconstructions shone blue, doors too); a reconstruction is paler stone, and the text says what is assumed. Confirmed by the owner on 23.12.2026 from before/after pictures (fortress 1458, palace 1369); ?edge=1 and ?edge=2 still show the two other versions */
  #endif
  { // round 27: a memory loads. A ring of light runs outwards from its place; just behind the ring the world is still white and drawn in lines, then it has its colours again
    float sd = length(vWP.xz - uScan.xy) - uScan.z;
    if (uScan.w > 0.001 && sd > -170.0 && sd < 12.0) {
      vec2 gq = abs(fract(vWP.xz * 0.2) - 0.5); float gl = 1.0 - smoothstep(0.0, 0.05, min(gq.x, gq.y));
      float ring = (1.0 - smoothstep(0.0, 10.0, abs(sd))) * uScan.w, trail = smoothstep(-170.0, -20.0, sd) * step(sd, 0.0) * uScan.w;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 0.99), trail * 0.6);
      simEmit += vec3(0.50, 0.82, 1.0) * (ring * 0.9 + trail * gl * 0.35) + vec3(0.9, 0.95, 1.0) * trail * 0.08;
    }
  }
  ${CUT_GLOW}
  simEmit += vec3(0.20, 0.25, 0.30) * vAmt; // the void glows a little
  simEmit += vec3(0.45, 0.9, 1.0) * vAmt * (1.0 - vAmt) * 1.4; // thin scan glow where reality dissolves
}`;
// round 18: houses are built and taken down in stone courses, some parts of a wall ahead of others. First thing in the pixel shader: further down, next to the other tests, the Direct3D compiler fails on it
const CUT_TOP = `gPX = max(length(dFdx(vWP.xz)), length(dFdy(vWP.xz))); gFP = max(length(dFdx(vMet)), length(dFdy(vMet))); // round 20: metres of wall per pixel, for soft windows
float cutNew = 0.0;
#if defined(K_TIMED) && !defined(INSTANT) && !defined(SIM_GHOST)
{ float hh = max(vTm.z, 3.0), env = smoothstep(0.0, 0.15, vUp) * (1.0 - smoothstep(0.82, 1.0, vUp));
  float sn = fract(sin(floor(vWP.x / 0.9) * 12.9898 + floor(vWP.z / 0.9) * 39.425 + floor(vWP.y / 0.42) * 78.233) * 43758.5453);
  float over = vWP.y - max(0.04, vUp * hh * 1.12 + env * (hh * 0.10 * (sin(vWP.x * 0.31 + 1.3) + sin(vWP.z * 0.27 + 0.4)) - sn * 0.8)) - step(0.9999, vUp) * 1000.0;
  if (over > 0.0) discard;
  cutNew = 0.55 * (1.0 - step(0.9999, vUp)) * exp(min(over, 0.0) * 0.8) * (0.8 + 0.3 * sn); }
#endif
${CUT_TEST}`;
const SIM_TREE = `
float vAmt = voidAmt(vWP.xz);`;

// Fog: clear air over the city, only a light aerial haze (about 10% at 1 km, 30% at 2 km, 60% at 3.5 km).
// The dense white is the void itself (fog of war), which starts beyond ~1.6 km, not the fog.
{
  const fe = 'fogDensity * fogDensity * fogDepth * fogDepth';
  if (THREE.ShaderChunk.fog_fragment.includes(fe)) THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace(fe, 'pow(fogDensity * fogDepth * 0.45, 1.7)');
}

let HZ = null; // the horizon module (set in main before any material compiles)
function orientedBox(ring) { // the smallest rectangle round a footprint, along one of its own sides; x east, n north, rot as a turn about the vertical axis
  let best = null; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 2) continue; const ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const r of ring) { const a = r[0] * ux + r[1] * uy, b = -r[0] * uy + r[1] * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } const area = (a1 - a0) * (b1 - b0); if (!best || area < best.area) { const ca = (a0 + a1) / 2, cb = (b0 + b1) / 2; best = { area, x: ca * ux - cb * uy, n: ca * uy + cb * ux, w: a1 - a0, d: b1 - b0, rot: Math.atan2(uy, ux) }; } } return best; }
const PATCHED = []; // L2: every patched material, so main() can compile all programs up front (warmShaders)
function patch(mat, kind, opts = {}) {
  PATCHED.push(mat);
  const d = { ['K_' + kind.toUpperCase()]: 1 };
  if (opts.instant) d.INSTANT = 1; if (opts.door) d.WALLDOOR = 1; if (opts.ground) d.GROUND = 1;
  if (opts.recon) d.RECON = 1; if (opts.road) d.SIM_ROAD = 1; if (opts.water) d.SIM_WATER = 1; if (opts.ghost) d.SIM_GHOST = 1; if (opts.ao) d.SIM_AO = 1;
  if (opts.world) d.K_WORLDUV = 1; if (opts.gain) d.GAIN = 1; if (opts.roofvar) d.ROOFVAR = 1; if (opts.win) d['WIN_' + opts.win] = 1; if (opts.fields) d.FIELDS = 1; if (opts.foliage) d.FOLIAGE = 1; if (opts.earthroad) d.EARTHROAD = 1; if (opts.weather) d.WEATHER = 1; if (opts.age) d.AGE = 1; if (opts.plaster) d.PLASTERUV = 1; if (opts.modern) d.MODERN = 1; if (opts.fibre) d.FIBRE = 1; if (opts.surf) d['SURF_' + opts.surf] = 1; if (opts.inuse) d.INUSE = 1;
  mat.defines = Object.assign({}, mat.defines, d);
  const pale = opts.pale || 0, warmth = opts.warm || 0;
  mat.onBeforeCompile = (sh) => {
    for (const k of Object.keys(U)) sh.uniforms[k] = U[k];
    sh.uniforms.uPale = { value: pale }; sh.uniforms.uWarmth = { value: warmth }; sh.uniforms.tGreen = GREEN_U.tGreen; // round 10a
    if (opts.gain) sh.uniforms.uGain = { value: new THREE.Vector3(opts.gain[0], opts.gain[1], opts.gain[2]) };
    if (opts.world) sh.uniforms.uTile = { value: new THREE.Vector2(opts.world[0], opts.world[1]) };
    if (opts.extra) for (const k of Object.keys(opts.extra)) sh.uniforms[k] = { value: opts.extra[k] };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', COMMON_V).replace('#include <begin_vertex>', BEGIN_V).replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef K_TIMED\n  if (rise < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // piece P: a building / road outside its years is clipped away, not just sunk (a sunk one leaked through the ground at grazing angles and low resolution)\n#endif');
    if (!sh.fragmentShader.includes('map_fragment')) return; // depth materials
    if (HZ) { sh.uniforms.uHzRadius = opts.road ? HZ.farRadius : HZ.edgeUniforms.uHzRadius; sh.uniforms.uHzFocus = HZ.edgeUniforms.uHzFocus; sh.uniforms.uHzIsle = HZ.edgeUniforms.uHzIsle; sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '{ float d9 = length(vWP - cameraPosition); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.70, 0.74, 0.80), clamp(1.0 - exp(-max(0.0, d9 - 420.0) * 0.00020), 0.0, 0.12)); } /* 17:55: weaker and only beyond 320 m (the first version laid a milky veil over near things) */ /* film edition: air between the eye and far things */ hzApply(gl_FragColor.rgb, vWP.xz);\n#include <dithering_fragment>'); }
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
${SITE_DECL}
${CUT_DECL}
uniform vec4 uScan; uniform vec2 uNew; uniform float uYear; uniform float uGs; uniform float uYa; uniform float uSim; uniform float uTime; uniform float uFlick; uniform float uReveal; uniform float uPale; uniform float uWarmth; uniform float uRad; uniform float uWash; uniform float uVoidAll;
varying vec2 vMet; varying vec3 vWP; varying float vBlk9; float gFP = 0.0, gPX = 1.0;
#ifdef K_TIMED
varying vec3 vTm; varying float vUp;
#endif
#ifdef K_WORLDUV
varying vec3 vWN;
#endif
#ifdef GAIN
uniform vec3 uGain;
#endif
#ifdef FIELDS
uniform sampler2D tGrass; uniform sampler2D tPlough; uniform vec3 uGainG; uniform vec3 uGainP; uniform float uField;
#endif
${HZ ? HZ.groundEdgeGLSL : ''}
${NOISE}
${VOIDF}
#if defined(AGE) || defined(MODERN) || defined(FIBRE)
${AGE_COMMON}
#else
float gNS = 1.0;
#endif
${GREEN_GLSL}
uniform float uAmb;`)
      .replace('#include <clipping_planes_fragment>', CUT_TOP + '\n#ifdef K_TREE\n' + CUT_PLANTS('vWP.xz') + '\n#endif\n#include <clipping_planes_fragment>') /* round 41: nor jars and huts over an open roof */
      .replace('#include <map_fragment>', `#include <map_fragment>
#ifdef GAIN
diffuseColor.rgb *= uGain;
#endif
#ifdef EARTHROAD
{ float e = abs(vMet.y), n1 = vn(vWP.xz * 0.9), edge = e + 0.24 * (n1 - 0.5) + 0.12 * (vn(vWP.xz * 3.1) - 0.5);
  diffuseColor.a *= 1.0 - smoothstep(0.58, 1.0, edge);
  diffuseColor.rgb *= mix(0.9, 1.12, 1.0 - smoothstep(0.0, 0.55, e)) * (0.84 + 0.32 * vn(vWP.xz * 2.2)); }
#endif
${SURF_GLSL}
${GREEN_ROAD}
#ifdef WEATHER
{ float vert = 1.0 - smoothstep(0.3, 0.7, abs(vWN.y)), yy = vWP.y;
  float col = vn(vWP.xz * vec2(1.7, 1.3) + vec2(3.0, 9.0)), col2 = vn(vWP.xz * vec2(0.55, 0.7) + 5.0);
  float streak = smoothstep(0.58, 0.88, col * 0.7 + col2 * 0.5) * smoothstep(3.3, 1.8, yy) * smoothstep(-5.8, 0.0, yy); // rain streaks running down from the cordon
  float damp = smoothstep(-3.0, -6.0, yy) * 0.4; // base of the scarp: damp and darker
  float blotch = 0.8 + 0.4 * fbm(vWP.xz * 0.4 + vWP.y * 0.3);
  diffuseColor.rgb *= mix(1.0, 0.58, streak * vert) * mix(1.0, 0.7, damp * vert) * mix(1.0, blotch, vert); }
#endif
#ifdef ROOFVAR
{ float upf = smoothstep(0.7, 0.95, vWN.y); // flat roofs: patchy plaster, stains and repairs, so the roofscape is not one colour
  float m = 0.66 + 0.68 * fbm(vWP.xz * 0.5 + 3.0), n2 = 0.86 + 0.28 * vn(vWP.xz * 2.3);
  diffuseColor.rgb *= mix(1.0, m * n2, upf); ${Q.get('roof') === '0' ? '' : 'diffuseColor.rgb *= 1.0 + 0.45 * upf;'} /* film edition (23.12.2026): a flat roof of beaten earth dries as pale as the ground it is made of. Under the low sun the roofs came out darker than the ground and the walls: from a distance the early houses read as brown cubes. ?roof=0 shows the old tone */
  { /* film edition: a flat roof of beaten earth seen close: winding cracks, darker damp patches, small stones (it was a smooth tan slab) */
    float nr9 = 1.0 - smoothstep(55.0, 150.0, length(cameraPosition - vWP)); if (nr9 > 0.01) { float c9 = (smoothstep(0.014, 0.0, abs(vn(vWP.xz * 1.3 + 7.0) - 0.5)) + 0.6 * smoothstep(0.014, 0.0, abs(vn(vWP.xz * 3.1 + 19.0) - 0.5))) * smoothstep(0.5, 0.66, vn(vWP.xz * 0.41 + 3.0)); /* short cracks in some places only (whole loops read as map contours) */
      float d9 = smoothstep(0.58, 0.78, vn(vWP.xz * 0.23 + 41.0)), s9 = step(0.9, vn(vWP.xz * 11.0)); diffuseColor.rgb *= 1.0 - upf * nr9 * (0.22 * min(c9, 1.0) + 0.16 * d9 + 0.10 * s9); } } }
${AGE_ROOF}
${GREEN_ROOF}
#endif
${MODERN_WALL}
${FIBRE}
#ifdef K_TIMED
${SIM_TIMED}
#endif
#ifdef K_TREE
${SIM_TREE}
#endif
#ifdef WALLDOOR
{ // round 8: house fronts with real depth. Recessed openings (view-dependent reveal), timber lintels and frames, plank doors, grilles, beam ends.
  float vert = 1.0 - smoothstep(0.25, 0.6, abs(vWN.y));
  vec3 nW = normalize(vWN);
  float camD = length(cameraPosition - vWP);
  float topY = (vTm.z - 1.0) / 1.15; // wall top (aTime.z is the building height, padded for the scan effect)
  ${AGE_WALL_BEGIN}
${GREEN_WALL}
  diffuseColor.rgb *= mix(1.0, 0.94 + 0.12 * vn(vMet * vec2(1.3, 1.7) + 7.0), vert);
  diffuseColor.rgb *= mix(1.0, mix(0.55, 1.0, smoothstep(0.0, 3.2, vMet.y)), vert); // baked contact shadow: dirt and shade at the wall foot
  diffuseColor.rgb *= 0.9 + 0.2 * vn(vMet * vec2(0.6, 0.5));
  { /* film edition, after Thomson's photographs of 1878: walls seen close are not clean. Dark runs of rain under the roof edge, and plaster fallen away near the ground, where the darker mud brick shows. Where exactly: assumed */
    float dC9 = (1.0 - smoothstep(60.0, 170.0, camD)) * vert; if (dC9 > 0.01) { float run9 = smoothstep(0.42, 0.78, vn(vec2(vMet.x * 2.4 + vRen * 37.0, 1.0)) * (0.6 + 0.8 * vn(vec2(vMet.x * 0.6, vRen * 11.0)))), top9 = 1.0 - clamp((topY - vMet.y) / 2.4, 0.0, 1.0);
      diffuseColor.rgb *= 1.0 - 0.26 * dC9 * run9 * top9; float pf9 = smoothstep(0.60, 0.68, vn(vMet * vec2(0.5, 0.7) + vRen * 53.0)) * smoothstep(2.4, 0.3, vMet.y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.70, 0.61, 0.52), 0.6 * dC9 * pf9); } }
  vec3 wallC = diffuseColor.rgb, outc = wallC;
  vec3 T = normalize(vec3(nW.z, 0.0, -nW.x) + vec3(1e-5, 0.0, 0.0));
  vec3 Vv = cameraPosition - vWP;
  float sgn = (dot(dFdx(vWP), T) * dFdx(vMet.x) + dot(dFdy(vWP), T) * dFdy(vMet.x)) >= 0.0 ? 1.0 : -1.0;
  float vnn = max(dot(Vv, nW), 0.08 * length(Vv));
  vec2 vo = clamp(vec2(dot(Vv, T) * sgn, Vv.y) / vnn, vec2(-2.2), vec2(2.2));
  float hs_ = floor(vRen * 911.0); // round 50: every house has a pattern of its own; before, all of them had the same windows in the same places
  float detail = 1.0 - smoothstep(60.0, 150.0, camD);
  float farF = 1.0 - smoothstep(0.10, 0.42, gFP); // round 20: by the size of a pixel on the wall, not by distance: an opening fades to its average tone before it can break up into dots
  #if defined(WIN_H) || defined(WIN_E)
  { // windows: openings in a grid along the wall, one row per storey
    #ifdef WIN_E
      float cw = 4.0 + 1.6 * h21(vec2(hs_, 2.0));
    #else
      float cw = 2.9 + 1.1 * h21(vec2(hs_, 2.0));
    #endif
    float ci = floor(vMet.x / cw), cu = (fract(vMet.x / cw) - 0.5) * cw;
    float fi = floor(vMet.y / 3.2), ys = vMet.y - fi * 3.2;
    float rr = h21(vec2(ci + hs_ * 0.37, fi + 21.0 + floor(vMet.x / 40.0))), rr2 = h21(vec2(ci + 3.7 + hs_ * 0.23, fi + 9.0)), rr3 = h21(vec2(ci + 8.1 + hs_ * 0.61, fi + 4.0));
    float gr = step(fi, 0.5);
    #ifdef WIN_E
      float pe = step(0.5, ageS.x); // renewed houses (round 9): more and larger openings
      float show = step(mix(0.66, 0.90, gr) - 0.40 * pe, rr);
      vec2 hs = vec2(mix(0.31, 0.21, gr), mix(0.46, 0.28, gr)) * (1.0 + 0.45 * pe);
      float cy = mix(1.75, 1.95, gr);
    #else
      float brit = step(1878.0, uYear), low1 = step(topY, 6.0);
      float show = step(mix(0.22, 0.12, brit), rr) * mix(1.0, step(mix(0.62, mix(0.40, 0.26, low1), brit), rr), gr);
      vec2 hs = vec2(mix(0.44, 0.38, gr), mix(0.66, 0.58, gr));
      float cy = mix(1.75, 1.7, gr);
    #endif
    show *= step(fi * 3.2 + cy + hs.y + 0.42, topY);
    show *= 1.0 - gr * step(abs((fract(vMet.x / 9.0 + 0.23) - 0.5) * 9.0), 1.3); show *= 1.0 - step(0.5, vBlk9) * step(vBlk9, 1.5); // keep clear of the door
    vec2 pp = vec2(cu, ys - cy);
    float dep = 0.05 + 0.2 * detail;
    vec2 ib = pp - vo * dep;
    bool inO = abs(pp.x) < hs.x && abs(pp.y) < hs.y, inB = abs(ib.x) < hs.x && abs(ib.y) < hs.y;
    vec3 wood = vec3(0.26, 0.165, 0.09) * (0.75 + 0.5 * h21(vec2(floor(vMet.x * 2.0), ci)));
    #if defined(WIN_H)
      if (uYear >= 1878.0 && rr3 > 0.45) wood = mix(wood, vec3(0.13, 0.31, 0.29) * (0.85 + 0.3 * rr), 0.9); // painted shutters only from the British period
    #endif
    ${AGE_SHUTTER}
    vec3 res = wallC;
    if (inO) {
      if (inB) {
        res = vec3(0.04, 0.035, 0.033) + vec3(0.05, 0.04, 0.03) * smoothstep(0.3, -0.4, ib.y) * step(0.5, rr3);
        float side = rr > 0.5 ? 1.0 : -1.0;
        if (rr2 < 0.45 && ib.x * side > -0.02) res = wood * (0.55 + 0.45 * step(0.10, fract(ib.x * 7.0 + 0.3))) * (0.8 + 0.3 * smoothstep(-hs.y, hs.y, ib.y)); // a shutter folded back, planks showing
        #ifdef WIN_E
          float grille = 1.0;
        #else
          float grille = step(0.55, rr2) * step(rr3, 0.5);
        #endif
        float bars = step(abs(fract(pp.x / 0.115 + 0.5) - 0.5), 0.13) + step(abs(pp.y + 0.02), 0.012) * 0.0;
        res = mix(res, mix(vec3(0.10, 0.09, 0.085), wood * 0.9, step(0.5, rr3)), min(bars, 1.0) * grille * step(0.45, rr2) * detail); // iron or wooden grille across the opening
      } else res = wallC * 0.5; // the reveal
    } else {
      vec2 q = abs(pp) - hs;
      bool ring = q.x < 0.075 && q.y < 0.075;
      if (ring) res = rr3 > 0.35 ? wood * 0.9 : wallC * 1.14;
      #ifdef WIN_E
        float lint = 1.0;
      #else
        float lint = step(0.5, rr3);
      #endif
      if (pp.y > hs.y && pp.y < hs.y + 0.14 && abs(pp.x) < hs.x + 0.22 && lint > 0.5) res = wood * (0.85 + 0.3 * step(0.5, fract(vMet.x * 9.0))); // timber lintel, longer than the opening
      if (pp.y < -hs.y && pp.y > -hs.y - 0.09 && abs(pp.x) < hs.x + 0.12) res = wallC * 1.18; // stone or plaster sill
      float dy = -hs.y - 0.09 - pp.y;
      res *= 1.0 - 0.22 * step(0.0, dy) * (1.0 - smoothstep(0.0, 0.9, dy)) * step(abs(pp.x), hs.x + 0.06); // a damp streak below the sill
    }
    outc = mix(outc, res, show * vert * farF);
    #ifdef WIN_E
    outc *= 1.0 - 0.05 * vert * (1.0 - farF);
    #else
    outc *= 1.0 - 0.13 * vert * (1.0 - farF); // the same share of dark openings, seen from afar
    #endif
    ${AGE_EXTRAS}
  }
  #ifdef WIN_E
  { // roof beam ends sticking out below the parapet, an even shadow under the edge
    float bu = vMet.x / 0.78, bi = floor(bu), hb = h21(vec2(bi, 3.3 + floor(vMet.x / 30.0)));
    { // round 9: short round timber ends with light on them (a pale cut face in a darker ring), only near the camera; no black dots
      vec2 bq = vec2((fract(bu) - 0.5) * 0.78, vMet.y - (topY - 0.36));
      float br = length(bq / vec2(1.0, 1.0)), bm = step(0.35, hb) * (1.0 - step(0.5, ageS.x)) * vert * (1.0 - smoothstep(26.0, 40.0, camD));
      vec3 timb = mix(vec3(0.42, 0.29, 0.17), vec3(0.62, 0.46, 0.29), smoothstep(0.075, 0.0, br)) * (0.85 + 0.3 * hb);
      outc = mix(outc, timb, bm * (1.0 - smoothstep(0.065, 0.085, br)));
      outc *= 1.0 - bm * 0.18 * smoothstep(0.085, 0.16, br) * (1.0 - smoothstep(0.16, 0.26, br));
    }
    outc *= 1.0 - 0.28 * vert * step(vMet.y, topY) * (1.0 - smoothstep(0.0, 0.75, topY - vMet.y));
  }
  #endif
  #endif
  { // door: recessed round-arched opening with a plank door, iron straps, dressed arch stones
    float dcell = floor(vMet.x / 9.0 + 0.23), du = (fract(vMet.x / 9.0 + 0.23) - 0.5) * 9.0;
    float dr = h21(vec2(dcell + hs_ * 0.71, 77.0 + floor(vMet.x / 60.0)));
    float dshow = (vBlk9 > 2.5 ? step(abs(dcell), 0.5) : step(0.28, dr) * (1.0 - step(0.5, vBlk9))) * step(vMet.y, 2.9) * vert * (1.0 - smoothstep(0.14, 0.5, gFP));
    float dw = 0.55, dh = 1.5;
    vec2 dp = vec2(du, vMet.y);
    vec2 ibd = dp - vo * (0.04 + 0.2 * detail);
    bool dO = abs(dp.x) < dw && dp.y > 0.0 && (dp.y < dh || length(vec2(dp.x, dp.y - dh)) < dw);
    bool dB = abs(ibd.x) < dw && ibd.y > 0.0 && (ibd.y < dh || length(vec2(ibd.x, ibd.y - dh)) < dw);
    vec3 dc = wallC;
    if (dO) {
      if (dB) {
        float pk = (ibd.x + dw) / 0.185;
        vec3 pc = vec3(0.27, 0.17, 0.095) * (0.72 + 0.5 * h21(vec2(floor(pk), dcell))) * (0.5 + 0.5 * step(0.07, fract(pk)));
        float strap = step(abs(ibd.y - 0.45), 0.05) + step(abs(ibd.y - 1.15), 0.05);
        pc = mix(pc, vec3(0.07, 0.065, 0.06), min(strap, 1.0) * 0.85);
        dc = mix(pc, vec3(0.03, 0.026, 0.024), step(dr, 0.40 + 0.5 * dz_)); /* round 13: doors gone in the buffer zone */ // some stand open on a dark passage
      } else dc = wallC * 0.5;
    } else {
      float rA = dp.y > dh ? length(vec2(dp.x, dp.y - dh)) : abs(dp.x);
      if (rA < dw + 0.17 && dp.y > -0.02) {
        float jn = dp.y > dh ? step(0.88, fract(atan(dp.x, dp.y - dh) * 4.5)) : step(0.9, fract(dp.y * 3.2));
        dc = wallC * 1.14 * (1.0 - 0.28 * jn);
      }
      if (dp.y < 0.14 && abs(dp.x) < dw + 0.22) dc = wallC * 1.17; // step
    }
    outc = mix(outc, dc, dshow);
  }
  #ifdef WIN_H
  if (uYear >= 1950.0 && vMet.y < 3.3) { // round 50: the ground floor of the modern town: shop windows, roller shutters, a sign above
    float sw = 5.1, si = floor(vMet.x / sw + 0.37), su = (fract(vMet.x / sw + 0.37) - 0.5) * sw, sh = h21(vec2(si + hs_ * 0.53, 31.0)), sh2 = h21(vec2(si + hs_ * 0.29, 47.0));
    float on = step(h21(vec2(hs_, 5.0)) < 0.45 ? 0.95 : 0.30, sh) * step(0.002, vRen) * step(1948.0 + 30.0 * sh2, uYear) * vert * (1.0 - dz_) * (1.0 - smoothstep(0.2, 0.6, gFP));
    float hw = 1.75 + 0.35 * sh2, tp = 2.62; vec3 sc = wallC; float m = 0.0;
    if (abs(su) < hw && vMet.y < tp) { m = 1.0; vec2 ib = vec2(su, vMet.y) - vo * 0.14 * detail; float fr = step(hw - 0.08, abs(su)) + step(tp - 0.08, vMet.y) + step(abs(su - 0.4), 0.035) + step(abs(vMet.y - 0.42), 0.03) * step(su, 0.4);
      if (sh > 0.83) sc = vec3(0.50, 0.50, 0.48) * (0.80 + 0.2 * smoothstep(0.1, 0.5, abs(fract(vMet.y * 8.0) - 0.5) * 2.0)) * (0.85 + 0.2 * vn(vMet * 3.0));
      else { float shelf = step(0.5, h21(floor(vec2(ib.x * 3.2, ib.y * 2.6)) + si)); sc = mix(vec3(0.055, 0.075, 0.09), vec3(0.30, 0.25, 0.18) * (0.5 + 0.7 * h21(floor(vec2(ib.x * 3.2, ib.y * 2.6)) + 3.0 + si)), shelf * smoothstep(1.9, 0.6, ib.y) * step(0.45, ib.y) * step(ib.x, 0.4) * 0.8) + vec3(0.05, 0.07, 0.09) * smoothstep(0.6, 2.6, vMet.y); sc = mix(sc, vec3(0.20, 0.21, 0.22), min(fr, 1.0)); } }
    else if (vMet.y >= tp && vMet.y < tp + 0.55 && abs(su) < hw + 0.12) { m = 1.0; float q = fract(sh2 * 7.0); sc = q < 0.3 ? vec3(0.62, 0.60, 0.55) : q < 0.5 ? vec3(0.13, 0.22, 0.33) : q < 0.68 ? vec3(0.42, 0.12, 0.10) : q < 0.84 ? vec3(0.16, 0.27, 0.20) : vec3(0.60, 0.46, 0.18); float lt = step(0.45, h21(vec2(floor(su * 5.5), si))) * step(abs(vMet.y - tp - 0.28), 0.10) * step(abs(su), hw * 0.6); sc = mix(sc, q < 0.3 ? vec3(0.15) : vec3(0.85), lt * detail); }
    outc = mix(outc, sc, m * on);
  }
  #endif
  ${AGE_WALL_END}
  diffuseColor.rgb = outc;
}
#endif
#ifdef WIN_L
{ // round 8: Gothic lancets in every bay. u (metres from the west end) and the wall box height are packed in vMet.x as u + 1000 * height; v is metres above the box base
  float vert = 1.0 - smoothstep(0.25, 0.6, abs(vWN.y));
  float hb = floor(vMet.x / 1000.0 + 0.001), u = vMet.x - hb * 1000.0;
  vec3 nW = normalize(vWN);
  float camD = length(cameraPosition - vWP);
  vec3 T = normalize(vec3(nW.z, 0.0, -nW.x) + vec3(1e-5, 0.0, 0.0)), Vv = cameraPosition - vWP;
  float sgn = (dot(dFdx(vWP), T) * dFdx(vMet.x) + dot(dFdy(vWP), T) * dFdy(vMet.x)) >= 0.0 ? 1.0 : -1.0;
  float vnn = max(dot(Vv, nW), 0.08 * length(Vv));
  vec2 vo = clamp(vec2(dot(Vv, T) * sgn, Vv.y) / vnn, vec2(-2.0), vec2(2.0));
  float detail = 1.0 - smoothstep(80.0, 240.0, camD);
  float cw = 6.5, cu = (fract(u / cw) - 0.5) * cw, y = vMet.y;
  float sill = hb < 6.0 ? hb * 0.34 : max(1.7, hb * 0.30), top = hb < 6.0 ? hb - 0.6 : hb - max(1.0, hb * 0.17);
  float hw = hb < 6.0 ? 0.6 : 0.85, spring = sill + (top - sill) * 0.6;
  float ok = step(3.0, hb) * step(2.0, top - sill) * vert * (1.0 - 0.75 * smoothstep(0.45, 1.5, gFP));
  vec2 ib = vec2(cu, y) - vec2(0.0, 0.0) - vo * (0.06 + 0.32 * detail);
  float hwA = y < spring ? hw : hw * max(0.0, 1.0 - pow((y - spring) / (top - spring), 1.7));
  float hwB = ib.y < spring ? hw : hw * max(0.0, 1.0 - pow((ib.y - spring) / (top - spring), 1.7));
  bool inO = y > sill && y < top && abs(cu) < hwA, inB = ib.y > sill && ib.y < top && abs(ib.x) < hwB;
  float hw2 = hw + 0.24, sill2 = sill - 0.2, top2 = top + 0.3, spring2 = spring + 0.1;
  float hwC = y < spring2 ? hw2 : hw2 * max(0.0, 1.0 - pow((y - spring2) / (top2 - spring2), 1.7));
  bool inS = y > sill2 && y < top2 && abs(cu) < hwC;
  vec3 wallC = diffuseColor.rgb, res = wallC;
  if (inO) {
    if (inB) {
      float lead = step(abs(fract(ib.y / 0.55) - 0.5), 0.03) * 0.5 + step(abs(fract(ib.x / 0.42) - 0.5), 0.04) * 0.4;
      res = vec3(0.045, 0.06, 0.08) + vec3(0.03, 0.05, 0.07) * smoothstep(sill, top, ib.y) + vec3(0.05) * min(lead, 1.0) * 0.5;
      vec2 oc = vec2(0.0, spring + (top - spring) * 0.42);
      float mull = step(abs(ib.x), 0.05) * step(ib.y, oc.y + 0.4) + step(abs(ib.y - spring), 0.04); // central mullion and a transom
      float rose = length(ib - oc), ring = step(rose, 0.30) * (1.0 - step(rose, 0.19)) + step(rose, 0.07);
      res = mix(res, wallC * 1.08, min(mull + ring, 1.0)); // tracery: mullion, transom, a roundel in the head
    } else res = wallC * 0.55;
  } else if (inS) {
    float edge = step(hwC - 0.07, abs(cu)) + step(y, sill2 + 0.07) * 0.0;
    res = wallC * (1.12 - 0.22 * min(edge, 1.0)); // carved surround: a lighter moulding with a shadowed outer line
    if (y < sill && y > sill2) res = wallC * 1.2;
  }
  diffuseColor.rgb = mix(wallC, res, ok);
}
#endif
#ifdef GROUND
vec3 gEmit = vec3(0.0);
{
  vec2 p = vWP.xz;
  float r = length(p);
  vec3 earth = diffuseColor.rgb; // dry earth (map) is the base everywhere
  { /* film edition: the ground was one even mustard carpet. Broad patches of lighter and darker earth (tens of metres), smaller ones (metres), and a greyer, less yellow tone: dry plain, not sand */
    float m1 = vn(p * 0.011 + 3.7), m2 = vn(p * 0.047 + 11.0), m3 = vn(p * 0.39); earth *= (0.80 + 0.30 * m1) * (0.90 + 0.20 * m2) * (0.95 + 0.10 * m3);
    float lg9 = dot(earth, vec3(0.3, 0.59, 0.11)); earth = mix(earth, vec3(lg9) * vec3(1.04, 1.0, 0.93), 0.30 + 0.16 * m1); diffuseColor.rgb = earth; }
  vec2 q = p * 0.31 + vec2(17.0, 5.0); // second, unrelated sample breaks the tiling
  earth = 0.5 * (earth + texture2D(map, q / 3.0).rgb * uGain);
  { // round 8: packed dusty earth: pale dust, dung-brown and ash-grey patches, a few small stones, sparse weed tufts; no cracked mud
    float e1 = fbm(p * 0.045 + 1.0), e2 = fbm(p * 0.19 + 7.0), e3 = vn(p * 1.7), e4 = vn(p * 6.0 + 3.0);
    earth *= (0.80 + 0.40 * fbm(p * 0.05 + 2.0));
    earth *= vec3(1.05, 1.0, 0.91); earth = mix(earth, earth * vec3(0.70, 0.58, 0.44) * 1.15, smoothstep(0.56, 0.78, e1) * 0.8); // warm dust, dung-brown
    earth = mix(earth, vec3(dot(earth, vec3(0.33))) * vec3(1.04, 0.99, 0.9), smoothstep(0.62, 0.82, e2) * 0.45); // ash and grey
    earth *= mix(vec3(1.0), vec3(1.10, 1.05, 0.94), smoothstep(0.40, 0.70, fbm(p * 0.012 + 3.0))); // pale dust
    earth = mix(earth, earth * vec3(1.35, 1.3, 1.2), step(0.93, e4) * 0.5); // small pale stones
    earth = mix(earth, earth * vec3(0.5, 0.48, 0.42), step(0.955, vn(p * 9.0 + 11.0)) * 0.6); // small dark stones
    float tuft = step(0.76, e3) * smoothstep(0.42, 0.62, fbm(p * 0.03 + 21.0)) * smoothstep(0.35, 0.8, e4);
    earth = mix(earth, vec3(0.34, 0.38, 0.17) * (0.8 + 0.5 * e4), tuft * 0.8); // weeds
  }
  float farm = smoothstep(uField - 80.0, uField + 240.0, r) * (0.6 + 0.4 * smoothstep(0.3, 0.6, fbm(p * 0.006 + 3.0)));
  vec2 pw = p + 38.0 * vec2(fbm(p * 0.012), fbm(p * 0.012 + 7.0)); // warped, rotated plots: no quilt grid
  float fa = 0.42; vec2 fp = mat2(cos(fa), -sin(fa), sin(fa), cos(fa)) * pw / vec2(70.0, 48.0);
  vec2 cell = floor(fp);
  float hh = h21(cell + 1.3), ang = h21(cell + 9.0) * 6.2831;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 lp = rot * pw;
  vec3 gr = texture2D(tGrass, lp / 2.0).rgb * uGainG;
  vec3 pl = texture2D(tPlough, lp / 2.0).rgb * uGainP;
  vec3 crop = gr * vec3(0.74, 0.92, 0.55);
  vec3 plot = hh < 0.30 ? pl : hh < 0.62 ? mix(gr, earth, 0.45) : hh < 0.80 ? mix(crop, earth, 0.40) : earth; /* film edition: the fields were a quilt of green, pink and white; now ploughland, stubble and young corn in near tones, as on a dry plain */
  { float lq9 = dot(plot, vec3(0.3, 0.59, 0.11)); plot = mix(vec3(lq9) * vec3(1.03, 1.0, 0.94), plot, 0.72); }
  plot *= 0.93 + 0.14 * h21(cell + 4.0);
  vec2 ce = abs(fract(fp) - 0.5);
  plot *= 1.0 - 0.14 * smoothstep(0.46, 0.5, max(ce.x, ce.y)); // field boundaries
  // inside the town: patches of dry grass where nothing was built, from a low-frequency mask
  float gm = smoothstep(0.40, 0.58, fbm(p * 0.008 + 11.0)) * (1.0 - farm * 0.7) * 0.55;
  vec3 g = mix(earth, plot, farm);
  g = mix(g, gr * 1.1, gm);
  g *= 0.82 + 0.36 * fbm(p * 0.03);
  { float rl = length(p - vec2(-766.0, 1028.0)), nl = fbm(p * 0.028 + 5.0) * 0.6 + fbm(p * 0.12) * 0.4; g = mix(g, gr * vec3(0.76, 0.90, 0.46), 0.8 * smoothstep(0.42, 0.60, nl) * (1.0 - smoothstep(430.0, 680.0, rl)) * (1.0 - smoothstep(1905.0, 1945.0, uYear))); } // round 58: weeds and dry grass round the hill of Ledra
  diffuseColor.rgb = g;
  gEmit = vec3(0.0);
}
#endif`)
      .replace('#include <color_fragment>', `
#ifdef USE_COLOR
  diffuseColor.rgb *= vColor;
#endif
#ifdef K_TIMED
  diffuseColor.rgb = mix(diffuseColor.rgb, vcol, vAmt);
  #ifdef SIM_AO
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), smoothstep(150.0, 700.0, length(vWP - cameraPosition))); // the apron fades with distance (it is not fogged)
  #endif
#endif
#ifdef K_TREE
  #ifdef FOLIAGE
    { float lf = 0.70 + 0.60 * vn(vWP.xz * 1.7 + vWP.y * 1.1), lf2 = 0.85 + 0.3 * vn(vWP.xz * 5.3 - vWP.y * 3.7);
      diffuseColor.rgb *= lf * lf2 * (0.8 + 0.4 * smoothstep(0.0, 9.0, vWP.y)); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.66) * vec3(0.82, 0.80, 0.76); } // leaf clusters, lighter toward the top of the crown
  #endif
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.93, 0.97) * (0.8 + 0.4 * dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), vAmt);
  diffuseColor.a *= mix(1.0, 0.6, vAmt);
#endif`)
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * gNS;'))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ float cs_ = hzCloud(vWP.xz, uTime); reflectedLight.directDiffuse *= cs_; reflectedLight.directSpecular *= cs_; } // round 20: shadows of drifting clouds
{ // round 9: sky and bounce light for shaded faces at street level (fades out with distance, so the aerial is untouched); sunlit faces get a third of it
  vec3 nWo = inverseTransformDirection(normal, viewMatrix);
  vec3 skyL = vec3(0.50, 0.62, 0.82) * (0.5 + 0.5 * nWo.y), grdL = vec3(0.70, 0.55, 0.38) * (0.5 - 0.5 * nWo.y);
  float lit = clamp(dot(reflectedLight.directDiffuse, vec3(0.333)) / max(1e-4, dot(material.diffuseColor, vec3(0.333)) * 0.5), 0.0, 1.0);
  float nearK = 1.0 - smoothstep(110.0, 320.0, length(vViewPosition));
  reflectedLight.indirectDiffuse += material.diffuseColor * (skyL + grdL) * (uAmb * nearK * (1.0 - 0.65 * lit) * RECIPROCAL_PI);
}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#ifdef GROUND
  totalEmissiveRadiance += gEmit;
#endif
#ifdef FIBRE
  totalEmissiveRadiance += diffuseColor.rgb * (gl_FrontFacing ? 0.02 : 0.22); // sun comes through thin mats: the underside glows warm
#endif
#ifdef K_TREE
  totalEmissiveRadiance += vec3(0.20, 0.25, 0.30) * vAmt;
#endif
#ifdef K_TIMED
  totalEmissiveRadiance += simEmit;
  #if !defined(SIM_ROAD) && !defined(SIM_WATER) && !defined(SIM_GHOST)
  if (uWarmth > 0.0) {
    float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2);
    if (uWarmth > 0.5) totalEmissiveRadiance += vec3(1.0, 0.78, 0.38) * (rim * 0.22 + 0.01 + 0.1 * vAmt); // landmarks: faint gold edge (the label and ring mark them)
    else totalEmissiveRadiance += vec3(0.55, 0.9, 1.0) * rim * 0.5 * vAmt;
  }
  #endif
#endif`);
  };
  mat.customProgramCacheKey = () => kind + JSON.stringify(mat.defines) + pale + warmth;
  return mat;
}
function depthFor(kind, instant) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  patch(m, kind, { instant }); return m;
}

// ---------------------------------------------------------------- main
(async function main() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, preserveDrawingBuffer: CAPTURE, powerPreference: 'high-performance' });
  } catch (e) { showError('WebGL is not available in this browser (' + e.message + '). The 3D city needs WebGL 2; try a current Chrome, Edge or Firefox.'); return; }
  if (!renderer.getContext()) { showError('WebGL could not start on this device.'); return; }

  let city, hist;
  try { [city, hist] = await Promise.all([getJSON('data/city.json?v=2612260142', 'city'), getJSON('data/history.json?v=2612260142', 'hist')]); }
  catch (e) { showError(e.message); return; }
  if (!hist.eras || !hist.eras.length) { showError('history.json has no eras.'); return; }
  const opt = async (u) => { try { const r = await fetch(u); return r.ok ? await r.json() : null; } catch (e) { return null; } }; // optional evidence / garden data: cope when missing
  const [VIL, SRC, VOICES, GARD, MED, GREEN, EV3, NOWST, WHERE, CAVA_D] = await Promise.all([opt('data/villages.json?v=2612260142'), opt('data/sources.json?v=2612260142'), opt('data/voices.json?v=2612260142'), opt('data/gardens_1882.json?v=2612260142'), opt('data/medieval.json?v=2612260142'), opt('data/greenery_today.json?v=2612260142'), opt('data/events3d.json?v=2612260142'), opt('data/today.json?v=2612260142'), opt('data/where.json?v=2612260142'), opt('data/lacava.json?v=2612260142')]); // round 10a: medieval plan, measured greenery
  if (EV3) applyWords(EV3.events, WHERE, hist); // film edition (24.12.2026): titles, dates and place notes in the film's own words (film/words.js); the shared files stay as they are
  for (const o of city.openings || []) { if (Math.hypot(o.x + 208.5, o.n - 759.3) < 1) { o.x = -206.7; o.n = 759.9; o.r = 7.2; } else if (Math.hypot(o.x + 191.3, o.n - 765.1) < 1) { o.x = -193; o.n = 764.5; o.r = 7.2; } } // round 42: the two openings beside the Kyrenia Gate meet at the gate: since 1931 it stands alone, no strip of the old bank is left
  { /* film edition (22.12.2026, the owner: 'wtf is this??'): today's map has a small outline (5 by 7 m) exactly where the west porch of St Sophia stands. Drawn as a house of its own it stood against the cathedral as a
       two-storey box and covered two of the three arches of the porch, which the cathedral's own model already has. It is the porch (or a shelter in it), not a house: the outline is left out in every year. */
    const n0 = city.b.length; city.b = city.b.filter((b) => { if (b.k || !b.r) return true; const m = b.r.length / 2; let x = 0, n = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < b.r.length; i += 2) { x += b.r[i] / m; n += b.r[i + 1] / m; x0 = Math.min(x0, b.r[i]); x1 = Math.max(x1, b.r[i]); y0 = Math.min(y0, b.r[i + 1]); y1 = Math.max(y1, b.r[i + 1]); } return !(x > 4 && x < 14 && n > 190 && n < 204 && x1 - x0 < 9 && y1 - y0 < 10); }); window.__porchOut = n0 - city.b.length; }
  if (VIL) { // round 41: the villages round the town that became part of it (scripts/build_villages.py): real outlines, drawn like the houses of the town
    for (const b of city.b) { if (b.k === 'cyens-or-old-power-station') b.f = 1912; /* the power station itself; the arts centre of 1994 is the same house */ if (b.k === 'chrysaliniotissa') b.f = 1450; /* 'thought to have been first built in 1450' */ }
    for (const [x, n, f, w, nm] of VIL.old) { let best = null, bd = 3; for (const b of city.b) { if (Math.abs(b.r[0] - x) > 60 || Math.abs(b.r[1] - n) > 60 || b.k) continue; let cx = 0, cn = 0; const m = b.r.length / 2; for (let i = 0; i < b.r.length; i += 2) { cx += b.r[i] / m; cn += b.r[i + 1] / m; } const d = Math.hypot(cx - x, cn - n); if (d < bd) { bd = d; best = b; } } if (best) { best.f = f; if (w) { best.w = w; best.n = nm; best.e = 0; } } }
    for (const b of city.b) if (!b.k && b.e === 1 && b.f > 1900 && b.f < 1952) { const m = b.r.length / 2; let x = 0, n = 0; for (let i = 0; i < b.r.length; i += 2) { x += b.r[i] / m; n += b.r[i + 1] / m; } const u = (x + 168) * 0.9906 - (n - 1161) * 0.1366, v = (x + 168) * 0.1366 + (n - 1161) * 0.9906; if (u > -60 && u < 110 && v > -46 && v < 26) b.f = 1953; } // a house on the ground of the station was not there before the railway closed (its year was an estimate)
    city.b.push(...VIL.b.filter((b) => !(b.r.length === 28 && Math.abs(b.r[0] + 2235.8) < 1))); // the court of the Metochi of Kykko is drawn range by range (city/plans.js)
  if (VIL && CAVA_D) VIL.v.push({ n: 'La Cava', c: [CAVA[0], CAVA[1] + 10], r: 860, f: 1376 }); // round 51: the castle on its hill opens as an island of its own
  { // round 50: a block of four floors and more is no house of 1900: its estimated year moves to the years in which such blocks were built (from 1955); the house before it stays until then
    const H2 = (x) => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, mid = (b) => { const n = b.r.length / 2; let x = 0, y = 0; for (let q = 0; q < b.r.length; q += 2) { x += b.r[q] / n; y += b.r[q + 1] / n; } return [x, y]; }, G = new Map(), K = (x, y) => Math.floor(x / 30) * 4096 + Math.floor(y / 30); let nt = 0;
    for (const b of city.b) if (b.t < 9000 && !b.k) { const c = mid(b), k = K(c[0], c[1]); (G.get(k) || G.set(k, []).get(k)).push([b, c]); }
    for (const b of city.b) { if (b.k || b.w || b.n || b.e !== 1 || b.t < 9000 || !(b.h > 11.2) || b.f >= 1955 || b.f < 1567) continue; const c = mid(b), f = 1955 + Math.floor(34 * H2(b.r[0] + b.r[1] * 3)); for (const a of [-30, 0, 30]) for (const d of [-30, 0, 30]) for (const [o, p] of G.get(K(c[0] + a, c[1] + d)) || []) if (Math.abs(o.t - b.f) < 0.6 && Math.hypot(p[0] - c[0], p[1] - c[1]) < 14) o.t = f; b.f = f; nt++; }
    console.info('blocks moved to the years after 1955: ' + nt); }
    for (const q of VIL.roads) city.roads.push({ f: q.f, c: 'major', p: q.p, track: 1925 }); for (const q of VIL.local) city.roads.push({ f: q.f || 1930, c: q.c, p: q.p });
  }

  renderer.debug.onShaderError = (gl2, program, vs, fs) => { const lg = gl2.getShaderInfoLog(fs) || gl2.getShaderInfoLog(vs) || ''; const fl = (gl2.getShaderSource(fs) || '').split('\n'); const m = /ERROR: \d+:(\d+)/.exec(lg); const msg = 'SHADER ERROR ' + lg.slice(0, 400) + (m ? ' >> ' + fl[+m[1] - 1] : ''); console.error(msg); ping(msg); };
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  prog.set('boot', 1); await stage('renderer-created');
  if (!NOINTRO) U.uRad.value = -400; // intro: everything starts as void; reality spreads outward from the centre
  renderer.toneMapping = Q.get('tone') === 'aces' ? THREE.ACESFilmicToneMapping : THREE.AgXToneMapping; // round 20: AgX keeps the colour of sunlit stone and plaster instead of burning it out
  renderer.toneMappingExposure = Q.get('tone') === 'aces' ? 0.8 : 1.16; // round 7: sunlit plaster and stone were burning out to white
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  // ---- CC0 assets (Poly Haven): PBR maps, HDRI. Roles, files and real tile sizes come from assets/manifest.json.
  await stage('json-parsed'); setStatus('Choosing the stone and wood'); prog.set('assets', 0.05);
  const manifest = await fetch('assets/manifest.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch((e) => { throw new Error('Could not load assets/manifest.json (' + e.message + ')'); });
  const texLoader = new THREE.TextureLoader();
  const maxAniso = LOWQ ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const PBRS = {}; let loaded = 0;
  const wanted = manifest.textures.length;
  await Promise.all(manifest.textures.map(async (t) => {
    const ld = async (p, srgb) => { const x = await texLoader.loadAsync(p).catch(() => { throw new Error('Could not load the image ' + p); }); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = maxAniso; if (srgb) x.colorSpace = THREE.SRGBColorSpace; return x; };
    const [map, normal, rough] = await Promise.all([ld(t.maps.diffuse, true), ld(t.maps.normal, false), ld(t.maps.roughness, false)]);
    PBRS[t.role] = { map, normal, rough, size: t.tile_size_m };
    prog.set('assets', 0.05 + 0.95 * (++loaded / wanted));
  }));
  { // mean linear albedo per map: the photographic scans are dark and saturated, so each material rescales its albedo to a target palette colour (detail kept)
    const cv = document.createElement('canvas'); cv.width = cv.height = 16; const cx = cv.getContext('2d', { willReadFrequently: true }), lin = (v) => Math.pow(v / 255, 2.2);
    for (const k of Object.keys(PBRS)) { cx.drawImage(PBRS[k].map.image, 0, 0, 16, 16); const d = cx.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 1024; i += 4) { r += lin(d[i]); g += lin(d[i + 1]); b += lin(d[i + 2]); } PBRS[k].mean = [r / 256, g / 256, b / 256]; }
  }
  const hdrTex = await new RGBELoader().loadAsync(manifest.hdri[0].file).catch(() => { throw new Error('Could not load the sky image ' + manifest.hdri[0].file); });
  hdrTex.mapping = THREE.EquirectangularReflectionMapping; hdrTex.minFilter = hdrTex.magFilter = THREE.LinearFilter; hdrTex.generateMipmaps = false;
  // the sun in the HDRI: the centroid of its brightest pixels, as a direction in three's equirect convention
  function findSun(tex) {
    const { data, width: w, height: h } = tex.image, fh = THREE.DataUtils.fromHalfFloat; let best = -1, bi = 0, bj = 0;
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { const v = fh(data[(j * w + i) * 4 + 1]); if (v > best) { best = v; bi = i; bj = j; } }
    let sx = 0, sy = 0, sw = 0;
    for (let j = Math.max(0, bj - 30); j < Math.min(h, bj + 30); j++) for (let i = Math.max(0, bi - 30); i < Math.min(w, bi + 30); i++) {
      const v = fh(data[(j * w + i) * 4 + 1]); if (v > best * 0.35) { sx += i * v; sy += j * v; sw += v; }
    }
    const ci = sx / sw, cj = sy / sw, u = (ci + 0.5) / w; let v = (cj + 0.5) / h;
    let el = (v - 0.5) * Math.PI; if (el < 0) { v = 1 - v; el = -el; } // sun is above the horizon; resolves the row order
    const ph = (u - 0.5) * 2 * Math.PI;
    return { dir: new THREE.Vector3(Math.cos(el) * Math.cos(ph), Math.sin(el), Math.cos(el) * Math.sin(ph)).normalize(), peak: best, el: el * 180 / Math.PI };
  }
  const HSUN = findSun(hdrTex);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(hdrTex); pmrem.dispose();
  ping('hdri sun el=' + HSUN.el.toFixed(1) + ' dir=' + HSUN.dir.toArray().map((x) => x.toFixed(2)).join(','));

  const scene = new THREE.Scene();
  scene.environment = envRT.texture;
  { const o9 = window.__overlaps = Q.get('overlap') === '0' ? null : fixOverlaps(city); if (o9) ping('overlapping buildings: ' + JSON.stringify(o9)); const c9 = window.__clearRoads = Q.get('clearroads') === '0' ? null : clearRoads(city); if (c9) ping('houses in streets: ' + JSON.stringify(c9)); } /* film edition: before passages and before the houses are built */
  const passages = window.__passages = Q.get('pass') === '0' ? null : createPassages({ THREE, scene, city }); if (passages) ping('passages: ' + passages.ended + ' houses end when their road comes, ' + passages.through + ' houses with a road through them get ' + passages.openings + ' openings'); // film edition: before the houses are built
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 3, 14000);
  camera.position.set(-80, 440, 1040); // piece P: 15% closer so the city fills more of the frame (river still on the left); round 10a was (-40, 520, 1230)
  // round 10a: shifted west and back a little so the medieval ring and the present river (1.1 km west) are in frame; was (90, 330, 980)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(-110, 10, -30); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = 1.5; controls.minDistance = 8; controls.maxDistance = 2600; controls.zoomSpeed = 1.2;
  controls.screenSpacePanning = false; controls.zoomToCursor = true; // round 16: pan along the ground, zoom towards the pointer
  const HOME = { p: new THREE.Vector3(-80, 440, 1040), t: new THREE.Vector3(-110, 10, -30) }, REACH = 1600; // the point we turn around never leaves the city
  if (Q.get('cam')) { const a = Q.get('cam').split(',').map(Number); if (a.length === 6) { camera.position.set(a[0], a[1], a[2]); controls.target.set(a[3], a[4], a[5]); } }
  controls.update();

  ping('data loaded, meshes next');
  setStatus('Building the streets'); await tick();
  await stage('textures-hdr-env-done');
  // ---- sky, sun, light
  const sunDir = HSUN.dir.clone(); // aligned to the sun painted in the HDRI
  // round 8: the horizon module (sky, real mountains, glowing floor, tile break-up at the edge of the world, mist). Replaces the void sky, floor, haze and motes.
  const hz = HZ = await createHorizon({ THREE, scene, renderer, sunDirection: sunDir, radius: NOINTRO ? RAD : -400, quality: LOWQ ? 'low' : 'high', uYear: U.uYear, skip: VIL ? VIL.v.map((v) => [v.c[0], v.c[1], v.r, v.n]) : [] }), isles = VIL ? createIsles({ THREE, scene, VIL }) : null;

  const SUNI = 3.9, sun = new THREE.DirectionalLight('#ffd7a6', SUNI);
  sun.position.copy(sunDir).multiplyScalar(1800); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(LOWQ ? 2048 : 4096, LOWQ ? 2048 : 4096);
  const sc = sun.shadow.camera; sc.left = -1100; sc.right = 1100; sc.top = 1100; sc.bottom = -1100; sc.near = 200; sc.far = 3800;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.7; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#b8cce4', '#c9a577', 0.6); // the HDRI environment does the real fill light; this only lifts the shadows a little
  scene.add(hemi);

  await stage('horizon-sun-done');
  // ---- timeline model (reused from app.js)
  const eras = hist.eras, N = eras.length;
  { const SHIFT94 = { 'ev-n-1567-dominic-demolished': 1566.93, 'ev-n-1567-mangana-demolished': 1566.935, 'ev-e-1881-kitchener': 1880.69 }; for (const e of hist.events || []) if (SHIFT94[e.id] != null) e.show_year = SHIFT94[e.id]; } // round 94: told before a time-lapse of works in the same years, these memories happen in the city as it was before the works (views, houses and people all of that moment)
  const evWhen = (e) => (e.show_year != null ? e.show_year : e.year), events = (hist.events || []).slice().sort((a, b) => evWhen(a) - evWhen(b)); // round 14: by the moment inside the year, so the siege is not told before it happens
  // round 14: an era may carry `scale` ([[0..1, year], ...]): the last years of Venetian rule (new walls 1567, siege 1570) get most of its width
  const knots = (e) => e.scale || [[0, e.from], [1, e.to]];
  const lerpK = (K, a, b, v) => { for (let j = 1; j < K.length; j++) if (v <= K[j][a] || j === K.length - 1) { const p = K[j - 1], q = K[j]; return p[b] + (q[b] - p[b]) * Math.min(1, Math.max(0, (v - p[a]) / ((q[a] - p[a]) || 1))); } return K[0][b]; };
  // an era is as wide as its events need (`w` from merge_facts.py); EP = where each era begins, 0..1
  for (const e of eras) e.w = Math.max(e.w || 1, 24); /* round 24: every period is wide enough to be read and pressed */ const EP = [0]; { const tot = eras.reduce((s, e) => s + (e.w || 1), 0); for (const e of eras) EP.push(EP[EP.length - 1] + (e.w || 1) / tot); EP[N] = 1; }
  const posToYear = (p) => { const x = Math.min(Math.max(p, 0), 1); let i = 0; while (i < N - 1 && x >= EP[i + 1]) i++; return lerpK(knots(eras[i]), 0, 1, (x - EP[i]) / (EP[i + 1] - EP[i])); };
  const eraIndex = (y) => { for (let i = 0; i < N; i++) if (y < eras[i].to) return i; return N - 1; };
  const yearToPos = (y) => { const i = eraIndex(y); return EP[i] + lerpK(knots(eras[i]), 1, 0, y) * (EP[i + 1] - EP[i]); };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ---- textures & materials
  const ENVI = Q.get('envi') ? parseFloat(Q.get('envi')) : 0.36 /* film edition: was 0.5 */;
  const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.92, metalness: 0, vertexColors: true, envMapIntensity: ENVI }, o));
  // PBR material from a manifest role: albedo + normal + roughness, laid in world metres at the real tile size
  // target mean albedo (sRGB) per role: the palette the old city reads in; per-building vertex tints vary around it
  const TGT = { wall_sandstone: '#c6ae85', wall_rubble: '#b9a888', wall_mudbrick: '#a98a67', wall_plaster_white: '#d8d0bc', wall_plaster_ochre: '#cda670', wall_castle: '#9a8765',
    roof_flat_earth: '#d6c4a2', roof_tile_a: '#c27a52', roof_tile_b: '#cc8a5c', ground_cobble: '#b0a48c', ground_gravel: '#bba88a', ground_dry_earth: '#cfb589', ground_dry_grass: '#d2bf8a', ground_ploughed: '#a98258' };
  const gainOf = (role, tgt) => { const s = PBRS[role], t = C(tgt || TGT[role]); return [t.r / s.mean[0], t.g / s.mean[1], t.b / s.mean[2]]; };
  const pbr = (role, kind, o = {}, mo = {}) => {
    const s = PBRS[role]; if (!s) throw new Error('missing texture role ' + role);
    const m = std(Object.assign({ map: s.map, normalMap: s.normal, roughnessMap: s.rough, roughness: 1 }, role.startsWith('wall_') ? { side: THREE.DoubleSide, shadowSide: THREE.BackSide } : null, mo)); // round 31: walls have an inner side too: a house that is going up, coming down or roofless no longer has see-through walls
    if (role.startsWith('wall_') && role !== 'wall_castle') m.normalScale.set(0.5, 0.5); // the scans' deep cracks read as scales at street level: soften them
    return patch(m, kind, Object.assign({ world: s.size, gain: gainOf(role, o.tgt) }, o));
  };
  const mWallG = pbr('wall_castle', 'timed', { warm: 0.06, win: 'L', tgt: '#a69f91' }); // round 12: weathered grey-brown limestone (1878 photograph), no gold wash; // landmarks: sandstone ashlar + a row of pointed windows
  const mWallL = pbr('wall_castle', 'timed', { warm: 0.06, tgt: '#a69f91' }); // round 12: same stone; // landmarks: plain ashlar
  const mWallS = pbr('wall_castle', 'timed', { door: true, win: 'H', warm: 0.2, tgt: '#c2ab84', age: true }); // dated (e=0) houses
  const mWallR = pbr('wall_rubble', 'timed', { door: true, win: 'H', age: true });
  const mWallM = pbr('wall_mudbrick', 'timed', { door: true, win: 'H', age: true });
  const mWallW = pbr('wall_plaster_white', 'timed', { door: true, win: 'H', age: true });
  const mWallO = pbr('wall_plaster_ochre', 'timed', { door: true, win: 'H', age: true, plaster: true });
  const mWallC = pbr('wall_castle', 'timed', { weather: true, tgt: '#c4ac7e' }); // Venetian ramparts: real-scale courses, rain streaks under the cordon, damp base
  const mWallE = pbr('wall_mudbrick', 'timed', { door: true, win: 'E', tgt: '#b9a98c', age: true }); /* film edition: paler (before #a08f78: the early houses stood as dark cubes) */ // round 7: mud-brick houses before 1878, few small windows
  const mWallP = pbr('wall_plaster_ochre', 'timed', { door: true, win: 'E', age: true, plaster: true, tgt: '#d2bc92' }); // earth plaster before 1878
  const mWallMu = pbr('wall_mudbrick', 'timed', { tgt: '#9a8a72' }); // garden walls, ruins, stalls, poles
  const mWallN = pbr('wall_plaster_white', 'timed', { modern: true, tgt: '#ffffff' }); // round 9: modern landmarks (Tower 25, glazed towers, hotel, civic): style in vRen
  const mFibre = patch(std({ roughness: 0.96, side: THREE.DoubleSide }), 'timed', { fibre: true }); // bazaar mats, baskets, sacks: woven fibre by shader
  const mWood = patch(std({ roughness: 0.85 }), 'timed', {}); // thin poles and cross-poles: light timber, no texture
  const mRoofT = pbr('roof_tile_a', 'timed', { tgt: '#ad8c70' }); // pitched tile roofs exist only 1878 to 1950 (plus landmark churches)
  const mRoofT2 = pbr('roof_tile_b', 'timed', { tgt: '#a88a6b' });
  const mRoofF = pbr('roof_flat_earth', 'timed', { roofvar: true, age: true }); // flat earth / plaster roofs before 1878, domes, ramps
  const mRoofC = pbr('wall_plaster_white', 'timed', { roofvar: true, age: true }); // pale flat concrete roofs after 1950
  const mGhost = patch(std({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false, roughness: 1, side: THREE.DoubleSide }), 'timed', { ghost: true });
  const mRoadIn = pbr('ground_cobble', 'timed', { instant: true, road: true }, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mRoadEarth = pbr('ground_gravel', 'timed', { instant: true, road: true, earthroad: true, tgt: '#c9b18a' }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); // unpaved earth street: soft edges, worn centre
  const mFillG = pbr('ground_dry_grass', 'timed', { instant: true, road: true }, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); // silted ditch: crop strips
  const mFillE = pbr('ground_ploughed', 'timed', { instant: true, road: true }, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const mRoadOut = pbr('ground_gravel', 'timed', { instant: true, road: true }, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const surf = (kind, off, inuse) => patch(std({ roughness: 0.93, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off }), 'timed', { instant: true, road: true, surf: kind, inuse });
  const mAsph = surf('ASPHALT', -2), mPave = surf('PAVER', -2), mMark = surf('PAINT', -5, true), mAsphU = surf('ASPHALT', -2, true), mPaveU = surf('PAVER', -2, true); // streets of today; U: main streets in use that touch the buffer zone, kept free of its weeds
  // baked contact shadow: a soft dark apron on the ground round every building foot (multiplies what is under it), so the lanes read as narrow dark gaps
  const mAO = patch(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), 'timed', { ao: true });
  const mWater = patch(std({ roughness: 0.12, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 'timed', { instant: true, water: true });
  const mRiverNew = patch(std({ roughness: 0.12, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 'timed', { water: true }); // 1567 diversion: materialises like a building
  const mGhostWall = mGhost;
  // round 10a: reconstructions read as solid stone but marked: paler, desaturated, with a faint bluish edge light (RECON in the shader)
  const mWallMed = pbr('wall_castle', 'timed', { weather: true, recon: true, tgt: '#c4c2ba' });
  const mReconW = pbr('wall_plaster_white', 'timed', { door: true, win: 'E', recon: true, tgt: '#cfccc2' }); // conjectural suburb houses: pale but complete
  const mReconR = pbr('roof_flat_earth', 'timed', { roofvar: true, recon: true, tgt: '#c8c2b4' });

  await stage('materials-done');
  // ---- ground
  const gE = PBRS.ground_gravel; // round 8: packed dusty earth with small stones; the cracked-mud scan (ground_dry_earth) is kept for the river bed only
  const wpts = city.lines.filter((l) => l.kind === 'wall' && l.e !== 2).flatMap((l) => pathPts(l.p)); // fields start about 300 m outside the Venetian walls (the cleared glacis)
  let fcx = 0, fcy = 0; for (const q of wpts) { fcx += q[0]; fcy += q[1]; } fcx /= wpts.length || 1; fcy /= wpts.length || 1;
  const fieldR = (wpts.reduce((a, q) => a + Math.hypot(q[0] - fcx, q[1] - fcy), 0) / (wpts.length || 1) || 600) + 260;
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const gmat = patch(new THREE.MeshStandardMaterial({ map: gE.map, normalMap: gE.normal, roughness: 0.95, envMapIntensity: ENVI }), 'ground', { ground: true, world: gE.size, fields: true, gain: gainOf('ground_gravel', '#c5b393'),
    extra: { tGrass: PBRS.ground_dry_grass.map, tPlough: PBRS.ground_ploughed.map, tCrack: PBRS.ground_dry_earth.map, uGainC: v3(gainOf('ground_dry_earth')), uGainG: v3(gainOf('ground_dry_grass')), uGainP: v3(gainOf('ground_ploughed')), uField: fieldR } });
  patchTerrain(gmat); // round 6: heightfield ground (built later, once the buildings and roads are known); the mesh is filled in below
  const ground = new THREE.Mesh(new THREE.BufferGeometry(), gmat);
  ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground);
  // L2: compile every material's shader program now, in parallel (KHR_parallel_shader_compile), while the geometry is built below. Proxy meshes
  // carry the same attribute layout as the real ones, so the real meshes find their programs in three's cache. Depth (shadow) materials are
  // compiled in an empty scene with copies of the lights, like the shadow pass sees them.
  const warmP = (function warmShaders() {
    const wb = new Builder(); wb.face([[0, 0, 0], [1, 0, 0], [0, 0, 1]], [0, 1, 0], null, new THREE.Color(1, 1, 1), 0, 1); const wgeo = wb.geometry();
    const grp = new THREE.Group(), dgrp = new THREE.Group(), dctx = new THREE.Scene();
    for (const m of PATCHED) { if (m.isMeshDepthMaterial) continue; const o = new THREE.Mesh(wgeo, m); o.receiveShadow = true; grp.add(o); }
    for (const inst of [false, true]) dgrp.add(new THREE.Mesh(wgeo, depthFor('timed', inst)));
    dctx.add(sun.clone(), hemi.clone());
    const rt0 = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); renderer.setRenderTarget(rt0); mark('warm-start');
    { const gf = gmat.clone(); gf.onBeforeCompile = gmat.onBeforeCompile; gf.defines = Object.assign({}, gmat.defines, { TERR_FAST: 1 }); grp.add(new THREE.Mesh(wgeo, gf)); } // the cheap ground shader chunks.js uses while moving
    const ps = [renderer.compileAsync(grp, camera, scene), renderer.compileAsync(dgrp, camera, dctx), renderer.compileAsync(scene, camera)]; renderer.setRenderTarget(null); // the third: what is already in the scene (sky, horizon, ground)
    return Promise.all(ps).then(() => { mark('warm-done'); rt0.dispose(); });
  })();
  warmP.catch(() => {}); // a failed warm-up only means the shaders compile on first use

  // ---- builders
  const B = { wallG: new Builder(), wallL: new Builder(), wallS: new Builder(), wallR: new Builder(), wallM: new Builder(), wallW: new Builder(), wallO: new Builder(), wallC: new Builder(),
    wallE: new Builder(), wallP: new Builder(), wallMu: new Builder(), wallN: new Builder(), mats: new Builder(), wood: new Builder(), roadEarth: new Builder(), fillAE: new Builder(), fillBG: new Builder(), fillBE: new Builder(), fillAG: new Builder(), greenline: new Builder(), roofT: new Builder(), roofT2: new Builder(), roofF: new Builder(), roofC: new Builder(), ghost: new Builder(), roadIn: new Builder(), roadOut: new Builder(), asph: new Builder(), pave: new Builder(), asphU: new Builder(), paveU: new Builder(), mark: new Builder(), ao: new Builder(),
    water: new Builder(), riverNew: new Builder(), med: new Builder(), reconW: new Builder(), reconR: new Builder() }; // round 10a
  B.wallB = B.wallM; B.wallA = B.wallS;
  const cSand = C(PAL.sandstone), cPlaster = C(PAL.plaster), cTerra = C('#e9d0c0'), cMud = C(PAL.mudbrick), cConc = C('#a29f97'), cLead = C('#8e948f'), cSlate = C('#9a9a92');
  const up = [0, 1, 0];
  const P3 = (p, y) => [p[0], y, -p[1]];

  // wall class per building: S sandstone ashlar (dated, e=0), R rubble stone, M mudbrick, W white plaster, O ochre plaster; mixed by era
  function wallCls(b, fEff) {
    const r = hash2(b.r[0], b.r[1]);
    if (b.e === 0) return 'S';
    if (fEff < T_BRITISH) return earlyWallClass(r, Math.hypot(b.r[0], b.r[1] - 120)); // round 7: mud brick and earth plaster, stone bases, better stone houses near the centre (1 in 6)
    if (b.f < 1571) return r < 0.34 ? 'M' : r < 0.70 ? 'R' : r < 0.84 ? 'O' : 'W';
    if (b.f < 1878) return r < 0.28 ? 'W' : r < 0.54 ? 'O' : r < 0.78 ? 'M' : 'R';
    if (b.f < 1950) return r < 0.42 ? 'W' : r < 0.76 ? 'O' : r < 0.9 ? 'S' : 'R';
    return r < 0.62 ? 'W' : r < 0.84 ? 'O' : r < 0.94 ? 'M' : 'S';
  }
  const CLS_BASE = { S: C('#fff3e0'), R: C('#f4ece4'), M: C('#fff0e0'), W: C('#fffaf2'), O: C('#fff2d8'), E: C('#f0e4d4'), P: C('#efe3d2') };
  function wallColour(b, k, cls) { // a tint over the PBR albedo, not an albedo itself: per-building variation
    let c = CLS_BASE[cls].clone();
    c = tint(c, hash2(k, 3.3), 0.34); c.offsetHSL((hash2(k, 7.7) - 0.5) * 0.04, (hash2(k, 1.9) - 0.5) * 0.12, 0);
    if (cls === 'E' || cls === 'P') { c.multiplyScalar(0.96 + 0.2 * hash2(k, 5.5)).lerp(C('#d6c8a8'), 0.38 + 0.2 * hash2(k, 6.6)); } /* film edition: earth plaster is pale (the dry earth of the plain), not dark brown: in the wide views the early houses stood as dark cubes */ // warm greys and browns, uneven from house to house
    if (b.f >= 1950) c.multiplyScalar(0.93).lerp(C('#c9c8c4'), 0.25); // concrete-age plaster greys
    if (b.e === 1) c = desat(c, 0.25).multiplyScalar(1.02);
    return c;
  }

  // film edition (22.12.2026, the owner: 'the architecture in places is completely unfunctional'): doors and windows are drawn on every wall by a pattern, also where another house stands right against it.
  // A wall is marked as shut when, 1.1 m in front of it, at two of three points, another building of the data stands in the same years (at least 40 years or half the wall's life). The shader then leaves it blank.
  let WB9 = null; const wallShut = (a, b, f, t, flip) => { if (Q.get('shut') === '0') return false; if (!WB9) { const CELL = 24, G = new Map(), key = (i, j) => i * 8192 + j; for (const o0 of city.b) { if (o0.e === 2 || !o0.r || o0.r.length < 6) continue; const r = o0.r; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); } const o = { r, f: o0.f, t: o0.t, x0, x1, y0, y1 }; for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) { const kk = key(i, j); (G.get(kk) || G.set(kk, []).get(kk)).push(o); } } WB9 = { CELL, G, key, n: 0, all: 0 }; window.__shut = WB9; }
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1.5 || f == null || t == null) return false; const s = flip ? -1 : 1, nx = dy * s / l, ny = -dx * s / l, life = Math.min(t, 2030) - f; let hit = 0; WB9.all++;
    for (const u of [0.25, 0.5, 0.75]) { const x = a[0] + dx * u + nx * 1.1, y = a[1] + dy * u + ny * 1.1; for (const o of WB9.G.get(WB9.key(Math.floor(x / WB9.CELL), Math.floor(y / WB9.CELL))) || []) { if (x < o.x0 || x > o.x1 || y < o.y0 || y > o.y1) continue; if (Math.min(t, o.t) - Math.max(f, o.f) < Math.min(40, life * 0.5)) continue; const r = o.r; let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; if (c) { hit++; break; } } }
    if (hit >= 2) WB9.n++; return hit >= 2; };
  // film edition: one door for a house, on the wall that faces a street. Before, the pattern put a door every 9 m on every wall: into ramps, banks, drops and yards.
  // A wall can take the door if no house stands against it, if the ground before it neither rises nor falls by more than 0.8 m within 1.6 m (a bank, a ramp, a stair, the edge of the ditch),
  // and if the builder allows it. Among those the one nearest to a road of the same years wins, then the longer one. The door stands in the middle of that wall; the other walls keep their windows.
  let RG9 = null; const ONEDOOR = Q.get('onedoor') !== '0', roadNear = (x, y, f, t) => { if (!RG9) { RG9 = new Map(); for (const rd of city.roads || []) { const p = rd.p; if (!p || typeof p[0] !== 'number') continue; const rf = typeof rd.f === 'number' ? rd.f : -9999, rt = typeof rd.t === 'number' ? rd.t : 9999; for (let q = 0; q + 3 < p.length; q += 2) { const L = Math.hypot(p[q + 2] - p[q], p[q + 3] - p[q + 1]), m = Math.max(1, Math.ceil(L / 3)); for (let j = 0; j <= m; j++) { const px = p[q] + (p[q + 2] - p[q]) * j / m, py = p[q + 1] + (p[q + 3] - p[q + 1]) * j / m, kk = Math.floor(px / 16) * 8192 + Math.floor(py / 16); (RG9.get(kk) || RG9.set(kk, []).get(kk)).push([px, py, rf, rt]); } } } }
    let best = 99; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const q of RG9.get((Math.floor(x / 16) + u) * 8192 + Math.floor(y / 16) + v) || []) { if (Math.min(t, q[3]) - Math.max(f, q[2]) < 10) continue; const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) best = d; } return best; };
  /* film edition (23.12.2026): the nearest street at a place and the way it runs, for the camera (a street shot instead of a view straight down into a dense quarter) */
  let SG9 = null; const streetAt = (x, y, yr) => { if (!SG9) { SG9 = new Map(); for (const rd of city.roads || []) { const p = rd.p; if (!p || typeof p[0] !== 'number') continue; const rf = typeof rd.f === 'number' ? rd.f : -9999, rt = typeof rd.t === 'number' ? rd.t : 9999; for (let q = 0; q + 3 < p.length; q += 2) { const sg = [p[q], p[q + 1], p[q + 2], p[q + 3], rf, rt, rd.w || 4], L = Math.hypot(sg[2] - sg[0], sg[3] - sg[1]); if (L < 0.5) continue; const m = Math.max(1, Math.ceil(L / 8)), seen = new Set(); for (let j = 0; j <= m; j++) { const kk = Math.floor((sg[0] + (sg[2] - sg[0]) * j / m) / 16) * 8192 + Math.floor((sg[1] + (sg[3] - sg[1]) * j / m) / 16); if (seen.has(kk)) continue; seen.add(kk); (SG9.get(kk) || SG9.set(kk, []).get(kk)).push(sg); } } } }
    let best = null; for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) for (const q of SG9.get((Math.floor(x / 16) + u) * 8192 + Math.floor(y / 16) + v) || []) { if (yr < q[4] || yr >= q[5]) continue; const dx = q[2] - q[0], dy = q[3] - q[1], l2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / l2)), px = q[0] + dx * t, py = q[1] + dy * t, d = Math.hypot(px - x, py - y); if (d < 32 && (!best || d < best.d)) { const l = Math.sqrt(l2); best = { d, x: px, n: py, dx: dx / l, dn: dy / l, w: q[6] }; } } return best; }; window.__streetAt = streetAt;
  const levelBefore = (a, b, flip, f) => { try { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = flip ? -1 : 1, nx = dy * s / l, ny = -dx * s / l, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, yr = Math.max(1571, Math.min((f || 0) + 1, 2020)), h0 = world.sample(mx - nx * 1.2, my - ny * 1.2, 1, {}, yr).h || 0, h1 = world.sample(mx + nx * 1.6, my + ny * 1.6, 1, {}, yr).h || 0, h2 = world.sample(mx + nx * 3.2, my + ny * 3.2, 1, {}, yr).h || 0; return Math.abs(h1 - h0) < 0.8 && Math.abs(h2 - h0) < 1.4; } catch (e) { return true; } };
  window.__roadNear = roadNear; /* for the scene audit */
  function addWalls(bd, ring, h, c, f, t, k, flip, doorOk) { // ring CCW in (x,north); doorOk(a, b): may this wall have a door at its foot?
    const n = ring.length, E = [], s = flip ? -1 : 1; let u = 0, best = null;
    for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.05) continue; const shut = wallShut(a, b, f, t, flip), e = { a, b, dx, dy, l, shut, can: !shut && l >= 1.7 && (!doorOk || doorOk(a, b)), sc: 0 }; E.push(e);
      if (ONEDOOR && e.can && f != null && t != null && levelBefore(a, b, flip, f)) { const d = roadNear((a[0] + b[0]) / 2 + dy * s / l * 1.5, (a[1] + b[1]) / 2 - dx * s / l * 1.5, f, t); e.sc = 1 + (d < 16 ? 40 - d * 2 : 0) + Math.min(l, 12) * 0.5; if (!best || e.sc > best.sc) best = e; } }
    for (const e of E) { const v0 = e.shut ? 1000 : !ONEDOOR || f == null || t == null ? (doorOk && !doorOk(e.a, e.b) ? 2000 : 0) : e === best ? 3000 : 2000, u0 = v0 === 3000 ? 2.43 - e.l / 2 : u;
      bd.face([P3(e.a, 0), P3(e.b, 0), P3(e.b, h), P3(e.a, h)], [e.dy * s, 0, e.dx * s], [[u0, v0], [u0 + e.l, v0], [u0 + e.l, v0 + h], [u0, v0 + h]], c, f, t); u += e.l; }
    if (window.__doors9) { window.__doors9.n++; if (best) window.__doors9.d++; } else window.__doors9 = { n: 1, d: best ? 1 : 0 };
  }
  function triangulate(ring, holes) {
    const to2 = (r) => r.map((p) => new THREE.Vector2(p[0], p[1]));
    try { return THREE.ShapeUtils.triangulateShape(to2(ring), (holes || []).map(to2)); } catch (e) { return []; }
  }
  function addCap(bd, ring, y, c, f, t, holes) {
    const all = ring.concat(...(holes || []));
    const tris = triangulate(ring, holes);
    const idx = all.map((p) => bd.v(p[0], y, -p[1], up, p[0], -p[1], c, f, t));
    for (const tr of tris) {
      const a = all[tr[0]], b = all[tr[1]], d = all[tr[2]];
      const cr = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); // in (x,north) ccw => up
      if (cr > 0) bd.idx.push(idx[tr[0]], idx[tr[1]], idx[tr[2]]); else bd.idx.push(idx[tr[0]], idx[tr[2]], idx[tr[1]]);
    }
  }
  function addTent(bd, ring, h, rh, c, f, t) {
    const ce = centroid(ring), apex = [ce[0], h + rh, -ce[1]], n = ring.length;
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const out = [dy, 0, dx]; const nl = Math.hypot(dy, dx) || 1;
      const hint = [out[0] / nl * rh, nl * 0.5 + 0.001, out[2] / nl * rh]; // outward + up
      bd.face([P3(a, h), P3(b, h), apex], hint, [[a[0], -a[1]], [b[0], -b[1]], [apex[0], apex[2]]], c, f, t);
    }
  }

  function addLip(bd, ring, y, c, f, t) { // bevelled parapet lip round a flat roof
    const n = ring.length, ce = centroid(ring), hp = 0.55;
    const inner = ring.map((p) => { const dx = ce[0] - p[0], dy = ce[1] - p[1], l = Math.hypot(dx, dy) || 1, m = Math.min(0.5, l * 0.3); return [p[0] + dx / l * m, p[1] + dy / l * m]; });
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], ia = inner[i], ib = inner[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      if (l < 0.4) continue;
      bd.face([P3(a, y), P3(b, y), P3(b, y + hp), P3(a, y + hp)], [dy, 0, dx], null, c, f, t);
      bd.face([P3(a, y + hp), P3(b, y + hp), P3(ib, y + 0.05), P3(ia, y + 0.05)], [-dy / l * 0.5, 1, -dx / l * 0.5], null, c, f, t);
    }
  }
  // round 8: uneven parapet in the wall's own material and colour (the old bright roof-coloured band is gone): each edge has its own height, a few are broken down
  function addParapet(bd, ring, y, c, f, t, k) {
    const n = ring.length; let u = 0, bestL = 0, bestI = -1;
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      if (l < 0.4) continue;
      if (l > bestL) { bestL = l; bestI = i; }
      const r = hash2(k * 1.7, i * 3.1), hp = r < 0.14 ? 0.12 + 0.12 * r : 0.30 + 0.5 * hash2(i, k * 0.37), w = 0.26, nx = -dy / l * w, ny = dx / l * w; // inward normal (ring is CCW)
      const cc = c.clone().multiplyScalar(0.97 + 0.06 * hash2(k, i));
      bd.face([P3(a, y), P3(b, y), P3(b, y + hp), P3(a, y + hp)], [dy, 0, dx], [[u, y], [u + l, y], [u + l, y + hp], [u, y + hp]], cc, f, t);
      bd.face([P3(a, y + hp), P3(b, y + hp), P3([b[0] + nx, b[1] + ny], y + hp), P3([a[0] + nx, a[1] + ny], y + hp)], up, [[u, 0], [u + l, 0], [u + l, 0.3], [u, 0.3]], cc, f, t);
      u += l;
    }
    if (bestI >= 0 && bestL > 4 && hash2(k, 8.8) < 0.22) { // a stone water spout through the parapet, over the street
      const a = ring[bestI], b = ring[(bestI + 1) % n], dx = (b[0] - a[0]) / bestL, dy = (b[1] - a[1]) / bestL, s = 0.25 + 0.5 * hash2(k, 4.4), px = a[0] + (b[0] - a[0]) * s, py = a[1] + (b[1] - a[1]) * s;
      const ox = dy * 0.5, oy = -dx * 0.5, hw = 0.1, q = (e, o, yy) => P3([px + dx * e * hw + ox * o, py + dy * e * hw + oy * o], yy), sc = tint(C('#8a7a66'), hash2(k, 6.6), 0.3), y0 = y - 0.15, y1 = y + 0.08;
      bd.face([q(-1, 1, y1), q(1, 1, y1), q(1, 0, y1), q(-1, 0, y1)], up, null, sc, f, t);
      bd.face([q(-1, 1, y0), q(1, 1, y0), q(1, 1, y1), q(-1, 1, y1)], [oy, 0, ox], null, sc.clone().multiplyScalar(0.7), f, t);
      bd.face([q(-1, 0, y0), q(-1, 1, y0), q(-1, 1, y1), q(-1, 0, y1)], [-dy, 0, -dx], null, sc, f, t);
      bd.face([q(1, 1, y0), q(1, 0, y0), q(1, 0, y1), q(1, 1, y1)], [dy, 0, dx], null, sc, f, t);
    }
  }
  function addBay(ring, h, f, t, k) { // projecting timber bay window on the longest wall, upper storey
    const n = ring.length; let best = -1, bl = 0;
    for (let i = 0; i < n; i++) { const l = Math.hypot(ring[(i + 1) % n][0] - ring[i][0], ring[(i + 1) % n][1] - ring[i][1]); if (l > bl) { bl = l; best = i; } }
    const y0 = Math.max(2.7, h - 3.5), y1 = Math.min(h - 0.3, y0 + 1.9);
    if (bl < 5.5 || y1 - y0 < 1.2) return;
    const a = ring[best], b = ring[(best + 1) % n], dx = (b[0] - a[0]) / bl, dy = (b[1] - a[1]) / bl, nx = dy, ny = -dx;
    const sh = (hash2(k, 1.7) - 0.5) * bl * 0.3, mx = (a[0] + b[0]) / 2 + dx * sh, my = (a[1] + b[1]) / 2 + dy * sh, hw = 1.2, dp = 0.9;
    const Q = (s, o) => [mx + dx * s * hw + nx * o, my + dy * s * hw + ny * o];
    const F = [Q(-1, 0), Q(1, 0), Q(1, dp), Q(-1, dp)], col = tint(C('#6e4a2c'), hash2(k, 2.2), 0.3), uv = [[0, 2.2], [0, 2.2], [0, 2.2], [0, 2.2]], bd = B.wallB;
    bd.face([P3(F[3], y0), P3(F[2], y0), P3(F[2], y1), P3(F[3], y1)], [nx, 0, -ny], uv, col, f, t);
    bd.face([P3(F[0], y0), P3(F[3], y0), P3(F[3], y1), P3(F[0], y1)], [-dx, 0, dy], uv, col, f, t);
    bd.face([P3(F[2], y0), P3(F[1], y0), P3(F[1], y1), P3(F[2], y1)], [dx, 0, -dy], uv, col, f, t);
    bd.face([P3(F[0], y1 + 0.12), P3(F[1], y1 + 0.12), P3(F[2], y1 + 0.12), P3(F[3], y1 + 0.12)], up, uv, mixC(col, cTerra, 0.3), f, t);
    bd.face([P3(F[3], y0 - 0.05), P3(F[2], y0 - 0.05), P3(F[1], y0 - 0.05), P3(F[0], y0 - 0.05)], [0, -1, 0], uv, col, f, t);
  }

  // oriented-box helpers (landmarks). local (a along long axis, b along short axis)
  function frame(o) {
    return {
      p: (a, b, y) => [o.cx + o.ux * a + o.vx * b, y, -(o.cn + o.un * a + o.vn * b)],
      nrm: (a, b) => [o.ux * a + o.vx * b, 0, -(o.un * a + o.vn * b)],
    };
  }
  function addBox(bd, fr, a0, a1, b0, b1, y0, y1, c, f, t, uvScale) {
    const P = fr.p, N_ = fr.nrm; const s = uvScale || 1;
    const k2 = uvScale || 0.55, q = (pa, pb, pc, pd, hint, ul) => bd.face([pa, pb, pc, pd], hint, [[0, pa[1] * k2], [ul * k2, pa[1] * k2], [ul * k2, pc[1] * k2], [0, pd[1] * k2]], c, f, t);
    const La = a1 - a0, Lb = b1 - b0; void s;
    q(P(a0, b0, y0), P(a1, b0, y0), P(a1, b0, y1), P(a0, b0, y1), N_(0, -1), La);
    q(P(a1, b0, y0), P(a1, b1, y0), P(a1, b1, y1), P(a1, b0, y1), N_(1, 0), Lb);
    q(P(a1, b1, y0), P(a0, b1, y0), P(a0, b1, y1), P(a1, b1, y1), N_(0, 1), La);
    q(P(a0, b1, y0), P(a0, b0, y0), P(a0, b0, y1), P(a0, b1, y1), N_(-1, 0), Lb);
    bd.face([P(a0, b0, y1), P(a1, b0, y1), P(a1, b1, y1), P(a0, b1, y1)], [0, 1, 0], [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], c, f, t);
  }
  // surface of revolution about a vertical axis at (x, z); profile = [[r, y], ...] bottom to top
  function revolve(bd, x, z, prof, seg, c, f, t) {
    const nrm = prof.map((p, i) => {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)];
      const dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l];
    });
    const rows = [];
    for (let i = 0; i < prof.length; i++) {
      const row = [];
      for (let s = 0; s <= seg; s++) {
        const an = s / seg * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an);
        row.push(bd.v(x + ca * prof[i][0], prof[i][1], z + sa * prof[i][0], [ca * nrm[i][0], nrm[i][1], sa * nrm[i][0]], an * Math.max(prof[i][0], 0.5), prof[i][1], c, f, t));
      }
      rows.push(row);
    }
    for (let i = 0; i < prof.length - 1; i++) for (let s = 0; s < seg; s++) {
      const a = rows[i][s], b = rows[i][s + 1], d = rows[i + 1][s], e = rows[i + 1][s + 1];
      bd.idx.push(a, d, b, b, d, e);
    }
  }
  function domeProfile(R, H, y0, drum) {
    const p = [];
    if (drum > 0) { p.push([R, y0], [R, y0 + drum]); y0 += drum; p.push([R * 1.04, y0], [R * 1.04, y0 + 0.01]); }
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; p.push([R * Math.cos(a), y0 + H * Math.sin(a)]); }
    return p;
  }
  await stage('builders-done');
  // ---- landmarks (local frame: a along the long axis, b across; metres)
  const cStone = C('#efe5cc'), cRoofSt = C('#d2cabb'), cWhite = C('#fbf8f0'), cDark = C('#17110c');
  const FUV = [0.1, 0.07]; // a plain-stone spot on the ashlar tile
  function eastward(o) { return o.ux < 0 ? Object.assign({}, o, { ux: -o.ux, un: -o.un, vx: -o.vx, vn: -o.vn }) : o; }
  // wall box textured with the ashlar+lancet tile: one window row spans y0..y1; skip = faces to leave out; top = roof colour
  function boxG(bd, fr, a0, a1, b0, b1, y0, y1, c, f, t, o = {}) {
    const P = fr.p, N_ = fr.nrm, skip = o.skip || [];
    // round 8: uv.x = metres from the west end (o.u0, default a0) + 1000 * box height, uv.y = metres above the box base: the lancet shader reads both
    const hbc = Math.round(y1 - y0) * 1000, hh = y1 - y0, uW = o.u0 != null ? o.u0 : a0, vW = -60;
    const uvq = (ua, ub) => o.flat ? [FUV, FUV, FUV, FUV] : [[ua + hbc, 0], [ub + hbc, 0], [ub + hbc, hh], [ua + hbc, hh]];
    if (!skip.includes('b-')) bd.face([P(a0, b0, y0), P(a1, b0, y0), P(a1, b0, y1), P(a0, b0, y1)], N_(0, -1), uvq(a0 - uW, a1 - uW), c, f, t);
    if (!skip.includes('a+')) bd.face([P(a1, b0, y0), P(a1, b1, y0), P(a1, b1, y1), P(a1, b0, y1)], N_(1, 0), uvq(b0 - vW, b1 - vW), c, f, t);
    if (!skip.includes('b+')) bd.face([P(a1, b1, y0), P(a0, b1, y0), P(a0, b1, y1), P(a1, b1, y1)], N_(0, 1), uvq(a1 - uW, a0 - uW), c, f, t);
    if (!skip.includes('a-')) bd.face([P(a0, b1, y0), P(a0, b0, y0), P(a0, b0, y1), P(a0, b1, y1)], N_(-1, 0), uvq(b1 - vW, b0 - vW), c, f, t);
    if (o.top) (o.topB || B.roofF).face([P(a0, b0, y1), P(a1, b0, y1), P(a1, b1, y1), P(a0, b1, y1)], up, null, o.top, f, t);
  }
  function gableTri(fr, a, b0, b1, yb, yt, dir, c, f, t) {
    const P = fr.p;
    B.wallG.face([P(a, b0, yb), P(a, b1, yb), P(a, (b0 + b1) / 2, yt)], fr.nrm(dir, 0), [FUV, FUV, FUV], c, f, t);
  }
  function gableRoof(fr, a0, a1, bh, y, rise, c, f, t, rb = B.roofF) { // low-pitched stone-coloured roof over b in [-bh, bh], eaves at y
    const P = fr.p, e = 0.5;
    for (const s of [-1, 1]) { const n = fr.nrm(0, s); rb.face([P(a0, s * (bh + e), y - 0.4), P(a1, s * (bh + e), y - 0.4), P(a1, 0, y + rise), P(a0, 0, y + rise)], [n[0] * rise, bh + e, n[2] * rise], null, c, f, t); }
  }
  function apse(fr, aE, ra, Ha, wc, rc, f, t, n = 9, rb = B.roofF) { // rounded east end: half-cylinder wall + conical half roof
    const P = fr.p, ap = [], tw = Ha / 2.4; let u = 0;
    for (let i = 0; i <= n; i++) { const th = -Math.PI / 2 + Math.PI * i / n; ap.push([aE + ra * Math.cos(th), ra * Math.sin(th)]); }
    for (let i = 0; i < n; i++) {
      const p = ap[i], q = ap[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), th = -Math.PI / 2 + Math.PI * (i + 0.5) / n, nn = fr.nrm(Math.cos(th), Math.sin(th));
      B.wallG.face([P(p[0], p[1], 0), P(q[0], q[1], 0), P(q[0], q[1], Ha), P(p[0], p[1], Ha)], nn, [[u / tw, 0], [(u + l) / tw, 0], [(u + l) / tw, 1], [u / tw, 1]], wc, f, t); u += l;
      rb.face([P(p[0], p[1], Ha), P(q[0], q[1], Ha), P(aE, 0, Ha + ra * 0.55)], [nn[0] * 0.55, 1, nn[2] * 0.55], null, rc, f, t);
    }
  }
  function finPrism(fr, aC, hw, poly, c, f, t) { // thin slab with profile poly [[b, y], ...] extruded along a
    const P = fr.p, bd = B.wallG; let ar = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; ar += p[0] * q[1] - q[0] * p[1]; }
    const sg = ar > 0 ? 1 : -1, nn = fr.nrm(0, 1);
    bd.face(poly.map(([b_, y]) => P(aC + hw, b_, y)), fr.nrm(1, 0), poly.map(() => FUV), c, f, t);
    bd.face(poly.map(([b_, y]) => P(aC - hw, b_, y)), fr.nrm(-1, 0), poly.map(() => FUV), c, f, t);
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], nb = (q[1] - p[1]) * sg, ny = -(q[0] - p[0]) * sg;
      bd.face([P(aC - hw, p[0], p[1]), P(aC + hw, p[0], p[1]), P(aC + hw, q[0], q[1]), P(aC - hw, q[0], q[1])], [nn[0] * nb, ny, nn[2] * nb], [FUV, FUV, FUV, FUV], c, f, t);
    }
  }
  let LEDRA_AT = null;
  let SOPHIA = null; // round 11: footprint of St Sophia in data coordinates (for the event scenes)
  function minaret(bd, x, z, y0, Hm, f, t, c) { // slender shaft, one balcony, conical cap
    const bal = Hm * 0.76;
    const prof = [[1.7, 0], [1.7, 2.2], [1.15, 2.5], [1.0, bal], [1.95, bal + 0.15], [1.95, bal + 1.2], [1.15, bal + 1.3], [0.95, Hm], [1.2, Hm], [0, Hm + Hm * 0.28]].map(([r, y]) => [r, y + y0]);
    revolve(bd, x, z, prof, 14, c || cWhite.clone().multiplyScalar(1.3), f, t);
  }

  function minaretO(bd, x, z, y0, Hm, f, t, c) { // round 11: octagonal lower part, round shaft, two balconies, slim conical cap (as in the 1878 photographs)
    const b1 = Hm * 0.62, b2 = Hm * 0.9;
    revolve(bd, x, z, [[2.3, 0], [2.3, Hm * 0.3], [1.5, Hm * 0.3 + 0.2]].map(([r, y]) => [r, y + y0]), 8, c, f, t);
    revolve(bd, x, z, [[1.5, Hm * 0.3 + 0.2], [1.2, Hm * 0.34], [1.05, b1], [1.7, b1 + 0.12], [1.7, b1 + 1.0], [1.05, b1 + 1.1], [0.95, Hm * 0.97], [1.2, Hm], [0.7, Hm + 0.2], [0, Hm + Hm * 0.3]].map(([r, y]) => [r, y + y0]), 14, c, f, t);
  }
  function gothic(b, o0, f, t) {
    const o = b.k === 'st-sophia' ? (() => { const e0 = eastward(o0), dL = e0.L - 70; return Object.assign({}, e0, { W: Math.min(e0.W, 24), L: 70, cx: e0.cx - dL / 2 * e0.ux, cn: e0.cn - dL / 2 * e0.un }); })() : eastward(o0), fr = frame(o), P = fr.p, bd = B.wallG, grand = b.k === 'st-sophia'; // round 13: the west front is 24 m wide (OSM front 23.7 m; the footprint box was 41 m wide, which made everything 1.7 times too big for the 1878 photograph)
    const L = o.L, W = o.W, aisled = W >= 20, Wn = aisled ? W * 0.5 : W, H = grand ? 15.5 : (b.k === 'bedesten' ? 10 : b.h); /* round 13: nave terrace 15.5 m, Bedesten about 10 m (estimates) */
    if (grand) { SOPHIA = { x: o.cx, y: o.cn, w: L, d: W, h: H, rot: Math.atan2(o.un, o.ux) }; window.__sophia = SOPHIA; }
    const ra = Math.min(Wn / 2, L * 0.16), aE = L / 2 - ra, ha = aisled ? H * 0.56 : H, yC = aisled ? ha : 0; // round 12: the clerestory starts at the terrace (was ha + 1.3: a gap one could see the ground through)
    const uW9 = grand ? -L / 2 + 0.08 : -L / 2; /* round 95: St Sophia's nave front stands 8 cm behind the faces of its west towers: they overlapped by 2 m on each side in one plane and flickered in a strip from the porch to the top */ const Tw = grand ? 8 : 0, Ht = grand ? 16 : H * 1.2 /* round 13: west towers 16 m, hardly above the nave */, aW = grand ? -L / 2 + Tw + 0.06 : -L / 2;
    const wc = grand ? tint(C('#cfc8b8'), hash2(o.cx, o.cn), 0.1) : tint(cStone, hash2(o.cx, o.cn), 0.1), RB = B.wallL; // round 12: pale weathered stone; roofs and terraces in the same stone
    // round 11, St Sophia in stages, as far as the facts go: foundation 1209; "cathedral (incomplete)" with the nave delayed by the 1267 earthquake; nave and west end done for the consecration of 1326;
    // flat terrace roofs (1878 photographs); the two minarets on the unfinished west towers from the conquest of 1570. Nothing else is shown.
    const staged = grand && f < 1267, fE = staged ? 1267 : f, fW = staged ? 1326 : f, xs = grand ? -L / 2 + (aE + L / 2) * 0.5 : 0, tc = grand ? C('#dcd5c4') : null;
    if (staged) { /* round 33: the unfinished church as rising walls and pier bases, no longer a solid slab: the choir half up (a king is crowned here in 1225), the nave hardly above its foundations. How high each part stood in which year is not recorded */
      const opt = { flat: true, top: tc || cRoofSt }, rise_ = (a0, a1, h0, h1, t1, ends) => { const n = Math.max(1, Math.round((a1 - a0) / 3.1)), w = (a1 - a0) / n;
        for (const s of [-1, 1]) for (let i = 0; i < n; i++) boxG(bd, fr, a0 + i * w, a0 + (i + 1) * w + 0.01, s > 0 ? W / 2 - 1.1 : -W / 2, s > 0 ? W / 2 : -W / 2 + 1.1, 0, h0 + (h1 - h0) * hash2(i * 3.7 + s, a0 + 9.1), wc, f, t1, opt);
        for (const s of [-1, 1]) for (let i = 0; i <= n; i += 2) boxG(bd, fr, a0 + i * w - 0.6, a0 + i * w + 0.6, s * Wn / 2 - 0.6, s * Wn / 2 + 0.6, 0, h0 * 0.8 + (h1 - h0) * hash2(i * 5.1 + s, a0 + 2.3), wc, f, t1, opt);
        if (ends) { const m = Math.max(1, Math.round(W / 3)); for (let i = 0; i < m; i++) if (Math.abs(i - (m - 1) / 2) > 0.8) boxG(bd, fr, ends - 0.55, ends + 0.55, -W / 2 + i * W / m, -W / 2 + (i + 1) * W / m + 0.01, 0, h0 + (h1 - h0) * hash2(i * 2.9, a0 + 4.4), wc, f, t1, opt); } };
      rise_(-L / 2, xs, 0.7, 1.7, fW, -L / 2 + 0.55); rise_(xs, aE, 5.2, 7.8, fE, 0); for (let i = 0; i < 7; i++) { const g = (i + 0.5) / 7 * Math.PI - Math.PI / 2, q = fr.p(aE + Math.cos(g) * (ra - 0.5), Math.sin(g) * (ra - 0.5), 0), c9 = Math.cos(g), s9 = Math.sin(g), w9 = ra * Math.PI / 14 + 0.12, F9 = { p: (a, b2, y) => { const u = aE + c9 * (ra - 0.5 + a) - s9 * b2, v = s9 * (ra - 0.5 + a) + c9 * b2; return fr.p(u, v, y); }, nrm: (a, b2) => fr.nrm(c9 * a - s9 * b2, s9 * a + c9 * b2) }; void q; boxG(bd, F9, -0.5, 0.5, -w9, w9, 0, 5 + 2.4 * hash2(i, 6.1), wc, f, fE, opt); }
      boxG(bd, fr, -L / 2, aE, -W / 2, W / 2, 0, 0.2, C('#cdbf9f'), f, fW, opt); }
    if (grand) {
      boxG(bd, fr, uW9, xs, -Wn / 2, Wn / 2, yC, H, wc, fW, t, { skip: ['a+'], u0: -L / 2, top: tc, topB: RB });
      boxG(bd, fr, xs, aE, -Wn / 2, Wn / 2, yC, H, wc, fE, t, { skip: ['a-'], u0: -L / 2, top: tc, topB: RB }); // round 12: east wall closed behind the apse
      boxG(bd, fr, xs, xs + 0.02, -Wn / 2, Wn / 2, yC, H, wc, fE, fW, { skip: ['b-', 'b+', 'a+'], u0: -L / 2 }); // the open end of the unfinished eastern part, until the nave is built
      if (aisled) {
        boxG(bd, fr, uW9, xs, -Wn / 2, Wn / 2, 0, yC, wc, fW, t, { skip: ['b-', 'b+', 'a+'], u0: -L / 2 });
        boxG(bd, fr, xs, aE, -Wn / 2, Wn / 2, 0, yC, wc, fE, t, { skip: ['b-', 'b+', 'a-'], u0: -L / 2 });
        for (const s of [-1, 1]) boxG(bd, fr, xs, xs + 0.02, s > 0 ? Wn / 2 : -W / 2, s > 0 ? W / 2 : -Wn / 2, 0, ha, wc, fE, fW, { skip: ['b-', 'b+', 'a+'], u0: -L / 2 }); // round 12: open end of the aisles while the nave is unbuilt
      }
    } else {
      boxG(bd, fr, uW9, aE, -Wn / 2, Wn / 2, yC, H, wc, f, t, { u0: -L / 2 }); // round 12: east wall closed (the apse hid the open end)
      if (aisled) boxG(bd, fr, uW9, aE, -Wn / 2, Wn / 2, 0, yC, wc, f, t, { skip: ['b-', 'b+'], u0: -L / 2 }); // west front below the clerestory
      const rise = Wn * 0.17;
      gableRoof(fr, -L / 2 - 0.4, aE + 0.1, Wn / 2, H, rise, C('#b9b0a0'), f, t, RB);
      gableTri(fr, uW9, -Wn / 2, Wn / 2, H, H + rise, -1, wc, f, t);
      gableTri(fr, aE + 0.02, -Wn / 2, Wn / 2, H, H + rise, 1, wc, f, t);
    }
    if (aisled) for (const s of [-1, 1]) {
      const b0 = s > 0 ? Wn / 2 : -W / 2, b1 = s > 0 ? W / 2 : -Wn / 2, n = fr.nrm(0, s);
      if (grand) { // flat terrace over the aisle, behind a low parapet
        boxG(bd, fr, aW, xs, b0, b1, 0, ha, wc, fW, t, { skip: [s > 0 ? 'b-' : 'b+', 'a+'], u0: -L / 2, top: tc, topB: RB });
        boxG(bd, fr, xs, aE, b0, b1, 0, ha, wc, fE, t, { skip: [s > 0 ? 'b-' : 'b+', 'a-'], u0: -L / 2, top: tc, topB: RB });
        boxG(bd, fr, aW, aE, s > 0 ? W / 2 - 0.35 : -W / 2, s > 0 ? W / 2 : -W / 2 + 0.35, ha, ha + 0.7, wc, fW, t, { flat: true, top: tc, topB: RB }); // round 12: low parapet round the terrace
      } else {
        boxG(bd, fr, aW, aE, b0, b1, 0, ha, wc, f, t, { skip: [s > 0 ? 'b-' : 'b+'], u0: -L / 2 });
        RB.face([P(aW, s * (W / 2 + 0.5), ha - 0.3), P(aE, s * (W / 2 + 0.5), ha - 0.3), P(aE, s * Wn / 2, ha + 1.3), P(aW, s * Wn / 2, ha + 1.3)], [n[0] * 0.2, 1, n[2] * 0.2], null, C('#b9b0a0'), f, t); // round 12: lean-to roof, stone coloured
      }
    }
    apse(fr, aE, ra, aisled ? H * 0.74 : H * 0.92, wc, C('#b9b0a0'), fE, t, 9, RB);
    // buttress piers along the sides, with small pinnacles on the flying ones
    const Lb = aE + L / 2, nbay = Math.max(2, Math.floor(Lb / 6.5));
    for (let i = 1; i <= nbay; i++) {
      const a = -L / 2 + i * 6.5; if (a > aE - 1.2 || (grand && a < -L / 2 + Tw + 1.5)) continue;
      const fb = grand && a < xs ? fW : fE;
      for (const s of [-1, 1]) {
        const bo = s * (W / 2), bi = s * (W / 2 + 0.9), pp = P(a, s * (W / 2 + 2.4), 0);
        if (roadsG.near(pp[0], -pp[2], 3.6) || roadsG.near(P(a, s * (W / 2 + 0.9), 0)[0], -P(a, s * (W / 2 + 0.9), 0)[2], 2.4)) continue;
        const ht = aisled ? ha + 0.6 : H * 0.8;
        boxG(bd, fr, a - 0.45, a + 0.45, Math.min(bo, bi), Math.max(bo, bi), 0, ht, wc, grand ? fb : f, t, { flat: true, top: tc || cRoofSt, topB: RB });
        if (grand) boxG(bd, fr, a - 0.3, a + 0.3, Math.min(bo, bi) + 0.1, Math.max(bo, bi) - 0.1, ht, ht + 2.4, wc, fb, t, { flat: true, top: tc, topB: RB }); // pinnacle
        if (aisled) { // round 12: short flyer from the pier top over the aisle roof; it ends on the clerestory wall, never beyond the pier (so never over a road)
          const yw = ha + (H - ha) * 0.62, bW = s * (Wn / 2 + 0.05), bP = s * (W / 2 + 0.5);
          finPrism(fr, a, 0.26, [[bP, ht + 0.5], [bW, yw], [bW, yw - 0.9], [bP, ht - 0.6]], wc, grand ? fb : f, t);
        }
      }
    }
    if (grand) { // west front: two low, broad, unfinished towers; a three-arched porch; a very large traceried window above it
      const fw = Math.max(fW, 1326 > f ? fW : f);
      for (const s of [-1, 1]) {
        const b0 = s > 0 ? W / 2 - Tw : -W / 2, b1 = s > 0 ? W / 2 : -W / 2 + Tw;
        boxG(bd, fr, -L / 2, -L / 2 + Tw, b0, b1, 0, Ht, wc, fw, t, { top: tc, topB: RB });
        { const pm = P(-L / 2 + Tw / 2, s * (W / 2 - Tw / 2), Ht); minaretO(B.wallL, pm[0], pm[2], Ht, 25 / 1.3, Math.max(fw, 1570.72), t, C('#ece4d4')); } /* film edition: 25 m above the tower (was 18): in Thomson's photograph of 1878 the minaret rises about one and a quarter times the height of the tower above it */ // minarets: 1570 (one source), standing on the stumps
      }
      const pb = W / 2 - Tw, ph = H * 0.28, a0 = -L / 2 - 3.4; // round 13: the porch is low (photograph 1878)
      boxG(bd, fr, a0, -L / 2, -pb, pb, 0, ph, wc, fw, t, { skip: ['a+'], top: tc, topB: RB });
      const hw = pb / 4, ah = ph * 0.6;
      for (const cb of [-pb * 2 / 3, 0, pb * 2 / 3]) for (const [sc, dz, col3] of [[1.0, 0.08, C('#7a6c5a')], [0.8, 0.1, C('#3e352b')], [0.55, 0.12, C('#15110e')]]) {
        /* film edition (22.12.2026, the owner: 'disproportionate windows or doors in agia sofia'): the three arches of the porch rose 2-3 m above the porch itself (their points stood over its roof as flat dark shapes). Now they fit under its parapet: one springing line, the inner orders lower and narrower */
        const top9 = ph - 0.55, base9 = Math.min(hw * 0.9, top9 * 0.33), h3 = base9 * sc, a3 = Math.max(0.9, top9 - base9 * 1.55), top3 = a3 + h3 * 1.55, pts = [P(a0 - dz, cb - h3, 0), P(a0 - dz, cb + h3, 0)]; void ah;
        for (let q = 0; q <= 6; q++) { const k = q / 6; pts.push(P(a0 - dz, cb + h3 * (1 - Math.pow(k, 1.7)), a3 + k * (top3 - a3))); }
        for (let q = 5; q >= 0; q--) { const k = q / 6; pts.push(P(a0 - dz, cb - h3 * (1 - Math.pow(k, 1.7)), a3 + k * (top3 - a3))); }
        bd.face(pts, fr.nrm(-1, 0), pts.map(() => FUV), col3, fw, t); }
      { const hwW = Wn * 0.36 /* film edition: the great window fills most of the width between the towers (photograph of 1878); it was a narrow slot */, y0w = ph + 0.8, y1w = H * 0.72 - hwW * 0.6, pw = [P(-L / 2 - 0.1, -hwW, y0w), P(-L / 2 - 0.1, hwW, y0w)]; // the great west window
        for (let q = 0; q <= 8; q++) { const k = q / 8; pw.push(P(-L / 2 - 0.1, hwW * (1 - Math.pow(k, 1.9)), y1w - hwW * 0.6 + k * hwW * 1.2)); }
        for (let q = 7; q >= 0; q--) { const k = q / 8; pw.push(P(-L / 2 - 0.1, -hwW * (1 - Math.pow(k, 1.9)), y1w - hwW * 0.6 + k * hwW * 1.2)); }
        bd.face(pw, fr.nrm(-1, 0), pw.map(() => FUV), C('#4a4034'), fw, t);
        for (const m of [-0.5, 0, 0.5]) bd.face([P(-L / 2 - 0.2, hwW * m - 0.12, y0w), P(-L / 2 - 0.2, hwW * m + 0.12, y0w), P(-L / 2 - 0.2, hwW * m + 0.12, y1w - 0.5), P(-L / 2 - 0.2, hwW * m - 0.12, y1w - 0.5)], fr.nrm(-1, 0), [FUV, FUV, FUV, FUV], C('#b9ad96'), fw, t); }
    } else if (b.k === 'haydar-pasha' || b.k === 'omeriye') { // became mosques in 1571: one minaret by the west end
      const pm = b.k === 'omeriye' ? [138.2, 0, 296] : [177.9, 0, -308.2]; /* round 23: read off the photo of 2014 */ minaret(B.wallL, pm[0], pm[2], 0, Math.max(18, H * 1.7), Math.max(f, 1571), t, C('#ece4d4'));
    }
  }
  // round 17: plain openings with round (or pointed) heads, as dark shapes just in front of a wall. side: 'a' = a row along the long axis at b = at, 'b' = across at a = at
  function openings(fr, side, at, from, to, n, y, w, h, f, t, o = {}) {
    const P = fr.p, sg = (o.out || Math.sign(at)) * 0.07, c = o.c || C('#1c1510'); for (let i = 0; i < n; i++) { const m = from + (to - from) * (i + 0.5) / n, q = (d, yy) => (side === 'a' ? P(m + d, at + sg, yy) : P(at + sg, m + d, yy)), pts = [q(-w / 2, y), q(w / 2, y)], r = w / 2, rise = o.pointed ? w * 0.95 : r;
      for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI; pts.push(q(r * Math.cos(a), y + h - rise + rise * Math.pow(Math.sin(a), o.pointed ? 0.75 : 1))); }
      B.wallL.face(pts, side === 'a' ? fr.nrm(0, Math.sign(sg)) : fr.nrm(Math.sign(sg), 0), pts.map(() => [0.2, 0.2]), c, f, t); }
  }
  // St John's (1662): one aisle under a barrel vault, buttresses outside, a portico in the west, no dome (Nicosia Municipality; Deputy Ministry of Tourism)
  function singleAisle(b, o0, f, t) {
    const o = eastward(o0), fr = frame(o), P = fr.p, L = o.L, W = o.W, h = b.h, wc = tint(cStone, hash2(o.cx, o.cn), 0.1), aE = L / 2 - Math.min(W * 0.2, 3), aW = -L / 2 + 4.2, rh = W * 0.2;
    addBox(B.wallL, fr, aW, aE, -W / 2, W / 2, 0, h, wc, f, t, 1);
    for (const s of [-1, 1]) { const n = fr.nrm(0, s); B.roofT.face([P(aW - 0.3, s * (W / 2 + 0.35), h), P(aE + 0.3, s * (W / 2 + 0.35), h), P(aE + 0.3, 0, h + rh), P(aW - 0.3, 0, h + rh)], [n[0] * rh, W / 2, n[2] * rh], null, cTerra, f, t);
      for (let i = 0; i < 6; i++) { const a = aW + (aE - aW) * (i + 0.5) / 6; addBox(B.wallL, fr, a - 0.45, a + 0.45, s > 0 ? W / 2 : -W / 2 - 1.1, s > 0 ? W / 2 + 1.1 : -W / 2, 0, h * 0.78, wc, f, t, 1); }
      openings(fr, 'a', s * W / 2, aW + (aE - aW) / 12, aE - (aE - aW) / 12, 5, h * 0.48, 0.9, h * 0.3, f, t); }
    gableTri(fr, aW, -W / 2, W / 2, h, h + rh, -1, wc, f, t); gableTri(fr, aE + 0.02, -W / 2, W / 2, h, h + rh, 1, wc, f, t); apse(fr, aE, Math.min(W * 0.3, 4), h * 0.72, wc, cTerra, f, t, 8);
    addBox(B.wallL, fr, -L / 2, aW, -W / 2, W / 2, 0, h * 0.52, wc, f, t, 1); openings(fr, 'b', -L / 2, -W / 2 + 0.6, W / 2 - 0.6, 3, 0, 2.2, h * 0.4, f, t); openings(fr, 'b', aW, -1.2, 1.2, 1, h * 0.66, 1.3, 2.2, f, t);
  }
  function orthodox(b, o0, f, t) {
    const o = eastward(o0), fr = frame(o), P = fr.p, L = o.L, W = o.W, h = b.h, wc = tint(cStone, hash2(o.cx, o.cn), 0.1);
    const aE = L / 2 - Math.min(W * 0.2, 3);
    addBox(B.wallL, fr, -L / 2, aE, -W / 2, W / 2, 0, h, wc, f, t, 1); for (const s of [-1, 1]) openings(fr, 'a', s * W / 2, -L / 2 + 1, aE - 1, Math.max(3, Math.round(L / 6)), h * 0.5, 1, h * 0.28, f, t); openings(fr, 'b', -L / 2, -1.6, 1.6, 1, 0, 2.2, 3.8, f, t); // round 17: small round-headed windows, not Gothic lancets
    const R = Math.max(2.4, Math.min(W, L) * 0.3), c0 = P(0, 0, 0), rh = 1.8, rc = mixC(cTerra, cLead, 0.4);
    revolve(B.roofF, c0[0], c0[2], domeProfile(R, R * 0.9, h, 2.6), 18, rc, f, t);
    for (const s of [-1, 1]) { const n = fr.nrm(0, s); B.roofT.face([P(-L / 2, s * W / 2, h), P(aE, s * W / 2, h), P(aE, 0, h + rh), P(-L / 2, 0, h + rh)], [n[0] * rh, W / 2, n[2] * rh], null, cTerra, f, t); }
    gableTri(fr, -L / 2, -W / 2, W / 2, h, h + rh, -1, wc, f, t); gableTri(fr, aE + 0.02, -W / 2, W / 2, h, h + rh, 1, wc, f, t);
    apse(fr, aE, Math.min(W * 0.3, 4), h * 0.8, wc, cTerra, f, t, 8);
    if (b.k === 'faneromeni' || b.k === 'trypiotis') { // campanile at the west end
      const tw = 2.6, ht = h * 2.1, a0 = -L / 2 - tw * 2 + 0.3;
      boxG(B.wallG, fr, a0, a0 + tw * 2, -tw, tw, 0, ht, wc, f, t);
      const yb = ht - 5.5, e = 0.08;
      for (const [aa, bb, na, nb_] of [[a0 + tw, -tw - e, 0, -1], [a0 + tw, tw + e, 0, 1], [a0 - e, 0, -1, 0], [a0 + tw * 2 + e, 0, 1, 0]]) {
        const pts = na === 0
          ? [P(aa - 1, bb, yb), P(aa + 1, bb, yb), P(aa + 1, bb, yb + 3), P(aa, bb, yb + 4.2), P(aa - 1, bb, yb + 3)]
          : [P(aa, bb - 1, yb), P(aa, bb + 1, yb), P(aa, bb + 1, yb + 3), P(aa, bb, yb + 4.2), P(aa, bb - 1, yb + 3)];
        B.wallG.face(pts, fr.nrm(na, nb_), pts.map(() => FUV), cDark, f, t);
      }
      const apx = P(a0 + tw, 0, ht + 6.5);
      for (const [pa, pb_, ha_, hb] of [[a0, -tw, a0 + tw * 2, -tw], [a0 + tw * 2, -tw, a0 + tw * 2, tw], [a0 + tw * 2, tw, a0, tw], [a0, tw, a0, -tw]]) {
        const p1 = P(pa, pb_, ht), p2 = P(ha_, hb, ht), mid = [(pa + ha_) / 2 - (a0 + tw), (pb_ + hb) / 2], nn = fr.nrm(mid[0], mid[1]);
        B.roofT.face([p1, p2, apx], [nn[0], 0.8 * Math.hypot(mid[0], mid[1]), nn[2]], null, mixC(cTerra, cLead, 0.5), f, t);
      }
    }
  }

  function mosque(b, o0, f, t, withMinaret) {
    const o = eastward(o0), fr = frame(o), P = fr.p, L = o.L, W = o.W, h = b.h, wc = tint(cStone, hash2(o.cx, o.cn), 0.1);
    addBox(B.wallL, fr, -L / 2, L / 2, -W / 2, W / 2, 0, h, wc, f, t, 1); addBox(B.roofF, fr, -L / 2 - 0.25, L / 2 + 0.25, -W / 2 - 0.25, W / 2 + 0.25, h, h + 0.35, mixC(cLead, cMud, 0.3), f, t, 1);
    for (const s of [-1, 1]) { const nW = Math.max(3, Math.round(L / 5)); openings(fr, 'a', s * W / 2, -L / 2 + 0.8, L / 2 - 0.8, nW, 1.4, 1.1, 2.3, f, t); openings(fr, 'a', s * W / 2, -L / 2 + 0.8, L / 2 - 0.8, nW, h * 0.62, 0.8, h * 0.2, f, t); openings(fr, 'b', s * L / 2, -W / 2 + 1, W / 2 - 1, 3, h * 0.6, 0.8, h * 0.2, f, t); } // round 17: two rows of plain windows
    if (b.k === 'arab-ahmet') { const pw = Math.min(W * 0.86, 14), x0 = -L / 2 - 4.2, ph = h * 0.5; addBox(B.wallL, fr, x0, -L / 2, -pw / 2, pw / 2, ph - 0.9, ph, wc, f, t, 1); for (let i = 0; i < 4; i++) { const q = -pw / 2 + pw * i / 3; addBox(B.wallL, fr, x0, x0 + 0.5, q - 0.25, q + 0.25, 0, ph - 0.9, wc, f, t, 1); } for (let i = 0; i < 3; i++) { const pc = P(x0 + 2.1, -pw / 2 + pw * (i + 0.5) / 3, 0); revolve(B.roofF, pc[0], pc[2], domeProfile(pw / 6.6, pw / 7.5, ph, 0), 12, cLead, f, t); } } // a porch with three small domes (Jeffery 1918)
    const R = b.k === 'arab-ahmet' ? Math.min(W, L) * 0.3 : Math.max(3, Math.min(W, L) * 0.36), c0 = P(0, 0, 0), df = b.k === 'omeriye' ? 1571 : f;
    revolve(B.roofF, c0[0], c0[2], domeProfile(R, R * 0.85, h, 1.8), 20, cLead, df, t);
    if (L > 14) for (const s of [-1, 1]) { const pc = P(L * 0.32, s * W * 0.28, h); revolve(B.roofF, pc[0], pc[2], domeProfile(R * 0.4, R * 0.35, 0, 0).map(([r, y]) => [r, y + h]), 12, cLead, df, t); }
    if (withMinaret) { const pm = P(-L / 2 + 1, W / 2 + 1.8, 0); minaret(B.wallL, pm[0], pm[2], 0, 26, Math.max(f, 1571), t, C('#ece4d4')); }
  }

  function gate(b, o, f, t) {
    const fr = frame(o), P = fr.p, L = o.L, W = o.W, h = b.h, wc = cStone;
    addBox(B.wallL, fr, -L / 2, L / 2, -W / 2, W / 2, 0, h, wc, f, t, 1);
    for (const s of [-1, 1]) { // dark arched passage on both faces across the short axis
      const pts = [P(-2, s * (W / 2 + 0.12), 0), P(2, s * (W / 2 + 0.12), 0)];
      for (let i = 0; i <= 8; i++) { const an = i / 8 * Math.PI; pts.push(P(2 * Math.cos(an), s * (W / 2 + 0.12), 3.2 + 2 * Math.sin(an))); }
      B.wallL.face(pts, fr.nrm(0, s), pts.map(() => [0.2, 0.2]), C('#120c08'), f, t);
    }
    const tp = P(0, 0, 0);
    revolve(B.roofF, tp[0], tp[2], domeProfile(Math.min(W, L) * 0.3, 2.4, h, 0), 14, cLead, f, t);
    for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) addBox(B.wallL, fr, i * (L / 7) - 0.6, i * (L / 7) + 0.6, s * W / 2 - 0.4, s * W / 2 + 0.4, h, h + 1.1, wc, f, t, 1); // merlons
  }

  function han(b, o, f, t, k) { // inn: arcaded block round a sunken courtyard (footprint enlarged to a believable size when OSM gives a node-sized stub)
    const L = o.L, W = o.W, hh = Math.max(b.h, 8), wc = cStone;
    const ring = [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]].map(([a, bb]) => [o.cx + o.ux * a + o.vx * bb, o.cn + o.un * a + o.vn * bb]);
    const ce = centroid(ring), inner = ring.map((p) => [ce[0] + (p[0] - ce[0]) * 0.58, ce[1] + (p[1] - ce[1]) * 0.58]);
    addWalls(B.wallL, ring, hh, wc, f, t, k, false);
    addWalls(B.wallL, inner.slice().reverse(), hh, wc, f, t, k, false); // courtyard faces
    addCap(B.roofF, ring, hh, C('#d9cdb6'), f, t, [inner.slice().reverse()]);
    addCap(B.roadIn, inner, 0.16, C('#e6dccb'), f, t); // paved court
    const fr = frame(o), P = fr.p; // gatehouse arch on the south-facing long side
    { const il = L * 0.29, iw = W * 0.29; // round 17: two floors of arches round the court (Wikipedia: two floors round an open courtyard)
      for (const s of [-1, 1]) for (const y of [0.2, hh * 0.52]) { openings(fr, 'a', s * iw, -il, il, Math.max(4, Math.round(il * 2 / 4)), y, 2.5, hh * 0.38, f, t, { out: -s, c: C('#3a2c1e') }); openings(fr, 'b', s * il, -iw, iw, Math.max(3, Math.round(iw * 2 / 4)), y, 2.5, hh * 0.38, f, t, { out: -s, c: C('#3a2c1e') }); }
      for (const s of [-1, 1]) { openings(fr, 'a', s * W / 2, -L / 2 + 2, L / 2 - 2, Math.round(L / 5), hh * 0.6, 0.8, 1.5, f, t); openings(fr, 'b', s * L / 2, -W / 2 + 2, W / 2 - 2, Math.round(W / 5), hh * 0.6, 0.8, 1.5, f, t); }
      if (b.k === 'buyuk-han') { const m = 2.3; for (const sa of [-1, 1]) for (const sb of [-1, 1]) addBox(B.wallL, fr, sa * m - 0.3, sa * m + 0.3, sb * m - 0.3, sb * m + 0.3, 0, 3, wc, f, t, 1); addBox(B.wallL, fr, -m - 0.35, m + 0.35, -m - 0.35, m + 0.35, 3, 5.6, wc, f, t, 1); for (const s of [-1, 1]) { openings(fr, 'a', s * (m + 0.35), -m, m, 2, 3.7, 0.7, 1.4, f, t); openings(fr, 'b', s * (m + 0.35), -m, m, 2, 3.7, 0.7, 1.4, f, t); } const c0 = P(0, 0, 0); revolve(B.roofF, c0[0], c0[2], domeProfile(2.3, 2, 5.6, 0), 14, cLead, f, t); } } // the small mosque over a fountain in the middle of the court (Wikipedia)
    for (const s of [-1, 1]) {
      const pts = [P(-2.2, s * (W / 2 + 0.12), 0), P(2.2, s * (W / 2 + 0.12), 0)];
      for (let i = 0; i <= 8; i++) { const an = i / 8 * Math.PI; pts.push(P(2.2 * Math.cos(an), s * (W / 2 + 0.12), 3.6 + 2.2 * Math.sin(an))); }
      B.wallL.face(pts, fr.nrm(0, s), pts.map(() => [0.2, 0.2]), C('#120c08'), f, t);
    }
  }

  const cMon = { stone: C('#e2d8c0'), granite: C('#767d88'), white: C('#eee8da'), dark: C('#1c1713'), glass: C('#1a2a30'), wood: C('#6b5238') };
  function addLandmark(b, ring, type, f, t, k) {
    let o = obb(ring); if (!o) return false;
    if (MONUMENT_MIN[type]) { // round 7: column, hammam, aqueduct, monument, school, government, theatre by landmark `form`
      const m = MONUMENT_MIN[type]; o = Object.assign({}, o, { L: Math.max(o.L, m[0]), W: Math.max(o.W, m[1]) }); o = eastward(o);
      const keep = CUR_H; CUR_H = type === 'school' ? 8.4 * 1.15 + 1 : type === 'government' ? 12.4 * 1.15 + 1 : Math.max(12, b.h * 1.6);
      buildMonument(type, o, { stone: B.wallL, plaster: B.wallS, roof: B.roofF, f, t, h: b.h, c: cMon });
      CUR_H = keep; return true;
    }
    const mn = { gothic: [22, 11], orthodox: [14, 10], mosque: [17, 13], tekke: [14, 12], han: [56, 36] }[type];
    if (mn) o = Object.assign({}, o, { L: Math.max(o.L, mn[0]), W: Math.max(o.W, mn[1]) });
    if (type === 'gothic') gothic(b, o, f, t);
    else if (type === 'orthodox' && b.k === 'st-john') singleAisle(b, Object.assign({}, o, { L: Math.max(o.L, 26), W: Math.max(o.W, 10) }), f, t);
    else if (type === 'hall') { addWalls(B.wallS, ring, b.h, C('#efe4cc'), f, t, k, false); addHip(B.roofC, ring, o, b.h, 3.2, C('#a7a49c'), f, t); const fr = frame(o); for (const s of [-1, 1]) { openings(fr, 'a', s * o.W / 2, -o.L / 2 + 2, o.L / 2 - 2, Math.round(o.L / 7), 0, 3, b.h * 0.62, f, t); openings(fr, 'b', s * o.L / 2, -o.W / 2 + 2, o.W / 2 - 2, Math.round(o.W / 7), 0, 3, b.h * 0.62, f, t); } } // a plain market hall with wide doors
    else if (type === 'arcaded') { addWalls(B.wallL, ring, b.h, C('#ead9b6'), f, t, k, false); gardenWings(ring, b.h, 2.8, B.roofT, C('#f3dcc8'), f, t); for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 7) continue; const e = { cx: (p[0] + q[0]) / 2, cn: (p[1] + q[1]) / 2, ux: (q[0] - p[0]) / l, un: (q[1] - p[1]) / l, vx: -(q[1] - p[1]) / l, vn: (q[0] - p[0]) / l, L: l, W: 0 }, fr = frame(e); openings(fr, 'a', -0.001, -l / 2 + 1, l / 2 - 1, Math.max(1, Math.round(l / 5)), 0.3, 2.6, b.h * 0.44, f, t, { out: -1, c: C('#4a3826') }); openings(fr, 'a', -0.001, -l / 2 + 1, l / 2 - 1, Math.max(1, Math.round(l / 3.4)), b.h * 0.56, 1.3, b.h * 0.3, f, t, { out: -1 }); } } // rows of round arches on both floors (neo-Byzantine, 1956 to 1960)
    else if (type === 'orthodox') orthodox(b, o, f, t);
    else if (type === 'mosque' || type === 'tekke') mosque(b, o, f, t, type === 'mosque');
    else if (type === 'gate') gate(b, o, f, t);
    else if (type === 'han') han(b, o, f, t, k);
    else return false;
    return true;
  }

  const plans = planBuilder({ B, C, addBox, openings, revolve, domeProfile, tint, hash2, setHeight: (h) => { CUR_H = h * 1.1 + 1; } });
  let LEDR = null; const ledraHouse = ledraBuilder({ B, C, addBox, tint, hash2, revolve, setHeight: (h) => { CUR_H = h; }, rings: () => LEDR || (LEDR = city.b.filter((q) => q.f < 400 && !q.k)) });
  const worship = worshipBuilder({ THREE, B, obb, addBox, boxG, openings, revolve, domeProfile, apse, tint, C, cStone, hash2, setHeight: (h) => { CUR_H = h * 1.15 + 1; } });
  const ottoman = ottomanBuilder({ B, C, addBox, openings, revolve, domeProfile, addCap, hash2, setHeight: (h) => { CUR_H = h * 1.1 + 1; } });
  const LM_TYPE = { 'st-sophia': 'gothic', 'haydar-pasha': 'gothic', 'armenian-church': 'gothic', 'bedesten': 'gothic', 'chrysaliniotissa': 'orthodox', 'trypiotis': 'orthodox', 'faneromeni': 'orthodox', 'st-john': 'orthodox', 'omeriye': 'gothic', 'arab-ahmet': 'mosque', 'bayraktar': 'mosque', 'mevlevi-tekke': 'tekke', 'famagusta-gate': 'gate', 'kyrenia-gate': 'gate', 'paphos-gate': 'gate', 'buyuk-han': 'han', 'kumarcilar-han': 'han' };
  function lmType(b) { // round 7: by the `form` field of history.json when present, else the old id / name rule (city/period.js)
    const li = hist.landmarks[b.k] || {};
    return landmarkModel(b.k, (b.n || '') + ' ' + (li.name || ''), li.form);
  }

  // round 9: modern landmarks (built 1900 or later, no stone model): Tower 25 white with small square openings and planted terraces; glazed towers; hotel in render; industrial / civic concrete.
  // Chosen by orm and from-year, not castle stone. The style is carried in vRen (modern.js).
  function modernTheatre(b, ring, f, t, k, h) { // the municipal theatre of 1967 is described as neoclassical: pale walls, a cornice, columns along the street front; the state theatre of 2013 is plain civic concrete. Heights of the parts are estimates
    if (b.k !== 'municipal-theatre') { modernLandmark(b, ring, f, t, k, h); const c = centroid(ring), a = 0.36; CUR_H = h + 10; CUR_REN = 0; const fl = ring.map((p) => [c[0] + (p[0] - c[0]) * a, c[1] + (p[1] - c[1]) * a]); addWalls(B.wallL, fl, h + 7, C('#d9d5cb'), f, t, k, false); addCap(B.roofC, fl, h + 7, C('#bdbab3'), f, t); return; } // the tower over the stage
    CUR_H = h + 8; CUR_REN = 0; addWalls(B.wallL, ring, h - 2, C('#f3ead3'), f, t, k, false); addAO(ring, f, t); addCap(B.roofC, ring, h - 2, C('#d9d4c7'), f, t); addLip(B.roofC, ring, h - 2, C('#fbf6ea'), f, t);
    const A = [-793, -247.5], E = [-784.6, -219], L = Math.hypot(E[0] - A[0], E[1] - A[1]), ux = (E[0] - A[0]) / L, un = (E[1] - A[1]) / L, fr = frame({ cx: (A[0] + E[0]) / 2, cn: (A[1] + E[1]) / 2, ux, un, vx: un, vn: -ux }), w = C('#fbf6ea'), m = 12.5;
    addBox(B.wallL, fr, -m, m, 0, 5.6, 0, 0.9, C('#e9e0cb'), f, t, 1); addBox(B.wallL, fr, -m, m, 0, 5.4, h - 2.9, h - 1.2, w, f, t, 1); addBox(B.wallL, fr, -m - 0.3, m + 0.3, 0, 5.7, h - 1.2, h - 0.9, w, f, t, 1);
    for (let i = 0; i < 8; i++) { const q = fr.p(-m + 0.9 + (2 * m - 1.8) * i / 7, 4.7, 0); revolve(B.wallL, q[0], q[2], [[0.72, 0.9], [0.72, 1.2], [0.52, 1.35], [0.44, h - 3.7], [0.7, h - 3.3], [0.7, h - 2.9]], 14, w, f, t); }
    openings(fr, 'a', 0.05, -m + 1.5, m - 1.5, 5, 0.9, 2, 4.4, f, t, { out: 1 });
    const c = centroid(ring), fl = [[-11, -8], [11, -8], [11, 8], [-11, 8]].map(([a, d]) => [c[0] - 12 * un * 0 - 13 * 0.94 + a * 0.4 + d * 0.9, c[1] + 5 - a * 0.9 + d * 0.4]); addWalls(B.wallL, signedArea(fl) < 0 ? fl.slice().reverse() : fl, h + 5, C('#eee4cc'), f, t, k, false); addCap(B.roofC, signedArea(fl) < 0 ? fl.slice().reverse() : fl, h + 5, C('#cfcabd'), f, t); // the stage tower
  }
  function modernLandmark(b, ring, f, t, k, h) {
    const form = (lmInfo[b.k] || {}).form || '';
    let style = -1;
    if (b.k === 'tower-25') style = 0.10; else if (form === 'tower') style = 0.36; else if (form === 'hotel' || form === 'hospital') style = 0.60; else if (form === 'industrial') style = 0.86;
    else if ((form === 'government' || form === 'theatre' || form === 'palace' || form === 'museum') && f >= 1960) style = 0.62;
    if (style < 0) return false;
    const keepH = CUR_H, keepR = CUR_REN; CUR_H = h * 1.15 + 1; CUR_REN = style;
    const white = new THREE.Color(1, 1, 1), tall = style < 0.5;
    addWalls(B.wallN, ring, h, white, f, t, k, false); addAO(ring, f, t);
    CUR_REN = 0; addCap(B.roofC, ring, h, tint(C('#cfcdc8'), hash2(k, 4.4), 0.15), f, t);
    if (tall) { // plant room on the roof, set back
      const ce = centroid(ring), inner = ring.map((p) => [ce[0] + (p[0] - ce[0]) * 0.55, ce[1] + (p[1] - ce[1]) * 0.55]);
      CUR_H = (h + 4) * 1.15 + 1; CUR_REN = style; addWalls(B.wallN, inner, h + 4, white, f, t, k, false); CUR_REN = 0; addCap(B.roofC, inner, h + 4, tint(C('#b9b7b2'), hash2(k, 5.5), 0.1), f, t);
    }
    CUR_H = keepH; CUR_REN = keepR; return true;
  }
  await stage('landmarks-done');
  // ---- buildings
  await tick();
  const landmarks = []; const nearIdx = []; const occl = []; // occl: footprint circles with heights, for the label occlusion test // for tree felling
  const yardTrees = [], roofItems = []; // courtyard trees; stair huts, domes, jars / tanks, laundry posts on flat roofs
  const cAOd = new THREE.Color(0.50, 0.46, 0.42), cAOl = new THREE.Color(1, 1, 1);
  function addAO(ring, f, t) { // soft contact-shadow apron, 2.6 m wide, darkest at the wall foot
    const n = ring.length, bd = B.ao, w = 2.6, y = 0.17;
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.6) continue;
      const ox = dy / l * w, oy = -dx / l * w;
      const i0 = bd.v(a[0], y, -a[1], up, 0, 0, cAOd, f, t), i1 = bd.v(b[0], y, -b[1], up, 0, 0, cAOd, f, t);
      const i2 = bd.v(b[0] + ox, y, -(b[1] + oy), up, 0, 0, cAOl, f, t), i3 = bd.v(a[0] + ox, y, -(a[1] + oy), up, 0, 0, cAOl, f, t);
      // 3D: x = x, z = -north; counter-clockwise seen from above
      bd.idx.push(i0, i3, i2, i0, i2, i1);
    }
  }
  function addHip(bd, ring, o, h, rise, c, f, t) { // pitched roof with hipped ends: the ridge runs along the long axis
    const half = Math.max(0, (o.L - o.W) / 2) * 0.96, r0 = [o.cx - o.ux * half, o.cn - o.un * half], r1 = [o.cx + o.ux * half, o.cn + o.un * half];
    const dx = r1[0] - r0[0], dy = r1[1] - r0[1], l2 = dx * dx + dy * dy;
    const rp = (p) => { let s = l2 > 1e-6 ? ((p[0] - r0[0]) * dx + (p[1] - r0[1]) * dy) / l2 : 0; s = Math.max(0, Math.min(1, s)); return [r0[0] + dx * s, h + rise, -(r0[1] + dy * s)]; };
    const n = ring.length;
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], pa = P3(a, h), pb = P3(b, h), ra = rp(a), rb = rp(b);
      const rm = [(ra[0] + rb[0]) / 2, (ra[1] + rb[1]) / 2, (ra[2] + rb[2]) / 2];
      const e1 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]], e2 = [rm[0] - pa[0], rm[1] - pa[1], rm[2] - pa[2]];
      let nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (nn[1] < 0) nn = [-nn[0], -nn[1], -nn[2]];
      if (Math.hypot(nn[0], nn[1], nn[2]) < 1e-6) continue;
      const same = Math.hypot(ra[0] - rb[0], ra[2] - rb[2]) < 0.05;
      bd.face(same ? [pa, pb, ra] : [pa, pb, rb, ra], nn, null, c, f, t);
    }
  }
  // round 20: pitched roofs on houses with wings: each edge gets a lean-to slope up to an inset ridge line (a mansard-like skin that follows any outline)
  function gardenWings(ring, h, rise, rb, c, f, t) {
    const n = ring.length, d = rise * 2.1, inn = [];
    for (let i = 0; i < n; i++) {
      const p = ring[(i + n - 1) % n], a = ring[i], q = ring[(i + 1) % n], l1 = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, l2 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1;
      const n1 = [-(a[1] - p[1]) / l1, (a[0] - p[0]) / l1], n2 = [-(q[1] - a[1]) / l2, (q[0] - a[0]) / l2]; // inward normals of a ccw ring
      const k = 1 + n1[0] * n2[0] + n1[1] * n2[1], m = Math.min(d, Math.min(l1, l2) * 0.48 + 0.4) / Math.max(0.35, k); inn.push([a[0] + (n1[0] + n2[0]) * m, a[1] + (n1[1] + n2[1]) * m]);
    }
    if (signedArea(inn) < 4) { addTent(rb, ring, h, rise, c, f, t); return; }
    for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n], ia = inn[i], ib = inn[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.3) continue; rb.face([P3(a, h), P3(b, h), P3(ib, h + rise), P3(ia, h + rise)], [dy / l * 0.5, 0.9, dx / l * 0.5], null, c, f, t); }
    addCap(rb, inn, h + rise, c, f, t);
  }
  // round 20: a house without its roof: broken walls seen from outside and inside, rubble and weeds on the floor
  function shellLeft(ring, h, bd, c, f, t, k) {
    const ce = centroid(ring), n = ring.length, cc = c.clone().multiplyScalar(0.82), inn = ring.map((p) => { const dx = ce[0] - p[0], dy = ce[1] - p[1], l = Math.hypot(dx, dy) || 1, m = Math.min(0.55, l * 0.3) / l; return [p[0] + dx * m, p[1] + dy * m]; });
    const top = (i) => h * (0.42 + 0.5 * hash2(k * 3.1 + i, 4.7));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = ring[i], b = ring[j], ia = inn[i], ib = inn[j], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.4) continue;
      const ha = top(i), hb = top(j);
      bd.face([P3(a, 0), P3(b, 0), P3(b, hb), P3(a, ha)], [dy, 0, dx], [[0, 0], [l, 0], [l, hb], [0, ha]], cc, f, t);
      bd.face([P3(ib, 0), P3(ia, 0), P3(ia, ha), P3(ib, hb)], [-dy, 0, -dx], [[0, 0], [l, 0], [l, ha], [0, hb]], cc, f, t);
      bd.face([P3(a, ha), P3(b, hb), P3(ib, hb), P3(ia, ha)], [0, 1, 0], null, cc, f, t);
    }
    addCap(B.roofF, inn, 0.25, tint(C(hash2(k, 8.8) < 0.55 ? '#8d8a5e' : '#b3a284'), hash2(k, 2.4), 0.3), f, t);
  }
  function inRing(p, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function roofStructs(ring, o, h, f, t, rg, area) { // random small things on a flat roof; era decides which
    if (!o) return;
    const ang = Math.atan2(o.un, o.ux) + (rg() < 0.5 ? 0 : Math.PI / 2);
    const spot = (m) => { for (let tr = 0; tr < 6; tr++) { const a = (rg() - 0.5) * (o.L - 2 * m), b = (rg() - 0.5) * (o.W - 2 * m), p = [o.cx + o.ux * a + o.vx * b, o.cn + o.un * a + o.vn * b]; if (inRing(p, ring)) return p; } return null; };
    const put = (type, p, a, to, s) => { if (type === 'jar') return; /* film edition: no big jars on the roofs (they read as balls, and no source shows them there) */ if (type === 'hut') a = Math.max(a, 1925); /* a stair-head room belongs to the concrete roofs of the 20th century; the earth roofs before were reached by a ladder or an outside stair (assumed) */ if (p && to > a) roofItems.push({ type, x: p[0], y: h, z: -p[1], rot: ang + (rg() - 0.5) * 0.5, a, to, s, r: rg(), fixed: true }); };
    if (area > 70 && rg() < 0.30) put('hut', spot(2.5), f, t, 0.85 + rg() * 0.4);
    if (area > 90 && f < 1878 && rg() < 0.07) put('dome', spot(2.5), f, t, 0.8 + rg() * 0.8);
    if (rg() < 0.28) { const p = spot(1.5); put('jar', p, f, Math.min(t, 1950), 0.9 + rg() * 0.3); if (p && rg() < 0.5) put('jar', [p[0] + 0.9, p[1] + 0.4], f, Math.min(t, 1950), 0.8 + rg() * 0.3); }
    if (rg() < 0.45) put('tank', spot(1.5), Math.max(f, 1950), t, 0.8 + rg() * 0.4); // water tanks from 1950
    if (rg() < 0.34) put('solar', spot(2.0), Math.max(f, 1970), t, 0.9 + rg() * 0.3); // round 9: solar water heater (panel and tank) from about 1970
    if (area > 60 && rg() < 0.16) put('line', spot(2.5), f, t, 1);
  }
  const lmInfo = Object.assign({}, hist.lost || {}, hist.landmarks || {});
  const world = makeWorld(city, { med: MED }); if (MED) world.setMedieval(MED); let rampKilled = 0; // round 10a
  const green10 = GREEN ? prepareGreenery(GREEN, world) : null; // round 10a: ground mask texture (grass, zone, ruins)
  { const cg = document.getElementById('credit-green'); if (cg && GREEN && GREEN.attribution) cg.textContent = GREEN.attribution; } // round 10a: Copernicus attribution from the data file
  // the Venetians cleared the ground for the fortress in 1567: older buildings standing in the rampart's earth footprint end then
  const rampT = (b) => { if (b.f >= 1567 || b.t <= 1567 || b.e === 2 || b.k) return b.t; for (let i = 0; i < b.r.length; i += 2) { const d = world.sd(b.r[i], b.r[i + 1]); if (d > -37 && d < 4) { rampKilled++; return 1567; } } return b.t; };
  // ---- round 7: fewer houses before 1878 (travellers: a city of gardens, open ground and ruins), walled garden plots from the 1882 plan
  const plotList = ((GARD && Array.isArray(GARD.r)) ? GARD.r : []).filter((p) => ![[0, 1], [2, 1], [2, 3], [0, 3]].some(([a, b]) => inRing([p[a], p[b]], SUK_GROUND.r)) && !inRing([(p[0] + p[2]) / 2, (p[1] + p[3]) / 2], SUK_GROUND.r)); // round 31: no garden beds in the lanes of the bazaar
  const plotGrid = new Map(), PC = 48;
  plotList.forEach((q, i) => { for (let gx = Math.floor(q[0] / PC); gx <= Math.floor(q[2] / PC); gx++) for (let gy = Math.floor(q[1] / PC); gy <= Math.floor(q[3] / PC); gy++) { const kk = gx + ',' + gy; (plotGrid.get(kk) || plotGrid.set(kk, []).get(kk)).push(i); } });
  const plotAt = (x, y) => { const l = plotGrid.get(Math.floor(x / PC) + ',' + Math.floor(y / PC)); if (!l) return null; for (const i of l) { const q = plotList[i]; if (x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]) return q; } return null; };
  const roadsG = roadGrid(city.roads), cMudW = C('#c9bda6'), cBedA = C('#8c8a5a'), cBedB = C('#6f7f44');
  const gardenTrees = []; const thin = { hidden: 0, inPlot: 0, in1650Before: 0, in1650After: 0, eligible: 0 };
  // round 8: the Long Market route is found before the houses are thinned, so the houses on both sides of the covered street all stay
  const bzRoute = (() => { const need = { 'paphos-gate': null, 'famagusta-gate': null, bedesten: null };
    for (const b of city.b) if (b.k in need && b.e === 0) { const r = []; for (let i = 0; i < b.r.length; i += 2) r.push([b.r[i], b.r[i + 1]]); need[b.k] = centroid(r); }
    const lm0 = need['paphos-gate'] && need['famagusta-gate'] && need.bedesten ? longMarket(city.roads, need['paphos-gate'], need['famagusta-gate'], need.bedesten, 1e9) : null;
    if (!lm0) return null;
    // the covered stretch is the 220 m of the Long Market with the most houses on BOTH sides (the cathedral square has none)
    const cen = []; for (const b of city.b) if (!b.k && b.e !== 2 && b.f <= 1700 && b.t > 1700) { const r = []; for (let i = 0; i < b.r.length; i += 2) r.push([b.r[i], b.r[i + 1]]); cen.push(centroid(r)); }
    const pts = lm0.whole, cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const side = (x, y, tx, ty) => { let l = 0, r = 0; for (const c of cen) { const dx = c[0] - x, dy = c[1] - y; if (dx * dx + dy * dy > 625) continue; if (dx * -ty + dy * tx > 0) l++; else r++; } return Math.min(l, r, 2); };
    const sc = pts.map((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], p0 = pts[Math.max(i - 1, 0)], tx = q[0] - p0[0], ty = q[1] - p0[1], l = Math.hypot(tx, ty) || 1; return side(p[0], p[1], tx / l, ty / l); });
    let best = 0, bi = 0, bj = Math.min(pts.length - 1, 1);
    for (let i = 0; i < pts.length; i++) { let j = i, s = 0; while (j + 1 < pts.length && cum[j + 1] - cum[i] <= 220) { j++; s += sc[j] * (cum[j] - cum[j - 1]); } if (s > best) { best = s; bi = i; bj = j; } }
    const out = pts.slice(bi, bj + 1); ping('bazaar stretch score ' + best.toFixed(0) + ' of ' + (cum[cum.length - 1]).toFixed(0) + ' m route, houses ' + cen.length); return out.length > 1 ? { pts: out, whole: pts } : lm0; })();
  const nearBazaar = (x, y) => { if (!bzRoute) return false; const p = bzRoute.pts; for (let i = 0; i + 1 < p.length; i++) { const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1, s = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)); if (Math.hypot(x - ax - dx * s, y - ay - dy * s) < 15) return true; } return false; };
  const earlyH = (b, k) => { const r = hash2(k, 31.1), two = b.h >= 5.2 ? r < 0.7 : r < 0.18; return two ? 6.2 + 0.9 * hash2(k, 32.2) : 3.2 + 0.8 * hash2(k, 33.3); };
  { const q = city.b.find((b) => b.k === 'trypiotis'); if (q && !city.b.some((b) => b.old668)) city.b.push({ r: q.r, h: 7, f: 1480, t: q.f - 0.02, e: 1, old668: 1 }); } // round 39: the Church of the Archangel before 1695 (Hackett, synod of 1668); its form is not known
  const stood = []; // round 22: every building as it is drawn (outline, years), for the streets and the foundations below
  const minor = []; // round 23: churches and mosques that are no landmarks of their own, for the event scenes
  let details_ = null; const detailsOf = () => details_ || (details_ = buildDetails({ B, C, addBox, revolve, setHeight: (h) => { CUR_H = h; } }));
  const LM9 = []; // round 91: the landmarks (filled before the houses are drawn): no other house stands inside one in its years
  const houseOne = (b, k) => {
    let ring = []; for (let i = 0; i < b.r.length; i += 2) ring.push([b.r[i], b.r[i + 1]]);
    if (signedArea(ring) < 0) ring.reverse();
    if (!b.k && LM9.length) { const c9 = centroid(ring); for (const L of LM9) { if (Math.max(b.f, L.f) >= Math.min(b.t, L.t) || c9[0] < L.bb[0] || c9[0] > L.bb[2] || c9[1] < L.bb[1] || c9[1] > L.bb[3] || !inRing(c9, L.ring)) continue; if (b.f < L.f) b = Object.assign({}, b, { t: Math.min(b.t, L.f) }); else if (L.t < b.t) b = Object.assign({}, b, { f: Math.max(b.f, L.t) }); else return; } if (!(b.t > b.f)) return; }
    if (b.t < 9000 && !b.k && b.e !== 2) { const c = centroid(ring); ring = ring.map((p) => { const dx = c[0] - p[0], dy = c[1] - p[1], l = Math.hypot(dx, dy) || 1, m = Math.min(0.22, l * 0.1) / l; return [p[0] + dx * m, p[1] + dy * m]; }); } // round 22: its successor stands on the same outline; without this the two flicker into each other while one is built and the other goes
    if (b.e === 2 && !b.k && b.f > 300) { const q = orientedBox(ring), L = Math.min(Math.max(q.w, q.d), 10 + 4 * hash2(k, 5.1)), D = Math.min(Math.min(q.w, q.d), 6.4 + 2.2 * hash2(k, 5.7)), a = q.rot + (q.w >= q.d ? 0 : Math.PI / 2), ca = Math.cos(a), sa = Math.sin(a); ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [q.x + ca * u * L / 2 - sa * v * D / 2, q.n + sa * u * L / 2 + ca * v * D / 2]); b = Object.assign({}, b, { e: 1, r: ring.flat(), assumed: 1 }); if (ring.some((p) => world.inOldBed(p[0], p[1], 3.5) || world.medDepth(p[0], p[1]) > 0.05 || (world.medSd(p[0], p[1]) > -4 && world.medSd(p[0], p[1]) < 30))) return; }
    // round 52: the outlines are those of today. Where an undated outline is large (shops, blocks, schools), the old town had several small houses round a yard: they stand until the large building comes, under the British
    if (!b.k && b.e === 1 && !b.assumed && !b.cell && !b.w && b.f < T_BRITISH && signedArea(ring) > 235) { const q = orientedBox(ring), wide = q.w >= q.d, L = Math.max(q.w, q.d), D = Math.min(q.w, q.d), a0 = q.rot + (wide ? 0 : Math.PI / 2), ca = Math.cos(a0), sa = Math.sin(a0), nu = Math.max(2, Math.round(L / 11)), nv = Math.max(1, Math.round(D / 8.5)), cu = L / nu, cv = D / nv, until = Math.min(b.t, 1884 + 52 * hash2(k, 8.8)), W9 = (u, v) => [q.x + ca * u - sa * v, q.n + sa * u + ca * v]; let made = 0;
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = -L / 2 + (i + 0.5) * cu, v = -D / 2 + (j + 0.5) * cv, edge = i === 0 || j === 0 || i === nu - 1 || j === nv - 1, r1 = hash2(k + i * 0.37, j + 2.2), r2 = hash2(k + j * 0.53, i + 5.5), m = W9(u, v); if (!inRing(m, ring) || (nu * nv > 2 && (!edge || r1 < 0.17))) continue; const hu = cu / 2 * (0.82 + 0.17 * r2), hv = cv / 2 * (0.82 + 0.17 * r1), du = (cu / 2 - hu) * (r1 - 0.5) * 1.6, dv = (cv / 2 - hv) * (r2 - 0.5) * 1.6, P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, z]) => W9(u + du + s * hu, v + dv + z * hv)); if (!P.every((p9) => inRing(p9, ring))) continue; /* round 91: a small house stays on its own ground, not on the neighbour's */ made++;
        houseOne(Object.assign({}, b, { r: P.flat(), t: until, cell: 1, h: 3 + 3.6 * r2, f: b.f + (made > 1 ? Math.min(60, (until - b.f) * 0.3) * r1 : 0) }), k + 0.0137 * (i * nv + j + 1)); }
      if (made) { thin.split = (thin.split || 0) + 1; if (until >= b.t - 1) return; b = Object.assign({}, b, { f: until, assumed: 1 }); } }
    const area = signedArea(ring); let t = rampT(b); const h = (b.f < T_BRITISH && !b.k && b.e !== 2) ? earlyH(b, k) : Math.max(2.5, b.h); // round 8: pre-1878 houses are one or two storeys
    let f = b.f; const fOrig = f; const fAll = f;
    if (MED && !b.k && b.e !== 0 && f < 1567 && t > 1567 && ring.some((p) => world.inOldBed(p[0], p[1], 1.5) || world.medDepth(p[0], p[1]) > 0.2 || Math.abs(world.medSd(p[0], p[1])) < 3.5)) { f = Math.min(t, 1883 + 17 * hash2(k, 9.1)); thin.bedHidden = (thin.bedHidden || 0) + 1; }
    else if (MED && !b.k && b.e !== 0 && f < 1883 && t > 1883 && world.inWall(ring[0][0], ring[0][1]) && ring.some((p) => world.inOldBed(p[0], p[1], 0.5))) { f = 1883 + 17 * hash2(k, 9.1); thin.bedHidden = (thin.bedHidden || 0) + 1; } // round 18: nor between 1567 and 1881, while the old bed lay open in the town // round 10a: no house in the old river bed, the medieval ditch or under the wall before 1567; round 15: the old bed stays open until it is covered in 1881 (Hermes Street), so houses come in 1883 to 1900
    if (b.e === 1 && !b.k && !b.assumed && f < T_BRITISH && t > f) { // estimated, non-landmark, standing before 1878
      const ce0 = centroid(ring), inside = world.inWall(ce0[0], ce0[1]);
      if (inside) {
        thin.eligible++;
        const pl = plotAt(ce0[0], ce0[1]);
        if (pl && pl[4] > f && pl[4] < 9999 && !nearBazaar(ce0[0], ce0[1])) { f = Math.min(Math.max(f, pl[4]), t); thin.inPlot++; } // on a plot the 1882 plan shows as open: it is built over only at t
        else if (stableHash(b) < HOUSE_THIN_SHARE && !roadsG.near(ce0[0], ce0[1], 14, true) && !nearBazaar(ce0[0], ce0[1])) { f = Math.min(t, Math.max(f, T_BRITISH + 2 + 66 * hash2(k, 6.6))); thin.hidden++; /* round 20: these plots fill up one by one under the British, not all in 1878 */ if (CAPTURE) (window.__ruins = window.__ruins || []).push(ce0); gardenTrees.push(...buildRuin(ring, fOrig, { bdWall: B.wallMu, cWall: cMudW }, k * 1.37)); { /* film edition: where a ruin stands, for the scenes */ let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of ring) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const R9 = window.__ruinG || (window.__ruinG = new Map()), o9 = [x0 - 1.2, x1 + 1.2, y0 - 1.2, y1 + 1.2, fOrig, f]; for (let u = Math.floor(o9[0] / 40); u <= Math.floor(o9[1] / 40); u++) for (let v = Math.floor(o9[2] / 40); v <= Math.floor(o9[3] / 40); v++) { const kk = u * 8192 + v; (R9.get(kk) || R9.set(kk, []).get(kk)).push(o9); } } }
        if (fOrig <= 1650 && 1650 < t) thin.in1650Before++;
        if (f <= 1650 && 1650 < t) thin.in1650After++;
      }
    }
    if (b.e !== 2) { const c0 = centroid(ring); if (world.inWall(c0[0], c0[1])) { thin.allBefore = (thin.allBefore || 0) + (fOrig <= 1650 && 1650 < t ? 1 : 0); thin.allAfter = (thin.allAfter || 0) + (f <= 1650 && 1650 < t ? 1 : 0); } }
    CUR_H = h * (b.k && b.e === 0 ? 1.45 : 1.15) + 1; // landmarks have domes and towers above b.h
    CUR_REN = (!b.k && b.e !== 2) ? 0.001 + 0.998 * hash2(k * 1.31, 77.7) : 0; // round 9: this house's own renewal hash
    const ce = centroid(ring);
    nearIdx.push([ce[0], ce[1], Math.sqrt(area / Math.PI) * 1.2 + 3, f, b.e, t]); stood.push({ r: ring, f, t, k: b.k, e: b.e, n: b.n }); if (Q.get('dev')) window.__aud = stood;
    if (b.k) landmarks.push({ box: orientedBox(ring), id: b.k, x: ce[0], z: -ce[1], h, r: Math.max(14, Math.sqrt(area) * 0.8), f, t, e: b.e, info: lmInfo[b.k] || { name: b.n || b.k, text: '', from: f, to: t } });
    if (!b.k) { let rb9 = 0; const fl9 = []; for (const p9 of ring) { rb9 = Math.max(rb9, Math.hypot(p9[0] - ce[0], p9[1] - ce[1])); fl9.push(p9[0], -p9[1]); } occl.push([ce[0], -ce[1], rb9, h, f, t, fl9]); } /* film edition: the true outline (before: one circle per house, which left the ends of long houses open and roofed over every court) */ /* and before the early return below: the estimated houses of the early centuries were missing from this list, so the camera knew no roof there */
    if (b.e === 2) { // round 10a: the two court items are drawn by medieval.js (still clickable); suburb houses are pale and complete; only byz-castle stays a ghost
      if (b.k === 'st-dominic' || b.k === 'lusignan-castle-1211' || b.k === 'old-gsp') return; // drawn by medieval.js / stadium.js
      if (!b.k) { ledraHouse(obb(ring), h, f, t, k); return; } // round 61: ledra.js (a reconstruction: the label says so)
      const gc = C('#cfe0ea');
      addWalls(B.ghost, ring, h, gc, f, t, k, false); addCap(B.ghost, ring, h, gc, f, t); return;
    }

    if (PLANS[b.k] && b.t > 1990) { CUR_REN = 0; plans(b.k, f, t); const dt = detailsOf(); if (b.k === 'cyprus-museum') dt.museum(f, t); if (b.k === 'ledra-palace') dt.ledraPalace(f, t); return; }
    if (b.k === 'liberty-monument') { CUR_REN = 0; addAO(ring, f, t); detailsOf().liberty(f, t); return; }
    if (b.w === 'town-hall') { minor.push({ box: { x: 173.7, n: -147.8, w: 84, d: 52, rot: -0.269 }, id: b.w, x: 173.7, z: 147.8, h: 15, r: 42, f, t, e: 0, info: { name: b.n || '' } }); addAO(ring, f, t); if (!window.__thDone) { window.__thDone = 1; CUR_H = 18; CUR_REN = 0; buildTownHall(B, C, { addBox, hash2, frame }, f, t); } return; } /* round 32 */
    if (b.k === 'aqueduct') { CUR_H = 6; CUR_REN = 0; buildAqueduct(B, C, f, t); return; }
    if (b.k === 'old-hospital') { for (const [x0, x1, y0, y1] of [[-1073, -1044, -318, -306], [-1044, -1021, -335, -291], [-1021, -992, -317, -304.5]]) { const r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; addWalls(B.wallW, r, 8.6, C('#f1ead9'), f, t, k, false); addHip(B.roofT, r, obb(r), 8.6, 2.8, C('#f2dcc9'), f, t); } return; } // round 23: from the aerial photo of 1963
    if (b.w) minor.push({ box: orientedBox(ring), id: b.w, x: ce[0], z: -ce[1], h, r: Math.max(14, Math.sqrt(area) * 0.8), f, t, e: 0, info: { name: b.n || '' } });
    if (OTTOMAN[b.k] && (b.e === 0 || (b.k === 'pancyprian-gymnasium' && b.t > 1950))) { CUR_REN = 0; ottoman(b.k, f, t); addAO(ring, f, t); return; } /* round 33 */
    if (WORSHIP[b.w || b.k]) { CUR_REN = 0; worship(b.w || b.k, ring, f, t); return; }
    const type = b.k && b.e === 0 ? lmType(b) : null;
    if (type === 'square') { addCap(B.roadIn, ring, 0.17, tint(C('#e6dccb'), hash2(k, 2.2), 0.12), f, t); return; } // a square: paving, no building
    if (type === 'gate') return; // the gatehouses are built into the rampart (city/ramparts.js)
    if (type === 'theatre' && f >= 1960) { modernTheatre(b, ring, f, t, k, h); return; } /* round 33: after its own outline, not as one large box */
    if (type && addLandmark(b, ring, type, f, t, k)) return;
    if (b.k && b.e === 0 && !type && modernLandmark(b, ring, f, t, k, h)) return;
    const cls = wallCls(b, f), c = wallColour(b, k, cls), bd = B['wall' + cls];
    if (b.z) shellLeft(ring, h, bd, c, b.z, t, k); // round 20: roofless in the photo of 2014 (blocks along the buffer zone)
    if (b.z) t = b.z;
    addWalls(bd, ring, h, c, f, t, k, false);
    addAO(ring, f, t);
    const convex = hullArea(ring) < area * 1.18, r1 = hash2(k, 9.1), rg = mulberry32(k * 7 + 1);
    const tiledE = f >= 1810 && f < 1878 && convex && ring.length <= 12 && area > 90 && hash2(k, 55.5) < 0.55 * (f - 1810) / 68; // round 11: flat roofs until about 1810 (Ali Bey 1806); shallow tiled roofs then appear on some larger houses (about a quarter by 1878)
    const real = b.y !== undefined && f >= 1878; // round 20: form and colour of the roof as it stands (survey of the Department of Lands and Surveys, photo of 2014)
    if (real && b.y > 0) {
      const o = obb(ring), ph = b.q ? C(b.q) : null, tc = tint(C(r1 < 0.5 ? '#f3dccb' : '#f6e4d0'), hash2(k, 6.1), 0.3);
      if (ph) { const m = C('#b08a6c'); tc.r *= Math.min(1.35, Math.max(0.5, ph.r / m.r)); tc.g *= Math.min(1.5, Math.max(0.5, ph.g / m.g)); tc.b *= Math.min(1.7, Math.max(0.5, ph.b / m.b)); }
      if (o && ring.length <= 16 && hullArea(ring) < area * 1.3) addHip(r1 < 0.5 ? B.roofT : B.roofT2, ring, o, h, Math.min(b.y, o.W * 0.42), tc, f, t); else if (o && area > 60) gardenWings(ring, h, Math.min(b.y, 2.2), r1 < 0.5 ? B.roofT : B.roofT2, tc, f, t); else addTent(B.roofT, ring, h, Math.min(b.y, 1.8), tc, f, t);
    } else if (real) {
      const ph = desat(b.q ? C(b.q).multiplyScalar(1.45) : tint(C('#e0d6c2'), r1, 0.3), 0.05).lerp(C('#ecd9b8'), 0.34), rc = new THREE.Color(Math.min(1, ph.r), Math.min(1, ph.g), Math.min(1, ph.b));
      addCap(B.roofC, ring, h, rc, f, t); if (area > 35) addParapet(bd, ring, h, c, f, t, k);
      if (area > 40) roofStructs(ring, obb(ring), h, f, t, rg, area);
    } else if ((f >= 1878 && f < 1950 && convex && ring.length <= 12) || tiledE) { // pitched tile roof, ridge along the long axis
      const o = obb(ring), rise = Math.min(4.2, 1.2 + Math.sqrt(area) * 0.09) * (tiledE ? 0.65 : 1), tc = tint(C(r1 < 0.5 ? '#f3dccb' : '#f6e4d0'), hash2(k, 6.1), 0.5);
      tc.offsetHSL((hash2(k, 2.7) - 0.5) * 0.03, (hash2(k, 4.1) - 0.5) * 0.25, 0);
      if (o) addHip(r1 < 0.5 ? B.roofT : B.roofT2, ring, o, h, rise, tc, f, t); else addTent(B.roofT, ring, h, rise, tc, f, t);
    } else {
      const flatNew = f >= 1950;
      const rc = flatNew ? (r1 < 0.22 ? tint(C('#6e6b66'), r1 * 4, 0.3) : tint(C('#e9e6df'), r1, 0.3)) : (r1 < 0.45 ? tint(C('#f4ebda'), r1, 0.4) : r1 < 0.8 ? tint(C('#e8dac0'), r1, 0.36) : tint(C('#cbbda6'), r1, 0.3));
      const rc2 = b.e === 1 ? desat(rc, 0.25) : rc, rb = flatNew ? B.roofC : B.roofF;
      const o2 = f < 1878 && !b.k && area > 250 && convex && ring.length <= 12 ? obb(ring) : null;
      if (o2 && o2.W >= 11) { // sunken central courtyard: inset ring as a hole in the roof, courtyard walls inside, paved floor and a tree
        const s = Math.max(0.4, 1 - 4.5 / Math.sqrt(area / Math.PI)), inner = ring.map((p) => [ce[0] + (p[0] - ce[0]) * s, ce[1] + (p[1] - ce[1]) * s]).reverse();
        addCap(rb, ring, h, rc2, f, t, [inner]); addWalls(bd, inner, h, c, f, t, k, false);
        addCap(B.roadIn, inner.slice().reverse(), 0.16, tint(C('#e8dfd0'), r1, 0.3), f, t); addAO(inner, f, t);
        yardTrees.push({ x: ce[0], z: -ce[1], a: f, to: t, s: 0.5 + rg() * 0.25, r: rg(), sp: rg() < 0.5 ? 'citrus' : 'olive' });
      } else addCap(rb, ring, h, rc2, f, t);
      if (area > 35) addParapet(bd, ring, h, c, f, t, k);
      if (f >= 1571 && f < 1950 && !b.k && h >= 5.2 && ring.length <= 12 && hash2(k, 5.5) < 0.3) addBay(ring, h, f, t, k);
      if (!b.k && area > 40) roofStructs(ring, o2 || obb(ring), h, f, t, rg, area);
    }
  };
  if (EV3) { // round 31: a building whose making is told on the timeline stands from that moment on, one whose end is told goes at that moment: nothing is there, gone and built again
    const mid = (b) => { const n = b.r.length / 2; let x = 0, y = 0; for (let i = 0; i < b.r.length; i += 2) { x += b.r[i] / n; y += b.r[i + 1] / n; } return [x, y]; }; let nf = 0;
    for (const e of EV3.events) { const P = e.place, Y = e.show_year;
      if (SCENE_BUILD[e.id] === 0) { let best = null, bd = 34; for (const b of city.b) { if (!(b.k || b.w) || b.f > Y + 7 || b.t <= Y || Y - b.f > 60) continue; const c = mid(b), d = SCENE_FORCE[e.id] ? (b.k === SCENE_FORCE[e.id] ? 0 : 99) : P && P.x != null ? Math.hypot(c[0] - P.x, c[1] - P.y) : 99; if (d < bd) { bd = d; best = b; } } if (best) { const same = best.w === 'town-hall' ? city.b.filter((b) => b.w === 'town-hall') : [best]; for (const b of same) b.f = Y - 0.05; nf++; } }
      const dn = SCENE_DOWN[e.id]; if (typeof dn === 'string') for (const b of city.b) if ((b.k === dn || b.w === dn) && Math.abs(b.t - Y) < 90 && b.t < 9000) { b.t = Y - 0.02; nf++; } }
    ping('buildings tied to their own event: ' + nf); }
  // round 23: what stands on a bastion stands on its raised ground (the mosque of the Standard-bearer, the library, the town hall were sunk into the earth)
  const ON_BANK = (x, y) => Math.hypot(x + 160, y + 613) < 19; /* round 34: the library and the small house beside it stand on top of the earth bank of the D'Avila bastion; before, the bank was cut open round them */
  { const tmp = {}, all = Object.values(B); let up_ = 0;
    const PG9 = (() => { const q = city.b.find((o) => o.k === 'paphos-gate'); if (!q) return [-661, -107]; let x = 0, y = 0; const m = q.r.length / 2; for (let i = 0; i < q.r.length; i += 2) { x += q.r[i] / m; y += q.r[i + 1] / m; } return [x, y]; })();
    const barracks = (b, k, G) => {  /* round 81: the barracks above the Paphos Gate after the engraving of 1878 ('Minotaur Gate' and 'Barracks, Baffo Gate'): white walls, tiled roofs; the house over the gate has two storeys and box windows. Their exact form is an illustration */
      let ring = []; for (let i = 0; i < b.r.length; i += 2) ring.push([b.r[i], b.r[i + 1]]); if (signedArea(ring) < 0) ring.reverse();
      const o = obb(ring), small = ring.length <= 5, h = small ? 7.2 : 4.4, wc = C('#ede5d3'), rc = C('#b9694c'), f = b.f, t = b.t;
      CUR_H = h + 3; CUR_REN = 0; addWalls(B.wallW, ring, h, wc, f, t, k, false, G > 1.5 ? (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, x = (a[0] + b[0]) / 2 + dy / l * 1.6, y = (a[1] + b[1]) / 2 - dx / l * 1.6; return world.sample(x, y, 1, {}, Math.max(1571, Math.min(f + 1, 2020))).h > G - 1.4; } : null); /* film edition: a house that stands up on the rampart has its door only where the ground before the wall is as high as its floor */ addAO(ring, f, t);
      if (small && o) { addHip(B.roofT, ring, o, h, Math.min(2.2, o.W * 0.4), rc, f, t); const fr = frame(o); for (const a of [-o.L * 0.24, o.L * 0.24]) for (const sg of [-1, 1]) { const b0 = sg * o.W / 2, b1 = sg * (o.W / 2 + 0.75); addBox(B.wood, fr, a - 0.85, a + 0.85, Math.min(b0, b1), Math.max(b0, b1), 4.1, 6.0, C('#7d5c3b'), f, t); }
        if (G > 0.5) { const sc = C('#cdb48a'), L2 = o.L / 2, W2 = o.W / 2, yl = -Math.min(1.1, G * 0.5), y0 = -G - 4.5; /* the vaulted stone under the house, over the inner end of the gate passage (the engraving shows an arch below it) */
          /* film edition (22.12.2026, the owner: 'the white building is blocking the door'): the passage of the gate runs on under this house. Its floor is above the vault of the passage, and a pier stands only where it is not in the way of the road (before: the house hung 1-2 m above the ground on four corner piers, in front of the inner arch) */
          const e9 = 2, gx9 = world.sd(PG9[0] + e9, PG9[1]) - world.sd(PG9[0] - e9, PG9[1]), gy9 = world.sd(PG9[0], PG9[1] + e9) - world.sd(PG9[0], PG9[1] - e9), gl9 = Math.hypot(gx9, gy9) || 1, ax9 = [gx9 / gl9, gy9 / gl9], off9 = (q) => Math.abs((q[0] - PG9[0]) * ax9[1] - (q[1] - PG9[1]) * ax9[0]), ce9 = centroid(ring);
          for (const sg of [-1, 1]) { const b0 = sg > 0 ? W2 - 0.7 : -W2, b1 = b0 + 0.7, a0 = sg > 0 ? L2 - 0.7 : -L2, a1 = a0 + 0.7; addBox(B.wallL, fr, -L2, L2, b0, b1, yl, 0, sc, f, t); addBox(B.wallL, fr, a0, a1, -W2, W2, yl, 0, sc, f, t); }
          for (const v of ring) { const q = [v[0] + (ce9[0] - v[0]) * 0.12, v[1] + (ce9[1] - v[1]) * 0.12]; if (off9(q) < 3.1) continue; const o2 = obb([[q[0] - 0.65, q[1] - 0.65], [q[0] + 0.65, q[1] - 0.65], [q[0] + 0.65, q[1] + 0.65], [q[0] - 0.65, q[1] + 0.65]]); if (o2) addBox(B.wallL, frame(o2), -0.65, 0.65, -0.65, 0.65, y0, 0, sc, f, t); } } }
      else gardenWings(ring, h, 1.3, B.roofT, rc, f, t);
      const ce = centroid(ring); stood.push({ r: ring, f, t, k: b.k, e: b.e, n: b.n }); nearIdx.push([ce[0], ce[1], Math.sqrt(Math.abs(signedArea(ring)) / Math.PI) * 1.2 + 3, f, b.e, t]);
    };
    { /* round 90: two buildings of the data that stand in the same years, one inside the other (a house drawn twice, a house inside the palace): the smaller stands only before the other is built or after it is gone */
      const OPEN9 = new Set(['lusignan-castle-1211', 'st-dominic', 'old-gsp', 'famagusta-gate', 'kyrenia-gate', 'paphos-gate']), L9 = city.b, bb9 = [], G9 = new Map();
      const ar9 = (r) => { let a = 0; const n = r.length / 2; for (let i = 0, j = n - 1; i < n; j = i++) a += (r[j * 2] + r[i * 2]) * (r[j * 2 + 1] - r[i * 2 + 1]); return Math.abs(a / 2); }, in9 = (r, x, y) => { let c = false; const n = r.length / 2; for (let i = 0, j = n - 1; i < n; j = i++) { const xi = r[i * 2], yi = r[i * 2 + 1], xj = r[j * 2], yj = r[j * 2 + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
      L9.forEach((b, i) => { if (!b.r || b.r.length < 6) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, cx = 0, cy = 0; const n = b.r.length / 2; for (let j = 0; j < b.r.length; j += 2) { x0 = Math.min(x0, b.r[j]); x1 = Math.max(x1, b.r[j]); y0 = Math.min(y0, b.r[j + 1]); y1 = Math.max(y1, b.r[j + 1]); cx += b.r[j] / n; cy += b.r[j + 1] / n; } bb9[i] = [x0, y0, x1, y1, cx, cy, ar9(b.r)]; for (let u = Math.floor(x0 / 30); u <= Math.floor(x1 / 30); u++) for (let v = Math.floor(y0 / 30); v <= Math.floor(y1 / 30); v++) { const key = u * 8192 + v; if (!G9.has(key)) G9.set(key, []); G9.get(key).push(i); } });
      const done9 = new Set(); let cut9 = 0; for (const l of G9.values()) for (let a = 0; a < l.length; a++) for (let c = a + 1; c < l.length; c++) { const i = l[a], k = l[c], key = i < k ? i * 1e6 + k : k * 1e6 + i; if (done9.has(key)) continue; done9.add(key); const P = L9[i], Q = L9[k], p = bb9[i], q = bb9[k];
        if (Math.max(P.f, Q.f) >= Math.min(P.t, Q.t) || p[0] > q[2] || q[0] > p[2] || p[1] > q[3] || q[1] > p[3]) continue; const pin = in9(Q.r, p[4], p[5]), qin = in9(P.r, q[4], q[5]); if (!pin && !qin) continue;
        const [sm, bg] = pin && qin ? (p[6] <= q[6] ? [P, Q] : [Q, P]) : pin ? [P, Q] : [Q, P]; if (sm.k || OPEN9.has(bg.k)) continue;
        if (sm.f < bg.f) sm.t = Math.min(sm.t, bg.f); else if (bg.t < sm.t) sm.f = Math.max(sm.f, bg.t); else sm.t = sm.f; cut9++; }
      L9.forEach((b, i) => { if (!b.k || OPEN9.has(b.k) || !bb9[i] || !(b.t > b.f)) return; const ring = []; for (let j = 0; j < b.r.length; j += 2) ring.push([b.r[j], b.r[j + 1]]); LM9.push({ ring, bb: bb9[i].slice(0, 4), f: b.f, t: b.t }); });
      window.__cityCut = cut9; window.__cityB = city.b; }
    city.b.forEach((b, k) => {
      if (!(b.t > b.f)) return; /* round 90: a house that never stands (see above) */
      const n = b.r.length / 2; let x = 0, y = 0; for (let i = 0; i < b.r.length; i += 2) { x += b.r[i] / n; y += b.r[i + 1] / n; }
      const G = b.e !== 2 && b.t > 1600 && !/gate/.test(b.k || '') && world.inWall(x, y) && Math.abs(world.sd(x, y)) < 120 ? Math.min(...[0, 1, 2, 3].map((i) => { const j = Math.floor(i * n / 4) * 2; return world.sample(b.r[j] * 0.8 + x * 0.2, b.r[j + 1] * 0.8 + y * 0.2, 1, tmp, Math.max(1571, Math.min(b.f + 1, 2020))).h; })) : 0;
      if (ON_BANK(x, y) && b.t > 1600) { const top = 4.5, at = all.map((q) => q.pos.length); houseOne(b, k); all.forEach((q, i) => { for (let j = at[i] + 1; j < q.pos.length; j += 3) q.pos[j] += top; }); if (b.f > 1800) { const r = []; for (let i = 0; i < b.r.length; i += 2) r.push([b.r[i], b.r[i + 1]]); CUR_H = top + 1; CUR_REN = 0; addWalls(B.wallL, signedArea(r) < 0 ? r.reverse() : r, top + 0.05, C('#e2d2ae'), b.f, b.t, k, false); } up_++; return; }
      if (G < 0.7) { houseOne(b, k); return; }
      const atGate = !b.k && b.r.some((v, i) => i % 2 === 0 && Math.hypot(v - PG9[0], b.r[i + 1] - PG9[1]) < 15);
      if (atGate && b.f < 1930) { const at = all.map((q) => q.pos.length), G2 = b.r.length <= 10 ? Math.max(G, 5.6) : G; /* film edition: the house over the gate stands above the passage (4.5 m of headroom under its beams) */ barracks(b, k, G2); up_++; all.forEach((q, i) => { for (let j = at[i] + 1; j < q.pos.length; j += 3) q.pos[j] += G2; }); return; }
      if (!b.k && b.e === 1 && !atGate) { const f9 = Math.max(b.f, 1890 + 40 * hash2(k, 4.4)); if (f9 >= b.t) return; b = Object.assign({}, b, { f: f9 }); } /* round 81: no house of an estimated date on the rampart before the British; only the barracks above the Paphos Gate are recorded (Ottoman artillery barracks and the kaymakam's house, where Britain takes over on 12 July 1878) */
      const at = all.map((q) => q.pos.length); houseOne(b, k); up_++; all.forEach((q, i) => { for (let j = at[i] + 1; j < q.pos.length; j += 3) q.pos[j] += G; });
    }); ping('buildings on raised ground: ' + up_); }
  CUR_H = 12; CUR_REN = 0;
  const nB = city.b.length;

  await stage('buildings-done');
  // ---- ribbons (roads, rivers, moat)
  function pathPts(arr) { const o = []; for (let i = 0; i < arr.length; i += 2) o.push([arr[i], arr[i + 1]]); return o; }
  function stations(pts) { // offset vectors (left side, mitred) per point in (x,north)
    const nl = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    return pts.map((p, i) => {
      if (i === 0) return nl(p, pts[1]);
      if (i === pts.length - 1) return nl(pts[i - 1], p);
      const n1 = nl(pts[i - 1], p), n2 = nl(p, pts[i + 1]), m = [n1[0] + n2[0], n1[1] + n2[1]], l2 = m[0] * m[0] + m[1] * m[1];
      if (l2 < 0.3) return n1;
      let k = 2 / l2; if (k * Math.sqrt(l2) > 1.8) k = 1.8 / Math.sqrt(l2);
      return [m[0] * k, m[1] * k];
    });
  }
  function ribbon(bd0, pts, s0, s1, y, c0, f, t, sel) { // from offset s0 to s1 on the left of the path; sel(p, q) may pick builder and colour per quad
    const st = stations(pts);
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], a = st[i], b = st[i + 1];
      const sl = sel ? sel(p, q) : null, bd = sl ? sl[0] : bd0, c = sl ? sl[1] : c0;
      bd.face([[p[0] + a[0] * s0, y, -(p[1] + a[1] * s0)], [q[0] + b[0] * s0, y, -(q[1] + b[1] * s0)], [q[0] + b[0] * s1, y, -(q[1] + b[1] * s1)], [p[0] + a[0] * s1, y, -(p[1] + a[1] * s1)]], up, null, c, f, t);
    }
  }
  // Venetian wall model: distance outside the walls (negative inside) by bearing from the wall centre; used for roads, trees
  const wallRings = []; // wall polylines for the moat and rampart
  for (const ln of city.lines) if (ln.kind === 'wall') wallRings.push({ ln, pts: pathPts(ln.p) });
  const NBIN = 120, wr = new Float32Array(NBIN).fill(0); let wcx = 0, wcy = 0, wn = 0;
  const solid = wallRings.filter((w) => w.ln.e !== 2);
  for (const w of solid) for (const p of w.pts) { wcx += p[0]; wcy += p[1]; wn++; }
  wcx /= wn || 1; wcy /= wn || 1;
  const wbin = (x, y) => Math.min(NBIN - 1, Math.floor((Math.atan2(y - wcy, x - wcx) + Math.PI) / (2 * Math.PI) * NBIN));
  for (const w of solid) for (let i = 0; i < w.pts.length - 1; i++) {
    const p = w.pts[i], q = w.pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4));
    for (let s = 0; s <= n; s++) { const x = p[0] + (q[0] - p[0]) * s / n, y = p[1] + (q[1] - p[1]) * s / n, b = wbin(x, y); wr[b] = Math.max(wr[b], Math.hypot(x - wcx, y - wcy)); }
  }
  for (let it = 0; it < NBIN; it++) for (let b = 0; b < NBIN; b++) if (!wr[b]) { const a = wr[(b + NBIN - 1) % NBIN], c = wr[(b + 1) % NBIN]; if (a && c) wr[b] = (a + c) / 2; else if (a || c) wr[b] = a || c; }
  const od = (x, y) => Math.hypot(x - wcx, y - wcy) - (wr[wbin(x, y)] || 600);
  const roadW = { major: 9, minor: 5.5, foot: 2.4 };
  const widthOf = (rd) => rd.w || roadW[rd.c] || 5; // today's width (lanes in OpenStreetMap, never wider than the gap between the houses)
  const insideW = (x, y) => od(x, y) < 6;
  const asphaltFrom = (rd) => Math.max(rd.f, T_BRITISH, rd.c === 'major' ? T_ASPHALT : T_ASPHALT_MINOR);
  { // round 22: today's streets did not all run where they run now. Along the old river a street begins when the bed was filled (from 1883); inside a building that stands today no street is drawn (a passage);
    // on the site of a lost building it begins when that building is gone. The cut pieces are ordinary streets: people, carts and bridges follow them too.
    const solid = stood.concat([STADIUM_GROUND, SUK_GROUND]); /* round 31: no street across the playing field while it was there */ const CELL = 40, grid = new Map(); solid.forEach((b, i) => { if (b.e === 2 || /gate|square|column|monument|aqueduct/.test(b.k || '')) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of b.r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let c = Math.floor(y0 / CELL); c <= Math.floor(y1 / CELL); c++) { const k = a * 4096 + c; (grid.get(k) || grid.set(k, []).get(k)).push(i); } });
    const at = (x, y) => { let t = 0; for (const i of grid.get(Math.floor(x / CELL) * 4096 + Math.floor(y / CELL)) || []) { const b = solid[i]; if (b.t > t && b.t > b.f && inRing([x, y], b.r)) t = b.t; } return t; }; // the year the last building here goes
    let nb = 0, nr = 0, nl = 0; city.roads = city.roads.flatMap((rd) => {
      const P = pathPts(rd.p), Q2 = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), n = Math.max(1, Math.ceil(l / 3)); for (let k = 1; k <= n; k++) Q2.push(k === n ? P[i + 1] : [P[i][0] + (P[i + 1][0] - P[i][0]) * k / n, P[i][1] + (P[i + 1][1] - P[i][1]) * k / n]); }
      const n = Q2.length - 1, f = new Array(n).fill(rd.f), mid = (i) => [(Q2[i][0] + Q2[i + 1][0]) / 2, (Q2[i][1] + Q2[i + 1][1]) / 2], runs = (flag, fn) => { let a = -1; for (let i = 0; i <= n; i++) { const on = i < n && flag[i]; if (on && a < 0) a = i; if (!on && a >= 0) { let L = 0; for (let k = a; k < i; k++) L += Math.hypot(Q2[k + 1][0] - Q2[k][0], Q2[k + 1][1] - Q2[k][1]); fn(a, i, L); a = -1; } } };
      if (rd.f < 1883) runs(f.map((_, i) => world.inOldBed(...mid(i), 1.2)), (a, b, L) => { if (L > 32) { for (let k = a; k < b; k++) f[k] = Math.max(f[k], 1883); nr += L; } });
      const end = f.map((_, i) => at(...mid(i))); runs(end.map((t) => t > 0), (a, b, L) => { if (L < 5) return; for (let k = a; k < b; k++) { f[k] = end[k] >= 9000 ? 1e5 : Math.max(f[k], end[k]); if (end[k] >= 9000) nl += 3; else nb += 3; } });
      if (f.every((v) => v === rd.f)) return [rd]; const out = []; let a = 0; for (let i = 1; i <= n; i++) if (i === n || f[i] !== f[a]) { if (f[a] < 9000) out.push(Object.assign({}, rd, { f: f[a], p: Q2.slice(a, i + 1).flat() })); a = i; } return out; });
    ping('streets: ' + Math.round(nr) + ' m along the old river begin in 1883, ' + nb + ' m begin when a lost building is gone, ' + nl + ' m inside standing buildings not drawn'); { const t9 = performance.now(), q = fitRoads(city.roads, solid, inRing, widthOf, STREET_WIDTH_EARTH); city.roads = q.roads; ping('streets: ' + q.moved + ' m moved to the middle of their gap, ' + q.slim + ' of ' + q.total + ' m drawn as narrow as the gap, ' + Math.round(performance.now() - t9) + ' ms'); window.__fitMs = [q.moved, q.slim, q.total, Math.round(performance.now() - t9)]; } window.__roadsNow = city.roads;
  }
  const OLD_BRIDGES = [];
  { const HG = new Map(); for (const b of stood) if (b.f < 1400 && b.t > 1250 && b.e !== 0) { const c = b.r.reduce((s, p2) => [s[0] + p2[0] / b.r.length, s[1] + p2[1] / b.r.length], [0, 0]); const k = Math.floor(c[0] / 40) * 4096 + Math.floor(c[1] / 40); (HG.get(k) || HG.set(k, []).get(k)).push(b.r); } const atHouse = (x, y) => { for (const i of [-40, 0, 40]) for (const j of [-40, 0, 40]) for (const r of HG.get(Math.floor((x + i) / 40) * 4096 + Math.floor((y + j) / 40)) || []) if (inRing([x, y], r)) return true; return false; }; const q = orderOldWays(city.roads, world, MED, atHouse); city.roads = window.__roadsNow = q.roads; OLD_BRIDGES.push(...(q.info.bridges || [])); ping('old ways: ' + JSON.stringify(Object.assign({}, q.info, { bridges: OLD_BRIDGES.length }))); } // round 47
  for (const rd of city.roads) {
    const pts = pathPts(rd.p), w = widthOf(rd), r = hash2(pts[0][0], pts[0][1]); if (rd.hid) continue;
    // round 7: before 1878 every street is unpaved earth, narrow inside the walls (3 to 4.5 m), a dirt track outside; stone paving from the British period on main streets, asphalt from about 1930
    if (rd.f < T_BRITISH) {
      const cE = tint(C('#eadcbc'), r, 0.14);
      for (const [keep, wd] of [[insideW, Math.min(STREET_WIDTH_EARTH[rd.c] || 3.2, rd.w || 99)], [(x, y) => !insideW(x, y), Math.min(STREET_WIDTH_OUT[rd.c] || 3.6, rd.w || 99)]])
        for (const run of splitRuns(pts, keep)) earthRibbon(B.roadEarth, run, wd, rd.f, Math.min(rd.t || 9999, rd.track || T_BRITISH), cE, 0.14, r * 61, [!!rd.e0 && run[0] === pts[0], !!rd.e1 && run[run.length - 1] === pts[pts.length - 1]]);
    }
    if (rd.t) continue;
    if (rd.track && Math.hypot(pts[0][0], pts[0][1]) < 1480 && Math.hypot(pts[pts.length - 1][0], pts[pts.length - 1][1]) < 1480) continue; // round 41: inside the town's own map its streets take over
    const f1 = Math.max(rd.f, rd.track || T_BRITISH);
    const c = tint(C(rd.f < 1878 ? '#f2e8d8' : '#ece0cc'), r, 0.2), cIn = mixC(c, C('#b8b0a4'), 0.35); // cobble inside the walls, gravel outside
    const selS = (p, q) => (insideW((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) ? [B.roadIn, cIn] : [B.roadOut, c]);
    // asphalt from 1930 (main streets) or 1950 (others); pavements, crossings and the pedestrian streets (from 1990) are drawn by city/today.js
    const tAs = asphaltFrom(rd), tEnd = rd.c === 'foot' ? T_PEDESTRIAN : 9999;
    if (f1 < tAs) ribbon(B.roadOut, pts, -w / 2, w / 2, 0.14, c, f1, Math.min(tAs, tEnd), selS);
    if (tAs < tEnd) ribbon(rd.u ? B.asphU : B.asph, pts, -w / 2, w / 2, 0.14, tint(C('#85827d'), r, 0.14), tAs, tEnd);
  }
  for (const ln of city.lines) {
    const pts = pathPts(ln.p);
    if (ln.kind === 'wall' || ln.kind === 'river') continue; // rivers are carved into the terrain (city/terrain.js) and watered by city/water.js
    const named = ln.n === 'Pedieos', w = named ? 16 : 5;
    if (ln.e === 2) ribbon(B.ghost, pts, -w / 2, w / 2, 0.2, C('#9ec5dc'), ln.f, ln.t);
    else ribbon(ln.kind === 'river' && ln.f > -1000 ? B.riverNew : B.water, pts, -w / 2, w / 2, 0.22, C(PAL.river), ln.f, ln.t);
  }
  if (EV3 && EV3.ledra && EV3.ledra.place) { // round 11: the hill of Ledra (Agios Georgios): a faint outline from the first settlement on, the houses are in city.json
    const pg = EV3.ledra.place.polygon_osm_site.map((p) => [p[0], p[1]]); pg.push(pg[0]); /* round 22: no outline round the hill any more, it looked like a road; the label names the place */
    LEDRA_AT = { x: EV3.ledra.place.x, y: EV3.ledra.place.y };
  }
  // wall: sloped rampart, parapet, moat strip outside; Lusignan e=2 as ghost
  function wallMesh(pts, ln) {
    const st = stations(pts).map((v, i) => { const p = pts[i]; return (v[0] * p[0] + v[1] * p[1] >= 0) ? v : [-v[0], -v[1]]; }); // point outwards
    const ghost = ln.e === 2;
    // Venetian rampart (s > 0 outwards): earth ramp inside, 8 m walkway, stone parapet, battered stone outer face
    const prof = ghost ? [[-1.4, 0], [-1.4, 8], [1.4, 8], [1.4, 0]] : [[-26, 0], [-9.2, 9], [-1.2, 9], [-1.2, 10.5], [0.3, 10.5], [7.5, 0]];
    const cEarth = tint(C('#d8c9a8'), hash2(pts[0][0], 4.4), 0.1), cWalk = C('#f0e6d2'), cStoneW = C('#f4ead6');
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], a = st[i], b = st[i + 1];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let j = 0; j < prof.length - 1; j++) {
        const bd = ghost ? B.ghost : j === 0 ? B.roofF : B.wallC; // solid castle masonry (built 1567, so solid a couple of years later); earth bank inside
        const col = ghost ? C('#cfe0ea') : j === 0 ? cEarth : j === 1 ? cWalk : tint(cStoneW, hash2(pts[i][0], pts[i][1]), 0.18);
        const [s0, y0] = prof[j], [s1, y1] = prof[j + 1], ds = s1 - s0, dy = y1 - y0, nl = Math.hypot(ds, dy);
        const ns = -dy / nl, ny = ds / nl; // left perpendicular of the profile segment
        const hint = [a[0] * ns, ny, -(a[1] * ns)];
        const W = (pp, ss, y) => [pp[0] + (pp === p ? a[0] : b[0]) * ss, y, -(pp[1] + (pp === p ? a[1] : b[1]) * ss)];
        const v0 = nl * (j + 1);
        bd.face([W(p, s0, y0), W(q, s0, y0), W(q, s1, y1), W(p, s1, y1)], hint, [[0, v0 - nl], [len, v0 - nl], [len, v0], [0, v0]], col, ln.f, ln.t);
      }
      if (!ghost) ribbon2(p, q, a, b, ln);
    }
  }
  function ribbon2(p, q, a, b, ln) { // moat strip outside the wall foot
    const s0 = 7.5, s1 = 36;
    B.water.face([[p[0] + a[0] * s0, 0.12, -(p[1] + a[1] * s0)], [q[0] + b[0] * s0, 0.12, -(q[1] + b[1] * s0)], [q[0] + b[0] * s1, 0.12, -(q[1] + b[1] * s1)], [p[0] + a[0] * s1, 0.12, -(p[1] + a[1] * s1)]], up, null, C('#5e7f78'), ln.f, ln.t);
  }
  // round 10a: the thin Lusignan ghost line is gone; the medieval wall is a real wall (city/medieval.js)

  // ---- round 7: walled gardens (1882 plan plots), the bazaar on the Long Market, the UN buffer zone line
  CUR_H = 3;
  const gp = buildPlots(plotList, { bdWall: B.wallMu, bdBed: B.fillAE, bdLeaf: B.fillBG, bdFloor: B.fillBG, cFloor: C('#bfb894'), cWall: cMudW, cBed: C('#8a7d68'), cLeaf: C('#93a862'), roadNear: (x, y, d) => roadsG.near(x, y, d), f0: T_VEN, rnd: mulberry32(7) });
  gardenTrees.push(...gp.trees);
  const oldG = window.__oldG = oldGardens({ stood, roads: city.roads, widthOf, wet: (x, y) => world.inOldBed(x, y, 16), keep: [[160, -92, 34], [188, -118, 24], [-30, -30, 18], [40, 30, 24], [51, 200, 62], [-60, 250, 20], [150, 170, 20]] }); ping('old gardens ' + oldG.length);
  { const g2 = buildPlots(oldG, { bdWall: B.wallMu, bdBed: B.fillAE, bdLeaf: B.fillBG, bdFloor: B.fillBG, cFloor: C('#a3ab76'), cWall: cMudW, cBed: C('#86765c'), cLeaf: C('#7f9a52'), roadNear: (x, y, d) => roadsG.near(x, y, d), rnd: mulberry32(11) }); gardenTrees.push(...g2.trees); }
  let bazaarInfo = null;
  {
    const lmP = (id) => { const l = landmarks.find((q) => q.id === id); return l ? [l.x, -l.z] : null; };
    const pa = lmP('paphos-gate'), fa = lmP('famagusta-gate'), be = lmP('bedesten');
    const lm = bzRoute || (pa && fa && be ? longMarket(city.roads, pa, fa, be, 120) : null);
    if (lm) { window.__bz = lm.pts;
      CUR_H = 3.4;
      bazaarInfo = buildBazaar(lm.pts, { bdPole: B.wallMu, bdAwn: B.roofF, bdStall: B.wallMu, bdGood: B.roofF, bdMat: B.mats, bdWood: B.wood, f: 1570, t: 1900, col: (r, g, bb) => new THREE.Color(r, g, bb) });
      ping('bazaar ' + JSON.stringify(bazaarInfo) + ' path ' + lm.pts.length + ' pts from ' + lm.pts[0].map(Math.round) + ' to ' + lm.pts[lm.pts.length - 1].map(Math.round));
    } else ping('bazaar: no route');
    { CUR_H = 4.6; CUR_REN = 0; const FR = (o) => frame(o); // round 31: the lanes of the bazaar south of the Bedesten, and the open excavation beside the town hall
      const n = buildSuk(B, C, { hash2, addBox, free: (x, y) => !stood.some((q) => q.f < 1900 && q.t > 1700 && q.k !== 'bandabuliya' && Math.abs(q.r[0][0] - x) < 80 && Math.abs(q.r[0][1] - y) < 80 && inRing([x, y], q.r)), buildBazaar: (pts) => buildBazaar(pts, { bdPole: B.wallMu, bdAwn: B.mats, bdStall: B.wallMu, bdGood: B.roofF, bdMat: B.mats, bdWood: B.wood, f: 1573, t: 1931.5, col: (r, g, bb) => new THREE.Color(r, g, bb) }) }); ping('bazaar quarter: ' + n + ' shops');
      CUR_H = 1.2; buildDemarcheion(B, C, { addBox, hash2, frame: FR }); plans.far(); detailsOf().hilton(1967.06, 9999); }
  }
  CUR_H = 12; buildStadium(B, C, P3);
  const gl = { x: 0, y: 0, n: 0 };
  const inUse = city.roads.filter((rd) => rd.u).flatMap((rd) => { const o = []; for (let i = 0; i + 3 < rd.p.length; i += 2) o.push([rd.p[i], rd.p[i + 1], rd.p[i + 2], rd.p[i + 3], widthOf(rd) / 2 + 2.5]); return o; });
  // round 39: from 1964 there are barricades where a street crosses the line (Home for Cooperation: "In 1964, barricades marking the separation ... were set up"), and only from the ceasefire of
  // 16 August 1974 a barrier along the zone. Its edges are those of today's map (OpenStreetMap). Where a house stands on the edge the house itself closes it: no fence through houses, none across a carriageway. No flags, signs or slogans.
  const T74 = 1974.62, zoneSolid = stood.filter((b) => b.e !== 2 && b.f < 1990 && b.t > T74 && b.r.length > 2).map((b) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of b.r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return [x0 - 1, y0 - 1, x1 + 1, y1 + 1, b]; }), zoneGrid = (() => { const G = new Map(); for (const q of zoneSolid) for (let a = Math.floor(q[0] / 30); a <= Math.floor(q[2] / 30); a++) for (let b = Math.floor(q[1] / 30); b <= Math.floor(q[3] / 30); b++) { const k = a * 4096 + b; (G.get(k) || G.set(k, []).get(k)).push(q); } return G; })(), inHouse = (x, y) => (zoneGrid.get(Math.floor(x / 30) * 4096 + Math.floor(y / 30)) || []).some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3] && [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].some(([u, v]) => inRing([x + u, y + v], q[4].r)));
  const drums = (a, b, rows, f, t, seed) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, nD = Math.max(2, Math.round(l / 0.66)), dcols = [C('#8a4a2c'), C('#3f5f86'), C('#7d7a52'), C('#4f7a5a'), C('#9a9690'), C('#a8402c')]; for (let k = 0; k < rows; k++) for (let q = 0; q < nD; q++) { const u = (q + 0.5) / nD * l, px = a[0] + ux * u - uy * k * 0.7, py = a[1] + uy * u + ux * k * 0.7, lv = hash2(q + k * 7, seed) < 0.6 ? 2 : 1; for (let v = 0; v < lv; v++) revolve(B.greenline, px, -py, [[0.29, v * 0.9], [0.29, v * 0.9 + 0.88], [0.0, v * 0.9 + 0.88]], 7, tint(dcols[Math.floor(hash2(q * 3 + v, seed + k) * 6)], hash2(q, seed), 0.22), f, t); } };
  const lanes9 = new Map(); for (const rd of city.roads) { const w = widthOf(rd) / 2 + 1; for (let k = 0; k + 3 < rd.p.length; k += 2) { const z = [rd.p[k], rd.p[k + 1], rd.p[k + 2], rd.p[k + 3], w]; for (let x = Math.floor((Math.min(z[0], z[2]) - w) / 24); x <= Math.floor((Math.max(z[0], z[2]) + w) / 24); x++) for (let y = Math.floor((Math.min(z[1], z[3]) - w) / 24); y <= Math.floor((Math.max(z[1], z[3]) + w) / 24); y++) { const q = x * 8192 + y; (lanes9.get(q) || lanes9.set(q, []).get(q)).push(z); } } }
  const onStreet = (x, y) => (lanes9.get(Math.floor(x / 24) * 8192 + Math.floor(y / 24)) || []).some((z) => { const vx = z[2] - z[0], vy = z[3] - z[1], t = Math.max(0, Math.min(1, ((x - z[0]) * vx + (y - z[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - z[0] - vx * t, y - z[1] - vy * t) < z[4]; });
  const segHit = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = r[0] * s[1] - r[1] * s[0]; if (Math.abs(k) < 1e-9) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; }, closed = []; let nBar = 0;
  for (const g of city.greenline || []) {
    const pts = pathPts(g.p); if (pts.length < 2) continue;
    CUR_H = 2;
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) continue;
      for (const rd of city.roads) { if (rd.f > T74) continue; for (let k = 0; k + 3 < rd.p.length; k += 2) { const c = [rd.p[k], rd.p[k + 1]], d = [rd.p[k + 2], rd.p[k + 3]]; if (Math.min(c[0], d[0]) > Math.max(a[0], b[0]) + 1 || Math.max(c[0], d[0]) < Math.min(a[0], b[0]) - 1 || Math.min(c[1], d[1]) > Math.max(a[1], b[1]) + 1 || Math.max(c[1], d[1]) < Math.min(a[1], b[1]) - 1) continue; const p = segHit(a, b, c, d); if (!p || closed.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 7)) continue; closed.push(p); // a barricade right across the street
          const w = Math.max(3.4, widthOf(rd)) / 2 + 0.3, m = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, nx = -(d[1] - c[1]) / m, ny = (d[0] - c[0]) / m, A9 = [p[0] - nx * w, p[1] - ny * w], B9 = [p[0] + nx * w, p[1] + ny * w], f9 = Math.max(rd.f, g.f), open = !rd.u ? 9999 : p[0] < -600 ? 2003.31 : Math.abs(p[0] + 222) < 25 ? 2007.18 : f9; if (open <= f9) continue; nBar++;
          if (hash2(nBar, 3.1) < 0.6) drums(A9, B9, 2, f9, open, nBar * 1.3); else { wallBox(B.wood, A9, B9, 0.55, 1.5, tint(C('#b9bab4'), hash2(nBar, 3.3), 0.14), f9, open); drums([A9[0] - ny * 1.2, A9[1] + nx * 1.2], [B9[0] - ny * 1.2, B9[1] + nx * 1.2], 1, f9, open, nBar * 2.1); } } }
      const n = Math.max(1, Math.round(l / 2.6)), f = Math.max(g.f, T74); for (let s = 0; s < n; s++) { const p = [a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n], q = [a[0] + (b[0] - a[0]) * (s + 1) / n, a[1] + (b[1] - a[1]) * (s + 1) / n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (inHouse(m[0], m[1]) || inHouse(p[0], p[1]) || inHouse(q[0], q[1]) || onStreet(p[0], p[1]) || onStreet(m[0], m[1]) || onStreet(q[0], q[1])) continue; if (inUse.some((z) => { const mx = m[0] - z[0], my = m[1] - z[1], vx = z[2] - z[0], vy = z[3] - z[1], t = Math.max(0, Math.min(1, (mx * vx + my * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(mx - vx * t, my - vy * t) < z[4]; })) continue;
        const run = Math.floor((i * 3 + s) / 9), kind = hash2(run * 1.7, g.f * 0.01 + 4.1 + i * 0.01); if (kind < 0.5) wallBox(B.wood, p, q, 0.5, (hash2(run, 6.1) < 0.45 ? 0.9 : 1.5) + 0.12 * hash2(i + s, 1.2), tint(C('#b9bab4'), hash2(i + s, 3.3), 0.14), f, 9999); else { wallBox(B.wood, p, q, 0.05, 2.1, tint(C('#a4aaa6'), hash2(run, 5.1), 0.15), f, 9999); const z = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; wallBox(B.wood, p, [p[0] + (q[0] - p[0]) / z * 0.16, p[1] + (q[1] - p[1]) / z * 0.16], 0.16, 2.4, C('#6e706c'), f, 9999); } } }
    if (pts.length > gl.n) { gl.n = pts.length; gl.f = g.f; const m = pts[Math.floor(pts.length / 2)]; gl.x = m[0]; gl.y = m[1]; }
  }
  CUR_H = 12; window.__bars = [nBar, closed.length];
  ping('thinning ' + JSON.stringify(thin) + ' share ' + HOUSE_THIN_SHARE + ' plots ' + plotList.length + ' walls ' + gp.nWalls + ' beds ' + gp.nBeds + ' garden trees ' + gardenTrees.length);

  await stage('buildings-ribbons-gardens-done');
  // ---- round 6: ground model -> terrain heightfield, rampart masonry, river water, bridges, scatter mask
  // NOTE (working assumption, pending source confirmation): the Venetian moat is DRY.
  const circles = nearIdx.filter((n) => n[4] !== 2 && !ON_BANK(n[0], n[1])).map((n) => [n[0], n[1], n[2], n[3]]);
  const roadList = city.roads.map((rd) => [pathPts(rd.p), widthOf(rd) + 1.5]);
  const calmToo = NOWST ? NOWST.paths.map((q) => [pathPts(q[1]), 2]).concat(NOWST.areas.map((q) => { const r = pathPts(q[1]); let cx = 0, cy = 0; for (const p of r) { cx += p[0] / r.length; cy += p[1] / r.length; } return [r.flatMap((p) => [p, [cx, cy]]), 3]; })) : []; // level ground under today's paths, car parks and pitches
  { const ux = 0.4848, un = 0.8746, r = []; for (let b = 3; b <= 18; b += 5) for (let q = -13; q <= 13; q += 5.2) r.push([573.5 + ux * q - un * b, -348.7 + un * q + ux * b]); calmToo.push([r, 3]); } // round 42: the forecourt of the Liberty Monument is level
  world.setCalm(circles, roadList, calmToo);
  for (const id of ['famagusta-gate', 'kyrenia-gate', 'paphos-gate']) { const l = landmarks.find((q) => q.id === id); if (l) { const g = world.addGate(id, l.x, -l.z); if (g) { Object.assign(g, GATE_FRAMES[id] || {}); g.tx = -g.ny; g.ty = g.nx; } } } // round 19: true place and direction (city/gates.js)
  world.setStreets(roadList); for (const op of city.openings || []) world.addOpening(op); world.square = squareModel(world); /* round 35 */
  for (const gt of city.gate_tracks || []) { const g = world.gates.find((q) => q.id === gt.gate), P = (v) => [g.x + g.nx * v, g.n + g.ny * v]; if (g) earthRibbon(B.roadEarth, [P(-(g.depth || 8) - 3), gt.in], 4.2, gt.f, gt.t, C('#e6d6b4'), 0.14, 7.7); } // the way through the gate until the opening beside it was cut
  /* film edition (23.12.2026, the owner: 'cubes'): trodden footpaths between the houses of the early settlement on the hill of Ledra. The data has no street before AD 500, so the houses of 700 to 300 BC stood as single boxes on bare sand. Recorded (excavations since 1996): houses in blocks with streets and yards. Assumed: where each path ran; it joins a house to its nearest neighbours and lasts as long as both stand */
  if (Q.get('paths') !== '0') { try { const H9 = city.b.filter((q) => q.f < 400 && !q.k && q.r && q.r.length >= 3).map((q) => { const R9 = typeof q.r[0] === 'number' ? q.r.reduce((o, v, i) => (i % 2 ? o[o.length - 1].push(v) : o.push([v]), o), []) : q.r; let x = 0, n = 0; for (const p of R9) { x += p[0]; n += p[1]; } x /= R9.length; n /= R9.length; let rad = 0; for (const p of R9) rad = Math.max(rad, Math.hypot(p[0] - x, p[1] - n)); return { x, n, rad, f: q.f, t: q.t == null ? 9999 : q.t, r: R9, k: 0, to: [] }; });
    const in9 = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }, PR = [];
    for (let i = 0; i < H9.length; i++) for (let j = i + 1; j < H9.length; j++) { const A = H9[i], Bq = H9[j], d = Math.hypot(A.x - Bq.x, A.n - Bq.n); if (d < A.rad + Bq.rad + 4 || d > 80) continue; const f = Math.max(A.f, Bq.f), t = Math.min(A.t, Bq.t); if (t - f < 20) continue; PR.push([d, i, j, f, t]); } PR.sort((u, v) => u[0] - v[0]); let np9 = 0;
    for (const [d, i, j, f, t] of PR) { const A = H9[i], Bq = H9[j]; if (A.k >= 3 || Bq.k >= 3) continue; /* a house that both already reach by a short way needs no third side of the triangle */ if (A.to.some((m) => Bq.to.includes(m))) continue; const ux = (Bq.x - A.x) / d, un = (Bq.n - A.n) / d, s0 = A.rad * 0.8, s1 = d - Bq.rad * 0.8, bend = (hash2(i * 3.7 + j, j * 1.3 + 0.5) - 0.5) * 0.16 * (s1 - s0), pts = [], m = Math.max(2, Math.round((s1 - s0) / 5)); let hit = false; for (let q = 0; q <= m && !hit; q++) { const u = q / m, sd = s0 + (s1 - s0) * u, o = Math.sin(u * Math.PI) * bend, P9 = [A.x + ux * sd - un * o, A.n + un * sd + ux * o]; for (const Cq of H9) { if (Cq === A || Cq === Bq || Cq.f >= t || Cq.t <= f) continue; if (Math.hypot(Cq.x - P9[0], Cq.n - P9[1]) < Cq.rad + 1 && in9(P9, Cq.r)) { hit = true; break; } } pts.push(P9); } if (hit) continue; A.k++; Bq.k++; A.to.push(j); Bq.to.push(i); np9++; earthRibbon(B.roadEarth, pts, 1.0 + 0.4 * hash2(i * 1.1, j * 2.3), f, t, C('#efe2c4'), 0.13, i * 17.3 + j * 0.71); /* even width up to the house: with thinned ends a short path was a spindle lying on the sand */ }
    window.__paths9 = np9; } catch (e) { console.error('paths', e); } }
  const wallF = (solid[0] && solid[0].ln.f) || 1567, wallT = (solid[0] && solid[0].ln.t) || 9999;
  let med10 = null; // round 10a: the medieval ring, towers, gatehouses, citadel (before the terrain is built: the gates cut the ditch)
  if (MED) { CUR_H = 24; CUR_REN = 0; med10 = buildMedieval({ med: MED, world, bd: B.med, bdWood: B.wood, C, hash2, tint }); ping('medieval: tris ' + med10.tris.toFixed(0) + ' towers ' + med10.towers + ' merlons ' + med10.merlons); }
  if (CAVA_D) { const hy = world.hill = makeHill(CAVA_D); CUR_H = 24; CUR_REN = 0; const kit = { bd: B.med, gy: (x, n) => hy(x, n) || 0, C, tint, hash2 }; buildCava(makeMason(kit), kit); hillMesh({ THREE, scene, height: hy, patch: (s) => hz.patchMaterial(s) }); ping('La Cava on its hill'); }
  const riv10 = buildRiverFx({ world, bd: B.med, C, tint, hash2, F: MED ? MED.from : 1375, T: MED ? MED.to : 1567, quality: LOWQ ? 'low' : 'high', onWay: crossings(city.roads, world) }); // round 10a: old-course embankments, bank vegetation
  CUR_H = 12;
  const rampInfo = buildRamparts(world, B.wallC, wallF, wallT, B.roofF, B.fillAE, B.fillBG, B.wallW, B.roofT);
  { // round 7: the ditch silting up (1700 to 1800 low fill, from 1800 higher with crop strips): patches on the ditch floor, away from the gates
    let pieces = world.wallRuns.slice(); for (const g of world.gates) pieces = pieces.flatMap((p) => cutPieceXY(p, [g.x, g.n], 30));
    const mf = buildMoatFill(world, { A_E: B.fillAE, A_G: B.fillAG, B_G: B.fillBG, B_E: B.fillBE }, pieces); ping('moat fill quads ' + mf.quads);
    CUR_REN = 0; ping('Eleftheria Square: ' + buildEleftheria(B, C, { hash2, triangulate, trees: yardTrees, setHeight: (h) => { CUR_H = h; } }) + ' beds');
  }
  const terr = buildTerrain(world, { cell: LOWQ ? 8 : 5, strips: rampInfo.tops });
  ground.geometry = terr.geometry; let r6tris = terr.tris;
  const scat = buildScatter(world, circles, roadList);
  const offSq = (p) => { let k = 0, n = 0; for (let i = 0; i < p.length; i += 2) { n++; if (world.square.inPark(p[i], p[i + 1])) k++; } return k > n * 0.3; }; /* the paths of the garden are drawn by city/eleftheria.js */
  if (NOWST) ping('streets of today: tris ' + drawToday({ T: Object.assign({}, NOWST, { paths: NOWST.paths.filter((q) => !offSq(q[1])), areas: NOWST.areas.filter((q) => !offSq(q[1])) }), city, B, C, addCap, heightAt: (x, y) => { const h = scat.heightAt(x, y, 2026), q = h < -1 && world.fillY ? world.fillY(x, y) : null; return q == null ? h : Math.max(h, q); }, pavementFrom: (rd) => Math.max(asphaltFrom(rd), PAVEMENT_FROM) }));
  { // bridges where a road crosses a channel or the ditch (deck, parapets, piers): the road surface itself stays on top
    const o0 = world.res(), o1 = world.res(), overRiver = []; let nb = 0;
    const nearGate = (x, y) => world.gates.some((g) => { const dx = x - g.x, dy = y - g.n, v = dx * g.nx + dy * g.ny, u = dx * g.tx + dy * g.ty; return Math.abs(u) < 9 && v > -14 && v < 60; });
    for (const rd of city.roads) { if (rd.hid) continue;
      const pts = pathPts(rd.p), w = rd.f < 1567 ? Math.min(widthOf(rd), 4.6) : widthOf(rd); let span = null, gA = false, gB = false, fl = 0;
      const close = (end) => { if (!span) return; const ff = Math.max(rd.f, gA ? -1e9 : 1567), tt = gB ? (rd.pz ? SQ_F : 9999) : 1881; if (tt > ff && !nearGate(span[0][0], span[0][1])) { if (gB && !gA) { const q = span.pts.filter((p, i, A) => i === 0 || i === A.length - 1 || i % 3 === 0); if (q.length > 1) earthBank(world, B.roofF, B.fillBG, q, w / 2 + 1.4, ff, tt); else addCauseway(B.roofF, world, span[0], end, w, ff, tt); } else if (!gB && rd.f < 1567) overRiver.push({ a: span[0], b: end, w, f: ff, t: Math.min(tt, rd.t || 9999), fl }); else addBridge(B.wallC, span[0], end, w, ff, tt, fl); nb++; } span = null; gA = gB = false; };
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), k = Math.max(1, Math.ceil(l / 3));
        for (let s = 0; s <= k; s++) {
          const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s / k, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s / k;
          world.sample(x, y, 0, o0); world.sample(x, y, 1, o1);
          const a = o0.carve > 0.9 && o0.h < -0.9, b = (o1.carve > 0.9 || (o1.moat > 0.9 && o1.sd > 2.5)) && o1.h < -0.9;
          if (a || b) { if (!span) { span = [[x, y]]; span.pts = []; } span.pts.push([x, y]); gA = gA || a; gB = gB || b; fl = Math.min(fl, o0.h, o1.h); span.last = [x, y]; } else if (span) close(span.last || span[0]);
        }
      }
      close(span && (span.last || span[0]));
    }
    { CUR_H = 3; CUR_REN = 0; const J = joinSpans(overRiver.filter((s) => s.f >= 1567), world).concat(OLD_BRIDGES); J.forEach((s) => riverBridge(B.med, B.wood, s, hash2(s.a[0] * 0.07, s.a[1] * 0.07) < 0.45 ? 'wood' : 'stone')); window.__bridges = J; ping('bridges over the old river: ' + overRiver.length + ' pieces, ' + J.length + ' bridges'); }
    ping('rampart-footprint buildings ended at 1567: ' + rampKilled + '; bridges ' + nb + ' rampart faces ' + rampInfo.faces + ' gates ' + JSON.stringify(rampInfo.gates));
  }
  { // round 22: a house of today on the floor of the ditch stands on a plinth, not in the air
    const o = world.res(), cF = C('#b9ac92'); let nf = 0; for (const b of stood) { if (b.t <= 1567 || b.e === 2 || /gate|column/.test(b.k || '')) continue; let lo = 0; for (const p of b.r) { world.sample(p[0], p[1], 1, o, Math.max(b.f, 1568)); lo = Math.min(lo, o.h); } if (lo > -0.7) continue; nf++;
      for (let i = 0; i < b.r.length; i++) { const a = b.r[i], c = b.r[(i + 1) % b.r.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l > 0.05) B.wallMu.face([P3(a, lo - 0.4), P3(c, lo - 0.4), P3(c, 0.05), P3(a, 0.05)], [dy, 0, dx], [[0, 0], [l, 0], [l, -lo], [0, -lo]], cF, Math.max(b.f, 1567), b.t); } } ping('houses on a plinth in the ditch: ' + nf); }
  { const o = world.res(); for (const g of world.gates) ping('gate-profile ' + g.id + ' ' + [-60, -45, -30, -20, -12, -4, 0, 4, 10, 30].map((v) => { world.sample(g.x + g.nx * v, g.n + g.ny * v, 1, o); return v + ':' + o.h.toFixed(1); }).join(' ')); }
  const water = buildWater(world, U, hdrTex, sunDir, NOISE + VOIDF); window.__dry = U.uDry;
  if (water) { scene.add(water.mesh); r6tris += water.tris; }

  ping('geometry built');
  await tick();
  await stage('geometry-built');
  // ---- assemble meshes
  const tris = { n: r6tris };
  function mesh(bd, mat, cast, depthKind) {
    if (!bd.n) return null;
    const g = bd.geometry(), m = new THREE.Mesh(g, mat);
    m.castShadow = !!cast; m.receiveShadow = true; m.frustumCulled = false;
    if (cast) m.customDepthMaterial = depthFor('timed', mat.defines.INSTANT);
    scene.add(m); tris.n += bd.idx.length / 3; void depthKind; return m;
  }
  mesh(B.wallG, mWallG, true); mesh(B.wallL, mWallL, true); mesh(B.wallS, mWallS, true); mesh(B.wallR, mWallR, true); mesh(B.wallM, mWallM, true); mesh(B.wallW, mWallW, true); mesh(B.wallO, mWallO, true);
  mesh(B.wallC, mWallC, true); mesh(B.roofT, mRoofT, true); mesh(B.roofT2, mRoofT2, true); mesh(B.roofF, mRoofF, true); mesh(B.roofC, mRoofC, true);
  mesh(B.wallN, mWallN, true); mesh(B.med, mWallMed, true); mesh(B.reconW, mReconW, true); mesh(B.reconR, mReconR, true); mesh(B.mats, mFibre, true); mesh(B.wood, mWood, true);
  mesh(B.wallE, mWallE, true); mesh(B.wallP, mWallP, true); mesh(B.wallMu, mWallMu, true); mesh(B.greenline, mWallMu, false); /* round 10a: plain barrier, no garden-wall windows */ { const re = mesh(B.roadEarth, mRoadEarth, false); if (re) re.renderOrder = 1; } mesh(B.fillAE, mFillE, false); mesh(B.fillAG, mFillG, false); mesh(B.fillBG, mFillG, false); mesh(B.fillBE, mFillE, false);
  mesh(B.roadIn, mRoadIn, false); mesh(B.roadOut, mRoadOut, false); mesh(B.asph, mAsph, false); mesh(B.pave, mPave, false); mesh(B.asphU, mAsphU, false); mesh(B.paveU, mPaveU, false); mesh(B.mark, mMark, false); mesh(B.water, mWater, false); mesh(B.riverNew, mRiverNew, false);
  { const am = mesh(B.ao, mAO, false); if (am) { am.renderOrder = 2; am.receiveShadow = false; } }
  const gm = mesh(B.ghost, mGhost, false); if (gm) gm.renderOrder = 5;
  void mGhostWall;
  const chk = Q.get('chunks') === '0' ? null : chunkScene(THREE, scene, { cell: +Q.get('chunk') || 400, ground, grid: terr.grid }); // piece P: chunks, detail levels, cheap ground material
  if (chk) ping('piece P chunks: ' + chk.sources + ' meshes split, ' + chk.extra + ' extra, ' + chk.lodChunks + ' with detail levels ' + JSON.stringify(chk.stats));

  await stage('meshes-assembled');
  // ---- vegetation (instanced): era rules, illustrative only. Each tree carries a visibility window [from,to) in years,
  // precomputed here from the buildings around it, so the GPU only compares uYear with it.
  const treeStats = {}; let treeList = [], trees_ = null, life = null;
  (function trees() {
    const rnd = mulberry32(42), CELL = 48, grid = new Map();
    const key = (x, y) => Math.floor(x / CELL) + ',' + Math.floor(y / CELL);
    nearIdx.forEach((n, i) => { if (n[4] === 2) return; const kk = key(n[0], n[1]); (grid.get(kk) || grid.set(kk, []).get(kk)).push(i); });
    const roadCells = new Set();
    for (const rd of city.roads) {
      const p = pathPts(rd.p);
      for (let i = 0; i < p.length - 1; i++) {
        const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), n = Math.max(1, Math.ceil(l / 3));
        for (let s = 0; s <= n; s++) { const x = p[i][0] + (p[i + 1][0] - p[i][0]) * s / n, y = p[i][1] + (p[i + 1][1] - p[i][1]) * s / n; roadCells.add(Math.floor(x / 6) + ',' + Math.floor(y / 6)); }
      }
    }
    const dens = (x, y) => { let c = 0; for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) { const l = grid.get(key(x + gx * CELL, y + gy * CELL)); if (!l) continue; for (const j of l) if (Math.hypot(nearIdx[j][0] - x, nearIdx[j][1] - y) < 45) c++; } return c; };
    const items = [], pend = { round: 0 };
    // type: 0 round crown, 1 cypress, 2 palm. s = size factor. a..b = wanted window; the nearest buildings cut it short.
    function add(x, y, type, a, b, s, opt) {
      if (Math.hypot(x, y) > RAD - 60 || b <= a) return;
      if (MED && a < 1567 && b > 1211 && ((x > -934 && x < -850 && y > -158 && y < -40) || (x > -984 && x < -876 && y > -226 && y < -128) || (x > -1446 && x < -1396 && y > -346 && y < -296))) { if (a >= 1211) return; b = 1211; } // round 49: the court of the palace, the abbey, the nunnery
      if (MED && a < 1567 && b > 1375) { const sm = world.medSd(x, y); if ((sm > -3.5 && sm < 29) || world.inCit(x, y) || world.medDepth(x, y) > 0.3) { if (a >= 1375) return; b = Math.min(b, 1375); if (b <= a) return; } } // round 10a: no trees on the medieval wall, in its ditch or in the citadel while they stand
      const win = scat.check(x, y, a, b, opt && opt.moat, opt && opt.bed); if (!win) return; a = win[0]; b = win[1]; if (b <= a) return; // the scatter mask: water, river bed, ditch, rampart, roads, buildings
      if (roadCells.has(Math.floor(x / 6) + ',' + Math.floor(y / 6))) return;
      let to = b;
      for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) {
        const l = grid.get(key(x + gx * CELL, y + gy * CELL)); if (!l) continue;
        for (const j of l) {
          const n = nearIdx[j]; if (Math.hypot(n[0] - x, n[1] - y) >= n[2]) continue;
          if (n[5] <= a) continue; // that building is gone before this tree appears
          if (n[3] <= a) return;   // a building already stands here
          to = Math.min(to, n[3]);
        }
      }
      items.push({ x, z: -y, y: scat.heightAt(x, y, a), type, a, to, s, r: rnd(), sp: opt && opt.sp });
    }
    function walkPath(pts, step, fn) { // station every `step` m: (x, y, nx, ny, index)
      let carry = 0, k = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1e-6) continue;
        const nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L;
        let d = carry;
        for (; d < L; d += step) fn(p[0] + (q[0] - p[0]) * d / L, p[1] + (q[1] - p[1]) * d / L, nx, ny, k++);
        carry = d - L;
      }
    }
    function orchardBand(pts, a, b, o0, o1, minOd) { // regular rows of small trees either side of a river
      walkPath(pts, 8, (x, y, nx, ny, k) => {
        for (const side of [-1, 1]) {
          const edge = o1 - 70 * hash2(k * 0.09, side * 3.1);
          for (let o = o0; o < edge; o += 10) {
            const px = x + nx * side * o, py = y + ny * side * o;
            if (minOd != null && od(px, py) < minOd) continue;
            if (rnd() < 0.1) continue;
            add(px, py, 0, a, b, 0.5 + rnd() * 0.12);
          }
        }
      });
    }
    function patch2(cx, cy, nx, ny, sp, a, b, s) { // a rectangular block of regular rows, rotated
      const ang = rnd() * Math.PI, ca = Math.cos(ang), sa = Math.sin(ang);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = (i - nx / 2) * sp, v = (j - ny / 2) * sp; add(cx + u * ca - v * sa, cy + u * sa + v * ca, 0, a, b, s); }
    }
    const oldRiver = city.lines.filter((l) => l.kind === 'river' && l.e === 2).map((l) => pathPts(l.p));
    const newRiver = city.lines.filter((l) => l.kind === 'river' && l.e === 1 && l.f === 1567).map((l) => pathPts(l.p));

    // before 1567: orchards and gardens along the old course, patches round the town edge, sparse trees elsewhere
    for (const p of oldRiver) orchardBand(p, -1050, 1567, 30, 150, null);
    for (let i = 0; i < 90; i++) { const an = rnd() * 6.283, r = 640 + rnd() * 900; patch2(wcx + Math.cos(an) * r, wcy + Math.sin(an) * r, 4 + Math.floor(rnd() * 3), 5 + Math.floor(rnd() * 3), 9, -1050, 1567, 0.5 + rnd() * 0.15); }
    for (let i = 0; i < 1500; i++) {
      const an = rnd() * 6.283, d = Math.sqrt(rnd()) * (RAD - 60), x = Math.cos(an) * d, y = Math.sin(an) * d, o = od(x, y);
      if (rnd() < 0.5 && o < 0) continue;
      add(x, y, rnd() < 0.25 ? 1 : 0, -9999, o > 0 && o < 300 ? 1567 : 9999, 0.8 + rnd() * 0.4); // the cleared zone ends the sparse trees at 1567
    }
    // 1567 to 1878: cleared zone outside the walls; gardens and a few palms inside; orchards beyond it along the new river
    for (let i = 0; i < 420; i++) {
      const x = wcx + (rnd() - 0.5) * 1500, y = wcy + (rnd() - 0.5) * 1500; if (od(x, y) > -40) continue;
      patch2(x, y, 3 + Math.floor(rnd() * 2), 3 + Math.floor(rnd() * 2), 7, 1567, 1878, 0.45 + rnd() * 0.12);
    }
    for (let i = 0; i < 700; i++) { const x = wcx + (rnd() - 0.5) * 1500, y = wcy + (rnd() - 0.5) * 1500; if (od(x, y) > -25) continue; add(x, y, 2, 1567, 1960, 0.9 + rnd() * 0.3); }
    for (let i = 0; i < 1100; i++) { const x = wcx + (rnd() - 0.5) * 1500, y = wcy + (rnd() - 0.5) * 1500; if (od(x, y) > -20) continue; add(x, y, rnd() < 0.15 ? 2 : 0, 1567, 1878 + rnd() * 200, 0.7 + rnd() * 0.35); } // gardens in the gaps inside the walls (only where no building stands)
    for (const p of newRiver) orchardBand(p, 1567, 9999, 40, 150, 300);
    for (let i = 0; i < 150; i++) { const an = rnd() * 6.283, d = 800 + rnd() * (RAD - 900), x = wcx + Math.cos(an) * d, y = wcy + Math.sin(an) * d; if (od(x, y) > 330) patch2(x, y, 4 + Math.floor(rnd() * 4), 5 + Math.floor(rnd() * 4), 8 + rnd() * 3, 1567, 9999, 0.5 + rnd() * 0.15); } // olive and carob groves beyond the glacis
    // 1878 to 1960: trees along the major roads outside the walls, in the moat, gardens round new houses
    for (const rd of city.roads) {
      if (rd.c !== 'major') continue; const pts = pathPts(rd.p), a = Math.max(1878, rd.f), w = 9;
      walkPath(pts, 11, (x, y, nx, ny) => {
        for (const side of [-1, 1]) {
          const px = x + nx * side * (w / 2 + 5), py = y + ny * side * (w / 2 + 5);
          if (od(px, py) < 12 || rnd() < 0.15) continue;
          add(px, py, 0, a, dens(px, py) > 7 ? 1960 + Math.floor(rnd() * 20) : 9999, 0.8 + rnd() * 0.25); // after 1960 thins out where houses fill in
        }
      });
    }
    for (const w of solid) {
      const st = stations(w.pts).map((v, i) => { const p = w.pts[i]; return (v[0] * (p[0] - wcx) + v[1] * (p[1] - wcy) >= 0) ? v : [-v[0], -v[1]]; });
      for (let i = 0; i < w.pts.length - 1; i++) {
        const p = w.pts[i], q = w.pts[i + 1], a = st[i], b = st[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(L / 9);
        for (let s = 0; s < n; s++) for (const o of [14, 27]) {
          const t = (s + 0.5) / n, x = p[0] + (q[0] - p[0]) * t + (a[0] + (b[0] - a[0]) * t) * o, y = p[1] + (q[1] - p[1]) * t + (a[1] + (b[1] - a[1]) * t) * o;
          if (rnd() < 0.2) continue; add(x, y, 0, 1878, 9999, 0.85 + rnd() * 0.25, { moat: true }); // a few garden trees in the (dry) moat after 1878
        }
      }
    }
    for (let i = 0; i < nearIdx.length; i++) { // gardens round the new houses
      const n = nearIdx[i]; if (n[4] === 2 || n[3] < 1878 || n[3] >= 1960 || hash2(i, 4.4) > 0.30) continue;
      const an = hash2(i, 8.8) * 6.283, d = n[2] + 3.5; add(n[0] + Math.cos(an) * d, n[1] + Math.sin(an) * d, 0, n[3], 9999, 0.5 + rnd() * 0.15);
    }
    // after 1960: street trees on the smaller roads too, thinned where the buildings are dense
    for (const rd of city.roads) {
      if (rd.c === 'foot' || hash2(rd.p[0], rd.p[1]) > 0.4) continue; const pts = pathPts(rd.p), w = rd.c === 'major' ? 9 : 5.5;
      walkPath(pts, 14, (x, y, nx, ny) => {
        const px = x + nx * (w / 2 + 4.5), py = y + ny * (w / 2 + 4.5), d = dens(px, py);
        if (rnd() < 0.12 + d * 0.06 || od(px, py) < -200 && rnd() < 0.6) return;
        add(px, py, 0, 1960, 9999, 0.8 + rnd() * 0.25);
      });
    }
    for (const g of gardenTrees) add(g.x, g.y, g.sp === 'cypress' ? 1 : g.sp === 'datepalm' ? 2 : 0, g.a, g.b, g.sp === 'datepalm' ? 0.9 + (g.s - 0.9) * 0.5 : g.sp === 'cypress' ? 0.8 + (g.s - 0.9) : 0.62 + 0.3 * (g.s - 0.9), { sp: g.sp }); // round 7: garden trees with species kept (datepalm, citrus, cypress, mulberry, olive)
    scat.bankPoints(rnd, (x, y, type, a, b, s, bed) => add(x, y, type, a, b, s, { bed })); // reeds, scrub and denser trees along the river banks only
    // cap, keeping a fair sample
    const CAP = LOWQ ? 11000 : 44000; if (items.length > CAP) { for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; } items.length = CAP; }
    // round 10a: river bank vegetation and the measured trees of today (buffer zone staged growth); the random modern trees end by about 2000
    if (riv10) for (const q of riv10.trees) add(q.x, -q.z, q.species === 'reed' ? 4 : q.species === 'shrub' ? 3 : 0, q.from, q.to, q.scale, { sp: q.species === 'broad' ? 'broad' : undefined, bed: q.species === 'reed' });
    if (GREEN && green10) { const rd = (x, y) => { for (const R of world.riverIdx[1]) { const qq = R.idx.nearest(x, y, 70); if (qq) return qq.d; } return 999; }; treeStats.green = addMeasuredTrees(GREEN, items, add, { hash2, rnd, quality: LOWQ ? 'low' : 'high', zoneAt: green10.zoneAt, riverD: rd }); ping('greenery ' + JSON.stringify(treeStats.green)); }
    treeStats.n = items.length; treeStats.palms = items.filter((q) => q.type === 2).length; ping('trees ' + items.length);
    { const o = world.res(); let bad = 0, nb = 0, nr = 0; for (const q of items) { for (const st of [0, 1]) { if (st === 0 ? q.a >= 1567 : q.to <= 1567) continue; world.sample(q.x, -q.z, st, o); if (o.carve > 0.45 || o.bed > 0.05) { if (q.type !== 4) bad++; } if (o.ramp > 0.05 || (st === 1 && o.moat > 0.05 && q.a < 1878)) nr++; } if (q.type === 4) nb++; } ping('scatter check: ' + items.length + ' items, ' + bad + ' in river bed/water (reeds excluded, ' + nb + ' reeds), ' + nr + ' on rampart or in moat before 1878'); }
    { // round 31: no tree inside a building or on the playing field, tested against the real outlines (before, only a circle round each building was kept free)
      const G = new Map(), C20 = 20, polys = stood.concat([STADIUM_GROUND, SUK_GROUND, SQUARE_GROUND]).filter((q) => q.k !== 'old-gsp' && q.r.length > 2); polys.forEach((q, i) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of q.r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } if (x1 - x0 > 400) return; for (let a = Math.floor((x0 - 2) / C20); a <= Math.floor((x1 + 2) / C20); a++) for (let b = Math.floor((y0 - 2) / C20); b <= Math.floor((y1 + 2) / C20); b++) { const kk = a * 4096 + b; (G.get(kk) || G.set(kk, []).get(kk)).push(i); } });
      const hit = (x, y, r) => { let c = false, d = 1e9; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u)); if ((a[1] > y) !== (b[1] > y) && x < dx * (y - a[1]) / (dy || 1e-9) + a[0]) c = !c; } return c || d < 1.4; };
      let cut = 0, gone = 0; for (let i = items.length - 1; i >= 0; i--) { const q = items[i]; for (const k of G.get(Math.floor(q.x / C20) * 4096 + Math.floor(-q.z / C20)) || []) { const o = polys[k]; if (o.f >= q.to || o.t <= q.a || !hit(q.x, -q.z, o.r)) continue; if (q.a < o.f) q.to = o.f; else q.a = o.t; cut++; if (q.to <= q.a) break; } if (q.to <= q.a) { items.splice(i, 1); gone++; } } ping('trees taken off buildings and the field: ' + cut + ' shortened, ' + gone + ' removed'); }
    if (VIL) { const rv = mulberry32(4141), near = new Map(); for (const n of nearIdx) if (Math.hypot(n[0], n[1]) > 1250) { const k = Math.floor(n[0] / 40) + ',' + Math.floor(n[1] / 40); (near.get(k) || near.set(k, []).get(k)).push(n); }
      const rds = city.roads.filter((q) => Math.hypot(q.p[0], q.p[1]) > 1250); // round 41: olives, citrus trees and palms between the houses of the villages; where they stood is an illustration
      for (const v of VIL.v) for (let i = 0; i < 90; i++) { const a = rv() * 6.283, d = 14 + rv() * (v.r + 40), x = v.c[0] + Math.cos(a) * d, n = v.c[1] + Math.sin(a) * d, s = rv(); let to = 9999, ok = true; for (let gx = -1; gx <= 1 && ok; gx++) for (let gy = -1; gy <= 1 && ok; gy++) for (const q of near.get((Math.floor(x / 40) + gx) + ',' + (Math.floor(n / 40) + gy)) || []) if (Math.hypot(q[0] - x, q[1] - n) < q[2] + 1.5) { if (q[3] <= v.f + 60) { ok = false; break; } to = Math.min(to, q[3]); }
        if (!ok || to < v.f + 80) continue; if (rds.some((q) => { for (let k = 0; k + 3 < q.p.length; k += 2) { const ax = q.p[k], ay = q.p[k + 1], bx = q.p[k + 2] - ax, by = q.p[k + 3] - ay, l = bx * bx + by * by || 1, t = Math.max(0, Math.min(1, ((x - ax) * bx + (n - ay) * by) / l)); if (Math.hypot(x - ax - bx * t, n - ay - by * t) < 5) return true; } return false; })) continue;
        yardTrees.push({ x, z: -n, a: v.f + 20 * rv(), to, s: 0.6 + rv() * 0.5, r: rv(), sp: s < 0.5 ? 'olive' : 'citrus', type: s > 0.8 ? 2 : 0 }); } }
    for (const y of yardTrees) items.push({ x: y.x, z: y.z, y: y.y || 0, type: y.type || 0, a: y.a, to: y.to, s: y.s, r: y.r, sp: y.sp, yard: true });
    treeStats.n = items.length; treeStats.palms = items.filter((q) => q.type === 2).length; treeStats.items = items;
    const sps = { broad: [], olive: [], citrus: [], cypress: [], palm: [], shrub: [], reed: [], mulberry: [] };
    for (let i = 0; i < 5200; i++) { const an = rnd() * 6.283, d = 560 + Math.sqrt(rnd()) * (RAD - 640); add(wcx + Math.cos(an) * d, wcy + Math.sin(an) * d, 3, -9999, 9999, 0.55 + rnd() * 0.6); } // dry scrub on the glacis and field edges
    for (const q of items) { // species: orchard-sized round trees are olives and citrus; big round ones broadleaf (carob, plane, fig), olive, citrus
      const u = hash2(q.x * 0.37, q.z * 0.71);
      q.sp = q.sp || (q.type === 4 ? 'reed' : q.type === 3 ? 'shrub' : q.type === 1 ? 'cypress' : q.type === 2 ? 'palm' : q.s < 0.7 ? (u < 0.62 ? 'olive' : 'citrus') : (u < 0.42 ? 'broad' : u < 0.74 ? 'olive' : 'citrus'));
      q.species = q.sp; sps[q.sp === 'datepalm' ? 'palm' : q.sp].push(q);
    }
    // ---- procedural crowns: low-poly, lumpy, vertex-coloured; per-instance colour and size variation; one draw call per species
    const up2 = new THREE.Vector3(0, 1, 0), TS = 1.3; // trees a little larger than life reads better from the air
    function mergeParts(parts) {
      const pos = [], nor = [], col = [], idx = []; let off = 0;
      for (const p of parts) {
        const g = p.g.clone(); if (p.m) g.applyMatrix4(p.m); if (!g.attributes.normal) g.computeVertexNormals();
        const pa = g.attributes.position, na = g.attributes.normal;
        for (let i = 0; i < pa.count; i++) { pos.push(pa.getX(i), pa.getY(i), pa.getZ(i)); nor.push(na.getX(i), na.getY(i), na.getZ(i)); col.push(p.c.r, p.c.g, p.c.b); }
        if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); else for (let i = 0; i < pa.count; i++) idx.push(i + off);
        off += pa.count;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
    }
    const M4 = (x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz));
    const dm = depthFor('tree');
    const foliageMat = (side) => patch(new THREE.MeshStandardMaterial({ roughness: 0.95, vertexColors: true, transparent: true, envMapIntensity: ENVI, side: side || THREE.FrontSide }), 'tree', { foliage: true });
    const plainMat = () => patch(new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true, transparent: true, envMapIntensity: ENVI }), 'tree', {});
    function inst(geo, mat, list, mk) {
      if (!list.length) return;
      const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), win = new Float32Array(list.length * 2), col = new THREE.Color();
      list.forEach((q, i) => {
        const sv = (mk ? mk(q) : [q.s, q.s * (0.9 + q.r * 0.4), q.s]).map((v) => v * (q.fixed ? 1 : TS));
        M.compose(new THREE.Vector3(q.x, q.y || 0, q.z), new THREE.Quaternion().setFromAxisAngle(up2, q.rot != null ? q.rot : q.r * 6.283), new THREE.Vector3(sv[0], sv[1], sv[2])); m.setMatrixAt(i, M);
        const k = 0.78 + 0.46 * hash2(q.z, q.x), dh = (hash2(q.x, q.z * 1.7) - 0.5) * 0.28; col.setRGB(k * (1 + dh), k * (1 + dh * 0.2), k * (1 - dh)); m.setColorAt(i, col);
        win[i * 2] = q.a; win[i * 2 + 1] = q.to;
      });
      geo.setAttribute('aWin', new THREE.InstancedBufferAttribute(win, 2));
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.customDepthMaterial = dm; scene.add(m); tris.n += list.length * (geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3);
    }
    // round 8: vegetation comes from city/trees.js (leaf-card trees with LOD and impostors); the old toy meshes are gone
    { const list = [];
      for (const k of Object.keys(sps)) for (const q of sps[k]) {
        const sp = k === 'broad' || k === 'mulberry' ? (q.sp === 'mulberry' ? 'mulberry' : 'broad') : k === 'palm' ? 'palm' : k;
        const sc = k === 'palm' ? 0.78 + 0.3 * (q.s - 0.6) + q.r * 0.12 : k === 'shrub' || k === 'reed' ? Math.min(1.1, Math.max(0.6, q.s)) : Math.min(1.15, Math.max(0.68, 0.55 + q.s * 0.5 + q.r * 0.1));
        list.push({ species: sp, x: q.x, y: q.y || 0, z: q.z, scale: sc, rotation: q.r * 6.283, from: q.a, to: q.to });
      }
      /* film edition (22.12.2026, the owner: 'trees in water'): no tree stands in the river. The Pedieos has two courses (through the town until 1567, round it since); a tree in the bed of one course lives only in the years of the other, a tree in both is left out. Reeds stay: they grow in the shallows */
      { const dRiv = (st, x, n) => { let d = 999; for (const R of (world.riverIdx && world.riverIdx[st]) || []) { const q9 = R.idx.nearest(x, n, 30); if (q9) d = Math.min(d, q9.d - (R.big ? 9.5 : 3.5)); } return d; }, W9 = window.__wetTrees = { out: 0, cut: 0, all: list.length }, keep = [];
        for (const q of list) { if (q.species === 'reed' || Q.get('wettrees') === '1') { keep.push(q); continue; } const w0 = q.from < 1567 && dRiv(0, q.x, -q.z) < 0, w1 = q.to > 1567 && dRiv(1, q.x, -q.z) < 0; if (w0 && w1) { W9.out++; continue; } if (w0) { q.from = 1567; W9.cut++; } else if (w1) { q.to = 1567; W9.cut++; } if (q.from < q.to) keep.push(q); else W9.out++; }
        treeList = keep; }
    }
    // ---- roof structures: stair huts, domes, water jars (to 1950), water tanks (from 1950), laundry-line posts
    const cWh = C('#d8ccb6'), cDk = C('#2a2622');
    const pLine = [{ g: new THREE.CylinderGeometry(0.04, 0.04, 1.9, 4), c: C('#5c5043'), m: M4(-1.7, 0.95, 0) }, { g: new THREE.CylinderGeometry(0.04, 0.04, 1.9, 4), c: C('#5c5043'), m: M4(1.7, 0.95, 0) }, { g: new THREE.BoxGeometry(3.4, 0.03, 0.03), c: C('#cfc6b4'), m: M4(0, 1.82, 0) }];
    [['#e4d9bf', -1.0], ['#b99c72', -0.2], ['#8a6a4a', 0.6], ['#d3c4a2', 1.3]].forEach(([cc, x]) => pLine.push({ g: new THREE.BoxGeometry(0.5, 0.8, 0.03), c: C(cc), m: M4(x, 1.38, 0) }));
    const geoRoof = {
      hut: mergeParts([{ g: new THREE.BoxGeometry(1.9, 2.2, 2.2), c: C('#bfb196'), m: M4(0, 1.1, 0) }, { g: new THREE.BoxGeometry(2.1, 0.14, 2.4), c: C('#cfc5b0'), m: M4(0, 2.27, 0) }, { g: new THREE.BoxGeometry(0.7, 1.5, 0.05), c: cDk, m: M4(0, 0.78, 1.12) }]),
      dome: mergeParts([{ g: new THREE.CylinderGeometry(1.15, 1.2, 0.5, 8), c: cWh, m: M4(0, 0.25, 0) }, { g: new THREE.SphereGeometry(1.1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), c: C('#ece2cc'), m: M4(0, 0.5, 0) }]),
      jar: mergeParts([{ g: new THREE.LatheGeometry([[0.001, 0], [0.26, 0.04], [0.4, 0.35], [0.36, 0.7], [0.2, 0.86], [0.24, 0.96]].map(([r, y]) => new THREE.Vector2(r, y)), 7), c: C('#7a5a44') }]),
      tank: mergeParts([{ g: new THREE.BoxGeometry(1.0, 0.3, 1.0), c: C('#6a6862'), m: M4(0, 0.15, 0) }, { g: new THREE.CylinderGeometry(0.55, 0.55, 1.1, 9), c: C('#9aa4a8'), m: M4(0, 0.85, 0) }]),
      solar: mergeParts([{ g: new THREE.BoxGeometry(1.5, 0.06, 2.0), c: C('#1c2a3c'), m: new THREE.Matrix4().compose(new THREE.Vector3(0, 0.55, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.55), new THREE.Vector3(1, 1, 1)) }, { g: new THREE.CylinderGeometry(0.24, 0.24, 1.2, 8), c: C('#d9d9d4'), m: new THREE.Matrix4().compose(new THREE.Vector3(0, 1.0, -0.75), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2), new THREE.Vector3(1, 1, 1)) }, { g: new THREE.BoxGeometry(1.4, 0.5, 0.06), c: C('#8a8a86'), m: M4(0, 0.25, -0.9) }]),
      line: mergeParts(pLine),
    };
    const byType = {}; for (const q of roofItems) (byType[q.type] || (byType[q.type] = [])).push(q);
    for (const k of Object.keys(byType)) inst(geoRoof[k], plainMat(), byType[k], (q) => { const s = q.s; return [s, s, s]; });
    treeStats.roofItems = roofItems.length; ping('trees ' + items.length + ' roof items ' + roofItems.length);
  })();

  // ---- round 8: trees (city/trees.js) and life (city/life.js)
  const hzInst = (shader, tinfo) => { // like hz.patchMaterial, but world xz includes the instance matrix; plus a gentler colour grade for the vegetation
    shader.uniforms.uHzRadius = hz.farRadius; shader.uniforms.uHzFocus = hz.edgeUniforms.uHzFocus; shader.uniforms.uHzIsle = hz.edgeUniforms.uHzIsle; Object.assign(shader.uniforms, CUT_U);
    shader.vertexShader = 'varying vec2 vHzXZ;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\n vHzXZ = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xz;\n#else\n vHzXZ = (modelMatrix * vec4(transformed, 1.0)).xz;\n#endif');
    shader.fragmentShader = 'varying vec2 vHzXZ;\n' + CUT_DECL + '\n' + hz.groundEdgeGLSL + '\n' + shader.fragmentShader
      .replace('#include <alphatest_fragment>', CUT_PLANTS('vHzXZ') + '\n#include <alphatest_fragment>')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.62) * vec3(0.80, 0.78, 0.74);' + (tinfo && tinfo.kind === 'impostor' ? '\n diffuseColor.rgb *= vec3(1.9, 1.85, 1.45); // round 9: the baked impostors were darker and bluer than the lit near trees' : ''))
      .replace('#include <dithering_fragment>', 'hzApply(gl_FragColor.rgb, vHzXZ);\n#include <dithering_fragment>');
  };
  { const ln = $('life-note'); if (ln) ln.innerHTML = '<b>Movement.</b> ' + esc(LIFE_NOTE.replace(/^Movement:\s*/, '')) + '.'; const ct = $('credit-terrain'); if (ct && hz.attribution) ct.textContent = hz.attribution; }
  // L2: trees and people are created after the first view (the intro hides it); their programs are compiled in parallel while they are hidden
  const lateInit = async () => {
    // compile (in parallel) what was just added while it is hidden, then show it
    const reveal = async (before) => {
      const fresh = scene.children.filter((o) => !before.has(o)), was = fresh.map((o) => o.visible); fresh.forEach((o) => { o.visible = false; });
      const rt1 = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); renderer.setRenderTarget(rt1);
      let cp; try { cp = renderer.compileAsync(scene, camera); } finally { renderer.setRenderTarget(null); }
      try { await cp; } catch (e) { /* the first draw compiles instead */ }
      rt1.dispose(); fresh.forEach((o, i) => { o.visible = was[i]; }); yearDirty = true;
    };
    mark('late-start'); let before = new Set(scene.children);
    trees_ = await createTrees({ THREE, renderer, scene, sunDirection: sunDir, quality: LOWQ ? 'low' : 'high', uYear: U.uYear, patchMaterial: (shader, info) => hzInst(shader, info) });
    trees_.setInstances(treeList.concat(['citrus', 'olive', 'cypress', 'palm', 'broad'].flatMap((sp) => Array.from({ length: 16 }, (_, i) => ({ x: 9000 + i * 7, z: 9000 + sp.length * 13, y: -50, species: sp, from: 1e6, to: 1e6 + 1, scene: true }))))); /* round 69: trees the scenes can plant */
    treeStats.v2 = true; mark('trees-created'); await reveal(before); mark('trees-shown');
    for (let w = 0; !introDone && w < 200; w++) await new Promise((r) => setTimeout(r, 100)); // L2: people (GLB models, skinned programs) wait until the opening has ended, so they cannot hitch it
    before = new Set(scene.children);
    let trafficJ = null; try { const r = await fetch('data/traffic.json?v=2612260142'); if (r.ok) trafficJ = await r.json(); } catch (e) { /* life runs on its model without counts */ }
    life = createLife({ THREE, scene, city, yearUniform: U.uYear, groundHeight: (x, z, yr) => scat.heightAt(x, -z, yr), quality: LOWQ ? 'low' : 'high', traffic: trafficJ, drawn: typeof stood !== 'undefined' ? stood : null });
    mark('life-created'); await reveal(before); mark('late-done');
    if (window.__city) { window.__city.trees = trees_; window.__city.life = life; }
    window.__fullDetail = Math.round(performance.now()); // L2: measurement hook
    /* film edition (23.12.2026, the owner: 'laggy transitions'): the shader programs of everything that already exists (figures, the walls and houses of later years) and of one scene thing of each kind are built now, in the background,
       and not in the middle of the film at the first sight of each (a frozen frame of 0.1 to 0.6 s). The picture is drawn into a render target, so the programs are built for one (other colour output than the screen's). ?warm=0 switches it off */
    try { if (renderer.compileAsync && Q.get('warm') !== '0') { const rt9 = new THREE.WebGLRenderTarget(4, 4), inRT = (f) => { const k9 = renderer.getRenderTarget(); renderer.setRenderTarget(rt9); try { return f(); } finally { renderer.setRenderTarget(k9); } }, all9 = () => inRT(() => renderer.compileAsync(scene, camera)).catch(() => {});
      if (Q.get('ahead') !== '0') { warm9 = window.__warm = createWarm({ THREE, renderer, scene, camera, lod: chk && chk.lod, uniforms: U }); warm9.collect(); { const kit9 = (o) => { try { warm9.add(o); inRT(() => renderer.compileAsync(o, camera, scene)).catch(() => {}); } catch (e) { /* the film plays without it */ } }; (window.__kitRoots || []).forEach(kit9); window.__kitWarm = kit9; } setTimeout(() => { if (warm9) warm9.collect(); }, 6000); setTimeout(() => { if (warm9) warm9.collect(); }, 15000); } /* geometry and textures are sent to the graphics chip ahead, a little in every frame (film/warm.js); ?ahead=0 switches it off */
      all9(); setTimeout(() => { if (!document.body.classList.contains('cine')) all9(); }, 6000); /* the models of people, animals and carts arrive a little later; not while the film already plays (going through the whole town takes 0.4 s) */
      if (window.__propWarm) { const G9 = window.__propWarm(); G9.position.set(controls.target.x, controls.target.y - 40, controls.target.z); G9.updateMatrixWorld(true); inRT(() => renderer.compileAsync(G9, camera, scene)).then(() => { scene.add(G9); yearDirty = true; setTimeout(() => { scene.remove(G9); window.__warmed = performance.now(); }, 2500); }).catch(() => {}); } } } catch (e) { /* the film plays without it */ }
  };

  // ---- picking / landmarks UI
  const lmByCentre = landmarks.filter((l) => l.info);
  let ring3 = null;
  {
    const g = new THREE.RingGeometry(1, 1.12, 48); g.rotateX(-Math.PI / 2);
    ring3 = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe3a8, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
    ring3.visible = false; ring3.position.y = 0.4; scene.add(ring3);
  }
  const raycaster = new THREE.Raycaster();
  function pick(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), camera);
    let best = null, bd = 1e9;
    for (const l of lmByCentre) {
      if (year < l.f || year >= l.t) continue;
      const c = new THREE.Vector3(l.x, l.h * 0.5, l.z), tt = raycaster.ray.direction.dot(c.clone().sub(raycaster.ray.origin));
      if (tt < 0) continue;
      const d2 = raycaster.ray.distanceSqToPoint(c);
      if (d2 < l.r * l.r && tt < bd) { bd = tt; best = l; }
    }
    return best;
  }
  let selected = null;
  function select(l) {
    selected = l; const el = $('selection'); if (l) drawer('place'); else if (drawerMode() === 'place') drawer('');
    if (!l) { el.hidden = true; ring3.visible = false; return; }
    const i = l.info;
    el.hidden = false;
    el.innerHTML = landmarkHtml(i, l, SRC); // round 7: Greek / Turkish names, status badge, date_label, text, expandable Sources (same wording as the 2D map)
    if (photos) { const ps = photos.landmarkStrip(l.id); if (ps) { const hd = document.createElement('h4'); hd.textContent = 'Pictures'; hd.style.cssText = 'margin:8px 0 4px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:400'; el.appendChild(hd); el.appendChild(ps); } } // round 12
    el.querySelector('.x').onclick = () => select(null);
    ring3.visible = true; ring3.position.set(l.x, 0.4, l.z); ring3.scale.setScalar(l.r * 0.9);
  }

  function showInfoOnly(id, info) { // round 13: entries outside the modelled area: the text and the sources still open
    selected = null; ring3.visible = false; const el = $('selection'); drawer('place'); el.hidden = false;
    el.innerHTML = landmarkHtml(info, { id, info }, SRC) + '<p class=\"fnote\">This place lies outside the modelled area, so there is no model to look at.</p>';
    const x = el.querySelector('.x'); if (x) x.onclick = () => select(null);
  }
  // camera flights
  let flight = null;
  // round 16: the pivot (the point the camera turns around) is kept on the city. A pivot that has drifted away comes back gently, the camera goes with it.
  const dPiv = new THREE.Vector3();
  function keepInCity(now) {
    const T = controls.target, r = Math.hypot(T.x, T.z), y = Math.min(60, Math.max(0, T.y)); dPiv.set(0, y - T.y, 0);
    if (r > REACH && !(VIL && VIL.v.some((v) => Math.hypot(T.x - v.c[0], T.z + v.c[1]) < v.r + 150)) && ![[711, -1720], [-1518, -2110], [300, -2500], [-1932, 671]].some((q) => Math.hypot(T.x - q[0], T.z + q[1]) < 190)) { /* round 43: one may also stay at the Hilton, Government House, the Armenian school and the prison */ dPiv.x = T.x * (REACH / r - 1); dPiv.z = T.z * (REACH / r - 1); }
    if (dPiv.lengthSq() < 1e-4 || (!now && (flight || (director && director.active)))) return; const k = now ? 1 : 0.18; T.addScaledVector(dPiv, k); if (!flight) camera.position.addScaledVector(dPiv, k);
  }
  // round 17: one handover for every way of moving on (Play, Story, a period, an event, the slider, the mouse). Whatever was running is ended cleanly first.
  let quietEnd = false;
  // round 18: the city that is drawn follows the year of the slider with a short delay, so a jump in time is a short time-lapse: houses rise, streets are laid, what is gone is taken down
  let newT = 0; const Tm = { p: NaN, from: 0, dir: 0, over: null, cap: null }; // cap (round 31): on the way to a building scene the city stops just before the work, so nothing is there, gone and built again
  const DONE = []; // round 31: [from, to]: works shown in a scene; from the moment of that scene on the city is drawn as it is when they are finished, so nothing jumps back afterwards
 // over: { y, gs, ya } set by a scene that shows its own years
  const CAPS94 = { 'ev-n-1567-dominic-demolished': 1566.94, 'ev-n-1567-mangana-demolished': 1566.94, 'ev-e-1881-kitchener': 1880.69 }; // round 94: memories told before a time-lapse of works whose years they fall in
  function moveYear(dt) {
    const S = fx16 && fx16.sites.active ? fx16.sites.window : null; let goal = year; if (S) goal = Math.min(S[1] - 0.05, Math.max(S[0] + 0.05, goal)); for (const q of DONE) if (goal >= q[0] - 1e-3 && goal < q[1]) goal = q[1]; if (goal >= 1566.95 && goal < 1567.59) goal = 1566.94; { let d9 = null; try { d9 = director && director.active ? director.id : null; } catch (e) { d9 = null; } if (d9 && CAPS94[d9] != null) goal = Math.min(goal, CAPS94[d9]); } /* round 94: a memory told before a time-lapse of works in the same years is drawn as the city was before those works: the two demolitions of 1567 before the first banks of earth (before: the earth tops of the bastions stood there without their sides), Kitchener's survey of 1881 before the old riverbed is covered */ if (Tm.cap != null) goal = Math.min(goal, Tm.cap);
    if (Tm.over) { U.uYear.value = Tm.over.y; U.uGs.value = Tm.over.gs; U.uYa.value = Tm.over.ya; Tm.p = yearToPos(Tm.over.y); Tm.dir = 0; yearDirty = true; return; }
    const P = yearToPos(goal); if (!(Tm.p === Tm.p) || RM || introStart) { Tm.p = P; Tm.dir = 0; }
    const d = P - Tm.p; if (Math.abs(d) < 1.5e-5) { if (Tm.dir || U.uYear.value !== goal) { if (Tm.dir > 0 && goal - Tm.from > 0.4 && !RM) { U.uNew.value.set(Tm.from, 1); newT = performance.now(); } Tm.p = P; Tm.dir = 0; U.uYear.value = goal; U.uGs.value = 0.004; U.uYa.value = 1e6; yearDirty = true; } return; }
    const dir = Math.sign(d); if (dir !== Tm.dir) { Tm.dir = dir; Tm.from = posToYear(Tm.p); }
    { const st = Math.max(Math.abs(d) * (1 - Math.exp(-dt / 0.7)), 0.02 * dt); Tm.p = st >= Math.abs(d) ? P : Tm.p + dir * st; } const y = posToYear(Tm.p); U.uYear.value = y; U.uYa.value = Math.min(Tm.from, goal); U.uGs.value = Q.get('grow') !== '0' ? Math.max(0.004, Math.min(0.5 * Math.abs(y - Tm.from), 2 * Math.abs(goal - y))) : 0.004; /* trial switch ?grow=0: while the year runs, a house that is new stands whole at once instead of drawing in from the ground. Off by default: the drawing-in is part of the look, not to be changed without the owner */ yearDirty = true;
  }
  // round 18: the thing that is shown sits in the free part of the screen, not behind the card and the panels
  const vo = { x: 0, y: 0, tx: 0, ty: 0, t: 0 };
  function freeCentre(now, dt) {
    if (now - vo.t > 250) { vo.t = now; const w = innerWidth, h = innerHeight, R = (id) => { const e = document.getElementById(id); if (!e || e.hidden || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? r : null; }; let x0 = 0, x1 = w, y0 = 0, y1 = h;
      if (walking || introStart) { x0 = 0; } else if (story.active) { const c = document.getElementById('story-cap'); if (c) y1 = Math.max(h * 0.6, c.getBoundingClientRect().top - 6); }
      else { const tl = R('timeline'), c = evUI && evUI.selected() ? R('evcard') : null, sd = R('side'); if (tl) y1 = tl.top; if (c) y1 = Math.min(y1, c.top); if (sd && sd.left > w * 0.5 && sd.width < w * 0.5) x1 = sd.left; }
      vo.tx = (x0 + x1) / 2 - w / 2; vo.ty = (y0 + y1) / 2 - h / 2; }
    const k = 1 - Math.exp(-dt / 0.45); vo.x += (vo.tx - vo.x) * k; vo.y += (vo.ty - vo.y) * k; if (Math.abs(vo.tx - vo.x) < 0.3 && Math.abs(vo.ty - vo.y) < 0.3) { vo.x = vo.tx; vo.y = vo.ty; }
    if (Math.abs(vo.x) + Math.abs(vo.y) < 1) { if (camera.view && camera.view.enabled) camera.clearViewOffset(); } else camera.setViewOffset(innerWidth, innerHeight, -vo.x, -vo.y, innerWidth, innerHeight);
  }
  // round 18: height of the roofs round a point, and how far a camera path must be lifted to stay above them
  const inRing9 = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) if ((R[i + 1] > z) !== (R[j + 1] > z) && x < (R[j] - R[i]) * (z - R[i + 1]) / (R[j + 1] - R[i + 1]) + R[i]) c = !c; return c; };
  /* film edition (23.12.2026): is this point inside the ruin of a house? The ruins (broken mud walls up to 3.5 m, 1571-1878) are on the map but in no roof table, so the camera took a place right behind one: at the school of 1748 two ruins filled the lower third of the picture */
  function ruinAt(x, n, Y) { if (Y < 1570.7 || Y >= 1878) return false; const L = window.__ruinG && window.__ruinG.get(Math.floor(x / 40) * 8192 + Math.floor(n / 40)); if (!L) return false; for (const o of L) if (Y >= o[4] && x > o[0] + 0.9 && x < o[1] - 0.9 && n > o[2] + 0.9 && n < o[3] - 0.9) return true; return false; } window.__ruinAt = ruinAt;
  let cutter = null; function roofAt(x, z, r, yr) { let top = -99; if (cutter && cutter.hides(x, z)) return top; const c0 = Math.floor((x - r) / 20), c1 = Math.floor((x + r) / 20), d0 = Math.floor((z - r) / 20), d1 = Math.floor((z + r) / 20); /* every house is registered in each cell its outline reaches, so the cell of the point is enough */
    for (let a = c0; a <= c1; a++) for (let b = d0; b <= d1; b++) { const l = occGrid.get(a * 4096 + b); if (l) for (const i of l) { const q = occl[i]; if (q[3] > top && yr >= q[4] - 1 && yr < q[5] && (x - q[0]) ** 2 + (z - q[1]) ** 2 < (q[2] + r) ** 2 && (!q[6] || inRing9(q[6], x, z) || (r > 0.6 && (inRing9(q[6], x + r, z) || inRing9(q[6], x - r, z) || inRing9(q[6], x, z + r) || inRing9(q[6], x, z - r))))) top = q[3]; } }
    for (const l of landmarks) { const B9 = l.box; if (!B9 || l.h <= top || yr < l.f - 1 || yr >= l.t) continue; const dx = x - B9.x, dn = -z - B9.n; if (B9.r9 === undefined) { B9.c9 = Math.cos(B9.rot); B9.s9 = Math.sin(B9.rot); B9.r9 = Math.hypot(B9.w, B9.d) / 2; } if (dx * dx + dn * dn > (B9.r9 + r) * (B9.r9 + r)) continue; if (Math.abs(dx * B9.c9 + dn * B9.s9) < B9.w / 2 + r && Math.abs(-dx * B9.s9 + dn * B9.c9) < B9.d / 2 + r) top = l.h; }
    return top; }
  function lineBlocked(cx, cy, cz, tx, ty, tz, yr) { // does a house, a monument or the rampart stand between the camera and the place? Also when the camera itself would be inside a house
    const medAt = (x, z, y) => MED && yr >= 1375 && yr < 1567 && y < 15.5 && Math.abs(world.medSd(x, -z)) < 7.5; /* round 94: the medieval towers (12 m and their merlons, standing out from the wall) block the view too, and the camera does not stand in them (before: only the curtain up to 13 m, 5 m wide) */
    if (roofAt(cx, cz, 3, yr) > cy - 2 || medAt(cx, cz, cy - 2)) return true; const l = Math.hypot(tx - cx, tz - cz), n = Math.ceil(l / 4); for (let i = 1; i < n; i++) { const u = i / n; if ((1 - u) * l < 9) break; const x = cx + (tx - cx) * u, z = cz + (tz - cz) * u, y = cy + (ty - cy) * u; if (roofAt(x, z, 0.5, yr) > y || (yr >= 1567 && y < 11 && Math.abs(world.sd(x, -z)) < 5) || medAt(x, z, y)) return true; } return false; }
  // round 22: where to stand to see a thing well. Tries 24 sides at four heights and scores: is it visible, is it sunlit, is the foreground free, is the town behind it, is the wished side respected.
  let treeGrid = null; function treesBetween(cx, cy, cz, tx, ty, tz, yr) { // round 33: how much of the picture the crowns between the camera and its subject would cover (0 to 2.6); the strip under the text card does not count
    const CT = 20; if (!treeGrid) { treeGrid = new Map(); for (const q of treeStats.items || []) { const k = Math.floor(q.x / CT) * 4096 + Math.floor(q.z / CT); (treeGrid.get(k) || treeGrid.set(k, []).get(k)).push(q); } }
    const D = Math.hypot(tx - cx, ty - cy, tz - cz) || 1, fx = (tx - cx) / D, fy = (ty - cy) / D, fz = (tz - cz) / D, h = Math.hypot(fx, fz) || 1, rx = -fz / h, rz = fx / h, ux = -fy * fx / h, uy = h, uz = -fy * fz / h, T = 0.52, R = Math.min(70, D); let pen = 0;
    for (let a = Math.floor((cx - R) / CT); a <= Math.floor((cx + R) / CT); a++) for (let b = Math.floor((cz - R) / CT); b <= Math.floor((cz + R) / CT); b++) for (const q of treeGrid.get(a * 4096 + b) || []) {
      if (yr < q.a || yr >= q.to) continue; const palm = q.type === 2, cyp = q.type === 1, r = palm ? 4 : cyp ? 1.5 : 3.4, vx = q.x - cx, vy = (q.y || 0) + (palm ? 9.5 : cyp ? 6 : 4.6) - cy, vz = q.z - cz, d = vx * fx + vy * fy + vz * fz; if (d < 2 || d > D * 0.86) continue;
      const X = Math.abs(vx * rx + vz * rz) / d / T, Y = (vx * ux + vy * uy + vz * uz) / d / T, S = r / d / T; if (X - S > 1.0 || Y + S < -0.3 || Y - S > 0.9) continue; pen += Math.min(1.3, 2.6 * S) * (X - S < 0.45 ? 1 : 0.45); if (pen > 2.6) return 2.6; } return pen; }
  const treeNear = (x, n, yr, r) => { if (!treeGrid) treesBetween(0, 50, 0, 10, 0, 10, yr); for (let a = Math.floor((x - r) / 20); a <= Math.floor((x + r) / 20); a++) for (let b = Math.floor((-n - r) / 20); b <= Math.floor((-n + r) / 20); b++) for (const q of treeGrid.get(a * 4096 + b) || []) if (yr >= q.a && yr < q.to && Math.hypot(q.x - x, q.z + n) < r) return true; return false; };
  function bestView(q) { // q: { x, n, w, d, h, rot, dist, want (heading), hold (0..1 how much), yr }
    const yr = q.yr, g = scat.heightAt(q.x, q.n, yr), sl = Math.hypot(sunDir.x, sunDir.z) || 1, sx = sunDir.x / sl, sz = sunDir.z / sl, rot = q.rot || 0, c0 = Math.cos(rot), s0 = Math.sin(rot), hh = Math.max(3, q.h || 5); let best = null;
    const pts = []; for (const a of [-0.42, 0, 0.42]) for (const b of [-0.42, 0.42]) pts.push([q.x + c0 * a * (q.w || 8) - s0 * b * (q.d || 8), q.n + s0 * a * (q.w || 8) + c0 * b * (q.d || 8)]);
    const houses = (x, n, r) => { let k = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of occGrid.get(Math.floor((x + a * r) / OC) * 4096 + Math.floor((-n + b * r) / OC)) || []) { const o = occl[i]; if (yr >= o[4] && yr < o[5]) k++; } return k; };
    for (let k = 0; k < 24; k++) { const a = k * 15, r = a * Math.PI / 180, ox = -Math.sin(r), oz = Math.cos(r); let back = 0; for (const d of [70, 130, 210]) back += Math.min(3, houses(q.x - ox * d, q.n + oz * d, 34)); // the town behind it
      [0.30, 0.42, 0.58, 0.82].forEach((t, e) => { const D = q.dist, cx = q.x + ox * D, cz = -q.n + oz * D, cy = g + hh * 0.4 + D * t; let vis = 0, all = 0; for (const p of pts) for (const u of [0.35, 0.85]) { all++; const nx = p[0] + ox * 1.5, nz = -p[1] + oz * 1.5; if (!lineBlocked(cx, cy, cz, nx, g + hh * u, nz, yr)) vis++; }
        let s = 5 * vis / all + 1.1 * Math.max(-0.4, ox * sx + oz * sz) + 0.09 * back - 0.42 * e; if (q.want != null) s += (1.1 + 1.6 * (q.hold || 0)) * Math.cos((a - q.want) * Math.PI / 180);
        s -= 1.15 * treesBetween(cx, cy, cz, q.x, g + hh * 0.4, -q.n, yr); /* round 32: no tree in front of what is shown */
        for (const u of [0.12, 0.28, 0.45]) { const x = cx + (q.x - cx) * u, z = cz + (-q.n - cz) * u, y = cy + (g + hh * 0.2 - cy) * u; if (roofAt(x, z, 4, yr) > y - D * 0.10) s -= 0.55; } if (roofAt(cx, cz, 6, yr) > cy - 4) s -= 3; // roofs in the lower part of the picture, or right at the camera
        if (yr >= 1567) { const sd = world.sd(cx, -cz); if (Math.abs(sd) < 6 && cy < 14) s -= 2; } else if (MED && yr >= 1375) { for (const u of [0, 0.15, 0.3]) if (Math.abs(world.medSd(cx + (q.x - cx) * u, -(cz + (-q.n - cz) * u))) < 9 && cy * (1 - u) < 24) s -= 1.4; } /* round 23: not right behind the medieval wall or one of its towers */ if (!best || s > best.s) best = { s, heading: a, height: hh * 0.4 + D * t, dist: D, vis: vis / all }; }); }
    return best; }
  function liftPath(at, yr, n = 48) { // at(u, out) gives the camera place; returns lift(u) in metres. A path that begins or ends in a street keeps its ends.
    const v = new THREE.Vector3(), L = new Float32Array(n + 1); let any = false; for (let i = 0; i <= n; i++) { at(i / n, v); const need = roofAt(v.x, v.z, 5, yr) + 7 - v.y; L[i] = need > 0 ? need : 0; if (need > 0) any = true; } if (!any) return null;
    const low = (i) => { at(i / n, v); return v.y < 12 && roofAt(v.x, v.z, 0.4, yr) < v.y; }, a = low(0), b = low(n); const D = L.slice(); for (let i = 0; i <= n; i++) for (let k = -2; k <= 2; k++) if (i + k >= 0 && i + k <= n) D[i] = Math.max(D[i], L[i + k]); if (a) D[0] = D[1] = 0; if (b) D[n] = D[n - 1] = 0;
    for (let p = 0; p < 5; p++) { const E = D.slice(); for (let i = 1; i < n; i++) D[i] = Math.max((E[i - 1] + 2 * E[i] + E[i + 1]) / 4, p < 2 ? E[i] * 0.97 : 0); } { const sl = 1.2; for (let i = 1; i <= n; i++) D[i] = Math.max(D[i], D[i - 1] - sl); for (let i = n - 1; i >= 0; i--) D[i] = Math.max(D[i], D[i + 1] - sl); if (a) for (let i = 0; i <= n; i++) D[i] = Math.min(D[i], i * sl); if (b) for (let i = 0; i <= n; i++) D[i] = Math.min(D[i], (n - i) * sl); } /* round 87: the lift over the roofs comes and goes slowly; it fell 25 m in a quarter of a second */ return (u) => { const x = Math.min(1, Math.max(0, u)) * n, i = Math.min(n - 1, Math.floor(x)); return D[i] + (D[i + 1] - D[i]) * (x - i); };
  }
  let introQuick = null; // round 22: { k, t }: the rest of the opening in 1.1 s
  function endIntro() { if (introDone && !introStart) return; if (introStart && !introQuick) { const now = performance.now(); introQuick = { k: Math.max(0, (now - introStart) / INTRO_MS), t: now }; introDone = true; return; } if (introQuick) return; introStart = 0; introDone = true; U.uRad.value = RAD; hz.setRadius(RAD); hz.setCover(0); } // the opening counts as over, also when somebody cuts it short
  function handOver(keepEvent) { // returns true when something else had the camera until now
    const busy = !!flight || story.active || playing || !!introStart || !!(evUI && evUI.selected());
    endIntro(); if (walking) { document.exitPointerLock(); endWalk(); } if (story.active) { quietEnd = true; story.stop(); quietEnd = false; }
    stop(); if (!keepEvent && evUI && evUI.selected()) evUI.clear(); setForm(1); flight = null; controls.enabled = true; return busy;
  }
  // round 22: the whole town of that year, filling the picture: middle and size come from the houses that stand then. Each event looks from a slightly different side.
  const townAt = (yr) => { let n = 0, x = 0, y = 0; const D = []; for (const b of stood) if (b.e !== 2 && b.f <= yr && yr < b.t) { const p = b.r[0]; if (Math.hypot(p[0], p[1]) > 900) continue; n++; x += p[0]; y += p[1]; D.push(p); } if (n < 25) return { x: -60, n: -10, r: 620 }; x /= n; y /= n; const d = D.map((p) => Math.hypot(p[0] - x, p[1] - y)).sort((a, b) => a - b); return { x, n: y, r: Math.min(680, Math.max(260, d[Math.floor(d.length * 0.9)])) }; };
  function townView(id, ms, yr) { const T = townAt(yr == null ? year : yr); let h = 7; for (const c of String(id || '')) h = (h * 31 + c.charCodeAt(0)) % 997; const hd = ((h % 97) / 97 - 0.5) * 76 * Math.PI / 180, dist = T.r * 0.8 + 120; // heading 0 = looking north, so the sun is behind the camera
    flyTo(new THREE.Vector3(T.x - Math.sin(hd) * dist, 40 + dist * 0.36, -(T.n - Math.cos(hd) * dist)), new THREE.Vector3(T.x + Math.sin(hd) * T.r * 0.12, 4, -(T.n + Math.cos(hd) * T.r * 0.12)), ms || 2000); }
  const inOverview = () => { const T = controls.target, d = camera.position.distanceTo(T); return Math.hypot(T.x, T.z) < 420 && d > 620 && d < 1750 && camera.position.y > 230; };
  function overview(force) { if (force || !inOverview()) flyTo(HOME.p, HOME.t, 1300); } // the whole city, always from the same side; a visitor who already looks at it is left alone
  function recentre() { // the open event (or landmark) in the middle, otherwise the whole city
    if (story.active) return; if (walking) { document.exitPointerLock(); endWalk(); } flight = null;
    const ev = evUI && evUI.selected(); if (ev) { if (director && director.recentre()) return; evUI.look(ev); return; }
    if (selected) { flyToLandmark(selected); return; } flyTo(HOME.p, HOME.t, 1400);
  }
  // round 52: the trees between the camera and the people of a scene draw back while it is told
  /* film edition (22.12.2026, after Thomson's photographs of 1878 and the owner's reference): the unpaved ground round a story place is not swept clean. Loose field stones lie on it, 10 to 45 cm,
     more of them at the foot of walls; none in houses, in water or on today's paved streets (from 1935 on). Where each stone lies: assumed */
  const STN = { key: '', mesh: null }; function stonesStep() { if (!director || Q.get('stones') === '0') return; const q = director.active ? director.place : director.coming, on = q && !q.overview && !q.far && q.dist < 150 && year < 1935, key = on ? Math.round(q.x / 8) + ',' + Math.round(q.n / 8) + ',' + Math.floor(year / 50) : ''; if (key === STN.key) return; STN.key = key;
    if (!STN.mesh) { const g9 = new THREE.IcosahedronGeometry(0.5, 0), m9 = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: true }); STN.mesh = new THREE.InstancedMesh(g9, m9, 320); STN.mesh.frustumCulled = false; STN.mesh.castShadow = true; STN.mesh.receiveShadow = true; STN.mesh.count = 0; scene.add(STN.mesh); }
    const M9 = STN.mesh; if (!on) { M9.count = 0; return; } const mt = new THREE.Matrix4(), ps = new THREE.Vector3(), sc = new THREE.Vector3(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), cl = new THREE.Color(), R9 = Math.min(64, 14 + q.dist * 0.9), bx = Math.round(q.x / 8), bn = Math.round(q.n / 8); let k = 0;
    for (let i = 0; i < 900 && k < 320; i++) { const a = hash2(bx * 7 + i, bn * 3 + 1) * 6.2832, r = Math.sqrt(hash2(bx + i * 3, bn * 5 + 2)) * R9, x = q.x + Math.cos(a) * r, n = q.n + Math.sin(a) * r; if (roofAt(x, -n, 0.5, year) > 0.2) continue; if (window.__wet && window.__wet(x, n, year)) continue;
      const wall = roofAt(x, -n, 2.2, year) > 0.2, h3 = hash2(i, bx + bn); if (!wall && h3 > 0.42) continue; /* thin in the open, thicker along walls */ const s9 = 0.1 + 0.36 * h3 * h3 + (wall ? 0.06 : 0), y = (scat.heightAt(x, n, year) || 0) + s9 * 0.16; eu.set(hash2(i, 5) * 0.6, hash2(i, 7) * 6.28, hash2(i, 9) * 0.6); qt.setFromEuler(eu); mt.compose(ps.set(x, y, -n), qt, sc.set(s9 * (0.9 + 0.7 * hash2(i, 11)), s9 * 0.55, s9 * (0.8 + 0.5 * hash2(i, 13)))); M9.setMatrixAt(k, mt); const t9 = hash2(i, 17); M9.setColorAt(k, cl.setRGB(0.52 + 0.16 * t9, 0.47 + 0.15 * t9, 0.38 + 0.13 * t9)); k++; }
    M9.count = k; M9.instanceMatrix.needsUpdate = true; if (M9.instanceColor) M9.instanceColor.needsUpdate = true; window.__stones = k; }
  const gap = { k: 0, key: '' }; function gapStep(dt) { if (!trees_ || !trees_.clearing) return; const q = director && (director.active || director.coming) && !playingFree() ? (director.place || director.coming) : null, want = q && q.dist < 130 ? q : null, key = want ? want.x.toFixed(0) + ',' + want.n.toFixed(0) : '';
    /* film edition (the owner: 'disappearing trees mid scene'): the trees round a place went away only after the camera had arrived. Now the clearing is made while the camera is still on its way, and from one place to another far one it changes at once (the camera is in flight or the picture cross-fades) */
    if (want && key !== gap.key && (flight || !gap.key || (() => { const o = gap.key.split(',').map(Number); return Math.hypot(o[0] - want.x, o[1] - want.n) > 40; })())) { gap.key = key; gap.k = 1; }
    if (key === gap.key && want) { if (gap.k < 1) gap.k = Math.min(1, gap.k + dt * 0.9); const p = camera.position, T = controls.target, f = Math.min(1, 10 / Math.max(10, p.y)); if (!flight || gap.k > 0.5) trees_.clearing(want.x, -want.n, Math.min(15, Math.max(6, want.dist * 0.2)), want.x + (p.x - T.x) * f, -want.n + (p.z - T.z) * f, 12, gap.k * gap.k * (3 - 2 * gap.k)); }
    else if (gap.k > 0) { gap.k = Math.max(0, gap.k - dt * 1.3); trees_.clearK(gap.k * gap.k * (3 - 2 * gap.k)); } else gap.key = key; }
  // film edition: the camera of a crane, not of a map. Every picture of the time is taken from the street; from a low, flat angle the sky, the horizon and the town behind are in the frame.
  // The planned height is lowered (to between 11 and about 17 degrees above the place) only if the place, the ground round it and every point the sentence must show stay in sight, with no crown in front.
  const LOWCAM = Q.get('low') === '1' /* off since 22.12.2026 13:30: it hid what labels point at, looked into walls and spoilt the views into rooms; back only scene by scene, each looked at */, lowCam = (c, show, yr) => { const up = c.up || 2, dh = c.height - up; if (!LOWCAM || c.far || c.overview || dh <= 0 || c.dist < 14 || c.dist > 420) return c.height; const t0 = dh / c.dist; if (t0 < 0.27) return c.height;
    const h = c.heading * Math.PI / 180, cx = c.x - Math.sin(h) * c.dist, cz = -(c.n - Math.cos(h) * c.dist), g = scat.heightAt(c.x, c.n, yr) || 0, P = [[c.x, c.n, 1.5], [c.x + 5, c.n, 1.5], [c.x - 5, c.n, 1.5], [c.x, c.n + 5, 1.5], [c.x, c.n - 5, 1.5]].concat(show || []);
    for (const k of [0.4, 0.52, 0.66, 0.82]) { const t = Math.max(0.2, t0 * k); if (t >= t0) break; const cy = g + up + c.dist * t; let ok = treesBetween(cx, cy, cz, c.x, g + up, -c.n, yr) < 0.6; for (const p of P) { if (!ok) break; if (lineBlocked(cx, cy, cz, p[0], (scat.heightAt(p[0], p[1], yr) || 0) + (p[2] || 2), -p[1], yr)) ok = false; } if (ok) return up + c.dist * t; } return c.height; };
  const playingFree = () => !!(chron && chron.playing && chron.free);
  // round 60: what there is to hear, four times a second
  let sound = null; const RIV = { old: null, now: null }; const riverNear = (x, n) => { if (!RIV.old) { RIV.old = city.lines.filter((l) => l.kind === 'river' && l.e === 2).flatMap((l) => pathPts(l.p)); RIV.now = city.lines.filter((l) => l.kind === 'river' && l.e !== 2).flatMap((l) => pathPts(l.p)); } let d = 1e9; for (const p of year < 1567 ? RIV.old : RIV.now) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - n) ** 2); return Math.max(0, 1 - Math.sqrt(d) / 150); };
  function soundState() { if (!life) return null; const T = controls.target, id = director && director.active ? director.id : null, ev = id && evUI ? evUI.selected() : null, pan = flight ? Math.hypot(flight.t1.x - flight.t0.x, flight.t1.z - flight.t0.z) : 0; return { year, camY: camera.position.y, ev: ev ? { id: ev.id, kind: ev.kind, show_year: ev.show_year } : null, step: director ? director.step : -1, flying: !!flight, far: pan > 70 || playing, flySec: flight ? flight.d / 1000 : 0, dusk: director ? director.dusk : 0, storm: director ? director.storm : 0, flood: id && /1330|1789|1859|gate-flood/.test(id) ? 1 : 0, dry: U.uDry && U.uDry.value > 0.5, river: riverNear(T.x, -T.z), green: year < 1900 ? 0.8 : 0.4, heard: life.heard(T.x, T.z) }; }
  let seeT = 0, seeOk = true; const sees = (cx, cy, cz, x, n, yr9) => { const Y9 = yr9 != null ? yr9 : year, g = scat.heightAt(x, n, Y9) || 0, w = 4; for (const [a, b] of [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]]) if (lineBlocked(cx, cy, cz, x + a, g + 1.5, -(n + b), Y9)) return false; return true; }; // round 52: the slow turn stops before a house comes into the way
  let turnK = 0, loc = null, flyCap = 0; const glowOf = (e) => (EVKIND[e.kind] || EVKIND.political)[2]; // round 22: Play gives the flight exactly the time the years take
  function flyTo(pos, target, dur) { // round 16: the time follows the distance (city/flight.js); `dur` is only a lower limit
    const p0 = camera.position.clone(), t0 = controls.target.clone(); flight = { p0, t0, p1: pos.clone(), t1: target.clone(), s: performance.now(), d: flyCap || Math.min(6400, Math.max(dur || 0, tripTime(p0, t0, pos, target) * 1000)) }; { const a = new THREE.Vector3(), b = new THREE.Vector3(); flight.lift = liftPath((u, out) => { blendPose(p0, t0, flight.p1, flight.t1, u, a, b); out.copy(a); }, year); }
  }
  function flyToLandmark(l) {
    handOver(); if (year < l.f || year >= l.t) setPos(yearToPos(Math.max(l.f + 5, Math.min(l.t - 5, year < l.f ? l.f + 5 : l.t - 5))), true);
    const dist = 55 + l.r * 2.4, tg = new THREE.Vector3(l.x, l.h * 0.45, l.z);
    flyTo(new THREE.Vector3(l.x - 0.45 * dist, Math.max(14, l.h * 0.7 + dist * 0.28), l.z + 0.85 * dist), tg, 2000);
    select(l);
  }
  const lmList = $('lm-list');
  const present = new Map(landmarks.map((l) => [l.id, l]));
  Object.keys(hist.landmarks || {}).concat(Object.keys(hist.lost || {})).forEach((id) => {
    const info = lmInfo[id], l = present.get(id), li = document.createElement('li');
    li.innerHTML = esc(info.name) + ' <small>' + esc(fmtYear(info.from)) + '</small>';
    if (!l) { li.className = 'off'; li.title = 'Outside the modelled area (the panel still opens)'; li.innerHTML += ' <small>outside the modelled area</small>'; li.onclick = () => { showInfoOnly(id, info); if (id === 'ledra-site' || /ledra settlement/i.test(info.name)) { setPos(yearToPos(-300), true); flyTo(new THREE.Vector3(-690, 70, 1110), new THREE.Vector3(-766, 6, 1028), 2200); } }; } else li.onclick = () => flyToLandmark(l);
    lmList.appendChild(li);
  });
  // the list opens in the drawer (city/panels.js)

  // ---- time UI
  // round 27: the archive speaks. A ring of light when a memory loads; one line of status in the header, typed out
  let scan = null, readT = 0, sayT = 0, sayRaf = 0; const HINT = $('hud-hint').textContent;
  function memScan(x, n, r, ms) { if (RM) return; scan = { x, z: -n, r, t: performance.now(), ms }; }
  function archSay(text, hold = 7000) { const el = $('hud-hint'); clearTimeout(sayT); cancelAnimationFrame(sayRaf); el.classList.add('say'); if (RM) el.textContent = text; else { const t0 = performance.now(), f = () => { const n = Math.min(text.length, Math.floor((performance.now() - t0) / 1000 * 70)); el.textContent = text.slice(0, n) + (n < text.length ? '\u258d' : ''); if (n < text.length) sayRaf = requestAnimationFrame(f); }; f(); } sayT = setTimeout(() => { el.classList.remove('say'); el.textContent = HINT; }, hold); }
  const recordsOf = (e) => { let n = 0; for (const i of e.fact_ids || []) n += SRC && SRC[i] && SRC[i].sources ? SRC[i].sources.length : 0; return n; };
  let fx16 = null, shakeT = 0, shakeA = 0, director = null, floods = null, evScenes = null, evUI = null, evAct = false, photos = null;
  let pos = 0, year = eras[0].from, eraI = -1, evKey = '', lastFlash = -1e9, introDone = NOINTRO;
  const tickBtns = [], ERA_SHORT = { byzantine: 'Byzantine', lusignan: 'Lusignan kingdom', venetian: 'Venetian', ottoman: 'Ottoman', british: 'British', republic: 'Republic', divided: 'Divided city' };
  { const t = document.createElement('span'); t.className = 'rowlab'; t.textContent = 'Periods'; $('ticks').appendChild(t); }
  eras.forEach((e, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', e.colour);
    b.title = 'Jump to ' + e.name + ' (' + fmtYear(e.from) + ' to ' + fmtYear(e.to) + ')' + (e.land_note ? '. ' + e.land_note : '');
    b.innerHTML = '<i class="fill"></i><span class="nm">' + esc(ERA_SHORT[e.id] || e.name) + '</span><span class="yr">' + esc(i === 0 ? 'to ' + fmtYear(e.to) : fmtYear(e.from).replace(/^AD /, '') + ' \u2013 ' + (i === N - 1 ? 'today' : fmtYear(e.to).replace(/^AD /, ''))) + '</span>';
    b.onclick = () => { const busy = handOver(); select(null); setPos(e.land != null ? yearToPos(e.land) : EP[i] + 1e-5); overview(busy); memScan(0, 100, 1700, 2100); archSay('Opening ' + e.name + ' \u00b7 ' + fmtYear(e.from) + ' to ' + (i === N - 1 ? 'today' : fmtYear(e.to)) + ' \u00b7 ' + (EV3 ? EV3.events.filter((q) => q.show_year >= e.from && q.show_year < e.to).length : 0) + ' memories'); }; b.style.flex = String(e.w || 1) + ' 1 0';
    $('ticks').appendChild(b); tickBtns.push(b);
  });
  { const t = document.createElement('span'); t.className = 'endlabel'; t.innerHTML = 'Today <b>' + esc(String(eras[N - 1].to)) + '</b>'; $('ticks').appendChild(t); }
  let flashTimer = 0, glitchTimer = 0;
  function eraFlash(i) { // full-screen white flash with a centred title card; pointer-events are off so it never blocks input
    const e = eras[i];
    $('card-title').textContent = e.name;
    $('card-sub').textContent = fmtYear(e.from) + ' \u2013 ' + (i === N - 1 ? 'TODAY' : fmtYear(e.to));
    const fl = $('flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
    const gl = $('gl'); gl.classList.remove('glitch'); // no screen glitch on era change: too intrusive
    clearTimeout(flashTimer); flashTimer = setTimeout(() => { fl.classList.remove('go'); gl.classList.remove('glitch'); }, 2300);
  }
  let yearDirty = true, washStart = -1e9, voiceKey = null, shR = 1100, shT = 0; const FITSH = Q.get('fitsh') !== '0' && !LOWQ;
  function setPos(p, quiet) {
    pos = Math.min(Math.max(p, 0), 1); year = posToYear(pos); $('slider').value = Math.round(pos * SLIDER_MAX);
    const i = eraIndex(year), e = eras[i];
    yearDirty = true; if (evUI) evUI.tick();
    $('year').textContent = fmtYear(year); if (chron) chron.sync(year);
    $('year').dataset.m = year >= 1570.5 && year < 1570.72 ? MONTHS[Math.floor((year % 1) * 12)] + ': the siege' : ''; // round 14: the weeks of the siege are named
    if (i !== eraI) {
      const first = eraI < 0;
      eraI = i; U.uG.value = 1;
      $('era-name').textContent = e.name; $('era-text').textContent = e.text;
      document.documentElement.style.setProperty('--accent', e.colour);
      tickBtns.forEach((b, k) => b.classList.toggle('on', k === i));
      const now = performance.now();
      if (!first && !RM && introDone && !quiet && now - lastFlash > 1200) { lastFlash = now; eraFlash(i); } // round 22: only the name of the new era; no white screen and no mist over the city
    }
    { const f = (pos - EP[i]) / (EP[i + 1] - EP[i]); tickBtns.forEach((b, k) => b.style.setProperty('--fill', k < i ? 1 : k === i ? Math.min(1, Math.max(0, f)) : 0)); }
    let n = 0; while (n < events.length && evWhen(events[n]) <= year + 1e-3) n++;
    const key = n + ':' + eraI;
    if (key !== evKey) {
      evKey = key; let html = '';
      for (let j = n - 1; j >= Math.max(0, n - 5); j--) html += '<li><b>' + esc(fmtYear(events[j].year)) + '</b> ' + esc(events[j].text) + '</li>';
      $('events').innerHTML = html || '<li class="none">No events recorded yet.</li>';
    }
    if (selected && (year < selected.f || year >= selected.t) && !quiet) select(null);
    { const v = voiceFor(VOICES, year), vk = v ? v.year + v.author : ''; if (vk !== voiceKey) { voiceKey = vk; const el = $('voice'); if (el) { el.innerHTML = voiceHtml(v); el.hidden = !v; } } }
  }
  $('slider').addEventListener('input', function () { const wasEvent = !!(evUI && evUI.selected()); if (playing || introStart || wasEvent || story.active) { handOver(); if (wasEvent) overview(); } setPos(this.value / SLIDER_MAX); });
  let cine = null; // film edition: the words inside the picture while Play runs (film/cinema.js)
  let playing = false, chron = null; // round 14: Play goes from event to event (city/chronicle.js)
  let PLAY_MIN = 0, PLAY_WHAT = 'Play all'; function stop() { Tm.cap = null; if (evUI && evUI.waiting()) evUI.clear(); playing = false; if (cine) cine.playing(false); if (chron) chron.pause(); $('play').classList.remove('on'); $('play').innerHTML = '<span class="ic">&#9654;</span> ' + PLAY_WHAT + (PLAY_MIN ? ' <small>' + PLAY_MIN + ' min</small>' : ''); }
  $('play').onclick = () => {
    if (playing) { stop(); return; }
    handOver(true); select(null); if (pos >= 0.999) setPos(0);
    playing = true; if (cine && chron) { cine.playing(true); if (Q.get('full') !== '0' && !document.fullscreenElement && document.documentElement.requestFullscreen) { try { const fp = document.documentElement.requestFullscreen(); if (fp && fp.catch) fp.catch(() => {}); } catch (e) { /* not allowed here */ } } } if (chron) chron.play(); $('play').classList.add('on'); $('play').innerHTML = '<span class="ic">&#10074;&#10074;</span> Pause';
  };
  const y0 = parseFloat(Q.get('year'));
  setPos(isNaN(y0) ? 1 : yearToPos(y0), true); // round 24: the page opens on the city the visitor knows; Play begins at the beginning

  // ---- walk mode (pointer lock, WASD)
  let walking = false, yaw = 0, pitch = 0, saved = null; const keys = {};
  function startWalk() {
    if (walking) return;
    saved = { p: camera.position.clone(), t: controls.target.clone() };
    const dirv = new THREE.Vector3(); camera.getWorldDirection(dirv);
    const sp = controls.target.clone(); sp.y = 1.7;
    camera.position.copy(sp); yaw = Math.atan2(-dirv.x, -dirv.z); pitch = 0;
    camera.near = 0.3; camera.updateProjectionMatrix();
    controls.enabled = false; walking = true; $('crosshair').hidden = false; $('hud').style.opacity = 0.35;
    renderer.domElement.requestPointerLock();
  }
  function endWalk() {
    if (!walking) return; walking = false; $('crosshair').hidden = true; $('hud').style.opacity = 1;
    camera.near = 3; camera.updateProjectionMatrix(); camera.rotation.set(0, 0, 0);
    camera.position.copy(saved.p); controls.target.copy(saved.t); controls.enabled = true; controls.update();
  }
  $('walk').onclick = () => { if (walking) { document.exitPointerLock(); endWalk(); } else startWalk(); };
  document.addEventListener('pointerlockchange', () => { if (walking && document.pointerLockElement !== renderer.domElement) endWalk(); });
  document.addEventListener('mousemove', (e) => { if (!walking || document.pointerLockElement !== renderer.domElement) return; yaw -= e.movementX * 0.0022; pitch = Math.max(-1.5, Math.min(1.5, pitch - e.movementY * 0.0022)); });
  addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'Escape' && walking) endWalk(); });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  function walkStep(dt) {
    camera.rotation.order = 'YXZ'; camera.rotation.set(pitch, yaw, 0);
    const sp = (keys.ShiftLeft ? 9 : 3.6) * dt;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    let mx = 0, mz = 0;
    if (keys.KeyW || keys.ArrowUp) { mx += fx; mz += fz; } if (keys.KeyS || keys.ArrowDown) { mx -= fx; mz -= fz; }
    if (keys.KeyD || keys.ArrowRight) { mx += rx; mz += rz; } if (keys.KeyA || keys.ArrowLeft) { mx -= rx; mz -= rz; }
    camera.position.x += mx * sp; camera.position.z += mz * sp; camera.position.y = 1.7;
  }

  // ---- input
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || walking || story.active) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = null;
    if (moved < 5) { const l = pick(e); if (l) select(l); }
  });
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); if (typeof composer !== 'undefined') { composer.setSize(innerWidth, innerHeight); if (window.__perf) window.__perf.resize(); } camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

  // ---- look: Simulation (default) or Daylight
  const BLOOM = Q.get('bloom') !== '0' && !LOWQ;
  const AO = Q.get('ao') !== '0' && !LOWQ, rtMain = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: LOWQ ? 0 : 4 });
  if (AO) { rtMain.depthTexture = new THREE.DepthTexture(innerWidth, innerHeight); rtMain.depthTexture.type = THREE.UnsignedIntType; }
  const focusD = () => camera.position.distanceTo(controls.target), mkAO = (n) => new AOPass(THREE, camera, { samples: n, focus: focusD });
  const composer = new EffectComposer(renderer, rtMain);
  composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera)); if (AO) composer.addPass(mkAO(12));
  // bloom threshold sits above sunlit stone (about 1.0), so only the void's glow and the scan light bloom
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.16, 0.5, 2.2);
  composer.addPass(bloom); composer.addPass(new OutputPass());
  // slight warm grade after ACES tone mapping (display space): warm highlights, a touch of contrast, cooler shadows, faint vignette
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uCine: { value: 0 }, uGT: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float uCine, uGT; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 x = c.rgb; float l = dot(x, vec3(0.299, 0.587, 0.114));' +
      ' x = pow(max(x, 0.0), vec3(1.14)); l = dot(x, vec3(0.299, 0.587, 0.114)); x = mix(vec3(l), x, 1.30 - 0.12 * uCine); /* film edition: calmer colours while the film plays (the strong colours made earth and plaster look like paint) */ x *= mix(vec3(0.975, 0.995, 1.025), vec3(1.045, 1.0, 0.945), smoothstep(0.15, 0.8, l)); x = mix(x, x * x * (3.0 - 2.0 * x), 0.50);' +
      ' vec2 q = vUv - 0.5; x *= 1.0 - (0.22 + 0.62 * uCine) * dot(q, q);' +
      ' if (uCine > 0.0) { float g9 = fract(sin(dot(floor(gl_FragCoord.xy * 0.75) + uGT * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; float l9 = dot(x, vec3(0.299, 0.587, 0.114)); x += g9 * 0.05 * uCine * (1.0 - 0.6 * l9); } /* film edition: darker corners and a fine grain while the film plays */' +
      ' gl_FragColor = vec4(clamp(x, 0.0, 1.0), c.a); }' });
  composer.addPass(grade);
  document.body.classList.add('sim'); document.body.classList.remove('day');
  hemi.color.set('#b8cce4'); hemi.groundColor.set('#c9a577'); hemi.intensity = 0.6; // warm bounce from the sunlit ground lifts the shaded faces
  sun.color.set('#ffe3c0'); sun.intensity = SUNI;
  { // film edition: the light of a clear day. The sun is several times stronger than the fill from the sky and the ground, so that shade is shade and a shadow has an edge
    const n = (k, d) => (Q.get(k) != null && !isNaN(parseFloat(Q.get(k))) ? parseFloat(Q.get(k)) : d); sun.intensity = n('sun', 6.8); hemi.intensity = n('hemi', 0.28); U.uAmb.value = n('amb', 0.62); renderer.toneMappingExposure = n('exp', 0.97); window.__light = { sun, hemi, U, renderer }; }
  yearDirty = true; setStatus('Ready');

  // ---- intro: radial materialise from the centre while the camera glides down from high above
  let introStart = 0; const INTRO_MS = 6500;
  function startIntro() {
    const endP = camera.position.clone(), endT = controls.target.clone();
    camera.position.set(endP.x * 0.3 - 200, 1500, endP.z + 700); controls.target.set(0, 0, 150); controls.update();
    flyTo(endP, endT, INTRO_MS); introStart = performance.now();
  }

  // ---- floating labels for the ten most important landmarks standing at the current year (DOM overlay, projected each frame)
  const LM_PRI = ['st-sophia', 'bedesten', 'famagusta-gate', 'kyrenia-gate', 'paphos-gate', 'haydar-pasha', 'st-john', 'buyuk-han', 'armenian-church', 'omeriye', 'chrysaliniotissa', 'lusignan-palace', 'law-courts', 'cyprus-museum', 'ledra-palace', 'faneromeni', 'kornesios', 'bandabuliya', 'shacolas', 'mevlevi-tekke'];
  const lmLayer = document.createElement('div'); lmLayer.id = 'lm-labels'; document.body.appendChild(lmLayer);
  const tagYear = (l) => { const y = l.info && l.info.from != null ? l.info.from : l.f; return y > 300 ? ' \u00b7 ' + (l.info && l.info.from_disputed ? 'about ' : '') + Math.round(y) : ''; }; // round 31: every name says when the building was made
  const lmLab = new Map(); const lv = new THREE.Vector3();
  for (const id of Object.keys(lmInfo)) if (!LM_PRI.includes(id) && present.get(id)) LM_PRI.push(id); for (const m of minor) if (m.info.name && /^[\x20-\x7e\u00a0-\u024f]+$/.test(m.info.name) && !present.get(m.id)) { present.set(m.id, m); LM_PRI.push(m.id); } // round 25
  for (const id of LM_PRI) {
    const l = present.get(id); if (!l) continue;
    const el = document.createElement('div'); el.className = 'lmlabel'; el.textContent = String(l.info.name).split(/ \/ | \(/)[0] + tagYear(l); el.style.opacity = 0; el.title = 'Click for its story'; el.onclick = () => flyToLandmark(l); lmLayer.appendChild(el); lmLab.set(id, { l, el }); // round 25: a name can be clicked
  }
  const ubEl = document.createElement('div'); ubEl.className = 'lmlabel'; ubEl.textContent = 'UN buffer zone'; ubEl.style.opacity = 0; lmLayer.appendChild(ubEl);
  // round 10a: labels for reconstructions and the river, shown at a distance (more than about 300 m from the camera), fading in and out with their years
  const lab10 = [], addLab10 = (text, x, y, z, f, t, cls, near) => { const el = document.createElement('div'); el.className = 'lmlabel ' + cls; el.textContent = text; el.style.opacity = 0; lmLayer.appendChild(el); lab10.push({ el, x, y, z, f, t, near }); };
  if (LEDRA_AT) { addLab10('People live here since the Copper Age', LEDRA_AT.x, 12, -LEDRA_AT.y, -3000, -1050, 'recon', true); addLab10('Ledra', LEDRA_AT.x, 12, -LEDRA_AT.y, -1050, 400, 'recon', true); }
  if (med10) { addLab10(MED_LABELS.wall, med10.labelPts.wall.x, med10.labelPts.wall.h + 4, -med10.labelPts.wall.n, MED.from, MED.to, 'recon'); addLab10(MED_LABELS.citadel, med10.labelPts.citadel.x, med10.labelPts.citadel.h + 4, -med10.labelPts.citadel.n, MED.from, MED.to, 'recon'); }
  { const mid = (st, townWant) => { let best = null; for (const R of world.riverIdx[st]) { if (!R.big) continue; for (let i = 0; i < R.pts.length; i += 4) { const tw = R.town(R.s[i]); if ((townWant ? tw > 0.9 : tw < 0.1) && Math.hypot(R.pts[i][0], R.pts[i][1]) < 1250) { const sc = townWant ? -Math.abs(R.pts[i][0] + 150) : -Math.abs(R.pts[i][1] + 400) - Math.abs(R.pts[i][0] + 1000) * 0.2; if (!best || sc > best.sc) best = { sc, p: R.pts[i] }; } } } return best && best.p; };
    const po = mid(0, true), pn = mid(1, false);
    if (po) addLab10('Pedieos, old course', po[0], 12, -po[1], -3000, 1567, 'river'); addLab10('Old riverbed (open until the 1880s)', po[0], 12, -po[1], 1567, 1881, 'river');
    if (pn) { addLab10('Pedieos, led outside the walls', pn[0], 14, -pn[1], 1567, 1700, 'river'); addLab10('Pedieos', pn[0], 14, -pn[1], 1700, 9999, 'river'); } }
  // a label is hidden when a standing building lies between the camera and the landmark (coarse circle grid, sampled along the sight line)
  const occGrid = new Map(), OC = 20; occl.forEach((q, i) => { for (let gx = Math.floor((q[0] - q[2]) / OC); gx <= Math.floor((q[0] + q[2]) / OC); gx++) for (let gz = Math.floor((q[1] - q[2]) / OC); gz <= Math.floor((q[1] + q[2]) / OC); gz++) { const kk = gx * 4096 + gz; (occGrid.get(kk) || occGrid.set(kk, []).get(kk)).push(i); } });
  function sightBlocked(cx, cy, cz, tx, ty, tz) {
    const dx = tx - cx, dy = ty - cy, dz = tz - cz, len = Math.hypot(dx, dy, dz), n = Math.min(120, Math.ceil(len / 8));
    for (let s = 1; s < n; s++) { const u = s / n, px = cx + dx * u, py = cy + dy * u, pz = cz + dz * u; if (u * len < 4 || (1 - u) * len < 10) continue;
      const l = occGrid.get(Math.floor(px / OC) * 4096 + Math.floor(pz / OC)); if (!l) continue;
      for (const i of l) { const q = occl[i]; if (year < q[4] || year >= q[5] || py >= q[3]) continue; if ((px - q[0]) ** 2 + (pz - q[1]) ** 2 < q[2] * q[2]) return true; } }
    return false;
  }
  // round 12: a 3D label that lies under a HUD panel or the caption card is hidden (the panels are translucent)
  let hudRects = [], hudT = 0;
  function hideUnderHud(now) {
    if (now - hudT > 500) { hudT = now; hudRects = ['hud', 'side', 'timeline', 'evcard'].map((id) => document.getElementById(id)).filter((e) => e && !e.hidden).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4 && r.height > 4); }
    for (const el of document.querySelectorAll('.lmlabel, .ev-label')) {
      if (el.style.opacity === '0' || el.style.opacity === '0.00') continue;
      const r = el.getBoundingClientRect(); let hide = false;
      for (const q of hudRects) if (r.right > q.left && r.left < q.right && r.bottom > q.top && r.top < q.bottom) { hide = true; break; }
      el.style.visibility = hide ? 'hidden' : '';
    }
  }
  let nameY = NaN;
  function updateLabels() {
    if (!(Math.abs(year - nameY) < 0.05)) { nameY = year; for (const [id, q] of lmLab) { const t = nameAt(id, year, q.l.info.name) + tagYear(q.l); if (q.el.textContent !== t) q.el.textContent = t; } } // the name of the time
    for (const L of lab10) { // round 10a
      let op = 0;
      if (!walking && year >= L.f && year < L.t) { lv.set(L.x, L.y, L.z); const d = camera.position.distanceTo(lv); lv.project(camera); if (lv.z < 1 && Math.abs(lv.x) < 1.05 && Math.abs(lv.y) < 1.05) { op = L.near ? Math.min(1, Math.max(0, (2800 - d) / 600)) : Math.min(1, Math.max(0, (d - 280) / 120)) * Math.min(1, Math.max(0, (3200 - d) / 800)); L.el.style.transform = 'translate(' + ((lv.x * 0.5 + 0.5) * innerWidth).toFixed(1) + 'px,' + ((-lv.y * 0.5 + 0.5) * innerHeight).toFixed(1) + 'px) translate(-50%,-100%)'; } }
      L.el.style.opacity = op.toFixed(2);
    }
    { let op = 0; // the buffer-zone label: one plain label on the longest barrier line, from its year on
      if (gl.n && !walking && year >= gl.f) { lv.set(gl.x, 8, -gl.y); const d = camera.position.distanceTo(lv); lv.project(camera); if (lv.z < 1 && Math.abs(lv.x) < 1.05 && Math.abs(lv.y) < 1.05) { op = Math.min(1, Math.max(0, (2600 - d) / 1200)); ubEl.style.transform = 'translate(' + ((lv.x * 0.5 + 0.5) * innerWidth).toFixed(1) + 'px,' + ((-lv.y * 0.5 + 0.5) * innerHeight).toFixed(1) + 'px) translate(-50%,-100%)'; } }
      ubEl.style.opacity = op.toFixed(2); }
    let shown = 0; const placed = []; // LM_PRI is in priority order: a label that would overlap one already placed is hidden
    for (const id of LM_PRI) {
      const o = lmLab.get(id); if (!o) continue;
      const l = o.l; let op = 0;
      if (!walking && shown < 16 && year >= l.f && year < l.t) {
        lv.set(l.x, l.h * 1.25 + 9, l.z); const d = camera.position.distanceTo(lv); lv.project(camera);
        if (lv.z < 1 && Math.abs(lv.x) < 1.05 && Math.abs(lv.y) < 1.05) {
          op = Math.min(1, Math.max(0, (2300 - d) / 1300));
          if (camera.position.y < 45 && d > 600) op = 0; // at street level only the landmarks within about 600 m are labelled
          if (op > 0 && camera.position.y < 160 && sightBlocked(camera.position.x, camera.position.y, camera.position.z, l.x, l.h * 1.25 + 9, l.z)) op = 0; // never label what a nearby building hides
          o.sx = (lv.x * 0.5 + 0.5) * innerWidth; o.sy = (-lv.y * 0.5 + 0.5) * innerHeight;
          if (op > 0.02) {
            const w = o.el.textContent.length * 6.6 + 18, r = { x0: o.sx - w / 2 - 4, x1: o.sx + w / 2 + 4, y0: o.sy - 26, y1: o.sy + 4 };
            if (placed.some((q) => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0)) op = 0; // overlaps a higher-priority label
            else { shown++; placed.push(r); o.el.style.transform = 'translate(' + o.sx.toFixed(1) + 'px,' + o.sy.toFixed(1) + 'px) translate(-50%,-100%)'; }
          }
        }
      }
      o.el.style.opacity = op.toFixed(2); o.el.style.pointerEvents = op > 0.3 ? 'auto' : 'none';
    }
  }

  // ---- round 9: story mode (city/story.js): a guided flight with captions from history.json and voices.json
  let formActive = false;
  function setForm(k) { // the city assembles out of the void, like the intro; k = 0..1
    formActive = k < 1; const cl = (v) => Math.min(1, Math.max(0, v));
    if (k >= 1) { if (U.uRad.value !== RAD) { U.uRad.value = RAD; hz.setRadius(RAD); hz.setCover(0); } return; }
    const r = cl((k - 0.04) / 0.8); U.uRad.value = r >= 1 ? RAD : -400 + (1 - Math.pow(1 - r, 2.2)) * (RAD + 400); hz.setRadius(U.uRad.value); hz.setCover(1 - Math.pow(cl((k - 0.03) / 0.55), 0.8));
  }
  const mkAnc = (x, z, ox, oz) => ({ x, z, ox, oz }), anchors = { centre: mkAnc(0, 0, 0, 1) };
  anchors.sophia = present.get('st-sophia') ? mkAnc(present.get('st-sophia').x, present.get('st-sophia').z, 0, 1) : anchors.centre;
  anchors.eleftheria = present.get('eleftheria-square') ? mkAnc(present.get('eleftheria-square').x, present.get('eleftheria-square').z, 0, 1) : anchors.centre;
  anchors.buffer = gl.n ? mkAnc(gl.x, -gl.y, 0, 1) : anchors.centre;
  { let best = null, bd = 0; for (const w of solid) for (const p of w.pts) { const d = Math.hypot(p[0] - wcx, p[1] - wcy); if (d > bd) { bd = d; best = p; } } // the bastion tip farthest from the centre
    if (best) { const dx = best[0] - wcx, dz = -(best[1] - wcy), l = Math.hypot(dx, dz) || 1; anchors.bastion = mkAnc(best[0], -best[1], dx / l, dz / l); } else anchors.bastion = anchors.centre; }
  { const lon0 = city.centre[0], lat0 = city.centre[1], KX = 111320.0 * Math.cos(lat0 * Math.PI / 180), KY = 110574.0; anchors.ledra = mkAnc((33.3613 - lon0) * KX, -(35.1744 - lat0) * KY, 0, 1); } // Ledra Street crossing (approximate)
  { let best = null, bd = 1e9; for (const rd of city.roads) { if (rd.c !== 'major' || rd.f > 1960 || rd.p.length < 8) continue; for (let i = 2; i + 3 < rd.p.length; i += 2) { const d = Math.hypot(rd.p[i], rd.p[i + 1] + 40); if (d < bd) { bd = d; best = [rd.p, i]; } } }
    if (best) { const p = best[0], i = best[1], dx = p[i + 2] - p[i - 2], dz = -(p[i + 3] - p[i - 1]), l = Math.hypot(dx, dz) || 1; anchors.mainroad = mkAnc(p[i], -p[i + 1], dx / l, dz / l); } else anchors.mainroad = anchors.centre; }
  const story = createStory({ THREE, camera, controls, hist, ev3: EV3 && EV3.events, voices: VOICES, srcs: SRC, anchors, groundAt: (x, z, yr) => scat.heightAt(x, -z, yr), setYear: (y) => setPos(yearToPos(y), true), setForm, reduced: RM, get director() { return director; }, liftPath,
    wash: () => { washStart = performance.now(); }, onStart: () => { endIntro(); stop(); select(null); if (evUI) evUI.clear(); flight = null; controls.enabled = false; $('story-btn').textContent = 'Leave story'; }, onEnd: () => { controls.enabled = true; director && director.fx(null); $('story-btn').innerHTML = 'Story <small>5 min</small>'; keepInCity(true); if (!quietEnd) flyTo(HOME.p, HOME.t, 2600); }, sceneFx: (id, sec) => { if (director) director.fx(id, sec); } });
  $('story-btn').onclick = () => { if (story.active) story.stop(); else { if (walking) { document.exitPointerLock(); endWalk(); } story.start(0, 0); } };

  // ---- round 12: period pictures (city/photos.js, docs/PHOTOS.md): cards near their year, viewer, Compare. Off by default; the Pictures button turns them on.
  try {
    const [PH, PV, LMAN] = await Promise.all([loadJson('data/photos.json?v=2612260142'), loadJson('data/photo-views.json?v=2612260142'), fetch('assets/life/manifest.json').then((r) => r.json()).catch(() => ({}))]);
    for (const p of PH || []) { const c9 = plain(p.caption); if (c9) p.caption = c9 + '.'; } // film edition: the captions without our remarks on where a picture was put on the map
    photos = createPhotos({ THREE, photos: PH, views: PV, camera, controls, uYear: U.uYear, container: document.body, groundHeight: (x, z, yr) => scat.heightAt(x, -z, yr), enabled: false,
      flyTo: (p, t, ms) => flyTo(p, t, ms), setYear: (y) => { stop(); flight = null; setPos(yearToPos(y), true); }, onOpen: () => { if (story.active) story.stop(); },
      occluded: (cx, cy, cz, tx, ty, tz) => sightBlocked(cx, cy, cz, tx, ty, tz), onNotice: (m) => { try { showError(m); } catch (e) { /* notice only */ } } });
    { // round 22: the drawer lists every picture, nearest year first; the small cards in the city come and go with it
      const box = $('pic-list'); let at = NaN; const fill = () => { if (Math.abs(at - year) < 0.5 && box.childElementCount) return; at = year; const L = PH.slice().sort((a, b) => yearGap(a, year) - yearGap(b, year) || a.year_from - b.year_from); box.textContent = '';
        for (const p of L) { const b = document.createElement('button'); b.type = 'button'; const i = document.createElement('img'); i.loading = 'lazy'; i.alt = ''; i.src = p.thumb || p.file; const t = document.createElement('b'); t.textContent = dateText(p); const n = document.createElement('span'); n.textContent = p.title; b.append(i, t, n); b.title = p.title; b.onclick = () => photos.open(p.id); box.appendChild(b); } };
      onDrawer((m) => { if (m === 'pics') fill(); }); { const pb = $('pic-btn'); pb.onclick = () => { const v = pb.getAttribute('aria-pressed') !== 'true'; pb.setAttribute('aria-pressed', String(v)); photos.setEnabled(v); archSay(v ? 'Old pictures shown at their places, near their year' : 'Old pictures hidden', 4000); }; } /* round 28: a switch, not a list */ setInterval(() => { if (drawerMode() === 'pics' && !playing) fill(); }, 1500); }
    createCredits({ button: $('credits-btn'), textsEl: $('credit-full'), manifest, lifeManifest: LMAN, photos: PH });
  } catch (e) { console.error('pictures', e); const pb = $('pic-btn'); if (pb) pb.hidden = true; }
  const SIEGE_PICS = ['map-camocio-1570', 'map-atlas-1571-a', 'map-atlas-1571-b', 'map-camocio-1574', 'view-siege-1574'];
  const evPictures = (e) => { // the siege events: the plans and views of 1570-74, drawn from the Venetian side and not eyewitness pictures of these days
    if (!photos || e.kind !== 'siege' || e.year_from !== 1570) return null;
    const st = photos.stripFor(SIEGE_PICS.map((id) => photos.byId.get(id))); if (!st) return null;
    const w = document.createElement('div'); w.className = 'ev-pics'; w.innerHTML = '<small style="display:block;margin:6px 0 2px">Plans and views drawn 1570 to 1574, not eyewitness pictures of these days:</small>'; w.appendChild(st); return w;
  };
  // ---- round 11: event scenes (siege, earthquakes, flood, construction ...) and the event markers (city/events.js). Nothing runs while no event is on.
  if (EV3) {
    try {
      const oldRiverPl = city.lines.filter((l) => l.kind === 'river' && l.e === 2).map((l) => pathPts(l.p));
      evScenes = createEventScenes({ THREE, scene, data: EV3, groundHeight: (x, z, yr) => scat.heightAt(x, -z, yr), uYear: U.uYear, patchMaterial: (shader, info) => hzInst(shader, info), quality: LOWQ ? 'low' : 'high',
        oldRiver: oldRiverPl, stSophia: SOPHIA, campPos: { x: 1050, y: -1100 }, domElement: renderer.domElement });
      director = createDirector({ THREE, camera, street: streetAt, low: lowCam, covered: (x, n, yr9) => roofAt(x, -n, 2, yr9) > 1.3, skim: (x, y, z, yr9) => roofAt(x, z, 3, yr9) > y - 5,
      /* film edition: is the way from the camera to the place free of roofs right up to the place? (the older test leaves out the last nine metres: a house whose edge stands three metres before a group hid the whole group) */
      /* film edition: how much of the picture's lower part is a near roof or wall. Sight lines from the camera to ground points before and beside the place; a line that meets a house counts by how near the house is (near: it looms; beside the place: it is the setting) */
      loom: (cx, cy, cz, x, n, yr9, out9) => { const g9 = scat.heightAt(x, n, yr9) || 0; let fx = x - cx, fy = g9 + 2 - cy, fz = -n - cz; const D = Math.hypot(fx, fy, fz) || 1; fx /= D; fy /= D; fz /= D; let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl; const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy, tv = Math.tan(camera.fov * Math.PI / 360), th = tv * camera.aspect; const OB9 = window.__camProps === 0 ? [] : (window.__obst || []).filter((o) => o.ty != null && (o.x - cx) ** 2 + (o.z - cz) ** 2 < (1.3 * D + 20) ** 2); /* and the buildings a scene itself puts up (the first version knew only the houses of the map) */ let w = 0, all = 0; /* sight lines through 30 points of the picture below its middle (the real lens: the first version looked only along a narrow fan and missed a block standing beside the camera) */ for (const ny of [-0.7, -0.5, -0.3, -0.1, 0.1]) for (const nx of [-0.85, -0.5, -0.17, 0.17, 0.5, 0.85]) { all++; let dx = fx + rx * nx * th + ux * ny * tv, dy = fy + uy * ny * tv, dz = fz + rz * nx * th + uz * ny * tv; const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl; const far = Math.min(1.15 * D, dy < -0.01 ? (cy - g9) / -dy - 0.8 : 1e9); let hit = far; for (const o of OB9) { const ex = cx - o.x, ez = cz - o.z, lx = ex * o.c - ez * o.s, lz = ex * o.s + ez * o.c, ldx = dx * o.c - dz * o.s, ldz = dx * o.s + dz * o.c; let t0 = 0, t1 = hit; if (Math.abs(ldx) < 1e-6) { if (Math.abs(lx) > o.hw) continue; } else { let a9 = (-o.hw - lx) / ldx, b9 = (o.hw - lx) / ldx; if (a9 > b9) { const t = a9; a9 = b9; b9 = t; } t0 = Math.max(t0, a9); t1 = Math.min(t1, b9); if (t0 > t1) continue; } if (Math.abs(ldz) < 1e-6) { if (Math.abs(lz) > o.hd) continue; } else { let a9 = (-o.hd - lz) / ldz, b9 = (o.hd - lz) / ldz; if (a9 > b9) { const t = a9; a9 = b9; b9 = t; } t0 = Math.max(t0, a9); t1 = Math.min(t1, b9); if (t0 > t1) continue; } if (cy + dy * (dy < 0 ? t1 : t0) >= o.ty) continue; const th = dy < 0 ? Math.max(t0, (o.ty - cy) / dy) : t0; if (th < hit) hit = th; } /* a scene-built wall or roof slab: the exact place where the sight line goes under its top inside its outline */ for (let q = 2.5; q < hit; q += 2.6) { if (g9 + roofAt(cx + dx * q, cz + dz * q, 0, yr9 + 1.5) + 1.2 > cy + dy * q || (window.__ruinCam !== 0 && g9 + 2.8 > cy + dy * q && ruinAt(cx + dx * q, -(cz + dz * q), yr9))) { hit = q; break; } } /* + 1.2 m: a pitched roof stands higher than its walls; + 1.5 years: a building that rises in this memory counts */ if (hit < far) { const k = hit / D; w += k < 0.55 ? 1 : k < 0.85 ? 0.5 : 0.12; if (out9) out9.push([nx, ny, +k.toFixed(2)]); } } return w / all; },
      clear: (cx, cy, cz, x, n, yr9) => { const g9 = scat.heightAt(x, n, yr9) || 0, ty = g9 + 1.2, tz = -n, l = Math.hypot(x - cx, tz - cz), m = Math.max(2, Math.ceil(l / 1.5)); if (roofAt(cx, cz, 2.5, yr9) > cy - 4) return false; /* nor skimming a roof (a camera 3 m above a terrace showed its parapet and tank, not the street) */ if (cy - g9 < 17 && treeNear(cx, -cz, yr9, 6.5)) return false; /* nor with the crown of a tree round the lens */ for (let i = 1; i < m; i++) { const u = i / m; if ((1 - u) * l < 1.2) break; if (roofAt(cx + (x - cx) * u, cz + (tz - cz) * u, 0.3, yr9) > cy + (ty - cy) * u) return false; } return true; }, cut: (ms) => (window.__perf && window.__perf.dissolve ? window.__perf.dissolve(ms) : false), flyTo: (p, t, ms) => { if (ms < 0) { flight = null; camera.position.set(p[0], p[1], p[2]); controls.target.set(t[0], t[1], t[2]); camera.lookAt(controls.target); return; } flyTo(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Vector3(t[0], t[1], t[2]), ms); }, groundAt: (x, z, yr) => scat.heightAt(x, -z, yr), sun, hemi, overview: (id, ms, yr) => townView(id, ms, yr), sees, busy: () => { try { return !!flight || (!!Tm.dir && !Tm.over); } catch (e) { return !!flight; } }, /* round 91: the first sentence also waits until the houses of the year stand (at most 7 s) */ drift: (dt) => { if (flight || RM) { turnK = 0; seeT = 0; return; } seeT -= dt; if (seeT <= 0) { seeT = 0.35; const q = director.place, T = controls.target, p = camera.position, a = 0.1, x = p.x - T.x, z = p.z - T.z; seeOk = !q || q.dist > 160 || sees(T.x + x * Math.cos(a) - z * Math.sin(a), p.y, T.z + x * Math.sin(a) + z * Math.cos(a), q.x, q.n); } turnK = seeOk ? Math.min(1, turnK + dt / 2.2) : Math.max(0, turnK - dt / 1.2); if (!turnK) return; const T = controls.target, p = camera.position, a = dt * 0.024 * turnK * turnK, c = Math.cos(a), s = Math.sin(a), x = p.x - T.x, z = p.z - T.z; p.x = T.x + x * c - z * s; p.z = T.z + x * s + z * c; } });
    { const ds = director.start; director.start = (e, card) => { const ok = ds(e, card); Tm.cap = null; if (loc) { const q = director.place; loc.go(q ? { x: q.x, n: q.n } : null, glowOf(e)); } const P = e.place || {}, known = P.x != null && P.certainty !== 'unknown' && Math.hypot(P.x, P.y) < 1300, n = recordsOf(e), k = evUI ? evUI.list.indexOf(e) + 1 : 0;
        if (known) memScan(P.x, P.y, 560, 1700); else memScan(0, 100, 1500, 2000);
        archSay('Memory ' + k + ' of ' + (evUI ? evUI.list.length : '') + ' \u00b7 ' + n + (n === 1 ? ' record' : ' records') + ' \u00b7 ' + ({ verified: 'confirmed by independent sources', 'single-source': 'one source', disputed: 'the sources disagree', conjectural: 'a reconstruction', unverified: 'not yet verified' }[e.status] || ''));
        if (chron && chron.seen) chron.seen(e.id); return ok; }; } // round 27
      floods = addFloodScenes({ THREE, scene, director, world, scat, F: SCAT_F, blocks: occl, hdrTex, sunDir, uTime: U.uTime, oldRiver: oldRiverPl, gates: world.gates || [] });
      (window.requestIdleCallback || ((f) => setTimeout(f, 6000)))(() => setTimeout(() => { try { floods.prepare(); } catch (e) { console.error('floods', e); } }, 4000)); // solved while the visitor looks at the first picture
      if (floods.places.bridge) anchors.bridge = mkAnc(floods.places.bridge[0], -floods.places.bridge[1], -0.97, 0.24); if (floods.places.gate) anchors.paphosGate = mkAnc(floods.places.gate[0], -floods.places.gate[1], -0.95, 0.3);
      { const gr = (x, z, yr) => scat.heightAt(x, -z, yr == null ? year : yr), puffs = createPuffs(THREE, scene); fx16 = { puffs, sites: createSites({ THREE, scene, U, groundAt: gr, puffs, occupied: (b) => { const c = Math.cos(b.rot || 0), sn = Math.sin(b.rot || 0), pts = [[0, 0], [-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]].map(([u, v]) => [b.x + (u * b.w) * c + (v * b.d) * sn, b.n - (u * b.w) * sn + (v * b.d) * c]); return stood.some((q) => q.f <= year && year < q.t && Math.abs(q.r[0][0] - b.x) < 160 && Math.abs(q.r[0][1] - b.n) < 160 && pts.some((p) => inRing(p, q.r))); } }), guns: createGuns({ THREE, scene, groundAt: gr, puffs }) };
        const battle = createBattle({ THREE, scene, groundAt: (x, n) => scat.heightAt(x, n, year) });
    cutter = window.__cutter = createCutter({ THREE, scene, dirty: () => { yearDirty = true; } }); window.__roofAt = roofAt; window.__yearState = () => { try { return [+U.uYear.value.toFixed(3), +U.uGs.value.toFixed(3), Tm.dir || 0]; } catch (e) { return [+U.uYear.value.toFixed(3), +U.uGs.value.toFixed(3), -9]; } }; /* for the tests */ const acts = window.__acts = createActs({ bed: (x, n, Y) => (window.__oldG || []).some((q) => Y >= q[5] && Y < q[4] && x > q[0] - 0.6 && x < q[2] + 0.6 && n > q[1] - 0.6 && n < q[3] + 0.6) || (Y >= 1567 && [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].some(([a9, b9]) => { const q = plotAt(x + a9, n + b9); return !!q && Y < (typeof q[4] === 'number' ? q[4] : 9999); })) || ((window.__ruinG && window.__ruinG.get(Math.floor(x / 40) * 8192 + Math.floor(n / 40))) || []).some((o) => Y >= o[4] && Y < o[5] && x > o[0] && x < o[1] && n > o[2] && n < o[3]), /* and the ruins of houses */ /* film edition: also the walled garden plots after 1567 (the weaving yard of 1683 stood across a garden wall) */ cutter, stood, roofAt, sight: lineBlocked, sophia: () => SOPHIA, battle, treeNear, THREE, scene, sites: fx16.sites, gardenAt: (() => { let best = null; const G = plotList.filter((p) => Math.hypot((p[0] + p[2]) / 2, (p[1] + p[3]) / 2) < 620); for (let i = 0; i < G.length; i += 3) { const x = (G[i][0] + G[i][2]) / 2, n = (G[i][1] + G[i][3]) / 2; let s = 0; for (const q of G) if (Math.hypot((q[0] + q[2]) / 2 - x, (q[1] + q[3]) / 2 - n) < 30) s += (q[2] - q[0]) * (q[3] - q[1]); if (!best || s > best.s) best = { s, p: [x, n] }; } return best && best.p; })(), wet: window.__wet = (x, n, Y) => { window.__wetWhy = ''; if (x * x + n * n > 3010000 || (Y >= SQ_F && world.square.y(x, n) != null)) return false; const st = Y >= 1567 ? 1 : 0, o = world.sample(x, n, st, null, Y); window.__wetWhy = o.wet > 0.15 ? 'river' : o.ditch > 0.2 ? 'medditch' : o.carve > 0.3 ? 'bed' : o.h < -0.8 ? 'low' : 'oldbed'; return o.carve > 0.3 || o.h < -0.8 || o.wet > 0.15 || o.ditch > 0.2 /* film edition: also the river's water itself and the ditch of the medieval wall, wet in stretches (the garden of 1458 stood in it) */ || (st === 1 && Y < 1881 && world.inOldBed(x, n, -1)); }, getLife: () => life, gates: world.gates || [], medGates: (world.medGates || []).map((g) => ({ x: g.x, n: g.n, nx: g.nx, ny: g.ny })), landmarks: (window.__lmAll = landmarks.concat(minor)), greenline: city.greenline || [], puffs, guns: fx16.guns, groundAt: gr, surfaces: () => PBRS, trees: () => trees_ });
        addSiegeScenes({ battle, director, data: EV3, guns: fx16.guns, campPos: { x: 1050, y: -1100 }, getLife: () => life, acts, groundAt: (x, z, yr) => scat.heightAt(x, -z, yr) });
        addBuildingScenes({ lens: () => ({ fov: camera.fov, aspect: camera.aspect }), settle: (y) => { Tm.p = yearToPos(y); Tm.dir = 0; U.uYear.value = y; U.uGs.value = 0.004; U.uYa.value = 1e6; yearDirty = true; }, bestView, heart: (id, yr) => { const L = landmarks.filter((l) => l.box && l.e === 0 && l.f < yr - 1 && l.t > yr + 1 && Math.hypot(l.box.x, l.box.n) < 760 && !/column|monument|square|aqueduct|tower|360/.test(l.id) && Math.max(l.box.w, l.box.d) < 90); if (!L.length) return null; let h = 5; for (const c of id) h = (h * 33 + c.charCodeAt(0)) % 9973; return L[h % L.length]; }, acts, getLife: () => life, over: (o) => { if (o || Tm.over) { if (!o && Tm.over) { Tm.p = NaN; } Tm.over = o; } }, director, events: EV3.events, landmarks: landmarks.concat(minor), sites: fx16.sites, sightBlocked: (a, b, c, d, e, f, yr) => lineBlocked(a, b, c, d, e, f, yr), groundAt: gr, reduced: RM, shake: (s) => { shakeT = performance.now(); shakeA = s; } }); }
      const evNear = (e) => { if (!photos) return []; const P = e.place || {}, yr = e.show_year, has = P.x != null && P.certainty !== 'unknown'; return [...photos.byId.values()].filter((p) => !p.modern || yr > 1995).map((p) => ({ p, g: yearGap(p, yr), d: has && p.x != null ? Math.hypot(p.x - P.x, p.y - P.y) : 1e9 })).filter((q) => (has ? q.g <= 40 && q.d < 130 : q.g <= 12)).sort((a, b) => a.g - b.g || a.d - b.d).slice(0, 3); }; // film edition: the same choice, also for the picture shown inside the film
      const evFrag = (e) => { // round 25: pictures of the same place (or, where no place is known, of the town) made within forty years of the event; each one carries its own date
      if (!photos) return null; const P = e.place || {}, yr = e.show_year, has = P.x != null && P.certainty !== 'unknown';
      const L = [...photos.byId.values()].filter((p) => !p.modern || yr > 1995).map((p) => ({ p, g: yearGap(p, yr), d: has && p.x != null ? Math.hypot(p.x - P.x, p.y - P.y) : 1e9 })).filter((q) => (has ? q.g <= 40 && q.d < 130 : q.g <= 12)).sort((a, b) => a.g - b.g || a.d - b.d).slice(0, 3); if (!L.length) return null;
      const box = document.createElement('div'); box.className = 'ev-frag'; for (const { p } of L) { const b = document.createElement('button'); b.type = 'button'; b.title = p.title + ' (' + dateText(p) + '). Click to see it large, with its source.'; const i = document.createElement('img'); i.alt = p.title; i.loading = 'lazy'; i.src = p.thumb || p.file; const s = document.createElement('small'); s.textContent = dateText(p); b.append(i, s); b.onclick = () => photos.open(p.id); box.appendChild(b); } return box; };
    evUI = createEvents({ where: WHERE, director, extra: evPictures, frag: evFrag, records: recordsOf, events: EV3.events, yearToPos, getYear: () => year, groundHeight: (x, z, yr) => scat.heightAt(x, -z, yr), windows: evScenes.windows,
        setYear: (y) => { if (!chron || !chron.arriving) { handOver(true); flight = null; } setPos(yearToPos(y), true); },
        flyTo: (p, t, ms) => (chron && chron.playing && chron.free) || flyTo(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Vector3(t[0], t[1], t[2]), ms),
        onSelect: (e) => { const ids = (e.fact_ids || []).filter((i) => SRC && SRC[i]); return (ids.length ? sourcesHtml(ids, SRC).replace('<details class="srcs">', '<details class="srcs" open>') : '<div class="nosrc">No source listed for this event yet.</div>') + notesHtml(e); /* film edition: what is assumed in the pictures is said here, not in the picture */ } });
      chron = createChronicle({ holdFor: (e) => director.holdFor(e), holding: () => director.holding, left: () => director.left,rate: () => 1, prepare: (e, ms) => { if (RM) return ms; const sc = director.scenes.get(e.id), ar = sc && sc.arrive ? sc.arrive() : null; Tm.cap = ar == null ? null : Math.max(ar, U.uYear.value); const c = T9('firstCam', () => director.firstCam(e)); // round 31: a long way takes longer, the camera never rushes
          if (c) ms = Math.min(6400, Math.max(ms, tripTime(camera.position, controls.target, { x: c[0], y: c[1], z: c[2] }, { x: c[3], y: c[4], z: c[5] }) * 1000)); flyCap = ms; try { T9('prepare', () => director.prepare(e, ms)); } finally { flyCap = 0; } if (sc && sc.pre) T9('pre', () => sc.pre()); /* round 95: after the steps are known */ if (loc && sc) loc.go(c && sc.kind !== 'overview' ? { x: c[3], n: -c[5] } : null, glowOf(e)); return ms; }, pass: (e) => evUI.pass(e), list: evUI.list, eras, yearToPos, getPos: () => pos, getYear: () => year, setPos, select: (id) => evUI.select(id), clear: () => evUI.clear(), selected: () => evUI.selected(), onEnd: () => stop() });
      if (Q.get('film') !== '0') { // film edition: while Play runs, the interface steps back and the words stand in the picture
        const full = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* not allowed here */ } };
        cine = window.__cine = createCinema({ eras, getYear: () => year, getPos: () => pos, records: recordsOf, where: WHERE, total: evUI.list.length, indexOf: (e) => evUI.list.indexOf(e), rate: () => (chron ? chron.rate : 1), links: (() => { const th = window.__threads = createThreads(evUI.list); return (e) => th.of(e); })(), pics: (e) => evNear(e).map((q) => ({ file: q.p.file, title: q.p.title, when: dateText(q.p), author: q.p.author, licence: q.p.licence, kind: q.p.kind, d: q.d, g: q.g })),
          act: (k) => { if (k === 'pause') $('play').click(); else if (k === 'prev') chron.jump(-1); else if (k === 'next') chron.jump(1); else if (k === 'speed') { chron.speedBtn.click(); cine.speed(chron.speedBtn.textContent); } else if (k === 'full') full(); else if (k === 'sources') { if (playing) stop(); const b = evUI.card.querySelector('.ev-src'), bx = evUI.card.querySelector('.ev-srcs'); if (b && bx && bx.hidden) b.click(); } } });
        cine.speed(chron.speedBtn.textContent);
        addEventListener('keydown', (e) => { if (walking || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT|BUTTON/.test((document.activeElement || {}).tagName)) return; if (e.code === 'Space') { e.preventDefault(); $('play').click(); } else if (e.code === 'Escape' && cine.on) { e.preventDefault(); stop(); } else if (e.code === 'KeyF' && cine.on) { e.preventDefault(); full(); } else if (cine.on && e.code === 'ArrowRight') { e.preventDefault(); chron.jump(1); } else if (cine.on && e.code === 'ArrowLeft') { e.preventDefault(); chron.jump(-1); } });
      }
      { const KEY = new Set(SHOTS.filter((q) => q.ev).map((q) => q.ev).concat(['ev965', 'ev1209'])), mins = (only) => { let T = 0; for (const e of evUI.list) if (!only || only.has(e.id)) T += Math.max(holdSeconds(e), director.holdFor(e) || 0) + 2.6; return Math.max(1, Math.round(T / 60)); };
        const kb = document.createElement('button'); kb.type = 'button'; kb.id = 'keymode'; kb.setAttribute('aria-pressed', 'false'); chron.row.append(kb);
        const show = () => { const on = !!chron.only, n = on ? evUI.list.filter((e) => KEY.has(e.id)).length : evUI.list.length; PLAY_MIN = mins(chron.only); PLAY_WHAT = on ? 'Play key' : 'Play all'; kb.setAttribute('aria-pressed', String(on)); kb.textContent = on ? 'Key moments' : 'Everything'; kb.title = on ? 'Play stops only at the ' + n + ' key moments (about ' + PLAY_MIN + ' minutes). Click to play everything.' : 'Play stops at every one of the ' + n + ' memories (about ' + PLAY_MIN + ' minutes). Click to play only the key moments.'; $('play').title = (on ? 'The ' + n + ' key moments' : 'Every memory in order: ' + n) + ', about ' + PLAY_MIN + ' minutes; Speed \u00d74 makes it about ' + Math.max(1, Math.round(PLAY_MIN / 4)) + '. From today it starts again at the beginning.'; if (!playing) stop(); };
        kb.onclick = () => { chron.only = chron.only ? null : KEY; show(); archSay(chron.only ? 'Play: key moments only' : 'Play: every memory', 4000); }; show(); }
      controls.addEventListener('start', () => { flight = null; endIntro(); chron.free = true; director.release(); }); // the visitor's hand always wins // the visitor took the camera: Play goes on without moving it
      $('timeline').insertBefore(chron.ticks, $('ticks')); $('timeline').insertBefore(chron.legend, $('ticks')); if (Q.get('sound') !== '0') sound = window.__sound = createSound({ base: new URL('./assets/sound/', import.meta.url).href, state: soundState }); /* round 68: real recordings (see Credits); the button and key M turn it off, ?sound=0 leaves it out */ loc = window.__loc = createLocator({ city, med: MED, oldRiver: oldRiverPl, newRiver: city.lines.filter((l) => l.kind === 'river' && l.e !== 2 && l.f <= 1567).map((l) => pathPts(l.p)), stood, sophia: () => SOPHIA && { x: SOPHIA.x, n: SOPHIA.y }, onClick: () => { flyTo(HOME.p, HOME.t, 1600); } }); $('timeline').insertBefore(chron.row, $('credit')); chron.row.prepend(evUI.nav.firstChild); chron.row.prepend(chron.lab); chron.row.append(evUI.nav.lastChild);
  { const b = document.createElement('button'); b.type = 'button'; b.id = 'today'; b.textContent = 'Today ' + eras[N - 1].to; b.title = 'The city of ' + eras[N - 1].to + ', with the streets of today'; b.onclick = () => { const busy = handOver(); select(null); setPos(1); overview(busy); }; chron.row.append(b); } chron.row.append(chron.speedBtn); /* round 24: not in the slider's row, or its handle no longer stands over its period */ chron.sync(year); evUI.card.id = 'evcard'; document.body.appendChild(evUI.card);
      { const b = document.createElement('button'); b.id = 'recentre'; b.type = 'button'; b.title = 'Back to the middle: the open event, or the whole city (key C or Home)'; b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="6"/><path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5"/></svg><span>Centre</span>'; b.onclick = recentre; document.body.appendChild(b);
        addEventListener('keydown', (e) => { if ((e.code === 'KeyC' || e.code === 'Home') && !walking && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); recentre(); } });
        renderer.domElement.addEventListener('dblclick', (e) => { if (walking || story.active) return; const r = new THREE.Raycaster(), m = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); r.setFromCamera(m, camera); const o = r.ray.origin, d = r.ray.direction; if (d.y > -0.02) return; const s = -o.y / d.y, x = o.x + d.x * s, z = o.z + d.z * s; if (Math.hypot(x, z) > REACH) return; // a double click on the ground goes there
          const T = new THREE.Vector3(x, 2, z), q = camera.position.clone().sub(controls.target).multiplyScalar(0.55); flyTo(T.clone().add(q), T, 900); }); }
      const tlh = () => document.documentElement.style.setProperty('--tlh', $('timeline').offsetHeight + 'px'); tlh(); if (typeof ResizeObserver !== 'undefined') new ResizeObserver(tlh).observe($('timeline'));
      for (const [, s] of director.scenes) if (s.done) DONE.push(s.done); window.__drawn = () => U.uYear.value; window.__U = U; Object.defineProperty(window, '__life', { get: () => life, configurable: true }); window.__sites = fx16 && fx16.sites; window.__ev = evUI; window.__dir = director; window.__floods = floods; window.__photos = photos; window.__cv = { camera, controls, setPos, yearToPos, scenes: evScenes, renderer, scene, lineBlocked, world }; /* round 94: renderer and scene for the flicker test; the view test */
    } catch (e) { console.error('events', e); showError('Events: ' + e.message); }
  }
  // ---- piece P: adaptive quality (city/perf.js) and collapsible panels (city/panels.js)
  const qp = Q.get('quality'), perf = window.__perf = createPerf({ THREE, renderer, scene, camera, composer, bloom, grade, aoPass: AO ? () => mkAO(7) : null, bloomOn: BLOOM, direct: !BLOOM, uYear: U.uYear, uWash: U.uWash, lod: chk && chk.lod, groundMeshes: chk && chk.groundMeshes, groundFast: chk && chk.groundFast,
    mode: qp === 'low' || qp === 'high' || qp === 'auto' ? qp : (() => { try { const m = localStorage.getItem('film.quality'); return m === 'high' || m === 'low' ? m : 'auto'; } catch (e) { return 'auto'; } })(),
    evActive: () => evAct, /* round 12: an open event no longer keeps the coarse moving mode on */ busy: () => playing || !!introStart || !!flight || story.active || formActive || walking || Object.values(keys).some(Boolean) });
  initPanels(perf);
  { const sw = (id, f) => { const b = $(id); if (b) b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); f(v); }; }; // round 28: switches for what is drawn over the city
    sw('t-names', (v) => { document.body.classList.toggle('no-names', !v); archSay(v ? 'Names shown' : 'Names hidden', 3000); }); sw('t-people', (v) => { if (life) life.setEnabled(v); archSay(v ? 'People, animals and vehicles shown' : 'People, animals and vehicles hidden', 3000); }); }

  { // L2: every program the first picture needs is compiled in parallel and waited for here, so the first frame does not freeze the page; the bar follows the real count
    setStatus('Preparing the light');
    const rt2 = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); renderer.setRenderTarget(rt2);
    let cp; try { cp = renderer.compileAsync(scene, camera); } finally { renderer.setRenderTarget(null); }
    const frac = () => { let n = 0, r = 0; for (const m of PATCHED) { const pr = renderer.properties.get(m).currentProgram; if (m.isMeshDepthMaterial || !pr) continue; n++; if (pr.isReady()) r++; } return n ? r / n : 1; };
    const poll = setInterval(() => prog.set('compile', frac()), 100);
    await Promise.race([Promise.all([cp, warmP]), new Promise((res) => setTimeout(res, 40000))]).catch(() => {}); // after 40 s the first draw compiles whatever is left
    clearInterval(poll); prog.set('compile', 1); rt2.dispose(); mark('compile-done');
    if (Q.get('dev') === '1') { // development check for the port: programs created after the gate were not covered by a proxy (trees/life are expected)
      const n0 = renderer.info.programs.length; setTimeout(() => { const extra = renderer.info.programs.slice(n0).map((p) => p.name + ':' + (p.cacheKey || '').length); console.warn('[L2 dev] programs not warmed before the first frame (' + extra.length + '): ' + extra.join(', ')); }, 4000);
      const unwarmed = PATCHED.filter((m) => !m.isMeshDepthMaterial && !renderer.properties.get(m).currentProgram); if (unwarmed.length) console.warn('[L2 dev] patched materials without a compiled program (no proxy matched):', unwarmed.map((m) => Object.keys(m.defines || {}).join('+')));
    }
  }
  await stage('loop-setup');
  // ---- loop
  let frames = 0, tStart = 0, lastFrame = performance.now(), reported = false; const clock0 = performance.now();
  renderer.info.autoReset = false;
  renderer.setAnimationLoop((ts) => {
    renderer.info.reset();
    const now = performance.now(), dt = Math.min((now - lastFrame) / 1000, 0.1); lastFrame = now;
    moveYear(dt); // round 18
    U.uTime.value = (now - clock0) / 1000; U.uFlick.value = RM ? 0 : 1;
    if (cine && cine.on && ring3 && ring3.visible) ring3.visible = false; /* film edition: the ring round a chosen landmark is part of the interface, not of the film */ if (passages) passages.update(year, (x, n) => scat.heightAt(x, n, year), (x, n) => roofAt(x, -n, 0.5, year)); if (cine) { cine.tick(); const g9 = grade.uniforms, w9 = cine.on ? 1 : 0; if (g9.uCine.value !== w9) g9.uCine.value += Math.sign(w9 - g9.uCine.value) * Math.min(Math.abs(w9 - g9.uCine.value), dt * 1.2); g9.uGT.value = Math.floor(now / 42) % 1024; } if (playing) { if (chron) chron.update(dt); else { const p = pos + dt / 120; if (p >= 1) { setPos(1); stop(); } else setPos(p); } }
    if (introStart) {
      const k = introQuick ? introQuick.k + (1.001 - introQuick.k) * Math.min(1, (now - introQuick.t) / 1100) : (now - introStart) / INTRO_MS, r = Math.min(1, Math.max(0, (k - 0.04) / 0.8));
      U.uRad.value = r >= 1 ? RAD : -400 + (1 - Math.pow(1 - r, 2.2)) * (RAD + 400); // reality spreads outward from the centre
      hz.setRadius(U.uRad.value); hz.setCover(1 - Math.pow(Math.min(1, Math.max(0, (k - 0.03) / 0.55)), 0.8)); // the mist rolls back as the world assembles
      if (k >= 1) { introStart = 0; introQuick = null; introDone = true; U.uRad.value = RAD; hz.setRadius(RAD); hz.setCover(0); }
    }
    if (flight) {
      const k = Math.min(1, (now - flight.s) / flight.d); blendPose(flight.p0, flight.t0, flight.p1, flight.t1, glide(k), camera.position, controls.target); if (flight.lift) camera.position.y += flight.lift(glide(k));
      { const g = scat.heightAt(camera.position.x, -camera.position.z, year) + 2.2; if (camera.position.y < g) camera.position.y = g; }
      if (k >= 1) flight = null;
    }
    story.update(dt); T9('gap', () => gapStep(dt)); T9('stones', () => stonesStep()); if (loc) { if (director && !director.active && !playing) loc.go(null); loc.update(now, year, camera.position, controls.target); }
    if (walking) walkStep(dt); else if (!story.active) { keepInCity(); controls.update(); if (camera.position.y < 3) camera.position.y = 3; }
    camera.near = camera.position.y < 40 ? 0.5 : Math.max(3, (camera.position.y - 120) * 0.25); /* round 95: high up, nothing is near the camera: the depth is spent where the town is (flat things 5-20 cm apart flickered in the views from 1-2 km) */ freeCentre(now, dt); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); // round 17: the labels are placed with this frame's camera, not the last one's
    if (U.uNew.value.y > 0) U.uNew.value.y = Math.max(0, 1 - (performance.now() - newT) / 2300);
    if (scan) { const k = (performance.now() - scan.t) / scan.ms; if (k >= 1) { U.uScan.value.w = 0; scan = null; } else U.uScan.value.set(scan.x, scan.z, scan.r * (1 - Math.pow(1 - k, 2)), Math.sin(Math.PI * Math.min(1, k * 1.12))); } // round 27
    if (now - readT > 250) { readT = now; const T = controls.target, d = camera.position.distanceTo(T); $('readout').textContent = (35.1747 - T.z / 110574).toFixed(4) + '\u00b0 N  ' + (33.364 + T.x / 91000).toFixed(4) + '\u00b0 E  \u00b7  ' + Math.round(d) + ' m'; }
    if (photos) photos.update(year, { walking }); // round 12
    { // film edition: the sun's shadow is spent on what the camera looks at. Near a place the map covers a small square round it (a few centimetres to a texel:
      // people, animals and carts cast shadows and wall shadows have clean edges); from far away it covers the whole town as before (round 41).
      const T = controls.target, d = camera.position.distanceTo(T), want = d * 2.2, R = FITSH && want < 900 ? Math.max(64, Math.pow(1.35, Math.ceil(Math.log(want) / Math.log(1.35)))) : 1100, wide = R >= 1100, far = Math.hypot(T.x, T.z) > 1150, sx = wide ? (far ? T.x : 0) : T.x, sz = wide ? (far ? T.z : 0) : T.z;
      if (R !== shR || Math.hypot(sun.target.position.x - sx, sun.target.position.z - sz) > (wide ? 350 : R * 0.18)) { shR = R; const L = wide ? 1800 : 1.5 * R + 200, S = sun.shadow, c9 = S.camera; { const sz9 = LOWQ || MOBILE || (!wide && R <= 450) ? 2048 : 4096; if (S.mapSize.x !== sz9) { S.mapSize.set(sz9, sz9); if (S.map) { S.map.dispose(); S.map = null; } } } /* a small square needs no 4096 map: four times fewer pixels to fill at each refresh */ const tx = 2 * R / S.mapSize.x; c9.left = -R; c9.right = R; c9.top = R; c9.bottom = -R; c9.near = wide ? 200 : 80; c9.far = wide ? 3800 : 3 * R + 260; c9.updateProjectionMatrix();
        S.normalBias = wide ? 0.7 : Math.max(0.05, tx * 2); S.bias = wide ? -0.0005 : -(0.03 + tx * 0.5) / (c9.far - c9.near); sun.target.position.set(sx, wide ? 0 : T.y - 2, sz); sun.position.copy(sunDir).multiplyScalar(L).add(sun.target.position); sun.target.updateMatrixWorld(); yearDirty = true; }
      if (!wide && R < 600 && now - shT > (perf.avgMs > 30 ? 230 : 130)) { shT = now; renderer.shadowMap.needsUpdate = true; } } // people move: their shadows follow, about 15 times a second
    if (yearDirty && perf.shadowDue(now)) { renderer.shadowMap.needsUpdate = true; yearDirty = false; }
    if (perf.labelsDue(now)) { T9('labels', () => { updateLabels(); hideUnderHud(now); }); } // round 12
    { const k = (now - washStart) / 1700; U.uWash.value = k >= 0 && k < 1 ? 0.14 * Math.pow(Math.sin(Math.PI * k), 1.4) : 0; // era change: the void washes over the city, then recedes
      if (!introStart && introDone && !formActive) hz.setCover(U.uWash.value); }
    if (evScenes) evAct = T9('scenes', () => evScenes.update(year, now / 1000, camera)) || !!(evUI && evUI.selected());
    if (cutter && cutter.update(dt)) evAct = true;
    if (director && introDone) { const a = T9('director', () => director.update(dt * (playing && chron ? chron.rate : 1), playing && chron ? chron.rate : 1)), b = floods && !introStart && floods.idle(year, dt, now / 1000); evAct = evAct || a || b; if (fx16 && fx16.puffs.update(now / 1000)) evAct = true; } // round 16
    if (shakeA && now - shakeT < 900) { const k = (1 - (now - shakeT) / 900) * shakeA, r = controls.target.distanceTo(camera.position) * 0.006; controls.target.x += Math.sin(now * 0.09) * r * k; controls.target.z += Math.cos(now * 0.113) * r * k; }
    if (warm9 && !warm9.done) { T9('ahead', () => warm9.step()); perf.quietUntil = now + 300; }
    const pdt = perf.begin(now, dt); // -1: nothing moved, keep the last picture (the idle rate still redraws a few times a second)
    if (pdt >= 0) { if (chk) chk.years(U.uYear.value, U.uGs.value); hz.update(pdt, camera); if (isles) isles.update(pdt, camera, U.uYear.value, hz.edgeUniforms.uHzIsle.value, !introStart && introDone); if (trees_) T9('trees', () => trees_.update(pdt, camera)); if (life) T9('life', () => life.update(pdt, camera, year)); if (window.__ops) { /* for the tests: what a slow frame was drawing (path, shadow refresh, new programs, new geometry, new textures) */ const i9 = renderer.info, p0 = i9.programs ? i9.programs.length : 0, g0 = i9.memory.geometries, x0 = i9.memory.textures, s9 = renderer.shadowMap.needsUpdate, t9 = performance.now(); perf.render(); const d9 = performance.now() - t9; if (d9 > 20) window.__ops.push([Math.round(t9), 'render' + (s9 ? '+shadow' : '') + ':' + (perf.path || '') + (i9.programs && i9.programs.length > p0 ? '+prog' : '') + (i9.memory.geometries > g0 ? '+geo' : '') + (i9.memory.textures > x0 ? '+tex' : ''), Math.round(d9)]); if (window.__progLog && i9.programs && i9.programs.length > p0) window.__progLog.push([Math.round(t9), Math.round(d9), i9.programs.slice(p0).map((p) => [p.name, p.cacheKey])]); } else perf.render(); }
    frames++;
    if (frames === 3) {
      $('loading').classList.add('done'); mark('first-view');
      if (!NOINTRO) startIntro();
      setTimeout(() => { lateInit().catch((e) => { console.error(e); ping('LATE FAIL ' + (e && e.stack)); window.__fullDetail = window.__fullDetail || -1; }); }, 50);
    }
    if (CAPTURE) {
      if (frames === 40) tStart = now;
      if (frames === 100 && !reported) {
        reported = true;
        const fps = 60 / ((now - tStart) / 1000);
        const gl = renderer.domElement, cv = document.createElement('canvas'); cv.width = gl.width; cv.height = gl.height; // capture only: the PNG is the canvas, so paint the DOM labels onto it
        const cx = cv.getContext('2d'); cx.drawImage(gl, 0, 0); const kk = gl.width / innerWidth; cx.font = Math.round(11 * kk * 1.2) + 'px sans-serif'; cx.textAlign = 'center';
        lmLab.forEach((o) => { const op = parseFloat(o.el.style.opacity); if (op > 0.05) { cx.globalAlpha = op; cx.fillStyle = 'rgba(40,30,10,0.45)'; const w = cx.measureText(o.el.textContent).width + 12; cx.fillRect(o.sx * kk - w / 2, o.sy * kk - 22 * kk, w, 17 * kk); cx.fillStyle = '#fff3d0'; cx.fillText(o.el.textContent, o.sx * kk, o.sy * kk - 9 * kk); } });
        cx.globalAlpha = 1;
        fetch('/__report', { method: 'POST', body: JSON.stringify({ png: cv.toDataURL('image/png'), fps, year, errs, buildings: nB, tris: tris.n, calls: renderer.info.render.calls, frameTris: renderer.info.render.triangles, sun: HSUN.el, treeStats, text: document.body.innerText.slice(0, 300) }) });
      }
    }
  });
  window.__story = story;
  { const ss = Q.get('storyshot'); if (ss !== null) { story.start(+ss, +(Q.get('storyfrac') || 0.5)); story.pause(true); } else if (Q.get('story') === '1') story.start(0, 0); }
  if (Q.get('dev')) window.__auH = (x, n, yr) => scat.heightAt(x, n, yr);
  window.__city = { U, THREE, anchors, world, scene, camera, controls, setPos, yearToPos, hz, bloom, trees: trees_, life, renderer, treeStats, select, landmarks, lmInfo, thin };
  { const sid = Q.get('select'); const l = sid && landmarks.find((q) => q.id === sid); if (l) { if (year < l.f || year >= l.t) setPos(yearToPos(Math.min(l.t - 5, Math.max(l.f + 5, year))), true); select(l); } }
})().catch((e) => { console.error(e); ping('FATAL ' + (e && e.stack)); showError('Unexpected error: ' + (e && e.message)); });
























