/* ===================== [CAVE HOMES 16] FOUR HOMES IN THE HALL UNDER LISUNA'S VILLAGE · owner claude1 · HH.caveHomes16 =====================
   Jessie, 31 Dec 2026, about the river cave under her village: "Would it be possible to add a small village of probably like 3 or 4 houses in that area, or is it completely filled with water?" and "give it the realism that you gave the village".
   1 Jan 2027: "you guys need to build little villages around the caves that you guys are building. But I want it to be cohesive [...] Just use like the builder book".
   What: in the hall beside the stream (055zzr, terrain 9, new games only), on the dry step at its back: three homes and the ring of a fourth that has fallen in. Each is a horseshoe of dry stone as high as a chest, closed behind by the cave's own rock, with one way in that
   looks at the common hearth. The same wall as the goats' pen and the same stone as the houses above. No roof of earth: it never rains here. But rock drips, so over the beds goatskins lie on poles. Inside a beaten floor, a bed of dry grass with a skin on it.
   The hearth under the hole in the roof has been cold for years. Who lives here now keeps away from fire.
   Research (docs/research/RIVER-TUBE.md "People", docs/research/CAVE-VILLAGES.md): [S] people of the islands lived in caves and lava tubes, often with houses of dry stone beside them, also against a rock; rings of low dry-stone wall stand by the lava tube at Icod; a cave at
   Tegueste had one part for living and one for animals; floors of beaten clay on La Palma; beds of grass or fern with goatskins, hides as covers. [G] homes inside a tube so deep in; how high, how many; the poles with skins against the drip.
   How: places of HH.work16 (055zzzzzzzzm, kind cave: 1): made in slices when somebody comes near, drawn and lit as all its places are. Nothing is made or drawn while one is up on the island, save beside the hole.
   What stops a body: the wall in pieces of its own curve (one climbs over it, it is as high as the pen), the posts, the skins over the bed (one crouches in). Jars, pots and bones are loose things (055zzzzzzzzd): they roll, spill and break.
   Saves: nothing. Off: ?cavehomes=off. Test: tests/river-tube.cjs */
HH.caveHomes16 = (() => {
  const M = { on: !/[?&]cavehomes=off/.test(location.search), err: null, n: 0, homes: [], fire: null, things: 0 }, K = HH.work16, T = HH.made16 && HH.made16.tools; if (!M.on || !K || !K.extra || !K.tool || !K.tool.skin || !T) { M.on = false; return M; }
  const { push, rnd, cl, sm, sheet, skin, COAT, FLESH } = K.tool, { sin, cos, abs, max, min, floor, hypot, atan2, sqrt, PI } = Math, TW = PI * 2, C = () => CAVEROCK16;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'caveHomes16'); } catch (_) {} } };
  const EARTH = t => [.175 * t, .107 * t, .031 * t], ASH = t => [.34 * t, .33 * t, .315 * t], COAL = t => [.030 * t, .0285 * t, .0275 * t], HAY = t => T.PALE(t), ROW = [.29, .245, .21, .18], CAP = .11;   /* the courses from the foot up, the flat stones on top: one metre and four centimetres */
  const SEEN = p => { const h = CAVES16.hall; return camEy < p.y + 7 || !!h && !!h.hole && hypot(camEx - h.hole.x, camEz - h.hole.z) < 9; };

  /* ---------- where they stand: along the back of the hall, in its own axes (s along the stream, t away from it) ---------- */
  const WANT = [[-4.9, 1.90, 1], [-1.05, 1.58, 0], [2.45, 1.66, 1], [5.35, 1.20, 2]];   /* [s, how wide from the middle, 1 skins over the bed, 2 fallen in] */
  let gen = -1, sdOf = null, LAID = null;
  const floorOf = (x, z, y) => { for (const h of [.3, -.3, 1]) { const v = C().floorAt(x, y + h, z); if (v !== null) return v; } return null; };
  function plan() {
    M.homes = []; M.fire = null; const H = CAVES16.hall; if (!H) return; const at = (s, t) => [H.x + H.dx * s + H.px * t, H.z + H.dz * s + H.pz * t], yaw = atan2(-H.px, -H.pz), mk = (id, tid, x, z, y, a) => ({ id, tid, t: null, x: floor(x), z: floor(z), rot: 0, cx: x, cz: z, y, seed: SEED, visualYaw1: a, W: 1, D: 1, lx: x, lz: z, ly: 1 });
    { let b = null; for (let i = 0; i < 40; i++) { const s = -3.1 + (i % 8) * .35, t = .35 + floor(i / 8) * .3, [x, z] = at(s, t), y = floorOf(x, z, H.back); if (y === null || waterAt(x, y + .1, z) || C().field(x, y + 1.5, z) > .4) continue; let lo = 9, hi = -9; for (let q = 0; q < 6; q++) { const v = floorOf(x + cos(q) * .5, z + sin(q) * .5, y); if (v === null) { hi = 9; break; } lo = min(lo, v); hi = max(hi, v); } const v = hi - lo + i * .002; if (!b || v < b.v) b = { v, x, z, y, s, t }; } if (b) { const p = M.fire = mk(921100, 'cavefire16', b.x, b.z, b.y, yaw); p.s = b.s; p.t_ = b.t; } }
    WANT.forEach(([s, r, kind], i) => { let tw = 0; for (let t = 2; t < 8; t += .1) { const [x, z] = at(s, t); if (C().field(x, H.back + 1.0, z) > .5) { tw = t; break; } } if (!tw) return; const t0 = max(r - .15, tw - r * .70), [x, z] = at(s, t0), y = floorOf(x, z, H.back); if (y === null) return;
      const p = mk(921101 + i, 'cavehome16', x, z, y, yaw); let to = .1; if (M.fire) { /* the way in looks at the hearth */ const dx = M.fire.cx - x, dz = M.fire.cz - z; to = cl(atan2(cos(yaw) * dx - sin(yaw) * dz, sin(yaw) * dx + cos(yaw) * dz), -.75, .75); } const f = at(s, t0 - r - .4); p.lx = f[0]; p.lz = f[1]; p._ch = { i, r, kind, gap: to, half: .40 / r, a0: -2.9, a1: 2.9 };
      /* the wall runs on until it meets the rock */ const c = cos(yaw), n = sin(yaw), rock = a => { const X = sin(a) * r, Z = cos(a) * r; return C().field(x + c * X + n * Z, y + .75, z - n * X + c * Z) > .5; }; for (let a = .8; a < 2.9; a += .05) if (rock(a)) { p._ch.a1 = a + .10; break; } for (let a = -.8; a > -2.9; a -= .05) if (rock(a)) { p._ch.a0 = a - .10; break; }
      M.homes.push(p); });
    M.n = M.homes.length;
  }

  /* ---------- the kit's two kinds ---------- */
  /* at the back the floor turns up into the rock: a wall runs into it, it does not climb it */ const flat = g => { const f = (x, z) => min(g(x, z), .26); f.of = g.of; f.rock = g.rock; return f; };
  const of = g => g.of._ch, top = q => ROW.reduce((a, b) => a + b, 0) + CAP;
  /* how high the wall still stands at a: where it has fallen in, not evenly */
  const high = (q, a, sd) => q.kind !== 2 ? 9 : .18 + 1.0 * vn82(a * 1.6 + 7, sd, 3) * (abs(a - q.gap) < 1.1 ? .55 : 1.15);
  K.kinds.cavehome16 = {
    cave: 1, far: 46, rad: 3.2, bare: [], lies: [], seen: SEEN,
    build(s, g0, sd, fine) {
      const g = flat(g0), q = of(g), r0 = q.r, R0 = a => r0 * (1 + .045 * sin(a * 3 + sd) + .03 * sin(a * 5 + q.i * 2)), P = (a, o) => [sin(a) * (R0(a) + o), cos(a) * (R0(a) + o)], ga = q.gap - q.half, gb = q.gap + q.half;
      const lay = (a, y, o, w, h, d, k, t, op) => { const [x, z] = P(a, o), [u, v] = P(a, 0); K.rock(s, x, g(u, v) * .5 + g(x, z) * .5 + y, z, w, h, d, k, t, Object.assign({ yaw: a + (rnd(k, 8, sd) - .5) * .18, seg: 8, ring: 5, sq: .46, rough: .19 }, op)); };
      const held = (U, a, w) => { /* something lies under its middle and under both its ends */ let n = 0; for (const t of [-.3, 0, .3]) for (const [p, q_] of U) if (a + w * t >= p && a + w * t <= q_) { n++; break; } return n > 2; }, TOPS = [];
      const face = e => { let y = 0, U = null; for (let r = 0; r < ROW.length; r++) { const H = ROW[r]; let NEXT = []; [[q.a0, ga], [gb, q.a1]].forEach(([a, b], side) => { const len = (b - a) * r0, m = max(1, Math.round(len / (r ? .33 : .43))), W = []; let sum = 0; for (let i = 0; i < m; i++) { const v = .60 + rnd(sd + side * 5, r * 9 + i, e + 3) * .8; W.push(v); sum += v; }
        let l = a; if (!side) NEXT = []; for (let i = 0; i < m; i++) { const w = W[i] / sum * (b - a), k = sd * 13 + side * 401 + r * 29 + i * 3 + (e > 0 ? 7 : 0), dn = r ? 0 : .15, am = l + w / 2; l += w; if (y + H * .6 > high(q, am, sd) || U && !held(U, am, w)) continue; NEXT.push([am - w * .56, am + w * .56]); lay(am, y + H / 2 - dn / 2 + (rnd(k, 104) - .5) * .022, e * (.150 - r * .015) + (rnd(k, 105) - .5) * .045, w * r0 * 1.03, H * (1.05 + (rnd(k, 103) - .5) * .20) + dn, .29 + rnd(k, 106) * .06, k, .70 + rnd(k, 107) * .24); } }); y += H; U = NEXT; } if (e > 0) TOPS.push(...U); };
      face(1);
      /* flat stones over both faces, and a tall one on its end on each side of the way in */
      [[q.a0, ga], [gb, q.a1]].forEach(([a, b], side) => { const y = top(q) - CAP, m = max(1, Math.round((b - a) * r0 / .39)); for (let i = 0; i < m; i++) { const w = (b - a) / m, k = sd * 17 + side * 211 + i * 5, am = a + w * (i + .5 + (rnd(k, 1) - .5) * .14); if (y > high(q, am, sd) || !held(TOPS, am, w)) continue; lay(am, y + CAP / 2 - .012 + (rnd(k, 2) - .5) * .03, (rnd(k, 3) - .5) * .05, w * r0 * (.98 + rnd(k, 4) * .10), CAP * (.85 + rnd(k, 5) * .5), .39 + rnd(k, 6) * .11, k, .72 + rnd(k, 7) * .24, { sq: .42 }); } });
      for (const [a, k] of [[ga - .03, 3], [gb + .03, 4]]) if (q.kind !== 2 || k === 3) lay(a, .36 + k * .012, 0, .21, 1.04 + k * .03, .43, sd * 19 + k, .72, { seg: 10, ring: 8, sq: .42 });
      fine();
      face(-1);
      /* the floor: earth carried in and trodden hard, black and grey with what was swept out of a hearth, crumbs of shell in it; it runs out towards the wall and over the sill until the rock is all there is (the stuff of the heap by a door, mdSk16: its green says how far in from the edge it is) */
      if (q.kind !== 2) { const N = 30, V = 9, Q = [], E = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= N; i++) { const a = i / N * TW, f = j / V, o = sm(.55, .05, abs(a > PI ? a - TW - q.gap : a - q.gap)) * .55, e = (r0 - .10 + o) * (.94 + .12 * vn82(cos(a) * 2 + sd, 3, sin(a) * 2)), [x, z] = [sin(a) * e * f, cos(a) * e * f]; Q.push([x, g(x, z) + .016 + .012 * vn82(x * 5, sd, z * 5) - .012 * sm(.9, 1, f), z]); E.push(cl((1 - f ** 3.2 + (vn82(x * 2.6, sd + 4, z * 2.6) - .5) * .40 * f) * (1 - sm(.12, .25, g0(x, z))), 0, 1)); /* and thinner where the rock comes up through it */ } push(s, b => sheet(b, Q, N, V, k => { const v = E[k] / 1.43; return [v, v, v * 1.3]; })); }
      /* where the rock behind begins, seen from the middle */
      const back = x => { let z = 0; while (z > -3 && g.rock(x, .55, z) < .5) z -= .06; return z; }, zb = max(back(-.5), back(0), back(.5));
      if (q.kind !== 2) bed(s, g, sd, q, zb); if (q.kind === 1) roof(s, g, sd, q);
      /* wedges, crumbs at the foot, and where it fell in the stones of the wall */
      for (let i = 0; i < 22; i++) { const e = i & 1 ? 1 : -1, r = 1 + floor(rnd(sd, i, 111) * 3), y = ROW.slice(0, r).reduce((a, b) => a + b, 0), w = .045 + rnd(sd, i, 113) * .05, a = q.a0 + (q.a1 - q.a0) * rnd(sd, i, 112); if (a > ga - .05 && a < gb + .05 || y > high(q, a, sd)) continue; lay(a, y, e * (.285 - r * .015), w * 1.3, w * .75, w, i * 11 + sd, .8, { seg: 5, ring: 3 }); }
      const many = q.kind === 2 ? 46 : 12; for (let i = 0; i < many; i++) { const a = q.a0 + (q.a1 - q.a0) * rnd(sd, i, 121), big = q.kind === 2 && i < 26, o = big ? (rnd(sd, i, 122) - .35) * 1.3 : (rnd(sd, i, 122) < .7 ? 1 : -1) * (.33 + rnd(sd, i, 123) * .3), w = big ? .17 + rnd(sd, i, 124) * .20 : .04 + rnd(sd, i, 124) ** 2 * .12; if (!big && a > ga - .1 && a < gb + .1) continue; /* each on the ground it fell on, not on the wall's: two of them hung in the air on the slope (1 Jan 2027) */ const [x, z] = P(a, o), e = w * .5, lo = (g0(x, z) + min(g0(x + e, z), g0(x - e, z), g0(x, z + e), g0(x, z - e))) / 2; K.rock(s, x, lo + w * .24, z, w * 1.3, w * .8, w, i * 7 + sd, .70 + rnd(i, 5) * .2, { seg: big ? 8 : 6, ring: big ? 5 : 4, yaw: i, sq: .46, rough: .19 }); }
    },
    solid(g0) {
      const g = flat(g0), q = of(g), r = q.r, L = [], ga = q.gap - q.half, gb = q.gap + q.half, H = top(q), deg = 180 / PI;
      for (const [a, b] of [[q.a0, ga], [gb, q.a1]]) { const m = max(1, Math.ceil((b - a) / .42)); for (let i = 0; i < m; i++) { const w = (b - a) / m, am = a + w * (i + .5), x = sin(am) * r, z = cos(am) * r, h = min(H, high(q, am, g.of.id % 97 + 3) + .05), y = g(x, z); L.push({ k: 'box', s: [w * r + .06, h + .2, .44], p: [x, y + h / 2 - .1, z], r: [am * deg, 0, 0] }); } }
      if (q.kind === 1) { const B = beam(q); for (const e of [-1, 1]) L.push({ k: 'rod', s: [.045, B.y + .2], p: [e * B.x, g(e * B.x, B.z) + B.y / 2, B.z] }); const l = B.len, a = atan2(B.up, 1); L.push({ k: 'box', s: [B.x * 2, .07, l], p: [0, g(0, B.z) + B.y + .05 + sin(a) * l / 2, B.z - cos(a) * l / 2], r: [0, a * deg, 0] }); }
      return L;
    }
  };
  const beam = q => ({ x: q.r * .80, z: q.r * .06, y: 1.34, up: .34, len: q.r * 1.12 });

  /* a bed: dry grass heaped up against the rock until it lies level, a hollow in it where somebody slept, and a goatskin over it with the hair up. The heap follows the floor; single stems lie over one another every way, and some have been carried off it by feet */
  function bed(s, g, sd, q, zb) {
    const X = q.i & 1 ? .12 : -.12, L = min(.95, q.r * .58), D = .46, Z = zb + D + .02, g0 = g(X, Z), Y = g0 + .15; q.bed = [X, Z, L, D];
    const out = (x, z) => 1 - hypot(x / L, z / D) / (.93 + .14 * vn82(atan2(x / L, z / D) * 2.2, sd, 5)), lie = (x, z) => Math.exp(-((x / (L * .62)) ** 2 + (z / .19) ** 2)),
      hay = (x, z) => { const f = g(X + x, Z + z), e = out(x, z); if (e <= 0) return f; const n = (vn82(x * 7 + sd, 2, z * 7) - .5) * .045 + (vn82(x * 21, 3, z * 21 + sd) - .5) * .018; return f + (max(Y - f, .06) * (1 - .36 * lie(x, z)) + n) * sm(0, .34, e) ** .7; };
    { const N = 40, V = 11, Q = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= N; i++) { const a = -i / N * TW, f = (j / V) ** .85 * 1.06, x = sin(a) * L * f, z = cos(a) * D * f; Q.push([X + x, hay(x, z) - (j === V ? .02 : 0), Z + z]); } push(s, b => sheet(b, Q, N, V, k => HAY(.20 + vn82(Q[k][0] * 19, 7, Q[k][2] * 19) * .34))); }
    /* the stems: most of them on the heap, lying nearly flat, a few standing off it, some strewn round it */
    for (let i = 0; i < 2600; i++) { const far = i > 2460, a = rnd(i, 31, sd) * TW, r = far ? 1.05 + rnd(i, 32, sd) ** 2 * .9 : sqrt(rnd(i, 32, sd)) * .99, x = cos(a) * L * r, z = sin(a) * D * r; if (Z + z < zb - .05) continue; { /* under the skin nobody sees them; a few have got on top of it */ const u = abs((z - .05) / 1.06), v = (x - .05) / 1.36; if (!far && abs(v) < .47 && u < (abs(v) < .16 ? .27 : .33) && rnd(i, 39, sd) > .03) continue; } const b = rnd(i, 34, sd) * TW, l = .10 + rnd(i, 37) * .22, dx = cos(b) * l, dz = sin(b) * l, y0 = hay(x, z), y1 = max(hay(x + dx, z + dz), hay(x + dx * .5, z + dz * .5)), up = far ? 0 : rnd(i, 36) ** 4 * .16, c = HAY(.42 + rnd(i, 33) ** 1.4 * .75), d = [dx, y1 - y0 + .008 + up, dz], n = hypot(d[0], d[1], d[2]); T.bld(s, { p: [X + x, y0 + .007 + rnd(i, 35) * .012, Z + z], d: [d[0] / n, d[1] / n, d[2] / n], len: n, w: .0013 + rnd(i, 38) * .0012, droop: far ? .02 : .05, seg: 2, upN: .8, cf: () => c }); }
    /* the skin lies on the heap and hangs over its front on to the floor */
    const DARK = q.i === 1 ? .62 : 1, RIM = [], keep = p => (RIM.push(p), p); push(s, b => skin(b, (u, v, d) => { const x = v * 1.36 + .05, z = u * 1.06 + .05 + .02 * sin(v * 8); return keep([X + x, max(hay(x, z), hay(x + .05, z + .05), hay(x - .05, z - .05), g(X + x, Z + z)) + .020 + abs(d) * .55, Z + z]); }, (u, v, t) => goat(q.i, u, v, sd), (u, v, t) => FLESH(.62 + vn82(u * 13, v * 13, 4) * .25)));
    /* its hair stands over the edge */
    push(s, b => { const n = TIED * 4 + 1, L = RIM.slice(-n); for (let i = 0; i < 230; i++) { const t = rnd(i, 71, sd) * (n - 1), k = floor(t), f = t - k, p = mix(L[k], L[k + 1] || L[0], f), o = nrm82([p[0] - X - .05 + (rnd(i, 72) - .5) * .5, -.25 + rnd(i, 73) * .35, p[2] - Z - .05 + (rnd(i, 74) - .5) * .5]), c = COAT((q.i === 1 ? .9 : 1.7) * (.6 + rnd(i, 75) * .7)), l = .018 + rnd(i, 76) * .030, w = .0016, s1 = [o[2] * w, 0, -o[0] * w]; for (const e of [1, -1]) { const N = [0, e, 0]; b.v(p[0] - o[0] * .01 - s1[0] * e, p[1] + .002, p[2] - o[2] * .01 - s1[2] * e, N[0], N[1], N[2], c); b.v(p[0] - o[0] * .01 + s1[0] * e, p[1] + .002, p[2] - o[2] * .01 + s1[2] * e, N[0], N[1], N[2], c); b.v(p[0] + o[0] * l, p[1] + o[1] * l, p[2] + o[2] * l, N[0], N[1], N[2], c); } } });
  }
  /* the goats of the islands were of every colour, black, grey, tan, pied (docs/research/WORK-PLACES.md): dark along the back, paler to the belly; one of them pied. GREY says so to the surface by a little less blue (mdSk16) */
  const TIED = 17, GREY = t => [.33 * t, .201 * t, .201 * .366 * t], goat = (i, u, v, sd) => { const A = i % 4 === 1 || i % 4 === 2 ? GREY : COAT, d = [1, .62, .9, 1.5][i % 4], n = .84 + vn82(u * 14 + sd, v * 14, 2) * .32, e = sm(.05, .36, abs(u) + abs(v) * .2), pied = i % 4 === 2 ? sm(.50, .56, fbm82(u * 4.2 + sd, v * 3.4 + 7, 2)) * 2.4 : 0; return A(min(3, (d + d * 1.15 * e + pied) * n)); };
  /* skins over the bed: two forked posts, a pole across, lighter ones from it up to the rock, and goatskins like slates, the upper over the lower */
  function roof(s, g, sd, q) {
    const B = beam(q), y = x => g(x, B.z) + B.y, n = nrm82([0, 1, B.up]), ys = l => l >= 0 ? l * B.up / hypot(1, B.up) : l * .93, zs = l => l >= 0 ? -l / hypot(1, B.up) : .05 - l * .10, mid = (y(-B.x) + y(B.x)) / 2;
    for (const e of [-1, 1]) { const x = e * B.x; T.pole(s, [x + e * .03, g(x, B.z) - .15, B.z + .02], [x, y(x) - .05, B.z], .036, .62, sd + 3 + e, { taper: .25 }); for (const f of [-1, 1]) T.pole(s, [x, y(x) - .10, B.z], [x + .01, y(x) + .085, B.z + f * .075], .021, .62, sd + 9 + f + e * 3, { taper: .4 }); }
    T.pole(s, [-B.x - .22, y(-B.x) + .012, B.z], [B.x + .20, y(B.x) + .006, B.z], .034, .70, sd + 21, { taper: .2 }); const N = max(4, Math.round(B.x * 2 / .42)); let far = 0;
    for (let i = 0; i <= N; i++) { const x = -B.x + B.x * 2 * i / N + (rnd(sd, i, 51) - .5) * .08, y1 = mid + .05; let l = .5; while (l < 2.7 && g.rock(x, y1 + ys(l), B.z + zs(l)) < .5) l += .06; far = max(far, l); T.pole(s, [x, y1 - .045, B.z + .13], [x + (rnd(sd, i, 52) - .5) * .12, y1 + ys(l + .06), B.z + zs(l + .06)], .021 + rnd(sd, i, 53) * .005, .60 + rnd(i, 54) * .25, sd + 30 + i, { taper: .35 }); }
    const C0 = max(2, Math.round(B.x * 2 / .66)), dx = B.x * 2 / C0; for (let r = 0; r < 2; r++) for (let c = 0; c < C0 + (r ? 1 : 0); c++) { const k = r * 7 + c, x0 = -B.x + dx * (c + (r ? 0 : .5)) + (rnd(sd, k, 61) - .5) * .09, l0 = (r ? far - .46 : .40) + (rnd(sd, k, 62) - .5) * .12, tw = (rnd(sd, k, 63) - .5) * .22, sc = .98 + rnd(sd, k, 64) * .14, dark = rnd(sd, k, 65), w = TW / (B.x * 2 / N);
      if (r && (x0 < -B.x - .05 || x0 > B.x + .05)) continue;
      push(s, b => skin(b, (u, v, d) => { const X = x0 + (u * cos(tw) - v * sin(tw)) * sc, l = l0 + (u * sin(tw) + v * cos(tw)) * sc, sag = (.5 - .5 * cos((X + B.x) * w)) * .028 + .02 * sm(0, .5, l) * sm(far, far - .5, l), h = .030 + r * .014 + (c & 1) * .007 - sag + d * .7; return [X, mid + .05 + ys(l) + n[1] * h, B.z + zs(l) + (l < 0 ? .03 : 0) + n[2] * h]; },
        (u, v, t) => goat(floor(dark * 4), u, v, sd + k), (u, v, t) => FLESH(.50 + vn82(u * 13 + k, v * 13, 4) * .28))); }
    /* cord where the pole lies in the forks */
    for (const e of [-1, 1]) { const Q = [], x = e * B.x; for (let k = 0; k <= 30; k++) { const a = k / 30 * TW * 3; Q.push([x + (k / 30 - .5) * .05, y(x) + .005 + cos(a) * .045, B.z + sin(a) * .047]); } T.cord(s, Q, .0042, HAY(.5), 4); }
  }
  /* the hearth they shared, under the hole where the smoke went out. Cold: ash washed flat by the drip, black ends of wood */
  K.kinds.cavefire16 = {
    cave: 1, far: 40, rad: 1.6, bare: [], lies: [], seen: SEEN,
    build(s, g, sd, fine) {
      const N = 10; for (let i = 0; i < N; i++) { const a = (i + rnd(i, 1, sd) * .4) / N * TW, r = .50 + rnd(i, 2, sd) * .07, w = .17 + rnd(i, 3, sd) * .12, x = sin(a) * r, z = cos(a) * r; if (i === 4) continue; K.rock(s, x, g(x, z) + w * .16, z, w * 1.15, w * .82, w * .8, sd + i * 3, .46 + rnd(i, 4) * .22, { yaw: a + (rnd(i, 5) - .5) * .5, seg: 10, ring: 6, sq: .5 }); }
      const A = 30, V = 7, Q = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= A; i++) { const a = i / A * TW, f = j / V, e = .50 * (.9 + .25 * vn82(cos(a) * 2, sd, sin(a) * 2)), x = sin(a) * e * f, z = cos(a) * e * f; Q.push([x, g(x, z) + .034 * (1 - f * f) + (vn82(x * 12, 2, z * 12) - .5) * .018 + .008 - .03 * sm(.9, 1, f), z]); }
      push(s, b => sheet(b, Q, A, V, k => { const [x, , z] = Q[k], v = vn82(x * 7, 4, z * 7), c = sm(.50, .70, vn82(x * 11 + 3, 6, z * 11)); return mix(ASH(.55 + v * .5), COAL(1.4), c * .85); }));
      /* what the last fire left: short ends burnt through in the middle, lying as they fell, sunk in the ash and greyed by it. Six long ones in a star looked like iron bars (1 Jan 2027) */
      for (let i = 0; i < 5; i++) { const a = rnd(i, 11, sd) * TW, r = i < 2 ? .07 + rnd(i, 12, sd) * .06 : .24 + rnd(i, 12, sd) * .13, t = i < 2 ? a + 1.2 : a + 1.57 * (rnd(i, 15, sd) - .5), h = .045 + rnd(i, 16, sd) * .065, w = .013 + rnd(i, 13, sd) * .013, cx = sin(a) * r, cz = cos(a) * r, p = [cx - sin(t) * h, 0, cz - cos(t) * h], b = [cx + sin(t) * h, 0, cz + cos(t) * h], up = .028 * (1 - (r / .5) ** 2); p[1] = g(p[0], p[2]) + up + w * .25; b[1] = g(b[0], b[2]) + up + w * (.7 + rnd(i, 17, sd)); const m = [(p[0] + b[0]) / 2 + (rnd(i, 18, sd) - .5) * .018, (p[1] + b[1]) / 2 + .003, (p[2] + b[2]) / 2 + (rnd(i, 19, sd) - .5) * .018];
        const col = q => mix(COAL(1.3 + vn82(q[0] * 70, q[1] * 70, q[2] * 70) * 1.6), ASH(.62), sm(.42, .78, vn82(q[0] * 26 + 9, q[1] * 26, q[2] * 26)) * .75); T.pole(s, p, m, w, .16, sd + i * 7, { taper: -.22, col }); T.pole(s, m, b, w * 1.06, .2, sd + i * 7 + 3, { taper: .42, col }); }
      fine();
      for (let i = 0; i < 44; i++) { const a = rnd(i, 21, sd) * TW, r = .46 * sqrt(rnd(i, 22, sd)), w = .006 + rnd(i, 23) * .017, x = sin(a) * r, z = cos(a) * r, c = COAL(.9 + rnd(i, 24) * 1.1); T.lmp(s, { x, y: g(x, z) + .03 * (1 - r * 2) + w * .5, z, rx: w * 1.2, ry: w * .7, rz: w, yaw: a * 3, seg: 5, ring: 3, sq: .5, rough: .3, seed: i, col: () => c }); }
      /* two flat stones to sit on */
      for (const [x, z, w, k] of [[1.02, .30, .48, 5], [-.86, .62, .42, 8]]) { K.rock(s, x, g(x, z) + .10, z, w, .30, .36, sd + k, .74, { seg: 12, ring: 7, sq: .42, rough: .13 }); }
    },
    solid: g => [[1.02, .30, .48], [-.86, .62, .42]].map(([x, z, w]) => ({ k: 'box', s: [w, .34, .36], p: [x, g(x, z) + .08, z] })).concat([{ k: 'rod', s: [.10, .26], p: [.50, g(.5, 0) + .04, 0] }, { k: 'rod', s: [.10, .26], p: [-.50, g(-.5, 0) + .04, 0] }])
  };

  /* ---------- what lies about in them ---------- */
  function lay() {
    const L = HH.loose16; M.things = 0; if (!L || !L.on || !L.add) return; const put = (p, kn, x, z, o) => { const w = p._wk16; if (!w || !w.g) return; const c = cos(w.a), n = sin(w.a);
      /* clay stands only where it is level: a jar on the steep rock at the back of a ring looked as if it hung there (1 Jan 2027). The flattest spot within two hands' breadths is looked for, inside the same wall */
      if (/jar|pot|bowl/.test(kn)) { const tilt = (a, b) => { const X = p.cx + c * a + n * b, Z = p.cz - n * a + c * b, y = floorOf(X, Z, p.y + w.g(a, b)); if (y === null) return 9; let t = 0; for (let k = 0; k < 6; k++) { const v = floorOf(X + cos(k * 1.047) * .13, Z + sin(k * 1.047) * .13, y); t = max(t, v === null ? 9 : Math.abs(v - y)); } return t; }; let b = tilt(x, z), bx = x, bz = z; const lim = max(Math.hypot(x, z), (p._ch ? p._ch.r : 1.2) - .62);
        if (b > .03) for (let i = 0; i < 60; i++) { const a = i * 2.4, q = .07 * Math.sqrt(i + 1) * 1.5, u = x + sin(a) * q, v = z + cos(a) * q; if (Math.hypot(u, v) > lim) continue; const t = tilt(u, v) + q * .05; if (t < b) { b = t; bx = u; bz = v; } } if (b > .05) return; x = bx; z = bz; }
      const X = p.cx + c * x + n * z, Z = p.cz - n * x + c * z; /* stood on the floor and left alone: dropped from two fingers up a full jar fell over on the slope and broke before anybody had seen it */ const y = floorOf(X, Z, p.y + w.g(x, z)); if (y === null || C().field(X, y + .25, Z) > .45) return; const i = L.add(kn, X, Z, { ...o, y, key: 'chm' + p.id + kn + (x * 10 | 0) + ',' + (z * 10 | 0) }); if (i >= 0) M.things++; };
    for (const p of M.homes) { const q = p._ch, e = q.gap > 0 ? -1 : 1, r = q.r; if (q.kind === 2) { put(p, 'pot', .2, -.1, { yaw: 1, fill: 0 }); continue; } const by = (kn, a, R, o) => { const d = r - .36 - R; put(p, kn, sin(a) * d, cos(a) * d, o); };   /* along the inside of the wall, each as far from it as it is wide */ by('jar', q.gap + e * (q.half + .50), .21, { fill: .9, water: 1, yaw: q.i }); if (q.i !== 1) by('jar', q.gap + e * (q.half + .98), .21, { fill: .4, water: 1, yaw: q.i + 2 }); by('bowl', q.gap - e * (q.half + .95), .12, { yaw: q.i * 2 }); if (q.i !== 2) by('pot', q.gap - e * (q.half + .48), .17, { fill: 0, yaw: q.i }); }
    /* the two seats by the hearth shade the rock they lie on (055zzzzzzzzu) */
    if (HH.deep16 && HH.deep16.still) { HH.deep16.still.length = 0; const w = M.fire && M.fire._wk16; if (w && w.g) for (const [x, z, h] of [[1.02, .30, .22], [-.86, .62, .20], [0, 0, .10]]) { const c = cos(w.a), n = sin(w.a), X = M.fire.cx + c * x + n * z, Z = M.fire.cz - n * x + c * z; HH.deep16.still.push([X, M.fire.y + w.g(x, z) + .08, Z, h]); } }
    if (M.fire) { put(M.fire, 'bowl', .78, -.36, {}); for (let i = 0; i < 5; i++) put(M.fire, 'bone', -.5 - .16 * i, -.55 + (i % 3) * .17, { yaw: i * 1.7 }); for (let i = 0; i < 6; i++) put(M.fire, 'stone' + i % 4, cos(i * 2.4) * (.95 + i * .12), sin(i * 2.4) * (.95 + i * .1), { s: .8 + (i % 3) * .6 }); }
  }

  /* ---------- when ---------- */
  K.extra.push(L => { try { if (!M.on || !CAVES16.hall || !C().on) { M.homes = []; M.fire = null; M.n = 0; gen = -1; return; } if (gen !== CAVES16.gen || sdOf !== SEED) { gen = CAVES16.gen; sdOf = SEED; plan(); } if (M.fire) L.push(M.fire); for (const p of M.homes) L.push(p); } catch (e) { bad('plan', e); } });
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); try { if (running && !IN.on && CAVES16.hall && C().on) { if (gen !== CAVES16.gen || sdOf !== SEED) K.again(); else if (LAID !== gen + ':' + sdOf && M.homes.length && M.homes[0]._wk16 && M.homes[0]._wk16.g && HH.deep16.k > .3) { LAID = gen + ':' + sdOf; lay(); } } } catch (e) { bad('lay', e); } return r; }; }
  M.plan = plan; M.beam = beam; return M;
})();
/* ===================== [CAVE HOMES 16] END ===================== */
