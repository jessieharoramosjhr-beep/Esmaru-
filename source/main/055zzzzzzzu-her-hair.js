/* ===================== [HER HAIR IN THE OPENING 16] BEGIN · owner claudeA · HH.herHair16 =====================
   Jessie, 29 Dec 2026, of the first film: "the hair still looks a little weird. It doesn't look bad at the very start, but then she gets up and then it looks like her hair is floating. So I'm like thinking maybe
   you could have her fix it when she gets up. And I could like fix the floating and make it look more natural. Try to make it look more natural from the beginning".
   What was wrong: a formula laid her hair out level in the wind, whatever the wind did and whatever she did.
   What it does now, on the rock, while she gets up and on the way home:
   - The strands of HAIR16 (055zzz6z) with their weight, moved by gusts. The push of moving air grows with the square of its speed, so hair hangs in a lull, stirs in a breeze and lifts in a gust, quickly up and slowly
     down, tips more than roots. Waves run down it only as hard as it blows. After a cut it is where the wind would have it by then.
   - Standing, she puts it right: her right hand goes behind her neck, gathers it and lays it over her right shoulder, her head tilting to let it pass. The hand holds the lock where it is; the rest hangs from there.
   - It stays there all the way home, by its own weight and by what holds it at the scalp, over the shoulder and down her front, until the cut to supper. Somebody who comes back in the middle of the walk finds it so.
   The hairstyle is kept for anybody with HAIR16 guides (Jessie, 24 Dec: "So save any hairstyle"): HH.herHair16.shape(model, side) gives the same guides laid over one shoulder.
   Research: docs/research/HAIR-MOTION.md. Nothing is made per frame (one copy of the model, made once). Test: tests/opening-hair.cjs. */
HH.herHair16 = (() => {
  'use strict';
  const { sin, cos, min, max, hypot, atan2, sqrt, PI, floor } = Math, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
  const T = HH.titleShore16, W = HH.walkHome16, SM = SUPPERMAT16, FAN = Float32Array.of(0, 0, 0, 0), SUNK = new Float32Array(7), CUTAT = new Float32Array(4), SUN0 = [-1, .05, 0];
  /* u: how far her hand has got with it, 0 to 1 (1: it lies over the shoulder). wind: metres a second at her head now */
  const H = { err: null, u: 0, wind: 0, eff: 0, on: true, side: 1, grip: new Float32Array(3), live: false, st: null, blow: [.95, .52, .42, .40, .44, .46, .46, .4] };

  /* ---------- over one shoulder ---------- */
  /* bind space of the body: x to her right, y up, z behind her. Round the neck at the hair line, over the muscle between neck and shoulder, down in front of the breast */
  const OVER = [.092, 1.405, .030, .106, 1.372, -.030, .104, 1.318, -.088, .098, 1.245, -.146, .092, 1.150, -.172, .090, 1.030, -.158, .090, .90, -.140];
  const NECK = H.neck = { r: .073, up: 0, y: 1.362, sag: .028, soon: 1.08 };   /* round the neck: how far from its middle, how much farther halfway, how low it crosses the nape, how much it sags on the way */
  function shape(M, side) {
    const { G, N } = M, out = new Float32Array(G * N * 3), P = []; for (let g = 0; g < G; g++) {
      const o = g * N * 3, x0 = M.rest[o] * side, y0 = M.rest[o + 1], z0 = M.rest[o + 2], a0 = atan2(x0, z0 - .02), a1 = 1.36, r0 = hypot(x0, z0 - .02), e = (g / (G - 1) - .5) * 2; P.length = 0; P.push(x0, y0, z0); let L = 0; for (let k = 1; k < N; k++) L += M.len[g * N + k];
      const n = max(1, Math.ceil(Math.abs(a1 - a0) / .35)); for (let i = 1; i < n; i++) { const t = i / n, a = mix(a0, a1, t), r = mix(r0, NECK.r, sm(0, .7, t)) + NECK.up * sin(PI * t); P.push(sin(a) * r, mix(y0, NECK.y, t * t * (1 - NECK.soon) + t * NECK.soon) - NECK.sag * sin(PI * t), .02 + cos(a) * r); }
      for (let i = a0 > a1 ? 3 : 0; i < OVER.length; i += 3) P.push(OVER[i] + e * -.017, OVER[i + 1] + e * .006, OVER[i + 2] - .006 * (1 - e * e));
      let i = 0, had = 0; out[o] = x0 * side; out[o + 1] = y0; out[o + 2] = z0;
      for (let k = 1, want = 0; k < N; k++) { want += M.len[g * N + k] * 1.10; for (;;) { const s = hypot(P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]); if (had + s >= want || i + 6 >= P.length) { const t = (want - had) / s, q = o + k * 3; for (let c = 0; c < 3; c++) out[q + c] = mix(P[i + c], P[i + 3 + c], t); out[q] *= side; break; } had += s; i += 3; } }
    } return out;
  }
  H.shape = shape;
  const rows = s => [[2, 0, 1.53, .01, 0, 1.53, .01, .095, 127], [2, 0, 1.42, .012, 0, 1.38, .012, .055, 127], [1, -.05, 1.27, .05, .05, 1.27, .05, .095, 127], [1, -.05, 1.14, .06, .05, 1.14, .06, .089, 127], [1, s * .137, 1.30, .01, s * .150, 1.29, .01, .062, 127], [1, s * .05, 1.355, .02, s * .13, 1.325, .012, .045, 127],
    [1, -.05, 1.22, -.03, .05, 1.22, -.03, .095, 127], [1, s * .075, 1.205, -.075, s * .075, 1.205, -.075, .075, 127], [1, -.05, 1.06, -.015, .05, 1.06, -.015, .10, 127], [1, -s * .14, 1.31, 0, -s * .14, 1.31, 0, .075, 127]];
  /* her own model, and a copy whose combed shape, hold and length change while the hand works and the wind blows */
  let K = null;
  function kit(M) {
    if (K && K.M === M) return K; const o = []; for (let j = 0; j < 26; j++) o.push([M.O[j * 3], M.O[j * 3 + 1], M.O[j * 3 + 2]]);
    const Z = HAIR16.model({ G: M.G, N: M.N, rest: shape(M, H.side), origins: o, coll: rows(H.side), hold: 2.2, nb: M.nb, quick: true });
    const m = { ...M, rest: M.rest.slice(), comp: M.comp.slice(), len: M.len.slice(), gsc: Float32Array.from(M.gsc), lsc: Float32Array.from(M.lsc) }, z = { ...Z, rest: Z.rest.slice(), comp: Z.comp.slice(), len: M.len.slice(), gsc: Float32Array.from(Z.gsc), lsc: Float32Array.from(Z.lsc) };
    K = { M, Z, m, z, rr: new Float32Array(M.G * M.N * 3), u: -1, cut: -1, pre: false, st: null }; return K;
  }
  H.kit = () => K; H.again = () => { K = null; };
  /* the combed shape on its way from her back to her front: each point goes round the neck, not through it */
  function comb(k, u) {
    if (k.u === u) return; k.u = u; const { M, Z, z } = k, G = M.G, N = M.N;
    for (let g = 0; g < G; g++) for (let i = 0; i < N; i++) { const o = (g * N + i) * 3, t = i ? sm(.30 + .05 * i, .80 + .04 * i, u) : 0, ax = M.rest[o] * H.side, az = M.rest[o + 2] - .02, bx = Z.rest[o] * H.side, bz = Z.rest[o + 2] - .02, a = atan2(ax, az), b = atan2(bx, bz), r = mix(hypot(ax, az), hypot(bx, bz), t), q = mix(a, b, t);
      z.rest[o] = H.side * sin(q) * r; z.rest[o + 1] = mix(M.rest[o + 1], Z.rest[o + 1], t) + .05 * sin(PI * t); z.rest[o + 2] = .02 + cos(q) * r; for (let c = 0; c < 3; c++) z.comp[o + c] = mix(M.comp[o + c], Z.comp[o + c], t); }
    const e = sm(.15, .5, u); for (let i = 0; i < N; i++) { z.gsc[i] = mix(M.gsc[i], Z.gsc[i], e); z.lsc[i] = mix(M.lsc[i], Z.lsc[i], e); }
  }
  /* Her right hand, after Jessie, who acted it out for this scene on 29 Dec 2026 (three takes, filmed from behind her right shoulder as the lens stands here; measured from the first): the elbow leads, up in front,
     and the hand follows over the shoulder (.7 s); it stays high while the fingers gather the hair from the far side of the neck, the head bowed; the lock comes round (.7 s); the hand slides down it while the head
     comes up, opens, and falls. The film itself is private and is not in the game or the repository.
     [seconds, hand x y z (bind space of the chest: x to her right, y up, z behind her), way of the elbow x y z, where the palm faces x y z, wrist, how far the hair has come with it (u)] */
  const KEYS = [
    [0, .215, .86, -.03, .35, -.50, .60, -.8, 0, .2, .05, 0], [.22, .245, .99, -.17, .40, -.55, -.10, -.7, 0, .5, .05, 0], [.42, .230, 1.20, -.235, .45, -.05, -.95, -.6, .1, .7, .15, 0], [.62, .205, 1.42, -.135, .55, .45, -.85, -.8, 0, .2, .25, 0],
    [.80, .130, 1.475, .040, .60, .80, -.45, -.8, -.2, -.5, .30, 0], [.98, .030, 1.385, .140, .60, .88, -.22, -.2, 0, -1, .30, .05], [1.32, -.045, 1.380, .125, .62, .86, -.16, 0, 0, -1, .32, .14], [1.68, .015, 1.395, .135, .66, .80, -.22, -.2, 0, -1, .30, .27],
    [2.02, .095, 1.415, .100, .78, .45, -.40, -.6, 0, -.8, .28, .44], [2.32, .145, 1.420, .005, .82, .10, -.60, -1, 0, -.1, .25, .60], [2.62, .135, 1.370, -.090, .80, -.25, -.60, -.8, -.1, .6, .18, .76], [3.05, .112, 1.245, -.150, .72, -.55, -.45, -.35, -.1, .95, .10, .90],
    [3.36, .118, 1.150, -.185, .68, -.65, -.30, -.3, -.1, 1, .05, .97], [3.62, .185, 1.060, -.235, .60, -.70, -.10, -.5, 0, .8, -.10, 1], [4.05, .215, .90, -.10, .40, -.60, .40, -.8, 0, .3, 0, 1]], KN = KEYS.length, KC = 11, KT = new Float32Array(KN * KC), NOW = H.now = new Float32Array(KC), AT = new Float32Array(3);
  for (let c = 0; c < KC; c++) for (let i = 1; i < KN - 1; i++) { const h0 = KEYS[i][0] - KEYS[i - 1][0], h1 = KEYS[i + 1][0] - KEYS[i][0], d0 = (KEYS[i][c + 1] - KEYS[i - 1][c + 1]) / h0, d1 = (KEYS[i + 1][c + 1] - KEYS[i][c + 1]) / h1; KT[i * KC + c] = d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); }
  function keys(t) { t = cl(t, 0, KEYS[KN - 1][0]); let i = 0; while (i < KN - 2 && KEYS[i + 1][0] < t) i++; const a = KEYS[i], b = KEYS[i + 1], h = b[0] - a[0], s = (t - a[0]) / h, s2 = s * s, s3 = s2 * s; for (let c = 0; c < KC; c++) NOW[c] = (2 * s3 - 3 * s2 + 1) * a[c + 1] + (s3 - 2 * s2 + s) * h * KT[i * KC + c] + (3 * s2 - 2 * s3) * b[c + 1] + (s3 - s2) * h * KT[(i + 1) * KC + c]; AT[0] = H.side * NOW[0]; AT[1] = NOW[1]; AT[2] = NOW[2]; return AT; }
  function world(B, j, O, p, o, out, q) { const m = j * 16, x = p[o] - O[j * 3], y = p[o + 1] - O[j * 3 + 1], z = p[o + 2] - O[j * 3 + 2]; out[q] = B[m] * x + B[m + 4] * y + B[m + 8] * z + B[m + 12]; out[q + 1] = B[m + 1] * x + B[m + 5] * y + B[m + 9] * z + B[m + 13]; out[q + 2] = B[m + 2] * x + B[m + 6] * y + B[m + 10] * z + B[m + 14]; }
  /* the hand holds: every guide runs from its place on her head to the hand, what is longer hangs from there */
  const V3 = new Float32Array(3);
  function hold(k, st, B, u, dt) {
    const w = sm(.05, .24, u) * (1 - sm(.88, .985, u)); if (w <= 0) return; const { G, N } = k.M, x = st.x, v = st.v, sc = st.sc || 1, f = 1 - Math.pow(1 - w, dt * 60);
    for (let g = 0; g < G; g++) {
      const o = g * N * 3, e = (g / (G - 1) - .5) * .030 * sc, tx = H.grip[0] + e * B[16], ty = H.grip[1] + e * B[17] - Math.abs(e) * .3, tz = H.grip[2] + e * B[18], L = hypot(tx - x[o], ty - x[o + 1], tz - x[o + 2]); let s = 0; const nx = B[2 * 16 + 12], nz = B[2 * 16 + 14];
      for (let i = 1; i < N; i++) { s += k.z.len[g * N + i] * sc; if (s > L * 1.12) break; const t = min(1, s / (L * 1.02)), q = o + i * 3; V3[0] = mix(x[o], tx, t); V3[1] = mix(x[o + 1], ty, t) + .012 * sin(PI * t); V3[2] = mix(x[o + 2], tz, t); const r = hypot(V3[0] - nx, V3[2] - nz) || 1e-4, R0 = .082 * sc; if (r < R0) { V3[0] = nx + (V3[0] - nx) / r * R0; V3[2] = nz + (V3[2] - nz) / r * R0; }   /* round the neck */
        for (let c = 0; c < 3; c++) { const d = (V3[c] - x[q + c]) * f; x[q + c] += d; v[q + c] = mix(v[q + c], d / max(dt, 1 / 60), .5 * w); } }
    }
  }

  /* ---------- the wind ---------- */
  const where = () => T.walk ? T.walk.spot : T.at;
  function air(now, film) { const i = W && W.live ? min(W.shot, H.blow.length - 1) : 0, g0 = T.gust(now), lvl = film ? i > 0 ? mix(H.blow[max(0, i - 1)], H.blow[i], i === 1 ? .35 + .65 * sm(0, 1.6, W.t) : 1) : 1 : 0; H.wind = (3.4 + 8.6 * g0) * lvl; H.eff = H.wind * H.wind / 7.2; H.g0 = g0 * lvl; return H.eff; }   /* what HAIR16 calls wind pushes in proportion; air pushes with the square */
  const mine = B => { const p = T.live ? where() : P; return p && Math.abs(B[44] - p.x) + Math.abs(B[46] - p.z) < 2.5; };
  { const was = HAIR16.step; HAIR16.step = function (M, st, B, now, ax, ay, az, y) {
      const doors = HH.doorsWalk16 && HH.doorsWalk16.live, film = T.live && !(T.walk && T.walk.calm);
      if (!H.on || !(T.live || doors) || !M || !M.ok || !st || M.G !== 7 || M.N !== 6 || !mine(B)) { if (st && st.herHair16) { st.herHair16 = false; st.fan = st.sun = null; st.wind = false; HAIR16.reset(st); } return was.apply(this, arguments); }
      try {
        const k = kit(M), n = k.M.G * k.M.N, u = H.u = doors ? 1 : H.u, t = T.hold != null ? T.hold : now, eff = air(t, film), dx = cos(T.AIRDIR), dz = sin(T.AIRDIR), over = u > 0; st.herHair16 = true; H.st = T.hair = st;
        const Q = over ? k.z : k.m; if (over) comb(k, u); { const s = 1 + .13 * cl(eff / 14, 0, 1) * (1 - sm(.1, .4, u)) + (over ? .10 * sm(.2, .8, u) : 0); for (let i = 0; i < n; i++) Q.len[i] = M.len[i] * s; }   /* pulled, its waves straighten and it is a little longer */
        if (film) { ax = dx * eff; az = dz * eff; ay = eff * (.16 + .10 * sin(.9 * t)); }
        /* after a cut to her walking, the hair is on its way with her already: standing still in the air it was left behind and whipped after her */
        if (CUTAT[3] && now > st.t + .001) { CUTAT[3] = 0;   /* not in the picture of the cut itself, where she may be drawn twice */ const q = cl(now - st.t, 0, .07), X = B[44] - CUTAT[0], Y = B[45] - CUTAT[1], Z = B[46] - CUTAT[2]; if (q > .001 && hypot(X, Y, Z) < .3) for (let i = 0; i < n; i++) { const o = i * 3; st.x[o] += X; st.x[o + 1] += Y; st.x[o + 2] += Z; st.v[o] += X / q; st.v[o + 1] += Y / q; st.v[o + 2] += Z / q; } }
        const t0 = st.t, r0 = st.resets; was.call(this, Q, st, B, now, ax, ay, az, y); let dt = st.resets === r0 ? cl(now - t0, 0, .07) : 0;
        if (st.resets !== r0 && (film || over)) { for (let i = 1; i <= 26; i++) { was.call(this, Q, st, B, now + i / 15, ax * (.8 + .2 * sin(i * .5)), ay, az * (.8 + .2 * sin(i * .5)), y); if (film) flutter(st, eff, t + i / 15, 1 / 15, dx, dz); } st.t = now; CUTAT[0] = B[44]; CUTAT[1] = B[45]; CUTAT[2] = B[46]; CUTAT[3] = 1; }   /* a cut: the wind has been blowing all the time */
        if (film) flutter(st, eff * (1 - .8 * sm(.1, .4, u)), t, dt, dx, dz); if (H.tau != null) { world(B, 1, M.O, AT, 0, H.grip, 0); H.known = true; if (over && u < 1) hold(k, st, B, u, dt || 1 / 60); }
        const x = st.x, d = st.disp, rr = k.rr; for (let i = 0; i < n; i++) { const o = i * 3; world(B, 2, M.O, M.rest, o, rr, o); const b = i % M.N ? 1 : 0; d[o] = (x[o] - rr[o]) * b; d[o + 1] = (x[o + 1] - rr[o + 1]) * b; d[o + 2] = (x[o + 2] - rr[o + 2]) * b; }
        const blow = film && !over && T.LOOK.mood > 0; if (blow) { const f = cl(eff / 13, 0, 1.2); FAN[0] = .006 * f; FAN[1] = .010 * f; FAN[2] = .008 * f; FAN[3] = .008 * f; st.fan = FAN; } else st.fan = null; st.wind = blow;
        if (film && T.LOOK.mood > 0) { /* the sun behind her: head and back stand before it (055zzz6za, uSun and uTrunk) */ const D = L116.side && L116.st?.D || SUN0, dn = max(.2, B[45] - B[13]); SUNK[0] = D[0]; SUNK[1] = D[1]; SUNK[2] = D[2]; SUNK[3] = T.LOOK.mood; SUNK[4] = (B[12] - B[44]) / dn; SUNK[5] = (B[14] - B[46]) / dn; SUNK[6] = st.sc || 1; st.sun = SUNK; } else st.sun = null;
        return st;
      } catch (e) { H.err = String(e && e.stack || e).slice(0, 400); H.on = false; return was.apply(this, arguments); } }; }
  /* no gust is even: waves run down the locks, neighbours nearly together */
  function flutter(st, eff, t, dt, dx, dz) {
    if (!(dt > 0) || eff < .2) return; const v = st.v, G = 7, N = 6;
    for (let g = 0; g < G; g++) for (let i = 1; i < N; i++) { const o = (g * N + i) * 3, s = i / (N - 1), a = eff * s * dt, q = .62 * sin(5.2 * s - 5.3 * t + g * .45) + .38 * sin(9.1 * s - 8.7 * t + g * .8 + 1), p = .6 * sin(4.3 * s - 4.1 * t + g * .6 + 2) + .3 * sin(8 * s - 7.3 * t - g * .5); v[o + 1] += a * 1.05 * q; v[o] -= a * .9 * p * dz; v[o + 2] += a * .9 * p * dx; }
  }

  /* ---------- her hand ---------- */
  const HANDS = H.hand = SM.place({ at: [.2, .9, 0], el: [.9, .3, .1], pn: [-1, 0, 0], b: .25, shape: 'half' }), START = H.start = .40; H.long = KEYS[KN - 1][0]; H.tau = null; H.known = false;
  const turn = (o, x, y, z, a) => { const c = cos(a), n = sin(a); o[0] = x * c - z * n; o[1] = y; o[2] = x * n + z * c; };
  /* t: seconds into the picture in which she stands; base: where her feet are on the island; face: which way the pose was set; yaw: how far the pose has turned her; q: her right hand (SUPPERMAT16) */
  H.sweep = (t, base, face, yaw, q) => {
    const e = t - START; if (e <= 0 || e >= H.long) { H.tau = null; H.known = false; H.u = e >= H.long ? 1 : 0; return 0; }
    H.tau = e; keys(e); H.u = cl(NOW[10], 0, 1); if (!H.known) return 0;   /* where that is on the island is known from the picture before */
    const w = sm(0, .24, e) * (1 - sm(H.long - .52, H.long - .02, e)), S = .85, s = H.side, cf = cos(face), sf = sin(face), X = H.grip[0] - base.x, Y = H.grip[1] - base.y, Z = H.grip[2] - base.z;
    HANDS.at[0] = (cf * X - sf * Z) / S * s; HANDS.at[1] = Y / S; HANDS.at[2] = (sf * X + cf * Z) / S; turn(HANDS.el, NOW[3], NOW[4], NOW[5], -yaw); turn(HANDS.pn, NOW[6], NOW[7], NOW[8], -yaw); if (s < 0) { HANDS.el[0] *= -1; HANDS.pn[0] *= -1; }
    HANDS.b = NOW[9]; HANDS.shape = e > .9 && e < 3.3 ? 'half' : 'limp'; SM.into(q, 1, HANDS); q.w = w; return w;
  };
  /* the head bows and leans away while the fingers gather, lets the lock pass, and comes up as the hand slides down */
  H.head = A => { const e = H.tau; if (e == null) return; const k = sm(.55, 1.15, e) * (1 - sm(2.15, 3.15, e)), g = sm(1.6, 2.2, e) * (1 - sm(2.5, 3.5, e)); A.H1[0] += H.nod * k; A.H1[2] += H.side * (.15 * k + .05 * g); A.H1[1] += H.side * (.10 * k - .16 * g); A.T1[2] += H.side * .035 * k; A.T1[1] -= H.side * .05 * k; }; H.nod = .24;
  H.reset = () => { H.u = 0; H.tau = null; H.known = false; };
  return H;
})();
/* ===================== [HER HAIR IN THE OPENING 16] END ===================== */
