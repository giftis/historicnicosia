// ISLAND FILM (24.12.2026, owner: the film stops for a moment at every change of scene): work that can stop in the middle.
// A maker of a scene runs in one go, and a whole town takes from 0.2 to 1 second: for as long as that the film stood still. With this file a scene can also be made in small pieces, a few
// thousandths of a second in every picture of the sentences before. Nobody has to write a scene differently for that: the text of the maker (and of the helpers it uses) is read once more and
// gets a place to stop after each of its statements and in every round of its loops. Everything else stays as it is written, and in the same order, so every chance number, and with it every
// house and tree, is the same (checked for all scenes, 24.12.2026: the same numbers in every shape, place and colour). Whatever cannot be read this way is done in one go, as before.
import * as THREE from 'three';

let until = 0, seen = 0, every = 0, left = 0; // when the present piece of work has to end; when the clock was asked last, and after how many places it is asked again
export const slice9 = (ms) => { seen = performance.now(); until = seen + ms; every = left = 0; };
export const STOPS9 = { // what the texts with places to stop refer to; the helpers that can stop are added to it by name (add9)
  now: () => { seen = performance.now(); every = left = 0; return seen > until; }, // is the time over? (after each statement of a maker itself)
  // the same inside loops, where asking the clock at every place took longer than the work itself: when the places follow each other quickly it is asked only at every 40th
  late: () => { if (left-- > 0) return false; const t = performance.now(), d = t - seen; every = d < .1 ? Math.min(40, every * 2 + 1) : d < .5 ? every : every >> 2; left = every; seen = t; return t > until; },
  list: (x) => { if (!Array.isArray(x)) throw new Error('not a list'); return x; },
  // the light on a surface of triangles: the very sums of three.js (computeVertexNormals), a few hundred triangles at a time
  * light(g) {
    if (!g.index) { g.computeVertexNormals(); return; } const p = g.attributes.position.array, ix = g.index.array, n = new Float32Array(p.length);
    for (let i = 0; i < ix.length; i += 3) {
      if (i % 1500 === 0 && STOPS9.now()) yield; const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, x = p[b], y = p[b + 1], z = p[b + 2], ux = p[c] - x, uy = p[c + 1] - y, uz = p[c + 2] - z, vx = p[a] - x, vy = p[a + 1] - y, vz = p[a + 2] - z;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; n[a] += nx; n[a + 1] += ny; n[a + 2] += nz; n[b] += nx; n[b + 1] += ny; n[b + 2] += nz; n[c] += nx; n[c + 1] += ny; n[c + 2] += nz;
    }
    if (STOPS9.now()) yield; for (let i = 0; i < n.length; i += 3) { const x = n[i], y = n[i + 1], z = n[i + 2], l = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); n[i] = x * l; n[i + 1] = y * l; n[i + 2] = z * l; }
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  },
};
// helpers that can stop: name.it(...) does the same work as name(...), in pieces. read = (text) => eval(text), written in the file where the helpers stand, so that the text sees what they see
export function add9(helpers, read) { for (const k in helpers) { const f = helpers[k]; let g = null; f.it = (...a) => (g || (g = pieces9(f, read)))(...a); STOPS9[k] = f; } }

const STOP = 'if (STOPS9.late()) yield; ', STOP0 = 'if (STOPS9.now()) yield; ';
// the same function, with places to stop
export function pieces9(f, read) { try { const s = f.toString(), own = {}; cut(s, new Set(), own); return read(cut(s, new Set(own.list))); } catch (e) { console.warn('made in one go: ' + (f.name || 'a scene'), e.message); return function* (...a) { return f(...a); }; } }
// s: the text. fine: the functions inside it that can stop too (those declared as "function name(...)" and called only from the text itself, not from another function inside it); own.list: their names, found in a first reading
function cut(s, fine, own) {
  const m = /^(?:function\s*)?[\w$]*\s*(?=\()/.exec(s); if (!m) throw new Error('not a plain function'); let i = m[0].length, a = i, o = '(function* ', last = '=', said = new Map(); const calls = new Map(), told = [], more = (M, w) => M.set(w, (M.get(w) || 0) + 1); // i: how far it has been read; a: how far it has been written out again (o)
  const mine = new Set(Object.keys(STOPS9).filter((k) => !STOPS9[k].it || new RegExp('\\bfunction\\s+' + k + '\\b|\\b' + k + '\\s*=[^=>]').test(s.slice(i)))); // a name that this text gives to something of its own does not mean the helper
  const put = (t, to = i) => { o += s.slice(a, i) + t; a = i = to; }, word = () => /^[\w$]*/.exec(s.slice(i, i + 40))[0];
  const gap = () => { for (;;) { if (' \n\t\r'.includes(s[i])) i++; else if (s[i] === '/' && s[i + 1] === '/') i = s.indexOf('\n', i); else if (s[i] === '/' && s[i + 1] === '*') i = s.indexOf('*/', i + 2) + 2; else return; } }; // past spaces and comments
  const next = () => { // past one word, one text in quotes, one pattern (/^Palm/) or one sign
    const c = s[i], z = s.length; let k = i + 1; if (i >= z) throw new Error('unexpected end'); if (/[\w$]/.test(c)) { while (k < z && /[\w$]/.test(s[k])) k++; more(said, s.slice(i, k)); }
    else if (c === "'" || c === '"' || c === '`') { while (k < z && s[k] !== c) k += s[k] === '\\' ? 2 : 1; k++; }
    else if (c === '/' && '(,=:[!&|?{};>'.includes(last)) { for (let set = false; k < z && (s[k] !== '/' || set); k++) { if (s[k] === '\\') k++; else if (s[k] === '[') set = true; else if (s[k] === ']') set = false; } k++; }
    last = s[k - 1]; i = k; gap(); };
  const pair = () => { let d = 0; do { if ('([{'.includes(s[i])) d++; else if (')]}'.includes(s[i])) d--; next(); } while (d); }; // past a pair of brackets with everything in it, as it is
  const terms = () => { // an expression or a declaration, up to ";" or to a closing bracket; what stands inside a function is left as it is
    while (!';)]}'.includes(s[i])) {
      if (s[i] === '=' && s[i + 1] === '>') { i += 2; last = '>'; gap(); if (s[i] === '{') pair(); else while (!',;)]}'.includes(s[i])) if ('([{'.includes(s[i])) pair(); else next(); continue; }
      if (s[i] === '{') { pair(); continue; } if (s[i] === '(' || s[i] === '[') { next(); terms(); next(); continue; }
      const w = last === '.' ? '' : word(), call = w && s[i + w.length] === '('; if (call) more(calls, w);
      if (call && (fine.has(w) || (STOPS9.hasOwnProperty(w) && !mine.has(w)))) { put('(yield* ' + (fine.has(w) ? w : 'STOPS9.' + w + '.it') + '(', i + w.length + 1); last = '('; gap(); terms(); i++; put(')'); last = ')'; gap(); continue; }
      if (w && s.startsWith('.computeVertexNormals()', i + w.length)) { put('(yield* STOPS9.light(' + w + '))', i + w.length + 23); last = ')'; gap(); continue; }
      next();
    } };
  const head = () => { next(); for (;;) { terms(); if (s[i] !== ';') break; next(); } next(); }; // ( ... ) after for, while, if
  const body = () => { if (s[i] === '{') { next(); put(STOP); block(); next(); } else { put('{ '); statement(); put((last === ';' ? ' ' : '; ') + STOP + '} '); } }; // of a loop: a place to stop in every round
  const statement = () => {
    const w = word();
    if (s[i] === '{') { next(); block(); next(); }
    else if (w === 'for' || w === 'while') { next(); head(); body(); }
    else if (w === 'do') { next(); body(); if (word() !== 'while') throw new Error('do without while'); next(); head(); if (s[i] === ';') next(); }
    else if (w === 'switch') { next(); head(); next(); block(); next(); }
    else if (w === 'try') { do { next(); if (s[i] === '(') pair(); next(); block(); next(); } while (word() === 'catch' || word() === 'finally'); }
    else if (/^[\w$]+\s*:\s*(?:for|while|do)\b/.test(s.slice(i, i + 60))) { next(); next(); statement(); } // a loop with a name
    else if (w === 'if') { next(); head(); statement(); if (word() === 'else') { next(); statement(); } }
    else if (w === 'function') { next(); if (s[i] === '*') throw new Error('a function* inside'); const name = word(); told.push(name); if (fine.has(name)) { put('* '); next(); pair(); next(); block(); next(); } else { next(); pair(); pair(); } }
    else if (w === 'class') throw new Error('"class" is not read');
    else if (!each()) { terms(); if (s[i] === ';') next(); }
  };
  const each = () => { // list.forEach((q, n) => { ... }); is written as a loop, so that it can stop in every round; not if something in it says "return"
    const q = /^([\w$.]+)\.forEach\(\s*(?:\(([^()]*)\)|([\w$]+))\s*=>\s*\{/.exec(s.slice(i, i + 300)); if (!q) return false; const from = i, was = last, body = i + q[0].length - 1, had = new Map(said);
    i = body; last = '>'; pair(); const e = /^\)\s*;?/.exec(s.slice(i, i + 20)), end = i + (e ? e[0].length : 0), stops = !!e && !/\breturn\b/.test(s.slice(body, i)); i = from; last = was; said = had; if (!stops) return false;
    put('{ const $a = STOPS9.list(' + q[1] + '); for (let $k = 0, $n = $a.length; $k < $n; $k++) { let [' + (q[2] != null ? q[2] : q[3]) + '] = [$a[$k], $k, $a]; ' + STOP, body + 1); last = '{'; gap(); block(); put('} } ', end); last = ';'; gap(); return true;
  };
  const block = (stop = STOP) => { while (s[i] !== '}') { const k = i; statement(); if (i === k) throw new Error('not read'); if (s.slice(k, i).includes('(')) put((last === ';' ? '' : '; ') + stop); } }; // (a statement that calls nothing takes no time)
  pair(); if (s[i] === '=' && s[i + 1] === '>') { put('', i + 2); gap(); } if (s[i] !== '{') throw new Error('no block'); next(); block(STOP0);
  if (own) own.list = told.filter((n) => said.get(n) === 1 + (calls.get(n) || 0)); return o + s.slice(a, i) + '})';
}
