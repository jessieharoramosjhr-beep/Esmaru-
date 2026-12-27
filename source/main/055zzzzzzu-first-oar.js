/* ===================== [THE FIRST OAR 16] BEGIN · owner claudeA · HH.firstOar16 =====================
   The end of the first night, on the cliff: she listens, and hopes it is her sister's knock. It is an oar.

   Why: Jessie, 26 Dec 2026: "You should be able to see it from what they're doing, and then the caption should only be what they're saying." The page told of the
   blade in words and then cut to two men who already stood on the shore, beside seven beds nobody had carried there yet (the crew's camp, laid when the world is
   made; 055zzzzz8 keeps it out of her act now).
   What it does: the ship's boat comes in under the cliff in the last of the dark. First the blade by itself: down, through, and out of the water with the drops
   running off it. Then the men: Gil and Samuel row with their backs to the shore, Mateo steers with his face to it. He looks up at the cliff, where she is.
   Gil lets his oars rest and says his name, and he turns to him.
   Research: people who row with proper oars sit facing aft [S: en.wikipedia.org/wiki/Galley, on paddled hulls against rowed ones]. No source was found for how the boat of a
   caravel was rowed: one man with a pair of oars, two such men, a third to steer, and how the stroke is timed (30 or so in ninety seconds) are [G].
   Cost: nothing is made per frame but the few drawn things a scene always queues; it runs only on this page. */
HH.firstOar16 = (() => {
  const { sin, cos, hypot, max, min, PI } = Math, F = { err: null, n: 0, x: 0, z: 0, dx: 0, dz: 0, ok: false, ph: 0, miss: 0 }, ease = v => { v = max(0, min(1, v)); return v * v * (3 - 2 * v); };
  const SEAT = [['Gil', .40], ['Samuel', .64]], RATE = 2.0, IN = .72, T = new Float64Array(3);
  let key = '', from = 0, last = 0;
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
    const rest = calls === null ? 0 : ease((calls + .5) / .9), dt = max(0, min(.1, t - last)); if (t < last || t < .05) { F.ph = 1.25; from = 0; } last = t; F.ph += dt * RATE * (1 - rest); from += dt * (.85 - .45 * rest);
    const y = tideSurf1125(), yaw = c117Yaw(F.dx, F.dz), M = c117TRS(F.x + F.dx * (from - 1.2), y + .02 + sin(t * 1.3) * .025, F.z + F.dz * (from - 1.2), yaw, sin(t * .9) * .012 + .015 * sin(F.ph), sin(t * 1.1) * .025, 1);
    c117Put('longboat', M); const H = C117.LB; if (!H) return true;
    const sw = .50 * cos(F.ph) * (1 - rest), d0 = sin(F.ph), dip = (-.02 + .30 * ease((d0 + .22) / .5)) * (1 - rest) - .02 * rest, near = c117Pt(M, [1, 0, 0]), far = c117Pt(M, [-1, 0, 0]), sd0 = hypot(near[0] - land.x, near[2] - land.z) < hypot(far[0] - land.x, far[2] - land.z) ? 1 : -1; let tip = null;
    for (const [who, u] of SEAT) { const seat = c117Pt(M, [0, H.sheer(u) - .49, H.pt(u, 1, 1)[2]]), a = c117Cast(who, seat[0], seat[1], seat[2], yaw + PI, 'oarPull16', who === 'Gil' ? { k: cos(F.ph) * (1 - rest), ...says('Gil', calls !== null && calls < 1.5) } : { k: cos(F.ph) * (1 - rest) });
      for (const sd of [-1, 1]) { const p = H.pt(u - .06, 1, sd), O = mM(mM(M, mT(p[0], p[1] + .12, p[2])), mM(mM(mRy(sd > 0 ? sw : PI - sw), mRz(-dip)), mT(-IN, 0, 0))); c117Put('oar', O); const h = c117Pt(O, [.05, .0, 0]);
        /* he looks aft: the boat's right is his left */ if (a?.dna) { const s = sd > 0 ? 0 : 1; HH.reach16.hand(a.dna, s, h[0], h[1], h[2], 1); HH.reach16.fingers(a.dna, s, null, 'grip', 1); }
        if (who === 'Samuel' && sd === sd0) tip = O; } }
    { const u = .15, p = c117Pt(M, [0, H.sheer(u) - .49, H.pt(u, 1, 1)[2]]); c117Cast('player', p[0], p[1], p[2], yaw, 'oarSteer16', { hat: true, k: 1 - ease(((calls ?? -9) - .7) / .6), look: calls === null ? sd0 * .5 : sd0 * .5 * (1 - ease((calls - .7) / .6)) }); }
    /* water off the blade: rings where it came out, drops from its edge while it goes back */
    if (tip) { const b = c117Pt(tip, [2.86, 0, 0]), up = ((F.ph - PI * 1.02) % (2 * PI) + 2 * PI) % (2 * PI) / RATE;
      if (up < 1.7) { const e = H.pt(.58, 1, sd0), w = c117Pt(M, [sd0 * (abs1(e[0]) + 2.05), 0, e[2] + .95 + up * .6]); for (let q = 0; q < 3; q++) { const g = up - q * .22; if (g > 0) c117Put('wetRing16', c117TRS(w[0], y + .012 + q * .001, w[2], 0, 0, 0, .10 + g * .62), { a: .42 * (1 - up / 1.7) }); }
        for (let i = 0; i < 7; i++) { const g = up - .10 - i * .115; if (g < 0 || g > .32) continue; const e2 = c117Pt(tip, [2.62 + (i * .37 % .5), -.015, .05 * (i % 2 ? 1 : -1)]); c117Put('oarDrop16', c117TRS(e2[0], max(y, e2[1] - 4.9 * g * g), e2[2], 0, 0, 0, 1), { a: .8 }); } }
      T[0] = b[0]; T[1] = b[1]; T[2] = b[2]; }
    const push = reduce ? 0 : min(1, t / 5) * .25;
    if (calls === null || calls < .15) { /* the blade: low over the water, from the land's side, the boat going by behind it */
      const e = H.pt(.58, 1, sd0), X = sd0 * (abs1(e[0]) + 1.75), L = c117Pt(M, [X + sd0 * (1.75 - push), 0, e[2] + 1.55]), A = c117Pt(M, [X - sd0 * .35, 0, e[2] + .12]); camera(L[0], y + .52, L[2], { x: A[0], y: y + .34, z: A[2] });
    } else { /* the men: Mateo and Gil face each other over a metre of boat */
      const e = H.pt(.28, 1, sd0), L = c117Pt(M, [sd0 * (3.15 - push), 0, e[2] + .55]), A = c117Pt(M, [0, 0, e[2] - .02]); camera(L[0], y + 1.32, L[2], { x: A[0], y: y + 1.02, z: A[2] }); }
    return true;
  }
  const abs1 = Math.abs;
  C117_BUILD.oarDrop16 = d => { mbEll(d, [0, 0, 0], [.006, .009, .006], [.62, .68, .74], 6, 5); };
  return Object.assign(F, { draw, find, tip: T });
})();
/* ===================== [THE FIRST OAR 16] END ===================== */
