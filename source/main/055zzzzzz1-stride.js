/* ===================== [STRIDE v1.0] BEGIN · claudeA · how people walk and run =====================
   Jessie, 23 Dec 2026: "I want you to really level up the walking and the running". Agreed with Jessie the same day: feet that
   lock to the ground and match it, a stride that follows the real speed, hips that rise, sway and turn, and proper starts and
   stops.

   What was wrong (measured in the character lab, docs/MOVEMENT.md): the thighs swung on one sine at every speed, the planted
   foot was only half held, a runner never left the ground, bent 25 to 30 degrees forward and took the same stride at a jog as
   at a sprint, the hands stayed in front of the hips, and a long skirt cut the leg's swing to 55 percent while the body kept
   its speed, so the feet slid.

   How it works now
   - One stride is solved ahead of time as a table (BAKE16) for 13 stride lengths, walking and running, bare feet, shoes and
     boots. Walking rides over the standing leg with Jessie's own knee curve (IMG_2423); running is a bounce with real flight
     time. The stride's length and cadence come from the speed and the leg's length, by one law for every size of body.
   - A foot that lands is pinned to that spot of ground and stays there. The hips move over it, the leg is solved to reach it
     (two bones, exactly), the foot rolls from heel to toe, and it lies along the slope or the step it stands on. The hips come
     down when a foot is lower than the body, and the next foot looks at the ground it is about to land on.
   - Setting off, the foot that is further back goes first. Stopping, the foot in the air comes down beside the other, and
     stray feet step back under the body. Turning on the spot is the same small steps.
   - Hips, shoulders, arms and lean are written for the new stride. Moods, limps, loads, jumps, crouches and fights still have
     the last word: this writes the legs only when nothing else has.
   - Footfalls drive the step sound, the footprints and the first-person view, so all of them land on the same frame.
   Bodies beyond 24 m use the tables without the ground solve. Nothing is allocated per frame.
   Research and sources: docs/MOVEMENT.md. Test: tests/stride.cjs. Settings > Walk > Classic brings the old walk back. */
HH.stride16 = (() => {
  'use strict';
  /* === BAKE16 BEGIN === (pure maths: tests/stride.cjs runs this text on its own)
     One stride as tables, in units of the standing hip height, indexed by normalised stride length and by phase g (0 = this
     foot lands). Columns: 0 thigh, 1 shin, 2 foot pitch in the world (toes up +), 3 toe bend, 4 hip height, 5 how far the
     roll of the foot has carried the ankle ahead of the spot it landed on, 6 ankle height, 7 on the ground. */
  const ST16 = { NP: 96, NC: 8, NS: 13, l1: .454, l2: .469, hA: .077, heel: .054, hb: .129, hB: .024, tip: .200, leg: .978, g: 9.81, lo: [.30, 1.60], hi: [2.00, 4.20], tab: {} };
  /* Jessie's own knee through a walking stride (IMG_2423, 20 keys from heel contact) */
  const ST16_KNEE = [.09, .18, .25, .22, .16, .11, .08, .07, .09, .14, .23, .38, .59, .81, .94, .87, .68, .44, .23, .11];
  /* the swing, as shares of the way from toe-off to landing (walk), and as angles for a jog and for a sprint (run) */
  const ST16_WU = [0, .13, .26, .38, .51, .64, .77, .90, 1], ST16_WT = [0, .25, .53, .76, .92, 1.03, 1.08, 1.06, 1];
  const ST16_WK = [[.13, .81], [.26, .94], [.38, .87], [.51, .68], [.64, .44], [.77, .23], [.90, .12]];
  const ST16_RU = [0, .11, .28, .46, .64, .82, 1], ST16_RT = [[0, 0], [-.35, -.47], [-.02, .12], [.42, .66], [.66, 1.10], [.60, .90], [0, 0]], ST16_RK = [[0, 0], [.74, .92], [1.36, 1.86], [1.70, 2.20], [1.30, 1.70], [.62, .78], [0, 0]];
  function st16S(a, b, x) { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
  function st16Key(K, g) { const n = K.length, x = (g - Math.floor(g)) * n, i = Math.floor(x), t = x - i, a = K[(i + n - 1) % n], b = K[i % n], c = K[(i + 1) % n], d = K[(i + 2) % n];
    return b + .5 * t * ((c - a) + t * ((2 * a - 5 * b + 4 * c - d) + t * (3 * (b - c) + d - a))); }
  /* a smooth curve through keys, with the slopes at the two ends given */
  function st16Spl(U, V, m0, m1, u) { const n = U.length; let i = 0; while (i < n - 2 && u > U[i + 1]) i++; const h = U[i + 1] - U[i], t = (u - U[i]) / h, sl = j => j <= 0 ? m0 : j >= n - 1 ? m1 : (V[j + 1] - V[j - 1]) / (U[j + 1] - U[j - 1]);
    const a = sl(i) * h, b = sl(i + 1) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * V[i] + (t3 - 2 * t2 + t) * a + (3 * t2 - 2 * t3) * V[i + 1] + (t3 - t2) * b; }
  /* speed and cadence. A walker lengthens the step with the root of the speed; a runner lengthens it more and more slowly and
     only then steps faster. */
  function st16Share(v) { return Math.max(.30, Math.min(1.10, Math.sqrt(Math.max(0, v) / 1.7))); }
  function st16RunAmt(v) { return st16S(2.10, 2.50, v); }   /* people change to a run where speed squared over (g x leg) is about one half, whatever their size */
  function st16Stride(v, reach) { const w = st16RunAmt(v); return 2 * reach * st16Share(v) * (1 - w) + (w > 0 ? 4.528 * (1 - Math.exp(-v / 4.707)) * (reach / .851) * w : 0); }
  /* the speed a normalised stride belongs to on the reference adult, for contact times */
  function st16WalkV(s) { return 1.7 * (s / 1.736) ** 2; }
  function st16RunV(s) { return -4.707 * Math.log(Math.max(.05, 1 - s * .978 / 4.528)); }
  function st16Duty(run, s) { return run ? Math.max(.225, .40 - .018 * st16RunV(s)) : Math.max(.57, Math.min(.66, .66 - .0197 * s * s)); }
  /* the foot through its contact. Flat ankle at 0; gives the ankle's shift forward and height, foot pitch and toe bend: heel
     first (it turns on the heel), flat, heel rise (it turns on the ball, toes flat), then off the tip of the toes. */
  const ST16_F = { dx: 0, y: 0, pitch: 0, toe: 0 };
  function st16Foot(land, rise, tip, F) { const G = ST16; F = F || ST16_F;
    if (rise > 0 || tip > 0) { const l = G.tip - G.hb, h = G.hA - G.hB; F.dx = l * (1 - Math.cos(tip)) + G.hB * Math.sin(tip) + G.hb * (1 - Math.cos(rise)) + h * Math.sin(rise); F.y = l * Math.sin(tip) + G.hB * Math.cos(tip) + G.hb * Math.sin(rise) + h * Math.cos(rise); F.pitch = -rise; F.toe = rise - tip; }
    else if (land >= 0) { F.dx = G.heel * (Math.cos(land) - 1) - G.hA * Math.sin(land); F.y = G.heel * Math.sin(land) + G.hA * Math.cos(land); F.pitch = land; F.toe = land * .5; }
    else { const a = -land, h = G.hA - G.hB; F.dx = G.hb * (1 - Math.cos(a)) + h * Math.sin(a); F.y = G.hB + G.hb * Math.sin(a) + h * Math.cos(a); F.pitch = land; F.toe = a; }
    return F; }
  function st16Leg(k) { const a = ST16.l1, b = ST16.l2; return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(k)); }
  /* hip to ankle (x ahead, down): thigh and shin angles; the knee eases into its limit instead of snapping straight */
  const ST16_IK = [0, 0];
  function st16IK(x, down) { const a = ST16.l1, b = ST16.l2, max = (a + b) * .9992, soft = (a + b) * .990; let d = Math.hypot(x, down); if (d > soft) d = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft)));
    const k = Math.PI - Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b)))), al = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
    ST16_IK[0] = Math.atan2(x, down) + al; ST16_IK[1] = -k; return ST16_IK; }
  /* how far the lowest part of the sole is above the ground for an ankle height, foot pitch and toe bend */
  function st16Clear(y, f, t) { const G = ST16, B = y + G.hb * Math.sin(f) - (G.hA - G.hB) * Math.cos(f); return Math.min(B - G.hB, B + (G.tip - G.hb) * Math.sin(f + t) - G.hB * Math.cos(f + t), y - G.heel * Math.sin(f) - G.hA * Math.cos(f)); }
  /* how one contact rolls: landing pitch, when it is flat, when the heel lifts, how far it goes up on the ball and the tip.
     shoe 0 bare, 1 shoes, 2 boots: bare feet land flatter (on the ball when running); a stiff sole bends less at the ball and
     goes over its tip instead. */
  function st16Roll(run, q, shoe, R) { R = R || {}; R.stiff = shoe === 2 ? .5 : shoe ? .28 : 0;
    if (run) { R.land = shoe ? .19 - .22 * q : .02 - .16 * q; R.flat = .22; R.lift = .44 - .10 * q; R.rise = .98 + .24 * q; R.tip = .52; R.pw = 1.6; }
    else { R.land = (shoe ? .20 : .12) + .19 * q; R.flat = .13; R.lift = .58 - .12 * q; R.rise = .80 + .42 * q; R.tip = .50 + .50 * q; R.pw = 2.3; }
    return R; }
  function st16At(R, xc, s, beta, g, F) { const u = g / beta, r = Math.max(0, (u - R.lift) / (1 - R.lift)), rise = R.rise * Math.pow(r, R.pw); st16Foot(rise > 0 ? 0 : R.land * (1 - st16S(0, R.flat, u)), rise, Math.max(R.tip * Math.pow(Math.max(0, (u - .82) / .18), 1.5), R.stiff * rise), F); return xc - s * g + (F || ST16_F).dx; }
  function st16Reach(run, s, beta) { return run ? (.27 + .055 * Math.min(1, Math.max(0, (s - 2.2) / 1.6))) * s * beta : .228 * s; }
  function st16Quick(run, s) { return run ? Math.max(0, Math.min(1, (st16RunV(s) - 2.6) / 6.2)) : Math.max(0, Math.min(1, st16WalkV(s) / 2.3)); }
  function st16Bake(run, s, shoe) {
    const G = ST16, N = G.NP, C = G.NC, out = new Float32Array(N * C), beta = st16Duty(run, s), v = run ? st16RunV(s) : st16WalkV(s), T = s * G.leg / v, q = st16Quick(run, s), R = st16Roll(run, q, shoe), xc = st16Reach(run, s, beta), F = ST16_F;
    const H = new Float64Array(N);
    if (!run) {
      /* walking: the hips rise and fall once a step, lowest just after the heel lands and highest over the standing leg, by as
         much as measured walkers do (27 mm at .7 m/s, 48 mm at 1.6 on a full-size adult), and never higher than both planted legs can
         reach. The standing knee then comes out close to Jessie's own (ST16_KNEE). */
      const half = Math.max(.004, .028 + (s - 1.117) * .0375) / 2, w = i => half * Math.cos(4 * Math.PI * (i / N - .025)); let m = .9975 - half;
      for (let i = 0; i < N; i++) for (let f = 0; f < 2; f++) { const g = (i / N + f * .5) % 1; if (g > beta) continue;
        const x0 = st16At(R, xc, s, beta, g), x = Math.sign(x0) * Math.max(0, Math.abs(x0) - .010), d = st16Leg(g < .25 ? .08 : .10 + .30 * st16S(.84, 1, g / beta)); m = Math.min(m, F.y + Math.sqrt(Math.max(.01, d * d - x * x)) + w(i)); }
      for (let i = 0; i < N; i++) H[i] = m - w(i);
    } else {
      /* running is a bounce: the flight is a free fall, and the leg gives and drives so that height and vertical speed join up
         at landing and at toe-off */
      const tc = beta * T, tf = (.5 - beta) * T, x0 = st16At(R, xc, s, beta, 0), d0 = st16Leg(.28 + .08 * q), hc = F.y + Math.sqrt(d0 * d0 - x0 * x0), x1 = st16At(R, xc, s, beta, beta), d1 = st16Leg(.40 - .05 * q), gn = G.g / G.leg;
      const ho = Math.min(F.y + Math.sqrt(Math.max(.05, d1 * d1 - x1 * x1)), hc + .026), vo = (hc - ho) / tf + gn * tf / 2, vd = vo - gn * tf;
      for (let i = 0; i < N; i++) { const g = (i / N) % .5; if (g <= beta) { const u = g / beta, u2 = u * u, u3 = u2 * u; H[i] = (2 * u3 - 3 * u2 + 1) * hc + (u3 - 2 * u2 + u) * vd * tc + (3 * u2 - 2 * u3) * ho + (u3 - u2) * vo * tc; } else { const t = (g - beta) * T; H[i] = ho + vo * t - gn * t * t / 2; } }
    }
    const hip = g => st16Key(H, g), st = g => { const x = st16At(R, xc, s, beta, g), k = st16IK(x, hip(g) - F.y); return [k[0], k[1]]; }, lim = (x, a, b) => Math.max(a, Math.min(b, x));
    /* the swing leaves and meets the stance with the same angles and close to the same turning speed */
    const e = .004, W = 1 - beta, a0 = st(beta), a0b = st(beta - e), a1 = st(0), a1b = st(e), mT0 = (a0[0] - a0b[0]) / e * W, mK0 = -(a0[1] - a0b[1]) / e * W, mT1 = (a1b[0] - a1[0]) / e * W, mK1 = -(a1b[1] - a1[1]) / e * W;
    const U = run ? ST16_RU : ST16_WU, n = U.length, VT = new Array(n), VK = new Array(n);
    for (let j = 0; j < n; j++) { if (run) { VT[j] = ST16_RT[j][0] + (ST16_RT[j][1] - ST16_RT[j][0]) * q; VK[j] = ST16_RK[j][0] + (ST16_RK[j][1] - ST16_RK[j][0]) * q; } else { VT[j] = a0[0] + (a1[0] - a0[0]) * ST16_WT[j]; if (j > 0 && j < n - 1) VK[j] = .05 + (ST16_WK[j - 1][1] - .05) * (.86 + .24 * q); } }
    VT[0] = a0[0]; VT[n - 1] = a1[0]; VK[0] = -a0[1]; VK[n - 1] = -a1[1];
    if (!run) { VK[n - 2] = Math.max(VK[n - 2], -a1[1] * .92); VK[n - 3] = Math.max(VK[n - 3], -a1[1] * .95 + .06); }   /* the knee arrives at the angle it lands with */
    st16At(R, xc, s, beta, beta); const fp0 = F.pitch, tb0 = F.toe; st16At(R, xc, s, beta, 0); const fp1 = F.pitch, tb1 = F.toe, r0 = fp0 - a0[0] - a0[1], r1 = fp1 - a1[0] - a1[1], mid = run ? .10 : .12;
    for (let i = 0; i < N; i++) { const g = i / N, o = i * C; let th, sh, fp, toe, x, y, dx = 0, w = 1;
      if (g <= beta) { x = st16At(R, xc, s, beta, g); dx = F.dx; const k = st16IK(x, hip(g) - F.y); th = k[0]; sh = k[1]; fp = F.pitch; toe = F.toe; y = F.y; }
      else { const u = (g - beta) / W; w = 0; th = st16Spl(U, VT, lim(mT0, -1, 2.6), run ? lim(mT1 * .85, -3, .6) : lim(mT1, -1.2, .6), u); sh = -Math.max(.05, st16Spl(U, VK, lim(mK0, 0, 6), lim(mK1, -1, 1.6), u));
        /* the foot leaves pointed, comes level to clear the ground, and reaches with the toes a little up */
        fp = th + sh + (u < .36 ? r0 + (mid - r0) * st16S(0, .36, u) : mid + (r1 - mid) * st16S(.6, 1, u)); toe = tb0 * (1 - st16S(0, .24, u)) + .14 * st16S(.1, .4, u) * (1 - st16S(.7, 1, u)) + tb1 * st16S(.6, 1, u);
        x = G.l1 * Math.sin(th) + G.l2 * Math.sin(th + sh); y = hip(g) - G.l1 * Math.cos(th) - G.l2 * Math.cos(th + sh);
        /* never drag: lift the ankle where the sole would come closer than a finger's width */
        const c = st16Clear(y, fp, toe), need = .016 * st16S(0, .16, u) * (1 - st16S(.86, 1, u)), z = need - c; if (z > -.02) { const up = z <= -.02 ? 0 : (z + .02) * (z + .02) / .08 * (z < .02 ? 1 : 0) + (z >= .02 ? z : 0); y += up; const k = st16IK(x, hip(g) - y); th = k[0]; sh = k[1]; } }
      out[o] = th; out[o + 1] = sh; out[o + 2] = fp; out[o + 3] = toe; out[o + 4] = hip(g); out[o + 5] = dx; out[o + 6] = y; out[o + 7] = w; }
    return out;
  }
  /* === BAKE16 END === */

  /* ---------- small things ---------- */
  const { sin, cos, abs, max, min, sqrt, exp, floor, ceil, atan, atan2, acos, asin, PI } = Math, TAU = PI * 2;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = st16S, lerp = (a, b, k) => a + (b - a) * k, frac = x => x - floor(x);
  const wrapA = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
  const now = () => performance.now() / 1000;
  const CFG = { low: 1, on: 1, near: 24, prints: 1, sound: 1, view: 1, ease: 1, vary: 1 };
  const API = { cfg: CFG, err: null, errs: 0, ground: null, stats: { full: 0, far: 0, pass: 0, steps: 0, settles: 0, starts: 0, resets: 0 } };
  const live = () => CFG.on && S.walk119 !== false;
  function fail(e) { API.errs++; if (!API.err) { API.err = String(e && e.stack || e); try { logErr(e && e.message, 'stride16'); } catch (_) {} } }

  /* ---------- speed and stride: one law ---------- */
  /* Metres covered by a stride (two steps) at a speed. People are drawn at 85 percent of life size (HSC) and 7 percent slimmer, so
     what counts is the leg as it is drawn: reach here is .851 for a full-size adult and about .67 for a drawn one. Bodies of
     different size are compared at the speed over the root of leg length, so a child breaks into a run sooner and takes quicker
     steps. For a drawn man that gives 3.8 steps a second at a jog and 5.6 at a sprint: Jessie's reference clips have 3.85 and 5.5. */
  const K0 = gait104StrideK, REF_R = .851;
  function scaled(v, R) { return v / sqrt((R || REF_R) / REF_R); }
  function strideM(v, R) { const k = (R || REF_R) / REF_R; return k * max(.2, st16Stride(v / sqrt(k), REF_R)); }
  function legsOf(R) { return (R || REF_R) / REF_R * ST16.leg; }   /* the drawn leg a reach stands for */
  function reachOf(dn, o, sc) {
    let leg = .93, nat = !!(o && o.native63); try { leg = bodyDims(dn, (o && o.age104) || 30).legLen - .02 || leg; } catch (_) {} try { nat = nat || !!manner98Profile(dn, o || {}).native; } catch (_) {}
    return REF_R * leg * sc * .93 / ST16.leg * min(1.06, (WALKS[dn.walk] || WALKS.normal)[0] || 1) * (nat ? .94 : 1);
  }
  /* Callers that give no leg length (the tame animals, 011; Ralena's walk, 055zzzl) keep the old law. */
  gait104StrideK = function (spd, reach) { return live() && reach > 0 ? TAU / strideM(max(0, spd || 0), reach) : K0(spd, reach); };

  /* ---------- the tables, baked when first needed (about a millisecond each) ---------- */
  const TABS = new Array(256).fill(null), LO = ST16.lo, HI = ST16.hi, NS1 = ST16.NS - 1, NP = ST16.NP, NC = ST16.NC;
  function tab(run, i, shoe) { const k = run * 128 + i * 4 + shoe; return TABS[k] || (TABS[k] = st16Bake(run, LO[run] + (HI[run] - LO[run]) * i / NS1, shoe)); }
  let A0 = null, A1 = null, B0 = null, B1 = null, qa0 = 1, qa1 = 0, qb0 = 0, qb1 = 0;
  const SM = new Float64Array(NC), SN = new Float64Array(NC);
  function pick(F) {
    const s = F.s, r = F.r, sh = F.shoe; qa0 = qa1 = qb0 = qb1 = 0;
    if (r < 1) { const x = clamp((s - LO[0]) / (HI[0] - LO[0]), 0, 1) * NS1, i = min(NS1 - 1, x | 0), t = x - i; A0 = tab(0, i, sh); A1 = tab(0, i + 1, sh); qa0 = (1 - r) * (1 - t); qa1 = (1 - r) * t; }
    if (r > 0) { const x = clamp((s - LO[1]) / (HI[1] - LO[1]), 0, 1) * NS1, i = min(NS1 - 1, x | 0), t = x - i; B0 = tab(1, i, sh); B1 = tab(1, i + 1, sh); qb0 = r * (1 - t); qb1 = r * t; }
  }
  /* the row of the picked tables at a share of the stride */
  function sample(g, out) {
    const x = frac(g) * NP, i = x | 0, t = x - i, a = (i % NP) * NC, b = ((i + 1) % NP) * NC;
    for (let c = 0; c < NC; c++) { let v = 0; if (qa0 + qa1 > 0) v += qa0 * (A0[a + c] + (A0[b + c] - A0[a + c]) * t) + qa1 * (A1[a + c] + (A1[b + c] - A1[a + c]) * t); if (qb0 + qb1 > 0) v += qb0 * (B0[a + c] + (B0[b + c] - B0[a + c]) * t) + qb1 * (B1[a + c] + (B1[b + c] - B1[a + c]) * t); out[c] = v; }
  }

  /* ---------- the body's measurements, from the joints the rig really uses ---------- */
  const RECS = new Map();
  const O0 = rig97Origins;
  function recOf(uid, D) {
    let R = uid != null ? RECS.get(uid) : null;
    if (R && R.H === D.H && R.legLen === D.legLen && R.thigh === D.thigh && R.fa === D.fa && R.shX === D.shX && R.hipX0 === D.hipX && R.lm === !!D.lisunaMesh && R.am === !!D.alvaroMesh) return R;
    const O = rigOrigins(D), d = (a, b) => Math.hypot(O[a][0] - O[b][0], O[a][1] - O[b][1], O[a][2] - O[b][2]), hy = O[7][1] - O[0][1];
    R = { H: D.H, legLen: D.legLen, thigh: D.thigh, fa: D.fa, shX: D.shX, hipX0: D.hipX, lm: !!D.lisunaMesh, am: !!D.alvaroMesh, O, hy, leg: D.legLen + hy, ank: max(.03, D.legLen + O[22][1] - O[0][1]),
      fb: O[22][2] - O[23][2], fh: O[22][1] - O[23][1], l1: d(7, 8), l2: d(8, 22), hipX: (abs(O[7][0]) + abs(O[9][0])) / 2, room: armSpace16(D, O), K: D.H / 1.75, old: D.elder || 0, wide: ss(.108, .132, (D.waH || .1) / D.H) };
    if (uid != null) { if (RECS.size > 500) RECS.clear(); RECS.set(uid, R); }
    return R;
  }

  /* ---------- the toes bend at the ball of the foot ----------
     The toe joint sat 6 cm ahead of the ankle, in the middle of the foot, so a rising heel broke the sole in half. The ball is
     about two thirds of the way along (12 cm ahead on a 1.75 m body). The two leads' own meshes already have it there. */
  const BALL = .119;
  function rigOrigins(D) { const O = O0(D); if (O && D && !D.lisunaMesh && !D.alvaroMesh && O[23]) { const K = D.H / 1.75; O[23][1] = O[25][1] = .023 * K; O[23][2] = O[25][2] = -BALL * K; } return O; }
  /* People with a model of their own (PEOPLE16, 055zzz7b) carry the joints their mesh was bound to in the model's file, from before
     the ball: bones that bend at one place and a skin that bends at another drew their toes 5 cm under the floor. Some were also
     bound to a body whose ankles sat 11 to 14 mm lower than the ones they are drawn on, and floated by as much. So the feet's joints
     in the file (ankles and toes) go where the living rig has them, once per model, before anything is cut to them: the sandals of
     055zzz7d read the same list. A model exported with these joints is left as it is. */
  let taken = null, takenBy = null, posed = null;   /* the model about to be drawn, whose it is, and the body it is drawn on */
  function feetJoints(e, D) {
    const J = e.J, O = rigOrigins(D), g = typeof GARB16 !== 'undefined' ? GARB16.sets.get('model:' + e.name) : null; e.O16 = e.O; e.leg16 = D.legLen; e.H16 = D.H;
    for (let i = 22; i < 26; i++) for (let c = 1; c < 3; c++) { const v = O[i][c]; e.O[i * 3 + c] = v; if (J && J.origins[i]) J.origins[i][c] = v; if (g && g.O) g.O[i * 3 + c] = v; }
  }
  if (typeof PEOPLE16 !== 'undefined' && PEOPLE16.take) {
    const old = PEOPLE16.take; PEOPLE16.take = function (dn) { const e = old.apply(this, arguments); taken = e || null; takenBy = dn; return e; };
    HH.on('drawHumanMesh:after', function (dn) {
      const e = taken, D = posed; if (!e || takenBy !== dn || !D || !e.O) return; taken = null;
      if (e.O16 !== e.O || e.leg16 !== D.legLen || e.H16 !== D.H) try { feetJoints(e, D); } catch (x) { e.O16 = e.O; e.leg16 = D.legLen; e.H16 = D.H; fail(x); }
    }, { id: 'stride16:feet-of-models', owner: 'claudeA', order: 900004 });
  }
  let inRig = 0, rigUid = null;
  rig97Origins = function (D) { if (inRig && rigUid != null) { const R = recOf(rigUid, D); return R.O; } return rigOrigins.call(this, D); };
  { const old = rig97PickBone; rig97PickBone = function (b, p, D) { const r = old.apply(this, arguments); if (D && (r === 22 || r === 23 || r === 24 || r === 25)) return p[2] < -BALL * D.H / 1.75 ? (r < 24 ? 23 : 25) : (r < 24 ? 22 : 24); return r; }; }
  { const old = rig97BlendOf; rig97BlendOf = function (nb, p, D, bOld) {
      if (nb >= 22 && nb <= 25 && D) { const K = D.H / 1.75, L = nb < 24, z = -p[2] / K, w = ss(.075, .155, z);   /* 0 behind the ball, 1 ahead of it */
        if (nb === 23 || nb === 25) return [L ? 22 : 24, 1 - w];
        if (z > .078) return [L ? 23 : 25, w];
        const sh = D.shin - .055 * K; return [L ? 8 : 10, ss(-sh - .042 * K, -sh + .012, p[1])];   /* the top of the foot goes over into the shin */ }
      return old.apply(this, arguments); }; }

  /* ---------- the ground under a foot ---------- */
  /* for others: the walk's phase as the old code asks for it (they multiplied the old distance count by 1.8), and a limp. side: 1 the right leg is hurt, -1 the left; k: how badly, 0 to 1.
     A hurt leg is stood on for less time and set down nearer; the hips dip over it (write). */
  API.phase = () => live() ? P.bob || 0 : (P.bob || 0) * 1.8;
  API.limp = (o, side, k) => { const g = 1 - .35 * clamp(k, 0, 1); if (side > 0) { o.gR = min(o.gR ?? 1, g); } else { o.gL = min(o.gL ?? 1, g); o.gR = 1; } };
  API.on = live;
  function gy(x, z, fb) { const g = API.ground ? API.ground(x, z, fb) : rig97GroundY(x, z, fb); return g == null || abs(g - fb) > .92 ? fb : g; }

  /* ---------- one person's stride ---------- */
  const PIN = 0, SWING = 1, SETTLE = 2, GONE = 3, PEOPLE = new Map(), NCH = 18;
  function newFoot() { return { mode: GONE, g: 0, g0: 0, t0: 0, T: .3, px: 0, py: 0, pz: 0, pyaw: 0, pf: 0, ps: 0, tl: 0, oy: 0, ny: 0, of: 0, os: 0, sx: 0, sy: 0, sz: 0, syaw: 0,
    ax: 0, ay: 0, az: 0, ayaw: 0, ap: 0, at: 0, rx: 0, ry: 0, rz: 0, rp: 0, tx: 0, ty: 0, tz: 0, tp: 0, tr: 0, tt: 0, tyaw: 0, th: 0, sh: 0, c: 1, land: 0, lx: 0, lh: 0, lift: 0, wx: 0, wz: 0, bump: 0, fresh: 0, gp: 0, u: 0, rest: 0, gu: .5, k: 0, bad: 0, sp: 0, dx: 0, dy: 0, dz: 0, dp: 0, sd: 1, n: 0, va: 0, vb: 0, vt: 0, vc: 0, wa: 0, wb: 0, qa: 0, qb: 0, npf: 0, nps: 0, nd: 0, plx: 0, plz: 0, pa: 0, pb: 0, hold: 0, uo: 0, eg: 0, dv: 0, E: new Float32Array(9), up: 0, tc: 0, rr: 0, ar: 0, sr: 0, po: 0, lean: 0, kn: 0, plan: 0, al: 0 }; }
  function newF(uid) { return { uid, x: 0, y: 0, z: 0, t: -9, d: 0, v: 0, vx: 0, vz: 0, w: 0, r: 0, q: 0, m: 0, ph: 0, s: 1, S: 1, U: 1, V: 1, beta: .6, xc: .2, back: 0, ax: 0, az: -1, tx: 0, tz: -1, yaw: 0, sx: 1, sy: 1, sz: 1,
    step: 1, gl: 1, gr: 1, uneven: 0, moving: 0, was: 0, still: 0, pal: 0, grade: 0, tread: 0, tm: 0, air: 0, off: 0, offV: 0, lastY: 0, mx: 0, mz: 0, drop: 0, dropV: 0, hip: 1, slope: 0, near: 0, again: 0, dt: 0, hold: 0, print: 0, set: 0, tAnk: -9, old: 0, shoe: 0, dress: 0, R: .851, fem: 0, own: 0, hw: 0, toe: 0, stag: 0, arm: 1, arm0: 1, n1: 0, n2: 0, u: 0, w0: 0, ph0: 0, br: 0, v0: 0, ux: 0, uz: 0, vm: 0, wh: 0, whv: 0, wa: 0, wav: 0, wg: 0, ws: 0, wsv: 0, pen: 0, penv: 0, lat: 0, hl: 0, hs: 0, hx: 0, hz: 0, lead: 0, up: 0, inc: 0, cross: 0, low: 0, hipY: 0, hipOn: 0, tn: 0, tv: 0, yaw1: 0, rough: 0, rise: 0, riseV: 0, E: new Float32Array(NCH * 4), eT: -9, L: newFoot(), Q: newFoot() }; }
  /* The same person can be drawn in two places in one frame (a portrait, a reflection). Each place keeps its own feet. */
  function find(uid, x, y, z, t) {
    let list = PEOPLE.get(uid); if (!list) { if (PEOPLE.size > 300) for (const [k, l] of PEOPLE) if (t - l[0].t > 10) PEOPLE.delete(k); PEOPLE.set(uid, list = [newF(uid)]); own(list[0]); return list[0]; }
    let best = null, bd = 9; for (let i = 0; i < list.length; i++) { const F = list[i], d = (F.x - x) * (F.x - x) + (F.z - z) * (F.z - z); if (d < bd && abs(F.y - y) < 3) { bd = d; best = F; } }
    if (best) return best;
    let last = list[0], old = list[0]; for (const F of list) { if (F.t > last.t) last = F; if (F.t < old.t) old = F; }
    let F = old; if (list.length < 3 && t - old.t < 1) list.push(F = newF(uid));
    if (F !== last && t - last.t < .3) carry(F, last); else if (F === last && t - last.t >= .3) F.t = -9;
    move(F, x - F.x, y - F.y, z - F.z); F.hold = 1; return F;
  }
  function carry(F, G) { const L = F.L, Q = F.Q; for (const k in G) if (k !== 'L' && k !== 'Q' && k !== 'E') F[k] = G[k]; F.E.set(G.E); for (const k in L) if (k !== 'E') { L[k] = G.L[k]; Q[k] = G.Q[k]; } L.E.set(G.L.E); Q.E.set(G.Q.E); }
  function move(F, dx, dy, dz) { F.x += dx; F.y += dy; F.z += dz; F.lastY += dy; moveFoot(F.L, dx, dy, dz); moveFoot(F.Q, dx, dy, dz); }
  function moveFoot(f, dx, dy, dz) { f.px += dx; f.pz += dz; f.py += dy; f.ax += dx; f.ay += dy; f.az += dz; f.sx += dx; f.sy += dy; f.sz += dz; f.oy += dy; f.ny += dy; f.wx += dx; f.wz += dz; }
  /* how this one person differs: step width, toe-out, which foot rests forward, how much the arms swing */
  function own(F) { const h = i => { const x = sin((+F.uid || String(F.uid).length * 7.3) * 12.9898 + i * 78.233) * 43758.5453; return x - floor(x); }; F.hw = .92 + .18 * h(1); F.toe = .07 + .10 * h(2); F.stag = (h(3) - .5) * .09; F.arm = F.arm0 = .9 + .2 * h(4); F.u = h(5) * 20; }

  /* what the base pose is given while one of these people is posed (static: read and written in place) */
  const CUR = { F: null, R: null, D: null, dn: null, pass: 0, rag: 0 };
  const UP = { py: 0, pr: 0, cy: 0, cr: 0, cw: 0, q: 0, C: 0 }, PEL = { yaw: 0, roll: 0 }, ARM = { la: 0, ra: 0, lf: 0, rf: 0 };
  const LG = [0, 0, 0, 0], FT = [0, 0, 0, 0, 0, 0], PL0 = [0, 0];

  /* ---------- the player's own clock ----------
     Runs with the player's real travel, body drawn or not, so the feet, the step sound, the prints and the first-person view keep
     one time. */
  const PG = { ph: PI / 2, v: 0, moving: 0, side: 0, air: 0, t: -9, R: .68, set: 0, falls: 0, lastFall: 0, amp: 0, uneven: 0, w0: 0 };
  API.player = PG;
  const mine = o => !!(o.player63 || o.chase16);
  function onFoot() {
    if (!live() || P.riding || P.flying || P.dead || P.headWater || bmOn) return false;
    try { if (SW119.swim || (PK119.a && !PK119.a.walk16)) return false; } catch (_) {}
    try { if (typeof riding === 'function' && riding()) return false; } catch (_) {}
    try { if (CRAWLRIG16.live()) return false; } catch (_) {}   /* on hands and knees there are no footfalls, no shoe prints and no walking eye */
    return true;
  }
  function fall(side, d) {   /* a foot of the player's comes down */
    PG.falls++; PG.lastFall = side; const sp = hypot2(P.vx || 0, P.vz || 0); if (sp < .25) return;
    if (CFG.sound) sfx.step();
    if (CFG.prints && !P.inWater && !IN.on) { const third = typeof thirdPerson63 === 'function' && thirdPerson63() && BR119.bodyYaw != null, yaw = third ? BR119.bodyYaw : P.yaw, r = st16RunAmt(scaled(PG.v, PG.R)), U = legsOf(PG.R), s = strideM(PG.v, PG.R) / U;
      const xc = ((1 - r) * st16Reach(0, s, .6) + r * st16Reach(1, s, st16Duty(1, s))) * U, hw = lerp(.046, .024, r) * (side ? 1 : -1), k = 1 / (sp || 1);
      print('P', P.x + P.vx * k * xc + cos(yaw) * hw, P.z + P.vz * k * xc - sin(yaw) * hw, yaw + (side ? -.1 : .1), 1); }
  }
  function hypot2(a, b) { return sqrt(a * a + b * b); }
  function clock(dt, x0, z0) {
    if (!(dt > 0)) return; const t = now(), foot = onFoot();
    if (!foot) { PG.v = 0; PG.w0 = 0; PG.moving = 0; PG.t = -9; P.bobY16 = undefined; return; }
    const d = hypot2(P.x - x0, P.z - z0), sp = d > 3 ? 0 : min(d / dt, 14), id = playerDNA()?.uid, T = id != null ? GAIT104_T.get(id) : null;
    if (T && T.R0) PG.R = T.R; else if (!PG.set) { PG.set = 1; PG.R = reachOf(playerDNA(), { age104: FAM.age }, HSC); } PG.t = t; PG.v += (sp - PG.v) * (1 - exp(-dt * 14)); PG.air = P.onGround ? 0 : PG.air + dt;
    const low = P.onGround ? stanceWeight16(!!CB.crouch, t) : 0, was = PG.moving; PG.moving = PG.v > (was ? .09 : .16) ? 1 : 0;
    if (PG.moving && !was) { PG.side ^= 1; PG.ph = PI / 2 + TAU * (floor(PG.ph / TAU) + 1 + .70 - PG.side * .5); }   /* set off with the other foot; the drawn body may choose better (startOff) */
    if (PG.moving && d < 3 && PG.air < .09) {
      const K = CFG.low ? gait104StrideK(PG.v, PG.R) : lerp(gait104StrideK(PG.v, PG.R), K0(PG.v, PG.R), low), a = (PG.ph - PI / 2) / TAU, made = d * K; PG.w0 = max(made / dt, PG.w0 * exp(-dt * 1.6)); PG.ph += max(made, was ? .8 * PG.w0 * dt : 0); const b = (PG.ph - PI / 2) / TAU;   /* a leg in the air comes down in its own time, however quickly the body stops: the last steps get short and stay quick */
      if (floor(b) > floor(a)) fall(0, d); if (floor(b + .5 + PG.uneven) > floor(a + .5 + PG.uneven)) fall(1, d);
    }
    if (!PG.moving) PG.w0 = 0;
    if (P.onGround || d > 0) P.stepD = 0; P.bob = PG.ph;
    /* the eye rises over the standing leg once a step: lowest just after the foot lands (.07 of the stride walking, .17 running) */
    const r = st16RunAmt(scaled(PG.v, PG.R)), w = ss(.1, .9, PG.v) * (PG.air > .09 ? 0 : 1), h = (r > 0 ? lerp(.011, lerp(.014, .012, ss(4.4, 8.8, PG.v)), r) : .011) * w * (1 - .5 * low);
    PG.amp += (h - PG.amp) * (1 - exp(-dt * 10)); P.bobY16 = CFG.view ? -PG.amp * cos(2 * (PG.ph - PI / 2 - TAU * lerp(.07, .17, r))) : undefined;
  }
  { const old = updatePlayer; updatePlayer = function (dt) {
      const x0 = P.x, z0 = P.z; if (onFoot()) P.stepD = 0;
      const r = old.apply(this, arguments); try { clock(+dt || 0, x0, z0); } catch (e) { fail(e); } return r; }; }

  /* ---------- the knee-high step, at the pace she walks ----------
     A bank or a step between .28 and .72 m stops the walk, and then 040 lifts the body onto it by itself: over a metre in .35 s, however slowly one walked. Lisuna, strolling home, darted (29 Dec 2026, work sheet 73).
     Who steps up or over something while walking keeps the length of the step and gets slower, the more so the higher it is (docs/MOVEMENT.md, "One step up, in the middle of a walk"). So it takes as long as the way does at the speed they came with; up to .46 m
     the walking legs do it, foot by foot on the ground that is there, and above that 040's own lifted knee, in the same slower time. Whoever comes running still goes up as before. Only for Lisuna on her own feet: everybody else who is played climbs a step as ever (after 1.14.55 nothing about moving changes for all at once). */
  const UP16 = new Float64Array(11), UPX = [0, 0];
  const WALKUP = { path(u, p) { const L = p.d + .38, q = clamp(u, 0, 1) * 10, i = min(9, floor(q)); UPX[0] = L * clamp(u, 0, 1); UPX[1] = lerp(UP16[i], UP16[i + 1], q - i); return UPX; } };
  function walkUp(a, v) {
    const p = a.p, L = p.d + .38, sp = clamp(v, .9, 3) * (1 - .6 * clamp(p.H, 0, .72)); if (v > 2.8 || L / sp <= a.dur) return; a.dur = L / sp; if (p.H > .46 || !onFootNow()) return;
    let b = 0; for (let i = 0; i <= 10; i++) { let h = 0; for (let k = -1; k <= 1; k++) { const x = L * i / 10 + k * .16; h = max(h, gy(p.x + p.fx * x, p.z + p.fz * x, p.y + p.H * .5) - p.y); } b = max(b, min(p.H, h)); UP16[i] = b; }   /* a body is carried by the highest ground under it */
    UP16[0] = 0; UP16[10] = p.H; let was = 0; for (let n = 0; n < 2; n++) { was = UP16[0]; for (let i = 1; i < 10; i++) { const w = UP16[i]; UP16[i] = (was + 2 * w + UP16[i + 1]) / 4; was = w; } }
    a.M = WALKUP; a.walk16 = sp;
  }
  function onFootNow() { return !(P.inWater || P.headWater || P.riding || P.flying || CB.crouch); }
  { const old = pk119Start; pk119Start = function (kind, p) { let her = false; try { her = kind === 'step' && !!HH.effort16 && HH.effort16.on(); } catch (_) {} const v = PG.v, r = old.apply(this, arguments); try { const a = PK119.a; if (r && her && a && a.kind === 'step' && a.p === p && live()) walkUp(a, v); } catch (e) { fail(e); } return r; }; }
  { const old = pk119Tick; pk119Tick = function () { const a = PK119.a, r = old.apply(this, arguments); if (a && a.walk16) { P.onGround = true; P.vx = a.p.fx * a.walk16; P.vz = a.p.fz * a.walk16; } return r; }; }
  { const old = pk119Pose; pk119Pose = function () { return PK119.a && PK119.a.walk16 ? false : old.apply(this, arguments); }; }

  /* every other body: the phase follows the ground really covered; long skirts and hurt legs take shorter steps */
  { const old = gait104Track; gait104Track = function (dn, x, z, t, anim, mvf, opts) {
      const id = dn && dn.uid != null ? dn.uid : null, T0 = id != null ? GAIT104_T.get(id) : null, px = T0 ? T0.x : 0, pz = T0 ? T0.z : 0, pt = T0 ? T0.t : -9, pp = T0 ? T0.ph : 0;
      const T = old.apply(this, arguments); if (!T || !live()) return T;
      const sc = ((opts && opts.scale) || 1) * (opts && opts._hsc ? 1 : HSC); if (!T.R0 || abs(sc - T.sc) > .012) { T.sc = sc; T.R0 = reachOf(dn, opts, sc); }
      { const l = PEOPLE.get(id); T.R = T.R0 * (l ? l[0].step : 1); }
      if (opts && mine(opts) && t - PG.t < .25) T.ph = PG.ph;
      else if (T0) { const dt = t - pt; if (dt > 1e-4 && dt <= .25) { const d = hypot2(x - px, z - pz); if (d <= 3) T.ph = pp + d * gait104StrideK(T.spd, T.R); } }
      return T; }; }
  /* turn the clock this body walks by */
  function nudge(F, o, by) {
    if (mine(o) && now() - PG.t < .25) PG.ph += by;
    else if (o.walkActor11410 && !o.walkActor11410._force) o.walkActor11410.anim = (o.walkActor11410.anim || 0) + by;
    const T = GAIT104_T.get(F.uid); if (T) T.ph += by; F.ph += by;
  }

  /* ---------- one frame of one person's stride ---------- */
  function advance(F, R, base, dn, anim, mvf, t, o) {
    const x = base[12], y = base[13], z = base[14], T = now(), dt = T - F.t;
    F.sx = hypot2(base[0], base[2]) || 1; F.sy = abs(base[5]) || 1; F.sz = hypot2(base[8], base[10]) || 1; F.yaw = atan2(base[8], base[10]);
    F.near = (x - camEx) * (x - camEx) + (z - camEz) * (z - camEz) < CFG.near * CFG.near ? 1 : 0;
    if (dt < .0035 && dt >= 0 && F.w === F.w) { F.again = 1; F.d = 0; F.dt = 0; pick(F); return; }   /* drawn again in the same frame */
    F.again = 0; const fresh = !(dt > 0 && dt < .3), act = o.walkActor11410, me = mine(o);
    const dx = fresh ? 0 : x - F.x, dz = fresh ? 0 : z - F.z, d = hypot2(dx, dz), inst = fresh ? 0 : d / dt, fx = -base[8] / F.sz, fz = -base[10] / F.sz;
    if (fresh) { API.stats.resets++; F.L.mode = F.Q.mode = GONE; F.tAnk = -9; F.off = F.offV = 0; F.drop = F.dropV = 0; F.air = 0; F.tm = 0; F.moving = 0; F.m = mvf || 0; F.lastY = y; const v0 = (mvf || 0) > .05 ? (o.spd || 0) : 0; F.vx = fx * v0; F.vz = fz * v0; F.v = v0; }
    F.pal = o.pale ? 1 : 0; F.t = T; F.x = x; F.z = z; F.y = y; F.wet = HH.wading16 && F.near ? HH.wading16.at(F.uid, x, y, z, me) : 0; F.d = d; F.dt = fresh ? 0 : dt; F.mx = dx; F.mz = dz;
    /* standing on something that moves (a deck, a cart): the feet go with it */
    if (!fresh && (mvf || 0) <= .03 && inst > .5 && F.v < .4) { moveFoot(F.L, dx, 0, dz); moveFoot(F.Q, dx, 0, dz); }
    else if (!fresh && !F.hold) { const k = 1 - exp(-dt * 11); F.vx += (dx / dt - F.vx) * k; F.vz += (dz / dt - F.vz) * k; }
    F.hold = 0;
    /* walking on the spot (a preview, a scene that moves the ground instead): no pins, the table alone */
    F.tm = inst < .05 && (mvf || 0) > .1 && (o.spd || 0) > .25 ? F.tm + (fresh ? 1 : dt) : 0; F.tread = (act && act._force) || F.tm > .15 ? 1 : 0;
    F.v = F.tread ? F.v + ((o.spd || 0) - F.v) * (fresh ? 1 : 1 - exp(-dt * 8)) : hypot2(F.vx, F.vz);
    F.still = !fresh && inst < .06 && !F.tread ? F.still + dt : 0;
    F.m += ((mvf || 0) - F.m) * (fresh || F.tread ? 1 : 1 - exp(-dt * 10));
    F.air = (me ? !P.onGround : act ? act.onGround === false : false) ? F.air + (fresh ? 0 : dt) : 0;
    /* a step up or down in the body's height is spread over a few frames; a slope is followed at once */
    { const j = y - F.lastY, ok = F.air > 0 || fresh ? 0 : 1; F.lastY = y; if (ok && abs(j) > .04 + .9 * d) F.off = clamp(F.off - j, -.6, .6); else if (!ok) F.off = F.offV = 0; if (!fresh && F.off) { const n = ceil(dt / .02), h = dt / n; for (let i = 0; i < n; i++) { F.offV += (-196 * F.off - 28 * F.offV) * h; F.off += F.offV * h; } } if (abs(F.off) < .0005 && abs(F.offV) < .01) F.off = F.offV = 0; }
    /* pace */
    const G = GAIT104_T.get(F.uid); F.R = (G && G.R0 && G.R) || REF_R * R.leg * F.sz / ST16.leg * F.step;
    const was = F.was = F.moving; F.moving = F.tread || (F.v > (was ? .09 : .16) && F.still < .045 && (mvf || 0) + F.m > .012) ? 1 : 0;
    { const to = !CFG.low || o.fight || o.carry63 || F.air > .24 ? 0 : API.lowOf ? API.lowOf(dn, o) || 0 : me && !P.inWater && !P.dead ? stand16(T) : 0; F.low = fresh ? to : F.low + clamp(to - F.low, -5 * dt, 5 * dt); }   /* on rough ground and in a low run she is off it for a moment: that is no reason to stand up */
    const ve = scaled(F.v, F.R); F.w = ss(.05, .42, F.v); { const to = st16RunAmt(ve), most = fresh ? 1 : dt * 5; F.r += clamp(to - F.r, -most, most); } F.q = clamp((ve - 3) / 5.8, 0, 1); F.U = R.leg * F.sz; F.V = R.leg * F.sy; F.S = strideM(F.v, F.R); F.s = F.S / F.U;
    F.beta = (F.r < 1 ? (1 - F.r) * st16Duty(0, F.s) : 0) + (F.r > 0 ? F.r * st16Duty(1, F.s) : 0); F.xc = (F.r < 1 ? (1 - F.r) * st16Reach(0, F.s, F.beta) : 0) + (F.r > 0 ? F.r * st16Reach(1, F.s, st16Duty(1, F.s)) : 0);
    if (fresh || F.tread) F.br = 0; else F.br += (clamp((F.v0 - F.v) / dt / 9, -.6, 1) - F.br) * (1 - exp(-dt * 10)); F.v0 = F.v; F.xc += F.br * .11 * (F.back ? -1 : 1);   /* slowing down, the foot is set down further ahead to brake with; speeding up, under the body */
    weight(F, R, o, fresh || F.tread || F.air > .08 ? 0 : dt, dx, dz, fx, fz);
    F.shoe = o.shoes1411 === 'boots' ? 2 : o.shoes1411 === 'shoes' ? 1 : 0; F.fem = wk119Fem(dn) ? 1 : 0;
    /* which way the feet travel: along the real motion; moving backwards runs the stride in reverse */
    if (F.v > .12 && !F.tread) { const c = (F.vx * fx + F.vz * fz) / F.v; F.back = F.back ? (c < .1 ? 1 : 0) : (c < -.35 ? 1 : 0); F.tx = F.vx / F.v; F.tz = F.vz / F.v; } else if (!F.moving || F.tread) { F.tx = fx; F.tz = fz; F.back = 0; }
    F.ax = F.back ? -F.tx : F.tx; F.az = F.back ? -F.tz : F.tz;
    if (me && T - PG.t < .25) F.ph = PG.ph; else if (fresh || (mvf || 0) > .02) F.ph = anim || 0;   /* standing, the caller goes back to another count: the hips would jump sideways as somebody stops */
    if (fresh || !F.moving || F.tread) F.w0 = 0;
    else if (!me) { const made = max(0, wrapA(F.ph - F.ph0)); F.w0 = min(max(made / dt, F.w0 * exp(-dt * 1.6)), 1.4 * TAU * max(F.v, .3) / max(.3, F.S)); /* never faster than legs go at this speed: setting off, the count jumps once, and that jump was kept up as a pace (feet that fluttered for half a second) */ if (F.was && made < .8 * F.w0 * dt) nudge(F, o, .8 * F.w0 * dt - made); }
    F.ph0 = F.ph;
    if (CFG.vary) { F.n1 = .6 * sin(F.ph * .173 + F.u) + .4 * sin(F.ph * .0791 + F.u * 2.3); F.n2 = .6 * sin(F.ph * .139 + F.u * 1.7) + .4 * sin(F.ph * .0617 + F.u * 3.1); F.arm = F.arm0 * (1 + .07 * F.n1) * (1 - .25 * R.old); }   /* over a few strides the arms and trunk swing a little more, then a little less */
    pick(F);
    if (!F.near || F.tread || F.air > .08) { F.L.mode = F.Q.mode = GONE; F.tAnk = -9; return; }
    if (F.moving && !was && !fresh) startOff(F, o);
    const g = (F.ph - PI / 2) / TAU; footStep(F, R, F.L, 0, frac(g), T, fresh ? 0 : dt, F.Q); footStep(F, R, F.Q, 1, frac(g + .5 + F.uneven), T, fresh ? 0 : dt, F.L);
    slopeOf(F, fresh ? 1 : dt); land(F, fresh ? 0 : dt);
  }
  /* Weight. A body that speeds up tips the way it is going, one that brakes tips back, one that takes a curve tips into it: the line from the feet
     through its weight leans by atan(a / g) [S, docs/MOVEMENT.md]. The hips go first and the trunk a moment later; loose arms hang back, swing past
     and settle at their own beat (.97 times the root of the height, in seconds). The game starts and stops people harder than legs can, so the lean
     ends at what a strong runner shows. */
  function weight(F, R, o, dt, dx, dz, fx, fz) {
    if (!(dt > 0)) { F.vm = F.v; F.ux = F.vx; F.uz = F.vz; F.wh = F.whv = F.wa = F.wav = F.wg = F.ws = F.wsv = F.pen = F.penv = F.lat = F.hl = F.hs = F.hx = F.hz = 0; return; }
    const e = (1 - exp(-dt * 24)) / dt, ax = (dx / dt - F.ux) * e, az = (dz / dt - F.uz) * e, on = ax * fx + az * fz, sd = az * fx - ax * fz, k = (S.reduce ? .5 : 1) * (o.work ? .6 : 1), side = lerp(.12, .36, F.r); F.vm = max(F.v, F.vm * exp(-dt * 2.5)); F.ux += ax * dt; F.uz += az * dt;
    const to = k * clamp(atan(on / 9.81), -.05 - .23 * ss(.9, 5, F.vm), .05 + .19 * ss(1.1, 4.2, F.v)); F.wg += (k * clamp(atan(sd / 9.81), -side, side) - F.wg) * (1 - exp(-dt * 9));
    const n = ceil(dt / .02), h = dt / n, w = TAU / (.97 * sqrt(R.H * F.sy)), push = w * w * .55 * clamp(on, -5, 5) / 9.81;
    for (let i = 0; i < n; i++) { F.whv += (324 * (to - F.wh) - 36 * F.whv) * h; F.wh += F.whv * h; F.wav += (196 * (F.wh - F.wa) - 20 * F.wav) * h; F.wa += F.wav * h; F.wsv += (100 * (F.wg - F.ws) - 18 * F.wsv) * h; F.ws += F.wsv * h; F.penv -= (w * w * F.pen + push + .5 * w * F.penv) * h; F.pen += F.penv * h; }
    F.hl = .30 * F.wh * F.V; F.hs = .5 * F.ws * F.V; F.lat = -F.hs; F.hx = fx * F.hl - fz * F.hs; F.hz = fz * F.hl + fx * F.hs;   /* the hips move over the feet; in a curve the feet also land a little outside it */
  }
  /* arms that hold nothing hang from a body that has just changed its pace */
  function loose(F, A, o) { const p = F.pen * (1 - .55 * F.r); if (abs(p) < .002 || o.talk || !free1(o)) return; const e = p > 0 ? .5 * p : .2 * p, st = o.paleCaptureWrists && o.paleCaptureWrists.ka, l = st ? 1 - st[0] : 1, r = st ? 1 - st[1] : 1; A.la += p * l; A.ra += p * r; A.lf = max(.09, A.lf + e * l); A.rf = max(.09, A.rf + e * r); }
  function slopeOf(F, dt) { const a = F.L.mode === PIN ? F.L.pf : F.Q.pf, b = F.Q.mode === PIN ? F.Q.pf : F.L.pf; F.slope += (clamp((a + b) / 2, -.55, .55) - F.slope) * min(1, dt * 5); }
  /* THE LIE OF THE LAND under this walk (Jessie, 29 Dec 2026, of the walk home: "her walking style does look a little weird. Considering she's going, like, uphill ... the different directions
     that she walks, maybe try to, like, have the stride be according to that"). What people do on a slope: Leroux, Fung & Barbeau 2002 [S, docs/MOVEMENT.md]; how much of it here is [G].
     inc: rise over run of the way she goes, from the step her foot is taking now, so the trunk is ready when the foot comes down. cross: how much higher the ground is on her right.
     Up: trunk and hips tip forward, shorter steps, the foot lifted clear, the leg set down bent. Down: the trunk comes back, knees soft and hips low, short braking steps, eyes on the ground.
     Across: hips follow the ground a little, the trunk stays upright, feet wider apart. tn: how fast she turns: the head is there first, then the shoulders, then the hips. */
  function land(F, dt) {
    if (!(dt > 0)) { F.inc = F.up = F.cross = F.tn = F.tv = F.rough = 0; F.yaw1 = F.yaw; return; }
    const want = F.moving ? clamp(F.up, -.6, .6) * (F.back ? -1 : 1) : 0, c = F.L.mode === PIN ? F.Q.mode === PIN ? (F.L.ps + F.Q.ps) / 2 : F.L.ps : F.Q.mode === PIN ? F.Q.ps : F.cross, n = ceil(dt / .02), h = dt / n;
    const w = clamp(wrapA(F.yaw - F.yaw1) / dt, -3.2, 3.2) * F.w; F.yaw1 = F.yaw;
    F.inc += (want - F.inc) * (1 - exp(-dt * 6.5)); F.cross += (c - F.cross) * (1 - exp(-dt * 4)); for (let i = 0; i < n; i++) { F.tv += (64 * (w - F.tn) - 16 * F.tv) * h; F.tn += F.tv * h; }
    F.rough = F.w * min(1, 1.6 * abs(F.inc) + 1.8 * abs(F.cross));
  }
  /* the foot further back takes the first step */
  function startOff(F, o) {
    API.stats.starts++; const L = F.L, Q = F.Q, a = (L.px - Q.px) * F.tx + (L.pz - Q.pz) * F.tz; if (L.mode === GONE || Q.mode === GONE) return;
    const side = abs(a) < .025 ? (F.lead ^= 1) : a < 0 ? 0 : 1, want = PI / 2 + TAU * (.70 - side * .5); F.lead = side; nudge(F, o, wrapA(want - F.ph));
  }
  function beta1(F, i) { return clamp(F.beta - .16 * max(0, 1 - (i ? F.gr : F.gl) / max(.3, (F.gl + F.gr) / 2)), .12, .75); }
  /* uphill the foot is set down further in front of the hips, and the weight comes up onto it after: the hip is more bent at the landing and the trunk leans over it [S] */
  function xl1(F, i) { return F.xc * (1 - .35 * max(0, 1 - (i ? F.gr : F.gl) / max(.3, (F.gl + F.gr) / 2))) + (F.back ? 0 : F.w * ((HILLX + (RUNUP - HILLX) * F.r) * ss(.05, .5, F.inc) + RUNDN * F.r * ss(.03, .32, -F.inc))); }
  const HILLX = .14, RUNUP = .12, RUNDN = -.10;
  function halfW(F, R) { const s = min(R.hipX * .92, .125 * R.K), g = lerp(lerp(.062, F.fem ? .052 : .058, ss(.4, 1.1, F.v)), .024, F.r) * R.leg / .978; return lerp(s, g + max(0, s * .78 - g) * F.low * (1 - .55 * F.r), F.w) * F.hw * F.sx * (1 + .30 * F.w * min(1, 1.6 * abs(F.inc)) - .30 * F.w * min(1, 2 * abs(F.cross)) + (.30 * R.wide + .18 * R.old + F.pal * .58 * (1 - .45 * F.r)) * F.w); }   /* heavy people walk about 30 percent wider, old ones a little */
  /* ---------- A LEG AND THE HILL ----------
     Jessie, 29 Dec 2026, of a picture of the walk home: "her leg is going through the hill. Realistically, a human leg would kind of like bend to like the left and it would kind of shift their weight
     and they would walk a little bit differently", then "look at the skeleton. Look at how collision would work". Measured before (her own skin against the ground, tools in tests/legs-and-ground.cjs): up to
     78 mm of her foot in the earth on the way home, a quarter of the time. The foot swung level and was turned to the ground after it had come down; nothing asked where the shin and the knee were.
     Now
     - sole: heel, ball and both edges ask the ground, and the foot lies on what they touch. foothold: where that would be an edge, a stone's side or the front of a step, the foot is set down a little
       further, nearer or to the side, as people do.
     - the foot is already turned to the ground it is coming down on, and what stands up between here and there (E) is known when it leaves the ground, so it goes over it in one line.
     - touch: no corner of the sole goes under the ground, whatever the plan was; the ankle goes up and hip and knee bend with it.
     - the ankle has a skeleton's limits [S, docs/MOVEMENT.md: about 15 degrees outwards (eversion), 30 inwards]: the foot on the uphill side cannot lie flat on a steep slope, it holds with its uphill edge.
     - low down the knees go out over the toes (kn), the thigh turned about the line from hip to ankle: straight ahead they would knock and the shins cross.
     Across a slope [S]: the uphill leg works shorter (hip and knee more bent), the downhill one longer, with the toes further down; the uphill foot turns out; the feet are closer together, the steps shorter. */
  const SO = { y: 0, pf: 0, ps: 0, e: 0 }, GS = new Float32Array(16), EVERT = .26, INVERT = .52;
  function sole(F, x, z, yaw, y) {
    const c = -sin(yaw), s = -cos(yaw), U = F.U, h = .054 * U, b = .140 * U, m = .08 * U, w = .052 * U, C = gy(x, z, y), H = gy(x - c * h, z - s * h, C), B = gy(x + c * b, z + s * b, C), R = gy(x + c * m - s * w, z + s * m + c * w, C), L = gy(x + c * m + s * w, z + s * m - c * w, C);
    let pf = (B - H) / (h + b), ps = (R - L) / (2 * w), e = 0; if (abs(pf) > .85) pf = 0; if (abs(ps) > .95) ps = 0;
    e = max(0, H - C + pf * h, B - C - pf * b, R - C - pf * m - ps * w, L - C - pf * m + ps * w); SO.y = C + min(e, .045); SO.pf = pf; SO.ps = ps;
    SO.e = e + .5 * min(.12, max(0, C - pf * h - H - .03, C + pf * b - B - .03)) + .05 * max(0, abs(ps) - .5) + min(.08, max(0, gy(x + c * .246 * U, z + s * .246 * U, C) - C - pf * .230 * U - .015)) + min(.03, max(0, gy(x - c * .09 * U, z - s * .09 * U, C) - C + pf * .09 * U - .03)); return SO;   /* e: how badly a foot stands here */
  }
  function landY(F, f, x, z, y) { sole(F, x, z, f.pyaw, y); f.py = SO.y; f.pf = SO.pf; f.ps = SO.ps; f.tl = F.t; const q = API.line ? API.line(x, z, y) : rig97GroundY(x, z, y); f.dv = q == null ? 0 : clamp(f.py - q, 0, .4); }
  /* where the foot in the air is going to stand: the place, its height and how the ground lies there */
  function plan(F, f, nx, nz, yaw, y) {
    foothold(F, f, nx, nz, yaw, y); const wx = nx + F.ax * f.wa + cos(F.yaw) * f.wb, wz = nz + F.az * f.wa - sin(F.yaw) * f.wb; sole(F, wx, wz, yaw, y); f.npf = SO.pf; f.nps = SO.ps; f.nd = SO.y - gy(wx, wz, y); f.plx = nx; f.plz = nz; f.pa = f.wa; f.pb = f.wb; f.hold = SO.e > .004 || abs(f.wa) + abs(f.wb) > 0 || abs(SO.pf) + abs(SO.ps) > .08 ? 1 : 0; return SO.y;
  }
  const TA = [0, -.05, .05, -.10, .10, -.15, .14], TB = [0, -.035, .035, -.07, .07];
  function foothold(F, f, nx, nz, yaw, y) {   /* wa, wb: how much further along and to the right it is set down */
    f.wa = f.wb = 0; if (sole(F, nx, nz, yaw, y).e < .012) return; const U = F.U, rx = cos(F.yaw), rz = -sin(F.yaw); let best = SO.e;
    for (let j = 0, nj = F.low > .1 ? 5 : 3; j < nj; j++) for (let i = 0; i < 7; i++) { if (!i && !j) continue; const a = TA[i] * U, b = TB[j] * U, q = sole(F, nx + F.ax * a + rx * b, nz + F.az * a + rz * b, yaw, y).e + .10 * abs(a) + .16 * abs(b); if (q < best - .003) { best = q; f.wa = a; f.wb = b; } }
  }
  /* what stands up above the straight line of the foot's way, from its heel to the tip of its toes, at nine places along it */
  function over(F, f, nx, nz) {
    const L = max(.05, hypot2(nx - f.wx, nz - f.wz)), dx = (nx - f.wx) / L, dz = (nz - f.wz) / L, a = -.06 * F.U, n = 13, st = (L + .30 * F.U) / (n - 1), k = (f.ny - f.oy) / L, E = f.E;
    for (let i = 0; i < n; i++) { const s = a + st * i, g = f.oy + k * s; GS[i] = gy(f.wx + dx * s, f.wz + dz * s, g) - g; }
    for (let i = 0; i < 9; i++) { const s = L * i / 8, i0 = max(0, floor((s - .06 * F.U - a) / st)), i1 = min(n - 1, ceil((s + .235 * F.U - a) / st)); let m = 0; for (let q = i0; q <= i1; q++) m = max(m, GS[q]); E[i] = min(.5, m); }
  }
  /* RUNNING UPHILL (Jessie, 29 Dec 2026: "Are you able to translate the research you did on the footing on running as well?"). The foot comes down on its front half and the heel hangs in the air, higher
     and higher towards the push-off [S, docs/MOVEMENT.md: a shift from the heel to the front of the foot as the grade goes up]. a: how far the heel is turned up about the ball of the foot, u: share of the
     contact. Without it the leg was straight by half stance and the foot hung 24 mm over the slope. */
  const BL = [0, 0]; function foreUp(F, u) { return F.back ? 0 : F.r * F.w * ss(.04, .36, F.inc) * (.12 + .50 * ss(.12, .95, u)); }
  function ball(F, R, P, a) { const db = R.fb > .05 ? R.fb * F.sy : .135 * F.U, dh = R.fh > .02 ? R.fh * F.sy : .07 * F.U, c0 = cos(P), s0 = sin(P), c1 = cos(P + a), s1 = sin(P + a); BL[0] = db * (c0 - c1) + dh * (s1 - s0); BL[1] = db * (s1 - s0) + dh * (c1 - c0); }   /* P: how far the heel is up already */
  /* how much further the heel has to come up: the shin's lean over the foot, from the triangle of thigh, shin and the line from ankle to hip, less what an ankle gives with the knee bent and the weight on it (.60: 34
     degrees; under 30 counts as stiff, healthy people reach 8 to 52 [S, docs/RUNNING.md "Low down"]). P: how far the heel is up already */
  function heelUp(F, R, f, ax, ay, p, P) {
    const l1 = R.l1 * F.sy, l2 = R.l2 * F.sy, hy = F.lastY + F.hipY, h0 = (F.x + F.hx - ax) * F.ax + (F.z + F.hz - az0) * F.az; let a = 0;
    for (let n = 0; n < 4; n++) { ball(F, R, P, a); const dx = h0 - BL[0], dy = max(.05, hy - ay - BL[1] - BL[0] * f.pf), d = clamp(hypot2(dx, dy), .12, (l1 + l2) * .998), over = atan2(dx, dy) + acos(clamp((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d), -1, 1)) + p - a - .60; a = clamp(a + over * .8, 0, .95 - P); }
    return a;
  }
  let az0 = 0;
  const E1 = f => max(f.E[1], f.E[2], .7 * f.E[3]);
  function overAt(f, w) { const x = clamp(w, 0, 1) * 8, i = min(7, x | 0), t = x - i, E = f.E, a = max(E[i], .5 * E[max(0, i - 1)] + .5 * E[i + 1]), j = i + 1, b = max(E[j], .5 * E[i] + .5 * E[min(8, j + 1)]); return a + (b - a) * t * t * (3 - 2 * t); }
  /* how deep the sole would be in the ground with the ankle here (0: it is clear of it) */
  function touch(F, R, ax, ay, az, p, r, tt, yaw, gap) {
    const c = -sin(yaw), s = -cos(yaw), cp = cos(p), sp = sin(p), cr = cos(r), sr = sin(r), U = F.U, fx = c * cp, fy = sp, fz = s * cp, vx = -c * sp, vy = cp, vz = -s * sp, ux = vx * cr + s * sr, uy = vy * cr, uz = vz * cr - c * sr, wx = -s * cr + vx * sr, wy = vy * sr, wz = c * cr + vz * sr, k = R.ank * F.sy, w = .050 * U, h = .055 * U, b = .125 * U, q = .110 * U, ct = cos(p + tt), st = sin(p + tt);
    const ox = ax - ux * k, oy = ay - uy * k, oz = az - uz * k, bx = ox + fx * b, by = oy + fy * b, bz = oz + fz * b; let d = -1;
    d = max(d, gy(ox - fx * h, oz - fz * h, oy) - (oy - fy * h)); d = max(d, gy(ox + fx * .045 * U, oz + fz * .045 * U, oy) - (oy + fy * .045 * U)); d = max(d, gy(ox + fx * .09 * U, oz + fz * .09 * U, oy) - (oy + fy * .09 * U));   /* and under the arch: the edge of a stone */ d = max(d, gy(bx + wx * w, bz + wz * w, by) - (by + wy * w)); d = max(d, gy(bx - wx * w, bz - wz * w, by) - (by - wy * w)); d = max(d, gy(bx + c * ct * q, bz + s * ct * q, by) - (by + st * q));
    if (F.low > .1) { const v = .036 * U; for (let q = -1; q < 2; q += 2) for (let e = -.03; e < .08; e += .06) { const X = fx * e * U + wx * v * q, Y = fy * e * U + wy * v * q, Z = fz * e * U + wz * v * q; d = max(d, gy(ox + X, oz + Z, oy) - (oy + Y)); } }   /* low down the feet stand wider and turned out: both edges of the heel and the middle too */
    return max(0, d + gap);
  }
  /* the sole turned across as far as an ankle goes, counted from the shin above it */
  function across(f, r) { const e = (r - f.lean) * f.sd; return e > EVERT ? f.lean + f.sd * (EVERT + .3 * (1 - exp(-(e - EVERT) / .3)) * .3) : e < -INVERT ? f.lean - f.sd * INVERT : r; }
  /* the roll of a foot at a share of its contact: the same curves the tables were solved with */
  const RO = {}, FO = { dx: 0, y: 0, pitch: 0, toe: 0 }, FO2 = { dx: 0, y: 0, pitch: 0, toe: 0 };
  function roll(F, u) {
    const r = F.r; if (r < 1) st16At(st16Roll(0, st16Quick(0, F.s), F.shoe, RO), 0, 0, 1, u, FO);
    if (r > 0) { st16At(st16Roll(1, st16Quick(1, F.s), F.shoe, RO), 0, 0, 1, u, r < 1 ? FO2 : FO); if (r < 1) for (const k in FO) FO[k] += (FO2[k] - FO[k]) * r; }
  }
  /* low down the foot is not set down on its heel but nearly flat: the shin is upright there already, and it is quieter */
  function flat(F) { if (F.low > .01 && FO.pitch > 0) { const k = 1 - .8 * F.low; FO.y = ST16.hA + (FO.y - ST16.hA) * k; FO.dx *= k; FO.pitch *= k; FO.toe *= k; } }
  /* how far ahead of the hips the tables have this ankle at a share of its stride (the row is left in SN) */
  function tableX(F, g, beta) { const gt = g <= beta ? g / beta * F.beta : F.beta + (1 - F.beta) * (g - beta) / (1 - beta); sample(F.back ? F.beta - gt : gt, SN); return ST16.l1 * sin(SN[0]) + ST16.l2 * sin(SN[0] + SN[1]); }
  function footStep(F, R, f, i, g, T, dt, other) {
    const sd = i ? 1 : -1, x = F.x, z = F.z, y = F.lastY, rx = cos(F.yaw), rz = -sin(F.yaw), hw = halfW(F, R), beta = beta1(F, i), xl = xl1(F, i), U = F.U, V = F.V, ank = R.ank * F.sy, toe = (F.toe + .10 * F.low) * (1 - .5 * F.r) * -sd;
    const gsl = F.back ? beta : 0, landAt = xl - F.s * gsl;   /* where the foot comes down, ahead of the hips */
    const sg = (F.stag + (F.stag < 0 ? -.13 : .13) * F.low) * sd * R.K, hx = x + rx * sd * hw - sin(F.yaw) * sg, hz = z + rz * sd * hw - cos(F.yaw) * sg;   /* where it rests when standing */
    f.sd = sd; f.gp = f.g; let snap = 0;
    if (f.mode === GONE) {
      const known = T - F.tAnk < .3 && abs(f.ax - x) + abs(f.az - z) < 1.6; f.rx = f.ry = f.rz = f.rp = f.rr = f.tc = f.up = f.qa = f.qb = f.wa = f.wb = 0;
      if (F.moving && g > beta) { f.mode = SWING; f.g0 = known ? min(g, .93) : beta; f.oy = known ? gy(f.ax, f.az, y) : y; f.of = f.os = 0; f.ny = f.oy; f.syaw = known ? f.ayaw : F.yaw + toe; f.rest = 0; f.u = 0; f.gp = g; if (known) { f.sp = f.ap; f.sx = f.ax; f.sy = f.ay; f.sz = f.az; snap = 1; } else { f.dx = f.dy = f.dz = f.dp = f.dq = 0; f.fresh = 1; } }
      else { f.mode = PIN; f.pyaw = known ? f.ayaw : F.yaw + toe; if (known) { f.px = f.ax; f.pz = f.az; } else if (F.moving) { const k = landAt - (F.back ? -1 : 1) * F.s * g; f.px = x + F.ax * k * U + rx * sd * hw; f.pz = z + F.az * k * U + rz * sd * hw; } else { f.px = hx; f.pz = hz; } landY(F, f, f.px, f.pz, y); if (known) snap = 2; }
    } else if (F.moving) {
      if (f.mode === SETTLE) { if (g > beta) { lift(F, f, min(g, .9)); f.rest = 1; } else { f.mode = PIN; f.px = f.ax; f.pz = f.az; landY(F, f, f.px, f.pz, y); snap = 2; } snap = snap || 1; }
      else if (f.mode === PIN) {
        const along = ((f.px - x) * F.ax + (f.pz - z) * F.az) / U, behind = F.back ? along - xl : xl - F.s * beta - along;   /* how far the pinned foot is past the point where it should have left */
        if ((g >= beta && g < .985) || (behind > .10 && (other.mode === PIN || F.r > .5) && f.g > beta * .35) || behind > .42) { lift(F, f, g >= beta && g < beta + .09 ? beta : clamp(g, .02, .95)); f.rest = !F.was || F.v < .3 ? 1 : 0; snap = 1; }
      } else if (g < f.g - .05) {   /* the stride has come round: down it goes */
        f.mode = PIN; f.pyaw = F.yaw + toe + f.vt; { const k = (landAt - (F.back ? -1 : 1) * F.s * g) * U + f.va + f.qa, e = sd * (hw + f.vb) + F.lat + f.qb; f.px = x + F.ax * k + rx * e; f.pz = z + F.az * k + rz * e; } landY(F, f, f.px, f.pz, y); snap = f.u > .75 ? 3 : 2; API.stats.steps++;
        if (CFG.prints && F.print) printFoot(F, f); if (API.down) API.down(F, f);   /* down: who wants to hear it (her walk home, 055zzzzzzzo) */
      }
    } else {
      if (f.mode === SWING) { settle(f, T, hx, hz); snap = 1; }
      else if (f.mode === PIN) {
        /* a foot that rests too far from its place steps in: the one behind first, as people stop. One foot may stay ahead of the other. */
        const bad = astray(F, R, f.px - hx, f.pz - hz, f.pyaw - F.yaw - toe), o2 = other.mode === PIN ? astray(F, R, other.px - (x - rx * sd * hw), other.pz - (z - rz * sd * hw), other.pyaw - F.yaw + toe) : 0;
        f.bad = bad > 1 ? 1 : 0;
        if (bad > 1 && (other.mode !== SETTLE || T - other.t0 > other.T * .8) && other.mode !== SWING && bad >= o2) { settle(f, T, hx, hz); API.stats.settles++; snap = 1; }
        else if (T - f.tl > 1.5) landY(F, f, f.px, f.pz, y);
      }
    }
    f.g = g;
    /* where the ankle goes this frame */
    const kd = exp(-dt * 13); f.rx *= kd; f.ry *= kd; f.rz *= kd; f.rp *= kd; f.rr *= kd; let ax, ay, az, p, r, tt, yw, th, sh;
    if (f.mode === PIN) {
      const past = F.moving ? (xl - ((f.px - x) * F.ax + (f.pz - z) * F.az) / U) / max(.05, F.s * beta) : 0;   /* its share by where it stands under the body: the same as the phase at a steady pace, ahead of it when the pace drops */
      if (F.moving) { f.gu = clamp(F.back ? (beta - g) / beta : max(g / beta, min(past, .97)), 0, 1); f.k = F.w; } else if (!f.bad) f.k *= exp(-dt * 7);   /* stopped: a raised heel stays up until that foot steps in */
      const gu = f.gu, k = f.k; sample(gu * F.beta, SN); roll(F, gu); flat(F); const dxr = FO.dx * k * U, up = (FO.y - ST16.hA) * k * V + ank * sqrt(1 + f.pf * f.pf + f.ps * f.ps), c = -sin(f.pyaw), s = -cos(f.pyaw);
      ax = f.px + c * dxr; az = f.pz + s * dxr; ay = f.py + up + dxr * f.pf; p = FO.pitch * k + atan(f.pf); r = atan(f.ps * cos(p)); tt = FO.toe * k; yw = f.pyaw; th = SN[0] * k + .06 * (1 - k); sh = SN[1] * k - .12 * (1 - k);
      if (FO.pitch < 0 && R.fb > .05) {   /* the heel is up: this body's own ball of the foot is what stays on the ground (Mateo's ankle sits 4 cm higher over it than the tables' foot) */
        const a = -FO.pitch * k, q = 1 - cos(a), sa = sin(a), db = R.fb * F.sy - ST16.hb * U, dh = R.fh * F.sy - (ST16.hA - ST16.hB) * V, e = db * q + dh * sa; ax += c * e; az += s * e; ay += db * sa - dh * q + e * f.pf; }
      { const P = max(0, -FO.pitch * k), a = min(foreUp(F, gu) * k, max(0, .98 - P)); if (a > .004) { ball(F, R, P, a); ax += c * BL[0]; az += s * BL[0]; ay += BL[1] + BL[0] * f.pf; p -= a; tt += a; } }
      if (F.low > .02 && F.hipOn) {   /* low down the shin leans further than an ankle bends: the heel comes up and the body stands on the ball of that foot */
        az0 = az; const P = max(0, atan(f.pf) - p), a = min(1, F.low * 1.6) * heelUp(F, R, f, ax, ay, p, P); if (g < .08 || !F.moving) f.al = F.moving ? a : 0; if (a > .004) { ball(F, R, P, a); ax += c * BL[0]; az += s * BL[0]; ay += BL[1] + BL[0] * f.pf; p -= a; tt += a; } }
      f.c = F.moving ? 1 - ss(.80, .99, g / beta) : 1;
    } else if (f.mode === SWING) {
      const u = clamp((g - f.g0) / max(.04, 1 - f.g0), 0, 1), gt = F.beta + (1 - F.beta) * u; sample(F.back ? F.beta - gt : gt, SN); th = SN[0]; sh = SN[1];
      const lim = xl / max(.01, F.xc), xa = (ST16.l1 * sin(th) + ST16.l2 * sin(th + sh)) * lerp(1, lim, ss(.3, 1, u)), go = F.S * (1 - g), k = max(F.w, .5);
      const vk = ss(.05, .9, u), nl = sd * (hw + f.vb) + F.lat, n0 = x + F.tx * go + F.ax * (landAt * U + f.va) + rx * nl, n1 = z + F.tz * go + F.az * (landAt * U + f.va) + rz * nl, begin = snap === 1 || f.fresh, ny = F.yaw + toe + f.vt, m = 1 - ss(0, .82, u), M = ss(.30, .94, u); let ng = 0, re = 0;
      if (begin) { ng = plan(F, f, n0, n1, ny, y); f.qa = f.wa; f.qb = f.wb; } else if (dt && u < .72 && hypot2(n0 - f.plx, n1 - f.plz) > .06 * U) { plan(F, f, n0, n1, ny, y); f.plan = 1; }
      if (f.hold) { const a = f.plx - n0, b = f.plz - n1; f.wa = f.pa + clamp(a * F.ax + b * F.az, -.10 * U, .10 * U); f.wb = f.pb + clamp(a * rx + b * rz, -.07 * U, .07 * U); }   /* on uneven ground the place that was chosen stays the place, but for a hand's width: setting off, the step grows while the foot is in the air, and held to its first place it came down 33 cm short and pulled the hips down 20 */
      if (dt) { const q = 1 - exp(-dt * (16 + 40 * ss(.6, .95, u))); f.qa += (f.wa - f.qa) * q; f.qb += (f.wb - f.qb) * q; }
      const nx = n0 + F.ax * f.qa + rx * f.qb, nz = n1 + F.az * f.qa + rz * f.qb, va = (f.va + f.qa) * vk, vb = sd * (hw + f.vb * vk) + (F.lat + f.qb) * vk; if (!begin) ng = gy(nx, nz, y) + f.nd;
      if (begin) { f.fresh = 0; f.ny = ng; f.wx = snap === 1 ? f.sx : nx - F.tx * F.S; f.wz = snap === 1 ? f.sz : nz - F.tz * F.S; over(F, f, nx, nz); f.up = f.uo = 0; f.plan = 0; f.eg = max(E1(f), 0);
        if (snap === 1) { const i = (ng - f.oy) / max(.2, hypot2(nx - f.wx, nz - f.wz)); F.grade += (min(1.2, abs(i)) - F.grade) * .6; F.up = f.rest ? .5 * i : i; } }
      else { f.ny += (ng - f.ny) * (1 - exp(-dt * 16)); if (f.plan) { f.plan = 0; over(F, f, nx, nz); f.eg = max(f.eg, E1(f)); re = 1; } }
      const held = f.eg > .02 ? -min(.17 + .04 * F.low, (.6 + .3 * F.low) * f.eg) * ss(0, .14 - .07 * F.low, u) * (1 - ss(.18, .55, u)) : 0;   /* close in front of a step the foot goes up before it goes on */
      ax = x + F.ax * (xa * U + va + held) + rx * vb; az = z + F.az * (xa * U + va + held) + rz * vb;
      const gx = nx - f.wx, gz = nz - f.wz, way = clamp(((ax - f.wx) * gx + (az - f.wz) * gz) / max(.0025, gx * gx + gz * gz), 0, 1);   /* the sole follows the line of the ground, and goes over whatever stands up from it in one long curve that begins as the foot leaves */
      { const e = overAt(f, way), to = (e > .003 ? e + min(.014, e) : 0) * ss(0, lerp(.10, .30, min(1, f.eg / .15)), u) * (1 - ss(.88, 1, way)); if (re) f.uo = f.up - to; f.uo *= exp(-dt * 13); f.up = to + f.uo; }
      ay = lerp(f.oy, f.ny, way) + ank * lerp(sqrt(1 + f.pf * f.pf + f.ps * f.ps), sqrt(1 + f.npf * f.npf + f.nps * f.nps), M) + (SN[6] - ST16.hA) * k * V * (1 + f.vc * 4 * u * (1 - u)) + f.up + (F.wet > .03 ? HH.wading16.lift(F.wet) * ss(0, .34, u) * (1 - ss(.58, .97, u)) * V : 0);   /* in water the foot comes up and is put down again (055zzzzzz8) */
      if (F.inc > .04) ay += min(.095, .19 * F.inc) * k * V * ss(0, .34 + .20 * F.r, u) * (1 - ss(.52, .96, u));   /* uphill the knee comes up and carries the foot clear of the slope */
      p = SN[2] * k; tt = SN[3] * k; if (F.low > .01 && p > 0) p *= 1 - .8 * F.low * (f.eg > .05 ? ss(.80, .98, u) : M);
      if (F.dress) {   /* under a long dress the heel does not kick up: the cloth holds it, and the foot goes forward low */
        const h = (SN[6] - ST16.hA) * k, q = (.25 + .40 * F.r) * ss(0, .3, u) * (1 - ss(.7, 1, u)), c = st16Clear(ST16.hA + h * (1 - q), p * (1 - q), tt); ay -= h * q * V; p *= 1 - q; if (c < .016) ay += (.016 - c) * V * ss(0, .16, u) * (1 - ss(.86, 1, u)); }
      { const a = foreUp(F, 0) * k * M + f.al * F.low * (f.eg > .05 ? ss(.80, .98, u) : M); /* it comes down the way it is going to stand: under low hips on a slope, on its ball; over the front of a step the toes stay up until it is past */ if (a > .004) { ball(F, R, 0, a); ax += F.ax * BL[0]; az += F.az * BL[0]; ay += BL[1]; p -= a; tt += a; } }
      p += f.of * m + atan(f.npf) * M; r = f.os * m + atan(f.nps) * M; yw = f.syaw + wrapA(F.yaw + toe + f.vt - f.syaw) * ss(.1, .8, u);
      if (snap === 1 && !f.rest) {   /* what the foot carries into its swing: how far it stood from the tables' own ankle a frame ago */
        const xp = tableX(F, f.gp, beta) * U; f.dx = f.sx - (x - F.mx + F.ax * xp + rx * sd * hw); f.dz = f.sz - (z - F.mz + F.az * xp + rz * sd * hw); f.dy = f.sy - (f.oy + ank * sqrt(1 + f.pf * f.pf + f.ps * f.ps) + (SN[6] - ST16.hA) * k * V); f.dp = f.ap - SN[2] * k - f.of; f.dq = clamp(f.at - SN[3] * k, 0, .9); }
      if (f.rest) { const q = ss(0, .9, u); ax = lerp(f.sx, ax, q); az = lerp(f.sz, az, q); ay = lerp(f.sy, ay, ss(0, .5, u)); p = lerp(f.sp, p, ss(0, .45, u)); th = lerp(.06, th, q); }   /* from standing: eased out of where it rested */
      else { ax += f.dx * m; ay += f.dy * (1 - ss(0, .7, u)); az += f.dz * m; p += f.dp * (1 - ss(0, .5, u)); tt += (f.dq || 0) * (1 - ss(0, .3, u)); }
      f.u = u;
      roll(F, F.back ? 1 : 0); flat(F); f.c = 0; f.land = ss(.62, 1, u); f.lx = landAt + FO.dx * k; f.lh = ank + (FO.y - ST16.hA) * k * V;
    } else {   /* SETTLE: a small step to where the foot rests */
      const u = clamp((T - f.t0) / f.T, 0, 1), e = ss(0, 1, u), s = sin(PI * u); ax = lerp(f.sx, hx, e); az = lerp(f.sz, hz, e); if (!f.ny || dt && hypot2(hx - f.plx, hz - f.plz) > .03) { sole(F, hx, hz, F.yaw + toe, y); f.ny = SO.y; f.npf = SO.pf; f.nps = SO.ps; f.plx = hx; f.plz = hz; }
      ay = lerp(f.sy, f.ny + ank, ss(.1, .95, u)) + f.lift * s; p = lerp(f.sp, atan(f.npf), ss(0, .6, u)) - .34 * s * (1 - u) + .10 * ss(.55, .9, u) * (1 - ss(.9, 1, u)); r = lerp(f.sr, atan(f.nps), ss(0, .8, u)); tt = .22 * s * (1 - u); yw = f.syaw + wrapA(F.yaw + toe - f.syaw) * e; th = .12 + .25 * s; sh = -.2 - .5 * s; f.c = 0; f.land = ss(.6, 1, u); f.lx = 0; f.lh = ank;
      if (u >= 1) { f.mode = PIN; f.k = 0; f.bad = 0; f.px = hx; f.pz = hz; f.pyaw = F.yaw + toe; landY(F, f, hx, hz, y); f.rx = f.ry = f.rz = f.rp = f.rr = 0; }
    }
    if (snap === 3) { f.rx = f.rz = 0; f.ry = clamp(f.ny - f.py, -.3, .3); f.rp = clamp(atan(f.npf) - atan(f.pf), -.5, .5); f.rr = clamp(atan(f.nps) - atan(f.ps), -.5, .5); }   /* down where the swing was taking it */
    if (snap === 2) { f.rx = clamp(f.ax - ax, -.5, .5); f.ry = clamp(f.ay - f.tc - ay, -.5, .5); f.rz = clamp(f.az - az, -.5, .5); f.rp = clamp(f.ap - p, -.8, .8); f.rr = clamp(f.ar - r, -.6, .6); if (T - F.tAnk > .3) f.rx = f.ry = f.rz = f.rp = f.rr = 0; }
    if (f.mode === PIN) { ax += f.rx; ay += f.ry; az += f.rz; p += f.rp; r += f.rr; }
    r = across(f, r); p += f.po;
    /* no part of the sole goes under the ground: the ankle goes up, hip and knee bend with it */
    { const to = touch(F, R, ax, ay, az, p, r, tt, yw, f.mode === SWING ? (.010 * min(1, 5 * f.u * (1 - f.u)) + .06 * min(.45, abs(f.pf)) * ss(0, .05, f.u) * (1 - ss(.3, .7, f.u))) * V - .004 : -.004), q = dt || .016; f.tc = to > f.tc ? min(to, f.tc + 4.2 * q) : f.tc + (to - f.tc) * (1 - exp(-q * 20)); if (f.tc < 1e-4) f.tc = 0; ay += f.tc; }
    f.kn = -sd * .12 * F.low; f.tx = ax; f.ty = ay; f.tz = az; f.tp = p; f.tr = r; f.tt = tt; f.tyaw = yw; f.th = th; f.sh = sh;
  }
  /* how far a standing foot is from where it would rest, 1 = time to move it */
  function astray(F, R, dx, dz, a) { const fx = -sin(F.yaw), fz = -cos(F.yaw), on = dx * fx + dz * fz, side = dx * fz - dz * fx, e = hypot2(on > 0 ? on * .42 : on, side) / (.075 * R.K), t = abs(wrapA(a)) / .36; return max(on > 0 ? e : e * 1.6, t); }
  /* No two steps are the same: each one lands a centimetre or two long or short, wide or narrow, turned a little in or out, lifted a little higher or lower */
  function vary(F, f, old) { f.n++; if (!CFG.vary || F.tread) { f.va = f.vb = f.vt = f.vc = 0; return; } const h = i => { const x = sin(F.u * 91.7 + f.n * 12.9898 + f.sd * 4.31 + i * 78.233) * 43758.5453; return (x - floor(x)) * 2 - 1; }, k = F.w * F.U / .95 * (1 + 1.2 * old + 1.7 * F.pal); f.va = .024 * k * h(1) * lerp(1, 1.5, F.r); f.vb = .017 * k * h(2) * (1 - .5 * F.r); f.vt = .045 * h(3); f.vc = .10 * h(4); }
  function lift(F, f, g0) { vary(F, f, CUR.R ? CUR.R.old : 0); f.mode = SWING; f.g0 = g0; f.rest = 0; f.u = 0; f.sp = f.ap; f.sx = f.ax; f.sy = f.ay; f.sz = f.az; f.sy -= f.tc; f.syaw = f.ayaw; f.oy = f.ny = f.py - clamp(f.pf * ((f.ax - f.px) * sin(f.pyaw) + (f.az - f.pz) * cos(f.pyaw)), -.045, .045); /* under the ankle, which has gone on ahead of the place where the foot stood */ f.of = atan(f.pf); f.os = atan(f.ps); }
  function settle(f, T, hx, hz) { f.mode = SETTLE; f.t0 = T; f.sx = f.ax; f.sy = f.ay; f.sz = f.az; f.sy -= f.tc; f.sp = f.ap; f.sr = f.ar; f.syaw = f.ayaw; f.ny = 0; const d = hypot2(f.ax - hx, f.az - hz); f.T = clamp(.25 + .22 * d, .25, .42); f.lift = clamp(.028 + .10 * d, .03, .085); }

  /* ---------- hips, shoulders and arms for this stride ---------- */
  function upper(F, dn, o) {
    const w = F.w, r = F.r, q = F.q, ph = F.ph, red = S.reduce ? .6 : 1, W = WALKS[dn.walk] || WALKS.normal, sway = W[5] || 0, z = (1 + .09 * F.n2) * (1 - .35 * CUR.R.old), a = clamp(F.S / 1.5, .35, 1.15) * w * red * z, b = w * red * z;
    /* the hip goes forward with its leg, and the swinging side dips just after the other heel lands; the shoulders turn the other way */
    UP.py = -((1 - r) * (.085 + sway * .10) * a * sin(ph) + r * (.11 + .05 * q) * b * sin(ph + .30));
    UP.pr = -((1 - r) * ((F.fem ? .064 : .054) + sway * .06) * a * sin(ph - .63) + r * .06 * b * sin(ph - .80));
    UP.cw = (1 - r) * .055 * a * sin(ph - .10) + r * (.13 + .08 * q) * b * sin(ph + .12);
    UP.cy = UP.cw - UP.py; UP.cr = (1 - r) * .014 * a * sin(ph - .63) + r * .05 * b * sin(ph - .80);
    UP.q = !o.fight && !o.work ? min(1, F.m) * W[0] * (S.reduce ? .5 : 1) : 0;   /* the base pose adds its own turn of hips and chest: taken back out here */
  }
  const off = () => !CUR.F || CUR.pass;
  { const old = gait99Phase; gait99Phase = function (ph) { return off() ? old.apply(this, arguments) : ph || 0; }; }
  { const old = gait99Bob; gait99Bob = function () { return off() ? old.apply(this, arguments) : 0; }; }
  { const old = gait99Pelvis; gait99Pelvis = function (ph, m, sway, o) {
      if (off()) return old.apply(this, arguments);
      let roll = UP.pr; try { const st = nat95State((o && o.manner98 && o.manner98.uid) || 0); if (st && typeof st.bodyYaw === 'number' && typeof st.headYaw === 'number') roll += wrapA(st.headYaw - st.bodyYaw) * .18 * m; } catch (_) {}
      if (o && o.turn) roll += clamp(o.turn * .14, -.22, .22);
      PEL.yaw = UP.py - sin(ph) * .06 * UP.q; PEL.roll = roll; return PEL; }; }
  { const old = gait99Chest; gait99Chest = function (ph) { return off() ? old.apply(this, arguments) : (UP.C = UP.cy + sin(ph) * .12 * UP.q); }; }
  { const old = gait99ChestRoll; gait99ChestRoll = function (ph, m, o) { return off() ? old.apply(this, arguments) : UP.cr + (o && o.turn ? clamp(o.turn * .12, -.18, .18) : 0); }; }
  { const old = gait99RunAmt; gait99RunAmt = function () { return off() ? old.apply(this, arguments) : 0; }; }
  /* Walking, the arm swings from the shoulder on Jessie's own curve (IMG_2423): the hand goes behind the hip and comes forward past
     it, the elbow opening behind and closing in front a little late. Running, the elbow holds near a right angle and drives back. */
  { const old = gait99Arms; gait99Arms = function (ph, m, st, walkArm, o, dn) {
      const F = CUR.F; if (off()) return old.apply(this, arguments);
      const w = F.w, r = F.r, q = F.q, W = WALKS[dn.walk] || WALKS.normal, red = S.reduce ? .4 : 1, sty = (.85 + .15 * min(1.4, walkArm || 1)) * F.arm * (F.fem ? .94 : 1);
      const L = walk124Key(WALK124_ARM, ph), R = walk124Key(WALK124_ARM, ph + PI), Le = walk124Key(WALK124_ARM, ph - .35), Re = walk124Key(WALK124_ARM, ph + PI - .35);
      const aw = clamp(.10 + .115 * F.v, .10, .36) * sty * (1 + .5 * clamp(F.inc, -.3, .3)), ar = lerp(.55, .80, q) * sty, e1 = .20 + .15 * q;
      let la = (1 - r) * (-.01 + aw * L) + r * (-.15 + ar * L), ra = (1 - r) * (-.01 + aw * R) + r * (-.15 + ar * R);
      const e0 = F.fem ? .47 : .42; let lf = (1 - r) * (e0 + .25 * Le) + r * (1.60 + e1 * Le), rf = (1 - r) * (e0 + .25 * Re) + r * (1.60 + e1 * Re);
      if (w < .999) { const q = old.apply(this, arguments); la = lerp(q.la, la, w); ra = lerp(q.ra, ra, w); lf = lerp(q.lf, lf, w); rf = lerp(q.rf, rf, w); }   /* standing, the arms hang as they did */
      /* the naturalism layers add their own swing afterwards (023): give it back so the total is this one */
      if (m > .04 && !o.fight && !o.work) { const s = sin(ph), e = m * red * (W[1] * .17 * (sin(ph - .34) - s) + (W[1] || 1) * .03 * s); la += e; ra -= e; }
      if (!o.fight && !o.work) { lf -= max(0, la) * .5 * m; rf -= max(0, ra) * .5 * m; }
      ARM.la = la; ARM.ra = ra; ARM.lf = lf; ARM.rf = rf; return ARM; }; }
  /* An old layer (ARM78, 011) set every arm forward and cut the back-swing to 55 percent, so a walker's hands never passed the
     hips. It still shapes people who stand; it fades out as they walk. */
  { const old = carryPose63; carryPose63 = function () {
      if (off()) return old.apply(this, arguments);
      const f = ARM78.fwd, a = ARM78.out, b = ARM78.swingBack, w = CUR.F.w; ARM78.fwd = f * (1 - w); ARM78.out = a * (1 - w); ARM78.swingBack = lerp(b, 1, w);
      try { return old.apply(this, arguments); } finally { ARM78.fwd = f; ARM78.out = a; ARM78.swingBack = b; } }; }
  /* the old walk's own layers rest while this one runs */
  { const old = wk119Skip; wk119Skip = function () { return CUR.F && !CUR.pass ? true : old.apply(this, arguments); }; }
  { const old = runDrive16; runDrive16 = function () { if (off()) return old.apply(this, arguments); }; }
  { const old = rig106FootLock; rig106FootLock = function () { if (off()) return old.apply(this, arguments); }; }
  /* the standing turns the arms a little as it takes them over; that alone does not make them busy */
  function free1(o) { const st = o.paleCaptureWrists && o.paleCaptureWrists.ka; if (!st) return free0(o); const l = o._ly, r = o._ry; o._ly = o._ry = 0; const f = free0(o); o._ly = l; o._ry = r; return f; }
  const free0 = freeArms16; freeArms16 = function (o) { return CUR.F && !CUR.pass ? false : free0(o); };
  { const old = rag119Write; rag119Write = function () { CUR.rag = 1; return old.apply(this, arguments); }; }
  { const old = jc124Turn; jc124Turn = function (A, o) { const F = CUR.F; if (off() || !F.near) return old.apply(this, arguments); const T = o.turn124; if (T && !o.fight) A.T1[1] += T.chest; }; }
  /* a landing gives at the hips and trunk while the feet stay where they came down */
  { const old = jc124Land; jc124Land = function (A, D, u, k, fight) {
      const F = CUR.F; if (off() || fight || !F.near) return old.apply(this, arguments);
      const f = (u < .25 ? ss(0, .25, u) : 1 - ss(.25, 1, u)) * k; if (f <= .002) return;
      A.P0[0] -= .27 * D.legLen * f; A.T1[0] -= .32 * f; A.H1[0] += .22 * f; A.la += .45 * f; A.ra += .45 * f; A.lz -= .18 * f; A.rz += .18 * f; A.lf += .25 * f; A.rf += .25 * f; }; }
  /* jumps start from the legs of this stride */
  { const old = jc124Player; jc124Player = function (A, D, dn, o) {
      const F = CUR.F; if (off() || CUR.dn !== dn || A.legs) return old.apply(this, arguments);
      if (F.low > .5 && !P.onGround && (P.vy || 0) < 1 && F.air < .25) return;   /* low down the ground drops away from her for a moment, over stones and down a bank: her legs reach after it, that is no jump */
      hush = CFG.low && F.near ? 1 : 0; tableLegs(F); const add = (hipH(F) - 1) * CUR.R.leg; A.legs = LG; A.P0[0] += add;
      let r; try { r = old.apply(this, arguments); } finally { hush = 0; } if (A.legs === LG) { A.legs = null; A.P0[0] -= add; } return r; }; }
  /* ---------- LOW DOWN ----------
     Jessie, 29 Dec 2026: "see how the footing would affect like crouching and stuff like that". A crouch used to bring legs of its own (jc124Crouch) that knew nothing of the ground: on level earth her toes were 3 to 7 cm in it,
     on steps up to 19, and the foot she stood on slid along at .24 m/s. Now it only says how low the hips are, how the back leans and where the arms are; the feet stay with this walk: they stand still, lie on the slope,
     look for a place and go over what is in the way, and thigh and shin fold as far as the hips ask. The heel comes up when the ankle can give no more. */
  let hush = 0; const sw16 = stanceWeight16, stand16 = t => sw16(!!CB.crouch, t); stanceWeight16 = function (l, t) { return hush ? 0 : sw16(l, t); };
  HH.on('poseBones:pose', function (A, D, dn, o) {
    const F = CUR.F; if (!F || CUR.dn !== dn || !A || !(F.low > .001)) return;
    if (o && (o.air124 || A.air124)) { if (A.legs) { const k = F.low * F.low, L = A.legs; for (let i = 0; i < 4; i++) L[i] = lerp(L[i], i & 1 ? -1.35 : .75, k); A.P0[0] -= .325 * D.legLen * k; A.T1[0] = lerp(A.T1[0], -.34, k); } return; }   /* a jump out of a crouch: the legs stretch as she leaves */
    if (A.legs) return;
    try {
      const k = F.low, ph = F.ph, s = sin(ph), v = F.v, mv = ss(.05, 1.1, v), fast = ss(1.65, 3.38, v) * mv, up = max(0, F.inc) * F.w, dn1 = max(0, -F.inc) * F.w, side = abs(F.cross) * F.w, T = A.T1, H = A.H1, Q = A.P0;
      Q[0] -= (.325 + .010 * mv - .050 * fast - .05 * up) * D.legLen * k; if (v < .3) Q[0] += sin((A.t || 0) * 1.5) * .006 * (1 - mv) * k;
      Q[2] = lerp(Q[2] || 0, -s * .08 * mv, k); Q[3] = lerp(Q[3] || 0, -sin(ph - .63) * .04 * mv, k); if (side > .02) Q[3] += .20 * F.cross * F.w * k;
      /* uphill the trunk leans over the front foot, downhill it comes back over the heels */
      const lean = .34 + .06 * mv + .075 * fast + .34 * min(.5, up) - .42 * min(.5, dn1), h0 = H[0] || 0;
      T[0] = lerp(T[0], -lean, k); T[1] = lerp(T[1], s * (.05 * mv + .085 * fast), k); T[2] = lerp(T[2], -.20 * F.cross * F.w, k); H[0] = lerp(h0, h0 * .3 + lean - .04, k);
      const al = walk124Key(WALK124_ARM, ph), ar = walk124Key(WALK124_ARM, ph + PI), bal = ss(.18, .5, max(up, dn1, side));   /* on a steep slope the arms go out from the sides, and uphill the hands come near the ground */
      let la = lerp(.48 - .16 * s * mv, .51 + .43 * al, fast), ra = lerp(.48 + .16 * s * mv, .51 + .43 * ar, fast), lf = lerp(.78 + .1 * max(0, -s) * mv, 1.06 + .18 * al, fast), rf = lerp(.78 + .1 * max(0, s) * mv, 1.06 + .18 * ar, fast);
      const reach = .30 * ss(.22, .55, up); la += reach; ra += reach; lf -= .8 * reach; rf -= .8 * reach;
      A.la = lerp(A.la, la, k); A.ra = lerp(A.ra, ra, k); A.lf = lerp(A.lf, lf, k); A.rf = lerp(A.rf, rf, k); A.lz = lerp(A.lz || 0, -.12 - .20 * bal, k); A.rz = lerp(A.rz || 0, .12 + .20 * bal, k);
    } catch (e) { fail(e); }
  }, { id: 'stride16:low', owner: 'claudeA', order: 1196 });
  function hipH(F) { const g = (F.ph - PI / 2) / TAU; sample(F.back ? F.beta - g : g, SM); return lerp(.997, SM[4], F.w); }
  function tableLegs(F) {
    const g = (F.ph - PI / 2) / TAU, w = F.w;
    for (let i = 0; i < 2; i++) { const gi = g + i * (.5 + F.uneven); sample(F.back ? F.beta - gi : gi, SN); LG[i * 2] = lerp(.06, SN[0], w); LG[i * 2 + 1] = lerp(-.12, SN[1], w); FT[i * 2] = SN[2] * w; FT[i * 2 + 1] = SN[3] * w; }
  }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    const F = CUR.F; if (!F || CUR.dn !== dn || !A) return;
    try {
      const w = F.w, r = F.r, red = S.reduce ? .6 : 1, walking = A.m > .04 ? 1 : 0;
      A.H1[1] += .55 * UP.C * walking - (UP.q > 0 ? .15 * UP.cw : 0);   /* the head looks ahead while the shoulders turn */
      const lean = r * w * (.055 + .035 * F.q) * red, up = max(0, F.inc) * w, dn = max(0, -F.inc) * w, hill = (min(.27, .62 * up) - min(.085, .34 * dn)) * lerp(1, .6, r) * (F.back ? -.5 : 1), eyes = o.fight || o.talk ? 0 : .11 * ss(.10, .36, dn) + .13 * ss(.24, .48, up);
      A.T1[0] -= lean + hill * .72 + .8 * F.wa; A.P0[1] -= hill * .28; A.H1[0] += lean * .65 + hill * .74 + .55 * F.wa - eyes; A.P0[0] -= (.16 * max(0, -F.wa) + (.030 - .022 * r) * ss(.05, .32, dn) + .012 * ss(.12, .45, up)) * CUR.R.leg;   /* braking, the hips go down; so they do on the way downhill, over soft knees */
      { const c = F.cross * w * (1 - .6 * r); A.P0[3] += .20 * c; A.T1[2] -= .20 * c; }   /* across a slope */
      if (!o.fight && !o.talk) { const k = w * red; A.H1[1] += clamp(.30 * F.tn, -.46, .46) * k; A.T1[1] += clamp(.09 * F.tn, -.15, .15) * k; }   /* she looks where she is about to go */
      A.P0[3] -= .5 * F.ws; A.T1[2] -= .5 * F.ws; A.H1[2] += .7 * F.ws;   /* into the curve, the head stays nearly upright */
      if (walking && !o.fight && !o.work) A.P0[0] += max(0, 1 - abs(sin(A.ph)) * 2) * .011 * A.m * (S.reduce ? .4 : 1);   /* the old dip came at mid-stance, when the hips are highest */
    } catch (e) { fail(e); }
  }, { id: 'stride16:trunk', owner: 'claudeA', order: 45 });

  /* ---------- writing the body ---------- */
  function needFor(F, R, f, hipY, land, rx, rz) {   /* how far the hips must come down for this foot to reach (the body is drawn slimmer than it is tall, so ground and height are measured in the body's own units). A foot about to land asks about the hips' height when it does land, not now. */
    const L = (R.l1 + R.l2) * .997, L2 = L * L, sy = F.sy, sz2 = F.sz * F.sz; let n = 0;
    if (f.mode === PIN) { const hx = F.x + F.hx + rx * f.sd * R.hipX * F.sx, hz = F.z + F.hz + rz * f.sd * R.hipX * F.sx, d2 = (f.tx - hx) * (f.tx - hx) + (f.tz - hz) * (f.tz - hz); n = min(0, f.ty + sy * sqrt(max(.02, L2 - d2 / sz2)) - hipY) * f.c; }
    else if (f.land > 0) { const a = f.lx * F.U - F.hl, b = 2 * F.hs; n = min(0, f.ny + f.lh + sy * sqrt(max(.02, L2 - (a * a + b * b) / sz2)) - land) * f.land; }
    return max(n, -.34 * F.V);
  }
  let setArms = 0;
  function write(F, R, base, D, dn, o, A) {
    const w = F.w, r = F.r, ph = F.ph, sy = F.sy, rx = cos(F.yaw), rz = -sin(F.yaw), W = WALKS[dn.walk] || WALKS.normal, on = F.L.mode !== GONE;
    if (!F.again) { /* moods, age and limps shorten the step: the stride itself gets shorter, so the feet still hold */
      const k = F.set ? min(1, F.dt * 4) : 1; F.set = 1; F.gl += (clamp(o.gL ?? 1, .3, 1.3) - F.gl) * k; F.gr += (clamp(o.gR ?? 1, .3, 1.3) - F.gr) * k;
      F.uneven = clamp((F.gr - F.gl) * .18, -.09, .09); if (mine(o)) PG.uneven = F.uneven;   /* off a hurt leg in a hurry: the good foot comes down early, so its step is the short one (antalgic gait) */
      /* a dress to the ankle shortens every step; a Keilan skirt is a wrap that ends at the knee and opens in front: it hardly does */
      F.dress = o.longSkirt && !D.lisunaMesh && !dn.hhOriginalWear && !o.native63 ? 1 : 0;
      F.step = (1 - .18 * F.low) * (F.dress ? .80 : o.longSkirt ? lerp(.95, 1, r) : 1) * (1 - .12 * R.old - .06 * R.wide) * clamp((F.gl + F.gr) / 2, .45, 1.15) * (F.inc < 0 ? 1 - (.34 - .18 * r) * ss(.04, .38, -F.inc) : 1 - .30 * ss(.08, .45, F.inc)); }
    F.hip = hipH(F); A.P0[0] += (F.hip - 1) * R.leg - .06 * (o.gKb || 0) * R.leg - w * (1 - r) * (clamp(W[2], .3, 2.2) - 1) * .009 * cos(2 * (ph - PI / 2 - TAU * .07));
    const gap = max(0, (F.gl + F.gr) / 2 - min(F.gl, F.gr)); if (gap > .02) { const g = frac((ph - PI / 2) / TAU + (F.gr < F.gl ? .5 + F.uneven : 0)); A.P0[0] -= gap * .09 * w * ss(0, .12, g) * (1 - ss(.35, .60, g)); }   /* a limp dips over the hurt leg */
    /* a body is carried up a flight of steps along a slope; the feet stand on the stones, which are higher. The leg that has the weight pushes the hips up to its own stone. */
    if (F.dt) { let a = 0, b = .35, to = 0; if (on) { for (let i = 0; i < 2; i++) { const f = i ? F.Q : F.L; if (f.mode === PIN) { const q = f.c * (F.moving ? ss(0, .35, f.gu) : 1) + .02; a += q * f.dv; b += q; } } to = b > .36 ? a / max(1, b) : 0; } const n = ceil(F.dt / .02), h = F.dt / n; for (let i = 0; i < n; i++) { F.riseV += (90 * (to - F.rise) - 19 * F.riseV) * h; F.rise += F.riseV * h; } if (!to && abs(F.rise) < .0004) F.rise = F.riseV = 0; }
    if (on) {
      const hipY = base[13] + F.off + F.rise + (A.P0[0] + R.hy) * sy; sample(F.back ? F.beta : 0, SM); const land = hipY + (lerp(.997, SM[4], w) - F.hip) * F.V, need = min(needFor(F, R, F.L, hipY, land, rx, rz), needFor(F, R, F.Q, hipY, land, rx, rz));
      if (F.dt) { const q = need < F.drop ? 44 + 56 * r : 15, n = ceil(F.dt / .008), h = F.dt / n; for (let i = 0; i < n; i++) { F.dropV += (q * q * (need - F.drop) - 2 * q * F.dropV) * h; F.drop += F.dropV * h; } } else if (!F.again) { F.drop = need; F.dropV = 0; }   /* down quickly, up again without a jerk */
      A.P0[0] += F.drop / sy; F.hipY = hipY + F.drop - F.lastY; F.hipOn = 1; LG[0] = F.L.th; LG[1] = F.L.sh; LG[2] = F.Q.th; LG[3] = F.Q.sh;
    } else { tableLegs(F); const p = A.P0[1] || 0; FT[0] -= LG[0] + LG[1] + p; FT[2] -= LG[2] + LG[3] + p; FT[4] = F.toe; FT[5] = -F.toe; A.feet = FT; }
    A.legs = LG; A.plant = PL0;
    /* the body is quickest as it falls off one foot on to the other and slowest over the standing foot (running: slowest at mid-stance, too) */
    { const g = (ph - PI / 2) / TAU, e = (.0100 - .0035 * r) * F.U * w * (F.back ? -1 : 1) * sin(2 * TAU * (g - lerp(.06, -.08, r))); base[12] += F.ax * e + F.hx; base[14] += F.az * e + F.hz; }
    /* the body passes over the standing foot; standing about, the weight moves from leg to leg over feet that stay put */
    const side = w * ((1 - r) * (F.fem ? .030 : .022) + r * .010) * (1 + F.pal * (.75 + .35 * F.n1)) * F.U * cos(ph - .31) + (1 - w) * sin(A.wsh || 0) * .6 * F.U; base[12] += rx * side; base[14] += rz * side; base[13] += F.off + F.rise;
    setArms = 0;
    /* the wrists the standing (055zzzzzz3) sets come in with how far each arm already stands: that arm leaves the walk by as much, not all at once. Other wrists set for this body are on something they hold. */
    const wr = o.paleCaptureWrists, st = wr && wr.ka, wl = st ? 1 - st[0] : 1, wa = st ? 1 - st[1] : 1;
    if ((!wr || st && (wl > 0 || wa > 0)) && free1(o)) {
      const la0 = A.la, ra0 = A.ra, lf0 = A.lf, rf0 = A.rf, lz0 = A.lz || 0, rz0 = A.rz || 0;
      const t = A.t || 0, lo = lerp(-.52, -1.15, w);
      if (D.lisunaMesh) {
        const loose = lerp(min(.145, R.room) + .024 * sin(t * 1.9), min(.085, R.room) + .008 * sin(t * 1.9), w) + .05 * r, /* walking, her arms hang from the shoulder and brush past the hip; they used to be held out to the side */ sw = sin(ph - .22) * w; A.lz = -loose - .036 * max(0, sw); A.rz = loose - .036 * min(0, sw);
        if (!o.talk) { const k = 1 - w; A.la += k * (.025 * sin(t * 1.64) - .04); A.ra += k * .03 * sin(t * 1.64 + .83); A.lf += k * .05 * sin(t * 1.64 - .43); A.rf += k * .045 * sin(t * 1.64 + .36); }
      } else { A.lz = min(A.lz || 0, -R.room - .05 * r); A.rz = max(A.rz || 0, R.room + .05 * r); }
      A.la = max(lo, A.la); A.ra = max(lo, A.ra);
      A.lf = max(lerp(max(.09, -A.la + .13), .09, w), min(2.42, A.lf)); A.rf = max(lerp(max(.09, -A.ra + .13), .09, w), min(2.42, A.rf));
      if (st) { A.la = lerp(la0, A.la, wl); A.lf = lerp(lf0, A.lf, wl); A.lz = lerp(lz0, A.lz, wl); A.ra = lerp(ra0, A.ra, wa); A.rf = lerp(rf0, A.rf, wa); A.rz = lerp(rz0, A.rz, wa); }
      const kr = .26 * r + (D.lisunaMesh ? .13 * (1 - r) : 0); if (kr * w > .005 && !st) { setArms = 1; const k = kr * w; o._ly = -k * (.45 + .55 * walk124Key(WALK124_ARM, ph)); o._ry = k * (.45 + .55 * walk124Key(WALK124_ARM, ph + PI)); }   /* running, the fist comes in toward the breastbone */
    }
  }
  /* ---------- nothing snaps ----------
     When a pose changes hands (standing to walking, a gesture or a look round cut short, a fight that ends) the new angles do not
     join on to the old ones. The jump, in angle and in speed, goes into an offset that dies away as a limb comes to rest: arms swing
     a little past, the trunk does not. A swing that simply carries on is left exactly as it is. [the way games do it now: D. Bollo,
     "Inertialization", GDC 2018; here one spring for each angle] */
  const EV = new Float64Array(NCH), EMAX = [60, 60, 100, 100, 50, 50, 45, 60, 45, 70, 90, 70, 45, 60, 45, 14, 3.2, 3.2];   /* rad/s2 a living joint reaches without being hit (the last three: the hips' height and their sway over the feet, m/s2); running, arms and hips get more below */
  function angles(A) { const T = A.T1, H = A.H1, Q = A.P0; EV[0] = A.la || 0; EV[1] = A.ra || 0; EV[2] = A.lf || 0; EV[3] = A.rf || 0; EV[4] = A.lz || 0; EV[5] = A.rz || 0; EV[6] = T[0] || 0; EV[7] = T[1] || 0; EV[8] = T[2] || 0; EV[9] = H[0] || 0; EV[10] = H[1] || 0; EV[11] = H[2] || 0; EV[12] = Q[1] || 0; EV[13] = Q[2] || 0; EV[14] = Q[3] || 0; EV[15] = Q[0] || 0; EV[16] = EV[17] = 0; }
  /* E holds for each angle: what was asked for last frame, the speed it had at most, the offset and the offset's speed */
  function keep(F, A) {   /* somebody else poses this body now: only remember what it does */
    const T = now(), dt = T - F.eT, E = F.E, ok = dt > .002 && dt < .12; if (dt >= 0 && dt <= .002) return; angles(A);
    for (let i = 0, j = 0; i < NCH; i++, j += 4) { const v = EV[i]; E[j + 1] = ok ? clamp((v - E[j]) / dt, -12, 12) : 0; E[j] = v; E[j + 2] = E[j + 3] = 0; } F.eT = T;
  }
  function ease(F, A, o, base, bx, bz) {
    const T = now(), dt = T - F.eT, E = F.E, again = dt >= 0 && dt <= .002, fresh = !(dt > 0 && dt < .12), X = o.react, hit = X && abs(X.tp || 0) + abs(X.ty || 0) + abs(X.tr || 0) > .13 ? 1 : 0; angles(A); EV[16] = base[12] - bx; EV[17] = base[14] - bz;
    for (let i = 0, j = 0; i < NCH; i++, j += 4) {
      const v = EV[i]; let q = E[j + 2], w = E[j + 3];
      if (fresh && !again) { E[j + 1] = q = w = 0; E[j] = v; }
      else if (!again) {
        const sp = (v - E[j]) / dt, was = E[j + 1], most = EMAX[i] * (i < 4 ? 1 + 2.6 * F.r : i === 15 ? 1 + 1.4 * F.r : 1) * dt, can = hit ? sp - was : clamp(sp - was, -most, most);
        q -= (sp - was - can) * dt; E[j] = v; E[j + 1] = was + can;   /* what no body does by itself goes into the offset */
        if (q || w) { const k = i < 9 && i > 5 ? 11 : i > 14 ? 16 : 12, z = i < 6 ? .74 : i < 9 || i > 14 ? 1 : .86, n = dt > .02 ? 2 : 1, h = dt / n; for (let m = 0; m < n; m++) { w += (-k * k * q - 2 * z * k * w) * h; q += w * h; } if (abs(q) < 2e-5 && abs(w) < 2e-4) q = w = 0; }
      }
      if (i < 6 && o.paleCaptureWrists && !o.paleCaptureWrists.ka) q = w = 0;   /* a hand that holds something (REACH16) stays on it */
      E[j + 2] = q; E[j + 3] = w; EV[i] = v + q;
    }
    if (!again) F.eT = T;
    A.la = EV[0]; A.ra = EV[1]; A.lf = max(.04, EV[2]); A.rf = max(.04, EV[3]); A.lz = EV[4]; A.rz = EV[5]; const U = A.T1, H = A.H1, Q = A.P0; U[0] = EV[6]; U[1] = EV[7]; U[2] = EV[8]; H[0] = EV[9]; H[1] = EV[10]; H[2] = EV[11]; Q[1] = EV[12]; Q[2] = EV[13]; Q[3] = EV[14]; Q[0] = EV[15]; base[12] = bx + EV[16]; base[14] = bz + EV[17];
  }
  /* Two bones, exactly: thigh and shin turned so the ankle is where the foot needs it, whatever the hips are doing. Then the foot
     takes its own heading, roll and slope, and the toes bend. */
  const FW = new Float32Array(16);
  function solveLeg(L, R, i, f) {
    const a = i ? 9 : 7, b = a + 1, c = i ? 24 : 22, e = c + 1, W = HM.w, M = W[0], La = L[a], Lb = L[b], Lc = L[c], Le = L[e], hx = La[12], hy = La[13], hz = La[14], kx = Lb[12], ky = Lb[13], kz = Lb[14], fx = Lc[12], fy = Lc[13], fz = Lc[14], tx0 = Le[12], ty0 = Le[13], tz0 = Le[14], l1 = R.l1, l2 = R.l2;
    const c0 = M[0] * M[0] + M[1] * M[1] + M[2] * M[2], c1 = M[4] * M[4] + M[5] * M[5] + M[6] * M[6], c2 = M[8] * M[8] + M[9] * M[9] + M[10] * M[10], mx = (l1 + l2) * .9992, soft = (l1 + l2) * .990, mn = abs(l1 - l2) + .02;
    let tx = f.tx, ty = f.ty, tz = f.tz; const B = W[b];
    for (let n = 0; n < 2; n++) {
      const dx = tx - (M[0] * hx + M[4] * hy + M[8] * hz + M[12]), dy = ty - (M[1] * hx + M[5] * hy + M[9] * hz + M[13]), dz = tz - (M[2] * hx + M[6] * hy + M[10] * hz + M[14]);
      const lx = (M[0] * dx + M[1] * dy + M[2] * dz) / c0, ly = (M[4] * dx + M[5] * dy + M[6] * dz) / c1, lz = (M[8] * dx + M[9] * dy + M[10] * dz) / c2, d0 = sqrt(lx * lx + ly * ly + lz * lz) || .01;
      let d = d0; if (d > soft) d = soft + (mx - soft) * (1 - exp(-(d - soft) / (mx - soft))); if (d < mn) d = mn;
      const k = PI - acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1)), cn = cos(f.kn), sn = sin(f.kn), X = l2 * sin(k) * sn, Y = -(l1 + l2 * cos(k)), Z = l2 * sin(k) * cn, fi = asin(clamp(lx * d / d0 / hypot2(X, Y), -.9, .9)) - atan2(X, -Y), th = wrapA(atan2(lz, ly) - atan2(Z, X * sin(fi) + Y * cos(fi)));
      hTRS(La, hx, hy, hz, th, 0, fi); if (sn) for (let q = 0; q < 3; q++) { const u = La[q], v = La[q + 8]; La[q] = u * cn - v * sn; La[q + 8] = u * sn + v * cn; }   /* kn: the thigh turned about its own length, so the knee looks to that side */
       hTRS(Lb, kx, ky, kz, -k, 0, 0); hMul(W[a], M, La); hMul(B, W[a], Lb);
      if (n) break;
      const ex = f.tx - (B[0] * fx + B[4] * fy + B[8] * fz + B[12]), ey = f.ty - (B[1] * fx + B[5] * fy + B[9] * fz + B[13]), ez = f.tz - (B[2] * fx + B[6] * fy + B[10] * fz + B[14]);
      if (abs(ex) + abs(ey) + abs(ez) < .0015) break; tx += ex; ty += ey; tz += ez;
    }
    const i0 = 1 / sqrt(B[0] * B[0] + B[1] * B[1] + B[2] * B[2]), i1 = 1 / sqrt(B[4] * B[4] + B[5] * B[5] + B[6] * B[6]), i2 = 1 / sqrt(B[8] * B[8] + B[9] * B[9] + B[10] * B[10]);
    { const c = cos(f.tyaw), s = sin(f.tyaw); f.lean = -atan2(B[4] * c - B[6] * s, max(.05, B[5])); }   /* how far the shin leans to the side, as the foot under it feels it */
    let p = f.tp;
    for (let n = 0; n < 2; n++) {
      hTRS(FW, 0, 0, 0, p, f.tyaw, f.tr);
      for (let q = 0; q < 12; q += 4) { Lc[q] = (B[0] * FW[q] + B[1] * FW[q + 1] + B[2] * FW[q + 2]) * i0; Lc[q + 1] = (B[4] * FW[q] + B[5] * FW[q + 1] + B[6] * FW[q + 2]) * i1; Lc[q + 2] = (B[8] * FW[q] + B[9] * FW[q + 1] + B[10] * FW[q + 2]) * i2; }
      const an = atan2(Lc[6], Lc[5]), over = an > .60 ? .60 - an : an < -1.0 ? -1.0 - an : 0; if (!n) { const a = an - f.po; f.po = a > .60 ? max(-.6, .60 - a) : a < -1.0 ? min(.6, -1.0 - a) : 0; } if (!over || n) break; p += over;   /* an ankle only bends so far (po: next time the foot is set down with that in mind, on its ball or its heel) */
    }
    hMul(W[c], B, Lc); hTRS(Le, tx0, ty0, tz0, f.tt, 0, 0); hMul(W[e], W[c], Le);
    HU.bones.set(W[a], a * 16); HU.bones.set(B, b * 16); HU.bones.set(W[c], c * 16); HU.bones.set(W[e], e * 16);
    f.ax = W[c][12]; f.ay = W[c][13]; f.az = W[c][14]; f.ayaw = f.tyaw; f.ap = p; f.ar = f.tr; f.at = f.tt;
  }
  function seen(F) { ankle(F.L, HM.w[22]); ankle(F.Q, HM.w[24]); F.tAnk = F.t; }   /* another pose has the legs: remember where the feet are, to take over from there */
  function ankle(f, M) { const l = sqrt(M[8] * M[8] + M[9] * M[9] + M[10] * M[10]) || 1; f.ax = M[12]; f.ay = M[13]; f.az = M[14]; f.ayaw = atan2(M[8], M[10]); f.ap = asin(clamp(-M[9] / l, -1, 1)); f.at = 0; f.ar = asin(clamp(M[1] / (sqrt(M[0] * M[0] + M[1] * M[1] + M[2] * M[2]) || 1), -.6, .6)); f.kn = f.po = f.tc = 0; f.mode = GONE; }

  /* ---------- who this is for ---------- */
  /* The Pale walk on the same feet as everybody, but as the sick walk [S, docs/BODY-PHYSICS.md, "The Pale"]: feet half as far apart again, each step as long and as wide as it
     happens to come out, and a body that lurches over the foot it stands on. Whatever sets their legs itself (a rake, a crouch, somebody in their arms) still does. */
  const paleWalk = p => { const a = p.act && p.act.phase; return a !== 'carry' && a !== 'snatch' && a !== 'reaction' && !(p.k && p.k.includes('backhead') && !p.act); };
  function take(base, D, dn, anim, mvf, t, o) {
    if (!live() || !o || !base || !D || !dn || dn.uid == null || !D.thigh || !(D.legLen > 0)) return null;
    if (o.viewmodel63 || o.armsOnly63 || o.fight || o.corpse63 || o.seat || o.ride || o.hang110 || o.livingCarried63 || o.shoulder119 || o.pale && !paleWalk(o.pale) || o.paleCapturePlant || o.paleFeedingGround || o.pose117 === 'crawl16') return null;
    if (HH.kneel16 && HH.kneel16.on && (o.player63 || dn.uid === playerDNA().uid)) return null; /* on the knees: 055zzzzzz9b has the legs */
    if (o.player63) { if (P.riding || P.flying) return null; try { if (SW119.swim || PK119.a && !PK119.a.walk16) return null; } catch (_) {} }
    const R = recOf(dn.uid, D), F = find(dn.uid, base[12], base[13], base[14], now()); CUR.R = R;
    F.old = R.old; advance(F, R, base, dn, anim, mvf, t, o); upper(F, dn, o); F.print = !mine(o) && !IN.on && F.near ? 1 : 0; return F;
  }
  { const old = poseBones; poseBones = function (base, D, dn, anim, mvf, t, o) {
      const keep = CUR.F, kd = CUR.dn; posed = D; let F = null; try { F = take(base, D, dn, anim, mvf, t, o); } catch (e) { fail(e); F = null; }
      CUR.F = F; CUR.dn = dn; CUR.pass = 0;
      try { return F ? old.call(this, base, D, dn, F.ph, F.tread ? mvf : min(1, F.m), t, o) : old.apply(this, arguments); } finally { CUR.F = keep; CUR.dn = kd; }
    }; }
  { const old = rig97Write; rig97Write = function (base, L, D, dn, o, A) {
      const wasIn = inRig, wasId = rigUid, F = CUR.F && CUR.dn === dn ? CUR.F : null; inRig = 1; rigUid = dn && dn.uid != null ? dn.uid : null;
      try {
        if (!F) { const r = old.apply(this, arguments), l = rigUid != null ? PEOPLE.get(rigUid) : null; if (l && now() - l[0].t < .3) { shadow(l[0], base); keep(l[0], A); } return r; }
        CUR.rag = 0;
        if (A.legs || (o && o.air124)) { CUR.pass = 1; F.off = F.offV = 0; F.drop = F.dropV = 0; API.stats.pass++; keep(F, A); const r = old.apply(this, arguments); CUR.pass = 0; if (F.near && !CUR.rag) seen(F); else { F.L.mode = F.Q.mode = GONE; F.tAnk = -9; } return r; }
        const bx = base[12], bz = base[14]; write(F, CUR.R, base, D, dn, o, A); loose(F, A, o); if (HH.reach16?.solving()) keep(F, A); else if (F.near && CFG.ease) ease(F, A, o, base, bx + F.hx, bz + F.hz);
        const r = old.apply(this, arguments);
        if (setArms) { o._ly = o._ry = 0; setArms = 0; }
        if (F.L.mode !== GONE && !CUR.rag) { solveLeg(L, CUR.R, 0, F.L); solveLeg(L, CUR.R, 1, F.Q); F.tAnk = F.t; API.stats.full++; } else API.stats.far++;
        return r;
      } finally { inRig = wasIn; rigUid = wasId; CUR.pass = 0; }
    }; }
  /* a body this module is not posing just now (a fight, a swim): keep its place and feet, so the walk picks up where it left */
  function shadow(F, base) { const T = now(), dt = T - F.t; if (dt < .0035) return; const k = 1 - exp(-dt * 11), dx = base[12] - F.x, dz = base[14] - F.z; if (dx * dx + dz * dz < 9) { F.vx += (dx / dt - F.vx) * k; F.vz += (dz / dt - F.vz) * k; } F.x = base[12]; F.y = base[13]; F.z = base[14]; F.lastY = base[13]; F.t = T; F.v = hypot2(F.vx, F.vz); F.moving = F.v > .16 ? 1 : 0; F.off = F.offV = 0; F.drop = F.dropV = 0; seen(F); }

  /* ---------- footprints, where the feet really come down ---------- */
  const FPN = 160, FPB = new Float32Array(FPN * 8), FPOOL = [];
  function print(who, x, z, yaw, size) {
    const soft = fp119Soft(x, z); if (soft < .3) return; let y = null; try { y = terrainPoint111(x, z); } catch (_) {}
    if (y == null) { y = typeof groundY === 'function' ? groundY(floor(x), floor(z)) : null; if (y == null) return; y += 1; }
    const l = FP119.list, f = l.length >= FPN ? l.shift() : FPOOL.pop() || { x: 0, y: 0, z: 0, yaw: 0, t: 0, s: 1, k: 1, wet: false };
    f.x = x; f.y = y; f.z = z; f.yaw = yaw; f.t = 0; f.s = size || 1; f.k = soft; f.wet = y < SEA + 1.3; f.b = now();
    /* it lies in the slope of the ground: how much that rises per metre, east and south */
    f.gx = f.gz = 0; try { const a = terrainPoint111(x + .2, z), b = terrainPoint111(x - .2, z), c = terrainPoint111(x, z + .2), d = terrainPoint111(x, z - .2); if (a != null && b != null) f.gx = clamp((a - b) * 2.5, -1.2, 1.2); if (c != null && d != null) f.gz = clamp((c - d) * 2.5, -1.2, 1.2); } catch (_) {} l.push(f);
  }
  function printFoot(F, f) { print(F.uid, f.px - sin(f.pyaw) * .05 * F.U, f.pz - cos(f.pyaw) * .05 * F.U, f.pyaw, clamp(F.U / .95, .5, 1.1) * (f === F.L ? -1 : 1)); }
  { const old = fp119Track; fp119Track = function (dt) {
      if (!live() || !CFG.prints) return old.apply(this, arguments);
      const l = FP119.list, wind = 1 + (typeof windNow === 'function' ? max(0, windNow() - .5) : 0); let n = 0;
      for (let i = 0; i < l.length; i++) { const f = l[i]; f.t += dt * (f.wet ? 9 : 1) * wind; if (f.t < 120) l[n++] = f; else FPOOL.push(f); } l.length = n; }; }
  /* A bare foot in the sand (claudeA, 29 Dec 2026, work sheet 73: Lisuna's prints are all there is to see of the loading): heel, the outer edge, the ball and five toes, pressed in; round it the sand that was pushed up. The sun, when it is low,
     lights the wall and the rim that face it and leaves the others dark. It takes from the ground's own light (alpha) and adds the sun's (colour). s below 0: a left foot */
  const FOOTV = `attribute vec2 aQ;attribute vec4 iP,iA;uniform mat4 uVP;uniform vec4 uSd;uniform vec3 uEye;varying vec2 vQ;varying float vA;varying vec3 vS;void main(){float c=cos(iP.w),s=sin(iP.w),z=abs(iA.y);vec2 q=aQ*vec2(.1,.17)*z*1.28,o=vec2(q.x*c+q.y*s,q.y*c-q.x*s);
vec3 w=vec3(iP.x+o.x,iP.y+.012+dot(o,iA.zw),iP.z+o.y);float m=iA.y<0.?-1.:1.;vQ=aQ*vec2(.1*m,.17);vA=iA.x;vec2 d=vec2(uSd.x*c-uSd.z*s,uSd.x*s+uSd.z*c);vS=vec3(d.x*m,d.y,uSd.w);vec4 g=uVP*vec4(w,1.),n=uVP*vec4(w+normalize(uEye-w)*.07,1.);gl_Position=vec4(g.xy,n.z/n.w*g.w,g.w);}`;
  const FOOTF = `precision mediump float;uniform vec3 uLit;varying vec2 vQ;varying float vA;varying vec3 vS;
float foot(vec2 p){float d=length((p-vec2(-.002,-.088))*vec2(1.,.86))-.029;d=min(d,length((p-vec2(.002,.044))*vec2(.80,1.))-.034);vec2 a=vec2(-.012,-.08),b=vec2(-.016,.04)-a,q=p-a;d=min(d,length(q-b*clamp(dot(q,b)/dot(b,b),0.,1.))-.020);return d;}
float toes(vec2 p){float d=length((p-vec2(.026,.096))*vec2(1.,.8))-.0125;d=min(d,length(p-vec2(.006,.105))-.0088);d=min(d,length(p-vec2(-.010,.100))-.0080);d=min(d,length(p-vec2(-.024,.091))-.0075);return min(d,length(p-vec2(-.036,.078))-.0070);}
float h(vec2 p){float d=min(foot(p),toes(p));return smoothstep(-.012,.0015,d)+.42*exp(-pow((d-.008)/.0065,2.));}
void main(){float d=min(foot(vQ),toes(vQ));if(d>.03)discard;float z=h(vQ),e=.0035;vec2 g=vec2(h(vQ+vec2(e,0.))-z,h(vQ+vec2(0.,e))-z);float in_=1.-smoothstep(-.008,.003,d);
float l=clamp(-dot(g,vS.xy)*2.8,-1.,1.)*vS.z,a=vA*smoothstep(.03,.016,d),rim=exp(-pow((d-.007)/.007,2.));float keep=1.-in_*.74-max(-l,0.)*.6-rim*.18;gl_FragColor=vec4(uLit*(max(l,0.)*1.25+in_*.05)*a,mix(1.,clamp(keep,.12,1.),a));}`;
  let foot16 = null;
  { const old = fp119Draw; fp119Draw = function () {
      const l = FP119.list; if (!l.length || bmOn || IN.on || !IB.ext) return; const ext = IB.ext, T = now(); let n = 0;
      if (!foot16) { const p = mkProg(FOOTV, FOOTF); if (!p) return old.apply(this, arguments); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, FPB.byteLength, gl.DYNAMIC_DRAW); foot16 = { p, q, ib }; }
      for (let i = 0; i < l.length && n < FPN; i++) { const f = l[i]; if (abs(f.x - camEx) > 40 || abs(f.z - camEz) > 40) continue; const fade = max(0, 1 - f.t / 120) * f.k * (1 - ss(14, 38, hypot2(f.x - camEx, f.z - camEz))); if (fade < .03 || f.b > T - .5) continue;   /* seen when the foot has left it */ const o = n++ * 8; FPB[o] = f.x; FPB[o + 1] = f.y; FPB[o + 2] = f.z; FPB[o + 3] = f.yaw + PI; FPB[o + 4] = min(1, fade * 1.25); FPB[o + 5] = f.s; FPB[o + 6] = f.gx || 0; FPB[o + 7] = f.gz || 0; }
      if (!n) return; const pr = foot16.p; gl.useProgram(pr.p); enableAttrs(pr.a.aQ, pr.a.iP, pr.a.iA); gl.bindBuffer(gl.ARRAY_BUFFER, foot16.q); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, foot16.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, FPB);
      gl.vertexAttribPointer(pr.a.iP, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(pr.a.iA, 4, gl.FLOAT, false, 32, 16); ext.vertexAttribDivisorANGLE(pr.a.iP, 1); ext.vertexAttribDivisorANGLE(pr.a.iA, 1);
      const sd = sunDir(), hz = hypot2(sd[0], sd[2]) || 1, low = hz / (hypot2(hz, sd[1]) || 1), day = clamp((sd[1] + .06) * 9, .12, 1) * (1 - .75 * (typeof WX !== 'undefined' && WX.r || 0));
      gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uEye, camEx, camEy, camEz); { const c = typeof sunCol === 'function' ? sunCol(sd[1]) : null, k = .34 * day; gl.uniform3f(pr.u.uLit, (c ? c[0] : 1) * k, (c ? c[1] : .8) * k * .82, (c ? c[2] : .6) * k * .66); } gl.uniform4f(pr.u.uSd, sd[0] / hz, 0, sd[2] / hz, day * (.35 + .65 * low)); const wasB = gl.isEnabled(gl.BLEND), wasC = gl.isEnabled(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-3, -6); gl.disable(gl.CULL_FACE);
      ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n); ext.vertexAttribDivisorANGLE(pr.a.iP, 0); ext.vertexAttribDivisorANGLE(pr.a.iA, 0);
      if (wasC) gl.enable(gl.CULL_FACE); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!wasB) gl.disable(gl.BLEND); }; }

  API.stride = strideM; API.print = print; /* a scene of the scene builder leaves prints as well (source/studio/07a-walk.js) */ API.people = PEOPLE; API.table = tab; API.record = recOf; API.oldK = K0;
  API.of = uid => { const l = PEOPLE.get(uid); return l ? l.reduce((a, b) => b.t > a.t ? b : a) : null; };
  API.flush = () => { PEOPLE.clear(); RECS.clear(); };
  try { if (QA102) window.STRIDE16 = API; } catch (_) {}
  return API;
})();
/* ===================== [STRIDE v1.0] END ===================== */
