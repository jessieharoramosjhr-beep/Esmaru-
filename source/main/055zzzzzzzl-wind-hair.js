/* =====================================================================================================================
   055zzzzzzzl WINDHAIR16 (HH.windHair16): long hair in a wind, hair by hair. Work sheet 73, docs/research/HAIR-MOTION.md.
   Jessie, 29 Dec 2026, on the title: "The only thing I don't like is that her hair looks stringy and oily as hell."
   Why it did: a hairstyle (STRAND16, 055zzz6za) is some three hundred locks, each a ribbon three centimetres wide with twenty-two rows of points. Hanging
     down they lie seven deep and make a full head. A wind spreads them, the sky shows between, and every ribbon is a strip with corners, alike all over and
     dark: what wet or greasy hair looks like. Dry hair is some hundred thousand hairs: air between them, ends that part one by one, no lock with an edge. [G,
     from how dry and wet hair are told apart in docs/research/HAIR-MOTION.md]
   What: made once from the hairstyle's own file, so it is the same head of hair:
     1. the locks again, their bends rounded off (a point takes a part of its neighbours, three times over) and how far down it is written finely: it was
        kept in 127 steps, which made corners in the wind;
     2. wisps (narrow, soft, tapering, always turned to the eye) and single hairs over them, on smooth curves through each lock's rows: beginning inside the
        lock, spreading past its edges toward the ends and between two guides of the wind, so there are no fingers; loose waves that neighbours share; every
        length, some of them stray.
   Drawn by STRAND16.draw for whoever's state says so (st.wind): Lisuna on her rock. Nobody else pays anything for it.
   Cost: the file again out of the browser's store; made in slices of a few milliseconds, one a picture. In play: nothing.
   ===================================================================================================================== */
const WINDHAIR16 = { ms: 0, slices: 0, hairs: 0, hurry: false, err: null };   /* hurry: behind the loading screen nobody sees a longer slice */
HH.windHair16 = (() => {
  const M = WINDHAIR16, STRIDE = 28, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  M.STRIDE = STRIDE;
  /* wisps: narrow, soft, tapering bunches that give it body; hairs: single ones over them, some astray. n / few: how many (small phones), seg: pieces along one, root / end: half its width (metres), spread: how far
     past the lock they go, wave: how high its loose waves are (a wave is some ten centimetres long), lift: how far off the lock. WIRE: the widest half width a point can name */
  const T = M.tune = { wave: .019, WIRE: .008, wisps: { n: 1000, few: 640, seg: 24, root: .0030, end: .00022, spread: 1.0, lift: .010, stray: .05, open: [.10, .34] }, hairs: { n: 1500, few: 800, seg: 20, root: .00034, end: .00016, spread: 1.5, lift: .014, stray: .12, open: [.30, .60] } };
  const few = () => typeof S !== 'undefined' && (S.quality ?? 1) === 0 || typeof iosGpu131 !== 'undefined' && !!iosGpu131 && (navigator.hardwareConcurrency || 4) <= 4;
  function* make(e, b, J) {
    const [n, m] = J.near, sz = e.sz, u16 = new Uint16Array(b, 0, n * 12), u8 = new Uint8Array(b, 0, n * 24), i8 = new Int8Array(b, 0, n * 24), W = 12, G = J.guides.G, Q = 32767;
    /* the locks: rows of equal length, one after the other */
    const locks = []; for (let v = 0; v < n;) { const a0 = u16[v * W + 9]; if (u8[v * 24 + 7]) break; let w = 1; while (v + w < n && u16[(v + w) * W + 9] === a0 && w < 17) w++; let rows = 1; for (let last = a0; v + (rows + 1) * w <= n && rows < 64; rows++) { const a = u16[(v + rows * w) * W + 9]; if (a <= last || u16[(v + rows * w + w - 1) * W + 9] !== a) break; last = a; } if (w > 1 && w < 17 && rows > 5) locks.push([v, w, rows]); v += w * rows; }
    if (locks.length < 60) throw Error('no locks');
    /* 1. the locks again, rounded */
    const P = new Float32Array(n * 3), A = new Float32Array(n), t3 = new Float32Array(64 * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = u16[i * W + k] / 65535 * sz[k]; A[i] = i8[i * 24 + 15] / 254 + .5; }
    for (const [v, w, rows] of locks) for (let c = 0; c < w; c++) for (let turn = 0; turn < 3; turn++) {
      for (let j = 0; j < rows; j++) { const i = v + j * w + c, a = v + Math.max(0, j - 1) * w + c, d = v + Math.min(rows - 1, j + 1) * w + c, f = j && j < rows - 1 ? .5 : 1; for (let k = 0; k < 3; k++) t3[j * 4 + k] = P[i * 3 + k] * f + (P[a * 3 + k] + P[d * 3 + k]) * (1 - f) * .5; t3[j * 4 + 3] = A[i] * f + (A[a] + A[d]) * (1 - f) * .5; }
      for (let j = 0; j < rows; j++) { const i = v + j * w + c; for (let k = 0; k < 3; k++) P[i * 3 + k] = t3[j * 4 + k]; A[i] = t3[j * 4 + 3]; } }
    yield;
    const buffer = N => { const a = new ArrayBuffer(N * STRIDE); return { a, u16: new Uint16Array(a), i16: new Int16Array(a), u8: new Uint8Array(a), i8: new Int8Array(a) }; };
    const X = buffer(n); for (let i = 0; i < n; i++) { const o = i * STRIDE, h = o / 2, s = i * 24; for (let k = 0; k < 3; k++) { X.u16[h + k] = cl(P[i * 3 + k] / sz[k], 0, 1) * 65535; X.i16[h + 6 + k] = i8[s + 12 + k] / 127 * Q; } X.u8[o + 6] = u8[s + 6]; X.u8[o + 7] = u8[s + 7]; for (let k = 0; k < 4; k++) { X.i8[o + 8 + k] = i8[s + 8 + k]; X.u8[o + 24 + k] = u8[s + 20 + k]; } X.i16[h + 9] = (A[i] * 2 - 1) * Q; X.u16[h + 10] = u16[i * W + 8]; X.u16[h + 11] = u16[i * W + 9]; }
    yield;
    /* 2. the wisps and the hairs */
    const PAD = .10, box = [sz[0] + PAD * 2, sz[1] + PAD * 2, sz[2] + PAD * 2], R = rng90(6173), q = new Float32Array(3), rgt = [0, 0, 0], nor = [0, 0, 0], sets = []; let clock = performance.now(); M.hairs = 0;
    for (const kind of ['wisps', 'hairs']) {
      const K = T[kind], wisp = kind === 'wisps', SEG = K.seg, ROW = SEG + 1, per = ROW * 2, N = few() ? K.few : K.n, most = Math.min(N, Math.floor(65535 / per)), Y = buffer(N * per), pts = new Float32Array(ROW * 3); let at = 0;
      for (let h = 0; h < N; h++) {
        const li = (h * 97) % locks.length, [v, w, rows] = locks[li], u0 = R(), stray = R() < K.stray, spread = (stray ? 2.2 : K.spread) * (.6 + .8 * R()), len = stray ? .85 + .25 * R() : .70 + .34 * Math.sqrt(R()), out = R(), lift = (out * out * K.lift + .001) * (stray ? 1.5 : 1), off = (R() - .5) * (wisp ? .5 : .9), thick = .6 + .8 * R();
        /* where it starts says how it waves: neighbours together, not each for itself (that is what makes strings) */
        const o3 = (v + (w >> 1)) * 3, ang = Math.atan2(P[o3] - sz[0] * .5, P[o3 + 2] - sz[2] * .5), bay = ang * 2.3 + P[o3 + 1] * 9, ph = bay + (R() - .5) * (wisp ? .9 : 1.4), ph2 = R() * 6.28, amp = T.wave * (.65 + R() * .6), id = cl(Math.sin(ang * 1.7 + P[o3 + 1] * 7) * .55 + (R() - .5) * .7, -1, 1), col = .513 + R() * .055;
        const g0 = (v * 24) + 20; let ga = u8[g0], gb = u8[g0 + 1], gm = u8[g0 + 2] / 255, r = R(); if (gm < .5 && r < .5 && ga !== gb) { const other = cl(ga * 2 - gb, 0, G - 1); if (Math.abs(other - ga) === 1) { gb = other; gm = r; } else gm = r; } else gm = cl(gm + (r - .5) * .9, 0, 1);
        /* one point of the lock: how far down it, how far across */
        const spot = (rr, u) => { const j = cl(Math.floor(rr), 0, rows - 2), f = rr - j, cu = cl(u, 0, 1) * (w - 1), c = Math.min(w - 2, Math.floor(cu)), fc = cu - c + (u < 0 ? u * (w - 1) : u > 1 ? (u - 1) * (w - 1) : 0), f2 = f * f, f3 = f2 * f; for (let k = 0; k < 3; k++) { let s = 0; for (let z = -1; z < 3; z++) { const i = v + cl(j + z, 0, rows - 1) * w + c, x = P[i * 3 + k] + (P[i * 3 + 3 + k] - P[i * 3 + k]) * fc; s += x * (z < 0 ? -.5 * f3 + f2 - .5 * f : z < 1 ? 1.5 * f3 - 2.5 * f2 + 1 : z < 2 ? -1.5 * f3 + 2 * f2 + .5 * f : .5 * f3 - .5 * f2); } q[k] = s; } };
        const start = R() * R() * .22 * (rows - 1), A0 = A[v], A1 = A[v + (rows - 1) * w];
        for (let s = 0; s < ROW; s++) {
          const t = s / SEG, rr = Math.min(rows - 1.001, start + t * ((rows - 1) * len - start)), al = rr / (rows - 1), a2 = al * al, jn = Math.min(rows - 1, Math.round(rr)), nb = (v + jn * w + (w >> 1)) * 24, edge = (v + jn * w) * 3, last = edge + (w - 1) * 3;
          spot(rr, .5 + (u0 - .5) * (.9 + spread * a2 * .6)); let rl = 0; for (let k = 0; k < 3; k++) { nor[k] = i8[nb + 12 + k] / 127; rgt[k] = P[last + k] - P[edge + k]; rl += rgt[k] * rgt[k]; } rl = 1 / (Math.sqrt(rl) || 1);
          const wv = amp * sm(.12, .75, al), side = off * .03 * a2 + wv * (Math.sin(al * 17 + ph) + .22 * Math.sin(al * 31 + ph2)), dep = lift * sm(0, .5, al) + .0008 + wv * .7 * (1 + Math.sin(al * 15 + ph + 1.6)) * .5;
          for (let k = 0; k < 3; k++) pts[s * 3 + k] = q[k] + rgt[k] * rl * side + nor[k] * dep;
          const open = cl(stray ? .9 : K.open[0] + (K.open[1] - K.open[0]) * out + .10 * al, 0, 1), wd = (K.end + (K.root - K.end) * (1 - Math.pow(sm(.30, 1, t), .8))) * thick * Math.min(1, .15 + t * 6) * (stray && wisp ? .5 : 1), down = A0 + (A1 - A0) * al;
          for (let z = 0; z < 2; z++) { const o = (at + s * 2 + z) * STRIDE, hh = o / 2; for (let k = 0; k < 3; k++) { Y.u16[hh + k] = cl((pts[s * 3 + k] + PAD) / box[k], 0, 1) * 65535; Y.i16[hh + 6 + k] = nor[k] * Q; } Y.u8[o + 6] = open * 255; Y.u8[o + 7] = Math.max(1, Math.min(255, wd / T.WIRE * 255)); Y.i8[o + 11] = id * 127; Y.i16[hh + 9] = (down * 2 - 1) * Q; Y.u16[hh + 10] = wisp ? (col + z * .05) * 65535 : z * 65535; Y.u16[hh + 11] = (.05 + al * .9) * 65535; Y.u8[o + 24] = ga; Y.u8[o + 25] = gb; Y.u8[o + 26] = gm * 255; Y.u8[o + 27] = wisp ? 1 + z : 0; }
        }
        for (let s = 0; s < ROW; s++) { const a = Math.max(0, s - 1) * 3, d = Math.min(SEG, s + 1) * 3, x = pts[d] - pts[a], y = pts[d + 1] - pts[a + 1], z = pts[d + 2] - pts[a + 2], l = 127 / (Math.hypot(x, y, z) || 1); for (let k = 0; k < 2; k++) { const o = (at + s * 2 + k) * STRIDE; Y.i8[o + 8] = x * l; Y.i8[o + 9] = y * l; Y.i8[o + 10] = z * l; } }
        at += per; if (!(h & 31) && performance.now() - clock > (M.hurry ? 14 : 5)) { yield; clock = performance.now(); }
      }
      const I = new Uint16Array(most * SEG * 6); for (let h = 0, o = 0; h < most; h++) for (let s = 0; s < SEG; s++) { const a = h * per + s * 2; I[o++] = a; I[o++] = a + 1; I[o++] = a + 2; I[o++] = a + 1; I[o++] = a + 3; I[o++] = a + 2; }
      sets.push({ Y: Y.a, I, n: N, per, most, seg: SEG }); M.hairs += N; yield; clock = performance.now();
    }
    const ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), V = { vb: gl.createBuffer(), sets, wire: T.WIRE, lo: e.lo.map(x => x - PAD), sz: box };
    gl.bindBuffer(gl.ARRAY_BUFFER, V.vb); gl.bufferData(gl.ARRAY_BUFFER, X.a, gl.STATIC_DRAW); for (const q of sets) { q.vb = gl.createBuffer(); q.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bufferData(gl.ARRAY_BUFFER, q.Y, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, q.I, gl.STATIC_DRAW); q.Y = q.I = null; } gl.bindBuffer(gl.ARRAY_BUFFER, ab); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
    return V;
  }
  /* ask for it by the hairstyle STRAND16 has ready; e.wind16 is there when it is made, or never (then the locks are drawn as always) */
  M.of = e => {
    if (!e || e.state !== 1 || e.windAsked16) return e && e.wind16 || null; e.windAsked16 = true; if (!e.J.near || !e.J.guides || !e.J.wire || e.J.pic || e.f < 1) { e.windNo16 = true; return null; }
    fetch('characters/hair/' + e.name + '.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => { const job = make(e, b, e.J), step = () => { const t = performance.now(); try { const r = job.next(); M.slices++; M.ms += performance.now() - t; if (r.done) { e.wind16 = r.value; return; } } catch (x) { M.err = String(x && x.stack || x).slice(0, 300); e.windNo16 = true; return; } setTimeout(step, 0); }; step(); }).catch(x => { M.err = 'file ' + (x && x.message || x); e.windNo16 = true; });
    return null;
  };
  M.settled = e => !e || e.state !== 1 || !!e.wind16 || !!e.windNo16;
  M.drop = e => { const w = e && e.wind16; if (w) { gl.deleteBuffer(w.vb); for (const q of w.sets) { gl.deleteBuffer(q.vb); gl.deleteBuffer(q.ib); } } if (e) { e.wind16 = null; e.windAsked16 = e.windNo16 = false; } };
  return M;
})();
