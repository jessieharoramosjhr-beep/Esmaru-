/* =====================================================================================================================
   055zzzzzzzm HELD16: the trees and plants in view are kept from one picture to the next instead of being looked for again (HH.held16).
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly". Work sheet 58, docs/PERFORMANCE.md.
   Why: [M] in every picture each tree, bush, fern, tuft and flower of the island was asked again whether it stands in the picture, how far off it is, how old it looks and which mesh that takes: 3.4 ms of
   17 on the way home (1.14.30, iPhone profile, this computer), and nearly always the answer was the one of the picture before.
   What: each of the functions that put plants into the lists (trees 008, ground cover 012, wild plants 036, bushes 055zzzzz5, grass on the roofs 055zzzzz7, meadow edges 031, what grows on 054, the old tree's things
   013) is run with a view somewhat wider than the picture and what it adds is kept. In the pictures after that only the kept ones are gone through, and those in view are put into the lists: the very same
   numbers. It is run again once the lens has moved a step or turned as far as the wider view allows, after a quarter of a second, and at once when something about it changed (the season, the quality, a tree
   more or less, a scene, the eye it is seen through).
   Each plant is asked by its own size whether it is in view (its mesh is measured once), not by the square it stands in: so fewer are drawn than before, and none that could be seen is missing
   (tests/held-plants.cjs compares both ways while she walks and turns).
   Not held: a tree that shivers, grows or falls, a plant that is being gathered, the town view, and whatever a scene moves about.
   Frame rules: lists of numbers that are used again; nothing is made anew in a picture once they are long enough.
   Off with ?held=0 or HH.held16.on = false.
   ===================================================================================================================== */
HH.held16 = (() => {
  const api = { on: !/[?&]held=0/.test(location.search), looked: 0, kept: 0, plain: 0, added: 0, left: 0, err: null, all: [] };
  const WIDE = .17, STEP = 1.25, LAST = .27;   /* radians, metres, seconds */
  /* ---------- how large a mesh is: the middle of it above its foot, and how far it reaches from there ---------- */
  function size(M) {
    const V = M.V; if (!V || !V.length) return 0; let lo = 1e9, hi = -1e9, r = 0; for (let i = 1; i < V.length; i += 9) { if (V[i] < lo) lo = V[i]; if (V[i] > hi) hi = V[i]; } const c = (lo + hi) / 2;
    for (let i = 0; i < V.length; i += 9) { const y = V[i + 1] - c, d = V[i] * V[i] + y * y + V[i + 2] * V[i + 2]; if (d > r) r = d; } M.heldV = V; M.heldY = c; M.heldR = Math.sqrt(r) * 1.08; return 1;
  }
  /* ---------- what they all depend on; asked once a picture ---------- */
  const K = new Float64Array(16); let ver = 0, asked = false, plain = false, eyes = true, T = 0;
  function ask() {
    asked = true; T = performance.now() / 1000; eyes = ownEyes82(); let c = 0, i = 0; const put = v => { if (K[i] !== v) { K[i] = v; c = 1; } i++; };
    put(treeSeason()); put(S.quality ?? 1); put(S.dist ?? 0); put(IN.on ? 1 : 0); put(CAS.on ? 1 : 0); put(eyes ? 1 : 0); put(CINE84.on ? 1 : 0); put(CINE69.scene ? 1 : 0); put(treeCanopies.length); put(treeSaplings.length); put(TT.fall.length);
    put(IB82.swept && IB82.swept.on ? IB82.swept.x + IB82.swept.z * 1e4 : 0); put(VALE63.structures ? VALE63.structures.length : 0); put(ISL81.cut ? 1 : 0); put(S.edges116 === false ? 0 : 1); put(typeof SEED === 'undefined' ? 0 : SEED);
    if (c) ver++; plain = bmOn || TT.shake.size > 0 || T - (TT.grow16 || -9) < .2; if (!plain && F119.shake.size) for (const t of F119.shake.values()) if (T - t < .8) { plain = true; break; }
  }
  HH.on('render:before', () => { asked = false; }, { id: 'render@held16', owner: 'claudeA', order: 2, stage: 'render#light116' });
  /* ---------- the wider view ---------- */
  const see = frusSphere, wide = (x, y, z, r) => { const a = x - camEx, b = y - camEy, c = z - camEz; return see(x, y, z, r + STEP + WIDE * Math.sqrt(a * a + b * b + c * c)); };
  /* still the view it was kept for: each side of the picture turned by less than `turn`, the lens moved by less than `step` */
  function near(s, turn, step) {
    const a = camEx - s.x, b = camEy - s.y, c = camEz - s.z; if (a * a + b * b + c * c > step * step) return false; const p = FR.p, q = s.p, t = turn * turn;
    for (let i = 0; i < 16; i += 4) { const l = p[i] - q[i], m = p[i + 1] - q[i + 1], n = p[i + 2] - q[i + 2]; if (l * l + m * m + n * n > t) return false; } return true;
  }
  const slot = () => ({ t: -9, x: 0, y: 0, z: 0, p: new Float64Array(24), ver: -1, far: 0, n: 0, d: new Float32Array(14 * 128), s: new Float32Array(4 * 128), L: [], used: 0 });
  /* L: for each mesh that got something, { q: its list, from, n, w: numbers a plant }; made once for a place in it and used again */
  function room(s, n, w) { const a = n * w, b = n * 4; if (s.at + a > s.d.length) { const d = new Float32Array(Math.max(s.d.length * 2, s.at + a)); d.set(s.d); s.d = d; } if (s.n * 4 + b > s.s.length) { const d = new Float32Array(Math.max(s.s.length * 2, s.n * 4 + b)); d.set(s.s); s.s = d; } }
  function keep(s, q, from, w, M) {
    const n = q.n - from, d = q.d; room(s, n, w); let e = s.L[s.l]; if (!e) s.L[s.l] = e = { q: null, at: 0, from: 0, n: 0, w: 0 }; s.l++; e.q = q; e.at = s.at; e.from = s.n; e.n = n; e.w = w; const D = s.d, C = s.s; if (M && M.V && M.heldV !== M.V) size(M);
    const known = M ? !!M.V && M.heldV === M.V : true; let o = from * w, a = s.at, k = s.n * 4;
    for (let i = 0; i < n; i++, o += w, k += 4) {
      for (let j = 0; j < w; j++) D[a++] = d[o + j]; const X = D[a - w + 4], Y = D[a - w + 5], Z = D[a - w + 6], m = Math.max(Math.abs(X), Math.abs(Y), Math.abs(Z));
      C[k] = d[o]; C[k + 2] = d[o + 2]; if (!M) { C[k + 1] = d[o + 1]; C[k + 3] = 1.25 * Math.sqrt(X * X + Y * Y + Z * Z) + .4; } else if (known) { C[k + 1] = d[o + 1] + M.heldY * Y; C[k + 3] = M.heldR * m * 1.06 + .35; } else { C[k + 1] = d[o + 1]; C[k + 3] = 1e6; }
    }
    s.at = a; s.n += n;
  }
  function show(s) {   /* the ones in view into the lists */
    const D = s.d, C = s.s, p = FR.p; for (let l = 0; l < s.l; l++) {
      const e = s.L[l], q = e.q, w = e.w; let k = e.from * 4, a = e.at, o = q.n * w; if (o + e.n * w > q.d.length) { let m = q.d.length; while (m < o + e.n * w) m *= 2; const d = new Float32Array(m); d.set(q.d); q.d = d; } const d = q.d;
      next: for (let i = 0; i < e.n; i++, k += 4, a += w) { const x = C[k], y = C[k + 1], z = C[k + 2], r = -C[k + 3]; for (let j = 0; j < 24; j += 4) if (p[j] * x + p[j + 1] * y + p[j + 2] * z + p[j + 3] < r) { api.left++; continue next; } for (let j = 0; j < w; j++) d[o++] = D[a + j]; q.n++; api.added++; }
    }
  }
  /* ---------- a function that only puts plants into the lists ---------- */
  function hold(name, f, k) {
    const A = slot(), B = slot(), me = { name, looked: 0, kept: 0, on: true, slots: [A, B] }; api.all.push(me); const turn = WIDE * k, rest = LAST * (1.7 - k); let from82 = 0;
    return function (far) {
      if (!asked) ask(); if (!api.on || !me.on || plain || !IB.ext) { api.plain++; return f.apply(this, arguments); }
      const step = eyes ? STEP : .4, v = typeof far === 'number' ? far : 0;
      for (let i = 0; i < 2; i++) { const s = i ? B : A; if (s.ver === ver && T - s.t < rest && T >= s.t && Math.abs(v - s.far) <= .04 * v && near(s, turn, step)) { s.used = T; me.kept++; api.kept++; show(s); return; } }
      const s = A.used <= B.used ? A : B, Q = IB82.q, q = IB.q; me.looked++; api.looked++; for (const n in Q) Q[n].held = Q[n].n; for (const n in q) q[n].held = q[n].n;
      s.ver = -1; frusSphere = wide; try { f.apply(this, arguments); } finally { frusSphere = see; }
      s.n = s.l = s.at = 0; for (const n in Q) { const e = Q[n], b = e.held || 0; if (e.n > b) { keep(s, e, b, 12, IB82.M[n]); e.n = b; } } for (const n in q) { const e = q[n], b = e.held || 0; if (e.n > b) { keep(s, e, b, 14, null); e.n = b; } }
      s.t = s.used = T; s.x = camEx; s.y = camEy; s.z = camEz; s.far = v; for (let i = 0; i < 24; i++) s.p[i] = FR.p[i]; s.ver = ver; show(s);
    };
  }
  api.hold = hold;
  try {
    treesAdd16 = hold('trees', treesAdd16, .95); drawFlora119 = hold('wild plants', drawFlora119, .82); cover16 = hold('ground cover', cover16, .88); if (typeof bushAdd16 === 'function') bushAdd16 = hold('bushes', bushAdd16, .7);
    l116EdgeDraw = (g => { const h = hold('meadow edges', g, .76); return function () { return CINE69.scene && CINE69.scene.landingEye ? g.apply(this, arguments) : h.apply(this, arguments); }; })(l116EdgeDraw);
    valeDetail835 = hold('by the houses', valeDetail835, .92); spiralDraw834 = hold('the spiral stone', spiralDraw834, .79); stripsDraw831 = hold('strips of cloth', stripsDraw831, .85); plDraw = hold('what grows', plDraw, .73);
    if (HH.homes16 && HH.homes16.drawGrass) HH.homes16.drawGrass = hold('grass on the roofs', HH.homes16.drawGrass, .97);
  } catch (x) { api.err = String(x && x.stack || x).slice(0, 300); }
  api.state = () => ({ on: api.on, looked: api.looked, kept: api.kept, plain: api.plain, added: api.added, left: api.left, err: api.err, of: api.all.map(m => [m.name, m.looked, m.kept, m.slots[0].n, m.slots[1].n]) });
  return api;
})();
