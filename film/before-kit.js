// "Before Ledra": the kit for close-up scenes (web/city/before-scenes.js). Everything here is in METRES, x east, z south, y up,
// with the origin at the place itself on the levelled ground. The engine (before.js) puts the scene's group on the map.
// Materials use the city's own photographed textures (assets/textures, Poly Haven CC0) and the city's people (assets/life, Quaternius CC0).
// Things "form out of white": a scene rises from the ground with a white band at its growing edge, like the buildings of the city page.
import { animal9 } from './before-beasts.js?v=2612281410'; // horse and donkey (28.12.2026)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const TL = new THREE.TextureLoader(), GL = new GLTFLoader(), IMG = new Map(), MODELS = new Map();
const TEX = {
  rubble: 'wall_rubble/rustic_stone_wall', mudbrick: 'wall_mudbrick/clay_block_wall', plaster: 'roof_flat_earth/clay_plaster', earth: 'ground_dry_earth/dry_ground_01',
  grass: 'ground_dry_grass/withered_grass', mud: 'roof_flat_earth/clay_plaster', gravel: 'ground_gravel/gravel', sandstone: 'wall_sandstone/sandstone_brick_wall_01', castle: 'wall_castle/medieval_wall_02', soil: 'ground_ploughed/farm_soil',
};
// film edition (24.12.2026): on a first visit the photographs for walls and roofs arrive after the page; until one had arrived every surface that uses it was drawn black
// (seen in pictures taken from the live site: a whole town of black houses for some seconds). Now (1) the photographs the island film uses are asked for as soon as the
// page opens, and (2) a surface whose photograph has not arrived yet is drawn in that photograph's average colour and gets its photograph the moment it arrives.
const WAIT = new Map();
// film edition (24.12.2026): where the browser can (Chrome, Edge), a photograph is unpacked beside the page; unpacked only when it was handed to the graphics card, each stopped the film for 20 to 100 thousandths of a second
const BESIDE = typeof createImageBitmap === 'function' && /Chrome\//.test(navigator.userAgent), BL = BESIDE ? new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' }) : null;
function image(file) {
  if (!IMG.has(file)) {
    const come = () => { const w = WAIT.get(t.source); WAIT.delete(t.source); if (w) w.forEach((f) => f()); }, t = BESIDE ? new THREE.Texture() : TL.load('assets/textures/' + file, come); t.name = file; t.wrapS = t.wrapT = THREE.RepeatWrapping; IMG.set(file, t);
    if (BESIDE) { t.flipY = false; BL.load('assets/textures/' + file, (b) => { t.image = b; t.needsUpdate = true; come(); }, undefined, () => console.warn('no photograph', file)); } // (it comes the right way up already)
  }
  return IMG.get(file);
}
// film edition (24.12.2026, owner: the film stops for a moment at every change of scene): every surface has a copy of its photograph (with its own repeat). In three.js a copy says
// "this picture is new", and the photograph was unpacked and handed to the graphics card again for every scene (0.2 to 0.5 s in all). Now the copy says that nothing in the picture itself
// has changed, and one copy of each photograph (PHOTOS9, handed over one by one by before.js) stays on the graphics card for as long as the page is open.
export const PHOTOS9 = [];
const twin9 = (t) => { const v = t.source.version, c = t.clone(); c.source.version = v; return c; };
const KEPT9 = new Set();
function copy9(file, srgb) { const t = image(file); if (!KEPT9.has(file)) { KEPT9.add(file); const k = twin9(t); if (srgb) k.colorSpace = THREE.SRGBColorSpace; PHOTOS9.push(k); } const c = twin9(t); if (srgb) c.colorSpace = THREE.SRGBColorSpace; return c; }
// the same photograph for the ground of the island (before.js), its colours as they stand in the file
export function bare9(file) { const t = image(file), c = twin9(t); c.colorSpace = THREE.NoColorSpace; if (!t.source.data) { c.version = 0; if (!WAIT.has(t.source)) WAIT.set(t.source, []); WAIT.get(t.source).push(() => { c.version = 1; }); } return c; }
const AVG = { plaster: [114, 90, 60], rubble: [119, 102, 76], earth: [132, 121, 105], grass: [172, 147, 121], gravel: [80, 62, 44], sandstone: [74, 51, 37] }; // measured averages of the photographs
function hold(m, kind) {
  const full = m.color.clone(), a = AVG[kind] || [110, 92, 70], avg = new THREE.Color().setRGB(a[0] / 255, a[1] / 255, a[2] / 255, THREE.SRGBColorSpace);
  for (const k of ['map', 'normalMap', 'aoMap']) { const t = m[k]; if (!t || t.source.data) continue; m[k] = null; if (k === 'map') m.color.multiply(avg);
    if (!WAIT.has(t.source)) WAIT.set(t.source, []); m.userData.wait9 = (m.userData.wait9 || 0) + 1; WAIT.get(t.source).push(() => { m.userData.wait9--; m[k] = t; if (k === 'map') m.color.copy(full); m.needsUpdate = true; }); }
  return m;
}
// shapes and pictures of a model are shared by all scenes: they are counted, and given back only with the last thing that uses them (they were given back with every scene and handed over again for the next)
export const used9 = (m, g) => { for (const q of [g, m.map, m.normalMap, m.aoMap]) if (q) q.userData.n9 = (q.userData.n9 || 0) + 1; return m; }, free9 = (q) => { if (q && !(q.userData.n9 && --q.userData.n9 > 0)) q.dispose(); };
function model(path) { if (!MODELS.has(path)) MODELS.set(path, new Promise((res, rej) => GL.load(path, res, undefined, rej))); return MODELS.get(path); }
// film edition: the photographs are dark (clay plaster averages 114,90,60 of 255; rubble 119,102,76; dry ground 132,121,105): with the scenes' tints a mud wall came out dark khaki and limestone dark brown.
// Each kind is lifted so that a sunlit mud wall is a warm pale beige (about 188,169,129), rubble and local rock pale stone (about 165,145,110 and 170,155,130). Measured 23.12.2026.
const LIFT = { mud: [3.5, 5.2, 10.2], rubble: [2.2, 2.4, 2.8], earth: [2, 2.1, 2.3], sandstone: [5, 7.4, 9.6] }; // (cut sandstone averages 74,51,37: lifted to a pale limestone, about 170,155,128)
const SKIN = [0xb07f5c, 0xa87452, 0xba8a66, 0x9c6b4c], HAIR = [0x1f1610, 0x2b1d12, 0x3a2a1c, 0x15100c], CLOTH = [0xcbb999, 0xa98e6c, 0x8c7458, 0xd9ceb6, 0x9a7f63, 0xb7a183];

for (const k9 of ['plaster', 'rubble', 'earth', 'grass', 'soil']) for (const s9 of ['_diffuse_1k.jpg', '_normal_1k.jpg', '_ao_1k.jpg']) if (k9 !== 'grass' || s9[1] === 'd') copy9(TEX[k9] + s9, s9[1] === 'd'); // asked for as the page opens (film edition: of the grass only what the scenes use)

const SKIRTS = {}; /* film edition: the tunics' skirts, one for each figure */
// the name of the material a part of a figure had before it was given its own colours
function gltfName(gltf, c) { if (!gltf.userData.names9) { const n = gltf.userData.names9 = {}; gltf.scene.traverse((q) => { if (q.isMesh) n[q.name] = [].concat(q.material).map((k) => k.name || ''); }); } return gltf.userData.names9[c.name] || ''; }

// the two figures nearly every scene has; before.js asks for them once the island is drawn
export const early9 = () => { for (const n of ['man', 'woman']) model('assets/life/' + n + '.glb').catch(() => {}); };

// A figure of the library has about 1,900 flat faces, each lit for itself: from close by it looked cut with a knife (28.12.2026). Once, when its file has come, its parts are given one common light
// (every corner that several faces share gets the mean of their directions, over the borders of skin, cloth and hair too) and each face is parted into four, whose new corners are lifted onto the round
// form those directions describe. The bones and their movements stay as they are.
function round9(root) {
  const parts = []; root.traverse((c) => { if (c.isSkinnedMesh && !c.geometry.userData.n0 && !parts.some((q) => q.geometry === c.geometry)) parts.push(c); }); if (!parts.length) return; let size = 0; for (const c of parts) { c.geometry.computeBoundingBox(); const b = c.geometry.boundingBox; size = Math.max(size, b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); } const Q = 24000 / size, sum = new Map(), key = (x, y, z) => Math.round(x * Q) + ',' + Math.round(y * Q) + ',' + Math.round(z * Q);
  for (const c of parts) { const g = c.geometry, p = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.count; for (let i = 0; i < n; i += 3) { const v = [0, 1, 2].map((k) => { const j = ix ? ix[i + k] : i + k; return [p.getX(j), p.getY(j), p.getZ(j)]; }), u = [0, 1, 2].map((k) => v[1][k] - v[0][k]), w = [0, 1, 2].map((k) => v[2][k] - v[0][k]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m) || 1; for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3], d = v[(k + 2) % 3], e = [0, 1, 2].map((q) => b[q] - a[q]), f = [0, 1, 2].map((q) => d[q] - a[q]), an = Math.acos(Math.max(-1, Math.min(1, (e[0] * f[0] + e[1] * f[1] + e[2] * f[2]) / ((Math.hypot(...e) * Math.hypot(...f)) || 1)))), h = key(...a), t = sum.get(h) || [0, 0, 0]; for (let q = 0; q < 3; q++) t[q] += m[q] / l * an; sum.set(h, t); } } }
  for (const c of parts) { const g = c.geometry, p = g.attributes.position, sI = g.attributes.skinIndex, sW = g.attributes.skinWeight, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.count, P = [], N = [], SI = [], SW = [], I = [], seen = new Map(), eye = /eye|brow/i.test([].concat(c.material).map((m) => m.name).join()), up = eye ? size * .0016 : 0; /* eyes and brows lie on the face: they are not rounded but lifted a little, so that the rounded face does not cover them */
    const corner = (j) => { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), t = sum.get(key(x, y, z)) || [0, 0, 1], l = Math.hypot(...t) || 1; return { p: [x + t[0] / l * up, y + t[1] / l * up, z + t[2] / l * up], n: [t[0] / l, t[1] / l, t[2] / l], w: [0, 1, 2, 3].map((k) => [sI.getComponent(j, k), sW.getComponent(j, k)]) }; };
    const put = (v) => { const h = key(...v.p) + '|' + v.w.map((q) => q[0] + ':' + q[1].toFixed(2)).join(); let k = seen.get(h); if (k == null) { k = P.length / 3; seen.set(h, k); P.push(...v.p); N.push(...v.n); for (let q = 0; q < 4; q++) { SI.push(v.w[q] ? v.w[q][0] : 0); SW.push(v.w[q] ? v.w[q][1] : 0); } } return k; };
    const mid = (a, b) => { const m = [0, 1, 2].map((k) => (a.p[k] + b.p[k]) / 2), da = a.n.reduce((s, q, k) => s + (m[k] - a.p[k]) * q, 0), db = b.n.reduce((s, q, k) => s + (m[k] - b.p[k]) * q, 0), dt = a.n[0] * b.n[0] + a.n[1] * b.n[1] + a.n[2] * b.n[2], f = dt < .1 || eye ? 0 : .8, q = m.map((v, k) => v - f * (da * a.n[k] + db * b.n[k]) / 2), nn = [0, 1, 2].map((k) => a.n[k] + b.n[k]), l = Math.hypot(...nn) || 1, w = new Map(); for (const [i, v] of [...a.w, ...b.w]) if (v > 0) w.set(i, (w.get(i) || 0) + v / 2); const L = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), t = L.reduce((s, x) => s + x[1], 0) || 1; return { p: q, n: nn.map((v) => v / l), w: L.map((x) => [x[0], x[1] / t]) }; };
    for (let i = 0; i < n; i += 3) { const [a, b, d] = [0, 1, 2].map((k) => corner(ix ? ix[i + k] : i + k)), e = mid(a, b), f = mid(b, d), h = mid(d, a), [A, B, D, E, F, H] = [a, b, d, e, f, h].map(put); I.push(A, E, H, E, B, F, H, F, D, E, F, H); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); o.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); o.setIndex(I); o.userData.n0 = p.count; o.name = g.name; const was = g; root.traverse((q) => { if (q.isSkinnedMesh && q.geometry === was) q.geometry = o; }); }
}
// sitting on the ground (28.12.2026): the library has only a pose for a chair (34 cm high), and people without one sat up to their hips in the earth. From that pose the thighs are lifted, the shins drawn in, the feet
// set flat, and the whole figure let down to the ground; head, body and arms go on moving as in the library
function ground9(P, m, clip, t, k) {
  P.mixer.clipAction(clip).play(); P.mixer.setTime(t); m.updateMatrixWorld(true); const B = {}; m.traverse((c) => { if (c.isBone && !B[c.name]) B[c.name] = c; }); const ax = new THREE.Vector3(1, 0, 0).transformDirection(P.g.matrixWorld), Q = new THREE.Quaternion(), A = new THREE.Quaternion(), keep = [], RAD = Math.PI / 180;
  const turn = (b, deg) => { b.parent.getWorldQuaternion(A); Q.setFromAxisAngle(ax, deg * RAD); b.quaternion.premultiply(A.clone().invert().multiply(Q).multiply(A)); b.updateMatrixWorld(true); };
  for (const e of ['L', 'R']) { const U = B['UpperLeg' + e], W = B['LowerLeg' + e], F = B['Foot' + e]; if (!U || !W || !F) continue; const off = W.matrixWorld.clone().invert().multiply(F.matrixWorld), out = e === 'L' ? 1 : -1; turn(U, -52); turn(W, 26); const M = W.matrixWorld.clone().multiply(off), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); M.decompose(p, q, s); Q.setFromAxisAngle(ax, 26 * RAD); q.premultiply(Q); M.compose(p, q, s); M.premultiply(F.parent.matrixWorld.clone().invert()); M.decompose(F.position, F.quaternion, F.scale); for (const b of [U, W, F]) keep.push([b, b.position.clone(), b.quaternion.clone(), b.scale.clone()]); }
  P.mixer.stopAllAction(); const c = clip.clone(); c.tracks = c.tracks.filter((q) => !/Leg|Foot|PoleTarget/.test(q.name)); for (const [b, p, q, s] of keep) { b.position.copy(p); b.quaternion.copy(q); b.scale.copy(s); } P.mixer.clipAction(c).play(); P.mixer.setTime(t); m.position.y -= .335 * ((P.o.h || (P.o.woman ? 1.5 : 1.6)) / 1.6);
}
export function createKit() {
  const group = new THREE.Group(), people = [], movers = [], form = { uForm: { value: 0 }, uBase: { value: 0 }, uTop: { value: 6 }, uHigh: { value: 6 }, uFade: { value: 1 }, uT9: { value: 0 } }; /* uHigh (27.12.2026): the highest point of the scene; what lies above uTop forms in the last part of the same time and is no longer cut away */
  // film edition: in a scene made in small pieces (slow9) people and plants wait until everything else stands, and then come one at a time; their chance numbers are drawn in the same order as before
  const wait9 = [], fresh9 = []; let slow9 = false; const then9 = (p, f) => p.then((g) => (slow9 ? void wait9.push(() => f(g)) : f(g)));
  const work9 = () => { const f = wait9.shift(); if (f) try { f(); } catch (e) { console.error('person or plant', e); } return wait9.length; };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  // a material that forms out of white from the ground up (uForm 0..1), in the textures of the city
  function formed(mat) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, form);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFy = (modelMatrix * vec4(transformed, 1.0)).y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFy; uniform float uForm, uBase, uTop, uHigh, uFade;')
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        { float h0 = (vFy - uBase) * 1000., k6 = uTop * .6, hm = uHigh > uTop && h0 > k6 ? k6 + uTop * .4 * (h0 - k6) / (uHigh - k6) : h0, sweep = uForm * (uTop + 3.) - 1.5;
          if (hm > sweep + .5) discard;
          float edge = smoothstep(sweep - 1.3, sweep + .5, hm) * (1. - step(.999, uForm));
          vec3 ghost = vec3(.96, .985, 1.) - .32 * step(.86, fract(h0 * 5.)) * vec3(.55, .32, .18);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, ghost, edge); gl_FragColor.a *= uFade; }`);
    };
    mat.customProgramCacheKey = () => 'formed'; mat.transparent = true; mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -24; return mat; /* (film edition: floors and streets a few centimetres above the land win against it for certain) */
  }
  // a textured material for a surface of about w x h metres (one texture tile covers "tile" metres)
  function mat(kind, w = 2, h = 2, o = {}) {
    // film edition: 'mud' = walls, roofs and floors of mud: the photograph of clay plaster, lightened to the pale tone the photograph of dry ground gave before (that one put cracks a metre wide on a wall)
    let mud9 = false; if (kind === 'mud') { kind = 'plaster'; mud9 = true; o = { ...o, tile: (o.tile || 2) * .6 }; }
    const base = TEX[kind]; let map = null, normalMap = null, aoMap = null;
    if (base) { map = copy9(base + '_diffuse_1k.jpg', true); map.repeat.set(w / (o.tile || 2), h / (o.tile || 2)); if (o.normal !== false) { normalMap = copy9(base + '_normal_1k.jpg'); normalMap.repeat.copy(map.repeat); aoMap = copy9(base + '_ao_1k.jpg'); aoMap.repeat.copy(map.repeat); } }
    const col9 = new THREE.Color(o.color != null ? o.color : 0xffffff), lf9 = mud9 ? LIFT.mud : LIFT[kind]; if (lf9) { col9.r *= lf9[0]; col9.g *= lf9[1]; col9.b *= lf9[2]; }
    return hold(formed(new THREE.MeshStandardMaterial({ map, normalMap, aoMap, aoMapIntensity: 1.15, color: col9, roughness: o.rough != null ? o.rough : .95, metalness: 0, side: o.side || THREE.FrontSide })), kind);
  }
  const plain = (color, o = {}) => formed(new THREE.MeshStandardMaterial({ color, roughness: o.rough != null ? o.rough : .9, metalness: o.metal || 0, side: o.side || THREE.FrontSide, transparent: true, opacity: o.opacity != null ? o.opacity : 1 }));
  // (28.12.2026) water: ripples that run slowly over it, the sky in it where the eye looks along it, the sun on the ripples, the net of light on the ground of a basin, and the ground seen through it. Until then every basin, tank and
  // stream was a flat sheet of paint. o: color (of deep water), clear (how much of the ground shows through, 0 to 1), wave (how strong the ripples are, 1 = a basin in a light wind), size (how long they are, 1 = about half a metre)
  function water(o = {}) {
    const m = formed(new THREE.MeshStandardMaterial({ color: o.color != null ? o.color : 0x2e6f7a, roughness: .2, metalness: 0, side: o.side || THREE.FrontSide, opacity: 1 - (o.clear != null ? o.clear : .2) })), f = m.onBeforeCompile, uW9 = { value: new THREE.Vector4(o.wave != null ? o.wave : 1, 1 / (o.size || 1), o.net != null ? o.net : 1, 0) };
    m.onBeforeCompile = (sh, rd) => { f(sh, rd); sh.uniforms.uW9 = uW9;
      sh.vertexShader = sh.vertexShader.replace('varying float vFy;', 'varying float vFy; varying vec3 vWt9;').replace('vFy = (modelMatrix', 'vWt9 = mat3(modelMatrix) * transformed * 1000.;\nvFy = (modelMatrix');
      sh.fragmentShader = sh.fragmentShader.replace('varying float vFy;', `varying float vFy; varying vec3 vWt9; uniform float uT9; uniform vec4 uW9;
float h9w(vec2 p) { p = mod(p, 289.); return fract(sin(dot(p, vec2(12.71, 31.17))) * 4375.85); }
float n9w(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h9w(i), h9w(i + vec2(1., 0.)), f.x), mix(h9w(i + vec2(0., 1.)), h9w(i + vec2(1., 1.)), f.x), f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 p9 = vWt9.xz * uW9.y; float fw9 = length(fwidth(p9)), k9 = uW9.z * (1. - smoothstep(.05, .3, fw9)), t9 = uT9 * .16;
  float a9 = 1. - abs(2. * n9w(p9 * 2.1 + vec2(t9, t9 * .7) + n9w(p9 * 1.3 - t9) * 1.1) - 1.), b9 = 1. - abs(2. * n9w(p9 * 2.6 + vec2(3.7 - t9 * .8, t9) + n9w(p9 * 1.7 + t9 + 5.) * 1.1) - 1.);
  diffuseColor.rgb *= 1. + k9 * (1.5 * pow(a9 * b9, 5.) - .1) + .16 * (n9w(p9 * .45 + t9 * .4) - .5); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 p9 = vWt9.xz * uW9.y; float fw9 = length(fwidth(p9)), t9 = uT9, am9 = uW9.x * (1. - smoothstep(.1, .5, fw9)), w9 = 2. * n9w(p9 * .37), s1 = dot(p9, vec2(.94, .34)) * 7.1 + t9 * 1.7 + w9 * 2.6, s2 = dot(p9, vec2(-.42, .91)) * 10.3 + t9 * 2.1 - w9 * 3.1, s3 = dot(p9, vec2(.63, -.77)) * 16.9 + t9 * 2.9 + w9 * 1.9;
  vec2 sl9 = vec2(.94, .34) * cos(s1) * .03 + vec2(-.42, .91) * cos(s2) * .028 + vec2(.63, -.77) * cos(s3) * .02 + (vec2(n9w(p9 * 4.3 + vec2(t9 * .5, 0.)), n9w(p9 * 4.3 + vec2(7.3, t9 * .45))) - .5) * .09;
  normal = normalize(normal - (viewMatrix * vec4(sl9.x, 0., sl9.y, 0.)).xyz * am9); }`)
        .replace('#include <opaque_fragment>', `{ float fr9 = .035 + .965 * pow(1. - max(dot(normalize(normal), normalize(vViewPosition)), 0.), 5.); outgoingLight = mix(outgoingLight, vec3(.60, .74, .86), min(fr9 * 1.25, .85)); diffuseColor.a = mix(diffuseColor.a, 1., min(1., fr9 * 1.6)); }
#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'formed-water9'; return m;
  }
  // (28.12.2026) the open sea round ships, for a place that is not lit on the map (nobody knows where these fleets met): the running waves of the film's own sea (before.js), which goes over into the white mist from r0 to r1 metres round the middle of the thing
  function sea(r0, r1) {
    const m = formed(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 })), f = m.onBeforeCompile, uS9 = { value: new THREE.Vector2(r0, r1) };
    m.onBeforeCompile = (sh, rd) => { f(sh, rd); sh.uniforms.uS9 = uS9;
      sh.vertexShader = sh.vertexShader.replace('varying float vFy;', 'varying float vFy; varying vec3 vWt9;').replace('vFy = (modelMatrix', 'vWt9 = mat3(modelMatrix) * transformed * 1000.;\nvFy = (modelMatrix');
      sh.fragmentShader = sh.fragmentShader.replace('varying float vFy;', `varying float vFy; varying vec3 vWt9; uniform float uT9; uniform vec2 uS9;
float h9w(vec2 p) { p = mod(p, 289.); return fract(sin(dot(p, vec2(12.71, 31.17))) * 4375.85); }
float n9w(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h9w(i), h9w(i + vec2(1., 0.)), f.x), mix(h9w(i + vec2(0., 1.)), h9w(i + vec2(1., 1.)), f.x), f.y); }`)
        .replace('#include <opaque_fragment>', `float sun9 = 1.;
#if NUM_DIR_LIGHTS > 0
sun9 = clamp(reflectedLight.directDiffuse.g / max(1e-4, directionalLights[0].color.g * max(dot(normal, directionalLights[0].direction), 0.) * RECIPROCAL_PI), 0., 1.);
#endif
#include <opaque_fragment>`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
{ vec2 p9 = vWt9.xz, s9 = vec2(0.); float tw9 = uT9, fw9 = fwidth(p9.x) + fwidth(p9.y), jt9 = 5. * n9w(p9 / 31.) + 3. * n9w(p9 / 9.7 + 4.2), am9 = .4 + .6 * (1. - smoothstep(.12, .7, fw9));
  s9 += vec2(.94, .34) * cos(dot(p9, vec2(.94, .34)) * .698 + tw9 * 2.6 + jt9) * .075 * am9;
  s9 += vec2(.77, -.64) * cos(dot(p9, vec2(.77, -.64)) * 1.142 + tw9 * 3.3 - jt9 * .7) * .07 * am9;
  s9 += vec2(.98, -.17) * cos(dot(p9, vec2(.98, -.17)) * 2.027 + tw9 * 4.5 + 1.3 + jt9 * 1.3) * .06 * am9;
  s9 += vec2(.5, .87) * cos(dot(p9, vec2(.5, .87)) * 3.696 + tw9 * 5.9 + 2.1 - jt9) * .05 * am9;
  s9 += (vec2(n9w(p9 * 1.9 + vec2(tw9 * .9, 0.)), n9w(p9 * 1.9 + vec2(7.3, tw9 * .8))) - .5) * .24 * (1. - smoothstep(.08, .4, fw9));
  s9 *= 1. - .8 * smoothstep(.7, 6., fw9);
  vec3 n9 = normalize(vec3(-s9.x * .6, 1., -s9.y * .6)), e9 = normalize((vec4(vViewPosition, 0.) * viewMatrix).xyz);
  float fr9 = .03 + .97 * pow(1. - max(dot(n9, e9), 0.), 5.);
  vec3 wc9 = mix(vec3(.042, .185, .295), vec3(.054, .243, .345), smoothstep(-.2, .24, s9.x + s9.y));
  wc9 = mix(wc9, vec3(.80, .88, .95), fr9) * mix(.66, 1., sun9) + sun9 * vec3(1., .95, .85) * pow(max(dot(n9, normalize(e9 + normalize(vec3(-.6, .6, .52)))), 0.), 200.) * .6;
  gl_FragColor.rgb = mix(wc9, vec3(.937, .957, .980), smoothstep(uS9.x, uS9.y, length(p9))); }`); };
    m.customProgramCacheKey = () => 'formed-sea9'; return m;
  }
  const add = (o) => { group.add(o); return o; };
  const mesh = (geo, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); return add(m); };

  // a soft dark patch on the ground under a thing: it sits on the ground instead of floating
  let shadowTex = null; const blobs9 = [];
  function shadow(x, z, r, strength = .42) {
    if (!shadowTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(30,24,16,1)'); gr.addColorStop(.6, 'rgba(30,24,16,.55)'); gr.addColorStop(1, 'rgba(30,24,16,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); shadowTex = new THREE.CanvasTexture(c); }
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: strength, depthWrite: false, depthTest: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .03, z); m.renderOrder = -9; /* film edition: drawn before the things of the scene, without asking the land for its depth (3 cm above the land it flickered once the camera kept moving) */ m.userData.shadow = strength; blobs9.push(m); return add(m);
  }

  // film edition (24.12.2026, found by a reader of the pictures: "the people wear a short modern T-shirt and nothing below it"): the figure's shirt becomes a tunic. A skirt of cloth is made
  // once for each figure, hangs from the hips and is bound to the hip and to both thighs, so that it swings with the step; a belt of darker cloth; for women it reaches below the knee.
  function skirt(name, src, woman) {
    const B = src.skeleton.bones, id = (n) => Math.max(0, B.findIndex((b) => b.name.replace('.', '') === n)), hip = id('Body'), L = id('UpperLegL'), R = id('UpperLegR');
    if (!SKIRTS[name]) { const N = 28, M = 9, z0 = woman ? .0262 : .0268, z1 = woman ? .0098 : .0148, P = [], C = [], SI = [], SW = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const t = j / M, a = i / N * Math.PI * 2, f = 1 + .055 * t * Math.cos(a * 9 + 1) + .03 * t * Math.cos(a * 5), rx = (.0052 + .0026 * t) * f, ry = (.0044 + .0024 * t) * f, x = Math.cos(a) * rx, y = .0003 + Math.sin(a) * ry; P.push(x, y, z0 + (z1 - z0) * t); const k = j < 1 ? .5 : 1; C.push(k, k, k); const w = Math.min(1, Math.max(0, (t - .08) / .8)) * .82, s = Math.min(1, Math.max(0, .5 + x / .0062)); SI.push(hip, L, R, 0); SW.push(1 - w, w * s, w * (1 - s), 0); if (i && j) { const q = j * (N + 1) + i; ix.push(q - N - 2, q - 1, q - N - 1, q - 1, q, q - N - 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(ix); g.computeVertexNormals(); SKIRTS[name] = g; }
    return SKIRTS[name];
  }
  // a person of the city's figures, in plain undyed cloth and bare legs (how people dressed is not known: an illustration)
  // o: at [x, z], y, face (deg, 0 = looking south), woman, clip ('Idle' | 'Walk' | 'Sitting' | 'Standing' | 'Clapping'), walk [[x, z], ...], speed, h (height in m), cloth, wait
  function person(o) {
    const g = new THREE.Group(); g.position.set(o.at[0], o.y || 0, o.at[1]); g.rotation.y = (o.face || 0) * Math.PI / 180; g.visible = false; add(g);
    const P = { g, o, mixer: null, s: (o.wait || 0) * -1, len: 0, segs: null }, st9 = (v) => (o.stone != null ? o.stone : v) /* film edition (26.12.2026): a statue is a figure all of one stone colour that stands still (o.stone) */, skin = st9(SKIN[Math.floor(rnd() * SKIN.length)]), hair = st9(HAIR[Math.floor(rnd() * HAIR.length)]), cloth = st9(o.cloth != null ? o.cloth : CLOTH[Math.floor(rnd() * CLOTH.length)]);
    if (o.walk) { P.segs = []; for (let i = 0; i < o.walk.length - 1; i++) { const a = o.walk[i], b = o.walk[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); P.segs.push([a, b, l]); P.len += l; } }
    then9(model('assets/life/' + (o.model || (o.woman ? 'woman' : 'man')) + '.glb'), (gltf) => {
      if (!o.keep && !gltf.round9) { gltf.round9 = 1; try { round9(gltf.scene); } catch (e) { console.error('figure', e); } } /* (28.12.2026) */
      const m = SkeletonUtils.clone(gltf.scene), bones9 = new Map(); m.traverse((c) => { if (c.isSkinnedMesh) { const b = bones9.get(c.skeleton.boneInverses); if (b) c.skeleton = b; else bones9.set(c.skeleton.boneInverses, c.skeleton); } }); /* film edition: a figure is made of 6 to 10 parts on the same bones; a copy of it had the bones worked out and handed to the graphics card once for every part, in every picture */ const col = (n) => (/skin|socks|shoes|pants/i.test(n) ? (/pants/i.test(n) && o.legs != null ? o.legs : skin) : /hair|brow/i.test(n) ? hair : /eye/i.test(n) ? 0x1a1410 : cloth);
      // people are recoloured into plain cloth; animals (o.keep) keep their own colours
      m.traverse((c) => { if (c.isMesh) { c.frustumCulled = false; const one = (mm) => { if (o.keep) { const k = mm.clone(); k.transparent = true; return used9(k, c.geometry); } return used9(new THREE.MeshStandardMaterial({ color: col(mm.name || ''), roughness: .92, metalness: 0, transparent: true }), c.geometry); }; c.material = Array.isArray(c.material) ? c.material.map(one) : one(c.material); } });
      if (!o.keep) { let src = null; const more = []; m.traverse((c) => { if (!c.isSkinnedMesh) return; const nm = [].concat(gltfName(gltf, c)).join(); if (!src || /pants/i.test(nm)) src = c; if (/eyes/i.test(nm) && (c.geometry.userData.n0 || c.geometry.attributes.position.count) > 500) more.push(c); });
        for (const c of more) { const p = c.geometry.attributes.position; if (!c.geometry.attributes.color) { const q = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const shoe = p.getZ(i) < .012, k = shoe ? [.62, .5, .42] : [.1, .08, .07]; q[i * 3] = k[0]; q[i * 3 + 1] = k[1]; q[i * 3 + 2] = k[2]; } c.geometry.setAttribute('color', new THREE.BufferAttribute(q, 3)); } c.material.color.setHex(0xffffff).lerp(new THREE.Color(skin), .6); c.material.vertexColors = true; } /* the figure's shoes share a material with its eyes: shoes of leather, dark eyes */
        if (src && src.skeleton) { const sk = new THREE.SkinnedMesh(skirt(o.model || (o.woman ? 'woman' : 'man'), src, !!o.woman), new THREE.MeshStandardMaterial({ color: new THREE.Color(cloth).multiplyScalar(.96), roughness: .95, metalness: 0, transparent: true, side: THREE.DoubleSide, vertexColors: true })); sk.position.copy(src.position); sk.quaternion.copy(src.quaternion); sk.scale.copy(src.scale); src.parent.add(sk); sk.bind(src.skeleton, src.bindMatrix); sk.frustumCulled = false; sk.castShadow = sk.receiveShadow = true; used9(sk.material, sk.geometry); /* the shape is shared by all */ } }
      m.updateMatrixWorld(true); let lo = 1e9, hi = -1e9; const v = new THREE.Vector3(); m.traverse((c) => { if (c.isBone) { c.getWorldPosition(v); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } });
      const s = (o.h || (o.woman ? 1.5 : 1.6)) / Math.max(1e-6, (hi - lo) * 1.08); m.scale.multiplyScalar(s); m.position.y = -lo * s; g.add(m);
      P.mixer = new THREE.AnimationMixer(m); const low9 = !o.walk && o.clip === 'Ground', want = o.walk ? 'Walk' : low9 ? 'Sitting' : (o.clip || 'Idle'), clip = gltf.animations.find((a) => a.name === want || a.name.endsWith('_' + want) || a.name.endsWith('|' + want)) || gltf.animations.find((a) => /Idle/.test(a.name)) || gltf.animations[0];
      if (low9) { const t9 = rnd() * 4; ground9(P, m, clip, t9, s); } else { P.mixer.clipAction(clip).play(); P.mixer.setTime(rnd() * 4); } P.model = m; fresh9.push(m);
    }).catch((e) => console.error('person', e));
    const sh = shadow(o.at[0], o.at[1], o.keep ? .8 : .42, .34); sh.userData.follow = g; sh.position.y = (o.y || 0) + .03;
    people.push(P); return P;
  }
  // a plant, a basket or a jar of the city's models (Poly Haven, CC0): name = folder in assets/models, s = size factor
  function prop(name, x, z, s = 1, rot = 0, y = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; add(g);
    then9(model('assets/models/' + name + '/' + name + '_1k.gltf'), (gltf) => { const m = gltf.scene.clone(true); m.scale.setScalar(s); m.traverse((c) => { if (c.isMesh) { c.material = c.material.clone(); c.material.transparent = true; used9(c.material, c.geometry); } }); g.add(m); fresh9.push(m); }).catch((e) => console.error('prop', name, e));
    return g;
  }

  let fadeT = 0, quiet9 = false; /* film edition: a scene can send its people away (a place that is left) */
  function update(dt, formK) {
    form.uT9.value = (form.uT9.value + dt) % 3600; form.uForm.value = formK; fadeT = formK >= .8 && !quiet9 ? Math.min(1, fadeT + dt / 1.2) : Math.max(0, fadeT - dt / (quiet9 ? 2.4 : .5)); // people and plants come once the place has formed, and fade first when it is left
    for (const P of people) {
      P.g.visible = fadeT > 0; if (!P.mixer) continue; if (P.o.stone == null) P.mixer.update(dt);
      if ((P.n9 = (P.n9 || 0) - 1) < 0) { P.n9 = 11; P.mats = []; P.model.traverse((c) => { if (c.isMesh) P.mats.push(...[].concat(c.material)); }); } for (const mm of P.mats) mm.opacity = fadeT; /* film edition: looked up every twelfth picture (a scene may give a figure a tool) */
      if (P.segs && P.len > 0) { // walks its way there and back
        P.s += dt * (P.o.speed || 1.05); if (P.s < 0) continue; let d = P.s % (2 * P.len); const back = d > P.len; if (back) d = 2 * P.len - d;
        for (let i = 0; i < P.segs.length; i++) { const [a, b, l] = P.segs[i]; if (d <= l || i === P.segs.length - 1) { const t = Math.min(1, d / l); P.g.position.x = a[0] + (b[0] - a[0]) * t; P.g.position.z = a[1] + (b[1] - a[1]) * t; if (P.o.yAt) P.g.position.y = P.o.yAt(P.g.position.x, P.g.position.z); /* film edition: on sloping ground */ P.g.rotation.y = Math.atan2((b[0] - a[0]) * (back ? -1 : 1), (b[1] - a[1]) * (back ? -1 : 1)); break; } d -= l; }
      }
    }
    for (const c of blobs9) { { c.material.opacity = c.userData.shadow * .5 * Math.min(1, formK * 1.2); /* film edition: the sun throws the real shadow; the soft patch is only the darkness right under a thing */ if (c.userData.follow) { c.position.x = c.userData.follow.position.x; c.position.z = c.userData.follow.position.z; c.visible = fadeT > 0; } } }
    for (const f of movers) f(dt);
  }
  const drop = (c) => { free9(c.geometry); if (c.isInstancedMesh) c.dispose(); if (c.skeleton) c.skeleton.dispose(); for (const mm of [].concat(c.material || [])) { free9(mm.map); free9(mm.normalMap); free9(mm.aoMap); mm.dispose(); } }; // film edition: one thing of the scene
  function dispose() { group.traverse(drop); }
  // an animal of the city's figures ('donkey', 'horse'): o as for a person, with h = its height in metres
  const animal = (name, o) => animal9(self9, name, o); // (28.12.2026) made by ourselves; the block figures of the library are not used any more
  const self9 = { THREE, group, form, mat, plain, water, sea, formed, add, mesh, shadow, person, animal, prop, rnd, each: (f) => movers.push(f), update, dispose, quiet: (v) => { quiet9 = !!v; }, drop, slow: (v) => { slow9 = !!v; }, work: work9, fresh: fresh9, get waiting() { return wait9.length; } };
  return self9;
}
