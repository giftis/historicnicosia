// Round 9: facades that age with the year, and modern buildings. GLSL chunks only (no three.js); city.js splices them into the wall shader.
//   Stage 0  original look (mud brick, earth plaster; beam ends)             houses built before 1878, until their own renewal year
//   Stage 1  lime plaster or cut sandstone, painted shutters                 renewal year per building by hash, spread 1878 to about 1950
//   Stage 2  cement render (off-white, cream, pale yellow, grey), metal shutters, balconies, awnings, air-conditioners   from 1950 to about 2018
//   Frame    concrete-frame blocks (built 1960 or later, 3+ storeys): slab bands, large glazing, balconies
// Every building has its own hash `vRen` (0..1, per building, 0 = not a house: no ageing). Some old stone houses are kept (never rendered).
// Sources: docs/REVIEW-2026-12-15.md (mud brick and flat roofs until 1878; British period); the hash makes the change spread over decades. Individual dates are illustrative.

export const AGE_COMMON = `
varying float vRen;
float gNS = 1.0; // scale of the normal map (plaster and render drop the scanned relief)
float ageH(float r, float k){ return fract(sin(r * 91.7 + k * 17.3) * 43758.5453); }
vec3 ageLin(vec3 c){ return pow(c, vec3(2.2)); }
// x: stage 0, 1, 2   y: 1 = old stone house kept   z: 1 = concrete frame block
vec3 ageState(float R, float f0, float yr, float topY){
  float h1 = ageH(R, 1.0), h2 = ageH(R, 2.0), h3 = ageH(R, 3.0);
  float stg = 0.0, keep = 0.0;
  if (f0 < 1878.0) {
    if (yr >= 1878.0 + 72.0 * h1) stg = 1.0;
    keep = step(h3, 0.14);
    if (yr >= 1950.0 + 68.0 * h2 && keep < 0.5) stg = 2.0;
  } else if (f0 < 1950.0) {
    keep = step(0.93, h3);
    if (yr >= 1950.0 + 68.0 * h2 && keep < 0.5) stg = 2.0;
  } else stg = 2.0;
  float modern = step(1960.0, f0) * step(8.6, topY) * step(1.5, stg);
  return vec3(stg, keep, modern);
}
vec3 ageRenderColour(float R){
  float k = ageH(R, 7.0);
  vec3 c = k < 0.30 ? vec3(0.86, 0.84, 0.78) : k < 0.52 ? vec3(0.88, 0.82, 0.66) : k < 0.70 ? vec3(0.89, 0.83, 0.60) : k < 0.88 ? vec3(0.66, 0.66, 0.64) : vec3(0.80, 0.69, 0.58);
  return c * (0.94 + 0.1 * ageH(R, 8.0));
}
// albedo of a renewed house, linear. m = (metres along the wall, metres up)
vec3 ageAlbedo(vec3 st, float R, vec2 m){
  float h1 = ageH(R, 1.0), h2 = ageH(R, 2.0), h4 = ageH(R, 4.0);
  float n1 = vn(m * vec2(0.55, 0.45) + R * 40.0) * 0.8 + 0.1, n2 = vn(m * vec2(3.0, 2.6) + R * 9.0);
  vec3 c;
  if (st.x < 1.5) {
    if (st.y > 0.5 || h4 < 0.34) { // cut sandstone, coursed blocks with fine joints
      float rw = 0.27, row = floor(m.y / rw), bw = 0.60 + 0.28 * ageH(row, R);
      float uu = m.x + 0.37 * row * bw, cb = floor(uu / bw);
      vec2 f = vec2(fract(uu / bw), fract(m.y / rw));
      float joint = max(step(f.y, 0.07), step(f.x * bw, 0.03));
      float bt = h21(vec2(cb, row + R * 50.0));
      vec3 stone = mix(vec3(0.81, 0.69, 0.48), vec3(0.74, 0.62, 0.43), h1) * (0.86 + 0.28 * bt) * (0.90 + 0.2 * n1);
      c = mix(stone, stone * 0.55, joint);
    } else { // lime plaster
      vec3 pl = h2 < 0.45 ? vec3(0.88, 0.85, 0.77) : h2 < 0.75 ? vec3(0.86, 0.77, 0.60) : vec3(0.80, 0.78, 0.70);
      c = pl * (0.84 + 0.26 * n1) * (0.95 + 0.1 * n2);
      c *= mix(0.78, 1.0, smoothstep(0.0, 0.9, m.y));
    }
  } else { // cement render
    c = ageRenderColour(R) * (0.93 + 0.12 * n1) * (0.97 + 0.06 * n2);
    float stz = vn(vec2(m.x * 2.2, m.y * 0.18) + R * 11.0);
    c *= 1.0 - 0.14 * smoothstep(0.55, 0.9, stz);
    c *= mix(0.80, 1.0, smoothstep(0.0, 0.8, m.y));
  }
  return ageLin(c);
}
// concrete-frame facade: floor slabs, glazing, balcony bands. wallC = render colour (linear).
// round 20: every edge is softened by the size of a pixel on the wall (gFP, metres), and what is smaller than a pixel becomes its average tone:
// no black grids, no flicker. The idea of the filtered facade is from Living Boston (MIT, (c) 2026 Living Boston contributors).
vec3 frameBlock(vec3 wallC, vec2 m, float topY, float R, float camD){
  float w = max(gFP, 0.012), stH = 3.0, fiM = floor(m.y / stH), yM = m.y - fiM * stH;
  float bayW = 3.2 + 0.8 * floor(ageH(R, 5.0) * 3.0), ciM = floor(m.x / bayW), uM = (fract(m.x / bayW) - 0.5) * bayW;
  float ground = step(fiM, 0.5), kind = ageH(R, 6.0), gw = 0.5 * bayW - mix(0.55, 0.95, step(0.55, ageH(R, 12.0))) + 0.35 * ground;
  float cy = mix(1.72, 1.45, ground), hy = mix(0.80, 1.15, ground);
  float lx = smoothstep(0.62, 0.22, w / bayW), ly = smoothstep(0.85, 0.35, w / stH);
  float gx = mix(2.0 * gw / bayW, 1.0 - smoothstep(gw - w * 0.5, gw + w * 0.5, abs(uM)), lx);
  float gy = mix(2.0 * hy / stH, 1.0 - smoothstep(hy - w * 0.5, hy + w * 0.5, abs(yM - cy)), ly);
  float g = gx * gy * (1.0 - smoothstep(topY - 0.45 - w * 0.5, topY - 0.45 + w * 0.5, m.y));
  vec3 col = wallC, slab = wallC * 1.07;
  col = mix(col, slab, (1.0 - smoothstep(0.26 - w * 0.5, 0.26 + w * 0.5, yM)) * ly);                     // floor slab
  col = mix(col, wallC * 0.86, (1.0 - smoothstep(0.05, 0.05 + w, abs(yM - 0.30))) * ly * 0.6);           // its shadow line
  float id = ageH(ciM + R * 30.0, fiM + 2.0), sheen = smoothstep(cy - hy, cy + hy, yM) * 0.6 + 0.25 * ageH(ciM * 0.37 + R, fiM + 5.0);
  vec3 gl = mix(vec3(0.045, 0.060, 0.075), vec3(0.22, 0.30, 0.38), sheen);
  gl = mix(gl, vec3(0.50, 0.46, 0.38), step(0.70, id) * 0.85);                                            // a blind drawn down
  gl = mix(gl, vec3(0.30, 0.20, 0.10), step(id, 0.10) * ground * 0.6);                                    // a lit or wooden shop front
  gl = mix(gl, vec3(0.42, 0.42, 0.41), (1.0 - smoothstep(0.025, 0.025 + w, abs(uM))) * smoothstep(0.10, 0.04, w)); // the middle bar of the frame
  col = mix(col, mix(mix(wallC, vec3(0.15, 0.18, 0.21), 0.72), gl, lx * ly), g * 0.92);
  if (kind < 0.66 && fiM > 0.5) { // balconies: a parapet in render, or bars, in front of the lower part of the opening
    float half_ = 0.5 * bayW - 0.12, bx = mix(2.0 * half_ / bayW, 1.0 - smoothstep(half_ - w * 0.5, half_ + w * 0.5, abs(uM)), lx);
    float on = step(0.22, ageH(ciM * 1.7 + R * 9.0, 3.0)), by = mix(0.34, 1.0 - smoothstep(0.50 - w * 0.5, 0.50 + w * 0.5, abs(yM - 0.52)), ly);
    float bars = kind < 0.30 ? mix(0.28, 1.0 - smoothstep(0.012, 0.012 + w, abs(fract(uM / 0.12) - 0.5) * 0.12), smoothstep(0.09, 0.03, w)) : 1.0;
    vec3 pc = kind < 0.30 ? vec3(0.10, 0.10, 0.10) : wallC * 1.10;
    col = mix(col, pc, bx * by * on * bars * mix(0.75, 1.0, lx));
    col *= 1.0 - 0.25 * bx * on * ly * smoothstep(0.55, 0.0, abs(yM - 2.75)) ; // shade under the slab above
  }
  return col;
}
`;

// painted-shutter and metal-shutter colour (replaces `wood` in the window block). Linear.
export const AGE_SHUTTER = `
    #ifdef AGE
    if (ageS.x > 0.5 && rr3 > 0.30) {
      float hp = ageH(vRen + ci * 0.013, 9.0);
      if (ageS.x < 1.5) wood = (hp < 0.40 ? vec3(0.06, 0.20, 0.17) : hp < 0.70 ? vec3(0.20, 0.30, 0.38) : hp < 0.88 ? vec3(0.32, 0.12, 0.08) : vec3(0.42, 0.40, 0.34)) * (0.85 + 0.3 * rr);
      else wood = (hp < 0.35 ? vec3(0.34, 0.34, 0.33) : hp < 0.60 ? vec3(0.17, 0.10, 0.06) : hp < 0.82 ? vec3(0.50, 0.50, 0.48) : vec3(0.07, 0.18, 0.14)) * (0.85 + 0.2 * rr) * (0.75 + 0.25 * step(0.30, fract(ib.y * 9.0))); // metal roller slats
    }
    if (dz_ > 0.02 && ageH(vRen + ci * 0.031, 21.0) < dz_ * 1.15) wood = mix(wood, vec3(0.012, 0.010, 0.008), 0.92); // round 10a: missing shutters in the buffer zone: dark openings
    #endif
`;

// extras drawn after the window cell is composed: balcony, air-conditioner, awning. Only stage 2, only near the camera.
export const AGE_EXTRAS = `
    #ifdef AGE
    if (ageS.x > 1.5 && detail > 0.01 && vert > 0.5 && ageS.z < 0.5 && show > 0.5) {
      float up = 1.0 - smoothstep(30.0, 70.0, camD);
      // balcony: a slab at floor level and a railing, on some upper-storey windows
      if (fi > 0.5 && rr2 < 0.30 && abs(cu) < cw * 0.46) {
        if (ys < 0.24) outc = mix(outc, wallC * 1.12, up);
        else if (ys < 1.12) { float bars = step(abs(fract(cu / 0.12) - 0.5), 0.16); outc = mix(outc, vec3(0.06, 0.06, 0.06), (bars * 0.8 + 0.1) * up); }
      }
      // air-conditioner box beside a window
      if (rr3 > 0.62 && fi < 4.5) { vec2 aq = vec2(cu - (hs.x + 0.62), ys - 1.55); if (abs(aq.x) < 0.38 && abs(aq.y) < 0.24 && abs(cu) < cw * 0.5) { float gr = step(abs(fract(aq.y / 0.07) - 0.5), 0.28); outc = mix(vec3(0.72, 0.72, 0.70), vec3(0.34, 0.34, 0.33), gr * step(0.0, aq.x + 0.1)) * (0.9 + 0.1 * rr); } }
      // awning over a ground-floor window or shop door
      if (fi < 0.5 && rr < 0.34 && abs(cu) < cw * 0.46 && ys > 2.2 && ys < 2.85) {
        float s = step(0.5, fract(cu / 0.30 + rr * 3.0)); vec3 a1 = rr3 < 0.5 ? vec3(0.65, 0.12, 0.10) : vec3(0.12, 0.30, 0.52);
        outc = mix(outc, mix(a1, vec3(0.88, 0.86, 0.80), s), up * 0.95);
      }
    }
    #endif
`;

// at the start of the WALLDOOR block: the stage of this building, and the new albedo
export const AGE_WALL_BEGIN = `
  vec3 ageS = vec3(0.0);
  #ifdef AGE
  if (vRen > 0.0) {
    ageS = ageState(vRen, vTm.x, uYear, topY);
    if (ageS.x > 1.5 || (ageS.x > 0.5 && vTm.x < 1878.0)) { diffuseColor.rgb = ageAlbedo(ageS, vRen, vMet) / max(vColor, vec3(0.35)); gNS = 0.08; }
  }
  #endif
`;
// just before diffuseColor.rgb = outc;
export const AGE_WALL_END = `
  #ifdef AGE
  if (ageS.z > 0.5) { vec3 fb = frameBlock(wallC, vMet, topY, vRen, camD); outc = mix(outc, fb, vert); }
  #endif
`;

// roofs: renewed flat roofs become pale concrete
export const AGE_ROOF = `
#ifdef AGE
{ if (vRen > 0.0) { vec3 s = ageState(vRen, vTm.x, uYear, 9.0); if (s.x > 1.5) { float n = 0.86 + 0.28 * fbm(vWP.xz * 0.35 + vRen * 20.0); float u = ageH(vRen, 11.0);
    vec3 cc = ageLin(u < 0.55 ? vec3(0.72, 0.71, 0.68) : u < 0.8 ? vec3(0.58, 0.58, 0.57) : vec3(0.78, 0.72, 0.62));
    diffuseColor.rgb = cc * n / max(vColor, vec3(0.35)); gNS = 0.1; } } }
#endif
`;

// modern landmarks (MODERN define). Style in vRen: [0,.25) Tower 25 white with small square openings and planted terraces; [.25,.5) glazed tower;
// [.5,.75) hotel / palace / hospital in render with balconies; [.75,1) industrial / civic concrete. uv.x = metres along the wall, uv.y = metres up.
export const MODERN_WALL = `
#ifdef MODERN
{
  float vert = 1.0 - smoothstep(0.25, 0.6, abs(vWN.y));
  float style = floor(vRen * 4.0), camD = length(cameraPosition - vWP);
  vec3 outc = diffuseColor.rgb; gNS = 0.05;
  float topY = (vTm.z - 1.0) / 1.15;
  if (style < 0.5) {
    float stH = 3.2, fiM = floor(vMet.y / stH), yM = vMet.y - fiM * stH;
    vec3 white = ageLin(vec3(0.70, 0.70, 0.68)) * (0.94 + 0.1 * vn(vMet * vec2(0.8, 0.6)));
    outc = white;
    float bw = 1.7, cu2 = (fract((vMet.x + 0.85 * mod(fiM, 2.0)) / bw) - 0.5) * bw;
    { float w = max(gFP, 0.01), wm = (1.0 - smoothstep(0.32 - w * 0.5, 0.32 + w * 0.5, abs(cu2))) * (1.0 - smoothstep(0.32 - w * 0.5, 0.32 + w * 0.5, abs(yM - 1.7)));
      outc = mix(outc, mix(vec3(0.03, 0.04, 0.05), vec3(0.14, 0.18, 0.21), smoothstep(1.38, 2.02, yM)), mix(0.075, wm, smoothstep(1.1, 0.4, w))); }
    float terrace = step(0.5, fiM) * step(abs(mod(fiM, 4.0)), 0.5);
    if (terrace > 0.5) {
      if (yM < 0.36) outc = white * 1.06;
      else if (yM < 1.45) { float lf = fbm(vMet * vec2(2.6, 3.2) + 4.0); outc = ageLin(mix(vec3(0.08, 0.20, 0.07), vec3(0.28, 0.42, 0.14), lf)) * (0.65 + 0.7 * vn(vMet * vec2(9.0, 8.0))); }
    }
  } else if (style < 1.5) {
    float stH = 3.6, fiM = floor(vMet.y / stH), yM = vMet.y - fiM * stH;
    float bay = 1.5, cu = (fract(vMet.x / bay) - 0.5) * bay;
    float hf = clamp(vMet.y / max(topY, 10.0), 0.0, 1.0);
    vec3 gl = mix(vec3(0.05, 0.09, 0.13), vec3(0.34, 0.47, 0.60), smoothstep(0.0, 1.0, hf) * 0.85 + 0.15 * vn(vec2(vMet.x * 0.07, vMet.y * 0.03)));
    gl *= 0.85 + 0.3 * vn(vec2(floor(vMet.x / bay) * 1.3, fiM * 2.7));
    outc = gl;
    { float w = max(gFP, 0.01); outc = mix(outc, vec3(0.11, 0.14, 0.17), mix(0.24, 1.0 - smoothstep(0.85 - w * 0.5, 0.85 + w * 0.5, yM), smoothstep(1.6, 0.6, w)));
      outc = mix(outc, vec3(0.42, 0.45, 0.48), mix(0.05, smoothstep(bay * 0.5 - 0.04 - w * 0.5, bay * 0.5 - 0.04 + w * 0.5, abs(cu)), smoothstep(0.7, 0.2, w))); }
    if (vMet.y > topY - 0.5) outc = vec3(0.30, 0.31, 0.32);
  } else if (style < 2.5) {
    outc = frameBlock(ageLin(vec3(0.86, 0.80, 0.67)) * (0.94 + 0.1 * vn(vMet * vec2(0.6, 0.5))), vMet, topY, 0.31, camD);
  } else {
    outc = frameBlock(ageLin(vec3(0.62, 0.60, 0.57)) * (0.9 + 0.15 * vn(vMet * vec2(0.5, 0.5))), vMet, topY, 0.77, camD);
  }
  diffuseColor.rgb = mix(diffuseColor.rgb, outc / max(vColor, vec3(0.35)), vert);
}
#endif
`;

// woven fibre for the bazaar mats, baskets and sacks (FIBRE define). uv = (metres along the strip, metres across).
export const FIBRE = `
#ifdef FIBRE
{
  vec2 m = vMet * vec2(1.0, 1.0);
  float stalk = fract(m.y * 11.0 + 0.3 * vn(vec2(m.x * 0.9, m.y * 2.0)));        // parallel reeds
  float rib = smoothstep(0.0, 0.15, stalk) * smoothstep(1.0, 0.85, stalk);
  float weave = 0.5 + 0.5 * sin(m.x * 5.5 + floor(m.y * 11.0) * 1.9);            // binding threads across the reeds
  float fibre = 0.74 + 0.22 * rib + 0.10 * weave;
  float blotch = 0.80 + 0.40 * fbm(m * 0.9 + 3.0);
  float fine = 0.92 + 0.16 * vn(m * vec2(40.0, 26.0));
  diffuseColor.rgb *= fibre * blotch * fine;
  gNS = 0.0;
}
#endif
`;

