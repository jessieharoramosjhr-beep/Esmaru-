/* =====================================================================================================================
   055zzzzzzq FOLD16 (HH.fold16): Oren's goat fold, laid dry from broken basalt.
   What: the ring in Lisuna's second day where the bitten boy is found, and in Ralena's dream of it. It was boxes with a flat grey or orange face. Now every stone is a broken one: big ones
   at the foot, smaller as it rises, each lying across the joint under it, small wedges in the gaps, rubble showing between the two faces, flat stones laid across the top, a few that fell.
   Inside, the ground is bare: goats leave no grass. The bowl Oren feeds him from is dark burnished clay.
   Why: Jessie, 24 Dec 2026: "I want photo realism not just realism". Found on 26 Dec while playing the search on the pad.
   Research (docs/LISUNA-DAYS.md, section 3): [S] dry stone without mortar, "ripio" wedged between, the biggest stones low; a gambuesa wall is double and about a metre high.
   [G] the size of each stone, the fallen ones, the bare floor.
   How: one baked mesh of the houses' broken blocks (055zzzzz7) with 055zzzzz8's stones for the rubble, drawn with the ground's own stones, so it has their light, their shadow and their lichen. The day still asks for 'stoneRing16' and stands it where it did.
   30 Dec 2026: Oren's pen for the round-up and the thorn the goats browse are laid here too.
   Frame rules: built once; one draw; nothing made in a frame. The floor is built once for the place it lies on.
   ===================================================================================================================== */
const FOLD16 = { on: true, err: null, n: 0, at: null, left: 0, drawn: 0 };
HH.fold16 = FOLD16;
(() => {
  'use strict';
  const F = FOLD16, rock = HH.common16.rock, h1 = (a, b) => hash81(a, b, 187), R = 2.3, GAP = .36, TAU = 6.2832;
  const col = (id, li) => { const f = h1(id, 71), b = f < .035 ? [.34, .20, .145] : f < .12 ? [.30, .265, .225] : f < .17 ? [.35, .335, .305] : BASALT82[Math.floor(f * 60) % 6]; return stoneCol82(scl82(b, .56 + h1(id, 72) * .42), id * 1.7, li); };
  /* the houses' own broken block (055zzzzz7), handed over three points at a time and turned the way its faces look */
  const Q = new Float64Array(27); let nq = 0, out = null;
  const into = { V: { push(x, y, z, a, b, c, r, g, l) { const o = nq * 9; Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; Q[o + 3] = a; Q[o + 4] = b; Q[o + 5] = c; Q[o + 6] = r; Q[o + 7] = g; Q[o + 8] = l; if (++nq < 3) return; nq = 0;
    const u0 = Q[9] - Q[0], u1 = Q[10] - Q[1], u2 = Q[11] - Q[2], w0 = Q[18] - Q[0], w1 = Q[19] - Q[1], w2 = Q[20] - Q[2], t = (u1 * w2 - u2 * w1) * (Q[3] + Q[12] + Q[21]) + (u2 * w0 - u0 * w2) * (Q[4] + Q[13] + Q[22]) + (u0 * w1 - u1 * w0) * (Q[5] + Q[14] + Q[23]);
    for (let k = 0; k < 3; k++) { const p = (t < 0 ? (3 - k) % 3 : k) * 9; out.v(Q[p], Q[p + 1], Q[p + 2], Q[p + 3], Q[p + 4], Q[p + 5], [Q[p + 6], Q[p + 7], Q[p + 8]]); } } } };
  const block = (s, x, y, z, a, hw, hh, hd, seed, c, o) => { out = s; nq = 0; HH.homes16.block(into, x, y, z, a, hw, hh, hd, seed, c, o); };
  /* one face of the wall: the lowest free place gets the next stone, so no joint runs up through two of them */
  function face(s, side, far, o) {
    const r0 = (o ? o.R : R) + side * .165, N = o ? o.N : far ? 48 : 96, A0 = o ? o.A0 : GAP, arc = o ? o.arc : TAU - GAP * 2, TOP = o ? o.top : .80, st = arc / N, H = new Float32Array(N).fill(-.55); let id = (side > 0 ? 1000 : 3000) + (o ? o.id : 0);
    for (let guard = 0; guard < 900; guard++) {
      let i0 = -1, m = TOP; for (let i = 0; i < N; i++) if (H[i] < m) { m = H[i]; i0 = i; } if (i0 < 0) break;
      while (i0 > 0 && H[i0 - 1] - m < .04) i0--; let span = 1; while (span < 9 && i0 + span < N && H[i0 + span] - m < .055) span++;
      const low = 1 - Math.max(0, Math.min(1, (m + .2) / 1.0)), r = h1(id, 1), r2 = h1(id, 2); let want = Math.round((.20 + low * .20 + r * .16) / (st * r0)); let w = Math.min(span, Math.max(1, want)); if (span - w === 1) w = span; if (i0 + w > N) w = N - i0;
      let b = -9; for (let k = 0; k < w; k++) b = Math.max(b, H[i0 + k]);
      let h = .10 + low * .11 + r2 * .10; if (w * st * r0 < .15) h = Math.min(h, .11); if (b + h > TOP + .04) h = Math.max(.06, TOP + .04 - b); const a = A0 + (i0 + w / 2) * st, hw = w * st * r0 / 2, out = r0 + (h1(id, 3) - .5) * .06;
      for (let k = 0; k < w; k++) H[i0 + k] = b + h * (.93 + h1(id, 9 + k) * .06);
      block(s, Math.sin(a) * out, b + h / 2, Math.cos(a) * out, (side > 0 ? a : a + Math.PI) + (h1(id, 4) - .5) * .12, hw - .004, h / 2 + .003, .15 + h1(id, 5) * .03, id * .37 + 3, col(id, .4), { jag: .26, bev: .30 }); id++; F.n++;
      /* a wedge in the joint */ if (!far && h1(id, 6) < .42 && b > -.2) { const q = a + (hw + .01) / r0, o = r0 + side * .11; rock(s, { x: Math.sin(q) * o, y: b + h * (.2 + h1(id, 7) * .6), z: Math.cos(q) * o, rx: .045, ry: .028 + h1(id, 8) * .02, rz: .05, yaw: q + 1, tilt: .3, seed: id + .5, seg: 7, ring: 5, cuts: 9, edge: 12, col: col(id + 500, .1) }); }
    }
  }
  function wall(s, far) {
    F.n = 0; face(s, 1, far); face(s, -1, far);
    /* rubble between the faces */ if (!far) for (let i = 0; i < 120; i++) { const a = GAP + .05 + (TAU - GAP * 2 - .1) * i / 120, r = R + (h1(i, 11) - .5) * .20; rock(s, { x: Math.sin(a) * r, y: .74 + h1(i, 12) * .09, z: Math.cos(a) * r, rx: .06 + h1(i, 13) * .04, ry: .045, rz: .06, yaw: i * 1.3, tilt: (h1(i, 14) - .5) * .6, seed: i * 1.9 + 7, seg: 7, ring: 5, cuts: 9, edge: 12, col: col(i + 7000, .05) }); }
    /* the cope: flat stones in two rows, one from each face, their joints not in line; here and there one is gone */
    for (const side of [1, -1]) { let a = GAP + .02 + (side > 0 ? 0 : .05), i = side > 0 ? 0 : 200; const r0 = R + side * .155; while (a < TAU - GAP - .06) { const w = .13 + h1(i, 21) * .14, da = w * 2 / r0; if (h1(i, 22) > .10) { const m = a + da / 2, r = r0 + (h1(i, 23) - .5) * .05, hh = .052 + h1(i, 25) * .035; block(s, Math.sin(m) * r, .83 + hh + h1(i, 24) * .012, Math.cos(m) * r, (side > 0 ? m : m + Math.PI) + (h1(i, 27) - .5) * .20, w - .004, hh, .165 + h1(i, 26) * .035, i * 2.3 + 11, col(i + 8000, .6), { jag: .30, bev: .34 }); } a += da + .008; i++; } }
    /* the two ends by the gate: long stones laid through */
    for (const k of [1, -1]) { let y = -.5, i = 0; while (y < .80) { const h = .17 + h1(i, 31 + k) * .10, a = k > 0 ? GAP - .02 : TAU - GAP + .02; for (const f of [1, -1]) block(s, Math.sin(a) * (R + f * .165), y + h / 2, Math.cos(a) * (R + f * .165), f > 0 ? a : a + Math.PI, .17 + h1(i, 33 + k) * .03, h / 2 + .003, .17, i * 3.1 + 40 + k * 3 + f, col(i + 9000 + k * 50 + f, .4), { jag: .2, bev: .26 }); y += h * .96; i++; } }
    /* fallen ones, in the grass outside */ if (!far) for (let i = 0; i < 9; i++) { const a = GAP + .3 + h1(i, 41) * (TAU - GAP * 2 - .6), r = R + .52 + h1(i, 42) * .55, q = .07 + h1(i, 43) * .09; rock(s, { x: Math.sin(a) * r, y: q * .32, z: Math.cos(a) * r, rx: q * 1.3, ry: q * .8, rz: q, yaw: i * 2, tilt: h1(i, 44) * .5, seed: i * 4.7 + 90, seg: 9, ring: 6, cuts: 12, edge: 15, col: col(i + 9500, .6) }); }
  }
  /* Oren's pen under the rock (055zzzv, 30 Dec 2026: it was two rows of white balls, with a goat of flesh and hair standing in it): a goro, a low half ring of the same dry stone, open towards
     the slope, its two ends running out against the rock. Put up in a morning, so it is lower and rougher than the fold and has no cope but what lay about */
  function pen(s) {
    const n0 = F.n, PR = 1.9, w = F.penAt, lie = (u, v) => w && typeof c117Gy === 'function' ? c117Gy(w[0] + u * Math.cos(w[3]) + v * Math.sin(w[3]), w[2] - u * Math.sin(w[3]) + v * Math.cos(w[3])) - w[1] : 0;   /* the loose ones lie on the hill it stands on */ for (const g of [1, -1]) {
      const o = { R: PR, N: 32, A0: g > 0 ? .42 : -1.98, arc: 1.56, top: .56, id: g > 0 ? 20000 : 26000 }; face(s, 1, false, o); face(s, -1, false, o);
      for (let i = 0; i < 40; i++) { const a = o.A0 + .03 + 1.5 * i / 40, r = PR + (h1(i, 81 + g) - .5) * .20; rock(s, { x: Math.sin(a) * r, y: .52 + h1(i, 83 + g) * .09, z: Math.cos(a) * r, rx: .06 + h1(i, 85 + g) * .05, ry: .045, rz: .065, yaw: i * 1.3, tilt: (h1(i, 87 + g) - .5) * .6, seed: i * 1.9 + 47 + g, seg: 7, ring: 5, cuts: 9, edge: 12, col: col(i + 11000 + g * 60, .05) }); }
      for (let a = o.A0 + .04, i = 0; a < o.A0 + 1.5; i++) { const w = .13 + h1(i, 91 + g) * .13, da = w * 2 / PR; if (h1(i, 93 + g) > .28) { const m = a + da / 2, hh = .05 + h1(i, 95 + g) * .04; for (const f of [1, -1]) block(s, Math.sin(m) * (PR + f * .14), .60 + hh, Math.cos(m) * (PR + f * .14), (f > 0 ? m : m + Math.PI) + (h1(i, 97 + g) - .5) * .3, w - .004, hh, .15, i * 2.3 + 31 + g + f, col(i + 12000 + g * 80 + f, .5), { jag: .3, bev: .3 }); } a += da; }
      { let y = -.5, i = 0; const a = g * .42; while (y < .54) { const h = .18 + h1(i, 99 + g) * .10; for (const f of [1, -1]) block(s, Math.sin(a) * (PR + f * .165), y + h / 2, Math.cos(a) * (PR + f * .165), f > 0 ? a : a + Math.PI, .16, h / 2 + .003, .17, i * 3.1 + 70 + g * 3 + f, col(i + 13000 + g * 50 + f, .4), { jag: .24, bev: .28 }); y += h * .96; i++; } }
    }
    for (let i = 0; i < 7; i++) { const a = (h1(i, 101) - .5) * 3.6, r = PR + .5 + h1(i, 102) * .5, q = .06 + h1(i, 103) * .09, X = Math.sin(a) * r, Z = Math.cos(a) * r; if (Math.abs(a) < .5) continue; rock(s, { x: X, y: lie(X, Z) + q * .3, z: Math.cos(a) * r, rx: q * 1.3, ry: q * .8, rz: q, yaw: i * 2, tilt: h1(i, 104) * .5, seed: i * 4.7 + 190, seg: 9, ring: 6, cuts: 12, edge: 15, col: col(i + 14500, .6) }); }
    F.n = n0;
  }
  ib82Def('rock82pen16', pen, { yaw: false });
  /* the thorn the goats pull at, and the branch Oren drags across the gap: aulaga, the grey-green bush of zigzag spines that covers the dry slopes of the islands (docs/animals/GOATS.md, section 4).
     Twigs that turn at every joint and fork at the turn, thinner each time, the last ones bare spines. dry: cut long ago, grey-brown, and lying on its side */
  function thorn(s, dry) {
    const c = (k, id) => { const f = h1(id, 111), g = dry ? [.30, .255, .195] : k > 1 ? [.30, .335, .20] : k ? [.27, .285, .185] : [.235, .20, .15]; return () => scl82(g, .78 + f * .5); }; let id = 0;
    const twig = (p, d, l, r, k) => { const n = k > 2 ? 1 : k > 1 ? 3 : 4, P = [{ p: p.slice(), r }]; let q = p.slice(), z = 1; const e = [d[2], 0, -d[0]], me = id++;
      for (let i = 0; i < n; i++) { const w = .42 * z * (.7 + h1(me, 112 + i) * .6), u = (h1(me, 116 + i) - .5) * .5, v = unit([d[0] + e[0] * w, d[1] + u + .10, d[2] + e[2] * w]), L = l * (.8 + h1(me, 120 + i) * .4) / n; z = -z; q = [q[0] + v[0] * L, Math.max(.01, q[1] + v[1] * L), q[2] + v[2] * L]; P.push({ p: q.slice(), r: r * (1 - (i + 1) / n * .7) }); if (k < 3) { const a = z * (.8 + h1(me, 124 + i) * .5), b = Math.cos(a), h = Math.sin(a); twig(q, unit([v[0] * b + v[2] * h, v[1] * .6 + .25 * (h1(me, 128 + i) - .2), v[2] * b - v[0] * h]), l * .52, r * .55, k + 1 + (k && h1(me, 132 + i) < .4 ? 1 : 0)); } }
      tube82(s, P, { seg: 3, col: c(k, me) }); };
    const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    if (dry) for (let i = 0; i < 7; i++) { const t = i / 6, a = -1.45 + 2.9 * h1(i, 141); twig([-.72 + t * 1.2, .10 + h1(i, 142) * .16, (h1(i, 143) - .5) * .2], unit([.8, .28 * Math.sin(a) + .22, .55 * Math.cos(a) * (i % 2 ? 1 : -1)]), .62, .011, 0); }
    else for (let i = 0; i < 9; i++) { const a = i * 2.399 + h1(i, 144), v = .5 + h1(i, 145) * .9; twig([Math.cos(a) * .03, .0, Math.sin(a) * .03], unit([Math.cos(a) * v, 1, Math.sin(a) * v]), .66, .010, 0); }
  }
  ib82Def('thorn16bush', s => thorn(s, false), { yaw: false });
  ib82Def('thorn16gate', s => thorn(s, true), { yaw: false });
  if (typeof SKIN16 !== 'undefined') { const was = SKIN16.STONE; SKIN16.STONE = { test: n => was.test(n) || n === 'fold16wall' }; }   /* the basalt skin of the house walls (055zzzzz1) */
  ib82Def('fold16wall', s => wall(s, false), { yaw: false });
  /* the stone by the post he sits on, worn flat by years of milking */
  /* one boulder of broken basalt with its top worn to a hollow, closed all round (the wall's blocks have no backs), and two that lie against it. top: how high the worn place is */
  const seat = (s, z, top, a, sd) => {
    const c = (k, li) => stoneCol82(scl82([.25, .23, .205], k), 40 + k * 9, li), cy = Math.cos(a), sy = Math.sin(a), at = (x, d) => ({ x: x * cy + d * sy, z: z - x * sy + d * cy });
    const w = { v: (x, y, d, nx, ny, nz, k) => { const q = top - .022 * Math.max(0, 1 - ((x * x) + (d - z - .08) ** 2) / .07) + (vn82(x * 9 + sd, 3, d * 9) - .5) * .014, u = cl01((y - q + .03) / .05); if (y > q) y = q + (y - q) * .06; const g = 1 + u * .16; s.v(x, y, d, nx * (1 - u * .9), ny * (1 - u) + u, nz * (1 - u * .9), [k[0] * g, k[1] * g, k[2] * g]); } };
    rock(w, { x: 0, y: top * .36, z: z + .10, rx: .40, ry: top * .80, rz: .27, yaw: a, seed: sd, seg: 24, ring: 16, cuts: 8, edge: 26, col: c(.80, .4) });
    let p = at(-.45, .16); rock(s, { x: p.x, y: .07, z: p.z, rx: .20, ry: .17, rz: .17, yaw: a + .7, tilt: .2, seed: sd + 9, seg: 13, ring: 9, cuts: 10, edge: 14, col: c(.66, .5) }); p = at(.43, .10); rock(s, { x: p.x, y: .03, z: p.z, rx: .17, ry: .12, rz: .20, yaw: a - .4, tilt: -.15, seed: sd + 17, seg: 13, ring: 9, cuts: 10, edge: 14, col: c(.72, .5) });
  }, cl01 = v => Math.max(0, Math.min(1, v));
  ib82Def('rock82fold16', s => seat(s, .30, .400, .1, 61), { yaw: false });
  ib82Def('rock82step16', s => seat(s, 0, .427, .06, 83), { yaw: false });
  /* the flat stones piled up for the lamp that calls Aulinai home (055zzzb): five slabs of the same broken basalt, each lying on the last, the top one level. Heights as the prop had them: the lamp stands .66 over the foot */
  ib82Def('rock82lamp16', s => {
    const T = [[0, .00, .33, .13, .29, .3, .05], [.035, .165, .285, .088, .25, 1.4, -.03], [-.03, .315, .25, .082, .235, 2.6, .025], [.02, .455, .225, .074, .205, .8, -.02], [-.008, .588, .205, .064, .19, 2.0, 0]];
    T.forEach(([x, y, rx, ry, rz, yaw, tilt], n) => { const top = y + ry * .92, foot = y - ry * .92, last = n === 4, w = { v: (X, Y, Z, nx, ny, nz, k) => { const t = top - (last ? 0 : .010) + (vn82(X * 11 + n * 7, 2, Z * 11) - .5) * (last ? .006 : .016), u = cl01((Y - t + .022) / .03); if (Y > t) Y = t + (Y - t) * .05; if (Y < foot) Y = foot + (Y - foot) * .15; s.v(X, Y, Z, nx * (1 - u * .9), ny * (1 - u) + u, nz * (1 - u * .9), k); } };
      rock(w, { x, y, z: .01 * Math.sin(n * 2.3), rx, ry: ry * 1.25, rz, yaw, tilt, seed: n * 13.7 + 211, seg: 22, ring: 12, cuts: 14, edge: 24, col: stoneCol82(scl82([.25, .23, .205], .70 + .09 * (n % 3)), 60 + n * 8, .3) }); });
  }, { yaw: false });
  /* only if this module is switched off: see LAID below */
  C117_BUILD.step16 = d => { mbEll(d, [0, .2, 0], [.36, .22, .28], [.14, .13, .12], 7); };
  /* the post: a trunk with its bark off, rubbed smooth where ropes have run, and the turns of the rope on it */
  C117_BUILD.post16 = d => { const P0 = i => [.012 * Math.sin(i * 1.9), i * .21 - .06, .010 * Math.cos(i * 2.3)]; for (let i = 0; i < 6; i++) mbCyl(d, P0(i), P0(i + 1), .080 - i * .004, .077 - i * .004, 11, i === 2 ? [.40, .30, .20] : [.27 + (i % 2) * .03, .195, .13], i === 5); for (let k = 0; k < 4; k++) mbCyl(d, [0, .405 + k * .019, 0], [0, .420 + k * .019, 0], .083, .083, 12, k % 2 ? [.50, .41, .27] : [.43, .35, .23], false); };
  /* the floor for the place it is in: trodden earth, dung and a little straw, thinning out before it reaches the wall */
  let floor = '';
  function ground(x, y, z) {
    const key = x + ',' + z; if (floor === key) return; floor = key; const was = IB82.M.fold16floor; if (was && was.buf) gl.deleteBuffer(was.buf);
    ib82Def('fold16floor', s => {
      const A = 40, Q = 9, hy = (u, v) => surfaceAt(x + u, z + v) - y + .022 + (vn82(u * 5 + 3, 1, v * 5) - .5) * .02, P = [], C = [];
      for (let i = 0; i <= Q; i++) for (let k = 0; k <= A; k++) { const a = (k % A) / A * TAU, f = i / Q * (1.86 + (h1(k % A, 51) - .5) * .26), u = Math.sin(a) * f, v = Math.cos(a) * f, n = vn82(u * 3, 5, v * 3), m = vn82(u * 14, 2, v * 14); P.push([u, i === Q ? hy(u, v) - .05 : hy(u, v), v]); C.push(mix82(mix82([.26, .20, .145], [.37, .295, .215], n), [.19, .145, .10], m * .7)); }
      const id = (i, k) => i * (A + 1) + k; for (let i = 0; i < Q; i++) for (let k = 0; k < A; k++) for (const t of [[id(i, k), id(i + 1, k), id(i + 1, k + 1)], [id(i, k), id(i + 1, k + 1), id(i, k + 1)]]) for (const q of t) s.v(P[q][0], P[q][1], P[q][2], (vn82(P[q][0] * 9, 3, P[q][2] * 9) - .5) * .5, 1, (vn82(P[q][0] * 9, 8, P[q][2] * 9) - .5) * .5, C[q]);
      for (let i = 0; i < 90; i++) { const a = h1(i, 61) * TAU, r = Math.sqrt(h1(i, 62)) * 1.8, u = Math.sin(a) * r, v = Math.cos(a) * r, b = h1(i, 63), w = .010 + b * .008; rock(s, { x: u, y: hy(u, v) + .006, z: v, rx: w, ry: w * .8, rz: w * 1.3, yaw: i, seed: i + 5, seg: 5, ring: 4, cuts: 4, edge: 8, col: () => [.055, .042, .03] }); }   /* what goats leave */
      for (let i = 0; i < 60; i++) { const a = h1(i, 64) * TAU, r = Math.sqrt(h1(i, 65)) * 1.85, u = Math.sin(a) * r, v = Math.cos(a) * r, d = h1(i, 66) * TAU, l = .05 + h1(i, 67) * .10; tube82(s, [{ p: [u, hy(u, v) + .008, v], r: .0022 }, { p: [u + Math.cos(d) * l, hy(u + Math.cos(d) * l, v + Math.sin(d) * l) + .012, v + Math.sin(d) * l], r: .0014 }], { seg: 3, col: () => [.42, .35, .20] }); }
    }, { yaw: false });
  }
  const surfaceAt = (x, z) => { let y = NaN; try { y = HH.rooted16.at(x, z); } catch (_) {} return y === y && y !== undefined ? y : groundY(Math.floor(x), Math.floor(z)) + 1; };
  /* things of stone that a scene asks for as a prop, drawn instead with the village's own stones, which have the rock's texture and stand in its light: her seat in the morning (055zzzzk)
     and the graves she digs above the goat cliffs in the days after (055zzzzt), which were 34 smooth eggs. The burial ground's fresh mound lies across, theirs along: a quarter turn */
  const LAID = { step16: ['rock82step16', 0], cairn16: ['himal16m3', Math.PI / 2], lampStones16: ['rock82lamp16', 0], pen16: ['rock82pen16', 0], thorn16: ['thorn16bush', 0], gate16: ['thorn16gate', 0] }, NOW = []; for (let i = 0; i < 6; i++) NOW.push({ n: '', x: 0, y: 0, z: 0, a: 0, left: 0 });
  function lay(L, m) { let e = null; for (const q of NOW) { if (q.left > 0 && q.n === L[0] && Math.abs(q.x - m[12]) + Math.abs(q.z - m[14]) < .02) { e = q; break; } if (q.left <= 0 && !e) e = q; } if (!e) return; e.n = L[0]; e.x = m[12]; e.y = m[13]; e.z = m[14]; e.a = Math.atan2(m[8], m[10]) + L[1]; e.left = 3; if (L[0] === 'rock82pen16' && !F.penAt) F.penAt = [e.x, e.y, e.z, e.a]; }
  function laid() { const G = HH.rooted16 && HH.rooted16.state; for (const q of NOW) { if (q.left-- <= 0) { q.left = 0; continue; } if (G) G.hold++; try { const X = clamp(Math.floor(q.x), 0, SX - 1), Y = clamp(Math.floor(q.y) + 1, 0, SY - 1), Z = clamp(Math.floor(q.z), 0, SZ - 1); ibAdd(q.n, q.x, q.y, q.z, q.a, 1, 1, 1, 1, 1, 1, 1, 0, sunFrac(X, Math.min(SY - 1, Y + 1), Z), blight[IDX(X, Y, Z)] / 10); } catch (e) { F.err = String(e && e.stack || e).slice(0, 260); } finally { if (G) G.hold--; } } }
  /* the day and the dream both ask for the old ring: from here on it is this one */
  { const was = c117Put; c117Put = function (name, m, o) { if (F.on && m && LAID[name]) return lay(LAID[name], m); if (name === 'stoneRing16' && F.on && m) { F.at ||= new Float64Array(4); F.at[0] = m[12]; F.at[1] = m[13]; F.at[2] = m[14]; F.at[3] = Math.atan2(m[8], m[10]); F.left = 4; return; } if (name === 'post16' && F.on && m) { F.post ||= new Float64Array(4); F.post[0] = m[12]; F.post[1] = m[13]; F.post[2] = m[14]; F.post[3] = Math.atan2(m[8], m[10]); } return was.apply(this, arguments); }; }
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (F.on && !IN.on) laid(); if (F.on && F.at && !IN.on && F.left-- > 0) { const G = HH.rooted16 && HH.rooted16.state; if (G) G.hold++; try { const q = F.at; if (frusSphere(q[0], q[1] + .5, q[2], 3.4)) { const s = sunFrac(Math.floor(q[0]), Math.floor(q[1]) + 2, Math.floor(q[2])), b = blight[IDX(clamp(Math.floor(q[0]), 0, SX - 1), clamp(Math.floor(q[1]) + 1, 0, SY - 1), clamp(Math.floor(q[2]), 0, SZ - 1))] / 10; ground(q[0], q[1], q[2]); ibAdd('fold16wall', q[0], q[1], q[2], q[3], 1, 1, 1, 1, 1, 1, 1, 0, s, b); ibAdd('fold16floor', q[0], q[1], q[2], 0, 1, 1, 1, 1, 1, 1, 1, 0, s, b); const p = F.post; if (p) ibAdd('rock82fold16', p[0], p[1], p[2], p[3], 1, 1, 1, 1, 1, 1, 1, 0, s, b); F.drawn++; } } catch (e) { F.err = String(e && e.stack || e).slice(0, 260); } finally { if (G) G.hold--; } } return r; }; }

  /* the bowl: dark burnished clay, a hand's breadth across, with goat's blood and what is left of a liver in it */
  C117_BUILD.bowl16 = d => {
    const p = [[.045, 0], [.075, .010], [.112, .042], [.135, .080], [.139, .098], [.133, .103], [.127, .098], [.118, .070], [.10, .060]], S = 26;
    mbGrid(d, p.length - 1, S, (u, v) => { const i = Math.min(p.length - 1, Math.round(u * (p.length - 1))), a = v * TAU, w = 1 + .012 * Math.sin(a * 3 + 1); return [Math.cos(a) * p[i][0] * w, p[i][1] + .003 * Math.sin(a * 2), Math.sin(a) * p[i][0] * w]; }, (u, v) => { const n = Math.sin(v * 31 + u * 9) * .5 + .5, k = .75 + .4 * u; return [(.20 + .07 * n) * k, (.115 + .035 * n) * k, (.075 + .02 * n) * k]; });
    mbGrid(d, 3, S, (u, v) => { const a = v * TAU; return [Math.cos(a) * u * .117, .070 + .0015 * Math.sin(a * 4 + u * 9), Math.sin(a) * u * .117]; }, u => [.085 - .03 * u, .010, .008]);
    mbEll(d, [.022, .074, -.012], [.052, .018, .034], [.13, .025, .018], 9, .22, 5); mbEll(d, [-.036, .072, .026], [.026, .012, .020], [.16, .035, .024], 7, .25, 8);
  };
})();
