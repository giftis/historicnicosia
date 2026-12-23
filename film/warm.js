// film edition (23.12.2026, the owner: 'laggy transitions'): after loading, the geometry and the textures of everything that already exists are sent to the graphics chip ahead, a little in every frame.
// Before, they were sent at first sight: about 70 MB of lighter far-quarter geometry in the frame of the first camera move, and 25 to 100 MB of wall textures in the frame a kind of wall first showed
// (a frozen picture of 0.1 to 0.7 s each time). Nothing is drawn on screen: each geometry is drawn once into a 4-pixel picture, each texture is handed over with renderer.initTexture.
export function createWarm({ THREE, renderer, scene, camera, lod, uniforms }) {
  const rt = new THREE.WebGLRenderTarget(4, 4), ws = new THREE.Scene(), mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial()); mesh.frustumCulled = false; ws.add(mesh);
  const seenG = new WeakSet(), seenT = new WeakSet(), Q = [], W = { done: false, sent: 0, geos: 0, texs: 0, frames: 0, ms: 0 };
  const seenA = new WeakSet(), once = (arr) => { if (!arr || seenA.has(arr)) return 0; seenA.add(arr); return arr.byteLength || 0; }; /* many geometries share their arrays (the ground blocks, the detail levels): an array counts once */
  const bytes = (g) => { let n = g.index ? once(g.index.array) : 0; for (const k in g.attributes) { const a = g.attributes[k]; n += once(a.array || (a.data && a.data.array)); } return n; };
  const addG = (g) => { if (!g || !g.isBufferGeometry || seenG.has(g) || !g.attributes || !g.attributes.position || !g.attributes.position.count) return; seenG.add(g); Q.push({ g, n: bytes(g) }); };
  const addT = (t) => { if (!t || !t.isTexture || t.isRenderTargetTexture || t.isDepthTexture || t.isVideoTexture || seenT.has(t)) return; seenT.add(t); const im = t.image; Q.push({ t, n: im && im.width ? im.width * im.height * 5 : 65536 }); };
  const mats = (m) => { for (const k in m) { const v = m[k]; if (v && v.isTexture) addT(v); } if (m.uniforms) for (const k in m.uniforms) { const u = m.uniforms[k], v = u && u.value; if (v && v.isTexture) addT(v); } };
  const visit = (o) => { if (o.geometry) addG(o.geometry); if (o.material) { if (Array.isArray(o.material)) o.material.forEach(mats); else mats(o.material); } };
  W.add = (root) => { try { root.traverse(visit); } catch (e) { /* the film plays without it */ } W.done = !Q.length; W.left = Q.length; return W; }; // things that are kept outside the scene until a memory needs them (the scanned models of the scenes)
  W.collect = () => { try { scene.traverse(visit); if (lod && lod.recs) for (const r of lod.recs) for (const g of r.geos) addG(g); if (uniforms) for (const k in uniforms) { const u = uniforms[k], v = u && u.value; if (v && v.isTexture) addT(v); } } catch (e) { /* the film plays without it */ } W.done = !Q.length; W.left = Q.length; return W; };
  const ready = (t) => { const im = t.image; return t.version > 0 && im && im.complete !== false && (t.isDataTexture || t.isCompressedTexture || im.width > 0 || (Array.isArray(im) && im.length > 0)); };
  // one step a frame: at most `budget` bytes and about 6 ms of handing over
  W.step = (budget = 5e6) => { if (!Q.length) { W.done = true; return false; } const t0 = performance.now(), keep = renderer.getRenderTarget(); let n = 0, drew = false;
    try { while (Q.length && n < budget && performance.now() - t0 < 6) { const q = Q.shift(); n += q.n;
        if (q.t) { if (ready(q.t)) { renderer.initTexture(q.t); W.texs++; } else if ((q.tries = (q.tries || 0) + 1) < 3) { seenT.delete(q.t); q.late = true; } }
        else { if (!drew) { renderer.setRenderTarget(rt); drew = true; } if (q.g.boundingSphere === null) q.g.computeBoundingSphere(); /* the first test against the picture's edge would work it out in the middle of a flight */ mesh.geometry = q.g; renderer.render(ws, camera); W.geos++; } } }
    catch (e) { Q.length = 0; W.err = String(e && e.message || e); }
    finally { if (drew) renderer.setRenderTarget(keep); }
    W.sent += n; W.frames++; W.ms += performance.now() - t0; W.left = Q.length; if (!Q.length) W.done = true; return true; };
  return W;
}
