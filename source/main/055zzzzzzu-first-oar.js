/* ===================== [THE FIRST OAR 16] BEGIN · owner claudeA · HH.firstOar16 =====================
   The end of the first night, on the cliff: she listens, and hopes it is her sister's knock. It is an oar.

   Why: Jessie, 26 Dec 2026: "You should be able to see it from what they're doing, and then the caption should only be what they're saying." The page told of the
   blade in words and then cut to two men who already stood on the shore, beside seven beds nobody had carried there yet (the crew's camp, laid when the world is
   made; 055zzzzz8 keeps it out of her act now).
   What it does: the ship's boat comes in under the cliff in the last of the dark. First the blade by itself: down, through, and out of the water with the drops
   running off it. Then the men: Gil rows with his back to the shore, Mateo sits in the stern with his face to it. He looks up at the cliff, where she is.
   Gil lets his oars rest and says his name, and he turns to him. The boat and its oars are drawn for this distance: strakes, frames, thwarts, ash shafts with a leather collar.
   Research: people who row with proper oars sit facing aft [S: en.wikipedia.org/wiki/Galley, on paddled hulls against rowed ones]. No source was found for how the boat of a
   caravel was rowed: one man with a pair of oars, another in the
   stern, the stroke of three seconds, and the boat's build are [G].
   Cost: nothing is made per frame but the few drawn things a scene always queues; it runs only on this page. */
HH.firstOar16 = (() => {
  const { sin, cos, asin, hypot, max, min, PI } = Math, F = { err: null, n: 0, x: 0, z: 0, dx: 0, dz: 0, ok: false, ph: 0, miss: 0 }, ease = v => { v = max(0, min(1, v)); return v * v * (3 - 2 * v); };
  const SEAT = [['Gil', .42]], RATE = 2.0, IN = .72, T = new Float64Array(3);
  let key = '', from = 0, last = 0, still = 0;
  C117_POSE.oarPull16 = (A, D, k) => { C117_POSE.sit(A, D); A.la = A.ra = .86 + .3 * k; A.lf = A.rf = .85 - .45 * k; A.lz = -.1; A.rz = .1; A.T1[0] = -.20 - .27 * k; A.H1[0] = .10 + .20 * k; };
  C117_POSE.oarSteer16 = (A, D, k) => { C117_POSE.sit(A, D); A.la = .35; A.lf = .9; A.ra = .30; A.rf = 1.0; A.T1[0] = -.10; A.H1[0] = .30 * k; };
  const deep = (x, z) => x > 2 && z > 2 && x < SX - 2 && z < SZ - 2 && terrainHeights[Math.floor(x) + Math.floor(z) * SX] + 1 < W117() - .55;
  /* the nearest open water to where they will land that a six-metre boat can lie in, with a little way still to come */
  function find(land) {
    const k0 = land.x + ',' + land.z + ',' + worldVer; if (k0 === key) return F.ok; key = k0; F.ok = false; for (let r = 5; r <= 26 && !F.ok; r += 1.5) for (let a = 0; a < 24; a++) { const c = sin(a / 24 * 2 * PI), s = cos(a / 24 * 2 * PI), x = land.x + c * r, z = land.z + s * r; let q = deep(x, z); for (let i = 0; q && i < 12; i++) for (const w of [2.2, 4.4]) if (!deep(x + sin(i / 6 * PI) * w, z + cos(i / 6 * PI) * w)) q = false; if (!q) continue;
      /* not straight at the land: a quarter turned, so that the picture has its side */ const d = [-c, -s], k = .62; F.x = x; F.z = z; F.dx = d[0] * cos(k) - d[1] * sin(k); F.dz = d[0] * sin(k) + d[1] * cos(k); F.ok = true; break; }
    return F.ok;
  }
  /* t: seconds since this picture began. calls: seconds since Gil's call began (null before it). Returns false when there is no water to lie in */
  function draw(land, t, calls, camera, says, reduce) {
    if (!find(land)) return false; F.n++;
    const rest = calls === null ? 0 : ease((calls + .5) / .9), dt = max(0, min(.1, t - last)); if (t < last || t < .05) { F.ph = 1.25; from = still = 0; } last = t; F.ph += dt * RATE * (1 - rest); from += dt * (.85 - .45 * rest) * Math.exp(-still / 3); still = rest < 1 ? 0 : still + dt;   /* with the oars at rest the boat loses its way: a page may stand for as long as the player likes */ F.from = from;
    const y = tideSurf1125(), yaw = c117Yaw(F.dx, F.dz), M = c117TRS(F.x + F.dx * (from - 1.2), y + .02 + sin(t * 1.3) * .025, F.z + F.dz * (from - 1.2), yaw, sin(t * .9) * .012 + .015 * sin(F.ph), sin(t * 1.1) * .025, 1);
    c117Put('shipsBoat16', M); const H = BOAT.H; if (!H) return true;
    const sw = .50 * cos(F.ph) * (1 - rest), wet = ease((sin(F.ph) + .22) / .5) * (1 - rest), near = c117Pt(M, [1, 0, 0]), far = c117Pt(M, [-1, 0, 0]), sd0 = hypot(near[0] - land.x, near[2] - land.z) < hypot(far[0] - land.x, far[2] - land.z) ? 1 : -1; let tip = null;
    for (const [who, u] of SEAT) { const seat = c117Pt(M, [0, H.sheer(u) - .49, H.pt(u, 1, 1)[2]]), a = c117Cast(who, seat[0], seat[1], seat[2], yaw + PI, 'oarPull16', { k: cos(F.ph) * (1 - rest), ...says(who, calls !== null && calls < 1.5) });
      for (const sd of [-1, 1]) { const p = H.pt(u - .06, 1, sd), th = c117Pt(M, [p[0], p[1] + .06, p[2]]), h0 = th[1] - y, dip = asin(max(-.5, min(.6, (h0 - .20 + .33 * wet) / 2.0)));   /* as deep as it takes from where the pin is now: the blade covered while he pulls, a hand's breadth clear while it goes back */
        const O = mM(mM(M, mT(p[0], p[1] + .06, p[2])), mM(mM(mRy(sd > 0 ? sw : PI - sw), mRz(-dip)), mT(-IN, 0, 0))); c117Put('ashOar16', O); const h = c117Pt(O, [.07, 0, 0]);
        /* he looks aft: the boat's right is his left */ if (a?.dna) { const s = sd > 0 ? 0 : 1; HH.reach16.hand(a.dna, s, h[0], h[1], h[2], 1); HH.reach16.fingers(a.dna, s, null, 'grip', 1); }
        if (sd === sd0) tip = O; } }
    { const u = .15, p = c117Pt(M, [0, H.sheer(u) - .49, H.pt(u, 1, 1)[2]]); c117Cast('player', p[0], p[1], p[2], yaw, 'oarSteer16', { hat: true, k: 1 - ease(((calls ?? -9) - .7) / .6), look: calls === null ? sd0 * .5 : sd0 * .5 * (1 - ease((calls - .7) / .6)) }); }
    /* water off the blade: rings where it came out, drops from its edge while it goes back */
    if (tip) { const b = c117Pt(tip, [2.80, 0, 0]), up = ((F.ph - PI * 1.02) % (2 * PI) + 2 * PI) % (2 * PI) / RATE;
      if (up < 1.7) { const e = H.pt(.36, 1, sd0), w = c117Pt(M, [sd0 * (abs1(e[0]) + 2.05), 0, e[2] + .95 + up * .6]); for (let q = 0; q < 3; q++) { const g = up - q * .22; if (g > 0) c117Put('wetRing16', c117TRS(w[0], y + .012 + q * .001, w[2], 0, 0, 0, .10 + g * .62), { a: .42 * (1 - up / 1.7) }); }
        for (let i = 0; i < 7; i++) { const g = up - .10 - i * .115; if (g < 0 || g > .32) continue; const e2 = c117Pt(tip, [2.62 + (i * .37 % .5), -.015, .05 * (i % 2 ? 1 : -1)]); c117Put('oarDrop16', c117TRS(e2[0], max(y, e2[1] - 4.9 * g * g), e2[2], 0, 0, 0, 1), { a: .8 }); } }
      T[0] = b[0]; T[1] = b[1]; T[2] = b[2]; }
    const push = reduce ? 0 : min(1, t / 5) * .25;
    if (calls === null || calls < .15) { /* the blade: low over the water, from the land's side, the boat going by behind it */
      const e = H.pt(.36, 1, sd0), X = sd0 * (abs1(e[0]) + 1.75), L = c117Pt(M, [X + sd0 * (1.30 - push), 0, e[2] + 1.30]), A = c117Pt(M, [X - sd0 * .35, 0, e[2] + .12]); camera(L[0], y + .46, L[2], { x: A[0], y: y + .34, z: A[2] });
    } else { /* the men: Mateo and Gil face each other over a metre of boat */
      const e = H.pt(.28, 1, sd0), L = c117Pt(M, [sd0 * (1.86 - push), 0, e[2] + .42]), A = c117Pt(M, [0, 0, e[2] - .05]); camera(L[0], y + 1.40, L[2], { x: A[0], y: y + 1.17, z: A[2] });
      const g = c117Pt(M, [sd0 * 1.9, 1.9, e[2] + .2]); c117Light(g[0], g[1], g[2], 4.5, [.52, .50, .66], .62);   /* what light the sky has, on the side of their faces the lens sees */ }
    return true;
  }
  const abs1 = Math.abs;
  const BOAT = { H: null }, fbm = (x, y, z) => vn82(x, y, z) * .55 + vn82(x * 2.3 + 7, y * 2.1, z * 2.3) * .29 + vn82(x * 5.1 + 3, y * 4, z * 5.1) * .16, wood = (c, x, y, z, k) => { const n = fbm(x * 9, y * 9, z * 1.1), g = vn82(x * 60, y * 60, z * 3.1), q = (.62 + .55 * n + .22 * (g - .5)) * (k ?? 1); return [c[0] * q, c[1] * q, c[2] * q]; };
  const OAK = [.235, .17, .115], TAR = [.052, .046, .042], ASH = [.37, .285, .19];
  /* a ship's boat, five metres: eight strakes a side, each lapped a finger over the one below, tarred under the water, frames inside, three thwarts, a rail */
  C117_BUILD.shipsBoat16 = d => {
    const H = BOAT.H = c117HullFn(5.2, .86, .5, .22, .12, -.38, { stemUp: .52 }), Q = 8, sheet = HH.sheet16;
    for (const sd of [-1, 1]) {
      sheet(d, 74, 56, (u, v) => { const p = H.pt(u * .996, v, sd), f = v * Q % 1; return [p[0] + sd * .016 * (v < .999 ? 1 - f : 0) * min(1, H.half(u) * 3), p[1], p[2]]; }, (u, v) => { const p = H.pt(u, v, sd), f = v * Q % 1, k = (1 - .62 * max(0, 1 - f / .10)) * (.86 + .28 * vn82(Math.floor(v * Q) * 7.3, sd, Math.floor(u * 2 + v * Q * .37) * 3.1)), a = ease((p[1] - .02 - .03 * fbm(u * 20, 2, sd)) / .05), w = wood(OAK, p[0], p[1], p[2], k * (1 - .35 * max(0, 1 - (p[1] - .05) / .16))), b = .8 + .5 * fbm(p[2] * 4, p[1] * 5, sd); return [0, 1, 2].map(i => TAR[i] * b * (1 - a) + w[i] * a); }, sd > 0);
      sheet(d, 74, 30, (u, v) => { const p = H.pt(u * .99, .12 + v * .88, sd), b = max(0, 1 - .034 / max(.05, H.half(u))); return [p[0] * b, p[1] + (v < .99 ? .012 : 0), p[2]]; }, (u, v) => { const p = H.pt(u, v, sd), f = v * Q % 1; return wood(OAK, p[0] + 3, p[1], p[2], (.55 + .5 * v) * (1 - .45 * max(0, 1 - f / .10))); }, sd < 0);
      for (let i = 1; i < 15; i++) { const u = i / 15 * .93 + .02; let a = null; for (let j = 0; j <= 7; j++) { const p = H.pt(u, .20 + j / 7 * .79, sd), b = max(0, 1 - .058 / max(.07, H.half(u))), q = [p[0] * b, p[1] + .012, p[2]]; if (a) mbCyl(d, a, q, .019, .019, 5, wood(OAK, q[0], q[1], q[2], .85), false); a = q; } }
      let a = null; for (let i = 0; i <= 40; i++) { const u = i / 40 * .985, p = H.pt(u, 1, sd), q = [p[0], p[1] + .004, p[2]]; if (a) mbCyl(d, a, q, .027, .027, 7, wood(OAK, q[0], q[1], q[2], 1.12), false); a = q; }
      const pin = H.pt(.36, 1, sd); for (const z of [-.055, .055]) mbCyl(d, [pin[0], pin[1], pin[2] + z], [pin[0], pin[1] + .13, pin[2] + z], .011, .009, 7, wood(ASH, z, 1, sd, .8), true); }
    const plank = (y, z0, z1, hw, c, th) => { sheet(d, 26, 6, (u, v) => [(u * 2 - 1) * hw((z0 + z1) / 2), y + .004 * sin(u * 9 + z0) - .006 * Math.pow(abs1(v * 2 - 1), 6), z0 + (z1 - z0) * v], (u, v) => { const n = fbm(u * 2.2 + z0 * 3, 1, v * 9 + z0 * 40), e = 1 - .4 * Math.pow(abs1(v * 2 - 1), 8), k = (.62 + .6 * n) * e; return [c[0] * k, c[1] * k, c[2] * k]; }, true); for (const z of [z0, z1]) mbBox(d, 0, y - th / 2, z, hw(z) * 2, th, .006, wood(c, 0, y, z, .7)); };
    const L = 5.2, at = z => (L / 2 - z) / L, beam = z => max(.04, H.half(at(z)) * .95);
    for (let i = 0; i < 27; i++) { const z0 = L / 2 - .22 - i * .165, u = at(z0 - .08); if (u > .93) break; plank(H.sheer(.42) - .44, z0 - .160, z0, z => beam(z) * .80, [OAK[0] * .8, OAK[1] * .8, OAK[2] * .8], .02); }
    for (const u of [.17, .44, .68]) { const z = H.pt(u, 1, 1)[2]; plank(H.sheer(u) - .21, z - .13, z + .13, beam, OAK, .036); }
    const s0 = H.pt(1, 0, 1), s1 = H.pt(1, 1, 1); mbCyl(d, [0, H.keel(.995), s0[2] + .05], [0, s1[1] + .16, s1[2] - .05], .045, .035, 8, wood(OAK, 0, 1, 2, .9), true);
    sheet(d, 20, 10, (u, v) => { const p = H.pt(0, .1 + v * .9, 1); return [(u * 2 - 1) * p[0], p[1], p[2] + .012]; }, (u, v) => wood(OAK, u * 2, v, 9, (.8 + .3 * v) * (1 - .5 * max(0, 1 - (v * 5 % 1) / .09))), false); sheet(d, 20, 10, (u, v) => { const p = H.pt(0, .1 + v * .9, 1); return [(u * 2 - 1) * p[0], p[1], p[2] - .02]; }, (u, v) => wood(OAK, u * 2, v, 5, .7), true);   /* the transom */
  };
  /* an oar of ash, 2.95 m: a grip worn thin, the loom, a leather collar where it lies in the pins, and a narrow blade cut from the same piece */
  C117_BUILD.ashOar16 = d => {
    const r = x => x < .16 ? .0165 : x < .30 ? .0165 + (x - .16) / .14 * .0125 : x < 2.05 ? .029 - (x - .30) / 1.75 * .0085 : .0205, W = x => { const q = (x - 2.0) / .95; return q <= 0 ? 0 : (.062 * Math.pow(sin(min(1, q * 1.35) * PI / 2), 1.3)) * (q > .965 ? Math.sqrt(max(0, 1 - Math.pow((q - .965) / .035, 2))) * .4 + .6 : 1); };
    HH.sheet16(d, 96, 14, (u, v) => { const x = u * 2.95, a = v * 2 * PI, w = W(x), k = max(0, min(1, (x - 1.95) / .35)), ry = r(x) * (1 - k) + .0095 * k * (1 - .45 * u), rz = max(r(x) * (1 - k * .7), w); return [x, ry * cos(a) * (x > 2.949 ? .2 : 1), rz * sin(a)]; }, (u, v) => { const x = u * 2.95, lea = x > .58 && x < .88, g = fbm(x * 1.6, v * 3, 7) , f = vn82(x * 5, v * 40, 3), wet = ease((x - 2.05 + .1 * g) / .14), k = (.62 + .55 * g + .25 * (f - .5)) * (1 - .45 * wet) * (x < .2 ? .8 : 1), c = lea ? [.115, .075, .05] : ASH; return [c[0] * k, c[1] * k, c[2] * k]; }, false);
  };
  C117_BUILD.oarDrop16 = d => { mbEll(d, [0, 0, 0], [.006, .009, .006], [.62, .68, .74], 6, 5); };
  return Object.assign(F, { draw, find, tip: T });
})();
/* ===================== [THE FIRST OAR 16] END ===================== */
