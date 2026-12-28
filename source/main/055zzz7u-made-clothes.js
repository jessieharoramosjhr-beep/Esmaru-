/* =====================================================================================================================
   055zzz7u MADECLOTHES16: whoever is made in the creator wears the old wardrobe as if it had been cut for them.
   What: the tunics, shirts, kirtles, hose, shoes and belts the game sews by itself are taken in to this person's own skin (TAILOR16, 055zzz7m), and the skin that is
   well under them is left out of the picture, so nothing comes through. Keilan hides and plaited skirts are not touched: those are cut to the body already (GARB16, 055zzz7d).
   Why: Jessie, 24 Dec 2026: "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of interacting with the skin the way
   real fabric would"; 27 Dec 2026: the creator goes live only when body, skin and clothes look right too. The old clothes were cut on the game's general body: laid over a made one
   (055zzz7g), chest, shoulders, elbows and seat came through the linen.
   How: the fitting takes about a tenth of a second or more, too long between two frames, so it is done in a worker, by the very words of TAILOR16 (no worker: here, one person
   at a time). A new person is drawn as before until their clothes are ready; someone already seen keeps what they had on until the new clothes are.
   Research (docs/CLOTHING.md): a man of the 1490s wore his doublet close, laced to the hose [S]; how many millimetres [G].
   Frame rules: nothing is made in a draw except the one request; three outfits a person are kept, and all of them go when the person goes.
   ===================================================================================================================== */
const MADECLOTHES16 = (() => {
  const api = { on: true, err: null, made: 0, ms: 0, build: 0, worker: null }, none = new Float32Array(0);
  if (typeof MADEDRAW16 === 'undefined' || typeof PEOPLE16 === 'undefined' || typeof TAILOR16 === 'undefined') return api;
  const PART = new Uint8Array(56); for (const [p, l] of [[4, [2, 14, 15]], [1, [3, 5, 16, 17]], [2, [4, 6, 18, 20]], [3, [19, 21]], [5, [7, 9]], [6, [8, 10]], [7, [22, 23, 24, 25]]]) for (const b of l) PART[b] = p; PART.fill(3, 26);
  const buffer = (t, d) => { const q = t === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING, was = gl.getParameter(q), b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); gl.bindBuffer(t, was); return b; };
  const all = new Set();   /* everyone with clothes of this kind: { r, sets: Map, now } */
  const of = r => r.clothes16 || (all.add(r), r.clothes16 = { sets: new Map(), now: null, bad: 0 });
  const drop = c => { if (!c) return; for (const k of ['buf', 'legBuf1411', 'armBuf63']) if (c.m && c.m[k]) { gl.deleteBuffer(c.m[k]); c.m[k] = null; } for (const k of ['ib', 'fb']) if (c[k]) { gl.deleteBuffer(c[k]); c[k] = null; } };
  api.forget = r => { const C = r && r.clothes16; if (!C) return; for (const c of C.sets.values()) drop(c); C.sets.clear(); C.now = null; all.delete(r); r.clothes16 = null; };
  /* Keilan clothes are cut to the body elsewhere */
  const keilan = (dn, age) => { if (typeof GARB16 === 'undefined' || !GARB16.usable()) return false; return !!(GARB16.lookOf && GARB16.lookOf(dn, age)); };

  /* ---------- the tailor's own bench ---------- */
  let bench = null, turn = 0, busy = null; const waiting = [];
  function worker() {
    if (bench !== null) return bench; bench = false;
    try {
      const src = 'const T=(' + TAILOR_WORK16.toString() + ')();onmessage=e=>{const q=e.data;try{const b={f:q.f,n8:new Int8Array(q.f.buffer),n:q.n,part:q.part,O:q.O,tailor:null};T.fit(q.V,b);const hide=T.cover(q.V,b);postMessage({id:q.id,V:q.V,hide,ms:T.ms},[q.V.buffer,hide.buffer])}catch(x){postMessage({id:q.id,err:String(x&&x.message||x)})}}';
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = new Worker(url); w.onmessage = e => done(e.data); w.onerror = e => { api.err = 'worker: ' + (e.message || '?'); w.terminate(); bench = false; if (busy) { const b = busy; busy = null; waiting.unshift(b); } next(); }; bench = w;
    } catch (x) { bench = false; }
    api.worker = !!bench; return bench;
  }
  function next() {
    if (busy || !waiting.length) return; const j = busy = waiting.shift(), r = j.r;
    if (!r.pos || !r.G || r.G !== j.G || r.clothes16 !== j.C) { busy = null; j.C.asked = null; return next(); }
    const o = MADEDRAW16.shared(), n = o.n, F = new Float32Array(n * 12), B = new Int8Array(F.buffer), part = api.part || (api.part = Uint8Array.from({ length: n }, (_, i) => { let b = 0; const w = i * 32; for (let k = 1; k < 4; k++) if (o.fix[w + 8 + k] > o.fix[w + 8 + b]) b = k; return PART[o.fix[w + 4 + b]]; }));
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { F[i * 12 + c] = r.pos[i * 3 + c]; B[i * 48 + 12 + c] = r.nor[i * 3 + c]; }
    const q = { id: j.id, V: j.V, f: F, n, part, O: j.G.O.map(p => Array.from(p)) }, w = worker();
    if (w) w.postMessage(q, [q.V.buffer, F.buffer]); else setTimeout(() => { try { const b = { f: F, n8: B, n, part, O: q.O, tailor: null }; TAILOR16.fit(q.V, b); done({ id: q.id, V: q.V, hide: TAILOR16.cover(q.V, b), ms: TAILOR16.ms }); } catch (x) { done({ id: q.id, err: String(x && x.message || x) }); } }, 0);
  }
  function done(a) {
    const j = busy; if (!j || a.id !== j.id) return; busy = null; j.C.asked = null; const r = j.r;
    if (a.err) { api.err = 'tailor: ' + a.err; j.C.bad = performance.now(); return next(); }
    if (r.clothes16 !== j.C || r.G !== j.G) return next();   /* gone, or grown, while it was being sewn */
    const o = MADEDRAW16.shared(), J = o.J, H = a.hide, cut = (I, split) => { const out = new Uint16Array(I.length); let n = 0, head = 0; for (let t = 0; t < I.length; t += 3) { if (t === split) head = n; const p = I[t], q = I[t + 1], s = I[t + 2]; if (H[p] === 255 && H[q] === 255 && H[s] === 255) continue; out[n++] = p; out[n++] = q; out[n++] = s; } return { I: out.subarray(0, n), head, n }; };
    const near = cut(o.idx, J.head), far = cut(o.far, J.farHead), at = [], by = [];
    for (let i = 0; i < o.n; i++) if (H[i]) { const k = Math.min(H[i], 160) / 1.27e6; at.push(i); for (let c = 0; c < 3; c++) by.push(-r.nor[i * 3 + c] * k); }
    let V = a.V; if (j.rest.length) { V = new Float32Array(a.V.length + j.rest.length); V.set(a.V); V.set(j.rest, a.V.length); }
    const legs = []; for (let i = 0; i < V.length; i += 48) { let ok = true; for (let k = 0; k < 3; k++) { const b = Math.floor(V[i + k * 16 + 9] + .02); if (!(b >= 7 && b <= 10 || b >= 22 && b <= 25)) ok = false; } if (ok) for (let k = 0; k < 48; k++) legs.push(V[i + k]); }
    const c = { key: j.key, G: j.G, ib: buffer(gl.ELEMENT_ARRAY_BUFFER, near.I), fb: buffer(gl.ELEMENT_ARRAY_BUFFER, far.I), head: near.head, n: near.n, farHead: far.head, far: far.n, push: { at: Uint32Array.from(at), by: Float32Array.from(by) }, used: performance.now(),
      m: { buf: buffer(gl.ARRAY_BUFFER, V), n: V.length / 16, D: j.G.D, stride: 16, makeHuman63: true, armVerts63: none, legVerts1411: new Float32Array(legs) } };
    const S = j.C.sets, old = S.get(j.key); if (old) drop(old); S.set(j.key, c); if (S.size > 3) { let far = null; for (const q of S.values()) if (q !== c && q !== j.C.now && (!far || q.used < far.used)) far = q; if (far) { drop(far); S.delete(far.key); } }
    api.made++; api.ms = a.ms; next();
  }
  /* the clothes as the game sews them, split in what lies on the body and what sits on the head */
  function order(r, C, dn, age, ok, eff, key) {
    if (C.asked || C.bad && performance.now() - C.bad < 15000) return; C.asked = key; const t0 = performance.now(), out = eff || dn.out[ok] || dn.out.everyday;
    const v = buildHuman({ ...dn, out: { ...dn.out, [ok]: out } }, ageBucket(age), ok).v, cloth = [], rest = [];
    for (let i = 0; i < v.length; i += 48) { const m = Math.floor(v[i + 12] % 32 + .02); if (!(m === 1 || m === 3 || m === 4 || m >= 15)) continue; let head = true; for (let k = 0; k < 3; k++) { const b = Math.floor(v[i + k * 16 + 9] + .02); if (b !== 2 && b !== 14 && b !== 15) head = false; } const to = head ? rest : cloth; for (let k = 0; k < 48; k++) to.push(v[i + k]); }
    api.build = +(performance.now() - t0).toFixed(1); waiting.push({ id: ++turn, r, C, G: r.G, key, V: new Float32Array(cloth), rest: new Float32Array(rest) }); next();
  }

  /* ---------- who is being drawn, and in what ---------- */
  let ask = null, cur = null; const keys = new WeakMap(), keyOf = o => { let k = keys.get(o); if (!k) keys.set(o, k = JSON.stringify(o)); return k; };
  /* another suit written into the same object is another suit: the maker counts _v up then */
  const outKey = (dn, ok, eff) => eff ? JSON.stringify(eff) : ok + ':' + (dn._v || 0) + ':' + JSON.stringify(dn.out[ok] || dn.out.everyday);
  HH.on('drawHumanMesh:before', function (dn, age, ok, eff) { cur = null; ask = dn && dn.face16 ? { dn, age, ok, eff } : null; }, { id: 'drawHumanMesh@madeclothes16', owner: 'claudeA', order: 899989 });
  HH.on('drawHumanMesh:after', function () { cur = ask = null; }, { id: 'drawHumanMesh@madeclothes16after', owner: 'claudeA', order: 900040 });
  const take0 = PEOPLE16.take; PEOPLE16.take = function (dn, name) {
    const e = take0.apply(this, arguments); cur = null; if (!e || !ask || ask.dn !== dn || typeof name !== 'string' || !name.startsWith('made:')) return e; const r = MADEDRAW16.people.get(dn.uid); if (!r || r.e !== e) return e;
    if (!api.on || keilan(dn, ask.age)) { wear(r, null); return e; }
    const sewn = typeof MADEWEAR16 !== 'undefined' && MADEWEAR16.state ? MADEWEAR16.state(dn, ask.age, ask.ok) : null;      /* cut and draped, 055zzz7x: these before the old ones */
    if (sewn && sewn !== 'wait') { const c = MADEWEAR16.under(sewn), C = of(r); if (c) { C.shown = 1; wear(r, c); return e; } }
    if (sewn === 'wait' && !of(r).now) { if (of(r).shown) return e; PEOPLE16.drop(); return null; }
    if (of(r).now && !r.clothes16.now.m) wear(r, null);      /* the sewn ones have been put away */
    const C = of(r), key = outKey(dn, ask.ok, ask.eff), c = C.sets.get(key); if (!c || c.G !== r.G) order(r, C, dn, r.age, ask.ok, ask.eff, key);
    const on = c || C.now; if (!on) { if (C.bad || C.shown) return e; PEOPLE16.drop(); return null; }   /* seen for the first time: the old picture until everything is ready */
    C.shown = 1; on.used = performance.now(); wear(r, on); cur = { dn, m: on.m }; return e;
  };
  /* the skin under the cloth: left out, and at the edges drawn in by some millimetres */
  function wear(r, c) { const C = r.clothes16, was = C && C.now || null; if (was === c && (!c || r.push === c.push)) return; if (C) C.now = c; r.e.wear16 = c; MADEDRAW16.push(r, c ? c.push : null); }
  const mesh0 = meshFor; meshFor = function (dn) { return cur && cur.dn === dn && cur.m.buf ? cur.m : mesh0.apply(this, arguments); };
  const free0 = MADEDRAW16.free; MADEDRAW16.free = function (n) { const e = MADEDRAW16.entry(n); if (e) e.wear16 = null; for (const r of all) if (r.name === n) { r.push = null; api.forget(r); } return free0.apply(this, arguments); };
  api.ready = dn => { const r = dn && MADEDRAW16.people.get(dn.uid); if (r && typeof MADEWEAR16 !== 'undefined' && MADEWEAR16.setOf && WEAR16.usable()) { const s = MADEWEAR16.setOf(dn, r.age, 'everyday'), q = s && WEAR16.sets.get(s + '@made:' + dn.uid); if (q) return q.state === 1; } return !!(r && r.clothes16 && r.clothes16.now && !r.clothes16.asked) || keilan(dn, r && r.age); };
  if (typeof window !== 'undefined') window.MADECLOTHES16 = api; return api;
})();
