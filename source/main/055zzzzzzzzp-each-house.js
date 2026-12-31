/* ===================== [EACH HOUSE 16] BEGIN · owner claude1 · HH.each16 =====================
   Each house its own: one can tell from outside who lives in a stone house, and that nobody lives in it.

   Jessie, 30 Dec 2026: "How else can we add to the photo realism of the village?" and "Yes that works" to the order in which this comes after the signs of living. Six houses had come out of one recipe and differed only by a random number.
   Research: docs/research/HOUSES-OUTSIDE.md. Who lives where: docs/ISLAND-PEOPLE-1495.md.
   What it does:
     all houses   soot over the door where a fire burns inside, the tall stones beside the door dark and smooth from hands, green on the side that looks north and at the foot, earth thrown up by the rain.
     one only     Hearth: a patch where the wall was laid again, a clay lamp on a stone beside the door, lit from dusk. Potter's: Lina's herbs on a cord under the eave, red ochre on the door stone. Reed: Tobin's new patch of clay and slabs on the
                  roof and the notched pole he goes up by. Weaver's: cord round two pegs, a rolled mat, Kellan's tally sticks. Shuttered: the roof sunk on one side, the wall bulging, a pole against it, long grass. Empty: the roof sunk deepest,
                  stones fallen from the wall head, green to the shoulder.
   How: the walls and roofs are still built by 055zzzzz7 and 012; they ask here for the colour of a spot (hue), the kind of a stone (stone), how far the roof has sunk (sag) and what covers it (turf). The things by the wall are places of the work
     places (055zzzzzzzzm) that nobody works at: laid by the ground, with a shape that stops a body. Which side: the one that looks at the middle of the village, clear of the door, so it is the same in every story of an island.
   Off: ?each=off. Test: tests/each-house.cjs */
HH.each16 = (() => {
  const M = { on: !/[?&]each=off/.test(location.search), err: null, laid: 0, lit: 0, touched: 0 }, K = HH.work16, T = HH.made16 && HH.made16.tools; if (!M.on || !K || !K.extra || !T) { M.on = false; return M; }
  const { push, rnd, cl, sm } = K.tool, { sin, cos, abs, max, min, floor, hypot, exp, PI } = Math, TW = PI * 2, { PALE, CLAY } = T, bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'each16'); } catch (_) {} } };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], turn = a => Math.atan2(sin(a), cos(a));

  /* ============================ who lives in it ============================ */
  const KINDS = [[/Hearth/, 'hearth'], [/Potter/, 'potter'], [/Reed/, 'reed'], [/Weaver/, 'weaver'], [/Shuttered/, 'shut'], [/Empty/, 'empty']], WHO = new WeakMap();
  /* side: the way that looks at the middle of the village, at least 46 degrees off the door and not quite behind it */
  M.of = h => { let w = WHO.get(h); if (w && w.name === h.name && w.sx === spawn.cx && w.sz === spawn.cz) return w; const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, k = (KINDS.find(q => q[0].test(h.name || '')) || [0, ''])[1]; let a = Math.atan2(spawn.cx - cx, spawn.cz - cz); a = (a < 0 ? -1 : 1) * cl(abs(a), .80, 2.6);
    w = { h, k, name: h.name, sx: spawn.cx, sz: spawn.cz, cx, cz, g: h.y, a, sg: a < 0 ? -1 : 1, fire: k !== 'shut' && k !== 'empty' && !h.broken81, sunk: k === 'shut' ? .34 : k === 'empty' ? .46 : 0, wet: k === 'empty' ? 1.3 : k === 'shut' ? 1.05 : .70, sd: (h.x * 7 + h.z * 13) % 97 }; WHO.set(h, w); return w; };

  /* ============================ the wall ============================ */
  const SOOT = [.040, .036, .033], HAND = [.110, .092, .074], MOSS = [.115, .185, .060], EARTH = [.215, .165, .115], OCHRE = [.40, .070, .040];   /* the wall's paint knows moss and ochre by these (skHome, 055zzzzz1) */
  M.hue = (c, w) => (col, p, n) => {
    const x = p[0] - c.cx, z = p[2] - c.cz, y = p[1] - c.g, a = Math.atan2(x, z), r = hypot(x, z), v = fbm82(p[0] * 2.1 + w.sd, p[1] * 2.1, p[2] * 2.1), f = vn82(p[0] * 6.3, p[1] * 6.3 + w.sd, p[2] * 6.3);
    /* green where it stays wet: the north side, and a hand's breadth over the turf */
    const north = .5 - .5 * cos(a), wet = w.wet * sm(.30, .95, north + (v - .5) * .5) * (1 - sm(2.2 + w.wet * .8, 3.5 + w.wet * .5, y + (v - .5) * 1.1)); let q = mix(col, mix(MOSS, scl82(MOSS, 1.5), f), cl(wet * (.55 + .5 * f), 0, .82));
    if (n[1] > .5) q = mix(q, scl82(MOSS, 1.15), w.wet * .5 * sm(.4, .7, v));
    const low = y - (c.bankY(r, a) - c.g); if (r < c.R + .6 && low < .30) q = mix(q, EARTH, .62 * (1 - sm(.02, .24 + f * .1, low)));
    if (z > 0 && w.fire) { const s = exp(-(x * x) / .70) * sm(2.7, 3.15, y) * (1 - .4 * sm(3.6, 4.3, y)) * (.80 + .5 * v); q = mix(q, SOOT, cl(s * 1.08, 0, .94)); }
    if (z > 0 && abs(x) > .85 && abs(x) < 1.75 && r > c.R - .3) { const s = sm(1.55, 1.95, y) * (1 - sm(2.35, 2.75, y)) * (1 - sm(1.35, 1.72, abs(x))) * (w.fire ? 1 : .25); q = mix(q, HAND, cl(s * (.45 + .5 * v), 0, .70));
      /* Lina's hand, red from the ochre, over and over at the same height */ if (w.k === 'potter' && x * w.sg > 0) { const d = hypot((abs(x) - 1.22) / .30, (y - 2.28) / .26); q = mix(q, OCHRE, .78 * (1 - sm(.45, 1.05, d + (f - .5) * .5))); } }
    return q;
  };
  /* one stone: how wide in steps, how high, how far out, its own colour; null: as the others. gone: it has fallen */
  M.stone = (w, a, y) => { const d = turn(a - w.a), u = y - w.g;
    if (w.k === 'hearth') { const e = hypot(d / .30, (u - 2.75) / .95); if (e < 1) return { w: 3, h: .15, out: -.015, tone: 1.32, bare: true }; }   /* laid again after it fell: whoever did it took what a hand can lift */
    if (w.k === 'shut') { const e = hypot(d / .42, (u - 2.75) / 1.0); if (e < 1.4) return { out: .20 * exp(-e * e * 1.6) }; }
    if (w.k === 'empty' && u > 3.12 && abs(d) < .30 + .10 * sin(a * 31)) return { gone: true };
    return null; };
  /* the slabs on the wall head and the beams on them */
  M.lost = (w, a, i) => w.k === 'empty' && abs(turn(a - w.a)) < .36 || w.k === 'shut' && abs(turn(a - w.a)) < .30 && i % 2 === 0;

  /* ============================ the roof ============================ */
  M.sag = (w, x, z) => { if (!w || !w.sunk) return 0; const X = w.cx + sin(w.a) * 3.35, Z = w.cz + cos(w.a) * 3.35, d = ((x - X) ** 2 + (z - Z) ** 2) / 2.3; return w.sunk * exp(-d) * (1 + .3 * (vn82(x * 1.3, 4, z * 1.3) - .5)); };
  const PATCH = { r: 3.75, s: 1.02 }, inPatch = (w, x, z, e = 0) => { if (w.k !== 'reed') return 9; const a = w.a, dx = x - w.cx - sin(a) * PATCH.r, dz = z - w.cz - cos(a) * PATCH.r, u = dx * cos(a) - dz * sin(a), v = dx * sin(a) + dz * cos(a); return hypot(u / 1.05, v / .78) + (vn82(x * 3.1, 2, z * 3.1) - .5) * .30 + e; };
  M.turf = (w, base) => (p, n) => { const c = base(p, n); if (w.k === 'reed') { const d = inPatch(w, p[0], p[2]); if (d < 1.1) return mix(c, scl82([.255, .180, .115], .78 + .5 * vn82(p[0] * 7, 3, p[2] * 7)), 1 - sm(.86, 1.08, d)); } if (w.sunk) { const s = M.sag(w, p[0], p[2]) / w.sunk; return mix(c, w.k === 'empty' ? [.150, .118, .080] : [.165, .175, .070], s * (w.k === 'empty' ? .85 : .5)); } return c; };
  /* grass on it: none on the new clay, long where nobody cuts and no goat gets up */
  M.tuft = (w, x, z) => inPatch(w, x, z) < 1.02 ? 0 : w.k === 'empty' && M.sag(w, x, z) > .30 ? 0 : w.fire ? 1 : 1.55;

  /* ============================ the things by the wall ============================
     Local places: z out from the face of the wall, x along it, y from the floor of the house. The bank reaches to 1.4 at the wall */
  const FACE = 4.97, WD = K.kinds, OLD = t => [.150 * t, .118 * t, .084 * t], CORDS = (t, i) => PALE(t * (.8 + (i & 1) * .2));
  const wound = (s, c, r, n, h, th, col) => { const L = []; for (let k = 0; k <= n * 9; k++) { const a = k / 9 * TW; L.push([c[0] + cos(a) * r, c[1] + (k / (n * 9) - .5) * h, c[2] + sin(a) * r]); } T.cord(s, L, th, col, 4); };
  WD.lamp81e = { far: 40, bare: [], lies: [], solid: () => [],
    build(s, g, sd, fine) { /* a flat stone let into the wall, as long inside as out, and the lamp on it */ K.rock(s, 0, 2.03, .02, .30, .085, .40, sd, .95, { rough: .12, sq: .4, yaw: .06 }); const y = 2.072; T.turn(s, [0, y, .115], [[0, .02], [.02, .60], [.30, .68], [1, 1], [1.03, .96], [.96, .88], [.62, .84], [.60, .02]], .052, .072, CLAY(.72), 20); fine(); K.rock(s, .115, y + .018, .07, .055, .04, .05, sd + 5, 1.2); } };
  WD.line81e = { far: 46, bare: [], lies: [['bowl', .95, .95, {}]], solid: () => [],
    build(s, g, sd, fine) { /* Lina's cord, from the end of one beam to the end of another */ const L = []; for (let i = 0; i <= 18; i++) { const u = i / 18 * 2 - 1; L.push([u * .92, LINE(u), .14 - u * u * .085]); } T.cord(s, L, .0075, PALE(.62), 5); for (const e of [-1, 1]) wound(s, [e * .92, 2.985, .055], .058, 3, .03, .0065, PALE(.6)); fine(); } };
  const LINE = u => 2.90 + .055 * u * u;
  WD.climb81e = { far: 60, bare: [[0, 1.05, .22]], lies: [['basket', .62, 1.15, { fill: .5 }]],
    foot: g => g(.05, 1.18),
    build(s, g, sd, fine) {
      const a = [.05, g(.05, 1.18) - .16, 1.18], b = [-.03, 3.66, .46], r = .066, P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; T.pole(s, a, b, r, .92, sd, { seg: 12, taper: .22 });
      /* the notches, cut with a stone and trodden pale: each a flat step with the wood above it hollowed */ const len = hypot(b[1] - a[1], b[2] - a[2]), n = floor((len - .5) / .31); for (let i = 0; i < n; i++) { const p = P((.42 + i * .31) / len), o = [p[0], p[1], p[2] + r * .80]; push(s, q => { const w = .058, h = .085, C = T.wood(1.45, 1, .3), D = T.wood(.50, 1, 0), Y = o[1], Z = o[2], V = (x, y, z, nx, ny, nz, c) => q.v(o[0] + x, Y + y, Z + z, nx, ny, nz, c), Q = (A, B, E, F, N, c) => { for (const k of [A, B, E, A, E, F]) V(k[0], k[1], k[2], N[0], N[1], N[2], c); };
        Q([-w, 0, .020], [w, 0, .020], [w, .004, -.012], [-w, .004, -.012], [0, 1, .1], C); Q([-w, 0, .020], [w, 0, .020], [w * .8, -.022, .012], [-w * .8, -.022, .012], [0, -.4, .9], C); Q([-w * .9, .004, .012], [w * .9, .004, .012], [w * .8, h, .016], [-w * .8, h, .016], [0, .25, .97], D); }); }
      /* slabs for the roof, and clay, ready at its foot */ for (let i = 0; i < 4; i++) K.rock(s, -.52 + rnd(i, 3, sd) * .05, g(-.52, 1.02) + .035 + i * .052, 1.02 + rnd(i, 5, sd) * .06, .40 - i * .03, .052, .32, sd + i * 7, .95, { sq: .35, rough: .1, yaw: (rnd(i, 9, sd) - .5) * .7 });
      fine(); wound(s, [b[0], 3.15, P(.86)[2]], r + .004, 4, .05, .008, PALE(.6));
    },
    solid: g => { const y = g(.05, 1.18); return [{ k: 'rod', p: [.05, y + .55, 1.02], s: [.085, 1.1] }, { k: 'rod', p: [0, y + 1.5, .78], s: [.085, 1.0] }, { k: 'box', p: [-.50, g(-.52, 1.02) + .12, 1.05], s: [.40, .24, .32] }]; } };
  WD.cord81e = { far: 46, bare: [], lies: [], solid: g => [{ k: 'rod', p: [1.12, g(1.12, .20) + .55, .20], s: [.11, 1.1] }],
    build(s, g, sd, fine) {
      const y = 2.34; for (const e of [-1, 1]) T.pole(s, [e * .66, y, -.10], [e * .67, y + .035, .165], .017, .85, sd + e, { taper: .3 });
      /* the cord goes round the two of them, over and over, and hangs a little in the middle */ for (let i = 0; i < 9; i++) { const L = [], z = .035 + i * .0125, d = .10 + rnd(i, 3, sd) * .09, R = .021 + (i % 3) * .005; for (let k = 0; k <= 40; k++) { const t = k / 40; let x, h; if (t < .42) { const u = t / .42; x = -.66 + 1.32 * u; h = R - d * .30 * 4 * u * (1 - u); } else if (t < .5) { const q = (t - .42) / .08 * PI; x = .66 + sin(q) * R; h = cos(q) * R; } else if (t < .92) { const u = (t - .5) / .42; x = .66 - 1.32 * u; h = -R - d * 4 * u * (1 - u); } else { const q = (t - .92) / .08 * PI; x = -.66 - sin(q) * R; h = -cos(q) * R; } L.push([x, y + .018 + h, z + (rnd(i, 7) - .5) * .004]); } T.cord(s, L, .0068, CORDS(.72 + rnd(i, 5, sd) * .28, i), 5); }
      /* a mat of rush, finished, rolled and leaning */ const bx = 1.12, by = g(bx, .34) - .02, A = [bx, by, .34], B = [bx + .05, by + 1.18, .105]; T.pole(s, A, B, .088, 1, sd + 11, { seg: 16, col: PALE(.74), end: PALE(.50), straight: true }); for (const t of [.16, .52, .86]) { const p = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; wound(s, p, .092, 2, .026, .0062, PALE(.52)); }
      /* Kellan's count: seven sticks on a thong, each with its notches */ { const X = -1.02, Y = 2.30; T.pole(s, [X, Y, -.09], [X, Y + .02, .105], .012, .8, sd + 17, { taper: .2 }); T.cord(s, [[X - .015, Y - .11, .06], [X, Y + .02, .07], [X + .015, Y - .11, .075]], .0045, PALE(.45), 4); for (let i = 0; i < 7; i++) { const u = (i - 3) * .017, l = .30 + rnd(i, 21, sd) * .10; T.pole(s, [X + u * .55, Y - .085, .062 + (i & 1) * .014], [X + u * 2.1, Y - .10 - l, .058 + (i & 1) * .020], .0085, 1, sd + 19 + i, { seg: 7, col: OLD(.9 + rnd(i, 23) * .9) }); } }
      fine(); { const X = -1.02, Y = 2.30; for (let i = 0; i < 7; i++) { const u = (i - 3) * .017, m = 4 + floor(rnd(i, 27, sd) * 7); for (let k = 0; k < m; k++) { const t = .22 + k * .062; T.lmp(s, { x: X + u * (.55 + 1.55 * t), y: Y - .10 - .31 * t, z: .068 + (i & 1) * .018, rx: .0085, ry: .0022, rz: .0045, seg: 5, ring: 3, sq: 1, rough: 0, seed: k, col: () => OLD(.30) }); } } wound(s, [X, Y - .115, .070], .030, 3, .012, .004, PALE(.5)); }
    } };
  WD.prop81e = { far: 60, bare: [[0, 1.35, .26]], lies: [],
    build(s, g, sd, fine) { const y = g(0, 1.42); T.pole(s, [.02, y - .20, 1.42], [-.02, 2.30, .30], .082, .70, sd, { seg: 12, taper: .18 }); /* a board between it and the stones, and stones wedged at its foot */ T.board(s, [-.02, 2.24, .245], 0, 1, .62, .21, .05, .62, sd + 3); for (let i = 0; i < 4; i++) { const a = -.9 + i * .75; K.rock(s, sin(a) * .20, g(sin(a) * .2, 1.42 + cos(a) * .19) + .055, 1.44 + cos(a) * .19, .20 + rnd(i, 5, sd) * .08, .15, .17, sd + i * 9, .8); } fine(); },
    solid: g => { const y = g(0, 1.42); return [{ k: 'rod', p: [.02, y + .5, 1.24], s: [.10, 1.0] }, { k: 'rod', p: [0, y + 1.35, .86], s: [.10, .9] }]; } };
  const FELL = [[-.62, .46, .50, .28, .40], [.20, .62, .42, .24, .34], [.86, .52, .34, .22, .30], [-.16, 1.12, .40, .26, .33], [.62, 1.22, .26, .17, .22], [-.86, 1.36, .30, .20, .27], [.12, 1.78, .33, .20, .26], [-.48, 2.08, .20, .13, .17], [1.12, 1.72, .19, .13, .16]];
  WD.fall81e = { far: 60, bare: [[-.6, .5, .30], [.2, .65, .28], [-.15, 1.12, .24]], lies: [],
    build(s, g, sd, fine) {
      const put = (i, x, z, w, h, d) => { const y = g(x, z); K.rock(s, x, y + h * .30, z, w, h, d, sd + i * 5, .92, { seg: 11, ring: 7, yaw: rnd(i, 7, sd) * 3 }); }; FELL.forEach((q, i) => put(i, ...q));
      /* a slab off the wall head, on its edge against the wall; and the end of a beam that came down with it */ push(s, q => T.lmp({ v: (x, y, z, a, b, c, k) => q.v(x, y, z, a, b, c, k) }, { x: .55, y: g(.55, .20) + .22, z: .16, rx: .34, ry: .30, rz: .055, seg: 12, ring: 7, sq: .35, rough: .12, yaw: .12, seed: sd + 71, col: p => { const k = T.STONE(.72 + vn82(p[0] * 7, p[1] * 7, p[2] * 7) * .3); k[2] = k[1] * .9; return k; } }));
      T.pole(s, [-1.10, g(-1.1, .62) + .05, .62], [-.10, g(-.1, .94) + .22, .94], .058, .46, sd + 31, { seg: 9, taper: .25 });
      fine(); for (let i = 0; i < 26; i++) { const x = -1.1 + rnd(i, 41, sd) * 2.4, z = .25 + rnd(i, 43, sd) * 2.1, r = .03 + rnd(i, 45, sd) * .055; K.rock(s, x, g(x, z) + r * .3, z, r * 2, r * 1.3, r * 1.6, sd + i, .9, { seg: 6, ring: 4 }); }
    },
    solid: g => FELL.slice(0, 7).map(([x, z, w, h, d]) => ({ k: 'box', p: [x, g(x, z) + h * .30, z], s: [w * .96, h, d * .96] })) };
  const PUT = { hearth: ['lamp81e', w => w.sg * .405], potter: ['line81e', w => w.a], reed: ['climb81e', w => w.a], weaver: ['cord81e', w => w.a], shut: ['prop81e', w => w.a], empty: ['fall81e', w => w.a] };
  let HERE = []; const KEPT = new Map();
  K.extra.push((L, AT) => { HERE = []; M.laid = 0; for (const h of VALE63.structures || []) { if (!h || h.removed || h.broken81 || !h.style82) continue; const w = M.of(h), q = PUT[w.k]; if (!q) continue; const a = q[1](w), X = w.cx + sin(a) * FACE, Z = w.cz + cos(a) * FACE, key = h.x + ',' + h.z + q[0]; let p = KEPT.get(key);
    if (!p || p.seed !== SEED || p.y !== h.y + 1) KEPT.set(key, p = { id: 910001 + (h.x * 331 + h.z) % 9973, tid: q[0], t: null, x: floor(X), z: floor(Z), rot: 0, cx: X, cz: Z, y: h.y + 1, seed: SEED, visualYaw1: a, W: 1, D: 1, who: w, lx: X + sin(a) * 1.1, lz: Z + cos(a) * 1.1, ly: 1 }); L.push(p); AT.push([X + sin(a) * .7, Z + cos(a) * .7]); HERE.push(p); M.laid++; } });
  M.places = () => HERE;

  /* ============================ Lina's herbs: each bundle hangs from its own knot and swings by itself ============================ */
  const NB = 4, BUN = [-.74, -.46, -.20, .06, .33, .58, .80];
  for (let i = 0; i < NB; i++) ib82Def('each16herb' + i, s => { const q = { v: s.v.bind(s) }, len = [.40, .33, .46, .30][i], n = [17, 14, 12, 20][i], G = [[.150, .165, .080], [.205, .195, .105], [.120, .150, .085], [.190, .165, .100]][i], tie = .055;
      for (let k = 0; k < n; k++) { const a = k / n * TW + rnd(k, 3, i), r0 = .010 + rnd(k, 5, i) * .010, r1 = (.045 + rnd(k, 7, i) * .045), l = len * (.78 + rnd(k, 9, i) * .30), P = t => { const r = t * l < tie ? r0 * (1.5 - .5 * t * l / tie) : r0 + (r1 - r0) * Math.pow((t * l - tie) / (l - tie), 1.25); return [cos(a) * r, -t * l - .012, sin(a) * r]; }, L = []; for (let j = 0; j <= 6; j++) L.push({ p: P(j / 6), r: .0022 }); const cc = scl82([.200, .165, .095], .8 + rnd(k, 11, i) * .5); tube82(q, L, { seg: 4, cap: false, col: () => cc });
        const m = i === 2 ? 5 : 9; for (let j = 0; j < m; j++) { const t = .26 + (j + rnd(j, k, i) * .8) / m * .74, p = P(min(1, t)), b = a + (rnd(k, j, 13) - .5) * 3.4, c0 = scl82(G, .62 + rnd(j, k, 17) * .55); blade82(q, { p, d: nrm82([cos(b) * .7, -.62, sin(b) * .7]), len: (i === 2 ? .085 : .042) * (.7 + rnd(j, k, 19) * .6), w: i === 2 ? .0045 : .0105, droop: .35, seg: 2, c0, c1: scl82(c0, 1.25) }); } if (i === 1 || i === 3) for (let j = 0; j < 3; j++) { const p = P(.86 + j * .06); lump82(q, { x: p[0], y: p[1], z: p[2], rx: .0075, ry: .009, rz: .0075, seg: 5, ring: 3, rough: .3, seed: j + k, col: () => i === 1 ? [.36, .29, .10] : [.30, .26, .20] }); } }
      const W = []; for (let k = 0; k <= 27; k++) { const a = k / 9 * TW; W.push({ p: [cos(a) * .0175, -tie - .010 + k * .0006, sin(a) * .0175], r: .0032 }); } tube82(q, W, { seg: 4, cap: false, col: () => [.34, .27, .165] }); tube82(q, [{ p: [0, .010, 0], r: .0032 }, { p: [0, -tie, 0], r: .0032 }], { seg: 4, cap: false, col: () => [.34, .27, .165] }); }, { sway: .030, H: .45, yaw: false });
  let nudge = 0, last = 0;
  function herbs(p, w, dd) {
    const a = w.a, c = cos(a), n = sin(a), t = performance.now(), dt = min(.1, (t - last) / 1000); last = t; nudge = max(0, nudge - dt * .7); let near = false;
    for (let i = 0; i < BUN.length; i++) { const u = BUN[i], X = p.cx + c * u + n * (.14 - u * u * .1), Z = p.cz - n * u + c * (.14 - u * u * .1); if (hypot(P.x - X, P.z - Z) < .42 && P.y + 1.75 > p.y + 2.45 && P.y < p.y + 2.8) near = true; ibAdd('each16herb' + (i * 3 + 1) % NB, X, p.y + LINE(u / .92), Z, i * 1.9, 1, .88 + rnd(i, 31) * .24, 1, 1, 1, 1, 1, 0, w.sun, w.bl); }
    if (near && hypot(P.vx || 0, P.vz || 0) > .2) { if (nudge < .3) { M.touched++; if (HH.loose16 && HH.loose16.sound) HH.loose16.sound('basket', P.x, P.y + 1.6, P.z, .12); } nudge = 1; } for (let i = 0; i < NB; i++) IB82.M['each16herb' + i].sway = .030 + .10 * nudge;
  }
  function draw() { const fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz; M.lit = 0; for (let i = 0; i < HERE.length; i++) { const p = HERE[i], w = p._wk16; if (!w || !w.g) continue; const dd = (p.cx - fx) ** 2 + (p.cz - fz) ** 2; if (dd > 2000 || !frusSphere(p.cx, p.y + 2.2, p.cz, 1.8)) continue;
      if (p.tid === 'line81e') { if (dd < ((S.quality ?? 1) === 0 ? 420 : 1300)) herbs(p, w, dd); }
      else if (p.tid === 'lamp81e' && M.dusk() && !(L116 && L116.refl)) { M.lit++; aulin16(p.cx + sin(w.a) * .115, p.y + 2.074, p.cz + cos(w.a) * .115, w.a, 1.02, 1); } } }
  /* Willa lights it when the light goes, and it burns as long as anybody might still be on the way home: until some hours after midnight */
  M.dusk = () => { return tod > .475 && tod < .83; };
  { const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); if (M.on && running && !IN.on) try { draw(); } catch (e) { bad('draw', e); } return r; }; }
  return M;
})();
/* ===================== [EACH HOUSE 16] END ===================== */
