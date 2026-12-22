// horizon.js (piece S): sky, the real mountain horizon of Nicosia, the plain of the Mesaoria and the outer town for the three.js city view.
// Round 20: the land runs on past the detailed city. Round 21: the fog of war is back (owner's wish), further out (FAR_R): fields and outer town break up into squares of light and cloud.
//
// World axes (same as city.js): x = east, y = up, z = -north, origin = city centre (lon 33.364, lat 35.1747), y = 0 at city ground.
// Draw calls: 10 (sky, mountains, floor grid, edge tiles, 3 mist layers, veil, light streaks, particles).
//
// Terrain data: Terrain Tiles (Mapzen / Tilezen) on AWS Open Data, see web/data/horizon.json ("attribution") and show it in the UI credit line.
//
// Integration (city.js):
//   import { createHorizon } from './city/horizon.js?v=2612222241';
//   const hz = await createHorizon({ THREE, scene, renderer, sunDirection: sunDir, radius: RAD, quality: 'high', uYear: U.uYear });
//   // every frame, after the camera moved:  hz.update(dt, camera);
//   // intro / era change:  hz.setCover(0..1)  (mist rolls over the city; 1 = fully covered)
//   // radius changes (intro grows it):  hz.setRadius(r)   or write hz.edgeUniforms.uHzRadius.value
//   // ground and building materials (see groundEdgeGLSL below): material.onBeforeCompile = hz.patchMaterial  (or paste the snippet by hand)
//   // remove the old void sky / void floor / FogExp2 white band; keep scene.background unset (the sky dome draws first).
//   // camera.far must be >= 14000 (the floor reaches 12 km; the sky and mountains use a depth trick and need no range).

export const HORIZON_ATTRIBUTION = 'Terrain: Terrain Tiles (Mapzen/Tilezen) on AWS Open Data; SRTM and GMTED2010 courtesy of the U.S. Geological Survey; ETOPO1 (NOAA); Copernicus EU-DEM where used.';

// ---- shared GLSL ------------------------------------------------------------------------------------------------
const NOISE = /* glsl */`
float hzH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hzN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hzH(i), hzH(i + vec2(1.0, 0.0)), f.x), mix(hzH(i + vec2(0.0, 1.0)), hzH(i + vec2(1.0, 1.0)), f.x), f.y); }
float hzF(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < HZ_OCT; i++) { s += a * hzN(p); p = p * 2.03 + 17.3; a *= 0.5; } return s; }
`;

/** GLSL for the ground and building materials. Adds the tile break-up at the edge of the rendered world.
 *  Needs: uniform uHzRadius (metres, use hz.edgeUniforms.uHzRadius so the value is shared), and the world xz of the fragment.
 *  Fragment shader: paste it before main(), then, after lighting and before tone mapping, call
 *      hzApply(gl_FragColor.rgb, worldPos.xz);
 *  hzApply discards tiles that are fully gone (they are redrawn by horizon.js as lifted white tiles dissolving into light)
 *  and whitens the tiles near the edge. Tiles are 40 m squares aligned to the world; each tile has its own random offset
 *  of up to 220 m, so the boundary breaks up into a ragged field of squares and not a circle.
 *  hz.patchMaterial(shader) does all of this for a standard three.js material (it needs a varying vHzXZ, added for you). */
const EDGE_COMMON = /* glsl */`
// ---- horizon.js ground edge (tile break-up) ----
uniform float uHzRadius; uniform vec3 uHzIsle; // round 41: a village further out is an island of its own in the mist: x, z, radius (0: none)
#define HZ_TILE 40.0
float hzCellHash(vec2 c){ return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
// 0 = solid ground .. 1 = tile gone. Whitening begins 260 m inside the edge.
const vec3 HZ_HAZE = vec3(0.640, 0.765, 0.900);
float hzVN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hzCellHash(i), hzCellHash(i + vec2(1.0, 0.0)), f.x), mix(hzCellHash(i + vec2(0.0, 1.0)), hzCellHash(i + vec2(1.0, 1.0)), f.x), f.y); }
float hzCloud(vec2 xz, float t){ vec2 q = xz * 0.00135 + vec2(t * 0.0045, t * 0.0018); float n = hzVN(q) * 0.64 + hzVN(q * 2.3 + 7.0) * 0.26 + hzVN(q * 5.1 + 3.0) * 0.10; return 1.0 - 0.30 * smoothstep(0.58, 0.76, n); } // shadow of drifting clouds, 1 = sun
uniform float uHzFocus;
float hzFog(float d){ return 1.0 - exp(-pow(max(0.0, d - uHzFocus) / 7500.0, 1.4)); } // starts behind the place one looks at: zooming out does not grey the city
float hzIsle(vec2 c){ return uHzIsle.z < 1.0 ? 1.0e4 : length(c - uHzIsle.xy) + hzCellHash(c) * 130.0 - uHzIsle.z; }
float hzEdge(vec2 xz){ vec2 c = (floor(xz / HZ_TILE) + 0.5) * HZ_TILE; float d = length(c) + hzCellHash(c) * 220.0 - uHzRadius; if (uHzRadius > 1600.0) { /* film edition: where the model ends the land fades into mist along an uneven line; the mosaic of white squares belongs to the opening only */ float ds = length(xz) + (hzVN(xz * 0.004) + 0.5 * hzVN(xz * 0.013) - 0.75) * 260.0 - uHzRadius; return min(smoothstep(-320.0, 30.0, ds), smoothstep(-190.0, 20.0, uHzIsle.z < 1.0 ? 1.0e4 : length(xz - uHzIsle.xy) + hzVN(xz * 0.011) * 130.0 - uHzIsle.z)); } return min(smoothstep(-260.0, 40.0, d), smoothstep(-150.0, 30.0, hzIsle(c))); }
`;
// the plain as light reaching the eye (linear): stubble, red-brown ploughland, green corn, olive groves; p = world xz
const PLAIN = /* glsl */`
float plH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float plN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(plH(i), plH(i + vec2(1.0, 0.0)), f.x), mix(plH(i + vec2(0.0, 1.0)), plH(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 plainLit(vec2 p, float px){
  vec2 w = p + 70.0 * vec2(plN(p * 0.0045), plN(p * 0.0045 + 7.0));
  vec2 reg = floor(w / 620.0); float ra = plH(reg + 3.0) * 3.14159; mat2 R = mat2(cos(ra), -sin(ra), sin(ra), cos(ra));
  vec2 q = R * w / vec2(120.0, 62.0); vec2 c = floor(q); float h = plH(c + reg * 7.0), h2 = plH(c + 4.0);
  vec3 dry = vec3(0.50, 0.40, 0.235), stub = vec3(0.58, 0.47, 0.27), plo = vec3(0.34, 0.225, 0.13), corn = vec3(0.27, 0.30, 0.12), oliv = vec3(0.27, 0.27, 0.15);
  vec3 a = h < 0.30 ? stub : h < 0.52 ? dry : h < 0.74 ? plo : h < 0.90 ? corn : oliv;
  a *= 0.88 + 0.24 * h2;
  vec2 ce = abs(fract(q) - 0.5); float bd = max(ce.x, ce.y);
  float near_ = 1.0 - smoothstep(6.0, 26.0, px);
  a = mix(a, a * 0.80, smoothstep(0.465, 0.49, bd) * near_);
  float tr = step(0.86, plN(p * 0.085)) * step(h, 0.97) + step(0.5, step(0.90, h)) * step(0.52, plN(p * 0.16)); // carobs and olives as dark dots
  float far_ = smoothstep(0.5, 1.6, px); // the dark dots are trees seen from far; from near they looked like camouflage (the real trees stand there anyway)
  a = mix(a, vec3(0.10, 0.125, 0.055), min(tr, 1.0) * 0.8 * near_ * far_);
  { float nr = 1.0 - smoothstep(0.05, 0.45, px); if (nr > 0.0) { float fur = sin(q.y * 62.0 * 2.2 + 1.5 * plN(p * 0.12)) * 0.5 + 0.5, tuft = plN(p * 1.7) * 0.6 + plN(p * 4.3) * 0.4; a *= 1.0 + nr * ((h > 0.52 && h < 0.90 ? 0.30 : 0.12) * (fur - 0.5) + 0.34 * (tuft - 0.5) + 0.22 * (plN(p * 0.21) - 0.5)); } }
  a = mix(a, vec3(0.43, 0.35, 0.21), 0.14 + (1.0 - near_) * 0.40); // round 22: calmer fields, they flickered while the camera moved
  { float nat = plN(p * 0.004 + 2.0) * 0.6 + plN(p * 0.013) * 0.4; vec3 wild = mix(vec3(0.50, 0.40, 0.24), vec3(0.34, 0.33, 0.17), smoothstep(0.42, 0.72, nat)); wild = mix(wild, vec3(0.11, 0.135, 0.06), step(0.83, plN(p * 0.09 + 9.0)) * 0.75 * near_ * far_); a = mix(wild, a, 0.10 + 0.90 * smoothstep(-1400.0, 1250.0, uYear)); } // scrub and steppe before the fields: ploughed land spreads over the centuries (an illustration)
  a *= 0.84 + 0.32 * plN(p * 0.0017 + 5.0);
  return a * 1.18;
}
`;
import { knownAt } from './isles.js?v=2612222241';
export const groundEdgeGLSL = EDGE_COMMON + '#ifdef GROUND\n' + PLAIN + '\n#endif\n' + /* glsl */`
// fragment shaders only (discard is illegal in vertex shaders)
void hzApply(inout vec3 rgb, vec2 xz){
  float e = hzEdge(xz); if (uHzRadius > 1600.0) { e = 0.0;
  #if defined(GROUND)
  if (length(xz) > uHzRadius - 2.0) discard;
  #elif defined(SIM_ROAD)
  if (hzEdge(xz) > 0.85) discard;
  #else
  if (length(xz) > 2980.0 && hzIsle(xz) > -20.0) discard; // a village in the mist is there only while its island is open
  #endif
  } else if (e > 0.999) discard;
  #ifdef GROUND
  if (uHzRadius > 1600.0) { float tr_ = uYear < 1192.0 ? mix(230.0, 330.0, clamp((uYear - 900.0) / 290.0, 0.0, 1.0)) : uYear < 1567.0 ? mix(430.0, 1050.0, clamp((uYear - 1192.0) / 183.0, 0.0, 1.0)) : 1120.0; float k_ = smoothstep(min(uHzRadius - 700.0, tr_), min(uHzRadius - 260.0, tr_ + 330.0), length(xz) + 90.0 * (plN(xz * 0.006) - 0.5)); if (k_ > 0.0) rgb = mix(rgb, plainLit(xz, gPX) * mix(0.73, 1.0, (hzCloud(xz, uTime) - 0.70) / 0.30), k_); } // the fields run on without a seam
  #endif
  if (uHzRadius < 1600.0) { // only while the opening builds the city: squares of light at its edge
    vec2 f = fract(xz / HZ_TILE); float rim = 1.0 - smoothstep(0.0, 0.06, min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y)));
    rgb = mix(rgb, vec3(0.88, 1.0, 1.2), e * e * 0.92 + rim * e * 0.3);
  }
  rgb = mix(rgb, HZ_HAZE, hzFog(length(vec3(xz.x - cameraPosition.x, cameraPosition.y, xz.y - cameraPosition.z))));
}
`;

const SKY_VS = /* glsl */`
varying vec3 vD;
void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = vec4(p.xy, p.w * 0.9999, p.w); }`;
const SKY_FS = /* glsl */`
#define HZ_OCT 5
uniform vec3 uSun, uZen, uMid, uHaze, uWarm; uniform float uTime, uCover;
varying vec3 vD;
${NOISE}
void main(){
  vec3 d = normalize(vD); float up = d.y; float t = clamp(up, 0.0, 1.0);
  float sd = max(dot(d, uSun), 0.0);
  vec3 c = mix(uHaze, uMid, smoothstep(0.0, 0.20, t));
  c = mix(c, uZen, smoothstep(0.10, 0.80, pow(t, 0.8)));
  float gl = (pow(sd, 6.0) * 0.45 + pow(sd, 50.0) * 0.5) * (1.0 - 0.5 * smoothstep(0.0, 0.5, t));
  c = mix(c, uWarm * 1.05, min(gl, 0.75));
  c += vec3(1.0, 0.93, 0.8) * smoothstep(0.99990, 0.99997, sd) * 3.0;
  if (up > 0.0) {
    vec2 p = d.xz / (up + 0.14) * 0.85 + vec2(uTime * 0.004, uTime * 0.0015);
    float f = hzF(p * 0.9);
    float cov = 0.52 - 0.10 * uCover;
    float dens = smoothstep(cov, cov + 0.28, f);
    vec2 sp = normalize(uSun.xz + 1e-4) * 0.10;
    float f2 = hzF((p + sp) * 0.9);
    float lit = clamp(0.55 + (f - f2) * 5.0, 0.0, 1.0);
    vec3 cc = mix(vec3(0.60, 0.67, 0.78), vec3(1.0, 0.97, 0.92), lit);
    cc = mix(cc, vec3(1.0, 0.86, 0.68), pow(sd, 6.0) * 0.5 * lit);
    cc *= 1.0 - 0.18 * smoothstep(0.6, 1.0, dens) * (1.0 - lit);
    float hfade = smoothstep(0.01, 0.20, up);
    c = mix(c, cc, dens * hfade * 0.92);
  }
  // overcast: a grey, heavy cloud deck (era changes and the void look)
  float deck = hzF(d.xz / (abs(up) + 0.25) * 1.2 + uTime * 0.003);
  vec3 g = mix(vec3(0.44, 0.49, 0.56), vec3(0.80, 0.84, 0.90), smoothstep(0.25, 0.85, deck));
  g = mix(g, uHaze * 1.05, 1.0 - smoothstep(0.0, 0.25, up));
  c = mix(c, g, uCover * 0.8);
  if (up < 0.0) c = mix(c, uHaze, smoothstep(0.0, -0.02, up));
  c = max(c, 0.0);
  c += (hzH(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const MTN_VS = /* glsl */`
uniform float uK; attribute float aH; varying vec3 vN; varying vec3 vW; varying float vH;
void main(){
  vN = normal; vW = position; vH = aH;
  vec3 p = cameraPosition + (position - cameraPosition) * uK;     // shrink about the camera: same angles, fits the far plane
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const MTN_FS = /* glsl */`
#define HZ_OCT 3
uniform vec3 uSun, uHaze, uSunCol; uniform float uCover, uNear; varying vec3 vN; varying vec3 vW; varying float vH;
${NOISE}
void main(){
  vec3 n = normalize(vN);
  { // fine relief: gullies and ridge texture from noise gradients, stronger on slopes (real DEM is 125 m; this adds the missing small scale)
    float e = 40.0; vec2 q = vW.xz * 0.0045;
    float b0 = hzN(q), bx = hzN(q + vec2(0.04, 0.0)), bz = hzN(q + vec2(0.0, 0.04));
    float q2 = hzN(vW.xz * 0.013), q2x = hzN(vW.xz * 0.013 + vec2(0.05, 0.0)), q2z = hzN(vW.xz * 0.013 + vec2(0.0, 0.05));
    vec2 gr = vec2(bx - b0, bz - b0) * 6.0 + vec2(q2x - q2, q2z - q2) * 3.0;
    float k = 0.35 + 2.2 * (1.0 - n.y);
    n = normalize(n + vec3(gr.x, 0.0, gr.y) * k);
  }
  vec3 toC = vW - cameraPosition; float dist = length(toC.xz);
  float sea = 1.0 - smoothstep(0.5, 8.0, vH);
  float slope = 1.0 - n.y;
  // rock and scrub: pale limestone on steep faces (Pentadaktylos), olive scrub and dry grass lower down, pines high up on Troodos
  float nz = hzF(vW.xz * 0.0007) * 0.7 + hzN(vW.xz * 0.004) * 0.3;
  vec3 scrub = mix(vec3(0.20, 0.23, 0.14), vec3(0.32, 0.30, 0.20), nz);
  vec3 pine = vec3(0.17, 0.25, 0.16);
  vec3 rock = mix(vec3(0.40, 0.40, 0.40), vec3(0.56, 0.54, 0.51), nz);
  vec3 alb = mix(scrub, pine, smoothstep(900.0, 1500.0, vH) * 0.8);
  alb = mix(alb, rock, smoothstep(0.10, 0.30, slope));
  // light: soft, wrapped diffuse from the sun, plus sky fill; ridges read from the slope against the sun
  float ndl = dot(n, normalize(uSun));
  float lit = clamp(ndl * 0.8 + 0.3, 0.0, 1.0); lit *= lit;
  vec3 col = alb * (vec3(0.22, 0.29, 0.42) + uSunCol * lit * 0.95);
  col *= 0.82 + 0.36 * hzN(vW.xz * 0.0016);
  // sea: deep Mediterranean blue with a glint towards the sun
  vec3 v = normalize(cameraPosition - vW); vec3 r = reflect(-normalize(uSun), vec3(0.0, 1.0, 0.0));
  vec3 seaC = vec3(0.10, 0.30, 0.50) + pow(max(dot(r, v), 0.0), 12.0) * vec3(0.9, 0.8, 0.6);
  col = mix(col, seaC, sea);
  // aerial perspective: bluer and paler with distance; low ground sits in a valley haze
  float aerial = 1.0 - exp(-pow(dist / 70000.0, 1.1));
  float lowHaze = (1.0 - smoothstep(-20.0, 260.0, vW.y)) * (0.35 + 0.6 * (1.0 - exp(-dist / 9000.0)));
  float f = clamp(max(aerial * 0.9, lowHaze), 0.0, 1.0);
  vec3 haze = mix(vec3(0.46, 0.61, 0.82), uHaze, smoothstep(0.35, 0.95, f));
  col = mix(col, haze, f);
  col = mix(col, uHaze * 0.85, uCover * 0.55);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const FLOOR_VS = /* glsl */`varying vec3 vW; uniform float uRad; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); w.y = mix(-9.0, -0.25, smoothstep(uRad - 48.0, uRad - 10.0, length(w.xz))); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FLOOR_FS = /* glsl */`
uniform float uTime, uCover, uYear; uniform sampler2D uTown; varying vec3 vW;
${EDGE_COMMON}
${PLAIN}
void main(){
  vec2 p = vW.xz; float e = hzEdge(p); if (e > 0.999) discard; float dist = length(vW - cameraPosition), px = max(length(dFdx(p)), length(dFdy(p)));
  vec3 col = plainLit(p, px);
  { float rl = length(p - vec2(-766.0, 1028.0)), nl = plN(p * 0.028 + 5.0) * 0.6 + plN(p * 0.12) * 0.4; col = mix(col, vec3(0.30, 0.31, 0.12) * (0.8 + 0.4 * plN(p * 0.45)), 0.78 * smoothstep(0.40, 0.60, nl) * (1.0 - smoothstep(430.0, 680.0, rl)) * (1.0 - smoothstep(1905.0, 1945.0, uYear)) * (1.0 - smoothstep(2.0, 14.0, px) * 0.5)); } // round 58: weeds and dry grass round the hill of Ledra
  vec4 tn = texture2D(uTown, vec2(p.x, -p.y) / 11000.0 + 0.5); // r: how built up the ground is, g: the year by which half of it was
  float yr = 1850.0 + tn.g * 180.0, k = smoothstep(yr - 14.0, yr + 14.0, uYear) * smoothstep(0.02, 0.30, tn.r);
  vec3 town = mix(vec3(0.40, 0.36, 0.29), vec3(0.30, 0.30, 0.30), plN(p * 0.02)) * (0.85 + 0.3 * plN(p * 0.06));
  town = mix(town, vec3(0.16, 0.19, 0.08), step(0.70, plN(p * 0.07 + 3.0)) * 0.7 * (1.0 - smoothstep(8.0, 30.0, px)));
  col = mix(col, town, k * 0.9);
  col *= mix(0.73, 1.0, (hzCloud(p, uTime) - 0.70) / 0.30);
  col = mix(col, HZ_HAZE, hzFog(dist));
  { vec2 f2 = fract(p / HZ_TILE); float rim = 1.0 - smoothstep(0.0, 0.06, min(min(f2.x, f2.y), min(1.0 - f2.x, 1.0 - f2.y))); col = mix(col, uHzRadius > 1600.0 ? vec3(1.34, 1.30, 1.22) : vec3(1.45, 1.70, 2.05), e * e * 0.92 + (uHzRadius > 1600.0 ? 0.0 : rim * e * 0.35)); }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// the fog of war: a pale, luminous floor with a faint grid under the cloud
const VOID_VS = /* glsl */`varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const VOID_FS = /* glsl */`
#define HZ_OCT 3
uniform vec3 uHaze; uniform float uTime, uGrid; varying vec3 vW;
${NOISE}
float gridLine(vec2 p, float s){ vec2 q = p / s; vec2 w = fwidth(q) * 1.1 + 0.0001; vec2 g = abs(fract(q - 0.5) - 0.5); vec2 l = clamp(1.0 - g / (w + 0.025), 0.0, 1.0); vec2 wide = smoothstep(0.35, 1.0, w); l = mix(l, vec2(0.10), wide); return max(l.x, l.y); }
void main(){
  float dist = length(vW - cameraPosition); vec2 p = vW.xz;
  float nb = hzF(p * 0.0012 + uTime * 0.002); float nb2 = hzF(p * 0.0061 + 7.3); vec3 col = mix(vec3(0.52, 0.45, 0.33), vec3(0.66, 0.58, 0.43), smoothstep(0.25, 0.75, nb)) * (0.9 + 0.2 * nb2); /* film edition: where the model ends the plain goes on as bare, unmapped earth under a thin dust haze (before: a white void that filled half the picture in the wide views) */
  float fine = gridLine(p, uGrid), big = gridLine(p, uGrid * 5.0), ph = hzH(floor(p / uGrid));
  float pulse = smoothstep(0.82, 1.0, sin(uTime * 0.6 + ph * 40.0) * 0.5 + 0.5) * step(0.7, ph);
  col += (fine + big + pulse) * 0.0;
  col = mix(col, uHaze * vec3(1.75, 1.75, 1.85), (1.0 - exp(-pow(dist / 7000.0, 1.9))) * 0.8);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// the outer town: one simple block per outline of today's map, shown from its (estimated) year
const OUT_VS = /* glsl */`
attribute vec4 iA; attribute vec3 iB; // x, z, long, short | turn, height, year
uniform float uYear, uRad; varying vec3 vN; varying vec3 vC; varying float vH; varying float vD; varying vec2 vF; varying float vTop; varying vec2 vXZ;
${EDGE_COMMON}
float oh(float n){ return fract(sin(n * 91.7) * 43758.5453); }
void main(){
  float s = sin(iB.x), c = cos(iB.x); vec3 p = vec3(position.x * iA.z, (position.y + 0.5) * iB.y, position.z * iA.w);
  vec3 w = vec3(p.x * c + p.z * s + iA.x, p.y - 0.3, -p.x * s + p.z * c + iA.y);
  vN = vec3(normal.x * c + normal.z * s, normal.y, -normal.x * s + normal.z * c); vTop = step(0.5, normal.y);
  float id = iA.x * 1.37 + iA.y * 2.11, h = oh(id), h2 = oh(id + 3.0);
  vec3 wall = h < 0.4 ? vec3(0.72, 0.68, 0.58) : h < 0.7 ? vec3(0.64, 0.56, 0.40) : h < 0.9 ? vec3(0.52, 0.50, 0.46) : vec3(0.58, 0.43, 0.30);
  vec3 roof = iB.y < 8.0 && h2 < 0.36 ? vec3(0.42, 0.18, 0.09) : h2 < 0.7 ? vec3(0.56, 0.54, 0.49) : vec3(0.40, 0.385, 0.36);
  if (iB.z < 1900.0) { wall = vec3(0.50, 0.39, 0.25); roof = vec3(0.47, 0.36, 0.22); }
  vC = mix(wall, roof, vTop); vH = p.y; vF = vec2(abs(normal.x) > 0.5 ? p.z : p.x, p.y);
  float up = clamp((uYear - iB.z) / 3.0, 0.0, 1.0); w.y = mix(-12.0, w.y, up);
  vXZ = w.xz; vD = length(w - cameraPosition); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  if (up <= 0.0 || uRad < 1600.0 || hzEdge(vec2(iA.x, iA.y)) > 0.55) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const OUT_FS = /* glsl */`
uniform vec3 uSun; uniform float uTime; varying vec3 vN; varying vec3 vC; varying float vH; varying float vD; varying vec2 vF; varying float vTop; varying vec2 vXZ;
${EDGE_COMMON}
void main(){
  float ndl = max(dot(vN, uSun), 0.0); vec3 alb = vC;
  float w = max(length(dFdx(vF)), length(dFdy(vF))), l = smoothstep(1.3, 0.4, w);
  float win = (1.0 - smoothstep(0.75, 0.95, abs(fract(vF.x / 3.1) - 0.5) * 3.1)) * (1.0 - smoothstep(0.65, 0.85, abs(fract(vF.y / 3.1) - 0.55) * 3.1));
  alb = mix(alb, vec3(0.13, 0.16, 0.19), (1.0 - vTop) * mix(0.26, win * 0.85, l));
  float ao = mix(mix(0.55, 1.0, smoothstep(0.0, 7.0, vH)), 1.0, vTop);
  vec3 col = alb * (vec3(1.85, 1.66, 1.38) * ndl * hzCloud(vXZ, uTime) + mix(vec3(0.40, 0.36, 0.30), vec3(0.36, 0.43, 0.54), vN.y * 0.5 + 0.5) * ao);
  col = mix(col, HZ_HAZE, hzFog(vD));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// edge tiles: instanced boxes at the cells the ground shader discards, lifted, white, dissolving outward
const TILE_VS = /* glsl */`
${EDGE_COMMON}
uniform float uTime; attribute vec2 aCell; varying float vA; varying float vTop; varying vec2 vUv; varying float vSide; varying float vD; varying float vG; varying float vTall;
void main(){
  vec2 c = (aCell + 0.5) * HZ_TILE; float h = hzCellHash(c); float h2 = hzCellHash(c + 7.7);
  float d = min(length(c) + h * 220.0 - uHzRadius, hzIsle(c));
  float on = step(40.0, d) * step(uHzRadius, 1600.0); /* film edition: no white boxes at the edge once the town stands */
  float far = smoothstep(60.0, 1100.0, d);
  float lift = (0.4 + 2.6 * h2) * smoothstep(40.0, 260.0, d) * (1.0 - 0.5 * far) + sin(uTime * 0.7 + h * 30.0) * 0.25 * far;
  vec3 p = position; p.xz *= 0.96; float tall = pow(smoothstep(0.5, 1.0, h2), 1.6) * 70.0 * (1.0 - smoothstep(250.0, 1100.0, d)) * smoothstep(40.0, 140.0, d);
  vG = position.y + 0.5; vTall = tall;
  p.y = (p.y + 0.5) * (0.8 + 1.2 * h2 + tall) + lift - 0.2;
  p.xz += c;
  vA = on * (1.0 - far) * step(smoothstep(250.0, 1100.0, d) * 0.9, h2) ;
  vTop = step(0.5, normal.y); vSide = 1.0 - vTop; vUv = uv; vD = far;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  if (vA <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const TILE_FS = /* glsl */`
varying float vA; varying float vTop; varying vec2 vUv; varying float vSide; varying float vD; varying float vG; varying float vTall;
void main(){
  float rim = 1.0 - smoothstep(0.0, 0.07, min(min(vUv.x, vUv.y), min(1.0 - vUv.x, 1.0 - vUv.y)));
  vec3 c = mix(mix(vec3(0.40, 0.60, 0.92), vec3(0.75, 0.90, 1.15), vG), vec3(1.05, 1.14, 1.25), vTop);
  c += vec3(0.25, 0.4, 0.6) * rim * vTop * 0.5;
  c = mix(c, vec3(1.25), vD * 0.4);
  float tl = smoothstep(2.0, 40.0, vTall);
  float edgeGlow = 1.0 - smoothstep(0.0, 0.05, min(vUv.x, 1.0 - vUv.x)); c += vec3(0.5, 0.8, 1.2) * edgeGlow * vSide * 0.6;
  gl_FragColor = vec4(c * 1.7, vA * mix(0.85, (0.35 + 0.5 * vG) * (1.0 - 0.3 * tl), vSide) * mix(1.0, 0.8, tl * vTop));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const MIST_VS = /* glsl */`
attribute vec4 iA;   // angle, radius, y, seed
attribute vec3 iS;   // half width, half height, angular speed
uniform float uTime, uCover, uRad, uThin, uBill, uKeep; uniform vec3 uHzIsle; varying vec2 vUv; varying float vSeed; varying float vFade; varying float vBright; varying float vWy;
void main(){
  vUv = position.xy; vSeed = iA.w;
  float cv = smoothstep(0.0, 1.0, uCover);
  float rr = max(uRad, 0.0) / 1750.0; cv = pow(cv, 1.3);
  float ang = iA.x + uTime * iS.z;
  float r = mix(iA.y * rr, iA.y * rr * 0.12, cv);
  vec3 c = vec3(cos(ang) * r, iA.z * (0.3 + cv * 2.2), -sin(ang) * r);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float bl = max(uBill, cv);
  vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), camUp, bl));
  float hh = mix(iS.y, iS.x * 0.62, bl); c.y += hh * 0.55;
  float breathe = 1.0 + 0.06 * sin(uTime * 0.07 + iA.w * 20.0);
  vec3 w = c + right * position.x * iS.x * breathe * (1.0 + cv * 1.4) + up * position.y * hh * (1.0 + cv * 0.8);
  vWy = w.y; float dcam = length(w - cameraPosition);
  vFade = smoothstep(60.0, 420.0, dcam) * mix(uThin * uKeep, 1.0, cv); if (uHzIsle.z > 1.0) vFade *= smoothstep(uHzIsle.z + iS.x * 0.35, uHzIsle.z + iS.x * 1.05, length(c.xz - uHzIsle.xy)); // round 41: no mist on the island of a village
  vBright = 1.0 - smoothstep(0.0, 1.0, (r - uRad) / 3200.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const MIST_FS = /* glsl */`
#ifndef HZ_OCT
#define HZ_OCT 4
#endif
uniform float uTime, uLayer; uniform vec3 uHaze; varying vec2 vUv; varying float vSeed; varying float vFade; varying float vBright; varying float vWy;
${NOISE}
void main(){
  vec2 q = vUv; float rr = length(q * vec2(0.92, 1.0));
  float mask = 1.0 - smoothstep(0.30, 1.0, rr);
  vec2 np = q * vec2(1.7, 1.1) + vSeed * 37.0 + vec2(uTime * 0.012, -uTime * 0.004);
  float n = hzF(np);
  float a = smoothstep(0.18, 0.85, n * 1.25 * mask + mask * 0.35 - 0.12);
  a *= mask;
  float sh = 0.78 + 0.22 * smoothstep(-0.8, 0.9, q.y) + (n - 0.5) * 0.25;
  vec3 col = mix(vec3(0.66, 0.74, 0.86), vec3(1.0, 1.02, 1.05), vBright) * sh;
  col = mix(col, uHaze, 0.25);
  gl_FragColor = vec4(mix(col * vec3(1.85, 1.95, 2.10), vec3(1.05, 0.96, 0.80), 0.72), a * vFade * mix(0.55, 0.85, vBright) * smoothstep(0.0, 28.0, vWy) * 0.34); /* film edition: thin warm dust, not white cloud */
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const VEIL_VS = /* glsl */`varying vec2 vUv; void main(){ vUv = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const VEIL_FS = /* glsl */`
#ifndef HZ_OCT
#define HZ_OCT 4
#endif
uniform float uTime, uCover, uAspect; uniform vec3 uHaze; varying vec2 vUv;
${NOISE}
void main(){
  vec2 p = vUv * vec2(uAspect, 1.0) * 1.3 + vec2(uTime * 0.02, uTime * 0.01);
  float n = hzF(p) * 0.65 + hzF(p * 2.3 + 11.0) * 0.35;
  float cv = smoothstep(0.0, 1.0, uCover);
  float a = cv * smoothstep(0.05, 0.9, n * 1.3 + cv * 0.35) * 0.9;
  vec3 col = mix(vec3(0.78, 0.86, 0.95), vec3(1.0, 1.02, 1.04), n);
  gl_FragColor = vec4(col * 1.2, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const STREAK_VS = /* glsl */`
attribute vec4 iA; // angle, radial offset, height, width
attribute vec2 iB; // length, seed
uniform float uTime, uRad; varying float vA; varying float vY;
void main(){
  float ang = iA.x + uTime * 0.004 * (0.5 + iB.y);
  float r = max(uRad, 0.0) + iA.y + sin(uTime * 0.2 + iB.y * 30.0) * 8.0;
  vec3 base = vec3(cos(ang) * r, 0.0, -sin(ang) * r);
  vec3 toC = normalize(vec3(cameraPosition.x - base.x, 0.0, cameraPosition.z - base.z) + 1e-5);
  vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), toC));
  float grow = 0.5 + 0.5 * sin(uTime * 0.35 + iB.y * 50.0);
  float h = iB.x * (0.4 + 0.6 * grow);
  vec3 p = base + side * position.x * iA.w + vec3(0.0, (position.y * 0.5 + 0.5) * h + iA.z, 0.0);
  vY = position.y * 0.5 + 0.5;
  vA = (1.0 - smoothstep(0.0, 500.0, abs(iA.y))) * (0.35 + 0.65 * grow) * smoothstep(80.0, 600.0, length(p - cameraPosition));
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const STREAK_FS = /* glsl */`varying float vA; varying float vY;
void main(){ float a = vA * sin(vY * 3.14159) * 0.32; gl_FragColor = vec4(vec3(0.85, 0.95, 1.2) * a, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const PART_VS = /* glsl */`
attribute vec4 iA; // angle, radial offset, height, seed
uniform float uTime, uRad, uPx; varying float vA;
void main(){
  float ang = iA.x + uTime * 0.003 * (0.5 + iA.w);
  float r = max(uRad, 0.0) + iA.y + sin(uTime * 0.15 + iA.w * 40.0) * 20.0;
  float y = mod(iA.z + uTime * (3.0 + iA.w * 5.0), 220.0);
  vec3 p = vec3(cos(ang) * r, y, -sin(ang) * r);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uPx * (2.0 + 2.0 * iA.w) * 60.0 / max(-mv.z, 1.0), 1.5, 6.0 * uPx);
  vA = (1.0 - smoothstep(0.0, 600.0, abs(iA.y))) * sin(3.14159 * y / 220.0) * (0.4 + 0.6 * iA.w);
}`;
const PART_FS = /* glsl */`varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = (1.0 - smoothstep(0.0, 1.0, r)); a *= a * vA; gl_FragColor = vec4(vec3(0.9, 0.97, 1.2) * a, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ---- helpers --------------------------------------------------------------------------------------------------
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function decodeHeights(b64) {
  const bin = atob(b64); const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new Uint16Array(u8.buffer);
}

function buildMountainGeometry(THREE, J, relief, step) {
  const AZ = J.azSteps, NR = J.nRings, H = decodeHeights(J.heights), R = 6371000, h0 = J.h0;
  const azs = [], rs = [];
  for (let a = 0; a <= AZ; a += step.az) azs.push(Math.min(a, AZ));
  if (azs[azs.length - 1] !== AZ) azs.push(AZ);
  for (let k = 0; k < NR; k += step.ring) rs.push(k);
  if (rs[rs.length - 1] !== NR - 1) rs.push(NR - 1);
  const na = azs.length, nr = rs.length, pos = new Float32Array(na * nr * 3), hh = new Float32Array(na * nr), nor = new Float32Array(na * nr * 3);
  for (let i = 0; i < na; i++) {
    const a = azs[i], th = a * J.azStepDeg * Math.PI / 180, s = Math.sin(th), c = Math.cos(th);
    for (let j = 0; j < nr; j++) {
      const r = J.rings[rs[j]], h = H[(a % AZ) * NR + rs[j]] / 4, d = h - h0, y = (d > 0 ? d * relief : d) - r * r / (2 * R);
      const o = (i * nr + j); pos[o * 3] = r * s; pos[o * 3 + 1] = y; pos[o * 3 + 2] = -r * c; hh[o] = h;
    }
  }
  for (let i = 0; i < na; i++) for (let j = 0; j < nr; j++) { // normals from neighbouring vertices
    const ia = Math.max(i - 2, 0), ib = Math.min(i + 2, na - 1), ja = Math.max(j - 2, 0), jb = Math.min(j + 2, nr - 1);
    const A = (ib * nr + j) * 3, B = (ia * nr + j) * 3, C = (i * nr + jb) * 3, D = (i * nr + ja) * 3;
    const ax = pos[A] - pos[B], ay = pos[A + 1] - pos[B + 1], az = pos[A + 2] - pos[B + 2], bx = pos[C] - pos[D], by = pos[C + 1] - pos[D + 1], bz = pos[C + 2] - pos[D + 2];
    // along-azimuth (a) x along-ring (b); choose the sign so the normal points up
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const l = Math.hypot(nx, ny, nz) || 1; const o = (i * nr + j) * 3; nor[o] = nx / l; nor[o + 1] = ny / l; nor[o + 2] = nz / l;
  }
  const idx = new Uint32Array((na - 1) * (nr - 1) * 6); let q = 0;
  for (let j = nr - 2; j >= 0; j--) for (let i = 0; i < na - 1; i++) { // far rings first: painter order (the mountains are drawn without a depth test)
    const a = i * nr + j, b = (i + 1) * nr + j, c = (i + 1) * nr + j + 1, d = i * nr + j + 1;
    idx[q++] = a; idx[q++] = b; idx[q++] = c; idx[q++] = a; idx[q++] = c; idx[q++] = d;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aH', new THREE.BufferAttribute(hh, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  return g;
}

function instancedQuad(THREE, geo, n, attrs) {
  const g = new THREE.InstancedBufferGeometry(); g.index = geo.index;
  for (const k of Object.keys(geo.attributes)) g.setAttribute(k, geo.attributes[k]);
  for (const [name, arr, size] of attrs) g.setAttribute(name, new THREE.InstancedBufferAttribute(arr, size));
  g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  return g;
}

/** createHorizon: see the header. Extra options: dataUrl (horizon.json), relief (vertical exaggeration of the mountains; default 1 = true height, keep it: the project promises real history and real terrain). */
export async function createHorizon({ THREE, scene, renderer, sunDirection, radius = 1750, quality = 'high', uYear, dataUrl, relief = 1, skip = [] }) {
  const low = quality === 'low';
  const url = dataUrl || new URL('../data/horizon.json', import.meta.url).href;
  const J = await (await fetch(url)).json();
  const sun = sunDirection.clone().normalize();
  const col = (h) => new THREE.Color(h);
  const HAZE = new THREE.Color(0.640, 0.765, 0.900);
  const shared = {
    uTime: { value: 0 }, uCover: { value: 0 }, uRad: { value: radius }, uThin: { value: 1 }, uBill: { value: 0 },
  };
  const edgeUniforms = { uHzRadius: { value: radius }, uHzFocus: { value: 900 } };
  const FAR_R = 3050, fogR = (R) => { const k = Math.min(1, Math.max(0, (R - 1500) / 250)); return R + (FAR_R - 1750) * k * k * (3 - 2 * k); }; // where the known land ends; grows with the city in the opening
  const fog = { value: fogR(radius) }, isle = { value: new THREE.Vector3(0, 0, 0) }, farU = { uHzRadius: fog, uHzFocus: edgeUniforms.uHzFocus, uHzIsle: isle }; edgeUniforms.uHzIsle = isle;
  const group = new THREE.Group(); group.name = 'horizon'; scene.add(group);
  const objs = []; const add = (o, ro) => { o.renderOrder = ro; o.frustumCulled = false; group.add(o); objs.push(o); return o; };
  const defs = (oct) => ({ HZ_OCT: oct });
  const mat = (o) => new THREE.ShaderMaterial(Object.assign({ fog: false, toneMapped: true }, o));

  // 1. sky dome
  const skyMat = mat({
    vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthTest: false, depthWrite: false,
    uniforms: { uSun: { value: sun }, uZen: { value: col('#1a55b4') }, uMid: { value: col('#5fa0e6') }, uHaze: { value: HAZE }, uWarm: { value: col('#ffb870') }, uTime: shared.uTime, uCover: shared.uCover },
  });
  add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), skyMat), -100);

  // 2. real mountains
  const step = low ? { az: 2, ring: 3 } : { az: 1, ring: 3 };
  const mGeo = buildMountainGeometry(THREE, J, relief, step);
  const mMat = mat({
    vertexShader: MTN_VS, fragmentShader: MTN_FS, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uK: { value: 0.12 }, uSun: { value: sun }, uHaze: { value: HAZE }, uSunCol: { value: col('#ffe2b8') }, uCover: shared.uCover },
  });
  add(new THREE.Mesh(mGeo, mMat), -90);

  // 3. the plain, and the outer town on it
  const townTex = (() => { const n = 128, d = new Uint8Array(n * n * 4); const t = new THREE.DataTexture(d, n, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
  const floorGeo = (() => { // round 22: rings at chosen distances: the plain begins where the detailed ground ends and never lies under it
    const R = [1640, 1700, 1742, 1790, 2000, 2250, 2500, 2750, 3000, 3250, 3500, 3800, 4150, 4550, 5000, 5200], N = 128, pos = [], idx = []; for (const r of R) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < N; i++) { const a = k * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); return q; })();
  const floorMat = mat({ vertexShader: FLOOR_VS, fragmentShader: FLOOR_FS, uniforms: { uHzRadius: fog, uHzIsle: isle, uHzFocus: edgeUniforms.uHzFocus, uTime: shared.uTime, uCover: shared.uCover, uYear, uRad: shared.uRad, uTown: { value: townTex } }, extensions: { derivatives: true } });
  add(new THREE.Mesh(floorGeo, floorMat), -50);
  { const v = add(new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000).rotateX(-Math.PI / 2), mat({ vertexShader: VOID_VS, fragmentShader: VOID_FS, uniforms: { uHaze: { value: HAZE }, uTime: shared.uTime, uGrid: { value: 40 } }, extensions: { derivatives: true } })), -55); v.position.y = -14; }
  let outer = null, outerAll = 0, showTo = null;
  fetch(new URL('../data/outskirts.bin', import.meta.url).href).then((r) => (r.ok ? r.arrayBuffer() : null)).then((buf) => {
    if (!buf) return; let a = new Int16Array(buf); { const KEEP = [[-1518, -2120, 62], [289, -2532, 12], [300, -2435, 12], [-1932, 671, 72], [710, -1716, 16]].concat(skip), o = []; for (let i = 0; i + 6 < a.length; i += 7) if (!KEEP.some((q) => Math.hypot(a[i] - q[0], a[i + 1] - q[1]) < q[2])) for (let j = 0; j < 7; j++) o.push(a[i + j]); a = new Int16Array(o); } /* round 32: no plain boxes where city/plans.js draws the real institution */ const n = Math.floor(a.length / 7), A = new Float32Array(n * 4), Bb = new Float32Array(n * 3), G = 128, dens = new Float32Array(G * G), yr = new Float32Array(G * G);
    for (let i = 0; i < n; i++) {
      const x = a[i * 7], y = a[i * 7 + 1], L = a[i * 7 + 2] / 10, W = a[i * 7 + 3] / 10; A[i * 4] = x; A[i * 4 + 1] = -y; A[i * 4 + 2] = L; A[i * 4 + 3] = W; Bb[i * 3] = a[i * 7 + 4] / 10000; Bb[i * 3 + 1] = a[i * 7 + 5] / 10; Bb[i * 3 + 2] = a[i * 7 + 6];
      const gx = Math.floor((x / 11000 + 0.5) * G), gy = Math.floor((y / 11000 + 0.5) * G); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const q = (gy + dy) * G + gx + dx; if (gx + dx < 0 || gy + dy < 0 || gx + dx >= G || gy + dy >= G) continue; const w = L * W * (dx || dy ? 0.35 : 1); dens[q] += w; yr[q] += w * Bb[i * 3 + 2]; }
    }
    const d = townTex.image.data; for (let q = 0; q < G * G; q++) { d[q * 4] = Math.min(255, dens[q] / 7400 / 2.2 * 255 * 1.6); d[q * 4 + 1] = dens[q] ? Math.max(0, Math.min(255, (yr[q] / dens[q] - 1850) / 180 * 255)) : 255; d[q * 4 + 3] = 255; } townTex.needsUpdate = true;
    const bx = new THREE.BoxGeometry(1, 1, 1), ix = Array.from(bx.index.array).filter((v, i, arr) => { const t = Math.floor(i / 3) * 3; return bx.attributes.normal.getY(arr[t]) > -0.5; }); bx.setIndex(ix); // no undersides
    const g = instancedQuad(THREE, bx, n, [['iA', A, 4], ['iB', Bb, 3]]); outerAll = n; { let m = 0; const D = new Float32Array(n); for (let i = 0; i < n; i++) D[i] = Math.hypot(a[i * 7], a[i * 7 + 1]); showTo = (R) => { let lo = 0, hi = n; while (lo < hi) { const q = (lo + hi) >> 1; if (D[q] < R + 60) lo = q + 1; else hi = q; } g.instanceCount = low && R < FAR_R + 100 ? Math.min(lo, 9000) : lo; }; showTo(FAR_R); void m; } // sorted by distance: what lies in the fog is not drawn
    outer = add(new THREE.Mesh(g, mat({ vertexShader: OUT_VS, fragmentShader: OUT_FS, uniforms: { uYear, uTime: shared.uTime, uHzRadius: fog, uHzIsle: isle, uHzFocus: edgeUniforms.uHzFocus, uRad: shared.uRad, uSun: { value: sun } } })), -40); outer.material.depthWrite = true;
  }).catch(() => {});

  // 4. edge tiles (instanced boxes), rebuilt when the radius changes
  const TILEMAX = low ? 10000 : 17000;
  const box = new THREE.BoxGeometry(40, 1, 40);
  const cellArr = new Float32Array(TILEMAX * 2);
  const tileGeo = instancedQuad(THREE, box, 0, [['aCell', cellArr, 2]]);
  const tileMat = mat({ vertexShader: TILE_VS, fragmentShader: TILE_FS, transparent: true, depthWrite: false, uniforms: Object.assign({ uTime: shared.uTime }, farU) });
  const tileMesh = add(new THREE.Mesh(tileGeo, tileMat), 5);
  let builtR = -1e9;
  function rebuildTiles(R) {
    builtR = R; const S = 40, lo = Math.max(R - 200, 0), hi = R + (low ? 450 : R > 2000 ? 620 : 1140); let n = 0;
    const m = Math.ceil(Math.max(hi, isle.value.z > 0 ? Math.hypot(isle.value.x, isle.value.y) + 1000 : 0) / S) + 1;
    for (let i = -m; i <= m && n < TILEMAX; i++) for (let j = -m; j <= m && n < TILEMAX; j++) {
      const cx = (i + 0.5) * S, cz = (j + 0.5) * S, r = Math.hypot(cx, cz);
      if ((r < lo || r > hi) && !(isle.value.z > 0 && Math.hypot(cx - isle.value.x, cz - isle.value.y) < 1000)) continue; cellArr[n * 2] = i; cellArr[n * 2 + 1] = j; n++;
    }
    tileGeo.instanceCount = n; tileGeo.attributes.aCell.needsUpdate = true; stats_.tiles = n;
  }

  // 5. mist: three layers of large camera-facing noise sprites, far layer drawn first
  const quad = new THREE.PlaneGeometry(2, 2);
  const layers = [
    { n: 54, r0: 2000, r1: 5200, hw: [900, 1500], hh: [70, 95], y: 28, w: 0.0016, order: 10 },
    { n: 44, r0: 900, r1: 2400, hw: [650, 1100], hh: [48, 70], y: 20, w: 0.0022, order: 11 },
    { n: 34, r0: 80, r1: 700, hw: [450, 800], hh: [34, 52], y: 14, w: 0.003, order: 12 },
  ];
  const mistMats = [], mistMeshes = [];
  layers.forEach((L, li) => {
    const n = Math.round(L.n * (low ? 0.5 : 1)), rnd = rng(1000 + li * 77), A = new Float32Array(n * 4), S = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      A[i * 4] = ((i + rnd() * 0.8) / n) * Math.PI * 2; A[i * 4 + 1] = radius + L.r0 + (L.r1 - L.r0) * rnd(); // radius is stored relative: shader scales by uRad/1750 (so keep 1750-based)
      A[i * 4 + 1] = 1750 + L.r0 + (L.r1 - L.r0) * rnd(); A[i * 4 + 2] = L.y * (0.5 + rnd());
      A[i * 4 + 3] = rnd(); S[i * 3] = L.hw[0] + (L.hw[1] - L.hw[0]) * rnd(); S[i * 3 + 1] = L.hh[0] + (L.hh[1] - L.hh[0]) * rnd(); S[i * 3 + 2] = L.w * (0.6 + 0.8 * rnd()) * (i % 2 ? 1 : -1);
    }
    const g = instancedQuad(THREE, quad, n, [['iA', A, 4], ['iS', S, 3]]);
    const m = mat({ vertexShader: MIST_VS, fragmentShader: MIST_FS, transparent: true, depthWrite: false, defines: defs(low ? 3 : 4), uniforms: { uTime: shared.uTime, uCover: shared.uCover, uRad: fog, uHzIsle: isle, uThin: shared.uThin, uBill: shared.uBill, uKeep: { value: li === 2 ? 0.8 : 0.9 }, uLayer: { value: li }, uHaze: { value: HAZE } } });
    mistMats.push(m); mistMeshes.push(add(new THREE.Mesh(g, m), L.order));
  });

  // 6. veil (cover): a screen-space mist sheet
  const veilMat = mat({ vertexShader: VEIL_VS, fragmentShader: VEIL_FS, transparent: true, depthTest: false, depthWrite: false, defines: defs(low ? 3 : 4), uniforms: { uTime: shared.uTime, uCover: shared.uCover, uAspect: { value: 1.6 }, uHaze: { value: HAZE } } });
  const veil = add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veilMat), 1000); veil.visible = false;

  // 7. light streaks and 8. particles near the boundary
  const sn = low ? 40 : 80, srnd = rng(55), SA = new Float32Array(sn * 4), SB = new Float32Array(sn * 2);
  for (let i = 0; i < sn; i++) { SA[i * 4] = srnd() * Math.PI * 2; SA[i * 4 + 1] = (srnd() - 0.4) * 700; SA[i * 4 + 2] = srnd() * 30; SA[i * 4 + 3] = 0.8 + srnd() * 1.6; SB[i * 2] = 70 + srnd() * 190; SB[i * 2 + 1] = srnd(); }
  const stGeo = instancedQuad(THREE, new THREE.PlaneGeometry(1, 2), sn, [['iA', SA, 4], ['iB', SB, 2]]);
  const stMat = mat({ vertexShader: STREAK_VS, fragmentShader: STREAK_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: shared.uTime, uRad: fog } });
  const streaks = add(new THREE.Mesh(stGeo, stMat), 20);
  const pn = low ? 220 : 520, prnd = rng(91), PA = new Float32Array(pn * 4), PP = new Float32Array(pn * 3);
  for (let i = 0; i < pn; i++) { PA[i * 4] = prnd() * Math.PI * 2; PA[i * 4 + 1] = (prnd() - 0.45) * 900; PA[i * 4 + 2] = prnd() * 220; PA[i * 4 + 3] = prnd(); }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(PP, 3)); pGeo.setAttribute('iA', new THREE.BufferAttribute(PA, 4)); pGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  const pMat = mat({ vertexShader: PART_VS, fragmentShader: PART_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: shared.uTime, uRad: fog, uPx: { value: renderer.getPixelRatio() } } });
  const parts = add(new THREE.Points(pGeo, pMat), 21);

  const stats_ = { tiles: 0, updateMs: 0, drawCalls: objs.length, cover: 0, quality };
  rebuildTiles(fog.value);

  const on0 = (R) => R < 1600;
  let cover = 0; const dir = new THREE.Vector3(), size = new THREE.Vector2(); let t = 0;
  function setCover(c) { cover = Math.max(0, Math.min(1, c)); shared.uCover.value = Math.pow(cover, 1.5); veil.visible = cover > 0.01; stats_.cover = cover; }
  function setRadius(r) { edgeUniforms.uHzRadius.value = r; }
  function update(dt, camera) {
    const t0 = performance.now(); t += dt; shared.uTime.value = t;
    const R = edgeUniforms.uHzRadius.value; shared.uRad.value = R;
    if (R > 1700) { // round 41: the island of a village opens when the view comes near and closes behind it
      const v = isle.value, p = camera.position; let best = null, bd = 1500; if (p.y < 1300) for (const q of skip) { if (Math.hypot(q[0], q[1]) < 2900 || !knownAt(q[3], uYear ? uYear.value : 2026)) continue; const d = Math.hypot(p.x - q[0], p.z + q[1]); if (d < bd) { bd = d; best = q; } }
      const here = best && Math.abs(v.x - best[0]) < 1 && Math.abs(v.y + best[1]) < 1, want = best && (here || v.z === 0) ? best[2] + 330 : 0;
      if (best && !here && v.z === 0) { v.set(best[0], -best[1], 0.5); rebuildTiles(fog.value); if (showTo) showTo(Math.hypot(best[0], best[1]) + best[2] + 400); }
      else if (v.z !== want) { const st = dt * Math.max(160, Math.abs(want - v.z) * 1.9); v.z = Math.abs(want - v.z) <= st ? want : v.z + Math.sign(want - v.z) * st; if (v.z === 0) { v.set(0, 0, 0); rebuildTiles(fog.value); if (showTo) showTo(FAR_R); } }
    } else isle.value.set(0, 0, 0);
    fog.value = fogR(R); if (Math.abs(fog.value - builtR) > 30) rebuildTiles(fog.value);
    edgeUniforms.uHzFocus.value = Math.min(4200, Math.max(350, camera.position.y * 2.4));
    parts.visible = R < 1600; // the rising lights belong to the opening
    if (outer) outer.visible = uYear.value > 1499 && !on0(R);
    camera.getWorldDirection(dir);
    const down = Math.max(0, -dir.y);                       // 0 level .. 1 straight down
    const high = Math.min(1, Math.max(0, (camera.position.y - 120) / 700));
    const thin = Math.min(1, Math.max(0, (down - 0.18) / 0.5));
    shared.uBill.value = Math.max(thin, high * 0.9);
    shared.uThin.value = 1 - 0.5 * Math.max(thin, high * 0.8);   // the mist thins when the camera looks down or is high: it never hides the city
    renderer.getSize(size); veilMat.uniforms.uAspect.value = size.x / Math.max(size.y, 1);
    stats_.updateMs = performance.now() - t0;
  }
  function stats() {
    return Object.assign({ drawCalls: objs.filter((o) => o.visible).length, mountainTris: (mGeo.index.count / 3) | 0, relief,
      h0: J.h0, oldCity: J.oldCity, skylineSummary: J.summary, attribution: J.attribution, licence: J.licence }, stats_);
  }
  /** onBeforeCompile helper for MeshStandard/Lambert/Basic materials: adds tile break-up at the boundary. Use: material.onBeforeCompile = hz.patchMaterial */
  function patchMaterial(shader) {
    shader.uniforms.uHzRadius = edgeUniforms.uHzRadius; shader.uniforms.uHzIsle = isle; shader.uniforms.uHzFocus = edgeUniforms.uHzFocus;
    shader.vertexShader = 'varying vec2 vHzXZ;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHzXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
    shader.fragmentShader = 'varying vec2 vHzXZ;\n' + groundEdgeGLSL + '\n' + shader.fragmentShader.replace('#include <dithering_fragment>', 'hzApply(gl_FragColor.rgb, vHzXZ);\n#include <dithering_fragment>');
  }
  function dispose() { scene.remove(group); for (const o of objs) { o.geometry.dispose(); o.material.dispose(); } }
  setCover(0);
  return { update, setCover, setRadius, groundEdgeGLSL, edgeUniforms, farRadius: fog, patchMaterial, stats, dispose, group, attribution: J.attribution };
}
















