/* =====================================================================================================================
   055zzzzzzzzg TOOLS16 (HH.tools16): what she holds in her hand is a thing somebody made.

   What: the axe, the pick, the sword, the knife, the mace, the club, the staff, her pole, her bone knife and the bow, in the hand (first person) and on the body (third person). Every one of them was six or seven
   pale boxes; the axe was the same crate that stood beside the steps of the Reed House. Now each is modelled as it was made, and there are three makings, as the game has three tiers:
     wood    a pine-heartwood sword (tea) and heads of hard wood charred at the edge, through a cleft in the haft and bound with wet hide;
     stone   a ground basalt head through a mortise in a swollen haft, bound with hide; a basalt pick; a round stone on a club; a wooden sword set with flakes of obsidian (tabonas);
     iron    a forged axe with its eye, its beard and its wedge, black from the fire and bright only where it was ground; a mason's pick; a sword of diamond section with a wheel pommel; a mace of seven flanges;
             a knife with riveted scales.

   Why: Jessie, 30 Dec 2026, with a picture of the pale crate: "Get rid of any thing that looks like this".

   Research: docs/research/TOOLS.md. [S] the islanders' swords of tea and clubs of wood hardened in the fire and armed with tabonas (RAE, Diccionario histórico del español de Canarias: magado, majido, tabona);
   polished stone axes in El Museo Canario; a mace of about 1490 is 53 cm with a head of 14 (Met 14.25.1320); blades of 69 to 91 cm (Oakeshott XVIII); a ship carpenter's axe of 22.7 x 10.2 x 3.4 cm (Atocha, 1622).

   How: a mesh for each kind, made once when it is first held, about 1,000 to 4,000 triangles. The hands (055t) draw it the moment they close on the haft: the same sun, sky and firelight, and the fingers throw
   their shadow on it. What wood, iron, stone, hide, bone and obsidian look like is worked out in the shader from where on the thing one is looking, so there is no picture to load. The bow bends as it is drawn: its
   limbs, string and arrow are laid anew in each picture, in arrays that are always the same ones.
   Frame rules: one draw call, nothing allocated per frame, nothing drawn when nothing is held. On error the old boxes come back (M.err says why).
   Saves: nothing. Off: ?tools=off. Test: tests/tools-in-hand.cjs */
HH.tools16 = (() => {
  const M = { on: !/[?&]tools=off/.test(location.search), err: null, drawn: 0, last: '', tris: {}, ms: {} }; if (!M.on) return M;
  const { sin, cos, min, max, abs, hypot, sqrt, PI, floor, pow } = Math, TW = PI * 2, H = HAND1214;
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'tools16'); } catch (_) {} } };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /* ============================ the stuffs: number for the shader, colour ============================ */
  const WOOD = 0, HEAD = 1, IRON = 2, STONE = 3, HIDE = 4, CORD = 5, BONE = 6, GLASS = 7;   /* WOOD has its grain along the haft, HEAD across it */
  const ASH = [.41, .315, .205], OAK = [.33, .235, .145], TEA = [.345, .195, .105], PINE = [.45, .32, .18], RAW = [.50, .385, .24], LEATH = [.17, .115, .078], FIBRE = [.47, .38, .24], BASALT = [.205, .203, .205], STEEL = [.10, .098, .097], HORN = [.70, .63, .49], OBS = [.022, .025, .026];

  /* ============================ the tools to make them with ============================ */
  function build() {
    const T = [];   /* p, q, r, then for each corner: colour, dark, stuff, bright */
    const o = { T };
    o.tri = (a, b, c, s, k, cr) => { T.push([a, b, c, s, k, cr || (s === GLASS ? .99 : .79)]); };
    /* rings of points, one after the other. q.cr: how sharp a corner may be and still be smoothed. c(p) gives [colour, dark 0..1, bright 0..1]; each face is turned away from the middle of its two rings */
    o.loft = (R, stuff, c, q) => { q = q || {}; const n = R[0].length, mid = R.map(r => { const m = [0, 0, 0]; for (const p of r) for (let k = 0; k < 3; k++) m[k] += p[k] / n; return m; }), put = (a, b, d, ce, i) => { const f = crs(sub(b, a), sub(d, a)), m = [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3, (a[2] + b[2] + d[2]) / 3]; if (hypot(f[0], f[1], f[2]) < 1e-12) return; if (dot(f, sub(m, ce)) < 0) o.tri(a, d, b, stuff, c, q.cr); else o.tri(a, b, d, stuff, c, q.cr); };
      for (let i = 0; i < R.length - 1; i++) { const ce = [(mid[i][0] + mid[i + 1][0]) / 2, (mid[i][1] + mid[i + 1][1]) / 2, (mid[i][2] + mid[i + 1][2]) / 2]; for (let j = 0; j < n; j++) { const k = (j + 1) % n; put(R[i][j], R[i + 1][j], R[i + 1][k], ce, i); put(R[i][j], R[i + 1][k], R[i][k], ce, i); } }
      const end = (i, k) => { if (q[i ? 'open1' : 'open0']) return; const r = R[i], m = mid[i], d = sub(m, mid[k]); for (let j = 0; j < n; j++) { const a = r[j], b = r[(j + 1) % n], f = crs(sub(a, m), sub(b, m)); if (hypot(f[0], f[1], f[2]) < 1e-12) continue; if (dot(f, d) < 0) o.tri(m, b, a, stuff, c); else o.tri(m, a, b, stuff, c); } }; end(0, 1); end(R.length - 1, R.length - 2); };
    /* along the haft: r(y) thick, oval ex by ez, its middle at off(y) */
    o.haft = (ys, r, stuff, c, q) => { q = q || {}; const N = q.n || 16; o.loft(ys.map(y => { const R = r(y), e = q.oval ? q.oval(y) : [1, 1], m = q.off ? q.off(y) : [0, 0], w = []; for (let j = 0; j < N; j++) { const h = j / N * TW; w.push([m[0] + cos(h) * R * e[0], y, m[1] + sin(h) * R * e[1]]); } return w; }), stuff, c, q); };
    /* a flat band of hide or cord lying on something: P the middle of the band, N which way is off the thing */
    o.band = (P, N, w, t, stuff, c) => { const R = []; for (let i = 0; i < P.length; i++) { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], T0 = nrm(sub(b, a)), n = nrm(N[i]), B = nrm(crs(T0, n)), q = (u, v) => [P[i][0] + B[0] * u + n[0] * v, P[i][1] + B[1] * u + n[1] * v, P[i][2] + B[2] * u + n[2] * v]; R.push([q(-w / 2, -t * .5), q(-w * .46, t * .55), q(-w * .22, t), q(w * .22, t), q(w * .46, t * .55), q(w / 2, -t * .5)]); } o.loft(R, stuff, c); };
    /* a band wound round the haft from y0 to y1 */
    o.wind = (y0, y1, turns, r, w, t, stuff, c, off) => { const n = max(8, floor(turns * 13)), P = [], N = []; for (let i = 0; i <= n; i++) { const u = i / n, h = u * turns * TW + y0 * 37, y = mix(y0, y1, u), R = r(y) + t * .35, m = off ? off(y) : [0, 0]; P.push([m[0] + cos(h) * R, y, m[1] + sin(h) * R]); N.push([cos(h), 0, sin(h)]); } o.band(P, N, w, t, stuff, c); };
    /* a head that lies across the haft. st: stations along x, each { x, t: top, b: bottom, z: half its thickness, p: how square, cv: how far the edge bows out, br } */
    o.head = (st, K, stuff, c) => { o.loft(st.map(s => { const r = [], f = (u, sg) => { const v = 2 * u - 1, z = s.z * pow(max(0, 1 - pow(abs(v), s.p || 6)), 1 / (s.p || 6)), y = mix(s.b, s.t, u), x = s.x + (s.cv ? s.cv * (1 - v * v) : 0); r.push([x, y, max(z, s.z * (s.e || .12)) * sg]); }; for (let j = 0; j <= K; j++) f(j / K, 1); for (let j = K; j >= 0; j--) f(j / K, -1); return r; }), stuff, c); };
    /* round where it is round, sharp where two faces meet at more than 38 degrees. In slices: step(end) works until that time and says true when out is whole */
    let F = null, U = null, at = null, k = 0, n = 0, ph = 0; const key = p => ((Math.round(p[0] * 2e4) + 8192) * 65536 + Math.round(p[1] * 2e4) + 32768) * 16384 + Math.round(p[2] * 2e4) + 8192;
    o.step = end => { if (!ph) { F = []; U = []; at = new Map(); o.out = new Float32Array(T.length * 36); ph = 1; }
      for (; ph === 1 && n < T.length; n++) { const t = T[n], f = crs(sub(t[1], t[0]), sub(t[2], t[0])); F.push(f); U.push(nrm(f)); for (let j = 0; j < 3; j++) { const q = key(t[j]); let l = at.get(q); if (!l) at.set(q, l = []); l.push(n); } if (!(n & 63) && performance.now() > end) { n++; return false; } }
      if (ph === 1) { ph = 2; n = 0; }
      for (; n < T.length; n++) { const t = T[n]; for (let j = 0; j < 3; j++) { const p = t[j], m = [0, 0, 0]; for (const f of at.get(key(p))) if (dot(U[f], U[n]) > t[5]) { m[0] += F[f][0]; m[1] += F[f][1]; m[2] += F[f][2]; } const N = nrm(m), c = typeof t[4] === 'function' ? t[4](p, N) : t[4], O = o.out; O[k++] = p[0]; O[k++] = p[1]; O[k++] = p[2]; O[k++] = N[0]; O[k++] = N[1]; O[k++] = N[2]; O[k++] = c[0][0]; O[k++] = c[0][1]; O[k++] = c[0][2]; O[k++] = c[1] === undefined ? 1 : c[1]; O[k++] = t[3]; O[k++] = c[2] || 0; } if (!(n & 31) && performance.now() > end) { n++; return n >= T.length; } }
      return true; };
    o.done = () => { while (!o.step(Infinity)); return o.out; };
    return o; }
  const span = (a, b, n) => { const r = []; for (let i = 0; i <= n; i++) r.push(a + (b - a) * i / n); return r; };
  const hold = r => y => y > -.075 && y < .075;   /* where the hand closes the haft is as thick as the fingers were solved for (GRIPS in 055t) */

  /* ============================ each thing ============================ */
  const WAX = y => .55 + .45 * ss(.02, .09, abs(y));   /* dark with hands where it is held */
  const KIND = {
    axe3() { const o = build(), r = y => y < -.112 ? mix(.0205, .0192, ss(-.145, -.112, y)) : y < -.09 ? mix(.0192, .0172, ss(-.112, -.09, y)) : y < .1 ? .0169 : mix(.0166, .0158, ss(.1, .45, y)), ov = y => { const k = ss(.08, .2, y); return [mix(1, 1.18, k), mix(1, .88, k)]; };
      o.haft([-.150, -.1485, -.143, ...span(-.135, -.085, 6), ...span(-.07, .1, 5), ...span(.14, .47, 8), .486, .5, .562, .578, .580], y => y <= -.1499 ? .014 : y <= -.148 ? .018 : y >= .5799 ? .0125 : y > .5 && y < .579 ? r(y) * .97 : r(y), WOOD, p => [ASH, .82 + .18 * WAX(p[1]) - .45 * ss(.045, 0, abs(p[1] - .5) - .004) * (p[1] < .5 ? 1 : 0), p[1] < -.15 || p[1] > .5799 ? .12 : 0], { oval: ov, n: 18 });
      /* the wedge that spreads the haft in the eye */
      o.loft([[[-.0135, .574, -.0022], [.0135, .574, -.0022], [.0135, .574, .0022], [-.0135, .574, .0022]], [[-.0135, .5835, -.0018], [.0135, .5835, -.0018], [.0135, .5835, .0018], [-.0135, .5835, .0018]]], IRON, [STEEL, 1, .15], { open0: 1 });
      const cy = .532, S = (x, t, b, z, q) => Object.assign({ x, t: cy + t, b: cy - b, z }, q), br = p => { const u = cl((p[1] - (cy - .0935)) / .1371, 0, 1), v = 2 * u - 1; return ss(.1183, .1203, p[0] - .0105 * (1 - v * v)); };
      o.head([S(-.0480, .0245, .0245, .0135, { p: 5 }), S(-.0465, .0290, .0290, .0160, { p: 7 }), S(-.036, .0300, .0300, .0185, { p: 8 }), S(-.026, .0305, .0315, .0225, { p: 9 }), S(-.014, .0305, .0340, .0248, { p: 9 }), S(0, .0305, .0350, .0256, { p: 9 }), S(.013, .0300, .0335, .0238, { p: 9 }), S(.024, .0295, .0300, .0180, { p: 8 }), S(.036, .0295, .0285, .0118, { p: 7 }), S(.055, .0310, .0310, .0088, { p: 6 }), S(.074, .0340, .0400, .0074, { p: 6 }), S(.090, .0375, .0600, .0064, { p: 6, cv: .002 }), S(.104, .0405, .0800, .0056, { p: 6, cv: .005 }), S(.117, .0430, .0920, .0047, { p: 8, cv: .009, e: .5 }), S(.1205, .0436, .0935, .0043, { p: 10, cv: .0105, e: .6 }), S(.1365, .0462, .0972, .0008, { p: 12, cv: .0135, e: .8 }), S(.1385, .0464, .0975, .00012, { p: 12, cv: .014, e: 1 })], 14, IRON, p => [STEEL, .9 + .1 * ss(.02, .05, abs(p[0])), br(p)]);
      return o; },
    axeOf(stuff, tint, fat, char) { const o = build(), off = y => { const k = ss(.06, .3, y); return [.007 * sin(y * 7.5) * k, .004 * sin(y * 11 + 1) * k]; }, r = y => y < -.112 ? mix(.0205, .0192, ss(-.145, -.112, y)) : y < -.09 ? mix(.0192, .0172, ss(-.112, -.09, y)) : y < .3 ? .0169 : .0166 + .0155 * ss(.36, .505, y) - .012 * ss(.565, .605, y), wd = [OAK[0] * 1.05, OAK[1] * 1.05, OAK[2] * 1.08], m = off(.53);
      o.haft([-.150, -.1485, -.143, ...span(-.135, -.085, 6), ...span(-.07, .1, 5), ...span(.14, .36, 5), ...span(.39, .59, 10), .602, .609, .6125], y => y <= -.1499 ? .013 : y <= -.148 ? .0175 : y > .6124 ? .008 : y > .608 ? .015 : r(y), WOOD, p => [wd, .82 + .18 * WAX(p[1]) - .3 * ss(.05, .0, hypot(p[1] - .53, p[2]) - .005), (p[1] < -.15 ? .1 : 0) + .1 * ss(.585, .6125, p[1])], { off, n: 16 });
      const cy = .53, f = fat, S = (x, h, z, q) => Object.assign({ x: x + m[0], t: cy + h, b: cy - h, z: z * f, p: 2.3 }, q), jag = (x, y) => 0;
      o.head([S(-.086, .003, .003), S(-.083, .0085, .0075), S(-.074, .0135, .0115), S(-.058, .0180, .0150), S(-.035, .0225, .0178), S(-.010, .0262, .0192), S(.018, .0296, .0188), S(.044, .0325, .0166), S(.068, .0350, .0128, { p: 2.6 }), S(.088, .0368, .0086, { p: 3, cv: .004 }), S(.103, .0378, .0046, { p: 4, cv: .008 }), S(.112, .0382, .0016, { p: 5, cv: .011 }), S(.1145, .0382, .0003, { p: 6, cv: .012, e: 1 })], 12, stuff, p => [tint, .55 + .45 * ss(.026, .045, abs(p[0] - m[0])), char ? ss(.03, .105, p[0]) * .95 : ss(.045, .095, p[0])]);
      /* wet hide, wound below and above and crossed over the cheeks; it shrinks as it dries and holds the head like a fist */
      const hc = p => [RAW, .9, 0], R = y => r(y) + .0002; o.wind(.462, .488, 3.2, R, .0092, .0021, HIDE, hc, off); o.wind(.5715, .590, 2.3, R, .0085, .0021, HIDE, hc, off);
      for (const sz of [1, -1]) for (const sx of [1, -1]) for (const e of [0, 1]) { const P = [], N = []; for (let i = 0; i <= 12; i++) { const u = i / 12, y = mix(.480, .577, u), v = 2 * u - 1, x = m[0] + sx * (v * (.0245 + e * .006)), z = sz * (sqrt(max(0, pow(R(y), 2) - pow((x - m[0]) * .8, 2))) + .0024 + e * .0011 * (1 - v * v)); P.push([x, y + e * .0045 * sx, m[1] + z]); N.push([(x - m[0]) * 9, 0, sz]); } o.band(P, N, .0088, .0019, HIDE, hc); }
      return o; },
    axe2: () => KIND.axeOf(STONE, BASALT, 1, 0), axe1: () => KIND.axeOf(HEAD, [.30, .20, .115], 1.16, 1),

    pick3() { const o = build(), r = y => y < -.09 ? mix(.0190, .0164, ss(-.12, -.09, y)) : mix(.0164, .0158, ss(-.1, .5, y));
      o.haft([-.124, -.1225, -.117, ...span(-.11, -.08, 4), ...span(-.06, .1, 5), ...span(.14, .45, 7), .47, .48, .535, .542, .5435], y => y <= -.1239 ? .012 : y <= -.122 ? .0165 : y > .5434 ? .012 : r(y), WOOD, p => [ASH, .82 + .18 * WAX(p[1]) - .4 * ss(.04, 0, abs(p[1] - .478)) * (p[1] < .479 ? 1 : 0), 0], { oval: y => { const k = ss(.08, .2, y); return [mix(1, 1.15, k), mix(1, .9, k)]; }, n: 16 });
      const cy = .505, dip = x => -.62 * x * x, st = [], X = [-.196, -.192, -.180, -.150, -.110, -.070, -.042, -.026, -.012, 0, .012, .026, .042, .070, .110, .150, .176, .188, .1935];
      for (const x of X) { const a = abs(x), eye = ss(.036, .016, a), point = x < 0; let h = mix(.0125, .021, eye), z = mix(.0118, .0245, eye); if (a > .11) { const k = ss(.11, point ? .194 : .19, a); h *= point ? 1 - .93 * k : 1 + .35 * k; z *= point ? 1 - .93 * k : 1 - .95 * k; } st.push({ x, t: cy + dip(x) + h, b: cy + dip(x) - h, z, p: point && a > .1 ? 3 : 6, e: .3 }); }
      o.head(st, 8, IRON, p => [STEEL, .9, ss(.135, .175, abs(p[0]))]); return o; },
    pickOf(stuff, tint, char) { const o = build(), off = y => { const k = ss(.06, .3, y); return [.006 * sin(y * 8) * k, .005 * sin(y * 10 + 2) * k]; }, r = y => y < -.09 ? mix(.0190, .0164, ss(-.12, -.09, y)) : .0164 + .0150 * ss(.33, .475, y) - .012 * ss(.535, .575, y), wd = [OAK[0], OAK[1], OAK[2] * 1.05], m = off(.5);
      o.haft([-.124, -.1225, -.117, ...span(-.11, -.08, 4), ...span(-.06, .1, 5), ...span(.14, .33, 4), ...span(.36, .56, 10), .572, .579, .5825], y => y <= -.1239 ? .012 : y <= -.122 ? .0165 : y > .5824 ? .007 : y > .578 ? .0145 : r(y), WOOD, p => [wd, .82 + .18 * WAX(p[1]) - .3 * ss(.05, .0, hypot(p[1] - .5, p[2]) - .005), .1 * ss(.555, .5825, p[1])], { off, n: 16 });
      const cy = .5, S = (x, h, z, q) => Object.assign({ x: x + m[0], t: cy + h - .55 * x * x, b: cy - h - .55 * x * x, z, p: 2.2 }, q);
      o.head([S(-.100, .003, .003), S(-.096, .0095, .0095), S(-.080, .0165, .0155), S(-.050, .0215, .0190), S(-.015, .0240, .0205), S(.025, .0235, .0200), S(.065, .0205, .0175), S(.105, .0165, .0140), S(.140, .0115, .0098), S(.165, .0066, .0056), S(.180, .0026, .0022), S(.1835, .0005, .0004)], 9, stuff, p => [tint, .55 + .45 * ss(.026, .045, abs(p[0] - m[0])), char ? ss(.06, .16, p[0]) : ss(.1, .17, p[0]) * .6]);
      const hc = () => [RAW, .9, 0], R = y => r(y) + .0002; o.wind(.434, .460, 3.2, R, .0090, .0021, HIDE, hc, off); o.wind(.540, .558, 2.3, R, .0085, .0021, HIDE, hc, off);
      for (const sz of [1, -1]) for (const sx of [1, -1]) for (const e of [0, 1]) { const P = [], N = []; for (let i = 0; i <= 12; i++) { const u = i / 12, y = mix(.452, .546, u), v = 2 * u - 1, x = m[0] + sx * v * (.0245 + e * .006), z = sz * (sqrt(max(0, pow(R(y), 2) - pow((x - m[0]) * .8, 2))) + .0024 + e * .0011 * (1 - v * v)); P.push([x, y + e * .0045 * sx, m[1] + z]); N.push([(x - m[0]) * 9, 0, sz]); } o.band(P, N, .0088, .0019, HIDE, hc); }
      return o; },
    pick2: () => KIND.pickOf(STONE, BASALT, 0), pick1: () => KIND.pickOf(HEAD, [.30, .20, .115], 1),

    sword3() { const o = build();
      /* the grip: wood under leather, a cord under the leather that the fingers feel, and a turned riser at each end */
      o.haft([-.103, ...span(-.098, .052, 24), .057], y => .0146 + (abs(y + .023) > .072 ? .0010 : 0) + .00042 * (.5 + .5 * cos(y * 1150)), HIDE, p => [LEATH, .72 + .28 * WAX(p[1] - .02), .1], { oval: () => [1.04, .97], n: 16 });
      /* the wheel pommel */
      { const N = 26, w = (R, z) => { const r = []; for (let j = 0; j < N; j++) { const h = j / N * TW; r.push([cos(h) * R, -.1265 + sin(h) * R, z]); } return r; }; o.loft([w(.0085, -.0152), w(.0115, -.0147), w(.0130, -.0120), w(.0225, -.0092), w(.0252, -.0066), w(.0258, 0), w(.0252, .0066), w(.0225, .0092), w(.0130, .0120), w(.0115, .0147), w(.0085, .0152)], IRON, [STEEL, 1, .42]); o.haft([-.158, -.1555, -.1500], y => y < -.157 ? .0028 : .0045, IRON, [STEEL, .9, .3], { n: 8 }); }
      /* the cross, a little drawn toward the blade, thicker at its ends */
      { const R = []; for (const x of [-.103, -.1015, -.092, -.075, -.050, -.028, -.014, 0, .014, .028, .050, .075, .092, .1015, .103]) { const a = abs(x), e = ss(.055, .097, a), k = a > .1025 ? .55 : 1, h = mix(.0078, .0070, ss(.01, .05, a)) + .0036 * e, z = mix(.0118, .0056, ss(.008, .055, a)) + .0022 * e, y = .066 + .0125 * pow(a / .1, 2), r = []; for (let j = 0; j < 12; j++) { const h2 = j / 12 * TW, c = cos(h2), s = sin(h2), q = v => Math.sign(v) * pow(abs(v), .62); r.push([x, y + q(c) * h * k, q(s) * z * k]); } R.push(r); } o.loft(R, IRON, p => [STEEL, .92, .42]); }
      /* the blade: four faces, a ridge down the middle, two edges, a point meant for a gap between plates */
      { const L = .80, y0 = .070, R = []; for (const u of [0, .015, .1, .2, .3, .4, .5, .6, .7, .8, .87, .92, .955, .98, .993, 1]) { const w = .0262 * (1 - .52 * u) * (u > .86 ? sqrt(max(0, 1 - pow((u - .86) / .14, 2))) : 1) + .0003, t = .0044 * (1 - .45 * u) * min(1, (1.004 - u) * 14), y = y0 + L * u, e = .0062 * min(1, w / .008), te = t * .34; const m = (w - e) * .5, tm = t * .40; R.push([[w, y, 0], [w - e, y, te * .72], [m, y, tm + te * .22], [0, y, t], [-m, y, tm + te * .22], [-(w - e), y, te * .72], [-w, y, 0], [-(w - e), y, -te * .72], [-m, y, -tm - te * .22], [0, y, -t], [m, y, -tm - te * .22], [w - e, y, -te * .72]]); } o.loft(R, IRON, p => { const u = (p[1] - y0) / L, w = .0262 * (1 - .52 * u); return [STEEL, .96, .78 + .2 * ss(.55, .95, abs(p[0]) / w)]; }, { open0: 1, cr: .991 }); }
      return o; },
    /* the islanders' own: a sword of tea, the resin-red heart of the pine, hardened in the fire. With tabonas let into its edges it is the stone one */
    swordOf(flakes) { const o = build(), y0 = .052, L = .80, W = u => mix(.0165, .0310, ss(0, .12, u)) * (1 - .24 * ss(.2, .9, u)) * (u > .88 ? sqrt(max(0, 1 - pow((u - .88) / .12, 2))) : 1) + .0006, Tk = u => .0098 * (1 - .28 * u) * min(1, (1.012 - u) * 11), bow = u => .010 * sin(u * 2.4) * u;
      o.haft([-.1385, -.137, -.131, ...span(-.122, -.1, 3), ...span(-.09, .05, 7), .062], y => y <= -.1384 ? .012 : y < -.1 ? mix(.0205, .0142, ss(-.128, -.1, y)) : .0138, WOOD, p => [TEA, .8, .12], { n: 14, open1: 1 });
      { const R = []; for (const u of [0, .02, .05, .09, .14, .22, .3, .38, .46, .54, .62, .7, .78, .85, .9, .94, .97, .99, 1]) { const w = W(u), t = Tk(u), y = y0 + L * u, r = []; for (let j = 0; j < 14; j++) { const h = j / 14 * TW, c = cos(h), s = sin(h); r.push([c * w + bow(u), y, Math.sign(s) * pow(abs(s), 1.25) * t]); } R.push(r); } o.loft(R, WOOD, p => { const u = (p[1] - y0) / L, w = W(u); return [TEA, .95, flakes ? .28 * ss(.75, 1, u) : max(.85 * ss(.45, .98, abs(p[0] - bow(u)) / w), .95 * ss(.86, .97, u))]; }); }
      o.wind(-.098, .040, 13, () => .0139, .0112, .0011, HIDE, p => [[.36, .265, .165], .7 + .3 * WAX(p[1] + .02), .06]);
      if (flakes) { let k = 0; for (const sx of [1, -1]) for (let u = .17; u < .93; u += .047 + .008 * hash81(k, 3, 1)) { k++; const w = W(u), h = hash81(k, 7, 2), h2 = hash81(k, 9, 5), y = y0 + L * u, a = .0195 + .006 * h, x0 = bow(u) + sx * (w - .0055), out = .0120 + .0045 * h2, n = [[x0, y - a * .9, 0], [x0 + sx * out * .62, y - a * .62, 0], [x0 + sx * out, y + (h - .5) * a * .7, 0], [x0 + sx * out * .72, y + a * .60, 0], [x0, y + a * .92, 0]], top = [x0 + sx * out * .22, y + (h2 - .5) * .010, .0032 + .0010 * h], bot = [x0 + sx * out * .30, y - (h - .5) * .010, -.0028], c = [OBS, 1, .9];
          for (let j = 0; j < 5; j++) { const a2 = n[j], b2 = n[(j + 1) % 5]; for (const [m, s] of [[top, 1], [bot, -1]]) { const f = crs(sub(b2, a2), sub(m, a2)); if (f[2] * s < 0) o.tri(a2, m, b2, GLASS, c); else o.tri(a2, b2, m, GLASS, c); } }
          /* the pitch it is set in */
          o.head([{ x: min(x0 - sx * .004, x0 + sx * .003), t: y + a * .95, b: y - a * .95, z: .0052, p: 2.4 }, { x: (x0 - sx * .004 + x0 + sx * .003) / 2, t: y + a * .98, b: y - a * .98, z: .0056, p: 2.4 }, { x: max(x0 - sx * .004, x0 + sx * .003), t: y + a * .9, b: y - a * .9, z: .0044, p: 2.4 }], 5, HIDE, [[.055, .036, .024], .9, .3]); } }
      return o; },
    sword2: () => KIND.swordOf(1), sword1: () => KIND.swordOf(0),

    dagger2() { const o = build();   /* a full tang between two scales of holm oak, three rivets, one edge */
      const G = y => .0128 + .0006 * cos((y + .03) * 60);
      o.haft([-.0975, -.0965, -.0925, ...span(-.088, .020, 14), .0265], y => y <= -.0974 ? .0085 : y <= -.096 ? .0118 : y < -.09 ? .0136 : G(y), WOOD, p => [[.255, .150, .085], .74 + .26 * WAX(p[1] + .03), .06], { oval: () => [1.06, .92], n: 16 });
      for (const y of [-.074, -.032, .010]) for (const s of [1, -1]) { const N = 9, w = (R, z) => { const r = []; for (let j = 0; j < N; j++) { const h = j / N * TW; r.push([cos(h) * R, y + sin(h) * R, z * s]); } return r; }; o.loft([w(.0032, .0105), w(.0032, .0121), w(.0022, .0127)], IRON, [STEEL, 1, .5], { open0: 1 }); }
      o.haft([.0245, .0255, .0365, .0375], y => y < .025 || y > .037 ? .0132 : .0141, IRON, [STEEL, .92, .4], { oval: () => [1.15, .92], n: 16 });
      { const R = [], L = .232, y0 = .036; for (const u of [0, .03, .12, .25, .4, .55, .68, .78, .86, .92, .96, .985, 1]) { const y = y0 + L * u, back = -.0128 + .0128 * pow(max(0, (u - .62) / .38), 1.8), edge = .0150 * (1 - .06 * u) * (u > .55 ? 1 - pow((u - .55) / .45, 2.3) : 1) + (u > .99 ? .0004 : 0), t = .0021 * (1 - .5 * u); const bx = mix(back, edge, .72); R.push([[back, y, t * .9], [mix(back, bx, .5), y, t * .82], [bx, y, t * .55], [edge, y, .00005], [bx, y, -t * .55], [mix(back, bx, .5), y, -t * .82], [back, y, -t * .9]]); }
        o.loft(R, IRON, p => { const u = (p[1] - y0) / L; return [STEEL, .96, .62 + .34 * ss(.003, .0085, p[0] + .010 * ss(.5, 1, u))]; }, { open0: 1, cr: .985 }); }
      return o; },
    /* hers: a splinter of long bone, ground to an edge, its marrow groove still down one side, the grip wound with fibre */
    bone() { const o = build(), y0 = -.088, L = .338, R = []; for (const u of [0, .012, .05, .12, .22, .32, .38, .46, .56, .66, .76, .85, .92, .965, .99, 1]) { const y = y0 + L * u, k = ss(.30, .42, u), w = mix(.0118, .0165, k) * (u > .52 ? 1 - pow((u - .52) / .48, 1.7) : 1) + .0004, t = mix(.0092, .0046, k) * (1 - .6 * ss(.5, 1, u)), gz = .0034 * ss(.02, .1, u) * ss(.9, .5, u), bx = .004 * sin(u * 3) - .003 * u, r = []; for (let j = 0; j < 14; j++) { const h = j / 14 * TW, c = cos(h), s = sin(h), e = c > 0 ? mix(1, .55, k * c) : 1; r.push([bx + c * w, y, s * t * e - (s > .5 ? gz * (s - .5) * 2 : 0)]); } R.push(r); }
      o.loft(R, BONE, p => { const u = (p[1] - y0) / L; return [HORN, .88 + .12 * ss(.3, .5, u), .35 * ss(.4, .7, u)]; }); o.wind(-.074, .018, 13, () => .0122, .0074, .0013, CORD, p => [FIBRE, .72 + .28 * WAX(p[1] + .03), 0]); return o; },

    mace3() { const o = build(), r = y => y < -.09 ? mix(.0185, .0164, ss(-.125, -.09, y)) : mix(.0164, .0156, ss(-.1, .46, y));
      o.haft([-.130, -.1285, -.123, ...span(-.115, -.08, 4), ...span(-.06, .1, 5), ...span(.14, .40, 5), .420], y => y <= -.1299 ? .012 : y <= -.128 ? .0165 : r(y), WOOD, p => [OAK, .82 + .18 * WAX(p[1]) - .35 * ss(.05, 0, .42 - p[1]), 0], { n: 16, open1: 1 });
      o.haft([.402, .4035, .412, .418, .423, .435, .545, .556, .562, .574, .586, .5915, .5935], y => y < .403 ? .0172 : y < .413 ? .0196 : y < .42 ? .0205 : y < .55 ? .0178 : y < .557 ? .0198 : y < .563 ? .0202 : y < .575 ? .0135 : y < .587 ? .0120 : y < .592 ? .0070 : .002, IRON, [STEEL, .88, .22], { n: 18 });
      for (let k = 0; k < 7; k++) { const h = k / 7 * TW, c = cos(h), s = sin(h), Q = [[.424, .016], [.436, .026], [.458, .0405], [.480, .0535], [.4865, .0560], [.493, .0535], [.515, .0400], [.537, .0265], [.548, .016]], R = []; for (const [y, x] of Q) { const z = (x, t) => [c * x - s * t, y, s * x + c * t], a = .0030, b = .0010; R.push([z(.014, a), z(mix(.014, x, .75), a * .8), z(x - .001, b), z(x, 0), z(x - .001, -b), z(mix(.014, x, .75), -a * .8), z(.014, -a)]); } o.loft(R, IRON, p => { const d = hypot(p[0], p[2]); return [STEEL, .55 + .45 * ss(.018, .036, d), .2 + .6 * ss(.040, .056, d)]; }); }
      return o; },
    mace2() { const o = build(), off = y => { const k = ss(.06, .3, y); return [.006 * sin(y * 9) * k, .004 * sin(y * 7 + 2) * k]; }, r = y => y < -.09 ? mix(.0185, .0164, ss(-.125, -.09, y)) : .0162 + .004 * ss(.3, .44, y), m = off(.51);
      o.haft([-.130, -.1285, -.123, ...span(-.115, -.08, 4), ...span(-.06, .1, 5), ...span(.14, .44, 7), .47, .565, .578, .5815], y => y <= -.1299 ? .012 : y <= -.128 ? .0165 : y > .5814 ? .009 : y > .577 ? .0150 : r(y), WOOD, p => [OAK, .82 + .18 * WAX(p[1]) - .35 * ss(.05, 0, abs(p[1] - .455)), 0], { off, n: 16 });
      { const R = [], N = 20; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI, y = .51 - cos(a) * .0520, s = sin(a), r2 = []; for (let j = 0; j < N; j++) { const h = j / N * TW, k = 1 + .07 * (vn82(cos(h) * 1.6 + 3, y * 30, sin(h) * 1.6 + 5) - .5) * 2, w = .0585 * pow(max(s, .02), .82) * k; r2.push([m[0] + cos(h) * w * 1.04, y, m[1] + sin(h) * w * .96]); } R.push(r2); } o.loft(R, STONE, p => { const g = ss(.011, .004, abs(p[1] - .51)); return [BASALT, .82 - .3 * g, .12]; }); }
      const hc = () => [RAW, .9, 0]; o.wind(.425, .458, 4, y => r(y) + .0003, .0094, .0022, HIDE, hc, off);
      for (let k = 0; k < 4; k++) { const h = k / 4 * TW + .4, P = [], N = []; for (let i = 0; i <= 18; i++) { const u = i / 18, a = mix(.36, 2.86, u), y = .51 - cos(a) * .0545, w = .0605 * pow(sin(a), .82), hh = h + .25 * (u - .5); P.push([m[0] + cos(hh) * w * 1.04, y, m[1] + sin(hh) * w * .96]); N.push([cos(hh) * sin(a), -cos(a), sin(hh) * sin(a)]); } o.band(P, N, .0098, .0020, HIDE, hc); }
      return o; },

    /* a magado: a length of heavy root, its head left as it grew and hardened in the fire */
    club() { const o = build(), off = y => { const k = ss(.05, .3, y); return [.009 * sin(y * 8) * k, .006 * sin(y * 9 + 2) * k]; }, r = y => y < -.06 ? mix(.0200, .0172, ss(-.09, -.06, y)) : mix(.0172, .0214, ss(-.05, .28, y)) + .0215 * ss(.27, .45, y) - .022 * ss(.515, .558, y), wd = [.36, .235, .125];
      { const ys = [-.0965, -.095, -.089, ...span(-.082, -.06, 3), ...span(-.045, .1, 5), ...span(.14, .53, 16), .543, .553, .559, .561], N = 20, K = [[.42, .1, .013, .022], [.36, 2.4, .010, .018], [.49, 3.9, .014, .024], [.31, 5.2, .007, .014], [.50, 1.4, .010, .020]]; o.loft(ys.map(y => { const m = off(y), w = [], R = y <= -.0964 ? .012 : y <= -.094 ? .0175 : y > .5609 ? .006 : y > .5585 ? .012 : r(y); for (let j = 0; j < N; j++) { const h = j / N * TW; let q = R; if (y > .2) { for (const [ky, kh, kr, kw] of K) { let dh = h - kh; dh -= TW * Math.round(dh / TW); q += kr * Math.exp(-(pow((y - ky) / kw, 2) + pow(dh * R / kw, 2))); } q *= 1 + .05 * (vn82(cos(h) * 1.4 + 2, y * 14, sin(h) * 1.4 + 7) - .5) * 2; } w.push([m[0] + cos(h) * q, y, m[1] + sin(h) * q]); } return w; }), WOOD, p => [wd, .84 + .16 * WAX(p[1]), .62 * ss(.33, .54, p[1])]); }
      o.wind(-.047, .007, 6.2, () => .0177, .0088, .0017, HIDE, p => [[.42, .32, .2], .8, 0]); return o; },
    staff() { const o = build(), off = y => { const k = ss(.07, .35, abs(y)); return [.010 * sin(y * 3.1) * k, .006 * sin(y * 4.3 + 1) * k]; };
      o.haft([-.5015, -.499, -.49, ...span(-.47, -.1, 8), ...span(-.07, .1, 4), ...span(.16, .97, 15), .99, .9995, 1.002], y => y <= -.5014 ? .010 : y <= -.498 ? .0135 : y >= 1.0019 ? .009 : y > .999 ? .0125 : .0144 + .0010 * sin(y * 17) * ss(.1, .2, abs(y)) - .0006 * y, WOOD, p => [[.43, .30, .165], .82 + .18 * WAX(p[1]), .75 * max(ss(.9, .99, p[1]), ss(-.44, -.495, p[1]))], { off, n: 14 });
      for (const [a, b] of [[-.077, -.026], [.592, .646]]) o.wind(a, b, 7, y => .0148, .0078, .0016, CORD, p => [FIBRE, .85, 0], off); return o; },
    /* her pole: pine, straight, the butt shod with a point of bone. Its length is POLE16's */
    pole() { const L2 = typeof POLE16 !== 'undefined' && POLE16.LEN ? POLE16.LEN / 4 : .65, o = build(), hi = .3 + L2, lo = -.5, off = y => { const k = ss(.07, .35, abs(y)); return [.007 * sin(y * 2.7) * k, .005 * sin(y * 3.7 + 1) * k]; };
      o.haft([lo - .042, lo - .036, ...span(lo - .02, -.1, 8), ...span(-.07, .1, 4), ...span(.16, hi - .02, 16), hi - .004, hi], y => y < lo - .04 ? .0125 : y >= hi - .0001 ? .010 : y > hi - .005 ? .0138 : .0165 - .0014 * ss(-.4, hi, y) + .0022 * ss(-.3, -.5, y), WOOD, p => [PINE, .82 + .18 * WAX(p[1]), .10], { off, n: 14 });
      const m = off(lo); { const R = []; for (const [y, w] of [[lo - .034, .0120], [lo - .05, .0118], [lo - .09, .0092], [lo - .125, .0052], [lo - .143, .0020], [lo - .148, .0003]]) { const r = []; for (let j = 0; j < 12; j++) { const h = j / 12 * TW; r.push([m[0] + cos(h) * w, y, m[1] + sin(h) * w * .82 - (sin(h) > .5 ? w * .22 : 0)]); } R.push(r); } o.loft(R, BONE, p => [HORN, .92, .3], { open0: 1 }); }
      for (const [a, b, q] of [[-.046, .004, .0166], [.715, .765, .0156], [lo - .044, lo - .004, .0182]]) o.wind(a, b, 6.5, () => q, .0078, .0017, CORD, p => [FIBRE, .85, 0], off); return o; }
  };

  /* ============================ the shader ============================ */
  let PR = null; const CAPS = new Float32Array(28 * 4);
  function prog() { if (PR) return PR; const der = !!gl.getExtension('OES_standard_derivatives');
    PR = mkProg(`attribute vec3 aPos,aNor,aCol,aX;uniform mat4 uVP,uM,uG;uniform vec3 uCam;varying vec3 vP,vN,vC,vO,vX;varying float vD;
void main(){vec4 v=uG*vec4(aPos,1.);vP=v.xyz;vN=(uG*vec4(aNor,0.)).xyz;vO=aPos;vC=aCol;vX=aX;vec4 w=uM*v;vD=length(w.xyz-uCam);gl_Position=uVP*w;}`,
`${der ? '#extension GL_OES_standard_derivatives : enable\n' : ''}#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uSunV,uSunC,uSky,uGnd,uBLc,uUpV,uBlV,uEye;uniform vec4 uCaps[28];uniform float uNC;varying vec3 vP,vN,vC,vO,vX;varying float vD;${FOGF}
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float shad(vec3 p,vec3 L){float s=1.;for(int i=0;i<14;i++){if(float(i)>=uNC)break;vec4 A=uCaps[i*2],B=uCaps[i*2+1];if(abs(B.w-6.)<.5)continue;vec3 d=B.xyz-A.xyz,r=p-A.xyz;float e=max(dot(d,d),1e-8),b=dot(L,d),c=dot(L,r),f=dot(d,r),q=e-b*b,t=q>1e-9?max((b*f-c*e)/q,0.):0.,u=clamp((b*t+f)/e,0.,1.);vec3 k=A.xyz+d*u;t=max(dot(k-p,L),0.);s=min(s,smoothstep(A.w*.78,A.w*1.12,length(p+L*t-k)));}return s;}
float occ(vec3 p,vec3 N){float o=1.;for(int i=0;i<14;i++){if(float(i)>=uNC)break;vec4 A=uCaps[i*2],B=uCaps[i*2+1];if(abs(B.w-6.)<.5)continue;vec3 d=B.xyz-A.xyz,r=p-A.xyz;float u=clamp(dot(d,r)/max(dot(d,d),1e-8),0.,1.);vec3 v=A.xyz+d*u-p;float l=max(length(v),A.w*1.02),x=A.w/l;o*=1.-.75*max(dot(N,v)/l,0.)*x*x;}return o;}
vec3 env(vec3 r,float b){float y=dot(r,uUpV),t=n3(r*vec3(3.1)+4.),w=mix(.30,.17,b),tr=(1.-smoothstep(.02,.02+w,y-.34*t))*smoothstep(-.12-w,-.02,y);vec3 c=mix(uGnd*1.15,uSky*1.55,smoothstep(-.10-w,.06+w,y));c=mix(c,uGnd*vec3(.42,.50,.36),tr*.72);return c*(1.-.22*smoothstep(.55,1.,y));}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP),al=vC,o=vO;float m=vX.y,ao=vX.x,br=vX.z,h=0.,sp=16.,si=.05,met=0.,px=length(vP-uEye)*.0011;vec3 F0=vec3(.04);
 if(m<1.5){vec3 q=m<.5?o.xzy:vec3(o.y,o.z,o.x);float w=.0022*(n3(vec3(q.xy*50.,q.z*7.))-.5)+.004*(n3(vec3(q.xy*12.,q.z*3.))-.5),d=(length(q.xy+vec2(.024,-.041))+w)/.0031,f=1.-smoothstep(.10,.38,px/.0031),rg=smoothstep(.0,.72,fract(d))*(1.-smoothstep(.86,1.,fract(d)));
  float fb=n3(vec3(q.xy*1500.,q.z*46.)),f2=1.-smoothstep(.25,.9,px*1500.),po=smoothstep(.70,.92,n3(vec3(q.xy*2300.,q.z*85.)))*f2,to=n3(vec3(q.xy*38.,q.z*8.))*.6+n3(vec3(q.xy*110.,q.z*20.))*.4;
  al*=.80+.36*to;al*=mix(1.,.76+.30*rg,f);al*=1.-.42*po-.10*(fb-.5)*f2;al=mix(al,al*vec3(1.05,.95,.82),n3(q*9.));
  float hd=m<.5?1.-smoothstep(.03,.10,abs(o.y)):0.;al*=1.-.20*hd;h=(-.00010*po+.00004*fb)*f2+.00005*rg*f;
  float ch=br*(.72+.56*n3(vec3(q.xy*90.,q.z*22.)));ch=smoothstep(.16,.86,ch);al=mix(al,vec3(.030,.026,.023)*(.7+.7*fb),ch);h+=ch*.00022*(abs(n3(vec3(q.xy*260.,q.z*70.))-.5)*-2.)*(1.-smoothstep(.2,.8,px*260.));sp=mix(14.,46.,hd);si=mix(.055,.20,hd)*(1.-.4*ch)+.09*ch;}
 else if(m<2.5){met=1.;float f1=n3(o*95.),f3=n3(o*300.),g=clamp(br+(n3(o*160.)-.5)*.22*(1.-br)*step(.02,br),0.,1.),f2=1.-smoothstep(.25,.9,px*1700.);
  float sc=n3(vec3(o.x*2600.,o.y*70.,o.z*2600.))*.6+n3(vec3(o.x*90.,o.y*1900.,o.z*900.))*.4;
  float ru=smoothstep(.62,.84,n3(o*70.)*.62+n3(o*330.)*.38+.16*(1.-ao))*(1.-smoothstep(.15,.62,g));
  h=(1.-g)*(1.-g)*(.00070*(f1-.5)+.00030*(f3-.5)-.00022*smoothstep(.66,.9,n3(o*620.))*(1.-smoothstep(.25,.9,px*620.)))+g*(f2*.000016*(sc-.5)+.00006*(n3(o*130.)-.5));
  F0=mix(vec3(.150,.146,.144)*(.7+.6*f1),vec3(.60,.586,.560)*(.84+.24*sc*f2),g);F0=mix(F0,vec3(.045,.036,.030),ru);al=mix(vec3(.088,.084,.082)*(.55+.55*f1+.45*f3),vec3(.105,.103,.100)*(.85+.3*sc*f2),g);al=mix(al,vec3(.150,.078,.040)*(.5+1.*f3),ru);sp=mix(20.,150.,g)*(1.-.8*ru);si=mix(.30,1.55,g)*(1.-.85*ru);}
 else if(m<3.5){float f2=1.-smoothstep(.25,.9,px*700.),pk=n3(o*420.),p2=n3(o*150.),ve=smoothstep(.74,.86,n3(o*260.+7.)),cr=smoothstep(.80,.90,n3(o*620.+3.));al*=.70+.55*p2;al=mix(al,al*vec3(1.12,1.0,.86),n3(o*24.));al=mix(al,vec3(.40,.39,.36),cr*.42*f2);al=mix(al,vec3(.21,.22,.12),smoothstep(.86,.95,n3(o*380.+11.))*.5*f2);al*=1.-.55*ve*(1.-.6*br);h=(1.-br)*(.00042*(pk-.5)*f2+.0006*(p2-.5))-.0005*ve*(1.-.5*br);al*=1.-.18*br;sp=mix(10.,64.,br);si=mix(.03,.30,br);}
 else if(m<4.5){float a=n3(o*240.),b=n3(o*70.),c=n3(o*900.);al*=.72+.36*b+.22*(a-.5);h=.00016*(a-.5)+.00005*(c-.5)*(1.-smoothstep(.25,.9,px*900.));sp=22.;si=.11+.3*br;}
 else if(m<5.5){float t=fract((o.y*1.+atan(o.z,o.x)*.0011)*520.+.6*n3(o*300.)),f2=1.-smoothstep(.12,.45,px*520.);al*=.70+.42*n3(o*vec3(300.,120.,300.));al*=mix(1.,.62+.55*smoothstep(0.,.4,t)*smoothstep(1.,.6,t),f2);h=.00022*sin(t*6.2832)*f2;si=.03;}
 else if(m<6.5){float a=n3(vec3(o.x*420.,o.y*26.,o.z*420.)),b=n3(o*42.),k=smoothstep(.72,.92,n3(vec3(o.x*1300.,o.y*60.,o.z*1300.)))*(1.-smoothstep(.25,.9,px*1300.));al*=.80+.26*b+.10*(a-.5);al=mix(al,al*vec3(1.02,.88,.66),smoothstep(.45,.8,n3(o*26.+4.)));al*=1.-.42*k;h=.00012*(a-.5)-.0001*k;sp=34.;si=.16+.2*br;}
 else{h=.00016*sin(length(o.xy-floor(o.xy*22.)/22.)*1500.);sp=170.;si=5.;F0=vec3(.13,.14,.14);met=.5;}
 ${der ? 'vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);if(abs(dt)>1e-14)N=normalize(abs(dt)*N-sign(dt)*(dFdx(h)*r1+dFdy(h)*r2));' : ''}
 float ndl=dot(N,uSunV),dif=clamp((ndl+.04)/1.04,0.,1.),oc=ao*occ(vP,normalize(vN)),sh=dif>0.?shad(vP+N*.0012,uSunV):0.,hemi=dot(N,uUpV)*.5+.5;
 vec3 amb=mix(uGnd,uSky,hemi*hemi*(3.-2.*hemi))*oc*oc,Hh=normalize(uSunV+V);float fr=pow(1.-max(dot(N,V),0.),5.),bdf=clamp((dot(N,uBlV)+.5)/1.5,0.,1.);
 vec3 dl=amb+uSunC*dif*sh+uBLc*oc*(.3+.7*bdf),col;float ph=pow(max(dot(N,Hh),0.),sp)*si*sh*step(0.,ndl);
 if(met>.2){vec3 R=reflect(-V,N),F=F0+(1.-F0)*fr*.6;col=al*dl+env(R,br)*F*oc*1.5+uSunC*ph*(F*1.6+.02)+uBLc*F*oc*pow(max(dot(R,uBlV)*.5+.5,0.),4.);}
 else col=al*dl+uSunC*ph*(.5+fr)+uSky*oc*(.03+.10*fr)*(si*2.2)*(.4+.6*hemi);
 gl_FragColor=vec4(post(col,vD),1.);}`);
    return PR; }

  /* ============================ drawing ============================ */
  const BUF = {}, Gm = new Float32Array(16), Mm = new Float32Array(16), ZERO = [0, 0, 0];
  const keyOf = w => { if (!w || !w.tool) return null; const t = w.tool.type, n = w.tool.tier | 0; if (w.id === 'ivuus16') return 'bone'; if (t === 'dagger') return 'dagger2'; if (t === 'club' || t === 'staff' || t === 'pole') return t; const k = t + cl(n, t === 'mace' ? 2 : 1, 3); return KIND[k] ? k : null; };
  M.keyOf = keyOf; M.KIND = KIND;
  /* what stands in her eight places is made beforehand, a few triangles in each picture; what is wanted before it is ready is finished at once */
  const LOT = { k: '', o: null }; let look = 0; M.most = 0;
  function put(k, v, ms) { const b = BUF[k] = { b: gl.createBuffer(), n: v.length / 12 }; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); M.tris[k] = b.n / 3; M.ms[k] = +ms.toFixed(1); return b; }
  function mesh(k) { const b = BUF[k]; if (b !== undefined) return b; const t0 = performance.now(); try { const o = LOT.k === k ? LOT.o : KIND[k](); if (LOT.k === k) { LOT.k = ''; LOT.o = null; } return put(k, o.done(), performance.now() - t0); } catch (e) { bad(k, e); return BUF[k] = null; } }
  M.ahead = () => { if (M.err || !M.on) return; if (!LOT.k) { const it = hotbar[look = (look + 1) % hotbar.length], k = it && ITEMS[it] ? keyOf(ITEMS[it]) : null; if (!k || BUF[k] !== undefined || HH.slow16 && HH.slow16.busy && HH.slow16.busy()) return; }
    const t0 = performance.now(); try { if (!LOT.k) { const k = keyOf(ITEMS[hotbar[look]]); LOT.o = KIND[k](); LOT.k = k; } else if (LOT.o.step(t0 + (S.phone1202 === true ? 1.2 : 2))) { const k = LOT.k, o = LOT.o; LOT.k = ''; LOT.o = null; put(k, o.out, 0); } } catch (e) { bad('ahead', e); LOT.k = ''; LOT.o = null; } const t = performance.now() - t0; if (t > M.most) M.most = t; };
  HH.on('render:before', () => { M.ahead(); }, { id: 'tools16:ahead', owner: 'claude1' });
  M.mesh = mesh;
  function ready(vb, Lt, fog, near, far, caps, nc, G) {
    const p = prog(), u = p.u; gl.useProgram(p.p); const R = vb.r, U = vb.u, F = vb.f, o = vb.origin; Mm[0] = R[0]; Mm[1] = R[1]; Mm[2] = R[2]; Mm[4] = U[0]; Mm[5] = U[1]; Mm[6] = U[2]; Mm[8] = F[0]; Mm[9] = F[1]; Mm[10] = F[2]; Mm[12] = o ? o[0] : camEx; Mm[13] = o ? o[1] : camEy; Mm[14] = o ? o[2] : camEz; Mm[15] = 1; Mm[3] = Mm[7] = Mm[11] = 0;
    const dx = camEx - Mm[12], dy = camEy - Mm[13], dz = camEz - Mm[14];
    if (G) { const A = G.R; Gm[0] = A[0][0]; Gm[1] = A[0][1]; Gm[2] = A[0][2]; Gm[4] = A[1][0]; Gm[5] = A[1][1]; Gm[6] = A[1][2]; Gm[8] = A[2][0]; Gm[9] = A[2][1]; Gm[10] = A[2][2]; Gm[12] = G.p[0]; Gm[13] = G.p[1]; Gm[14] = G.p[2]; } else { Gm.fill(0); Gm[0] = Gm[5] = Gm[10] = 1; } Gm[3] = Gm[7] = Gm[11] = 0; Gm[15] = 1;
    gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniformMatrix4fv(u.uM, false, Mm); gl.uniformMatrix4fv(u.uG, false, Gm); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3f(u.uEye, dx * R[0] + dy * R[1] + dz * R[2], dx * U[0] + dy * U[1] + dz * U[2], dx * F[0] + dy * F[1] + dz * F[2]);
    gl.uniform3fv(u.uSunV, Lt.sunV); gl.uniform3fv(u.uSunC, Lt.sunC); gl.uniform3fv(u.uSky, Lt.sky); gl.uniform3fv(u.uGnd, Lt.gnd); gl.uniform3fv(u.uBLc, Lt.bl); gl.uniform3fv(u.uBlV, Lt.blV || Lt.up); gl.uniform3fv(u.uUpV, Lt.up);
    if (nc) gl.uniform4fv(u['uCaps[0]'], caps); gl.uniform1f(u.uNC, nc); setFogU(p, near, far, fog || [.7, .8, .9]); if (u.uShd) gl.uniform1f(u.uShd, 0); return p; }
  function points(p, n) { enableAttrs(p.a.aPos, p.a.aNor, p.a.aCol, p.a.aX); gl.vertexAttribPointer(p.a.aPos, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(p.a.aNor, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(p.a.aCol, 3, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(p.a.aX, 3, gl.FLOAT, false, 48, 36); const cull = gl.isEnabled(gl.CULL_FACE); if (cull) gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, n); if (cull) gl.enable(gl.CULL_FACE); M.drawn++; }
  /* the hand has closed: draw what it holds. True when it is drawn, and then the boxes are left out (055t) */
  M.view = (G, w, vb, Lt) => { if (M.err || !M.on) return false; const k = keyOf(w); if (!k) return false; const b = mesh(k); if (!b) return false; try { const A = H.args || [], p = ready(vb, Lt, A[5], 200, 400, H.CAPU, H.nc | 0, G); gl.bindBuffer(gl.ARRAY_BUFFER, b.b); points(p, b.n); M.last = k; return true; } catch (e) { bad('view', e); return false; } finally { restoreProgE(); } };
  M.has = w => M.on && !M.err && !!keyOf(w);

  /* ============================ the bow: laid anew in each picture ============================ */
  const BV = new Float32Array(12 * 3600), BW = { n: 0, buf: null }, LR = 13, LS = 8, RX = new Float32Array((LR + 1) * LS * 6);
  const bput = (x, y, z, nx, ny, nz, c, m, ao, br) => { let k = BW.n * 12; if (k + 12 > BV.length) return; BV[k] = x; BV[k + 1] = y; BV[k + 2] = z; BV[k + 3] = nx; BV[k + 4] = ny; BV[k + 5] = nz; BV[k + 6] = c[0]; BV[k + 7] = c[1]; BV[k + 8] = c[2]; BV[k + 9] = ao; BV[k + 10] = m; BV[k + 11] = br; BW.n++; };
  const YEW = [.40, .235, .115], SINEW = [.55, .49, .37], REED = [.50, .39, .22], FEA = [.36, .33, .29];
  /* a tube of n rings from a through b to c, w0 to w1 thick, flat by fl */
  function sweep(a, b, c, w0, w1, fl, rings, col, m, br) { for (let i = 0; i <= rings; i++) { const t = i / rings, q0 = 2 * t * t - 3 * t + 1, q1 = 4 * t - 4 * t * t, q2 = 2 * t * t - t, d0 = 4 * t - 3, d1 = 4 - 8 * t, d2 = 4 * t - 1, px = a[0] * q0 + b[0] * q1 + c[0] * q2, py = a[1] * q0 + b[1] * q1 + c[1] * q2, pz = a[2] * q0 + b[2] * q1 + c[2] * q2; let tx = a[0] * d0 + b[0] * d1 + c[0] * d2, ty = a[1] * d0 + b[1] * d1 + c[1] * d2, tz = a[2] * d0 + b[2] * d1 + c[2] * d2; const l = 1 / (hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l;
      let sx, sy, sz; if (abs(tx) < .8) { sx = 1 - tx * tx; sy = -tx * ty; sz = -tx * tz; } else { sx = -ty * tx; sy = 1 - ty * ty; sz = -ty * tz; } const l2 = 1 / hypot(sx, sy, sz); sx *= l2; sy *= l2; sz *= l2; const ux = ty * sz - tz * sy, uy = tz * sx - tx * sz, uz = tx * sy - ty * sx, w = mix(w0, w1, t);
      for (let j = 0; j < LS; j++) { const k = (i * LS + j) * 6, h = j / LS * TW, cc = cos(h), s = sin(h); RX[k] = px + (sx * cc + ux * s * fl) * w; RX[k + 1] = py + (sy * cc + uy * s * fl) * w; RX[k + 2] = pz + (sz * cc + uz * s * fl) * w; RX[k + 3] = sx * cc + ux * s; RX[k + 4] = sy * cc + uy * s; RX[k + 5] = sz * cc + uz * s; } }
    const v = k => bput(RX[k], RX[k + 1], RX[k + 2], RX[k + 3], RX[k + 4], RX[k + 5], col, m, .95, br); for (let i = 0; i < rings; i++) for (let j = 0; j < LS; j++) { const A = (i * LS + j) * 6, B = (i * LS + (j + 1) % LS) * 6, C = A + LS * 6, D = B + LS * 6; v(A); v(C); v(D); v(A); v(D); v(B); } }
  const mid = (a, b, o) => { o[0] = (a[0] + b[0]) / 2; o[1] = (a[1] + b[1]) / 2; o[2] = (a[2] + b[2]) / 2; return o; }, Q1 = [0, 0, 0], Q2 = [0, 0, 0], Q3 = [0, 0, 0], Q4 = [0, 0, 0], line = (a, b, w, col, m, br) => sweep(a, mid(a, b, Q1), b, w, w, 1, 1, col, m, br), along = (a, b, t, o) => { for (let k = 0; k < 3; k++) o[k] = a[k] + (b[k] - a[k]) * t; return o; };
  /* g the grip, the limbs through mt to top and mb to bot, h where the string is held; an arrow lies on it when it is being drawn */
  M.bow = (g, mt, top, mb, bot, h, arrow, vb, Lt, fog, near, far) => { if (M.err || !M.on || !H.light1 || H.failed) return false; try { BW.n = 0; sweep(g, mt, top, .0158, .0068, .72, LR, YEW, WOOD, 0); sweep(g, mb, bot, .0158, .0068, .72, LR, YEW, WOOD, 0);
      for (const [e, i] of [[top, mt], [bot, mb]]) { along(i, e, 1.0, Q2); along(i, e, 1.09, Q3); sweep(Q2, mid(Q2, Q3, Q4), Q3, .0074, .0026, .9, 3, HORN, BONE, .4); }
      line(top, h, .0014, SINEW, CORD, 0); line(h, bot, .0014, SINEW, CORD, 0);
      if (arrow) { const dx = g[0] + .004 - h[0], dy = g[1] + .004 - h[1], dz = g[2] + .23 - h[2]; for (let k = 0; k < 3; k++) Q2[k] = h[k] + (k ? k === 1 ? dy : dz : dx) * .93; line(h, Q2, .0040, REED, WOOD, 0); Q3[0] = h[0] + dx; Q3[1] = h[1] + dy; Q3[2] = h[2] + dz; mid(Q2, Q3, Q4); sweep(Q2, Q4, Q3, .0072, .0004, .45, 4, STEEL, IRON, .7);
        const l = 1 / hypot(dx, dy, dz), tx = dx * l, ty = dy * l, tz = dz * l; for (let f = 0; f < 3; f++) { const a = f / 3 * TW + .5; let sx = cos(a), sy = sin(a), sz = -(sx * tx + sy * ty) / (tz || 1); const q = 1 / hypot(sx, sy, sz); sx *= q; sy *= q; sz *= q; const nx = ty * sz - tz * sy, ny = tz * sx - tx * sz, nz = tx * sy - ty * sx, P = (s, r) => bput(h[0] + tx * s + sx * r, h[1] + ty * s + sy * r, h[2] + tz * s + sz * r, nx, ny, nz, FEA, HIDE, .95, 0); P(.018, .003); P(.026, .0125); P(.080, .0095); P(.018, .003); P(.080, .0095); P(.100, .003); } }
      const p = ready(vb, Lt || H.light1(vb), fog, near, far, H.CAPU, 0, null); if (!BW.buf) { BW.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, BW.buf); gl.bufferData(gl.ARRAY_BUFFER, BV.byteLength, gl.DYNAMIC_DRAW); } gl.bindBuffer(gl.ARRAY_BUFFER, BW.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BV.subarray(0, BW.n * 12)); points(p, BW.n); M.last = 'bow'; return true; } catch (e) { bad('bow', e); return false; } finally { restoreProgE(); } };

  /* ============================ on the body, seen from outside (014 handTool63) ============================
     It was laid along the bone of the forearm of the old body, whose hand had no fingers: on the body of today that is a place in the ribs, and her hands looked empty. Now it goes through the closed
     fist itself (bone 21, the left one, 19, for the bow; how it closes: 055v), its middle where the first bones of the fingers and the ball of the thumb meet round it. A fist does not hold a haft square
     to the forearm but slanting (some 100 to 120 degrees, what the wrist does when one hammers), so an axe at rest hangs with its head forward and down, and its edge away from the leg. */
  const I3 = { p: [0, 0, 0], R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }, V3 = { r: [0, 0, 0], u: [0, 0, 0], f: [0, 0, 0], origin: [0, 0, 0] }, A0 = [0, .04, 0], AT = [.0, .22, -.012], AU = [0, .40, -.085], AB = [0, -.15, -.012], AD = [0, -.33, -.085], AS = [0, .035, -.085];
  const TILT = M.TILT = { axe: .62, pick: .62, mace: .58, club: .58, sword: .5, dagger: .3, staff: 0, pole: 0, bow: .25 }, HOLD = M.HOLD = [.027, -.079, -.004]; M.seat = V3; let fight = 0, stand = 0;
  function inFist(type, bow) { const B = HM.w[bow ? 19 : 21], sd = bow ? 1 : -1, l = 1 / (hypot(B[4], B[5], B[6]) || 1), t = (TILT[type] || 0) * (fight ? .55 : 1), c = cos(t) * l, s = sin(t) * l, r = bow ? V3.f : V3.r, o = bow ? V3.r : V3.f;
    for (let k = 0; k < 3; k++) { V3.u[k] = -c * B[8 + k] - s * B[4 + k]; r[k] = s * B[8 + k] - c * B[4 + k]; V3.origin[k] = B[12 + k] + sd * HOLD[0] * B[k] + HOLD[1] * B[4 + k] + HOLD[2] * B[8 + k]; }
    if (stand > 0 && (type === 'staff' || type === 'pole')) { /* upright beside her: its weight is on the ground, the fist only keeps it from falling */ const u = V3.u, kx = u[0] * .10, kz = u[2] * .10; u[0] = mix(u[0], kx, stand); u[1] = mix(u[1], 1, stand); u[2] = mix(u[2], kz, stand); const q = 1 / hypot(u[0], u[1], u[2]); u[0] *= q; u[1] *= q; u[2] *= q; const d = r[0] * u[0] + r[1] * u[1] + r[2] * u[2]; for (let k = 0; k < 3; k++) r[k] -= d * u[k]; const n = 1 / (hypot(r[0], r[1], r[2]) || 1); for (let k = 0; k < 3; k++) r[k] *= n; }
    const a = bow ? V3.u : V3.r, b = bow ? V3.f : V3.u; o[0] = a[1] * b[2] - a[2] * b[1]; o[1] = a[2] * b[0] - a[0] * b[2]; o[2] = a[0] * b[1] - a[1] * b[0]; }
  if (typeof handTool63 === 'function') { const old = handTool63; handTool63 = function (w, b, L) { const ty = w && w.tool && w.tool.type, bow = ty === 'bow'; if (M.err || !M.on || !H.light1 || !(bow || keyOf(w))) return old.apply(this, arguments); try { inFist(ty, bow);
      const Lt = H.light1(V3); if (bow) { if (!M.bow(A0, AT, AU, AB, AD, AS, false, V3, Lt, L.fogCol, L.fogNear, L.fogFar)) return old.apply(this, arguments); return; }
      const k = keyOf(w), m = mesh(k); if (!m) return old.apply(this, arguments); const p = ready(V3, Lt, L.fogCol, L.fogNear, L.fogFar, H.CAPU, 0, I3); gl.bindBuffer(gl.ARRAY_BUFFER, m.b); points(p, m.n); M.last = k; restoreProgE(); } catch (e) { bad('body', e); restoreProgE(); return old.apply(this, arguments); } }; }
  /* the hand is closed as long as there is something in it. A pole or a staff stands on the ground beside her while she stands, the elbow bent; on the way it is carried level, at its balance, as one carries a ladder */
  HH.on('poseBones:pose', (A, D, dn, o) => { if (!M.on || M.err || !o || !o.player63 || o.viewmodel63 || o.armsOnly63 || o.carry63) return; fight = o.fight ? 1 : 0; stand = 0; const w = cbWeapon() || cbBow(); if (!w || (typeof SW119 !== 'undefined' && SW119.swim)) return; const ty = w.tool.type; if (ty === 'bow') { o.handL16 = o.handL16 || 'grip'; return; }
    o.handR16 = o.handR16 || 'grip'; if (o.fight || o.seat || o.act) return; const still = 1 - ss(.05, .35, A.m || 0); if ((ty === 'staff' || ty === 'pole') && still > 0) { stand = still; A.rf = mix(A.rf || 0, 1.42, still); A.ra = mix(A.ra || 0, .10, still); } }, { id: 'tools16:hand', owner: 'claude1', order: 60 });
  return M;
})();
