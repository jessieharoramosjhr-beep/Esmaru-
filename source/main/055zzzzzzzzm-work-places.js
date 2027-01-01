/* ===================== [WORK PLACES 16] BEGIN · owner claudeA · HH.work16 =====================
   Where people work, made of the things they work with.

   Jessie, 30 and 31 Dec 2026, on Lisuna's village: "Making sure that everything looks real", and to the order of work that ends in "signs of living": "Yes that works".
   The clay place was an egg in the air with a pale stake beside it, the net a white fence sunk in the slope, a wall being built five pale potatoes; the rush mat and the carver's block lay under the ground.
   They were lumps laid at the height of a block, and the ground that is drawn runs up to a metre higher or lower within one step.
   Now, for each kind of work (011 TASK81): the hide laced into its frame, the clay trodden in its pit, the net hung to be mended, the mat half woven, the block and the staff, the wall that is going up and the
   heap of stones it is made from, the quern on its skin, the herbs smouldering in a bowl. Every piece stands on the ground as it is there, and faces whoever works at it.
   Research and what is a guess: docs/research/WORK-PLACES.md. What it is made with: the tools of 055zzzzzzzzf.

   How: a thing is asked for from 40 m off, nearest first, and made in slices of a millisecond or two; what is fine (thongs, chips, knots, hairs) lies at the end of its mesh and is left out farther away. Made again only when the ground
   under it changes. Nothing is made while playing otherwise (docs/PERFORMANCE-MISTAKES.md).
   What stops a body: the posts, the stones, the block, each with a shape of its own (HH.solid16). A net is light: it hangs in the wind and gives way. A pot, a basket, a bundle of rush and the loose stones beside
   them are loose things (055zzzzzzzzd): kicked, they fly, roll or break as they would. */
HH.work16 = (() => {
  const M = { on: true, err: null, moved: 0, frame: 0, made: 0, most: 0, wait: 0, drawn: 0, tris: 0 }, T = HH.made16.tools, { sin, cos, min, max, abs, sqrt, floor, round, hypot, atan2, PI } = Math, TW = PI * 2, { PALE, STONE, WOOL, CLAY, wood } = T;
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'work16'); } catch (_) {} } }, rnd = (a, b = 0, c = 0) => hash81(round(a * 7) | 0, (b * 13 | 0) + 5, (c * 11 | 0) + 3), cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  /* the surface tells what a thing is made of by the hue of its colour (055zzzzzzzzf mdSk16). Leather and wet earth are told by their blue: .335 of the green a scraped skin, .43 a tanned one, .29 earth; what is seen is worked out there */
  const FLESH = t => [.50 * t, .305 * t, .1025 * t], TAN = t => [.225 * t, .137 * t, .0592 * t], WET = t => [.098 * t, .060 * t, .0174 * t], DUG = t => [.175 * t, .107 * t, .031 * t], RUSH = t => [.118 * t, .136 * t, .058 * t], FUR = t => [.105 * t, .0965 * t, .082 * t], BARK = t => [.150 * t, .088 * t, .056 * t], FLINT = [.082, .0785, .0745], MEAL = t => [.50 * t, .475 * t, .416 * t];

  /* ============================ small tools ============================ */
  const COAT = t => [.33 * t, .201 * t, .201 * .385 * t];   /* a brown goat, hair on: the blue says so to mdSk16, which halves it again. A corner's colour is kept in 255 steps, so a dark one cannot carry a fine difference: twice as bright, it can */
  const push = (s, f, a, b, c) => s.q.push([f, a, b, c]);
  /* a line of cord wound round something upright, or round a bar that lies along x */
  const wind = (s, c, r, turns, h, th, col, along) => { const L = [], n = turns * 9; for (let k = 0; k <= n; k++) { const a = k / 9 * TW, u = (k / n - .5) * h; L.push(along ? [c[0] + u, c[1] + cos(a) * r, c[2] + sin(a) * r] : [c[0] + cos(a) * r, c[1] + u, c[2] + sin(a) * r]); } T.cord(s, L, th, col, 4); };
  /* flat things: the four corners of a sheet of points, its light worked out from its neighbours */
  function sheet(s, P, n, m, col, back) {
    const g = (i, j) => P[cl(j, 0, m) * (n + 1) + cl(i, 0, n)], N = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = g(i + 1, j), b = g(i - 1, j), c = g(i, j + 1), d = g(i, j - 1); const v = cross82([c[0] - d[0], c[1] - d[1], c[2] - d[2]], [a[0] - b[0], a[1] - b[1], a[2] - b[2]]); N.push(hypot(v[0], v[1], v[2]) < 1e-12 ? null : nrm82(v)); } for (let i = N.length - 1; i >= 0; i--) if (!N[i]) N[i] = N[i + n + 1] || [0, 1, 0];   /* the middle of a round sheet is one point many times over: it looks where the ring round it looks */
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, q = [a, a + n + 1, a + n + 2, a, a + n + 2, a + 1]; for (const k of q) { const p = P[k], v = N[k]; s.v(p[0], p[1], p[2], v[0], v[1], v[2], col(k)); } if (back) for (let z = 5; z >= 0; z--) { const k = q[z], p = P[k], v = N[k], e = -.005; /* both sides are drawn from both sides: apart by its own thickness, or the hair would show on the flesh */ s.v(p[0] + v[0] * e, p[1] + v[1] * e, p[2] + v[2] * e, -v[0], -v[1], -v[2], back(k)); } }
  }
  /* a goatskin: its outline drawn between the places where it is tied or pegged. at(u, v, d) puts a point of it where it is: u across, v from the hind legs (-.54) to the neck (.5), d out of its plane */
  const HALF = [[.10, .50], [.37, .455], [.405, .335], [.32, .10], [.31, -.12], [.395, -.35], [.365, -.475], [.17, -.43]], TIES = HALF.concat([[0, -.54]], HALF.slice().reverse().map(q => [-q[0], q[1]])).map((q, i) => [q[0] + (rnd(i, 3) - .5) * .022, q[1] + (rnd(i, 7) - .5) * .022]);
  function skin(s, at, front, back, taut) {
    const K = 4, n = TIES.length * K, R = [0, .3, .55, .74, .87, .95, 1], P = [], UV = []; for (const t of R) for (let h = 0; h <= n; h++) { const k = n - h, i = floor(k / K) % TIES.length, f = k % K / K, a = TIES[i], b = TIES[(i + 1) % TIES.length], l = hypot(b[0] - a[0], b[1] - a[1]), w = 1 - 4 * f * (1 - f) * (taut ? .42 : .16) * l, u = (a[0] + (b[0] - a[0]) * f) * w * t, v = (a[1] + (b[1] - a[1]) * f) * w * t; P.push(at(u, v, (cos(f * TW) * .007 * (taut ? 1 : .4)) * t * t * t + (fbm82(u * 5 + 3, v * 5, 2) - .5) * (taut ? .022 : .04) * (1 - t * .5))); UV.push([u, v, t]); }
    sheet(s, P, n, R.length - 1, k => front(UV[k][0], UV[k][1], UV[k][2]), back && (k => back(UV[k][0], UV[k][1], UV[k][2])));
  }
  /* a stone in the space of [w, h, d], a little turned */
  const rock = (s, x, y, z, w, h, d, sd, t, o) => { const c = .74 + rnd(sd, 1) * .5, kb = .8892 + .013 * floor(rnd(sd, 6) * 7) /* which piece of the rock's picture it wears (mdSk16, 055zzzzzzzzf) */; T.lmp(s, Object.assign({ x, y, z, rx: w * .54, ry: h * .56, rz: d * .54, yaw: rnd(sd, 2) * .5 - .25, seg: 9, ring: 6, sq: .56, rough: .2, seed: sd * 1.37 + 3, col: q => { const k = STONE(t * c * (.82 + vn82(q[0] * 5 + sd, q[1] * 5, q[2] * 5) * .4)); k[2] = k[1] * kb; return k; } }, o)); };
  const flake = (s, x, y, z, r, yaw, sd) => T.lmp(s, { x, y, z, rx: r, ry: r * .17, rz: r * .55, yaw, seg: 6, ring: 4, sq: .8, rough: .25, seed: sd, col: () => FLINT });
  const strew = (s, g, n, x0, x1, z0, z1, f) => { for (let i = 0; i < n; i++) { const x = x0 + rnd(i, 41, n) * (x1 - x0), z = z0 + rnd(i, 43, n) * (z1 - z0); f(i, x, g(x, z), z, rnd(i, 47, n), rnd(i, 53, n)); } };

  /* ============================ the works ============================
     Local places: z towards whoever works there (a metre off), x to their right hand as they look at it. g(x, z): the ground there. fine(): from here on only near by.
     lies: loose things beside it [kind, x, z, options]; bare: [x, z, radius] where nothing grows; solid(g): what stops a body */
  const W = {
    /* a skin laced into a frame of poles, leaning on two props; scraped pale in the middle, still brown and tough along the edge. [S] goat, tanned with pine bark; [G] the frame */
    hide81: {
      far: 62, bare: [[0, .75, .62]], lies: [['pot', .72, .62, { fill: .8, water: 1 }], ['bowl', -.80, .96, {}]],
      build(s, g, sd, fine) {
        const zb = .42, y0 = (g(-.54, zb) + g(.54, zb)) / 2, Z = y => zb - y * .15, thong = TAN(.55);
        for (const x of [-1, 1]) { T.pole(s, [x * .55, min(y0, g(x * .55, zb)) - .28, zb + .04], [x * .545, y0 + 1.47, Z(1.47)], .027, .82, sd + 3 + x, { taper: .2 }); T.pole(s, [x * .40, g(x * .40, -.44) - .12, -.44], [x * .50, y0 + 1.27, Z(1.27) - .05], .021, .74, sd + 8 + x, { taper: .15 }); }
        for (const y of [.19, 1.385]) T.pole(s, [-.64, y0 + y + .012, Z(y) + .05], [.65, y0 + y - .008, Z(y) + .05], .023, .9, sd + 12 + y * 3, { taper: .2 });
        const at = (u, v, d) => [u, y0 + .785 + v, Z(.785 + v) + .02 + d];
        push(s, z => skin(z, at, (u, v, t) => { const a = fbm82(u * 6 + sd, v * 2.2, 4), b = vn82(u * 23, v * 3.5, 9), raw = sm(.50, .62, fbm82(u * 3.4 + 5, v * 3.4, sd) + (u > .06 && v < .02 ? .13 : -.12)); let c = mix(FLESH(.80 + b * .42), FLESH(1.02), a); c = mix(c, [.335, .205, .084], raw * .8); c = mix(c, TAN(1.15 + a * .5), sm(.70, .93, t) * .88); return mix(c, TAN(.62), sm(.95, 1, t)); }, (u, v, t) => FUR((.7 + vn82(u * 9, v * 9, 3) * .8) * (v > .1 && abs(u) < .2 ? 2.3 : 1)), true));
        rock(s, -.60, g(-.60, .80) + .035, .80, .32, .12, .25, sd + 21, .95);
        fine();
        TIES.forEach((q, i) => { const bar = abs(q[1]) > .42, y = q[1] > 0 ? .60 : -.595, e = bar ? [q[0] * 1.12, y0 + .785 + y, Z(.785 + y) + .05] : [q[0] > 0 ? .548 : -.548, y0 + .785 + q[1] * 1.05, Z(.785 + q[1]) + .02], a = at(q[0] * .985, q[1] * .985, .004); T.cord(s, [a, [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2 - .004, (a[2] + e[2]) / 2 + .003], e], .0055, thong, 4); wind(s, e, .033, 2, .03, .006, thong, bar); });
        for (const x of [-1, 1]) for (const y of [.19, 1.385]) wind(s, [x * .548, y0 + y, Z(y) + .024], .052, 4, .055, .0075, PALE(.55));
        for (let i = 0; i < 90; i++) { const k = rnd(i, 3, sd) * TIES.length, a = TIES[floor(k)], b = TIES[(floor(k) + 1) % TIES.length], f = k % 1, w = 1 - 4 * f * (1 - f) * .42 * hypot(b[0] - a[0], b[1] - a[1]), u = (a[0] + (b[0] - a[0]) * f) * w, v = (a[1] + (b[1] - a[1]) * f) * w, l = hypot(u, v), c = FUR(.7 + rnd(i, 5) * 1.6); T.bld(s, { p: at(u * .985, v * .985, -.004), d: nrm82([u / l + rnd(i, 6) - .5, v / l + rnd(i, 7) - .7, (rnd(i, 8) - .5) * .5]), len: .025 + rnd(i, 9) * .04, w: .0035, droop: .4, seg: 2, cf: () => c }); }
        strew(s, g, 54, -.52, .52, .34, .92, (i, x, y, z, a, b) => { const c = i % 3 ? FLESH(.6 + a * .5) : FUR(.8 + a); T.bld(s, { p: [x, y + .006 + b * .01, z], d: nrm82([sin(a * 40), .15 + b * .4, cos(a * 40)]), len: .03 + b * .05, w: i % 3 ? .007 : .003, droop: .9, seg: 3, cf: () => c }); });
        flake(s, -.63, g(-.60, .80) + .112, .78, .052, .6, sd + 1); flake(s, -.54, g(-.60, .80) + .108, .85, .040, 2.1, sd + 2);
        for (let i = 0; i < 8; i++) { const x = .60 + (rnd(i, 61) - .5) * .30, z = .12 + (rnd(i, 62) - .5) * .30; T.lmp(s, { x, y: g(x, z) + .018 + i * .012, z, rx: .10 + rnd(i, 63) * .05, ry: .013, rz: .055 + rnd(i, 64) * .03, yaw: rnd(i, 65) * 3, seg: 7, ring: 4, sq: .5, rough: .3, seed: i * 3 + sd, col: () => BARK(.8 + rnd(i, 66) * .5) }); }
      },
      solid: g => { const y = (g(-.54, .42) + g(.54, .42)) / 2; return [{ k: 'box', s: [1.14, 1.55, .15], p: [0, y + .72, .33] }, { k: 'rod', s: [.035, .8], p: [-.41, g(-.40, -.44) + .3, -.36] }, { k: 'rod', s: [.035, .8], p: [.41, g(.40, -.44) + .3, -.36] }]; }
    },
    /* clay and earth for the roof, trodden wet with straw in a ring of itself; the dug lumps behind, a digging stick in them */
    mud81: {
      far: 44, bare: [[0, .05, .86]], lies: [['jar', .82, -.28, { fill: .7, water: 1 }], ['basket', -.80, .42, { fill: .3 }]],
      build(s, g, sd, fine) {
        const FEET = [[-.18, .22, .3], [.10, .34, .1], [.22, .02, -.5], [-.05, -.12, .9], [-.30, -.08, .2], [.05, .12, .5]], RR = 13, SS = 40, P = [], H = [];
        for (let j = 0; j <= RR; j++) for (let i = 0; i <= SS; i++) { const a = i / SS * TW, f = j / RR, e = .60 * (.80 + .34 * vn82(cos(a) * 1.7 + sd, 2, sin(a) * 1.7) + .16 * vn82(cos(a) * 6 + sd, 4, sin(a) * 6)), r = f * e * 1.16, x = sin(a) * r, z = cos(a) * r; let h = .030 + .056 * sm(.55, .78, f) * (1 - sm(.78, .97, f)) * (.25 + vn82(x * 7, 3, z * 7) * 1.5) + (fbm82(x * 7, sd, z * 7) - .5) * .045 * (1 - sm(.85, 1, f)); let w = 0; for (const q of FEET) { const dx = x - q[0], dz = z - q[1], c = cos(q[2]), n = sin(q[2]), l = hypot((dx * c - dz * n) / .055, (dx * n + dz * c) / .13); w = max(w, 1 - sm(.6, 1.15, l)); } h -= w * .023; h -= .062 * sm(.86, 1, f); P.push([x, g(x, z) + h, z]); H.push([f, w, vn82(x * 9, 5, z * 9)]); }
        push(s, z => sheet(z, P, SS, RR, k => { const [f, w, n] = H[k]; return mix(WET((1.05 + n * .5) * (1 - w * .30)), DUG(.74 + n * .4), sm(.55, .92, f) * .9); }));
        { const x = .02, z = -.80, y = g(x, z); T.lmp(s, { x, y: y + .06, z, rx: .40, ry: .215, rz: .27, seg: 18, ring: 10, sq: .85, rough: .34, seed: sd + 2, col: q => DUG(.62 + vn82(q[0] * 9, q[1] * 9, q[2] * 9) * .62) }); for (let i = 0; i < 17; i++) { const a = rnd(i, 71, sd) * TW, r = 1.0 + rnd(i, 72, sd) * .42, z1 = .035 + rnd(i, 73, sd) * rnd(i, 75, sd) * .095, u = x + sin(a) * .40 * r, v = z + cos(a) * .27 * r; if (v > z + .20 && abs(u) < .4 && i % 3) continue; T.lmp(s, { x: u, y: g(u, v) + z1 * .35, z: v, rx: z1 * 1.05, ry: z1 * .78, rz: z1 * .9, yaw: rnd(i, 74) * 3, seg: 8, ring: 5, sq: .62, rough: .28, seed: i * 5 + sd, col: q => DUG(.66 + vn82(q[0] * 12 + i, q[1] * 12, q[2] * 12) * .6) }); } }
        { const x = -.14, z = -.80, y = g(x, z); T.pole(s, [x, y + .05, z], [x - .16, y + 1.28, z - .10], .021, .95, sd + 31, { taper: -.1 }); wind(s, [x - .145, y + 1.16, z - .09], .026, 4, .05, .006, TAN(.6)); }
        fine();
        strew(s, g, 70, -.6, .6, -.5, .6, (i, x, y, z, a, b) => { if (hypot(x, z) > .60) return; const c = PALE(.45 + a * .5); T.bld(s, { p: [x, y + .035 + b * .012, z], d: nrm82([sin(a * 50), .05 + b * .2, cos(a * 50)]), len: .05 + b * .10, w: .0028, droop: .5, seg: 2, cf: () => c }); });
        strew(s, g, 26, -.95, .95, -.95, .95, (i, x, y, z, a, b) => { if (hypot(x, z) < .66) return; const r = .012 + b * .022; T.lmp(s, { x, y: y + r * .4, z, rx: r, ry: r * .7, rz: r * .9, seg: 6, ring: 4, sq: .7, rough: .3, seed: i, col: () => DUG(.7 + a * .5) }); });
      },
      solid: g => [{ k: 'rod', s: [.028, 1.3], p: [-.22, g(-.14, -.80) + .62, -.85], r: [0, 0, 7] }, { k: 'box', s: [.80, .22, .34], p: [0, g(0, -.76) + .08, -.78] }]
    },
    /* a net of rush cord hung over a pole on two forked sticks; a part of it is drawn over to whoever mends it. The net itself is a second mesh, which hangs in the wind */
    net81: {
      far: 54, bare: [], lies: [['basket', .92, .62, { fill: .2 }]],
      build(s, g, sd, fine) {
        for (const x of [-1, 1]) { const y = g(x * .82, 0); T.pole(s, [x * .82, y - .28, 0], [x * .80, y + 1.10, .01], .028, .82, sd + 3 + x, { taper: .2 }); for (const e of [-1, 1]) T.pole(s, [x * .80, y + 1.06, .01], [x * .80, y + 1.27, .01 + e * .085], .018, .8, sd + 9 + x + e * 3, { taper: .3 }); }
        T.pole(s, [-1.0, g(-.82, 0) + 1.165, .012], [1.0, g(.82, 0) + 1.165, .012], .023, .95, sd + 15, { taper: .25 });
        fine();
        /* a coil of cord and the netting needle on a stone */
        { const x = -.46, z = .60, y = g(x, z); rock(s, x, y + .03, z, .26, .10, .22, sd + 21, 1); for (let k = 0; k < 5; k++) T.cord(s, T.ring([x, y + .092 + (k % 3) * .011, z], .062 - (k & 1) * .010, 12, .008), .0062, PALE(.62 + (k & 1) * .12), 4); T.board(s, [x + .13, y + .10, z + .07], 0, 2, .15, .022, .006, 1.3, sd + 23); }
        for (const x of [-.72, .70]) wind(s, [x, g(x > 0 ? .82 : -.82, 0) + 1.165, .012], .030, 5, .06, .006, PALE(.6), true);
      },
      /* z is measured from the pole: drawn a little deeper or shallower in z it swings, and its upper edge stays where it is tied */
      veil(s, g, sd) {
        const yl = g(-.82, 0) + 1.165, yr = g(.82, 0) + 1.165, NX = 24, NY = 15, len = 1.30, G = [];
        for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX, v = j / NY, odd = (i + j) & 1 ? .46 : -.46, x0 = -.70 + 1.40 * (u + odd / NX * (j && j < NY ? 1 : 0)), S = v * len, top = yl + (yr - yl) * (x0 + .82) / 1.64 - .022, pull = sm(.42, .05, abs(x0 - .02)), fold = sin(x0 * 15 + sd) * .055 + sin(x0 * 6.3 + 1) * .04; let y = top - S, z = fold * v + .012; const gy = g(x0, .12) + .035; if (y < gy) { z += (gy - y) * .8; y = gy + rnd(i, 5) * .012; }
          /* over the knee */ const a = 1 - S / len, bz = (1 - a) * (1 - a) * .66 + 2 * a * (1 - a) * .10, by = a * a * top + 2 * a * (1 - a) * (top - .88) + (1 - a) * (1 - a) * (g(0, .66) + .36); y += (by - y) * pull; z += (bz - z) * pull; G.push([x0 * (1 - pull * .25 * v) , y + (vn82(x0 * 9, v * 9, sd) - .5) * .012, z]); }
        const p = (i, j) => G[j * (NX + 1) + i], torn = (x, v) => hypot((x - .14) / .17, (v - .66) / .15) < 1;
        for (let i = 0; i <= NX; i++) { let L = []; const c = PALE(.74 + rnd(i, 7, sd) * .36), end = () => { if (L.length > 1) T.cord(s, L, .0056, c, 3); L = []; }; for (let j = 0; j <= NY; j++) { const q = p(i, j); if (torn(q[0], j / NY)) { if (L.length && L.length < 40) { const e = L[L.length - 1]; L.push([e[0] + (rnd(i, j) - .5) * .04, e[1] - .05 - rnd(j, i) * .04, e[2] + .012]); } end(); } else L.push(q); } end(); }
        for (let j = 1; j < NY; j++) for (let i = 0; i < NX; i++) if ((i + j) & 1) { const a = p(i, j), b = p(i + 1, j); if (torn(a[0], j / NY)) continue; const c = PALE(.66), r = .0098; push(s, tie, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r, c); }
        T.cord(s, Array.from({ length: NX + 1 }, (_, i) => [p(i, 0)[0], p(i, 0)[1] + .004, p(i, 0)[2]]), .007, PALE(.55), 4); T.cord(s, Array.from({ length: NX + 1 }, (_, i) => p(i, NY)), .0065, PALE(.5), 4);
        for (let i = 1; i < NX; i += 3) { const q = p(i, NY); rock(s, q[0], q[1] - .022, q[2] + .012, .055, .04, .045, i * 5 + sd, 1.1, { seg: 7, ring: 4 }); }
      },
      solid: g => [-1, 1].map(x => ({ k: 'rod', s: [.036, 1.45], p: [x * .81, g(x * .82, 0) + .55, .005] }))
    },
    /* a mat of rush, half made: rolled up at its finished end, its stems lying loose at the other. [S] rush is what there is most of in the finds, round and square mats; [G] twined across every hand's breadth */
    rush81: {
      far: 40, bare: [[0, -.25, .50], [0, .30, .50], [0, .62, .46]], lies: [['rushes', -.78, .10, { yaw: .25 }], ['rushes', -.88, -.16, { yaw: .5 }], ['rushes', .80, .20, { yaw: -.35 }]],
      build(s, g, sd, fine) {
        const Wd = .72, NS = 62, z0 = -.50, z1 = .62, R0 = .082, y = (x, z) => g(x, z) + .014, along = (x, t) => { /* t: 0 the loose end near the knees, 1 the end inside the roll */ const S = t * 2.0, fl = z1 - z0; if (S <= fl) return [x, y(x, z1 - S), z1 - S]; const a = (S - fl) / (R0 * .86), r = R0 * (1 - a * .045), cy = y(x, z0) + R0; return [x, cy - cos(a) * r, z0 - sin(a) * r]; };
        push(s, q => { for (let i = 0; i < NS; i++) { const x = (i / (NS - 1) - .5) * Wd, w = Wd / NS * .5, stray = (rnd(i, 3, sd) - .5), c0 = rnd(i, 4, sd), col = t => mix(mix(PALE(.62 + c0 * .55), RUSH(1.0 + c0 * .5), i % 7 === 0 ? .8 : .12), PALE(.5), t * .35), n = 21, L = []; for (let j = 0; j <= n; j++) { const t = -.10 - rnd(i, 5, sd) * .08 + j / n * (1.1 + .0), k = max(0, .16 - max(0, t)) / .16; let p; if (t < 0) { const xx = x + stray * .16 * (1 + -t * 3), zz = z1 - t * 2.0; p = [xx, g(xx, zz) + .012 + rnd(i, 6) * .012 * k, zz]; } else { p = along(x + stray * .16 * k * k, min(1, t)); } L.push(p); }
          for (let j = 0; j < n; j++) { const a = L[j], b = L[j + 1], d = nrm82([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), up = nrm82(cross82([1, 0, 0], d).map(v => -v)), c = col(j / n), h = .0055, A = [a[0] + up[0] * h, a[1] + up[1] * h, a[2] + up[2] * h], B = [b[0] + up[0] * h, b[1] + up[1] * h, b[2] + up[2] * h]; for (const e of [-1, 1]) { const N = nrm82([up[0] + e * .75, up[1], up[2]]), a2 = [a[0] + e * w, a[1], a[2]], b2 = [b[0] + e * w, b[1], b[2]], Q = e > 0 ? [A, a2, b2, A, b2, B] : [A, b2, a2, A, B, b2]; for (const v of Q) q.v(v[0], v[1], v[2], N[0], N[1], N[2], c); } } } });
        rock(s, .30, g(.30, -.30) + .05, -.30, .17, .10, .13, sd + 9, 1.05);
        fine();
        for (let k = 0; k < 19; k++) { const t = .10 + k * .047, L = []; for (let i = 0; i <= 36; i++) { const x = (i / 36 - .5) * (Wd + .01), p = along(x, min(1, t)), q = along(x, min(1, t + .004)), d = nrm82([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), u = nrm82(cross82([1, 0, 0], d).map(v => -v)), h = .0075 + (i & 1 ? .0025 : 0); L.push([p[0], p[1] + u[1] * h, p[2] + u[2] * h]); } T.cord(s, L, .0034, PALE(.42 + rnd(k, 8) * .12), 3); }
        strew(s, g, 46, -.75, .75, .30, 1.0, (i, x, y2, z, a, b) => { const c = i % 2 ? RUSH(.9 + a * .5) : PALE(.5 + a * .5); T.bld(s, { p: [x, y2 + .008, z], d: nrm82([sin(a * 60), .06 + b * .12, cos(a * 60)]), len: .04 + b * .14, w: .003, droop: .4, seg: 2, cf: () => c }); });
        flake(s, .33, g(.42, .66) + .012, .66, .045, 1.2, sd + 4);
      },
      solid: g => [{ k: 'box', s: [.74, .15, .16], p: [0, g(0, -.50) + .08, -.50] }]
    },
    /* a low block sawn from a pine, a staff across it half in its bark, a bowl begun; the ground white with chips. [S] basalt and obsidian edges, grit and fat */
    carve81: {
      far: 46, bare: [[0, .35, .70]], lies: [['log', -.86, -.20, { yaw: .4 }], ['stick', .62, -.34, { yaw: 1.1 }], ['stick', .70, -.22, { yaw: .8 }]],
      build(s, g, sd, fine) {
        const y0 = g(0, .05), top = y0 + .36; T.pole(s, [0, min(y0, g(0, -.25), g(0, .30)) - .16, .05], [.01, top, .05], .245, 1, sd + 3, { seg: 18, taper: .12, col: [.15, .108, .108 * .56], end: wood(1.6, 1) });
        /* the staff: bark on the far half */ const A = [-.40, top + .028, -.28], B = [.03, top + .024, .16], C = [.36, top + .035, .52]; T.pole(s, A, B, .0205, .55, sd + 7, { seg: 8, col: BARK(.9), taper: .1 }); T.pole(s, B, C, .0175, 1.75, sd + 8, { seg: 8, taper: .15 });
        /* a bowl begun, mouth down, the strokes still on it */ T.lmp(s, { x: -.52, y: g(-.52, .52) + .055, z: .52, rx: .135, ry: .075, rz: .125, seg: 11, ring: 7, sq: .85, rough: .12, flat: .5, seed: sd + 5, col: q => { const c = wood(1.25 + vn82(q[0] * 30, q[1] * 30, q[2] * 30) * .5, 0); return c; } });
        rock(s, .52, g(.52, .58) + .03, .58, .22, .09, .18, sd + 11, .9);
        fine();
        /* cuts in the top of the block */ for (let i = 0; i < 11; i++) { const a = rnd(i, 81, sd) * 3.1, r = rnd(i, 82, sd) * .15, x = cos(a * 2) * r, z = .05 + sin(a * 2) * r; T.board(s, [x, top + .003, z], i & 1 ? 0 : 2, i & 1 ? 2 : 0, .05 + rnd(i, 83) * .07, .006, .008, .45, sd + i); }
        strew(s, g, 120, -.62, .62, .05, 1.02, (i, x, y, z, a, b) => { if (hypot(x, z - .05) < .27) return; const c = wood(1.45 + a * .75, i % 3 === 0 ? 1 : i & 1 ? 0 : 2); if (i % 3) T.bld(s, { p: [x, y + .008 + b * .012, z], d: nrm82([sin(a * 70), .30 + b * .5, cos(a * 70)]), len: .035 + b * .075, w: .008 + a * .006, droop: 1.3, roll: a * 2, seg: 4, cf: () => c }); else T.lmp(s, { x, y: y + .006, z, rx: .014 + b * .018, ry: .004, rz: .008 + a * .008, yaw: a * 40, seg: 5, ring: 3, sq: .5, rough: .2, seed: i, col: () => c }); });
        for (let i = 0; i < 9; i++) { const x = (rnd(i, 86) - .5) * .34, z = .05 + (rnd(i, 87) - .5) * .34, c = wood(1.9, 0); T.bld(s, { p: [x, top + .004, z], d: nrm82([sin(i * 5), .5, cos(i * 5)]), len: .06, w: .009, droop: 1.6, seg: 4, cf: () => c }); }
        flake(s, .50, g(.52, .58) + .088, .56, .055, .9, sd + 1); flake(s, .57, g(.52, .58) + .084, .62, .038, 2.4, sd + 2); flake(s, .10, top + .012, .0, .042, 1.7, sd + 6);
      },
      solid: g => { const t = g(0, .05) + .56, b = g(0, .05) - .14; return [0, 45].map(r => ({ k: 'box', s: [.42, t - b, .42], p: [0, (t + b) / 2, .05], r: [r, 0, 0] })); }   /* what ends lower than half a metre is stepped up on, and a round top is climbed little by little (HH.solid16): a block is a step up that she takes with a step of her own (pk119AutoStep), never a thing one glides over */
    },
    /* field stones brought together, the big ones beneath */
    stones81: {
      far: 62, bare: [[0, 0, .62]], lies: [['stone0', .80, .30, {}], ['stone1', .70, .62, {}], ['stone2', -.78, .36, {}], ['stone3', -.60, .74, {}], ['slab1', .86, -.36, {}]],
      build(s, g, sd, fine) {
        /* three layers, each stone of the next lying between those below it */
        const LAY = [[9, .40, .34, 0], [5, .20, .29, .185], [2, .07, .24, .335]]; let k = 0; for (const [n, R, W0, Y] of LAY) for (let i = 0; i < n; i++, k++) { const a = i / n * TW + Y * 9 + rnd(k, 92, sd) * .5, r = n === 9 && i === 8 ? .05 : R * (.86 + rnd(k, 93, sd) * .30), w = W0 * (.80 + rnd(k, 91, sd) * .46), h = w * (.54 + rnd(k, 94, sd) * .20), x = sin(a) * r, z = cos(a) * r; rock(s, x, min(g(x, z), g(x * .6, z * .6) + .04) + h * .33 + Y + (rnd(k, 98, sd) - .5) * .03, z, w, h, w * (.70 + rnd(k, 95, sd) * .24), k * 7 + sd, .70 + rnd(k, 96, sd) * .50, { yaw: rnd(k, 97, sd) * 3, seg: 11, ring: 7, sq: .50 + rnd(k, 99) * .2, rough: .24 }); }
        fine();
        for (let i = 0; i < 9; i++) { const a = rnd(i, 88, sd) * TW, r = .50 + rnd(i, 89, sd) * .20, w = .08 + rnd(i, 90, sd) * .08, x = sin(a) * r, z = cos(a) * r; rock(s, x, g(x, z) + w * .22, z, w, w * .62, w * .8, i * 3 + sd, .8 + rnd(i, 87) * .3, { yaw: a * 3, seg: 8, ring: 5 }); }
        strew(s, g, 22, -.85, .85, -.75, .85, (i, x, y, z, a, b) => { const r = .02 + b * .03; rock(s, x, y + r * .3, z, r * 2, r * 1.3, r * 1.7, i + sd, .9 + a * .3, { seg: 6, ring: 4 }); });
      },
      solid: g => { const t = g(0, 0) + .57, b = g(0, 0) - .23; return [0, 45].map(r => ({ k: 'box', s: [.76, t - b, .76], p: [0, (t + b) / 2, 0], r: [r, 0, 0] })); }   /* loose stones, heaped: one goes round */
    },
    /* a dry wall going up: two faces and small stones between them, no mortar; finished on one side, stepping down to the first course on the other */
    fieldwall81: {
      far: 66, bare: [[-.6, 0, .34], [-.2, 0, .34], [.2, 0, .34], [.6, 0, .34]], lies: [['slab0', .30, .58, {}], ['stone1', .72, .52, {}], ['stone2', -.40, .54, {}]],
      build(s, g, sd, fine) {
        const b = x => (g(x, -.14) + g(x, .14) + g(x - .2, 0) + g(x + .2, 0)) / 4, hgt = x => x < -.05 ? .76 : x < .28 ? .56 : x < .60 ? .33 : .16, CH = .148; let k = 0;
        for (let r = 0; r < 5; r++) for (const e of [-1, 1]) { let x = -.88 - rnd(r, e, sd) * .08; while (x < .84) { const w = .17 + rnd(k, 101, sd) * .19, m = x + w / 2; k++; x += w; if ((r + .8) * CH > hgt(m) + (rnd(k, 102) - .5) * .05) continue; const thru = r % 2 === 1 && k % 5 === 0; if (thru && e > 0) continue; const dn = r ? 0 : .16, h = CH * (1.02 + (rnd(k, 103, sd) - .5) * .14); rock(s, m, b(m) + (r + .5) * CH - dn / 2 + (rnd(k, 104) - .5) * .014, thru ? 0 : e * .115 + (rnd(k, 105) - .5) * .025, w * 1.0, h + dn, thru ? .47 : .24 + rnd(k, 106) * .04, k * 3 + sd, .80 + rnd(k, 107, sd) * .42, { seg: 8, ring: 5, sq: .46, yaw: (rnd(k, 108) - .5) * .16 }); } }
        fine();
        for (let i = 0; i < 26; i++) { const x = -.84 + rnd(i, 111, sd) * 1.5, r = floor(rnd(i, 112, sd) * 5), e = i & 1 ? 1 : -1; if ((r + .6) * CH > hgt(x)) continue; const w = .04 + rnd(i, 113) * .035; rock(s, x, b(x) + r * CH + CH * .06, e * .225, w, w * .62, w, i * 11 + sd, 1, { seg: 6, ring: 4 }); }
        for (let i = 0; i < 16; i++) { const x = -.80 + rnd(i, 115, sd) * 1.56, w = .05 + rnd(i, 116) * .06; rock(s, x, b(x) + min(4, floor(hgt(x) / CH)) * CH + w * .22, (rnd(i, 117) - .5) * .16, w * 1.2, w * .8, w, i * 13 + sd, .95, { seg: 6, ring: 4 }); }
        strew(s, g, 16, -.9, .95, -.50, .60, (i, x, y, z, a, c) => { if (abs(z) < .26) return; const r = .018 + c * .03; rock(s, x, y + r * .3, z, r * 2, r * 1.3, r * 1.8, i + sd, .95, { seg: 6, ring: 4 }); });
      },
      solid: g => [[-.46, .82, .76], [.12, .34, .56], [.45, .32, .33], [.73, .26, .16]].map(([x, w, h]) => { const b = g(x, 0) - .5, t = g(x, 0) + h; return { k: 'box', s: [w, t - b, .45], p: [x, (t + b) / 2, 0] }; })   /* as high as it is drawn: whoever walks at it is held, and climbs over with the game's own step up; over the low end one just steps */
    },
    /* herbs smouldering in a clay bowl on three stones, to smoke a doorway clean */
    smoke81: {
      far: 34, bare: [[0, 0, .34]], lies: [],
      build(s, g, sd, fine) {
        const y = g(0, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * TW + .5; rock(s, sin(a) * .13, y + .025, cos(a) * .13, .13, .09, .11, sd + i, .8, { yaw: a }); } push(s, q => T.turn(q, [0, y + .062, 0], T.BOWL, .115, .155, CLAY(.72), 22)); T.lmp(s, { x: 0, y: y + .128, z: 0, rx: .118, ry: .030, rz: .118, seg: 10, ring: 5, sq: .9, rough: .3, seed: sd, col: () => [.20, .196, .206] });
        fine(); for (let i = 0; i < 34; i++) { const a = rnd(i, 121) * TW, r = rnd(i, 122) * .09, c = i % 4 === 0 ? [.030, .029, .028] : [.075 + rnd(i, 123) * .05, .085 + rnd(i, 123) * .03, .045]; T.bld(s, { p: [sin(a) * r, y + .14 + rnd(i, 124) * .02, cos(a) * r], d: nrm82([sin(a * 3), .35 + rnd(i, 125) * .6, cos(a * 3)]), len: .05 + rnd(i, 126) * .07, w: .006, droop: .6, shape: 'leaf', seg: 3, cf: () => c }); }
      },
      solid: g => [{ k: 'rod', s: [.15, .36], p: [0, g(0, 0) + .02, 0] }]
    },
    /* a saddle quern of porous basalt on a goatskin, its top worn hollow; meal on it, and barley beside it. The stone that is pushed over it is drawn by 012, in the hands */
    quern81: {
      far: 40, bare: [[0, -.05, .56]], lies: [['bowl', -.50, .34, { fill: .7 }], ['basket', .56, -.26, { fill: .6 }]],
      build(s, g, sd, fine) {
        const y = g(0, -.08); push(s, q => skin(q, (u, v, d) => { const x = u * 1.25, z = -.12 - v * 1.12; return [x, g(x, z) + .016 + abs(d) * .7, z]; }, (u, v, t) => mix(COAT(.55 + vn82(u * 11, v * 11, sd) * .7), FLESH(.62 + vn82(u * 13, v * 13, 4) * .25), sm(.52, .60, fbm82(u * 3 + sd, v * 3, 2)))));
        /* the slab leans as the ground does; what is still open under it is wedged with stones, as anybody would */
        const kz = max(-.22, min(.22, (g(0, .28) - g(0, -.44)) / .72)), kx = max(-.16, min(.16, (g(.19, -.08) - g(-.19, -.08)) / .38)), LN = o => push(s, q => T.lmp({ v: (X, Y, Z, a, b, c, w) => q.v(X, Y + kx * X + kz * (Z + .08), Z, a, b, c, w) }, o));
        for (const [X, Z] of [[-.15, .22], [.15, .22], [-.15, -.38], [.15, -.38], [0, .27], [0, -.43]]) { const low = y + kx * X + kz * (Z + .08) - .005, gap = low - g(X, Z); if (gap > .022) rock(s, X * 1.08, g(X, Z) + gap * .42, Z * 1.05, .10 + gap * .5, gap * 1.25 + .02, .10 + gap * .4, round(X * 90 + Z * 31) + sd, .8, { yaw: X * 9 }); }
        LN({ x: 0, y: y + .095, z: -.08, rx: .205, ry: .118, rz: .375, seg: 14, ring: 9, sq: .62, rough: .12, flat: .6, seed: sd, col: q => STONE((q[1] > y + .16 ? .86 : .62) * (.8 + vn82(q[0] * 9, q[1] * 9, q[2] * 9) * .4)) });
        LN({ x: 0, y: y + .200, z: -.08, rx: .100, ry: .014, rz: .22, seg: 14, ring: 4, sq: .9, rough: .30, seed: sd + 2, col: q => MEAL(.40 + vn82(q[0] * 14, 1, q[2] * 14) * .62) });
        T.lmp(s, { x: .01, y: g(0, -.56) + .035, z: -.56, rx: .135, ry: .050, rz: .105, seg: 11, ring: 6, rough: .1, seed: sd + 4, col: () => MEAL(1) });
        fine();
        for (let i = 0; i < 80; i++) { const a = rnd(i, 131) * TW, r = .20 + rnd(i, 132) * .34, x = sin(a) * r, z = -.10 + cos(a) * r * 1.2; if (abs(x) < .2 && z > -.45 && z < .28) continue; const c = i % 2 ? PALE(1.0 + rnd(i, 133) * .3) : MEAL(.9); T.lmp(s, { x, y: g(x, z) + .024, z, rx: .0085, ry: .0035, rz: .0035, yaw: a * 7, seg: 5, ring: 3, seed: i, col: () => c }); }
        strew(s, g, 40, -.46, .46, -.62, .44, (i, x, y2, z, a, b) => { const c = FUR(.8 + a); T.bld(s, { p: [x, y2 + .016, z], d: nrm82([a - .5, .25, -.8]), len: .03 + b * .02, w: .003, droop: .5, seg: 2, cf: () => c }); });
      },
      solid: g => [{ k: 'box', s: [.42, .26, .76], p: [0, g(0, -.08) + .08, -.08] }]
    }
  };
  M.kinds = W; M.rock = rock; M.tool = { push, rnd, cl, sm, sheet, skin, COAT, FLESH }; M.extra = [];   /* extra: places that are not somebody's piece of work and no prop: f(list, taken, free, rise) lays them down (055zzzzzzzzo) */
  /* the hand stone: a beach stone, long and flat, that two hands push to and fro (012 islDynamic82 lays it) */
  ib82Def('made16hand', s => T.lmp({ v: s.v.bind(s) }, { x: 0, y: 0, z: 0, rx: .092, ry: .052, rz: .175, seg: 14, ring: 9, sq: .92, rough: .07, seed: 4, col: q => STONE(.60 + vn82(q[0] * 9, q[1] * 9, q[2] * 9) * .16) }));
  /* the stone somebody carries to the wall (012 islDynamic82). It was a pale egg that hung before the hips while the hands were at the chest. A field stone now, between the two palms wherever they are: what the body did in the last picture says where
     (bones 19 and 21), kept from the body's own place, so it does not lag behind a walk. Some twenty kilos: held low against the belly, elbows bent, the back a little hollow */
  for (let i = 0; i < 3; i++) ib82Def('made16hold' + i, s => rock({ v: s.v.bind(s) }, 0, 0, 0, .33 - i * .02, .20 + i * .012, .235, i * 5 + 2, .86, { seg: 13, ring: 9, yaw: 0 }));
  { const old = humanDraw; humanDraw = function (e) { const n = HU.q.length, r = old.apply(this, arguments); if (HU.q.length > n) { const q = HU.q[HU.q.length - 1]; if (q.e === e && q.o) q.o.stone16 = e.carry81 && !q.o.fight ? e : null; } return r; }; }
  M.hands = o => {
    if (!o || !o.stone16) return; const e = o.stone16, a = HM.w[19], b = HM.w[21]; if (!a || !b) return; const w = e._st16 || (e._st16 = { r: 0, u: 0, f: 0, gap: 0, t: 0 }), _ = (palm(a, 1, 0), palm(b, -1, 3)), dx = (PM[0] + PM[3]) / 2 - e.x, dz = (PM[2] + PM[5]) / 2 - e.z, c = cos(e.yaw || 0), n = sin(e.yaw || 0);   /* from where he is counted to be, not from where he is drawn: on a slope the two lie a foot apart */
    w.r = dx * c - dz * n; w.f = -dx * n - dz * c; w.u = (PM[1] + PM[4]) / 2 - e.y; w.gap = hypot(PM[0] - PM[3], PM[1] - PM[4], PM[2] - PM[5]); w.t = M.frame;
  };
  HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o, Q) { if (o && o.stone16 && dn && !(Q && Q.vp === mCAS)) HH.work16.hands(o); }, { id: 'claude1/work16:stone', owner: 'claude1', order: 240012 });
  const PM = new Float64Array(6); function palm(m, sd, o) { for (let k = 0; k < 3; k++) PM[o + k] = m[12 + k] + sd * .02 * m[k] - .085 * m[4 + k] - .004 * m[8 + k]; }
  M.stone = e => { const w = e._st16, k = 'made16hold' + uid68(e) % 3, c = cos(e.yaw || 0), n = sin(e.yaw || 0), r = w ? w.r : 0, f = (w ? w.f : 0) + .035, u = (w ? w.u : 0) + .02; if (!w || M.frame - w.t > 4) return;   /* whoever is not drawn (hidden, still being made, too far) carries nothing one could see */ ibAdd(k, e.x + r * c - f * n, e.y + u, e.z - r * n - f * c, e.yaw || 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0); };
  GAITS.carry81 = (A, w, t, D, o) => { lArms(A, o, w, [-.22, -1.16, .15, -.17]); lwA(A.T1, 0, A.T1[0] + .11, w); lwA(A.H1, 0, -.08, w); };
  /* a knot: eight sides */
  function tie(s, c, r, col) { const D = [[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]]; for (let k = 0; k < 4; k++) for (const e of [1, -1]) { const a = D[k], b = D[(k + 1) % 4], z = [0, 0, e], Q = e > 0 ? [a, b, z] : [b, a, z]; for (const q of Q) s.v(c[0] + q[0] * r, c[1] + q[1] * r, c[2] + q[2] * r * .8, q[0], q[1], q[2], col); } }

  /* ============================ where they are ============================ */
  /* who works at it decides which way it looks */
  const spotOf = p => { for (const h of VALE63.structures || []) for (const k in h && h.work81 || {}) { const s = h.work81[k]; if (s.prop === p.id) return [s.x - p.cx, s.z - p.cz]; if (s.wall === p.id) return [s.wx - p.cx, s.wz - p.cz]; } return null; };
  /* in a cave the ground is the cave's floor, not the field above it (a kind says cave: 1, 055zzzzzzzzy). Asked once for every ten centimetres and kept: a home asks a thousand times while it is being made */
  function caveOf(p, a) { const c = cos(a), n = sin(a), N = 81, A = new Float32Array(N * N).fill(NaN), C = CAVEROCK16, node = (i, j) => { i = cl(i, 0, N - 1); j = cl(j, 0, N - 1); const k = i + j * N; if (A[k] === A[k]) return A[k]; const x = (i - 40) * .1, z = (j - 40) * .1, X = p.cx + c * x + n * z, Z = p.cz - n * x + c * z; let y = null; for (const h of [.3, -.2, .8, 1.5]) { y = C.floorAt(X, p.y + h, Z); if (y !== null) break; } return A[k] = y === null ? 9 : y - p.y; };
    const f = (x, z) => { const u = x * 10 + 40, v = z * 10 + 40, i = floor(u), j = floor(v), s = u - i, t = v - j, q = [node(i, j), node(i + 1, j), node(i, j + 1), node(i + 1, j + 1)]; let m = 9; for (const y of q) if (y < m) m = y; if (m === 9) { const l = hypot(x, z); return l > .3 ? f(x * (1 - .2 / l), z * (1 - .2 / l)) : 0; } for (let k = 0; k < 4; k++) if (q[k] === 9) q[k] = m; return (q[0] * (1 - s) + q[1] * s) * (1 - t) + (q[2] * (1 - s) + q[3] * s) * t; }; f.of = p; f.rock = (x, y, z) => C.field(p.cx + c * x + n * z, p.y + y, p.cz - n * x + c * z); return f; }
  function groundOf(p, a) { if (W[p.tid].cave) { const w = p._wk16; return w && w.cg && w.ca === a ? w.cg : w ? (w.ca = a, w.cg = caveOf(p, a)) : caveOf(p, a); } const c = cos(a), n = sin(a), at = (x, z) => { let y = null; try { y = terrainPoint111(p.cx + c * x + n * z, p.cz - n * x + c * z); } catch (_) {} return y !== null && Number.isFinite(y) && abs(y - p.y) < 2.6 ? y - p.y : NaN; }; const f = (x, z) => { for (let k = 1; k > -.1; k -= .25) { const y = at(x * k, z * k); if (y === y) return y; } return 0; }; f.of = p; /* whose ground it is, for a kind whose pieces are not all alike (055zzzzzzzzs) */ return f; }
  const SLOTS = [], NS = 60; /* more than stand on any island: with one too few the farthest was left out (27 in the village and 13 of the pen, 31 Dec) */  let LIST = [], ln = -1, lv = -1, ls = null, again = 0;
  /* the things of this island; looked through again when a piece is set down or taken up, and when the ground has changed */
  function list() {
    const now = performance.now(); if (ln === props.length && lv === worldVer && ls === SEED) return LIST; if (ls === SEED && ln === props.length && now < again) return LIST; again = now + 700; const moved = ln !== props.length || ls !== SEED; ln = props.length; lv = worldVer; ls = SEED;
    if (moved) { LIST = []; AT.length = 0; M.moved = 0; if (HH.underBank16 && HH.underBank16.bank) HH.underBank16.bank(SX / 2, SZ / 2); /* asks for the banks round the houses to be known first: before that the ground gives other heights, and the places would lie elsewhere from one start to the next */ for (const p of props) if (W[p.tid] && p.t) { LIST.push(p); if (!p._wk16) try { settle(p); } catch (e) { bad(p.tid, e); } AT.push([p.cx, p.cz]); /* also those that nobody works at just now: a heap lay on such a quern */ } for (const f of M.extra) try { f(LIST, AT, clear, rise); } catch (e) { bad('extra', e); } for (const q of SLOTS) if (q.p && !LIST.includes(q.p)) free(q); }
    let any = moved; for (const p of LIST) { const w = p._wk16 || (p._wk16 = { p, a: 0, g: null, key: '', slot: null, q: 0, v: 0, sun: 1, bl: 0 }), u = spotOf(p), a = p.visualYaw1 ?? (u ? atan2(u[0], u[1]) : p.rot * PI / 2), g = groundOf(p, a); let k = round(a * 50) + ''; for (let i = 0; i < 9; i++) k += ',' + round(g((i % 3 - 1) * .6, (floor(i / 3) - 1) * .6) * 60); const lx = floor(p.lx ?? p.cx), lz = floor(p.lz ?? p.cz), ly = p.y + (p.ly || 0); /* what is let into a wall has its light from the air in front of it */ w.sun = sunFrac(lx, ly + 1, lz); w.bl = blight[IDX(cl(lx, 0, SX - 1), cl(ly, 0, SY - 1), cl(lz, 0, SZ - 1))] / 10; if (k !== w.key) { w.key = k; w.a = a; w.g = g; p.gy16 = p.y + (p.tid === 'quern81' ? g(0, -.08) : 0); if (w.slot) w.slot.stale = true; any = true; } }
    if (any) { bareAt(); HH.solid16.stale = true; if (HH.worn16 && HH.worn16.rebuild) HH.worn16.rebuild(); } return LIST;
  }
  M.list = list; M.again = () => { ln = -1; again = 0; };
  /* where it stands. 011 (placeWork81) goes round the house at 7.6 m and takes the first free block: a quern stood on a bank of fifty degrees, one end in the air (31 Dec 2026), and the herb bowl inside the low wall of the entrance.
     Nobody kneels to grind on a bank: what is worked at on the ground looks for the most level free spot within a few steps, and whoever works there comes with it. Worked out from the block it was given and the ground alone, so an island and an
     old save come out the same each time */
  const LEVEL = { quern81: .24, mud81: .30, rush81: .26, carve81: .34, hide81: .42 }, AT = [];
  const rise = (x, z, r) => { let a = 1e9, b = -1e9; for (let i = 0; i < 8; i++) { const y = terrainPoint111(x + sin(i * .7854) * r, z + cos(i * .7854) * r); if (y === null || !Number.isFinite(y)) return 9; a = min(a, y); b = max(b, y); } return b - a; };
  /* the goats have their pen (012 makePen82): nobody plaits a mat between their feet */ const penned = (x, z) => { const q = V82.pen; return !!q && hypot(x - q.x, z - q.z) < q.r + 1.5; };
  const clear = (x, z, y0) => { const y = terrainPoint111(x, z); return y !== null && Number.isFinite(y) && abs(y - y0) < 1.6 && !penned(x, z) && !roadG[floor(x) + floor(z) * SX] && !bodyBlocked111(x, y + .06, z, .34, 1.7); };
  function settle(p) {
    for (const h of VALE63.structures || []) for (const k in h && h.work81 || {}) {
      const s = h.work81[k]; if (s.prop !== p.id) continue; const X = p.x + .5, Z = p.z + .5, set = (x, z, wx, wz) => { p.cx = x; p.cz = z; s.x = wx; s.z = wz; s.y = groundY(floor(wx), floor(wz)) + 1; AT.push([x, z], [wx, wz]); };
      if (s.task === 'smoke') { const dx = h.x + MID81 + .5, dz = h.z + N81 - .5; for (const [x, z] of [[2.0, 3.8], [2.5, 3.4], [2.3, 4.6], [-2.0, 3.8], [-2.5, 3.4]]) { const L = hypot(x, z), x1 = dx + x, z1 = dz + z, wx = x1 + x / L * .95, wz = z1 + z / L * .95; if (clear(x1, z1, p.y) && clear(wx, wz, p.y) && abs(terrainPoint111(x1, z1) - terrainPoint111(wx, wz)) < .45) return set(x1, z1, wx, wz); } return; }
      const lim = LEVEL[p.tid], cx = h.x + MID81 + .5, cz = h.z + MID81 + .5; if (!lim) { AT.push([X, Z]); return; } const have = penned(X, Z) ? 9 : rise(X, Z, .55); if (have <= lim) { AT.push([X, Z]); return; } let b = have, bx = X, bz = Z;
      for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = X + i * .5, z = Z + j * .5, far = hypot(i, j) * .5; if (far > 4 || hypot(x - cx, z - cz) < 6.6) continue; let v = far * .07; if (v >= b) continue; const q = rise(x, z, .55); v += max(q, lim * .6); if (v >= b || AT.some(a => hypot(a[0] - x, a[1] - z) < 1.9)) continue; const L = hypot(cx - x, cz - z), wx = x + (cx - x) / L * 1.05, wz = z + (cz - z) / L * 1.05; if (!clear(x, z, p.y) || !clear(wx, wz, p.y) || rise(wx, wz, .3) > .4) continue; b = v; bx = x; bz = z; }
      const L = hypot(cx - bx, cz - bz); set(bx, bz, bx + (cx - bx) / L * 1.05, bz + (cz - bz) / L * 1.05); s.fx = bx; s.fz = bz; M.moved++; return;
    }
  }
  /* ============================ made in slices ============================ */
  const NAME = i => 'made16wk' + i; for (let i = 0; i < NS; i++) { SLOTS.push({ i, p: null, ready: false, stale: false, veil: false }); for (const e of ['', 'f', 'n']) ib82Def(NAME(i) + e, s => s.v(0, 0, 0, 0, 1, 0, [0, 0, 0])); }
  function free(q) { if (q.p && q.p._wk16) q.p._wk16.slot = null; q.p = null; q.ready = false; q.veil = false; const a = IB82.M[NAME(q.i)], n = IB82.M[NAME(q.i) + 'n']; if (a.wk16b) gl.deleteBuffer(a.wk16b); if (n.wk16b) gl.deleteBuffer(n.wk16b); a.wk16b = n.wk16b = null; if (J.q === q) J.q = null; }
  const J = { q: null, ph: 0, i: 0, V: null, n: 0, core: 0 }, OUT = { v(x, y, z, a, b, c, q) { let V = J.V, n = J.n; if (n + 9 > V.length) { const G = new Float32Array(V.length + 150000); G.set(V); J.V = V = G; } V[n] = x; V[n + 1] = y; V[n + 2] = z; V[n + 3] = a; V[n + 4] = b; V[n + 5] = c; V[n + 6] = q[0]; V[n + 7] = q[1]; V[n + 8] = q[2]; J.n = n + 9; } }, REC = { q: [], v: OUT.v }, MARK = [null];
  function begin(q) { J.q = q; J.ph = 0; J.i = 0; J.n = 0; J.core = 0; q.stale = false; if (!J.V) J.V = new Float32Array(330000); REC.q.length = 0; const w = q.p._wk16, k = W[q.p.tid]; try { k.build(REC, w.g, q.p.id % 97 + 3, () => REC.q.push(MARK)); } catch (e) { bad(q.p.tid, e); } }
  function done(part) { const m = IB82.M[NAME(J.q.i) + part], V = J.V, n = J.n; let k = 1e-6; for (let i = 0; i < n; i += 9) k = max(k, abs(V[i]), abs(V[i + 1]), abs(V[i + 2])); if (m.wk16b) gl.deleteBuffer(m.wk16b); m.wk16b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.wk16b); gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, n), gl.STATIC_DRAW); m.k = k / 32767; m.P = new Int16Array(n / 3); for (let i = 0, o = 0; i < n; i += 9) { m.P[o++] = round(V[i] / m.k); m.P[o++] = round(V[i + 1] / m.k); m.P[o++] = round(V[i + 2] / m.k); } m.buf = m.wk16b; m.n = n / 9; return m; }
  function step(end) {
    const q = J.q, L = REC.q; while (J.i < L.length) { const c = L[J.i++]; if (c === MARK) { J.core = J.n; continue; } try { c[0](OUT, c[1], c[2], c[3]); } catch (e) { bad(q.p.tid, e); } if (performance.now() > end) return; }
    if (J.ph === 0) { const m = done(''), f = IB82.M[NAME(q.i) + 'f']; f.buf = m.buf; f.k = m.k; f.P = m.P; f.n = (J.core || J.n) / 9; M.tris = max(M.tris, m.n / 3); q.tris = [f.n / 3, m.n / 3]; const veil = W[q.p.tid].veil; if (!veil) { q.ready = true; q.veil = false; J.q = null; M.made++; return; } J.ph = 1; J.i = 0; J.n = 0; L.length = 0; try { veil(REC, q.p._wk16.g, q.p.id % 97 + 3); } catch (e) { bad(q.p.tid, e); } return; }
    const m = done('n'); q.tris[1] += m.n / 3; q.ready = q.veil = true; J.q = null; M.made++;
  }
  const slotFor = p => { const w = p._wk16; if (w.slot) return w.slot; let q = SLOTS.find(q => !q.p); if (!q) { let d = 0; for (const o of SLOTS) { const e = (o.p.cx - camEx) ** 2 + (o.p.cz - camEz) ** 2; if (e > d) { d = e; q = o; } } if (d < (p.cx - camEx) ** 2 + (p.cz - camEz) ** 2 + 100) return null; free(q); } q.p = p; w.slot = q; return q; };

  /* ============================ drawn ============================ */
  let born = 0, seen = 0; const DAY = [1, 1, 1], DEEP = [.66, .98, 1.75];   /* in the dark a torch is answered as the rock round it answers it (055zzs) */
  function draw() {
    const L = list(), ph = (S.quality ?? 1) === 0, fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz, t = performance.now(); if (t - seen > 1500) born = t; seen = t; let n = 0, want = null, wd = 1e9; M.wait = 0;
    for (let i = 0; i < L.length; i++) { const p = L[i], k = W[p.tid], w = p._wk16, dx = p.cx - fx, dz = p.cz - fz, dd = dx * dx + dz * dz, far = k.far * (ph ? .62 : 1); if (dd > far * far || k.cave && !k.seen(p)) continue; const q = w.slot; if (!q || !q.ready || q.stale) { M.wait++; if (dd < wd) { wd = dd; want = p; } if (!q || !q.ready) continue; } if (!frusSphere(p.cx, p.y + .7, p.cz, k.rad || 1.7)) continue; const near = ph ? 8 : 14, a = w.a, T3 = k.cave && w.sun < .02 ? DEEP : DAY; n++; ibAdd(NAME(q.i) + (dd < near * near ? '' : 'f'), p.cx, p.y, p.cz, a, 1, 1, 1, T3[0], T3[1], T3[2], 1, 0, w.sun, w.bl); if (q.veil && (dd < (ph ? 400 : 1200))) ibAdd(NAME(q.i) + 'n', p.cx, p.y, p.cz, a, 1, 1, 1 + sway(p, w), 1, 1, 1, 1, 0, w.sun, w.bl); }
    M.drawn = n; if (L116 && L116.refl) return; M.frame++; if (!J.q && want) { const q = slotFor(want); if (q) begin(q); } if (J.q) { const still = HH.photo16 && HH.photo16.idle, t0 = performance.now(), b = still ? 60 : (S.phone1202 === true ? 1.3 : 2.2) * (t - born < 3500 ? 6 : 1); step(t0 + b); const u = performance.now() - t0; if (u > M.most) M.most = u; } else if (J.V && !M.wait) J.V = null;
  }
  /* the net: the wind breathes in it, and whoever brushes past sets it swinging. A spring with little weight */
  let clock = 0; function sway(p, w) { const t = performance.now() / 1000, dt = min(.05, t - (w.t || t)); w.t = t; const g = min(1.3, windNow()), dx = P.x - p.cx, dz = P.z - p.cz, n = sin(w.a), c = cos(w.a), lx = dx * c - dz * n, lz = dx * n + dz * c; let f = (.10 + .26 * g) * (sin(t * 1.25 + p.cx) + .5 * sin(t * 2.9 + p.cz)) * g; if (abs(lx) < .85 && abs(lz) < .55 && abs(P.y - p.y) < 2) f += (lz > 0 ? -1 : 1) * 1.6 * (1 - abs(lz) / .55); w.v += (f * 26 - w.q * 30 - w.v * 3.2) * dt; w.q = cl(w.q + w.v * dt, -1.2, 1.4); return w.q; }
  { const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); if (M.on && running && !IN.on) { const H = HH.rooted16 && HH.rooted16.state; if (H) H.hold++; try { draw(); } catch (e) { bad('draw', e); } finally { if (H) H.hold--; } } return r; }; }
  { const old = HH.made16.cast; HH.made16.cast = function (p, a) { if (!W[p.tid]) return old.apply(this, arguments); const w = p._wk16, q = w && w.slot; if (q && q.ready) { l116Add(NAME(q.i) + 'f', p.cx, p.y, p.cz, w.a, 1, 1, 1); if (q.veil) l116Add(NAME(q.i) + 'n', p.cx, p.y, p.cz, w.a, 1, 1, 1); } return true; }; }
  /* the lumps they were are laid by nobody any more */
  for (const k in W) ROUND81[k] = () => {}; if (PROP_TYPES.net81) PROP_TYPES.net81.parts = [];

  /* ============================ the ground there: nothing grows in it, and it is trodden where somebody works every day ============================ */
  let BARE = [], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  function bareAt() { BARE = []; x0 = y0 = 1e9; x1 = y1 = -1e9; for (const p of LIST) { const a = p._wk16.a, c = cos(a), n = sin(a); for (const [x, z, r] of W[p.tid].bare) { const X = p.cx + c * x + n * z, Z = p.cz - n * x + c * z; BARE.push(X, Z, r * r); x0 = min(x0, X - r); x1 = max(x1, X + r); y0 = min(y0, Z - r); y1 = max(y1, Z + r); } } }
  if (typeof ROOT16 !== 'undefined') { const old = ROOT16.under; ROOT16.under = function (x, z) { if (x > x0 && x < x1 && z > y0 && z < y1) for (let i = 0; i < BARE.length; i += 3) { const a = x - BARE[i], b = z - BARE[i + 1]; if (a * a + b * b < BARE[i + 2]) return true; } return old ? old.apply(this, arguments) : false; }; }
  if (HH.worn16) { const w = HH.worn16, old = w.extra; w.extra = function (put) { if (old) old.apply(this, arguments); for (const p of LIST) { const q = p._wk16; if (!q || W[p.tid].cave) continue; const cx = p.cx + sin(q.a) * .85, cz = p.cz + cos(q.a) * .85; for (let z = -1.5; z <= 1.5; z += .5) for (let x = -1.5; x <= 1.5; x += .5) { const v = 1 - hypot(x, z) / (1.25 + .3 * vn82(cx + x, 2, cz + z)); if (v > 0) put(cx + x, cz + z, round(215 * min(1, v * 1.5)), false); } } }; }

  /* ============================ what stops a body, and what lies loose beside it ============================ */
  function open(p) { if (p._wf16 || !p.t) return; p._wf16 = 1; for (const [x, z] of propCells(p.t, p.x, p.z, p.rot)) for (let k = 0; k < p.t.hc; k++) { const i = IDX(x, p.y + k, z); if (pcell.get(i) === p) psolid[i] = 0; } }
  /* two more of the village's things that stopped a body at the edge of a whole square: a panel of the goats' pen is as thin as its wattle and stands across the way out of the pen, and the jars in a house are three round pots (31 Dec 2026) */
  const ALSO = { wattle82: { a: p => V82.pen ? atan2(p.cx - V82.pen.x, p.cz - V82.pen.z) : 0, s: [{ k: 'box', p: [0, .54, 0], s: [1.12, 1.08, .12] }] }, jars81: { a: () => 0, s: [[-.15, -.10, .19, .60], [.21, .14, .17, .50], [.20, -.22, .14, .40]].map(q => ({ k: 'rod', p: [q[0], q[3] / 2, q[1]], s: [q[2], q[3] + q[2]] })) } }; M.also = ALSO;
  const SPF = new Float32Array(16); M.shapes = (L, make) => { for (const p of props) { const q = ALSO[p.tid]; if (!q || !p.t) continue; open(p); setTRS(SPF, p.cx, p.y, p.cz, q.a(p), 1, 1, 1); for (const s of q.s) L.push(make(s, SPF)); }
     for (const p of list()) { const w = p._wk16; if (!w || !w.g) continue; open(p); setTRS(SPF, p.cx, p.y, p.cz, w.a, 1, 1, 1); for (const s of W[p.tid].solid(w.g)) L.push(make(s, SPF)); } };
  if (HH.solid16 && HH.solid16.more) { HH.solid16.more.push(M.shapes); { const old = addProp; addProp = function () { const p = old.apply(this, arguments); if (p && (W[p.tid] || ALSO[p.tid])) { p._wf16 = 0; HH.solid16.stale = true; } return p; }; } if (HH.common16) for (const k of ['hide', 'back']) { const old = HH.common16[k]; HH.common16[k] = function () { const r = old.apply(this, arguments); for (const p of props) if (p._wf16) p._wf16 = 0; ln = -1; HH.solid16.stale = true; return r; }; } }
  if (HH.loose16 && HH.loose16.also) HH.loose16.also.push(stand => { for (const p of list()) open(p);   /* first the squares are free, or what stands beside a place finds no room until the next start (the jar by the hide frame) */ for (const p of list()) { const w = p._wk16, c = cos(w.a), n = sin(w.a); W[p.tid].lies.forEach(([k, x, z, o], i) => stand(k, p.cx + c * x + n * z, p.cz - n * x + c * z, 'wk' + p.id + ':' + i, o.yaw === undefined ? o : Object.assign({}, o, { yaw: o.yaw + w.a }))); } });
  M.state = () => LIST.map(p => { const w = p._wk16, q = w.slot; return [p.tid, p.cx, p.cz, +w.a.toFixed(2), q ? q.ready : null, q && q.tris]; }); M.slots = SLOTS; M.job = J;
  return M;
})();
/* ===================== [WORK PLACES 16] END ===================== */
