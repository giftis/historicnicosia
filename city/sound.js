// sound.js (round 60): music and the sounds of the place. Only finished recordings are played; nothing is computed here and no button or flight makes a noise.
// Files live in assets/sound. Every recording must be free to use and named in the credits line. No call to prayer, no music from games or films.
// Button and key M: sound on and off (remembered). Everything fades slowly; a piece of music is followed by a long rest with only the place to hear.

// music of each period, by last year. Chosen from the listening page (2026-12-18; the owner left the choice to us). Empty list = no music
export const MUSIC = [
  { to: 1192, files: ['shadows-and-dust.mp3', 'virtutes-instrumenti.mp3'] },
  { to: 1571, files: ['teller-of-the-tales.mp3', 'angevin.mp3', 'suonatore-di-liuto.mp3'] },
  { to: 1878, files: ['mystery-bazaar.mp3', 'heavy-heart.mp3'] },
  { to: 1960, files: ['hiraeth.mp3', 'heavy-heart.mp3'] },
  { to: 1e9, files: ['skyward.mp3', 'hiraeth.mp3'] }];
// named in the Credits box (credits.js)
export const SOUND_CREDITS = [
  ['Hiraeth, Shadows and Dust and Skyward', 'Scott Buckley', 'https://www.scottbuckley.com.au', 'CC BY 4.0'],
  ['Heavy Heart, Teller of the Tales, Virtutes Instrumenti, Angevin, Suonatore di Liuto and Mystery Bazaar', 'Kevin MacLeod (incompetech.com)', 'https://incompetech.com', 'CC BY 4.0'],
  ['Birds at dawn, crickets, distant thunder, a wood fire, horses and a wagon', 'Yellowstone National Park sound library, U.S. National Park Service', 'https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm', 'public domain']];
// the place: a recording, repeated with a soft overlap, and how loud it is (0 to 1) in the present view. s = soundState() of city.js
const near = (s) => Math.max(0, Math.min(1, 1 - (s.camY - 20) / 300)); // high above the city one hears almost nothing of it
const FIRE = /chil-osman|demarcheion-fire|1931-fire|govhouse-burnt/;
export const PLACE = {
  birds: { file: 'birds-dawn.mp3', vol: (s) => (s.dusk > 0.3 || s.storm > 0.2 ? 0 : (0.25 + 0.75 * near(s)) * (s.green || 0.5) * 0.3) },
  crickets: { file: 'crickets.mp3', vol: (s) => (s.dusk > 0.3 && !s.storm ? 0.2 * (0.3 + 0.7 * near(s)) : 0) },
  stream: { file: null, vol: (s) => (s.dry ? 0 : 0.35 * s.river * near(s)) },
  thunder: { file: 'thunder.mp3', vol: (s) => 0.5 * Math.min(1, s.storm || 0) },
  fire: { file: 'fire.mp3', vol: (s) => (s.ev && FIRE.test(s.ev.id) ? 0.4 : 0) },
  horses: { file: 'horses.mp3', vol: (s) => (s.heard && s.heard.riders ? 0.3 * near(s) : 0) } };
const LEVEL = 0.42, WAR = /rhapsomates|1156-raid|ibelins|agridi|ev-1373|ev-1426|siege-|dandolo|khalil/; // music stays in the background, and lower still in the hard memories

const CSS = `#snd{position:fixed;z-index:5;right:12px;bottom:calc(var(--tlh,90px) + 74px);width:34px;height:32px;padding:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.6);border:1px solid var(--line);color:var(--ink);cursor:pointer;border-radius:0;box-shadow:none}
#snd:hover,#snd:focus-visible{background:#fff;border-color:var(--cy);box-shadow:0 0 12px rgba(100,200,235,.55)}#snd svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5}
#snd .w{opacity:1;transition:opacity .2s}#snd .x{opacity:0}#snd.off .w{opacity:0}#snd.off .x{opacity:1}#snd.off{color:var(--muted)}
body.ev-open #snd{bottom:auto;top:12px;right:118px}body.ev-open #coords,body.ev-open .coords{margin-right:44px}
@media(max-width:900px){body.ev-open #snd{right:58px}#snd{right:14px}}`;

export function createSound({ base, state, music = MUSIC, place = PLACE, startOn = true }) {
  { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  const btn = document.createElement('button'); btn.id = 'snd'; btn.type = 'button';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="x" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>'; document.body.appendChild(btn);
  const saved = (() => { try { return localStorage.getItem('nicosia-sound'); } catch (e) { return null; } })();
  let on = saved ? saved === 'on' : startOn, awake = false, main = 0, ctx = null;
  const face = () => { btn.classList.toggle('off', !on); btn.setAttribute('aria-pressed', String(on)); btn.title = (on ? 'Sound is on. Click to mute' : 'Sound is off. Click to hear the city') + ' (key M)'; btn.setAttribute('aria-label', on ? 'Mute the sound' : 'Turn the sound on'); }; face();

  // one playing file: its loudness v walks slowly to `goal`; a silent one is paused, so it costs nothing
  const voices = new Set(), canSet = (() => { const a = new Audio(); a.volume = 0.5; return a.volume === 0.5; })(); // iPhones ignore volume on a media element: there a gain node does it
  function voice(file, sec) {
    const a = new Audio(); a.preload = 'none'; a.src = base + file; let gain = null;
    const V = { a, v: 0, goal: 0, sec, bad: false, playing: false, set(x) { if (canSet) a.volume = x; else { if (!gain && ctx) { gain = ctx.createGain(); ctx.createMediaElementSource(a).connect(gain); gain.connect(ctx.destination); } if (gain) gain.gain.value = x; } },
      play() { if (V.playing || V.bad) return; V.playing = true; V.set(V.v * main); const p = a.play(); if (p) p.catch(() => { V.playing = false; if (a.error) V.bad = true; }); }, pause() { if (V.playing) { V.playing = false; a.pause(); } } };
    a.onerror = () => { V.bad = true; V.playing = false; }; voices.add(V); return V;
  }
  // a recording without an end: two copies, the second comes in while the first goes out
  function bed(file) {
    const P = [voice(file, 2.5), voice(file, 2.5)]; let k = 0;
    return (vol) => { const a = P[k], b = P[1 - k], L = a.a.duration || 0, left = L - a.a.currentTime; if (vol > 0 && L && a.playing && left < 3) { b.a.currentTime = 0; a.goal = 0; k = 1 - k; P[k].goal = vol; return; } a.goal = vol; if (a.a.ended) a.a.currentTime = 0; };
  }
  const beds = {}; let per = null, cur = null, rest = 0;
  function playMusic(s, now) {
    const P = music.find((p) => s.year < p.to) || music[music.length - 1]; const level = s.ev && WAR.test(s.ev.id) ? LEVEL * 0.6 : LEVEL;
    if (P !== per) { if (!per || P.files.join() !== per.files.join()) { if (cur) { cur.goal = 0; cur = null; } rest = now + 2500; } per = P; } // the old period's piece fades out while the new one waits a moment
    if (cur && (cur.bad || cur.a.ended)) { cur.playing = false; cur.goal = 0; rest = now + (cur.bad ? 1000 : 25000 + Math.random() * 35000); cur = null; }
    if (!cur && P.files.length && now > rest) { P.i = P.i == null ? Math.floor(Math.random() * P.files.length) : (P.i + 1) % P.files.length; P.V = P.V || {}; const f = P.files[P.i]; cur = P.V[f] = P.V[f] || voice(f, 7); if (cur.a.ended) cur.a.currentTime = 0; }
    if (cur) cur.goal = level;
  }
  let last = 0, nextLook = 0;
  function tick() {
    const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now; const want = on && awake && !document.hidden ? 1 : 0; if (!want && main === 0) return;
    main += Math.sign(want - main) * Math.min(Math.abs(want - main), dt / (want ? 1.5 : 0.35));
    if (want && now > nextLook) { nextLook = now + 400; const s = state(); if (s) { playMusic(s, now); for (const n in place) if (place[n].file) { const q = place[n].vol(s); if (q > 0.01 || beds[n]) (beds[n] = beds[n] || bed(place[n].file))(q > 0.01 ? q : 0); } } }
    for (const V of voices) { if (want) V.v += Math.sign(V.goal - V.v) * Math.min(Math.abs(V.goal - V.v), dt / V.sec * 0.5); if (want && V.goal > 0 && !V.playing && !V.a.ended) V.play(); V.set(Math.max(0, Math.min(1, V.v * main))); if ((V.goal === 0 && V.v <= 0.001) || main === 0) V.pause(); }
  }
  const wake = () => { if (!on) return; if (!canSet && !ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC({ latencyHint: 'playback' }); } if (ctx && ctx.state !== 'running') ctx.resume(); awake = true; };
  const set = (v) => { on = v; try { localStorage.setItem('nicosia-sound', v ? 'on' : 'off'); } catch (e) { /* private window */ } face(); wake(); };
  btn.onclick = (e) => { e.stopPropagation(); set(!on); };
  addEventListener('keydown', (e) => { if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !/input|textarea|select/i.test((e.target && e.target.tagName) || '')) set(!on); });
  for (const n of ['pointerdown', 'keydown', 'touchend']) addEventListener(n, (e) => { if (!btn.contains(e.target)) wake(); }, { passive: true }); // browsers allow sound only after the visitor has touched the page
  setInterval(tick, 80);
  return { set, get on() { return on; }, info: () => ({ on, awake, main: +main.toFixed(2), music: cur ? decodeURIComponent(cur.a.src.split('/').pop()) : null, voices: [...voices].filter((V) => V.v > 0 || V.playing).map((V) => [V.a.src.split('/').pop(), +V.v.toFixed(3), +V.goal.toFixed(3), V.playing, +V.a.currentTime.toFixed(1), V.bad]) }) };
}
