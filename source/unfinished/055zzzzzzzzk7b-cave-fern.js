/* ===================== [CAVE FERN 16] BEGIN · owner claude1 · HH.caveFern16 · ?cavefern=off =====================
   The hare's-foot fern of the landward cave mouths and of damp rock in the south woods (parts 9 and 10 of the map, work sheet 99).

   Jessie, 31 Dec 2026, about the caves under these parts: "if there's plants in there, like what it would look like, that type of thing" · "if you're doing plants, make sure that it's connected to the weather system the
   same way that all the other plants have been" · "if you find in your research that like any of these plants have like any medicinal value ... then add it".

   Davallia canariensis, batatilla, cabrinha (sources and gaps: docs/research/CAVE-LIFE.md):
     look    [S] leathery dark green fronds of 15 to 40 cm, broadly triangular, cut two or three times; a thick creeping root covered in brown scales, which gave it its name
     where   [S] in the cracks of lava, scree and walls; ferns and mosses stand in the damp, shaded mouths of caves, nothing green past the daylight. [G] not at the sea caves: salt
     year    [S] the fronds last one year. [G] they dry in summer, the root lives on, and new ones unroll after the autumn rain
     use     [S] the root was drunk as an infusion against fever, gut worms and asthma. [gap] nobody wrote whether the people before the conquest did. In play: a brew for camp fever, and it shortens a sick gut
   No photograph, and no part of one, is in here.

   How: a guest of the dry coast (055zzzzzzzzk7), on the free part of its sheet, and with it of the shore plants and the flowers: the same seven models by season, the same weather, wind, feet, near list, shadows and saves.
   Frame rules: everything is worked out once when a world begins; no picture of its own. */
HH.caveFern16 = (() => {
  const D0 = HH.dryCoast16, G = HH.shorePlants16, F = HH.flowers16, M = { on: !/[?&]cavefern=off\b/.test(location.search), err: null, n: 0, mouths: 0 };
  if (!M.on || !D0 || !D0.on || !D0.guests || !G || !G.adopt || !F || !F.kit) { M.on = false; return M; }
  const X = F.kit, { fc, tube, along, cross2, cm, GA, h1, add, nr, mix, ss } = X, { sin, cos, abs, min, max, floor, sqrt, pow, hypot, PI } = Math, U = U16, bad = (w, e) => { M.err = M.err || w + ' ' + String(e && e.stack || e).slice(0, 400); };

  /* ---------- 1. its part of the sheet ---------- */
  Object.assign(D0.cells, { dfF: [1024, 512, 256, 256], dfY: [1280, 512, 256, 256], dfD: [1536, 512, 256, 256], dfR: [1792, 512, 64, 256], dfS: [1856, 512, 64, 256], dfP: [1280, 768, 128, 128], dfC: [1408, 768, 128, 128], dfGf: [1536, 768, 128, 128], dfYf: [1664, 768, 128, 128], dfDf: [1792, 768, 128, 128] });
  D0.guests.push(K => {
    const { R, nz, ad, tone, cell, curve, at, W, blade, cord, ball: pill } = K, side = (d, s) => nz([-d[1] * s, d[0] * s, 0]);
    const G1 = [.13, .27, .09], G2 = [.33, .50, .19], Y1 = [.52, .44, .12], Y2 = [.80, .64, .24], B1 = [.34, .22, .11], B2 = [.62, .45, .26];
    /* a leaflet: a thin stalk with small blunt lobes on both sides and one at the end */
    const leaflet = (p, d, L, c1, c2, o) => { const m = max(1, Math.round(L / 4.6)); cord([p, ad(p, d, L)], .55, .3, mix(c1, c2, .45), { kd: 2 }); for (let k = 0; k <= m; k++) { const v = k / m, q = ad(p, d, L * (.10 + .84 * v)), l = (7.4 - 3.4 * v) * (.82 + .36 * R()) * (o.z || 1); for (const s of k === m ? [0] : [-1, 1]) { const e = s ? nz(ad(ad([0, 0, 0], d, .78), side(d, s), .72)) : d; blade(q, nz([e[0], e[1], (R() - .5) * (o.curl || .25)]), nz([(R() - .5) * .7, (R() - .5) * .7, 1]), l, l * .44, tone(c1, c2, R(), .5), { seg: 2, w: W.oval, fold: .18, kd: 3, k: (.74 + .34 * R()) * (o.k || 1) }); } } };
    /* a leaf of the second order: leaflets left and right of a rib that bends up to the tip */
    const pinna = (p, d, L, c1, c2, o) => { const Q = curve(p, d, L, [0, o.curl ? -.8 : .7, 0], .30, 7), n = max(2, Math.round(L / 8.2)); cord(Q, .95, .4, mix(c1, [.46, .40, .20], .35), { kd: 2 }); for (let j = 0; j < n; j++) for (const s of [-1, 1]) { const u = (j + (s > 0 ? .25 : .62)) / n, z = at(Q, min(.98, u)), l = L * .40 * pow(1 - u, .85) * (.88 + .24 * R()) + 3.2; leaflet(z.p, nz(ad(ad([0, 0, 0], z.d, .66), side(z.d, s), .80)), l, c1, c2, o); } leaflet(at(Q, .93).p, at(Q, .97).d, 6, c1, c2, o); };
    /* the whole frond: as broad as it is long, the lowest pair the longest */
    const frond = (c1, c2, o) => () => { o = o || {}; const P = curve([0, 1, 0], nz([.05, 1, 0]), 246, [.35, 0, 0], .16, 12), n = 24; cord(P, 1.9, .5, mix(c1, [.44, .36, .18], .5), { three: 1, kd: 2 }); for (let i = 0; i < n; i++) { const t = .012 + .95 * pow(i / n, .96), s = i % 2 ? 1 : -1, z = at(P, t), L = 122 * pow(1 - t, .92) * (.93 + .14 * R()) * (o.len || 1) + 3, a = 1.02 - .34 * t; if (o.gone && R() < o.gone) continue; pinna(z.p, nz([s * sin(a), cos(a), (R() - .5) * (o.curl || .2)]), L, c1, c2, o); } };
    cell('dfF', 601, 0, frond(G1, G2)); cell('dfY', 602, 0, frond(Y1, Y2, { curl: .5 })); cell('dfD', 603, 0, frond(B1, B2, { curl: 1.3, len: .74, z: .86, gone: .10 }));
    cell('dfP', 604, 0, () => pinna([0, 1, 0], [0, 1, 0], 122, G1, G2, {}));
    /* the root: as thick as a finger, grown over with scales like the fur of a hare's foot */
    cell('dfR', 605, 0, () => { cord([[0, -4, 0], [0, 128, 0], [0, 262, 0]], 30, 30, [.34, .20, .09], { three: 1, kd: 0 }); for (let i = 0; i < 900; i++) { const x = (R() - .5) * 60, y = R() * 262 - 6, L = 12 + 16 * R(), c = tone([.36, .20, .08], [.78, .55, .30], R(), .5); cord([[x, y, 32], [x + (R() - .5) * 7, y + L * .6, 35], [x + (R() - .5) * 13, y + L, 33]], 1.3, .4, c, { kd: 0, k: .7 + .4 * R() }); } });
    G.stuffs(K, [['dfS', 606, [.30, .27, .11], [.50, .46, .22]]]);
    /* a young frond still rolled up, pale and scaly */
    cell('dfC', 607, 0, () => { const P = [[0, 0, 0], [1, 34, 0], [-1, 62, 0]], q = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = PI - t * 9.6, r = 25 * (1 - .84 * t); q.push([24 + cos(a) * r, 64 + 22 + sin(a) * r * 1.02 - 20 * (1 - t) * 0, 3 * t]); } cord(P.concat([[-1, 78, 0]], q), 4.6, 2.2, [.52, .60, .26], { three: 1, kd: 2 }); for (let i = 0; i < 120; i++) { const t = i / 120, a = PI - t * 9.6, r = 25 * (1 - .84 * t), p = i % 3 ? [24 + cos(a) * r, 86 + sin(a) * r, 5] : [(R() - .5) * 5, R() * 80, 5], g = R() * 6.28; cord([p, [p[0] + cos(g) * 6, p[1] + sin(g) * 6, 7]], .8, .3, tone([.52, .36, .16], [.84, .72, .46], R(), .5), { kd: 3 }); } for (let i = 0; i < 26; i++) { const t = .15 + .8 * i / 26, a = PI - t * 9.6, r = 25 * (1 - .84 * t); pill([24 + cos(a) * r * .74, 86 + sin(a) * r * .74, 7], 2.6, tone([.44, .56, .22], [.66, .74, .36], R(), .5), { m: 6, kd: 3 }); } });
    /* each of them whole, from far away */
    const whole = (c1, c2, n, o) => () => { for (let i = 0; i < n; i++) { const g = (i + .5) / n * 2 - 1, x = g * 20 + 5 * (R() - .5), d = nz([g * .95 + .2 * (R() - .5), .9, .3 * (R() - .5)]), L = 62 + 34 * R(), P = curve([x, 0, (R() - .5) * 12], d, L, [g * .6, -1, 0], o.sag || .7, 7); cord(P, 1.2, .5, mix(c1, [.44, .36, .18], .5), { kd: 2 }); for (let k = 0; k < 15; k++) { const t = .42 + .56 * k / 15, z = at(P, t), s = k % 2 ? 1 : -1, l = 23 * pow(1 - (t - .42) / .6, .8) + 3, e = nz(ad(ad([0, 0, 0], z.d, .6), side(z.d, s), .8)); for (let j = 0; j < 7; j++) { const q = ad(z.p, e, l * (j + .5) / 7); for (const w of [-1, 1]) blade(q, nz(ad(ad([0, 0, 0], e, .7), side(e, w), .75)), nz([R() - .5, R() - .5, 1]), 4.6 * (1 - .07 * j), 2.1, tone(c1, c2, R(), .5), { seg: 1, w: W.oval, fold: .1, kd: 3, k: .72 + .36 * R() }); } } } for (let i = 0; i < 90; i++) { const x = (R() - .5) * 58, y = 1 + 4 * R(); cord([[x, y, 8], [x + 5 * (R() - .5), y + 3, 9]], 1.5, .5, tone([.36, .20, .08], [.74, .52, .28], R(), .5), { kd: 0 }); } };
    cell('dfGf', 608, 0, whole(G1, G2, 11, {})); cell('dfYf', 609, 0, whole(Y1, Y2, 9, { sag: .9 })); cell('dfDf', 610, 0, whole(B1, B2, 4, { sag: 1.3 }));
  });

  /* ---------- 2. put together. l 0 close, 1 middle; st 0 unrolling, 1 to 4 green, 5 turning, 6 only the root and last year's fronds. One unit is 1.12 m ---------- */
  const PL = {
    dfrn(s, l, st) {
      const yg = st === 0, dry = st === 6, turn = st === 5, ARM = [], N = yg ? 3 : dry ? 3 : l ? 7 : 11;
      /* the root creeps over the stone in a few arms and lifts its tips */
      for (let i = 0; i < 5; i++) { const a = i * GA + .6 * h1(i, 401), L = (9 + 7 * h1(i, 402)) * cm, b = a + 1.1 * (h1(i, 403) - .5), m = [cos(a) * L * .55, .75 * cm, sin(a) * L * .55], e = [cos(a) * L * .55 + cos(b) * L * .5, (1.0 + .9 * h1(i, 404)) * cm, sin(a) * L * .55 + sin(b) * L * .5], P = l ? [[0, .2 * cm, 0], m, e] : [[0, .2 * cm, 0], add([0, .2 * cm, 0], sub119(m, [0, .2 * cm, 0]), .55), m, add(m, sub119(e, m), .6), e]; ARM.push(P); tube(s, P, .78 * cm, .46 * cm, 'dfR', .03, l ? 4 : 7); }
      for (let i = 0; i < N; i++) {
        const P = ARM[i % 5], o = along(P, .30 + .62 * h1(i, 405)), a = i * GA + .9 * (h1(i, 406) - .5) + 1, out = dry ? .9 : .42 + .42 * h1(i, 407), B = (yg ? 9 : dry ? 13 : 15 + 10 * h1(i, 408)) * cm, Ls = B * (.62 + .36 * h1(i, 409)) * (dry ? .8 : 1), c = [cos(a), 0, sin(a)], e = [o[0] + c[0] * Ls * out * .8, o[1] + Ls * (dry ? .42 : .92), o[2] + c[2] * Ls * out * .8], K = l ? [o, e] : [o, [o[0] + c[0] * Ls * out * .22, o[1] + Ls * (dry ? .34 : .56), o[2] + c[2] * Ls * out * .22], e];
        const ph = h1(i, 410), old = turn && h1(i, 411) < .62, cl = dry ? 'dfD' : old ? 'dfY' : 'dfF'; tube(s, K, .16 * cm, .11 * cm, 'dfS', .18, 3);
        const up = nr([c[0] * (dry ? 1 : .55 + .6 * out), dry ? -.12 : .70, c[2] * (dry ? 1 : .55 + .6 * out)]), sd = nr(add([-c[2], 0, c[0]], U, .34 * (h1(i, 412) - .5))), n = nr([-c[0] * .35, 1, -c[2] * .35]), sh = .62 + .36 * min(1, e[1] / (22 * cm));
        fc(s, cl, e, up, sd, B, { n, nk: .55, s0: sh * .86, s1: sh, w0: .24, w1: .60, ph, dr: dry ? .7 : old ? .35 : .04 * ph, seg: l ? 2 : 4, droop: dry ? .55 : .30 + .22 * h1(i, 413) });
        /* the two lowest leaves of a frond stand out of its plane: from close by it is not one flat card */
        if (!l && !dry && !yg && !old) for (const g of [-1, 1]) fc(s, 'dfP', add(e, up, .2 * cm), nr(add(add([sd[0] * g, sd[1] * g, sd[2] * g], up, .5), U, .34)), nr(add(up, [sd[0] * g, sd[1] * g, sd[2] * g], -.5)), B * .46, { n, nk: .5, s0: sh * .84, s1: sh, w0: .26, w1: .50, ph, dr: 0, seg: 2, droop: .22 }); }
      if (yg) for (let i = 0; i < (l ? 3 : 6); i++) { const o = along(ARM[i % 5], .55 + .42 * h1(i, 415)), a = h1(i, 416) * 6.28; cross2(s, 'dfC', o, nr([cos(a) * .22, 1, sin(a) * .22]), a, (4.5 + 5 * h1(i, 417)) * cm, { ph: h1(i, 418), w0: .1, w1: .3, s0: .85, one: l }); }
    }
  };
  M.PL = PL;

  /* ---------- 3. its year: January to December, of ten plants how many unroll, are green, full grown, turning, dry ---------- */
  const ROWS = [{ k: 'dfrn', H: .34, wide: .56, give: .45, sun: .25, low: [.60, .30], far: 'dfGf dfGf dfGf dfGf dfGf dfYf dfDf', yr: ['210000001553', '555442100135', '345643110002', '000024421110', '000001478310'], same: { 3: 2, 4: 2 }, feel: [.34, 1.7, .30, 4, 0, [1.7, .16, .6, .18, .62], .7], eat: 0, petals: 0, bees: 0 }];

  /* ---------- 4. where: round the landward mouths, at the foot of the rock, and in the damp woods on stone ---------- */
  function sow(put, company, D) {
    const K = ROWS[0].i, TH = (x, z) => x < 0 || z < 0 || x >= SX || z >= SZ ? 0 : terrainHeights[x + z * SX]; M.n = M.mouths = 0; if (K == null) return; const set = (x, z, s) => { if (put(K, x, z, s, .30)) { M.n++; return true; } return false; };
    const step = (x, z) => { const h = TH(x, z); let m = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m = max(m, TH(x + a, z + b) - h); return m; }, L = [];
    try { for (const m of CAVES16.mouths) L.push([m.x + .5, m.z + .5]); } catch (_) {} try { for (const c of TC112.caves) if (!c.sea && !c.closed) L.push([c.mx, c.mz]); } catch (_) {}
    for (const [mx, mz] of L) { const d0 = D[floor(mx) + floor(mz) * SX]; if (d0 < 12) continue; let n = 0; M.mouths++; for (let k = 0; k < 110 && n < 16; k++) { const a = hash81(k, floor(mx), 2501) * 6.283, r = .9 + 5.2 * hash81(k, floor(mz), 2502), x = mx + cos(a) * r, z = mz + sin(a) * r, st = step(floor(x), floor(z)); if (hash81(k, floor(mx + mz), 2503) > (st ? .95 : .30)) continue; if (set(x, z, .72 + .5 * hash81(k, floor(mx), 2504))) n++; } }
    for (let z = 5; z < SZ - 5; z++) for (let x = 5; x < SX - 5; x++) { const r = hash81(x, z, 2510); if (r > .030) continue; const i = x + z * SX; if (D[i] < 18 || TH(x, z) - SEA < 4) continue; const Z = zone119(x + .5, z + .5); if (Z.wet < .56) continue; const t = G119.A ? g119At(x + .5, z + .5) : null; if (!t || t.field > .1) continue; const hard = min(1, (t.rock || 0) + (t.lava || 0) * .6), st = step(x, z); if (r > .030 * ss(.56, .74, Z.wet) * (.15 * (st > 0 ? 1 : 0) + hard) * (st > 0 ? 1.6 : .7)) continue; const c = 1 + floor(hash81(x, z, 2511) * 3.4); for (let j = 0; j < c; j++) set(x + .5 + (hash81(x, j, 2512) - .5) * 1.5, z + .5 + (hash81(z, j, 2513) - .5) * 1.5, .6 + .55 * hash81(x + j, z, 2514)); }
  }
  G.adopt(ROWS, PL, D0, sow);

  /* ---------- 5. its use (picking: 055zzzzzzzzk5; the brew for somebody with camp fever: there too) ---------- */
  const V = HH.plantUses16; if (V && V.on && typeof GATHER119 !== 'undefined') try {
    defI('batatilla16', 'Batatilla root', 'food', { food: { hunger: 0, thirst: 3, hp: 0 }, stack: 20, desc: 'The furry root of the hare’s-foot fern. Steeped in hot water it is drunk against fever, and against worms in the gut.' }); if (!FOODS.includes('batatilla16')) FOODS.push('batatilla16');
    { const old = iconURL, ART = [[3, 9, 9, 3, '#7a4f26'], [5, 8, 6, 1, '#a97740'], [2, 10, 2, 2, '#5b3819'], [11, 8, 3, 3, '#8d6031'], [4, 10, 1, 1, '#c89a5c'], [7, 9, 1, 1, '#c89a5c'], [10, 10, 1, 1, '#c89a5c'], [7, 3, 1, 5, '#7d8a3c'], [5, 2, 5, 1, '#3f6b2a'], [4, 4, 7, 1, '#4d7d33'], [6, 1, 3, 1, '#4d7d33']];
      iconURL = function (id) { if (id !== 'batatilla16') return old.apply(this, arguments); if (iconCache[id]) return iconCache[id]; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); for (const [x, y, w, h, k] of ART) { g.fillStyle = k; g.fillRect(x, y, w, h); } return iconCache[id] = c.toDataURL(); }; }
    GATHER119.dfrn = { verb: 'Dig batatilla root', give: [['batatilla16', 1]], days: 6, low: 1, whole: 1, msg: 'The root comes off the stone like the foot of a hare, brown and furred. Steeped, it is drunk against fever.', col: [.55, .36, .18] }; V.kinds.push('dfrn');
    const id0 = ROWS[0].i, was = V.near; V.near = () => { const g = was(); if (P.inWater || typeof riding === 'function' && riding()) return g; const N = F.near16; if (!N) return g; let b = g, bd = g ? hypot(g.x - P.x, g.z - P.z) : 9; const fx = -sin(P.yaw || 0), fz = -cos(P.yaw || 0); for (let j = 0; j < N.n; j++) { if (N.k[j] !== id0) continue; const dx = N.x[j] - P.x, dz = N.z[j] - P.z, d = hypot(dx, dz) || .01; if (d > 1.35 || d >= bd || d > .5 && (dx * fx + dz * fz) / d < .35) continue; const id = 'shp:dfrn:' + F.keyAt(N.c[j]); if (gone119({ id })) continue; bd = d; b = { id, kind: 'dfrn', x: N.x[j], z: N.z[j], obj: { i: N.c[j], w: N.k[j], y: N.y[j] } }; } return b; };
    /* chewed or steeped by who has a sick gut: it is over sooner */
    { const was = eat; eat = function (h) { const n = h && h.id === 'batatilla16' ? have('batatilla16') : -1, r = was.apply(this, arguments); try { if (n > 0 && (isCreative() || have('batatilla16') < n) && typeof COOK16 !== 'undefined' && COOK16.GUT && COOK16.GUT.k) { COOK16.GUT.until -= COOK16.GUT.k === 'worm' ? 30 : 10; M.eased = (M.eased || 0) + 1; } } catch (e) { bad('eat', e); } return r; }; }
  } catch (e) { bad('uses', e); }
  return M;
})();
/* ===================== [CAVE FERN 16] END ===================== */
