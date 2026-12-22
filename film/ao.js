// Round 20: soft contact shadows (ambient occlusion) from the depth of the picture: corners, lanes and wall feet get darker, so the town has weight.
// The method (half-size hemisphere samples with a golden-angle spiral, then a depth-aware blur) follows Living Boston's post.ts,
// MIT licence, (c) 2026 Living Boston contributors, https://github.com/RealMithrandir/living-boston (licence text: licences/living-boston-MIT.txt)
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

export class AOPass extends Pass {
  constructor(THREE, camera, { samples = 10, focus = () => 300 } = {}) {
    super(); this.camera = camera; this.focus = focus; this.needsSwap = true; this.strength = 1;
    const mk = () => new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.a = mk(); this.b = mk();
    const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.mAo = mat(`precision highp float; uniform highp sampler2D d; uniform vec2 px; uniform mat4 ip; uniform float rad; varying vec2 vUv;
      vec3 vp(vec2 u){ u = (floor(u / px + 0.25) + 0.5) * px; float z = texture2D(d, u).r; vec4 p = ip * vec4(vec3(u, z) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
      void main(){ float z = texture2D(d, vUv).r; if (z >= 0.999995) { gl_FragColor = vec4(1.0); return; }
        vec3 P = vp(vUv); if (!(-P.z < 2500.0)) { gl_FragColor = vec4(1.0); return; } // far land: nothing to darken (and the sums lose their precision there)
        vec3 r = vp(vUv + vec2(px.x, 0.0)) - P, l = P - vp(vUv - vec2(px.x, 0.0)), u = vp(vUv + vec2(0.0, px.y)) - P, b = P - vp(vUv - vec2(0.0, px.y));
        vec3 N = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(b.z) ? u : b));
        float a = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.283, occ = 0.0, sr = clamp(rad / (-P.z) * 0.95 / px.y, 3.0, 56.0);
        for (int i = 0; i < ${samples}; i++) { float t = (float(i) + 0.5) / ${samples}.0, an = a + float(i) * 2.39996; vec3 v = vp(vUv + vec2(cos(an), sin(an)) * sr * sqrt(t) * px) - P; float L = length(v);
          occ += max(0.0, dot(N, v / max(L, 1e-3)) - 0.08) * smoothstep(1.0, 0.0, L / (rad * 2.2)); }
        float o = clamp(1.0 - occ / ${samples}.0 * 2.5, 0.0, 1.0);
        gl_FragColor = vec4(vec3(mix(o, 1.0, smoothstep(900.0, 2600.0, -P.z))), 1.0); }`,
    { d: { value: null }, px: { value: new THREE.Vector2() }, ip: { value: new THREE.Matrix4() }, rad: { value: 6 } });
    this.mBlur = mat(`uniform sampler2D t; uniform highp sampler2D d; uniform vec2 px; uniform float near, far; varying vec2 vUv;
      float lz(float z){ return near * far / (far - z * (far - near)); }
      void main(){ float c = texture2D(t, vUv).r * 0.02, w = 0.02, z0 = lz(texture2D(d, vUv).r);
        for (int x = -2; x <= 1; x++) for (int y = -2; y <= 1; y++) { vec2 u = vUv + (vec2(x, y) + 0.5) * px; float k = exp(-abs(lz(texture2D(d, u).r) - z0) / (z0 * 0.006 + 0.05)); c += texture2D(t, u).r * k; w += k; }
        gl_FragColor = vec4(vec3(c / w), 1.0); }`,
    { t: { value: null }, d: { value: null }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 2 } });
    this.mMix = mat(`uniform sampler2D t, a; uniform float k; varying vec2 vUv;
      void main(){ vec4 c = texture2D(t, vUv); float o = mix(1.0, texture2D(a, vUv).r, k); gl_FragColor = vec4(c.rgb * vec3(o, o * 0.98 + 0.02, o * 0.94 + 0.06), c.a); }`,
    { t: { value: null }, a: { value: null }, k: { value: 1 } });
    this.q = new FullScreenQuad(this.mAo);
  }
  setSize(w, h) { const a = Math.max(1, Math.floor(w / 2)), b = Math.max(1, Math.floor(h / 2)); this.a.setSize(a, b); this.b.setSize(a, b); this.w = w; this.h = h; }
  render(renderer, writeBuffer, readBuffer) {
    const D = readBuffer.depthTexture, c = this.camera;
    if (D) {
      let u = this.mAo.uniforms; u.d.value = D; u.px.value.set(1 / readBuffer.width, 1 / readBuffer.height); u.ip.value.copy(c.projectionMatrixInverse); u.rad.value = Math.min(13, 2.2 + this.focus() * 0.014);
      this.q.material = this.mAo; renderer.setRenderTarget(this.a); this.q.render(renderer);
      u = this.mBlur.uniforms; u.t.value = this.a.texture; u.d.value = D; u.px.value.set(2 / readBuffer.width, 2 / readBuffer.height); u.near.value = c.near; u.far.value = c.far;
      this.q.material = this.mBlur; renderer.setRenderTarget(this.b); this.q.render(renderer);
    }
    const u = this.mMix.uniforms; u.t.value = readBuffer.texture; u.a.value = this.b.texture; u.k.value = D ? this.strength : 0;
    this.q.material = this.mMix; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.q.render(renderer);
  }
  dispose() { this.a.dispose(); this.b.dispose(); this.mAo.dispose(); this.mBlur.dispose(); this.mMix.dispose(); this.q.dispose(); }
}
