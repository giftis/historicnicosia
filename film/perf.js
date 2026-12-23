// Piece P: adaptive quality for the 3D city. No dependency on city.js internals: city.js passes in what it owns.
// Moving camera / year change ("fast" frames): no MSAA, no bloom, reduced internal resolution chosen from measured frame time, upscaled with
//   linear filtering plus a light sharpen, cheap terrain shader, far-chunk detail levels (see chunks.js).
// Still for 300 ms: a cross-fade from the last moving picture to two full-resolution antialiased frames (identical to the old picture), then
//   a slow idle rate (people, mist and flicker keep moving at IDLE_MS).
// Modes: auto (default), high (always the full chain), low (fixed scale, cheap chain).
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const SCALE_MIN = +(new URLSearchParams(location.search).get('smin') || 0.5), SCALE_LOW = 0.6, SCALE_START = 0.8, TARGET_MS = 33, SETTLE_MS = 300, IDLE_MS = 200, EV_MS = 90, CALIB_MS = 2500, FADE_MS = 450; // round 94: FADE_MS 150 -> 450: the sharp still picture comes in gently after a move (it popped)

export function createPerf({ THREE, renderer, scene, camera, composer, grade, aoPass = null, bloomOn, direct, busy, evActive, uYear, uWash, lod, groundMeshes, groundFast, mode = 'auto' }) {
  const P = { lod, mode, minScale: SCALE_MIN, lowScale: SCALE_LOW, scale: SCALE_START, moving: true, rendered: 0, skipped: 0, fullFrames: 0, fastFrames: 0, avgMs: 0, fastGround: true };
  let fast = null, fastScale = 0, t0 = 0, lastMotion = 0, lastRender = 0, lastBegin = 0, acc = 0, lastShadow = -1e9, lastLab = -1e9;
  let forced = false, prevMoving = false, win = [], cap = 1, lastStep = 0, lastCap = 0, lastFast = false, groundIsFast = false;
  const pp = new THREE.Vector3(1e9, 0, 0), pq = new THREE.Quaternion();
  let ppT = 0, slowUntil = 0; // round 95: a camera that only drifts slowly (the turn round the place while a sentence is read) gets the full picture every frame: at the lowered, ever adjusted resolution the fine patterns of walls and windows flickered
  let lastYear = uYear.value;

  // the fast chain: scene -> half-float target (24-bit depth texture: a 16-bit depth buffer lets buried roads show through the ground) -> output (tone mapping) -> grade with a light sharpen
  const SHARP = 'vec4 c = texture2D(tDiffuse, vUv);';
  function buildFast() {
    const FMS = +(new URLSearchParams(location.search).get('fmsaa') || 0); /* film edition, trial: smooth edges in the moving picture (?fmsaa=2 or 4) */ const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: FMS });
    rt.depthTexture = new THREE.DepthTexture(innerWidth, innerHeight); rt.depthTexture.type = THREE.UnsignedIntType;
    fast = new EffectComposer(renderer, rt);
    fast.addPass(new RenderPass(scene, camera)); if (aoPass) fast.addPass(aoPass()); // round 20: contact shadows also while moving, with fewer samples
    fast.addPass(new OutputPass());
    // round 12: a cheap FXAA pass at the reduced resolution (the moving picture has no antialiasing: black lines and smoke edges showed stair steps)
    const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
    const FX = 'uniform sampler2D tDiffuse; uniform vec2 uPx; varying vec2 vUv; float lu(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); } void main() { vec3 nw = texture2D(tDiffuse, vUv + vec2(-1.0, -1.0) * uPx).rgb, ne = texture2D(tDiffuse, vUv + vec2(1.0, -1.0) * uPx).rgb, sw = texture2D(tDiffuse, vUv + vec2(-1.0, 1.0) * uPx).rgb, se = texture2D(tDiffuse, vUv + vec2(1.0, 1.0) * uPx).rgb, m = texture2D(tDiffuse, vUv).rgb; float lnw = lu(nw), lne = lu(ne), lsw = lu(sw), lse = lu(se), lm = lu(m), lmin = min(lm, min(min(lnw, lne), min(lsw, lse))), lmax = max(lm, max(max(lnw, lne), max(lsw, lse))); vec2 d = vec2(-((lnw + lne) - (lsw + lse)), (lnw + lsw) - (lne + lse)); float dr = max((lnw + lne + lsw + lse) * 0.03125, 0.0078125), rc = 1.0 / (min(abs(d.x), abs(d.y)) + dr); d = clamp(d * rc, vec2(-8.0), vec2(8.0)) * uPx; vec3 a = 0.5 * (texture2D(tDiffuse, vUv + d * (1.0 / 3.0 - 0.5)).rgb + texture2D(tDiffuse, vUv + d * (2.0 / 3.0 - 0.5)).rgb); vec3 b = a * 0.5 + 0.25 * (texture2D(tDiffuse, vUv + d * -0.5).rgb + texture2D(tDiffuse, vUv + d * 0.5).rgb); float lb = lu(b); gl_FragColor = vec4((lb < lmin || lb > lmax) ? a : b, 1.0); }';
    P.fxaa = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uPx: { value: new THREE.Vector2(1 / innerWidth, 1 / innerHeight) } }, vertexShader: VS, fragmentShader: FX });
    fast.addPass(P.fxaa);
    let fs = grade.material.fragmentShader;
    if (fs.includes(SHARP)) { const BC = 'vec4 tapBC(vec2 uv) { return texture2D(tDiffuse, uv); } vec4 sampleBC(vec2 uv) { if (uBC < 0.5) return texture2D(tDiffuse, uv); vec2 ts = 1.0 / uPx, pos = uv * ts, c0 = floor(pos - 0.5) + 0.5, f = pos - c0; vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), w12 = w1 + w2, t0 = (c0 - 1.0) * uPx, t3 = (c0 + 2.0) * uPx, t12 = (c0 + w2 / w12) * uPx; vec4 r = tapBC(vec2(t12.x, t0.y)) * (w12.x * w0.y) + tapBC(vec2(t0.x, t12.y)) * (w0.x * w12.y) + tapBC(t12) * (w12.x * w12.y) + tapBC(vec2(t3.x, t12.y)) * (w3.x * w12.y) + tapBC(vec2(t12.x, t3.y)) * (w12.x * w3.y); float sw = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y; return max(r / sw, 0.0); } '; // round 12: smooth (Catmull-Rom) upscaling
    fs = fs.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform vec2 uPx; uniform float uBC; uniform float uSh; ' + BC).replace(SHARP, 'vec4 c = sampleBC(vUv); { vec3 bl = (texture2D(tDiffuse, vUv + vec2(uPx.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(uPx.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, uPx.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, uPx.y)).rgb) * 0.25; c.rgb = clamp(c.rgb + (c.rgb - bl) * uSh, 0.0, 1.0); }'); }
    P.gradeFast = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uPx: { value: new THREE.Vector2(1 / innerWidth, 1 / innerHeight) }, uBC: { value: 1 }, uSh: { value: 0.3 } }, vertexShader: grade.material.vertexShader, fragmentShader: fs });
    if (grade.uniforms.uCine) { P.gradeFast.uniforms.uCine = grade.uniforms.uCine; P.gradeFast.uniforms.uGT = grade.uniforms.uGT; } /* film edition: the same grain and corners in the moving picture */ fast.addPass(P.gradeFast);
    fastScale = 0;
  }
  function setFastScale(s) {
    if (!fast) buildFast();
    s = Math.min(1, Math.max(P.minScale, s)); if (Math.abs(s - fastScale) < 0.005) return;
    fastScale = s; fast.setPixelRatio(renderer.getPixelRatio() * s); fast.setSize(innerWidth, innerHeight);
    for (const rt of [fast.renderTarget1, fast.renderTarget2]) if (rt.depthTexture) { rt.depthTexture.image.width = rt.width; rt.depthTexture.image.height = rt.height; rt.depthTexture.dispose(); rt.dispose(); } // keep the depth texture the same size as the colour target
    P.gradeFast.uniforms.uPx.value.set(1 / (innerWidth * renderer.getPixelRatio() * s), 1 / (innerHeight * renderer.getPixelRatio() * s)); P.fxaa.uniforms.uPx.value.copy(P.gradeFast.uniforms.uPx.value); P.fxaa.enabled = s < 0.88; P.gradeFast.uniforms.uBC.value = s < 0.88 ? 1 : 0; P.gradeFast.uniforms.uSh.value = 0.3 * Math.min(1, Math.max(0, (s - 0.62) / 0.26)); /* film edition: no sharpening of a coarse picture (it drew the stair steps on every edge) */ // round 12: smoothing only where the picture is visibly coarse (costs time at high scale) // one texel of the reduced target
  }
  P.resize = () => { composer.setSize(innerWidth, innerHeight); if (fast) { fast.setPixelRatio(renderer.getPixelRatio() * fastScale); fast.setSize(innerWidth, innerHeight); } };
  P.force = () => { forced = true; };
  P.getFast = () => fast;
  P.setMode = (m) => { P.mode = m; try { localStorage.setItem('film.quality', m); } catch (e) { /* private mode */ } lastMotion = performance.now(); P.fullFrames = 0; win = []; };

  // cross-fade overlay (a 2D canvas that holds the last moving picture while the still picture appears)
  let ov = null, ovx = null, ovTimer = 0;
  // film edition (23.12.2026, the owner: 'laggy transitions'): while the film plays, a copy of every frame is kept. A dissolve and the change from the moving to the sharp picture
  // then hold that copy; before, each of them drew the old picture a second time in the same frame (30 to 350 ms on a laptop). ?cap=0 switches it off
  const PIN9 = new WeakSet(); let pinN = -1;
  const CAP9 = new URLSearchParams(location.search).get('cap') !== '0'; let kept9 = null, keptx9 = null, keptAt9 = -1;
  function capture() { const cv = renderer.domElement; if (!kept9) { kept9 = document.createElement('canvas'); keptx9 = kept9.getContext('2d'); } if (kept9.width !== cv.width || kept9.height !== cv.height) { kept9.width = cv.width; kept9.height = cv.height; } keptx9.drawImage(cv, 0, 0); keptAt9 = P.rendered; }
  const capOk = () => !!kept9 && keptAt9 === P.rendered && kept9.width === renderer.domElement.width && kept9.height === renderer.domElement.height;
  function fadeFrom(kept) { // copy what the fast chain just drew (or the kept copy of the last frame)
    const cv = kept ? kept9 : renderer.domElement;
    if (!ov) { ov = document.createElement('canvas'); ov.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2;opacity:0'; renderer.domElement.parentNode.insertBefore(ov, renderer.domElement.nextSibling); ovx = ov.getContext('2d'); }
    if (ov.width !== cv.width || ov.height !== cv.height) { ov.width = cv.width; ov.height = cv.height; }
    ovx.drawImage(cv, 0, 0); clearTimeout(ovTimer); ov.style.transition = 'none'; ov.style.opacity = '1';
  }
  function fadeOut() { if (!ov) return; void ov.offsetWidth; ov.style.transition = 'opacity ' + FADE_MS + 'ms linear'; ov.style.opacity = '0'; }
  let dissUntil = 0; // round 95: a long way between two sentences is a soft cross-fade of the pictures (see P.dissolve)
  function fadeCancel() { if (performance.now() < dissUntil) return; if (ov && ov.style.opacity !== '0') { ov.style.transition = 'none'; ov.style.opacity = '0'; } }

  function groundFastSwitch(on) { on = on && P.fastGround; if (!groundMeshes || on === groundIsFast || !groundFast) return; groundIsFast = on; for (const g of groundMeshes) g.material = on ? groundFast : g.userData.fullMat; }

  // called once per animation frame, after the camera has been updated. Returns the (accumulated) dt for the simulation
  // systems, or -1 when this frame is skipped (nothing moved: the canvas keeps the last picture).
  P.begin = (now, dt) => {
    if (!t0) t0 = now;
    acc += dt;
    camera.updateMatrixWorld();
    const moved = pp.distanceToSquared(camera.position) > 4e-4 || Math.abs(pq.dot(camera.quaternion)) < 0.9999999;
    let slow = false; if (moved) { const ds = Math.max(0.016, (now - ppT) / 1000), sp = pp.x < 1e8 ? pp.distanceTo(camera.position) / ds : 1e9, an = 2 * Math.acos(Math.min(1, Math.abs(pq.dot(camera.quaternion)))) / ds; slow = sp < 0.5 * Math.max(15, camera.position.y) && an < 0.08 && P.mode === 'auto'; P.spd = [sp, an]; ppT = now; if (slow) slowUntil = now + 400; }
    if (moved) { pp.copy(camera.position); pq.copy(camera.quaternion); if (lod) lod.update(camera); }
    const yr = uYear.value !== lastYear; lastYear = uYear.value;
    const bz = busy(), active = (moved && !slow) || yr || P.hold || (bz && !(slow || (!moved && now < slowUntil))) || uWash.value > 0 || now - t0 < CALIB_MS; /* round 95: a slow glide is not motion for the picture */ P.why = [moved && !slow ? 1 : 0, yr ? 1 : 0, P.hold ? 1 : 0, bz && !(slow || (!moved && now < slowUntil)) ? 1 : 0, uWash.value > 0 ? 1 : 0];
    if (active) { lastMotion = now; P.fullFrames = 0; fadeCancel(); }
    P.moving = now - lastMotion < SETTLE_MS;
    if (lod) lod.setStill(P.mode === 'high' || (!P.moving && now >= slowUntil), camera); /* film edition: while the camera drifts round a place the far quarters keep their lighter form (small parts beyond 120-300 m are left out); the full form comes when the camera truly rests */
    let draw = true;
    if (forced) { forced = false; P.moving = false; P.fullFrames = 0; lastFast = false; }
    else if (!P.moving && P.fullFrames >= 2 && now >= slowUntil && now - lastRender < (evActive && evActive() ? EV_MS : IDLE_MS)) draw = false; // round 12: with an open event the still picture refreshes about 10 times a second (smoke, dust)
    if (!draw) { P.skipped++; lastBegin = now; prevMoving = false; return -1; }
    // frame-time controller (auto): consecutive moving frames only
    if (P.mode === 'auto' && P.moving && prevMoving && now > (P.quietUntil || 0)) { /* quietUntil: frames in which geometry and textures are sent ahead are no measure of the steady state */
      const ft = now - lastBegin; if (ft < 400) win.push(ft);
      if (win.length >= 6) {
        let a = 0; for (const x of win) a += x; a /= win.length; win = []; P.avgMs = a;
        if (now - t0 < CALIB_MS + 1500) { /* shader compiles and texture uploads: not a measure of the steady state */ }
        else if (a > TARGET_MS * 1.12 && now - lastStep > 400) { P.scale = Math.max(P.minScale, P.scale * Math.min(0.97, Math.max(0.6, Math.pow(TARGET_MS / a, 1.25)))); lastStep = now; } // too slow: jump to the scale that should give the target (cost ~ pixels^0.8)
        else if (a < TARGET_MS * 0.85 && P.scale < 1 && now - lastStep > 1200) { P.scale = Math.min(1, P.scale * 1.08); lastStep = now; } // headroom: sharpen
      }
    } else if (!(P.moving && prevMoving)) win = [];
    prevMoving = P.moving; lastBegin = now;
    if (P.fullCheck) P.fullCheck(now); const d = Math.min(acc, 0.25); acc = 0; lastRender = now; return d;
  };

  let dScale = 1; const dpr = renderer.getPixelRatio();
  // film edition (22.12.2026, the owner: 'a bit laggy'): on a machine that cannot hold the moving picture above 62% of its size, the sharp picture is drawn at 80% too, once and for good
  // (a size that never changes does not flicker; the antialiasing stays). About a third fewer pixels in every frame while a sentence is read.
  let fullDone = false; P.fullScale = 1; const setFull = (s) => { P.fullScale = s; composer.setPixelRatio(dpr * s); composer.setSize(innerWidth, innerHeight); for (const rt of [composer.renderTarget1, composer.renderTarget2]) if (rt && rt.depthTexture) { rt.depthTexture.image.width = rt.width; rt.depthTexture.image.height = rt.height; rt.depthTexture.dispose(); rt.dispose(); } forced = true; };
  P.fullCheck = (now) => { if (fullDone || P.mode !== 'auto' || now - t0 < CALIB_MS + 3000) return; if (P.scale <= 0.62) { fullDone = true; setFull(0.8); } };
  P.render = () => {
    const useFast = (P.moving || P.mode === 'low') && P.mode !== 'high' && (P.mode === 'low' || P.scale < 0.97);
    groundFastSwitch(useFast);
    if (direct) { // no post chain (?bloom=0 or ?quality=low): scale the canvas itself
      const s = useFast ? (P.mode === 'low' ? P.lowScale : P.scale) : 1;
      if (Math.abs(s - dScale) > 0.005) { dScale = s; renderer.setPixelRatio(dpr * s); renderer.setSize(innerWidth, innerHeight, false); }
      renderer.render(scene, camera);
    } else if (useFast) { setFastScale(P.mode === 'low' ? P.lowScale : P.scale); fast.render(); P.fastFrames++; lastFast = true; P.path = 'fast'; }
    else {
      if (lastFast && !P.moving && P.mode === 'auto' && performance.now() >= dissUntil) { // moving -> still: keep the moving picture on top, draw the sharp one, fade the old one away
        if (capOk()) { fadeFrom(true); composer.render(); fadeOut(); } else { groundFastSwitch(true); setFastScale(P.scale); fast.render(); fadeFrom(); groundFastSwitch(false); composer.render(); fadeOut(); } P.path = 'switch';
      } else { composer.render(); P.path = 'full'; }
      lastFast = false; P.fullCount = (P.fullCount || 0) + 1;
    }
    if (!P.moving) P.fullFrames++;
    P.rendered++; P.calls = renderer.info.render.calls; P.tris = renderer.info.render.triangles;
    if (CAP9 && !direct && document.body.classList.contains('cine')) capture();
    { const pr9 = renderer.info.programs; if (pr9 && pr9.length !== pinN) { for (const p of pr9) if (!PIN9.has(p)) { PIN9.add(p); p.usedTimes++; } pinN = pr9.length; } } /* film edition (23.12.2026, the owner: 'laggy transitions'): a shader program, once built, is kept. Before, the program of a fading wall or beam was thrown away with the fade and built again at the next one: a frozen frame of 0.1 to 0.3 s each time */
  };
  P.dissolve = (ms) => { P.dissolves = (P.dissolves || 0) + 1; if (capOk()) fadeFrom(true); else { if (window.__T9) window.__T9('dissolve-draw', () => P.render()); else P.render(); fadeFrom(); } dissUntil = performance.now() + ms + 80; requestAnimationFrame(() => requestAnimationFrame(() => { if (!ov) return; void ov.offsetWidth; ov.style.transition = 'opacity ' + ms + 'ms ease-in-out'; ov.style.opacity = '0'; })); return true; }; // round 95: hold the present picture on top, the caller moves the camera at once, the new place shows through
  P.shadowDue = (now) => { if (P.moving && now - lastShadow < 120) return false; lastShadow = now; return true; };
  P.labelsDue = (now) => { if (P.moving || now - lastLab > 300) { lastLab = now; return true; } return false; };
  return P;
}
