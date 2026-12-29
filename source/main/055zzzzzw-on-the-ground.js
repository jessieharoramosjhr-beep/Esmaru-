/* =====================================================================================================================
   055zzzzzw SUPPERMAT16: a meal on the ground. People sit cross-legged round a rush mat, with the food in clay between them.
   Why: Jessie, 25 Dec 2026: "In the first mission, the supper, take the table out and make them eat on the ground sitting
   cross cross", and "Also create animations for the open your hand part". Before this Lisuna's birthday (055zzzk) had a plank
   table, stools and food made of plain coloured shapes.
   What:
     1. Sitting: the legs are worked out from where hips, ankles and knees are (two bones each), so it fits every body. Hips
        open and turned out, shins crossed, each foot under the other knee, pelvis rolled back. Getting up: they fold forward,
        the feet uncross where they are, the hips come over them, they stand. No table hides any of it.
     2. Hands: a wrist can be put somewhere exact (own knee, a dish, the mouth, an open palm held out), with the elbow and the
        palm turned as asked. 023 calls it after the pose; who does what and when is the scene's (055zzzk).
     3. Laps: a skirt lies over both thighs and hangs at the knees. Sewn cloth does not turn with the thigh inside it, so skirts
        follow a second set of thigh bones, swung as the real ones and not twisted (055zzz7c, and Lisuna's dress in 055zzz7).
        A cape or a skirt longer than there is room for goes into the ground it lies on, which cannot be seen, and costs nothing.
     4. The spread: a round rush mat, goatskins to sit on, clay dishes, a gánigo of milk, gofio kneaded with honey, dried figs,
        cheese, the birthday cake in slices, and a hearth of black stones. Real materials (the rush and hide of 055zzz7c, and
        clay, crust, crumb, ash made here), under the same light as the people (LEADSKIN16).
     5. Light and shade (Jessie, the same day: "the lighting on their clothes and the mat beneath them looks to bright, it
        should have shadows, lighting, physics"). The lamp's light comes from its flame, a hand above the mat, and falls off
        fast, so there is a warm pool in the middle and dusk at the edge. Bowls, dishes, shins and hands throw shadows away
        from it; each person throws one over the ground behind; bodies stand in the fire's light for one another and close off
        the sky low down (lsHide and lsRoof in 055zzz7a, for skin, hair and cloth too). What stands still is baked once.
        Skirts and hides sag between the thighs and lie on the ground by their own weight (055zzz7c, follow).
   Research: docs/SUPPER-ON-THE-GROUND.md. [S] a round rush mat from Gran Canaria, a kind usually found in houses and caves
   (El Museo Canario, piece of the month, Dec 2024); rush and palm worked into mats there; gofio of roast barley, goat's milk
   and butter, goat meat, gánigos of clay (Abreu Galindo and others, by way of the pages listed there). Cross-legged: hips open about 29 degrees and turned out
   about 62 (Ganokroj et al. 2021), ankle bent about 58 (Hemmerich et al. 2006), the pelvis rolls back and the back rounds.
   Light: at the end of civil twilight the sky gives about 3.4 lux, and a lamp of fat less than one candela, so such a lamp
   is brighter than the dusk only within about half a metre [S for both numbers, G for the sum].
   [G] that they ate in a ring on such a mat, how each one sits and gets up, and every number in here.
   Frame rules: the spread is made once a supper in one buffer, baked to the ground it lies on, and drawn in one call, plus one
   a slice; nothing is allocated per frame; nothing runs when nobody sits. Old saves: nothing is saved.
   Switch: SUPPERMAT16.on = false draws no spread (the people still sit). Test: tests/supper-ground.cjs.
   ===================================================================================================================== */
const SUPPERMAT16 = (() => {
  const api = { on: true, err: null, sit: 0, low: false, uid: null, draws: 0 };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  /* ---------- 1. sitting cross-legged, and getting up again ---------- */
  /* a body's own measures, once: where its hip joints are and how long its thigh and shin are */
  function dims(D) {
    if (D.sit16) return D.sit16; const K = D.H / 1.75, l1 = D.thigh, l2 = Math.max(.08, D.shin - .055 * K); let hx = D.hipX, hy = -.02, hz = 0, ank = .075 * K;
    try { const O = rig97Origins(D); hx = Math.abs(O[9][0] - O[0][0]); hy = O[9][1] - O[0][1]; hz = O[9][2] - O[0][2]; } catch (_) {}
    try { ank = Math.max(.03, restOrigins(D)[7][1] - l1 - l2); } catch (_) {}
    return D.sit16 = { K, l1, l2, hx, hy, hz, ank, u: (l1 + l2) / .82, out: Math.max(0, hx / D.H - .068) * D.H };   /* out: how much wider the hips are than the ones the places below were found for (.068 of the height). Folded legs move out with them, or the knees close in as the hips widen */
  }
  /* How a body gets up from there. Jessie, 25 Dec 2026: "make sure the animations for when they're getting up looks amazing and natural".
     [S] Bohannon and Lusardi 2004 watched 52 healthy grown-ups get up from the floor: about 4 seconds on average; it goes in three parts (starting,
     taking the weight over, coming upright); and they did it by half kneeling (26 of them), from all fours (18) or by rolling straight up over their
     feet (8). Read as a search summary. [G] who does it which way, how long each takes, and every number below.
       cross  young and light: rocks back, tips far forward until the weight is over the crossed feet, the hips leave the ground first and the head comes
              up last, then the feet come apart one at a time, the weight always over the one that stays
       kneel  heavy with food: a hand on the ground, over onto one knee, the other foot set down in front, both hands on that knee, and a push
     A way is a table: for each thing that moves, [when, how much, when, how much ...], from 0, sitting, to 1, standing. In between it goes smoothly
     and never past its keys. Places are in legs of .82 m from the spot they sat on: x to their right, y up, z ahead; hip is the hips' height, 1 standing.
     A foot is where the ankle would be with the sole flat; up: how far its heel is raised, over the ball of the foot; flat: how much it stands on its sole
     (0 lying on its side, as when sitting). kn: which way the knee points (out to its own side, up, ahead). */
  const CH = 'hx hip hz tip yaw roll lx ly lz lkx lky lkz lflat lup rx ry rz rkx rky rkz rflat rup chest cturn croll nod look'.split(' '), CI = {}; CH.forEach((c, i) => { CI[c] = i; });
  const WAY = {
    cross: { time: 2.5,
      hx: [0, 0, .5, .004, .62, -.035, .72, -.045, .84, -.075, 1, 0], hip: [0, .14, .10, .137, .24, .165, .38, .36, .54, .62, .70, .88, .82, .975, 1, 1], hz: [0, 0, .10, -.035, .24, .09, .38, .20, .60, .225, 1, .21],
      tip: [0, .20, .10, .31, .25, -.34, .40, -.80, .55, -.66, .72, -.26, .86, .02, 1, 0], yaw: [0, 0, .4, .05, .66, .09, .86, -.05, 1, 0], roll: [0, 0, .5, 0, .66, .055, .84, -.045, 1, 0],
      lx: [0, .05, .56, .05, .70, -.10, 1, -.09], ly: [0, -.018, .22, 0, .56, 0, .63, .055, .70, 0, 1, 0], lz: [0, .215, .10, .205, .26, .165, .56, .165, .70, .175, 1, .175], lkx: [0, .94, .24, .85, .40, .70, .58, .42, .72, .16, 1, .02], lky: [0, .22, .4, .25, .72, .08, 1, 0], lkz: [0, .28, .24, .5, .4, .7, .6, .9, 1, 1], lflat: [0, 0, .10, .05, .30, 1, 1, 1], lup: [0, 0, .12, .1, .32, .62, .52, .42, .62, .5, .72, .05, 1, 0],
      rx: [0, -.045, .72, -.045, .87, .09, 1, .085], ry: [0, -.026, .22, 0, .72, 0, .80, .055, .87, 0, 1, 0], rz: [0, .33, .10, .31, .27, .245, .72, .245, .87, .235, 1, .235], rkx: [0, .94, .24, .85, .40, .70, .60, .42, .80, .14, 1, .02], rky: [0, .12, .4, .25, .72, .08, 1, 0], rkz: [0, .34, .24, .5, .4, .7, .6, .9, 1, 1], rflat: [0, 0, .10, .05, .30, 1, 1, 1], rup: [0, 0, .12, .1, .32, .36, .52, .14, .70, .1, .78, .5, .88, .05, 1, 0],
      chest: [0, 0, .10, .16, .26, -.42, .40, -.40, .56, -.26, .74, -.06, .88, .035, 1, 0], cturn: [0, 0, .5, -.04, .66, -.10, .86, .06, 1, 0], croll: [0, 0, .66, -.05, .86, .04, 1, 0], nod: [0, 0, .10, -.05, .26, .34, .42, .50, .58, .34, .78, .04, .90, -.03, 1, 0], look: [0, 0, 1, 0] },
    kneel: { time: 3.4,
      hx: [0, 0, .10, .045, .22, .10, .34, .06, .48, 0, .64, -.05, .80, -.085, .90, -.05, 1, 0], hip: [0, .14, .09, .146, .20, .30, .32, .50, .42, .565, .52, .56, .66, .75, .78, .93, .88, .985, 1, 1], hz: [0, 0, .10, -.02, .22, .02, .34, .06, .46, .09, .56, .16, .70, .285, .82, .32, 1, .32],
      tip: [0, .20, .10, .14, .22, -.36, .34, -.22, .43, -.06, .54, -.42, .68, -.46, .82, -.14, .92, .05, 1, 0], yaw: [0, 0, .11, -.20, .24, -.34, .40, -.06, .50, 0, .70, .06, 1, 0], roll: [0, 0, .10, -.15, .23, -.20, .38, 0, .52, .03, .78, .06, .92, -.02, 1, 0],
      lx: [0, .05, .10, .04, .28, -.115, 1, -.10], ly: [0, -.018, .10, .01, .20, .07, .29, 0, 1, 0], lz: [0, .215, .10, .225, .29, .345, 1, .345], lkx: [0, .94, .12, .8, .28, .30, .45, .16, .75, .08, 1, .02], lky: [0, .22, .14, .6, .30, .7, .5, .35, .8, .05, 1, 0], lkz: [0, .28, .14, .5, .30, .75, .5, 1, 1, 1], lflat: [0, 0, .08, .1, .24, 1, 1, 1], lup: [0, 0, .14, .1, .22, -.22, .30, 0, 1, 0],
      rx: [0, -.045, .10, -.02, .22, .10, .32, .125, .62, .125, .80, .10, 1, .09], ry: [0, -.026, .12, 0, .60, 0, .72, .075, .84, 0, 1, 0], rz: [0, .33, .10, .27, .22, 0, .32, -.235, .60, -.235, .72, .02, .84, .305, 1, .305], rkx: [0, .94, .10, .9, .22, .55, .33, .14, .62, .12, 1, .02], rky: [0, .12, .10, -.05, .22, -.5, .34, -.5, .62, -.35, .8, 0, 1, 0], rkz: [0, .34, .10, .45, .22, .65, .34, .86, 1, 1], rflat: [0, 0, .12, .05, .30, 1, 1, 1], rup: [0, 0, .12, .35, .24, .9, .33, 1.25, .60, 1.25, .72, .72, .80, -.18, .87, 0, 1, 0],
      chest: [0, 0, .10, -.05, .24, -.18, .40, .06, .54, -.34, .68, -.30, .82, -.05, .92, .06, 1, 0], cturn: [0, 0, .11, -.22, .26, -.20, .42, 0, 1, 0], croll: [0, 0, .11, -.10, .26, -.05, .42, 0, 1, 0], nod: [0, 0, .10, -.20, .24, -.02, .40, .02, .54, .24, .68, .30, .84, .02, .92, -.05, 1, 0], look: [0, 0, .10, -.42, .24, -.30, .40, 0, 1, 0] } };
  /* smooth between keys without swinging past them (Fritsch and Carlson's slopes), worked out once */
  for (const k in WAY) { const W = WAY[k]; W.t = CH.map(c => { const a = W[c], n = a.length / 2, m = new Float32Array(n * 3); for (let i = 0; i < n; i++) { m[i * 3] = a[i * 2]; m[i * 3 + 1] = a[i * 2 + 1]; }
    for (let i = 1; i < n - 1; i++) { const h0 = m[i * 3] - m[i * 3 - 3], h1 = m[i * 3 + 3] - m[i * 3], d0 = (m[i * 3 + 1] - m[i * 3 - 2]) / h0, d1 = (m[i * 3 + 4] - m[i * 3 + 1]) / h1; m[i * 3 + 2] = d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); } return m; }); }
  const at = (m, s) => { const n = m.length / 3; let i = 0; while (i < n - 2 && s > m[i * 3 + 3]) i++; const o = i * 3, h = m[o + 3] - m[o], u = cl((s - m[o]) / h, 0, 1), v = 1 - u; return m[o + 1] * (1 + 2 * u) * v * v + m[o + 2] * h * u * v * v + m[o + 4] * u * u * (3 - 2 * u) - m[o + 5] * h * u * u * v; };
  api.ways = WAY; api.ci = CI; api.chan = (way, c, s) => at((WAY[way] || WAY.cross).t[CI[c]], cl(s, 0, 1));
  const LSC = api.LSC = .82;   /* the leg those places are measured in */
  const H6 = [0, 0, 0, 0, 0, 0], L4 = [0, 0, 0, 0], F6 = [0, 0, 0, 0, 0, 0, 0, 0], PL = [0, 0], CV = new Float64Array(CH.length), KN = api.knee = [new Float64Array(3), new Float64Array(3)], R9 = new Float64Array(9), T9 = new Float64Array(9), G9 = new Float64Array(9);
  const euler = (o, x, y, z) => { const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z); o[0] = cy * cz + sy * sx * sz; o[1] = -cy * sz + sy * sx * cz; o[2] = sy * cx; o[3] = cx * sz; o[4] = cx * cz; o[5] = -sx; o[6] = -sy * cz + cy * sx * sz; o[7] = sy * sz + cy * sx * cz; o[8] = cy * cx; };
  const REST = [-.82, -.90], BALL = .135;   /* a foot at rest on its outer edge points down; the ball is this far ahead of the ankle */
  /* one leg, from where its foot is and the way its knee points, written as the rig's angles. s: -1 left, 1 right. (hx0, hy0): the hips' place. */
  function leg(d, s, py0, o) {
    const u = d.u, l1 = d.l1, l2 = d.l2, up = CV[o + 7], flat = CV[o + 6], bl = BALL * d.K * flat, ax0 = CV[o] * u - CV[0] * u + s * d.out * (1 - flat), ay0 = CV[o + 1] * u + d.ank + bl * Math.sin(Math.max(0, up)), az0 = -(CV[o + 2] * u - CV[2] * u + bl * (1 - Math.cos(up)));
    /* from the hip joint, in the pelvis' own frame; the left is worked as if it were a right one */
    const vx = ax0, vy = ay0 - py0, vz = az0, kx = CV[o + 3] * s, ky = CV[o + 4], kz = -CV[o + 5];
    let ax = (R9[0] * vx + R9[3] * vy + R9[6] * vz) * s - d.hx, ay = R9[1] * vx + R9[4] * vy + R9[7] * vz - d.hy, az = R9[2] * vx + R9[5] * vy + R9[8] * vz - d.hz, px = (R9[0] * kx + R9[3] * ky + R9[6] * kz) * s, py = R9[1] * kx + R9[4] * ky + R9[7] * kz, pz = R9[2] * kx + R9[5] * ky + R9[8] * kz;
    let L = Math.hypot(ax, ay, az) || 1e-4; const D = cl(L, Math.abs(l1 - l2) + .03, l1 + l2 - .002); ax /= L; ay /= L; az /= L;
    const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); let k = px * ax + py * ay + pz * az; px -= k * ax; py -= k * ay; pz -= k * az; L = Math.hypot(px, py, pz) || 1; px /= L; py /= L; pz /= L;
    const tx = (ax * a + px * h) / l1, ty = (ay * a + py * h) / l1, tz = (az * a + pz * h) / l1, sx = (ax * D - tx * l1) / l2, sy = (ay * D - ty * l1) / l2, sz = (az * D - tz * l1) / l2, kn = KN[s < 0 ? 0 : 1], qx = s * (d.hx + tx * l1), qy = d.hy + ty * l1, qz = d.hz + tz * l1;
    kn[0] = R9[0] * qx + R9[1] * qy + R9[2] * qz; kn[1] = py0 + R9[3] * qx + R9[4] * qy + R9[5] * qz; kn[2] = R9[6] * qx + R9[7] * qy + R9[8] * qz;
    /* the thigh's frame: down its length, and the side the calf folds to */
    k = tx * sx + ty * sy + tz * sz; let zx = sx - k * tx, zy = sy - k * ty, zz = sz - k * tz; L = Math.hypot(zx, zy, zz); if (L < 1e-3) { zx = 0; zy = 0; zz = 1; L = 1; } zx /= L; zy /= L; zz /= L;
    const Yx = -tx * s, Yy = -ty, Yz = -tz, Zx = zx * s, Xx = Yy * zz - Yz * zy, Xy = Yz * Zx - Yx * zz, Xz = Yx * zy - Yy * Zx, base = s < 0 ? 0 : 3, f = -Math.acos(cl(k, -1, 1));
    H6[base] = Math.asin(cl(-zy, -1, 1)); H6[base + 1] = Math.atan2(Zx, zz); H6[base + 2] = Math.atan2(Xy, Yy); L4[base ? 2 : 0] = H6[base]; L4[base ? 3 : 1] = f;
    /* the foot: how it must turn on the shin for its sole to lie as asked, the toes turned out a little toward the knee */
    const j = base ? 1 : 0; let fp = REST[j], fy = 0, fz = 0;
    if (flat > .001) {
      const cf = Math.cos(f), sf = Math.sin(f), out = cl(Math.atan2(CV[o + 3], Math.max(.05, CV[o + 5])) * .62, 0, .62) + .10; euler(G9, -up, -s * out, 0);
      /* the shin's axes, standing in the world */
      for (let c = 0; c < 3; c++) { const x = c === 0 ? Xx : c === 1 ? Yx * cf + Zx * sf : Zx * cf - Yx * sf, y = c === 0 ? Xy : c === 1 ? Yy * cf + zy * sf : zy * cf - Yy * sf, z = c === 0 ? Xz : c === 1 ? Yz * cf + zz * sf : zz * cf - Yz * sf; for (let r = 0; r < 3; r++) T9[r * 3 + c] = R9[r * 3] * x + R9[r * 3 + 1] * y + R9[r * 3 + 2] * z; }
      const m = (r, c) => T9[r] * G9[c] + T9[3 + r] * G9[3 + c] + T9[6 + r] * G9[6 + c]; const X1 = Math.asin(cl(-m(1, 2), -1, 1)), Y1 = Math.atan2(m(0, 2), m(2, 2)), Z1 = Math.atan2(m(1, 0), m(1, 1));
      fp = mix(fp, cl(X1, -1, .66), flat); fy = cl(Y1, -.6, .6) * flat; fz = cl(Z1, -.55, .55) * flat;
    }
    F6[j * 2] = fp; F6[j * 2 + 1] = flat * cl(up, 0, 1.15); F6[4 + j] = fy; F6[6 + j] = fz;
  }
  /* A: the pose being made. up: 0 sitting, 1 on their feet; way: how they get there */
  api.pose = (A, D, up, way) => {
    const d = dims(D), t = (WAY[way] || WAY.cross).t, top = D.legLen + d.hy; for (let i = 0; i < CV.length; i++) CV[i] = at(t[i], up); euler(R9, CV[3], CV[4], CV[5]);
    let hip = CV[1] * top; const py = () => hip - (R9[4] * d.hy + R9[5] * d.hz); let p = py(); leg(d, -1, p, 6); leg(d, 1, p, 14);
    /* a knee on the ground carries weight: it never goes into it */
    const low = Math.min(KN[0][1], KN[1][1]) - .052 * d.K; if (up > 0 && low < 0) { hip -= low; p = py(); leg(d, -1, p, 6); leg(d, 1, p, 14); }
    A.P0[0] = p; A.P0[1] = CV[3]; A.P0[2] = CV[4]; A.P0[3] = CV[5]; A.legs = L4; A.hips16 = H6; A.feet = F6; A.plant = PL; A.kL = A.kR = 0; api.sit = 1 - ss((CV[1] - .17) / .30); api.low = true; api.c = CV; return CV;
  };
  /* where the hips are by then, from the spot they sat on: to the right and ahead, in metres. The feet stay where the table puts them */
  /* the same movement through their own eyes, for a first-person view: how much of the height is gained (it dips first), and how far the eyes swing to the
     right and ahead of a straight line up, in metres (ahead is held to .6 of it, for comfort); o[3]: how much the head is bent down. .66 is hips to eyes, .30 of it the bend of the back */
  api.eye = (o, way, up) => {
    const e = (c, u) => at((WAY[way] || WAY.cross).t[CI[c]], u), top = .87, y = u => { const b = e('tip', u) + (u < 1 ? -.24 * (1 - u) * (1 - u) : 0), q = b + e('chest', u) * .75; return e('hip', u) * top + .36 * Math.cos(b) + .30 * Math.cos(q); }, f = u => { const b = e('tip', u) + (u < 1 ? -.24 * (1 - u) * (1 - u) : 0), q = b + e('chest', u) * .75; return e('hz', u) * LSC - .36 * Math.sin(b) - .30 * Math.sin(q); };
    const u = cl(up, 0, 1), y0 = y(0), k = (y(u) - y0) / (y(1) - y0); o[0] = k; o[1] = e('hx', u) * LSC - .3 * Math.sin(e('roll', u) + e('croll', u)); o[2] = f(u) - mix(f(0), f(1), ss(u)); o[2] *= .6; o[3] = e('tip', u) - e('tip', 0) * (1 - ss(u)) + e('chest', u) + e('nod', u) * 1.1; return o;
  };
  api.off = (o, way, up) => { const w = WAY[way] || WAY.cross; o[0] = at(w.t[0], up) * LSC; o[1] = at(w.t[2], up) * LSC; return o; };

  /* ---------- 2. hands put somewhere exact ---------- */
  /* What one person's two hands are asked to do, kept by the scene and read when that person is drawn. A hand: at, the wrist; kn, how much of the
     way to its own knee instead (ko from the knee); m, how much of the way to its own mouth (mo from the lips); el, where the elbow points; pn, where
     the palm faces; b, the wrist's bend (+ toward the palm); shape, a hand shape of 055v; w, how much of all that (0 leaves the pose's own arm).
     Metres before the person: x to their right, y up from the ground, z behind them (ahead is negative) */
  const F3 = (a, b, c) => Float64Array.of(a, b, c);
  const hand = s => ({ s, w: 0, at: F3(s * .1, .3, -.2), kn: 0, ot: 0, ko: F3(0, .055, .085), m: 0, mo: F3(.05, -.085, -.07), el: F3(s * .5, -.8, .3), pn: F3(0, -1, 0), b: 0, shape: null });
  const person = () => ({ l: hand(-1), r: hand(1), wr: [0, 0], at: -1e9, lean: 0, turn: 0, nod: 0, tilt: 0 });
  /* a place for a hand, made once and mixed in: api.into(hand, how much, place). Written for a right hand; a left one is mirrored */
  api.place = o => ({ at: F3(...(o.at || [.1, .3, -.2])), kn: o.kn || 0, ko: F3(...(o.ko || [0, .055, .085])), ot: o.ot || 0, m: o.m || 0, mo: F3(...(o.mo || [.05, -.085, -.07])), el: F3(...(o.el || [.5, -.8, .3])), pn: F3(...(o.pn || [0, -1, 0])), b: o.b || 0, shape: o.shape || null });
  api.into = (h, w, p) => {
    if (!(w > 0)) return; if (w > 1) w = 1; const s = h.s, a = h.w < .001 ? 1 : w; for (let i = 0; i < 3; i++) { const k = i ? 1 : s; h.at[i] += (p.at[i] * k - h.at[i]) * a; h.ko[i] += (p.ko[i] * k - h.ko[i]) * a; h.mo[i] += (p.mo[i] * k - h.mo[i]) * a; h.el[i] += (p.el[i] * k - h.el[i]) * a; h.pn[i] += (p.pn[i] * k - h.pn[i]) * a; }
    h.kn += (p.kn - h.kn) * a; if (p.kn) h.ot = p.ot; h.m += (p.m - h.m) * a; h.b += (p.b - h.b) * a; h.w += (1 - h.w) * w; if (w > .5 || !h.shape) h.shape = p.shape;
  };
  const who = new Map(); let cur = null;
  /* asked for each frame: everything back to nothing, ready to be mixed again */
  api.hands = dna => { let q = who.get(dna.uid); if (!q) who.set(dna.uid, q = person()); q.l.w = q.r.w = q.l.kn = q.r.kn = q.l.m = q.r.m = q.lean = q.turn = q.nod = q.tilt = 0; q.l.shape = q.r.shape = null; q.at = performance.now(); return q; };
  api.who = who;
  const v3 = () => new Float64Array(3), S0 = v3(), E0 = v3(), T0 = v3(), P0 = v3(), N0 = v3(), X = v3(), Y = v3(), Z = v3(), U = v3(), V = v3();
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1e-9; a[0] /= l; a[1] /= l; a[2] /= l; return l; }, cross = (o, a, b) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; };
  const lip = F3(0, .05, -.09);   /* the lips, from the head's joint */
  function arm(L, W, base, h, ba) {
    const right = ba === 5, cl_ = right ? 17 : 16, lo = ba + 1, tw = right ? 20 : 18, wr = right ? 21 : 19, sc = Math.hypot(base[4], base[5], base[6]) || 1, w = h.w;
    for (let i = 0; i < 3; i++) { S0[i] = W[ba][12 + i]; E0[i] = W[lo][12 + i]; T0[i] = W[wr][12 + i]; }
    const l1 = Math.hypot(E0[0] - S0[0], E0[1] - S0[1], E0[2] - S0[2]), l2 = Math.hypot(T0[0] - E0[0], T0[1] - E0[1], T0[2] - E0[2]);
    for (let i = 0; i < 3; i++) P0[i] = E0[i] - (S0[i] + T0[i]) * .5; unit(P0);
    /* where it should be, in the world, and which way the elbow goes: part of the way from what the pose had */
    const kn = KN[(right ? 1 : 0) ^ (h.ot ? 1 : 0)], ax = mix(h.at[0], kn[0] + h.ko[0], h.kn), ay = mix(h.at[1], kn[1] + h.ko[1], h.kn), az = mix(h.at[2], kn[2] + h.ko[2], h.kn), H = W[2];
    for (let i = 0; i < 3; i++) { let q = base[i] * ax + base[4 + i] * ay + base[8 + i] * az + base[12 + i]; if (h.m > 0) q += (H[12 + i] + H[4 + i] * lip[1] + H[8 + i] * lip[2] + base[i] * h.mo[0] + base[4 + i] * h.mo[1] + base[8 + i] * h.mo[2] - q) * h.m;
      T0[i] += (q - T0[i]) * w; P0[i] += ((base[i] * h.el[0] + base[4 + i] * h.el[1] + base[8 + i] * h.el[2]) / sc - P0[i]) * w; }
    /* a forearm need not stand straight on its elbow: Mateo's leaves it nine degrees outwards, as a living man's does, and his wrist came to lie 4 to 8 cm beside its place. So it is asked where the wrist really is
       and aimed again by what is missing; whoever has straight arms is there the first time */
    const was = Math.atan2(L[tw][8], L[tw][0]); for (let i = 0; i < 3; i++) { W0[i] = T0[i]; P2[i] = P0[i]; }
    for (let turn = 0; turn < 5; turn++) {
      if (!aim(L, W, base, h, ba, l1, l2, sc, w, right, was)) break; let far = 0; hMul(M1, W[cl_], L[ba]); hMul(M2, M1, L[lo]); hMul(M1, M2, L[tw]); const q = L[wr];
      for (let i = 0; i < 3; i++) { const d = W0[i] - (M1[i] * q[12] + M1[4 + i] * q[13] + M1[8 + i] * q[14] + M1[12 + i]); far += d * d; T0[i] += d; P0[i] = P2[i]; } if (far < 4e-7 * sc * sc) break;
    }
  }
  const W0 = v3(), P2 = v3(), M1 = new Float32Array(16), M2 = new Float32Array(16);
  /* one try: the arm set so that a straight one would reach T0. False when that is out of its reach */
  function aim(L, W, base, h, ba, l1, l2, sc, w, right, was) {
    const cl_ = right ? 17 : 16, lo = ba + 1, tw = right ? 20 : 18;
    for (let i = 0; i < 3; i++) U[i] = T0[i] - S0[i]; const way = unit(U), D = cl(way, Math.abs(l1 - l2) + .02 * sc, (l1 + l2) * .995), k = dot(P0, U); for (let i = 0; i < 3; i++) P0[i] -= U[i] * k; unit(P0);
    const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), r = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    for (let i = 0; i < 3; i++) { V[i] = U[i] * D; Y[i] = (U[i] * a + P0[i] * r) / l1; } for (let i = 0; i < 3; i++) V[i] = (V[i] - Y[i] * l1) / l2;   /* Y down the upper arm, V down the forearm */
    const c = cl(dot(Y, V), -1, 1); for (let i = 0; i < 3; i++) Z[i] = -(V[i] - Y[i] * c); if (unit(Z) < 1e-4) for (let i = 0; i < 3; i++) Z[i] = W[ba][8 + i] / sc; for (let i = 0; i < 3; i++) Y[i] = -Y[i]; cross(X, Y, Z);
    const M = L[ba], P = W[cl_]; for (let i = 0; i < 3; i++) { M[i] = (P[i * 4] * X[0] + P[i * 4 + 1] * X[1] + P[i * 4 + 2] * X[2]) / sc; M[4 + i] = (P[i * 4] * Y[0] + P[i * 4 + 1] * Y[1] + P[i * 4 + 2] * Y[2]) / sc; M[8 + i] = (P[i * 4] * Z[0] + P[i * 4 + 1] * Z[1] + P[i * 4 + 2] * Z[2]) / sc; }
    const f = Math.acos(c), F = L[lo]; hTRS(F, F[12], F[13], F[14], f, 0, 0);
    { /* the palm looks to the body's middle when the forearm is not turned: how far must it turn to look where it should */
      for (let i = 0; i < 3; i++) N0[i] = (base[i] * h.pn[0] + base[4 + i] * h.pn[1] + base[8 + i] * h.pn[2]) / sc; const cf = Math.cos(f), sf = Math.sin(f); for (let i = 0; i < 3; i++) U[i] = Z[i] * cf - Y[i] * sf;
      const m = L[tw]; let to = right ? Math.atan2(dot(N0, U), -dot(N0, X)) : Math.atan2(-dot(N0, U), dot(N0, X)); if (right ? to > 2.6 : to < -2.6) to += right ? -6.2831853 : 6.2831853; to = cl(to, right ? -1.9 : -1.7, right ? 1.7 : 1.9); hTRS(m, m[12], m[13], m[14], 0, was + (to - was) * w, 0); }
    return way === D;
  }
  api.arm = arm;   /* one arm put somewhere exact, for other scenes too (his palms on his own skin when he washes: 055zn) */
  const reach = (L, W, base, D) => { const q = cur; if (!q) return; try { lip[1] = (D.headH || .22) * .26; lip[2] = -(D.headH || .22) * .40; if (q.l.w > .001) arm(L, W, base, q.l, 3); if (q.r.w > .001) arm(L, W, base, q.r, 5); } catch (e) { api.err = api.err || String(e && e.stack || e).slice(0, 400); } };
  if (typeof HH !== 'undefined' && HH.on) {
    HH.on('poseBones:pose', (A, D, dn) => { api.sit = 0; api.low = false; api.uid = dn ? dn.uid : null; }, { id: 'suppermat16-clear', owner: 'claude1', order: 8990 });
    HH.on('poseBones:pose', (A, D, dn, o) => {
      cur = null; if (!o || !api.low || !dn) return; const q = who.get(dn.uid); if (!q || performance.now() - q.at > 900) return;
      A.T1[0] += q.lean; A.T1[1] += q.turn; A.H1[0] += q.nod; A.H1[2] += q.tilt; if (q.l.w < .001 && q.r.w < .001) return;
      cur = q; A.reach16 = reach; if (q.l.shape) o.handL16 = q.l.shape; if (q.r.shape) o.handR16 = q.r.shape; q.wr[0] = q.l.b; q.wr[1] = q.r.b; o.wrist16 = q.wr;   /* 055v bends the wrists and closes the fingers */
    }, { id: 'suppermat16-hands', owner: 'claude1', order: 9050 });
  }

  /* ---------- 3. the lap ---------- */
  const LB = new Float32Array(56 * 16);
  api.lap = (dn, B) => {
    if (!api.low || !dn || dn.uid !== api.uid || !B) return null; LB.set(B.subarray(0, 896)); const sc = Math.hypot(B[0], B[1], B[2]) || 1;
    for (let s = 0; s < 2; s++) { const t = (s ? 9 : 7) * 16, k = (s ? 10 : 8) * 16; for (let i = 0; i < 3; i++) { Y[i] = B[t + 4 + i]; X[i] = B[i] / sc; } unit(Y); const d = dot(X, Y); for (let i = 0; i < 3; i++) X[i] -= Y[i] * d; unit(X); cross(Z, X, Y);
      /* past the knee the cloth hangs down */
      const droop = 1.15 * api.sit, c = Math.cos(droop), n = Math.sin(droop);
      for (let i = 0; i < 3; i++) { LB[t + i] = LB[k + i] = X[i] * sc; LB[t + 4 + i] = Y[i] * sc; LB[t + 8 + i] = Z[i] * sc; LB[k + 4 + i] = (Y[i] * c - Z[i] * n) * sc; LB[k + 8 + i] = (Y[i] * n + Z[i] * c) * sc; } }
    return LB;
  };

  /* ---------- 4. the spread ---------- */
  const LS = typeof LEADSKIN16 !== 'undefined' ? LEADSKIN16 : null, CM = typeof CLOTH16 !== 'undefined' ? CLOTH16 : null, ST = 20, TAU = Math.PI * 2;
  /* one point: where, which way it faces, metres across and down what it is made of, metres to its edge, what it is made of, a number of its own,
     how much of the second colour, how much sky it sees, wear or gloss, and its two colours (as light) */
  function maker() { const v = [], ix = []; return { v, ix, n: 0, put(x, y, z, nx, ny, nz, mx, my, e, kind, seed, show, ao, wear, A, B) { v.push(x, y, z, nx, ny, nz, mx, my, e, kind, seed, show, ao, wear, A[0], A[1], A[2], B[0], B[1], B[2]); return this.n++; }, tri(a, b, c) { ix.push(a, b, c); } }; }
  const K = { hair: 0, fleece: 2, twine: 5, clay: 10, crust: 11, crumb: 12, gofio: 13, fig: 14, cheese: 15, milk: 16, leaf: 17, char: 18, stone: 19, ash: 20, soft: 30 };
  const HC = (a, b, c) => { const h = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453; return h - Math.floor(h); };
  const nz2 = (x, z, s) => { const i = Math.floor(x), k = Math.floor(z), f = x - i, g = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(HC(i, k, s), HC(i + 1, k, s), u), mix(HC(i, k + 1, s), HC(i + 1, k + 1, s), u), v); };
  /* thrown by hand, never quite round. prof: radius and height, up the outside, over the rim and down the inside */
  function lathe(G, prof, x, y, z, seg, kind, A, B, o) {
    o = o || {}; const s = o.seed || 1, wob = o.wob ?? .014, base = G.n, m = prof.length; let run = 0; const f = a => 1 + wob * (Math.sin(a * 2 + s) * .6 + Math.sin(a * 3 + s * 2.3) * .4);
    for (let i = 0; i < m; i++) { const p = prof[i], a = prof[Math.max(0, i - 1)], b = prof[Math.min(m - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; if (i) run += Math.hypot(p[0] - a[0], p[1] - a[1]);
      for (let k = 0; k <= seg; k++) { const th = k / seg * TAU, r = p[0] * f(th), c = Math.cos(th), n = Math.sin(th); G.put(x + c * r, y + p[1] + (o.tilt || 0) * c * r, z + n * r, c * dy / l, -dr / l, n * dy / l, th * (o.ru || .1), run, 9, p[2] ?? kind, s, p[3] ?? .3, p[4] ?? 1, o.wear ?? .3, A, B); } }
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < seg; k++) { const a = base + i * (seg + 1) + k, b = a + seg + 1; G.tri(a, b, a + 1); G.tri(a + 1, b, b + 1); }
  }
  /* a round lump: a fig, a ball of gofio, a stone */
  function lump(G, x, y, z, rx, ry, rz, kind, A, B, s, rough, o) {
    o = o || {}; const nu = o.nu || 12, nv = o.nv || 8, base = G.n, P = [], q = (i, j) => P[(j < 0 ? 0 : j > nv ? nv : j) * (nu + 1) + ((i + nu) % nu)];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const t = (i % nu) / nu * TAU, f = j / nv * Math.PI, c = Math.sin(f), d = 1 + rough * ((nz2(Math.cos(t) * c * 1.7 + 7, Math.sin(t) * c * 1.7 + Math.cos(f) * 1.9 + 5, s) - .5) * 1.6 + (nz2(Math.cos(t) * c * 4 + 3, Math.sin(t) * c * 4 + Math.cos(f) * 4 + 9, s + 3) - .5) * .5); P.push([Math.cos(t) * c * rx * d, -Math.cos(f) * ry * d, Math.sin(t) * c * rz * d]); }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P[j * (nu + 1) + i], a = q(i - 1, j), b = q(i + 1, j), c = q(i, j - 1), e = q(i, j + 1); let nx = (e[1] - c[1]) * (b[2] - a[2]) - (e[2] - c[2]) * (b[1] - a[1]), ny = (e[2] - c[2]) * (b[0] - a[0]) - (e[0] - c[0]) * (b[2] - a[2]), nz = (e[0] - c[0]) * (b[1] - a[1]) - (e[1] - c[1]) * (b[0] - a[0]), l = Math.hypot(nx, ny, nz); if (l < 1e-9 || j === 0 || j === nv) { nx = 0; ny = j ? 1 : -1; nz = 0; l = 1; } if (nx * p[0] + ny * p[1] + nz * p[2] < 0) l = -l;
      G.put(x + p[0], y + p[1], z + p[2], nx / l, ny / l, nz / l, i / nu * TAU * (rx + rz) * .5, j / nv * Math.PI * ry, 9, kind, s, o.show ?? .3, mix(o.ao ?? .45, 1, cl(p[1] / ry * .6 + .55, 0, 1)), o.wear ?? .2, A, B); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + nu + 1; G.tri(a, b, a + 1); G.tri(a + 1, b, b + 1); }
  }
  /* a grid laid on the ground: a skin, a leaf. at(u, v) gives x, z, lift, metres to its edge, metres across, metres down, or null */
  function cloth(G, nu, nv, at, gy, kind, A, B, o) {
    const base = G.n, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = at(i / nu, j / nv); p.push(gy(p[0], p[1]) + p[2]); P.push(p); }
    const q = (i, j) => P[cl(j, 0, nv) * (nu + 1) + cl(i, 0, nu)];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = q(i, j), a = q(i - 1, j), b = q(i + 1, j), c = q(i, j - 1), e = q(i, j + 1), ux = b[0] - a[0], uy = b[6] - a[6], uz = b[1] - a[1], vx = e[0] - c[0], vy = e[6] - c[6], vz = e[1] - c[1]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1; if (ny < 0) l = -l;
      G.put(p[0], p[6], p[1], nx / l, ny / l, nz / l, p[4], p[5], p[3], kind, o.seed, o.show ?? 0, o.ao ? o.ao(p[0], p[1]) : 1, o.wear ?? .4, A, B); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + nu + 1; G.tri(a, b, a + 1); G.tri(a + 1, b, b + 1); }
  }
  /* a goat's skin, neck first: how wide it is along its length, with the legs left on */
  const SKIN = [[0, .07], [.06, .10], [.13, .13], [.19, .30], [.24, .37], [.29, .30], [.40, .25], [.55, .255], [.68, .28], [.76, .39], [.82, .42], [.88, .29], [.94, .13], [1, .03]];
  const wide = v => { for (let i = 1; i < SKIN.length; i++) if (v <= SKIN[i][0]) { const a = SKIN[i - 1], b = SKIN[i]; return mix(a[1], b[1], ss((v - a[0]) / (b[0] - a[0]))); } return .03; };
  function skin(G, x, z, yaw, len, gy, kind, A, B, s, show, ao, sat) {
    const c = Math.cos(yaw), n = Math.sin(yaw), k = len / .98;
    cloth(G, 26, 34, (u, v) => { const e = 1 - Math.abs(u * 2 - 1), w = wide(v) * k * (1 + .10 * (nz2(v * 9 + (u < .5 ? 0 : 40), s, 1) - .5)), a = (u * 2 - 1) * w, b = (v - .52) * len + .03 * Math.sin(u * 5 + s), X = x + a * c + b * n, Z = z - a * n + b * c, d = Math.min(e * w, v * len + .01, (1 - v) * len + .01), r = Math.hypot(X - sat[0], Z - sat[1]);
      return [X, Z, .002 + (kind === K.fleece ? .022 : .008) * ss(d / .035) + .026 * (nz2(a * 6 + s * 3, b * 5, 4) - .35) * ss(d / .12) * ss((r - .16) / .16), d + .003, a, b]; }, gy, kind, A, B, { seed: s, show, wear: .5, ao });
  }
  const lin = c => [c[0] * (c[0] * (c[0] * .305306 + .682171) + .012523), c[1] * (c[1] * (c[1] * .305306 + .682171) + .012523), c[2] * (c[2] * (c[2] * .305306 + .682171) + .012523)], C = (r, g, b) => lin([r / 255, g / 255, b / 255]);
  const COL = { clay: C(118, 74, 48), clayD: C(68, 42, 30), clay2: C(96, 62, 44), black: C(46, 36, 31), crust: C(156, 94, 40), crustD: C(82, 40, 16), crumb: C(196, 150, 88), crumbD: C(150, 98, 48), gofio: C(172, 130, 82), fig: C(58, 37, 33), figD: C(98, 70, 52), milk: C(182, 171, 148), cheese: C(196, 178, 138), rind: C(150, 114, 68), leaf: C(80, 72, 34), leafD: C(56, 50, 25), rush: C(140, 114, 78), rushD: C(92, 70, 44), goat: C(128, 94, 62), goatD: C(48, 34, 26), pale: C(140, 122, 96), ash: C(124, 114, 104), char: C(30, 25, 23), stone: C(72, 61, 53), stoneD: C(44, 37, 33), O: [0, 0, 0] };
  /* the clay: a shallow dish, a deep gánigo, a small bowl */
  const DISH = r => [[r * .52, 0], [r * .74, .006], [r * .94, .020], [r, .031], [r * 1.005, .034], [r * .985, .036], [r * .93, .029], [r * .74, .016], [r * .4, .012], [.001, .0115]];
  const BOWL = (r, h) => [[r * .34, 0], [r * .60, h * .07], [r * .84, h * .30], [r * .97, h * .62], [r, h * .90], [r * 1.02, h * .985], [r * 1.0, h], [r * .955, h * .985], [r * .93, h * .80], [r * .86, h * .5, 10, .3, .72], [r * .62, h * .2, 10, .3, .5], [.001, h * .09, 10, .3, .45]];
  let prog = null, buf = null, part = null, built = null, tex = null;
  /* ---------- the light of a small flame ----------
     A lamp of fat burns a hand above the mat. From there every bowl, dish and shin throws a long shadow outward, sharp where it starts and soft where it ends, because the flame is as wide as a thumb.
     Nothing of that moves, so it is worked out once, for a square of ground EX metres to each side: what the lamp reaches past the clay (red), how open to the sky it is beside the clay (green),
     what the hearth's fire reaches past the clay (blue), and what the lamp reaches past the people who sit there (alpha: let go again when they get up). */
  const EX = 1.62, BK = 224, FLH = .108, SITH = .17;
  function bake(o, onY) {
    const px = new Uint8Array(BK * BK * 4), L = o.lamp || { x: o.x, z: o.z }, F = o.hearth, D = [];
    for (const d of o.dishes) { const h = d.h ? d.h + .013 : .046; D.push([d.x, d.z, d.r, h, d.h ? .34 : .52]); if (d.fill && d.fill.dome) D.push([d.x, d.z, d.r * .7, h + d.fill.dome, .4]); } if (o.lamp) D.push([L.x, L.z, .058, .055, .6]);
    for (const l of o.lumps || []) if (!l.ground && l.y > .02 && l.r > .03) D.push([l.x, l.z, l.r * .95, l.y + l.r * .7 + .013, .8]);
    /* does the straight way from the flame at (fx, fz), fh up, to a spot on the mat pass through the clay? */
    const past = (X, Z, fx, fz, fh, skip) => { const dx = fx - X, dz = fz - Z, q = dx * dx + dz * dz || 1e-6; for (const d of D) { const ex = d[0] - X, ez = d[1] - Z; if (skip && ex * ex + ez * ez < d[2] * d[2]) continue;   /* on the dish itself: only what stands round it counts */ const t = (ex * dx + ez * dz) / q; if (t < -.05 || t > 1.05) continue; const m = Math.hypot(ex - dx * t, ez - dz * t); if (m >= d[2]) continue;
        const half = Math.sqrt(d[2] * d[2] - m * m) / Math.sqrt(q), t0 = Math.max(0, t - half), t1 = Math.min(1, t + half); if (t1 <= 0 || t0 >= 1) continue; if (fh * t0 < d[3]) return 0; } return 1; };
    const seat = (X, Z, fx, fz) => { let v = 1; for (const s of o.seats) { const c = Math.cos(s.yaw), n = Math.sin(s.yaw), w = q => { const x = q[0] - s.x, z = q[1] - s.z; return [(x * c - z * n) / .37, (x * n + z * c + .17) / .19]; }, a = w([X, Z]), b = w([fx, fz]), dx = b[0] - a[0], dz = b[1] - a[1], t = cl(-(a[0] * dx + a[1] * dz) / (dx * dx + dz * dz || 1e-6), 0, 1), m = Math.hypot(a[0] + dx * t, a[1] + dz * t); v = Math.min(v, ss((m - .80) / .42)); } return v; };
    const LS_ = [[0, 0, 0], [.017, .006, .008], [-.015, .010, -.006], [.004, -.017, .014], [-.007, -.012, -.012], [.012, .015, -.002]], FS_ = [[-.13, .05, 0], [0, 0, .1], [.12, .07, .05], [.02, -.12, .16], [-.05, .13, .22]];
    for (let j = 0; j < BK; j++) for (let i = 0; i < BK; i++) { const X = o.x + ((i + .5) / BK * 2 - 1) * EX, Z = o.z + ((j + .5) / BK * 2 - 1) * EX, k = (j * BK + i) * 4, r = Math.hypot(X - o.x, Z - o.z); if (r > EX * 1.02) { px[k + 1] = 255; px[k + 2] = 255; continue; }
      let a = 0; for (const q of LS_) a += past(X, Z, L.x + q[0], L.z + q[1], FLH + q[2], 1); let b = 0; if (F) for (const q of FS_) b += past(X, Z, F.x + q[0], F.z + q[1], .16 + q[2], 1); else b = FS_.length;
      let g = 1; for (const d of D) { const m = Math.hypot(X - d[0], Z - d[1]), base = d[2] * (d[4] < .5 ? .52 : .74); if (m < d[2] * .97) continue; g *= mix(.22, 1, ss((m - base) / (d[2] * .5 + d[3] * .5))); }
      px[k] = a / LS_.length * 255; px[k + 1] = g * 255; px[k + 2] = b / FS_.length * 255; px[k + 3] = seat(X, Z, L.x, L.z) * 255; }
    if (!tex) tex = gl.createTexture(); const was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, BK, BK, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, was);
    api.baked = { px, n: BK, ex: EX, x: o.x, z: o.z, lamp: [L.x, onY(L.x, L.z), L.z] };
    mid[0] = o.x; mid[1] = onY(L.x, L.z); mid[2] = o.z; mid[3] = EX; flame[0] = L.x; flame[1] = mid[1] + FLH; flame[2] = L.z; flame[3] = 6; near.m[2] = o.x; near.m[3] = o.z;
    for (let i = 0; i < 6; i++) { const q = o.seats[i], l = q ? Math.hypot(q.x - L.x, q.z - L.z) || 1 : 1; dirs[i * 3] = q ? (q.x - L.x) / l : 0; dirs[i * 3 + 1] = q ? (q.z - L.z) / l : 0; dirs[i * 3 + 2] = q && !q.empty ? 1 : 0; }
  }
  const mid = new Float32Array(4), flame = new Float32Array(4), dirs = new Float32Array(18), near = { n: 0, a: new Float32Array(48), m: Float32Array.of(.58, 4, 0, 0) };
  /* where somebody's body is this frame, for the light: i 0 to 4, up 0 sitting, 1 on their feet; here: 1 still in their place. Two balls: chest and lap */
  api.body = (i, x, y, z, yaw, up, here) => { const o = 8 + i * 8, a = near.a; if (i > 4) return; dirs[i * 3 + 2] = here; if (here < 0) { a[o + 1] = a[o + 5] = -99; dirs[i * 3 + 2] = 0; return; } const fx = -Math.sin(yaw), fz = -Math.cos(yaw), k = .03 + .02 * up, l = .16 * (1 - up);
    a[o] = x + fx * k; a[o + 1] = y + mix(.43, 1.22, up); a[o + 2] = z + fz * k; a[o + 3] = .165; a[o + 4] = x + fx * l; a[o + 5] = y + mix(.12, .62, up); a[o + 6] = z + fz * l; a[o + 7] = mix(.23, .15, up); };
  /* and Lisuna's own two hands, held over the mat. y: under the ground when they are nowhere near it */
  api.palm = (i, x, y, z) => { const a = near.a, o = i * 4; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = .05; };
  /* o: { x, y, z } the middle of the mat, gy(x, z) the ground, mats: skins to sit on, dishes, bowls ... what lies where (made by the scene) */
  api.make = (key, o) => {
    if (built === key || !LS || !CM) return; const G = maker(), gy = o.gy, discs = [], dim = [];
    const shade = (x, z) => { let a = 1; for (const d of discs) { const r = Math.hypot(x - d[0], z - d[1]); a *= mix(d[3], 1, ss((r - d[2] * .72) / (d[2] * .85))); } return a; };
    for (const d of o.dishes) discs.push([d.x, d.z, d.r, .34]); for (const d of o.lumps || []) if (d.ground) discs.push([d.x, d.z, d.r * 1.1, .5]); for (const s of o.seats) discs.push([s.x, s.z, .21, .22], [s.x - Math.sin(s.yaw) * .30, s.z - Math.cos(s.yaw) * .30, .22, .5]);
    const R = o.r || .74, top = .013; part = {};
    const begin = () => G.ix.length, end = (n, a) => { part[n] = [a, G.ix.length - a]; };
    /* soft shade on the ground under everything that lies on it, first and see-through */
    { const a = begin(), soft = (x, z, r0, r1, k) => { const b = G.n, sg = 36; for (let i = 0; i <= sg; i++) { const t = i / sg * TAU, c = Math.cos(t), n = Math.sin(t); for (const [r, q] of [[r0 * .6, k], [r0, k * .92], [mix(r0, r1, .45), k * .36], [r1, 0]]) { const X = x + c * r, Z = z + n * r; G.put(X, gy(X, Z) + .006, Z, 0, 1, 0, X, Z, 9, K.soft, 0, 0, q, 0, COL.O, COL.O); } } for (let i = 0; i < sg; i++) for (let k = 0; k < 3; k++) { const p = b + i * 4 + k; G.tri(p, p + 1, p + 4); G.tri(p + 1, p + 5, p + 4); } };
      soft(o.x, o.z, R, R + .10, .5); for (const s of o.seats) soft(s.x, s.z, .34, .56, .36);
      /* the lamp stands low, so each of them throws a shadow away from it over the ground behind, wider and fainter as it goes. It goes with them (vL.x: whose) */
      o.seats.forEach((s, w) => { const L = o.lamp || o, d = Math.hypot(s.x - L.x, s.z - L.z) || 1, t0 = Math.atan2(s.z - L.z, s.x - L.x), b = G.n, nu = 12, nv = 9; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv, r = d * .84 + v * 1.9, a = t0 + u * mix(.40, .52, v), X = L.x + Math.cos(a) * r, Z = L.z + Math.sin(a) * r, k = .60 * (1 - ss((Math.abs(u) - mix(.72, .30, v)) / mix(.28, .70, v))) * (1 - ss((v - .12) / .88)) * ss(v / .06); G.put(X, gy(X, Z) + .012, Z, 0, 1, 0, X, Z, 9, K.soft, w + 1, 0, k, 0, COL.O, COL.O); }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = b + j * (nu + 1) + i, q = p + nu + 1; G.tri(p, q, p + 1); G.tri(p + 1, q, q + 1); } }); if (o.hearth) soft(o.hearth.x, o.hearth.z, o.hearth.r, o.hearth.r + .3, .72); for (const l of o.lumps || []) if (l.ground) soft(l.x, l.z, l.r, l.r * 1.7, .5); end('soft', a); }
    const s0 = begin();
    /* the mat: rush stems laid outward, bound round and round. It is made in bands, each with its own number of stems */
    { const bands = 11, sg = 96, w = R / bands; for (let b = 0; b < bands; b++) { const r0 = b * w, r1 = r0 + w, rm = (r0 + r1) / 2, base = G.n; for (let j = 0; j <= 3; j++) { const r = mix(r0, r1, j / 3), e = R - r; for (let i = 0; i <= sg; i++) { const t = i / sg * TAU, c = Math.cos(t), n = Math.sin(t), rr = r + (e < w ? (nz2(i * .7, b, 8) - .5) * .014 * (1 - e / w) : 0), X = o.x + c * rr, Z = o.z + n * rr, wave = .006 * nz2(X * 5 + 9, Z * 5 + 3, 6), up = e < .012 ? .003 : top, bulge = .0035 * Math.sin(j / 3 * Math.PI); const s = Math.cos(j / 3 * Math.PI) * .22; G.put(X, gy(X, Z) + up + wave + bulge, Z, -c * s, 1, -n * s, t * rm, rr + b * .37, e + .004, K.twine, 3.1 + b * 1.7, .24, shade(X, Z) * (j === 0 || j === 3 ? .62 : 1), .45, b === 4 || b === 8 ? COL.rushD : COL.rush, COL.rushD); } }
        for (let j = 0; j < 3; j++) for (let i = 0; i < sg; i++) { const p = base + j * (sg + 1) + i, q = p + sg + 1; G.tri(p, q, p + 1); G.tri(p + 1, q, q + 1); } } }
    const on = (x, z) => gy(x, z) + top + .006;
    for (const s of o.seats) skin(G, s.x + Math.sin(s.yaw) * .03, s.z + Math.cos(s.yaw) * .03, s.yaw + (s.turn || 0), s.len || .98, gy, s.kind ?? K.hair, COL[s.a] || COL.goat, COL[s.b] || COL.goatD, s.seed, s.show ?? .4, shade, [s.x, s.z]);
    for (const d of o.dishes) { const y = (d.ground ? gy(d.x, d.z) : on(d.x, d.z)) + (d.up || 0), deep = d.h; lathe(G, deep ? BOWL(d.r, d.h) : DISH(d.r), d.x, y, d.z, deep ? 40 : 36, K.clay, COL[d.a] || COL.clay, COL[d.b] || COL.clayD, { seed: d.seed, ru: d.r, wear: d.gloss ?? .4 });
      if (d.fill) { const f = d.fill, h = d.h * (f.at || .72), r = d.r * (f.w || .925), m = f.kind; lathe(G, [[r, h, m, .3, .55], [r * .96, h + .002, m, .3, .8], [r * .7, h + (f.dome || 0) * .7, m, .3, 1], [r * .35, h + (f.dome || 0) * .95, m, .3, 1], [.001, h + (f.dome || 0), m, .3, 1]], d.x, y, d.z, 32, m, COL[f.a], COL[f.b], { seed: d.seed + 3, wob: f.wob || .004, ru: r, wear: f.gloss ?? .5 }); } }
    for (const l of o.lumps || []) lump(G, l.x, (l.ground ? gy(l.x, l.z) : on(l.x, l.z)) + l.y, l.z, l.r * (l.sx || 1), l.r * (l.sy || .8), l.r * (l.sz || 1), l.kind, COL[l.a], COL[l.b], l.seed, l.rough ?? .3, { show: l.show, wear: l.wear, ao: l.dark, nu: l.fine ? 18 : 12, nv: l.fine ? 12 : 8 });
    for (const f of o.leaves || []) { const c = Math.cos(f.yaw), n = Math.sin(f.yaw); cloth(G, 8, 12, (u, v) => { const a = u * 2 - 1, w = f.w * Math.pow(Math.sin(Math.PI * Math.min(1, .06 + v * .94)), .7) * (1 - .3 * v), X = a * w, Z = (v - .5) * f.l; return [f.x + X * c + Z * n, f.z - X * n + Z * c, .006 + (f.up || 0) + Math.abs(a) * .012 + .02 * v * v + (f.over ? f.over * Math.sin(Math.PI * v) * (1 - a * a * .6) : 0), Math.min((1 - Math.abs(a)) * w, .02) + .002, X, Z + f.l * .5]; }, on, K.leaf, COL.leaf, COL.leafD, { seed: f.seed, wear: .3 }); }
    if (o.hearth) { const h = o.hearth, yb = gy(h.x, h.z); lathe(G, [[h.r * .98, .004], [h.r * .7, .012], [h.r * .3, .022], [.001, .024]], h.x, yb, h.z, 28, K.ash, COL.ash, COL.char, { seed: 5, wob: .05, ru: h.r });
      for (let i = 0; i < h.n; i++) { const t = i / h.n * TAU + HC(i, 2) * .2, r = h.r * (1.02 + .12 * (HC(i, 5) - .5)), X = h.x + Math.cos(t) * r, Z = h.z + Math.sin(t) * r, q = h.r * (.24 + .09 * HC(i, 9)); lump(G, X, gy(X, Z) + q * .42, Z, q * (.9 + .3 * HC(i, 3)), q * .72, q, K.stone, COL.stone, COL.stoneD, 11 + i * 3.7, .55, { nu: 16, nv: 10, wear: .8, ao: .3 }); }
      for (let i = 0; i < 6; i++) { const t = i * 1.05 + .4, L = h.r * (.95 + .3 * HC(i, 7)), y0 = .030, y1 = .11 + .05 * HC(i, 4), a = G.n, sg = 9, nl = 8; for (let j = 0; j <= nl; j++) { const f = j / nl, d = mix(L, .02, f), rr = (.020 + .006 * HC(i, 6)) * (1 + .22 * (nz2(j * 1.3, i, 5) - .5)) * (f > .97 ? .5 : 1); for (let k = 0; k <= sg; k++) { const w = k / sg * TAU, cx = Math.cos(t), cz = Math.sin(t), ox = -cz * Math.cos(w) * rr, oz = cx * Math.cos(w) * rr, oy = Math.sin(w) * rr; G.put(h.x + cx * d + ox, yb + mix(y0, y1, f) + oy, h.z + cz * d + oz, -cz * Math.cos(w), Math.sin(w), cx * Math.cos(w), w * rr, f * L, 9, K.char, 20 + i * 7.3, f, .5, .1, COL.char, COL.goatD); } }
        for (let j = 0; j < nl; j++) for (let k = 0; k < sg; k++) { const p = a + j * (sg + 1) + k, q = p + sg + 1; G.tri(p, q, p + 1); G.tri(p + 1, q, q + 1); } } }
    end('still', s0);
    /* the birthday cake: a long flat loaf of barley and honey, cut across in eight. A slice lies on its cut face; the two ends are all crust */
    const loaf = (name, len, isEnd, bite) => { const a = begin(), sg = 28, half = t => { const c = Math.cos(t), n = Math.sin(t); return [c * .056 * (1 + .03 * Math.sin(t * 3)), n > 0 ? n * .034 : n * .016]; }, rings = isEnd ? [[0, 1], [.4, .985], [.68, .90], [.86, .72], [.95, .46], [1, .02]] : [[0, 1], [.12, 1.012], [.5, 1.016], [.88, 1.012], [1, 1]];
      const nib = (px, pz) => { if (!bite) return 0; const dx = px - .050, dz = pz - .012; return cl((.036 - Math.hypot(dx, dz)) / .036, 0, 1); };
      const wall = G.n; for (const [f, k] of rings) for (let i = 0; i <= sg; i++) { const t = i / sg * TAU, p = half(t), b = nib(p[0], p[1]); let px = p[0] * k, pz = p[1] * k; if (b > 0) { px -= .030 * b; pz -= .006 * b; } G.put(px, f * len, -pz, Math.cos(t) * (isEnd ? 1 - f * .5 : 1), isEnd ? f * .8 : 0, -Math.sin(t), t * .05, f * len, 9, b > .05 ? K.crumb : K.crust, isEnd ? 2.3 : 4.1, .45, 1, .35, b > .05 ? COL.crumb : COL.crust, b > .05 ? COL.crumbD : COL.crustD); }
      for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < sg; i++) { const p = wall + j * (sg + 1) + i, q = p + sg + 1; G.tri(p, q, p + 1); G.tri(p + 1, q, q + 1); }
      for (const [y, ny] of isEnd ? [[0, -1]] : [[0, -1], [len, 1]]) { const m = G.n; G.put(-.006, y, -.006, 0, ny, 0, 0, 0, 9, K.crumb, 6.1, .3, 1, .1, COL.crumb, COL.crumbD); for (const g of [.55, .9, 1]) for (let i = 0; i <= sg; i++) { const t = i / sg * TAU, p = half(t), b = nib(p[0], p[1]); let px = p[0] * g, pz = p[1] * g; if (b > 0) { px -= .030 * b * g; pz -= .006 * b * g; } G.put(px, y, -pz, 0, ny, 0, px, pz, 9, g > .95 && !b ? K.crust : K.crumb, 6.1, .3, 1, .1, g > .95 && !b ? COL.crust : COL.crumb, g > .95 && !b ? COL.crustD : COL.crumbD); }
        for (let i = 0; i < sg; i++) { const p = m + 1 + i; G.tri(m, p, p + 1); for (let k = 0; k < 2; k++) { const u = m + 1 + k * (sg + 1) + i, w = u + sg + 1; G.tri(u, w, u + 1); G.tri(u + 1, w, w + 1); } } }
      end(name, a); };
    { const a = begin(), h = .054, r = .054; lathe(G, BOWL(r, h), 0, 0, 0, 30, K.clay, COL.clay2, COL.black, { seed: 8.3, ru: r, wear: .5 }); lathe(G, [[r * .90, h * .74, K.milk, .3, .6], [r * .5, h * .745, K.milk, .3, 1], [.001, h * .745, K.milk, .3, 1]], 0, 0, 0, 24, K.milk, COL.milk, COL.milk, { seed: 2, wob: .004, ru: r }); end('cup16', a); }
    /* two small cups, a pair, a child's size, their milk apart from them; the milk jug, its lip pinched out to the left; and what runs from it, a metre long until it is drawn shorter */
    { const a = begin(), h = .042, r = .036; lathe(G, BOWL(r, h), 0, 0, 0, 22, K.clay, COL.clay2, COL.black, { seed: 9.1, ru: r, wear: .75 }); end('kid16', a); }
    { const a = begin(); lathe(G, [[.0315, 0, K.milk, .3, .6], [.018, .0004, K.milk, .3, 1], [.001, .0004, K.milk, .3, 1]], 0, 0, 0, 18, K.milk, COL.milk, COL.milk, { seed: 3, wob: .004, ru: .03 }); end('kidmilk16', a); }
    { const a = begin(), v0 = G.n; lathe(G, [[.036, 0], [.058, .012], [.073, .045], [.075, .075], [.066, .106], [.049, .132], [.043, .146], [.048, .165], [.050, .170], [.045, .170], [.038, .150, 10, .3, .6], [.044, .126, 10, .3, .45], [.001, .118, K.milk, .3, .5]], 0, 0, 0, 28, K.clay, COL.clay2, COL.black, { seed: 10.7, ru: .07, wear: .45 });
      for (let i = v0; i < G.n; i++) { const p = i * 20, X = G.v[p], Y = G.v[p + 1], Z = G.v[p + 2]; if (Y > .146 && X < 0) { const k = cl((Y - .146) / .024, 0, 1) * cl(1 - Math.abs(Z) / .030, 0, 1); G.v[p] -= .024 * k; G.v[p + 1] += .004 * k; } } end('jug16', a); }
    { const a = begin(); lathe(G, [[.0030, 0, K.milk, 1, 1], [.0036, .5, K.milk, 1, 1], [.0050, 1, K.milk, 1, 1]], 0, 0, 0, 8, K.milk, COL.milk, COL.milk, { seed: 4, wob: .05, ru: .004 }); end('pour16', a); }
    loaf('endbit16', .040, true, true); loaf('slice16', .026, false, false); loaf('bitten16', .026, false, true); loaf('end16', .040, true, false);
    if (G.n > 65535) { api.err = 'spread too large'; return; }
    const ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); if (buf) { gl.deleteBuffer(buf.v); gl.deleteBuffer(buf.i); } buf = { v: gl.createBuffer(), i: gl.createBuffer() };
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(G.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(G.ix), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, ab); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
    bake(o, on); built = key; api.points = G.n; api.on_ = on; swept.x = o.x; swept.z = o.z; swept.r2 = (R + .82) * (R + .82); if (typeof IB82 !== 'undefined') IB82.swept = swept;
  };
  api.close = () => { if (buf) { gl.deleteBuffer(buf.v); gl.deleteBuffer(buf.i); buf = null; } if (tex) { gl.deleteTexture(tex); tex = null; } if (LS && LS.near === near) LS.near = null; built = null; part = null; api.baked = null; who.clear(); };
  api.has = n => !!(part && part[n]); api.KIND = K;
  function program() {
    if (prog) return prog.p ? prog : null; if (!LS || !CM) return null;
    try { prog = mkProg(`precision highp float;attribute vec3 aP,aN,aCA,aCB;attribute vec4 aM,aL;uniform mat4 uVP,uM;uniform vec3 uCam,uDir[6];uniform vec4 uMid,uFlm;varying vec3 vN,vP,vA,vB;varying vec4 vM,vL;varying float vD;varying vec4 vBk;
void main(){vec4 p=uM*vec4(aP,1.);vP=p.xyz;vN=(uM*vec4(aN,0.)).xyz;vM=aM;vL=aL;vA=aCA;vB=aCB;vD=length(vP-uCam);
 // where it lies on the baked square, whether whoever sits on that side still does, and how far above the mat it is
 vec2 g=p.xz-uFlm.xz;float r=length(g)+1e-4,be=-2.,he=1.;for(int i=0;i<6;i++){float k=dot(uDir[i].xy,g)/r;if(uDir[i].x*uDir[i].x+uDir[i].y*uDir[i].y>.01&&k>be){be=k;he=uDir[i].z;}}if(aM.w>29.&&aL.x>.5)vL.z*=uDir[int(aL.x-.5)].z;
 vBk=vec4((p.xz-uMid.xz)/uMid.w*.5+.5,he,p.y-uMid.y);gl_Position=uVP*vec4(vP,1.);}`,
`${CM.ext}precision highp float;uniform vec3 uCam;uniform float uGlow;uniform vec4 uFlm;uniform sampler2D uBk;varying vec3 vN,vP,vA,vB;varying vec4 vM,vL;varying float vD;varying vec4 vBk;vec4 bk;
#define LSOWN
${FOGF}${LS.glsl}${CM.glsl}
#ifdef L116Q
/* the lamp stands on the mat: its light comes from the flame, not from where the scene's light for faces hangs, and falls off fast */
float lsOwn(vec4 p,inout vec3 d){if(p.w<uLsM.y&&dot(p.xz-uFlm.xz,p.xz-uFlm.xz)<.04){d=uFlm.xyz-vL116W;float hand=1.;vec3 w=vL116W;for(int i=0;i<2;i++){vec4 o=uLsO[i];vec3 e=o.xyz-w;float t=dot(e,d)/max(dot(d,d),1e-4);if(t>.02&&t<.98)hand*=mix(.12,1.,smoothstep(o.w*.5,o.w*1.35,length(e-d*t)));}
 return bk.r*mix(1.,bk.a,vBk.z)*hand*uFlm.w/(1.+dot(d,d)*7.);}
 return bk.b*lsHide(vL116W,p.xyz);}
#endif
vec2 slope(vec2 p,float e){float a=clN(p);return vec2(clN(p+vec2(e,0.))-a,clN(p+vec2(0.,e))-a)/e;}
void main(){vec3 v=normalize(uCam-vP),g=normalize(vN);if(dot(g,v)<0.)g=-g;float k=floor(vM.w+.5),s=vL.x,oc=vL.z,gls=0.,ro=.8,cav=0.,a=1.;vec2 m=vM.xy,b=vec2(0.),q=m+vec2(s*1.713,s*.917);vec3 al=vA,em=vec3(0.);
 if(k>29.){gl_FragColor=vec4(post(vec3(0.),vD),oc);if(oc<.004)discard;return;}
 if(k<9.)clothMat(k,m,vM.z,9.,vec4(s,vL.y,0.,vL.w),vA,vB,al,b,ro,cav,a);
 else if(k<10.5){   // clay, rubbed with a pebble before it was fired in the open: strokes, and clouds where the smoke lay
  float n=clN(q*vec2(9.,14.))*.7+clN(q*vec2(34.,52.))*.3,cl_=smoothstep(.56,.80,clN(q*vec2(6.,9.)+s*3.1)),st=clN(vec2(q.x*26.,q.y*420.)),gr=clN(q*vec2(620.,700.));al=mix(vA,vB,smoothstep(.40,.78,n));al*=mix(1.,.34,cl_);al*=.84+.24*st;al=mix(al,al*1.7+.01,smoothstep(.86,.97,gr)*.5);
  b=slope(q*vec2(60.,300.),.3)*vec2(.05,.16)+slope(q*vec2(700.),.3)*.05;ro=.50+.16*st;gls=vL.w;}
 else if(k<11.5){   // crust: baked on a hot stone, dark where it bulged, honey run into it
  float n=clN(q*vec2(46.,58.)),f=clN(q*vec2(210.,240.)),h=smoothstep(.50,.72,clN(q*vec2(21.,30.)+4.)*.8+n*.2);al=mix(vA,vB,smoothstep(.34,.86,n*.65+f*.35));al*=.72+.5*f;al=mix(al,al*vec3(.95,.56,.24)+vec3(.018,.005,0.),h*.8);b=slope(q*vec2(150.,170.),.3)*.30*(1.-h*.6)+slope(q*vec2(520.),.3)*.14*(1.-h);ro=mix(.82,.26,h);gls=h;cav=(1.-f)*.3;}
 else if(k<12.5){   // crumb: coarse barley, open and moist
  float f=clN(q*vec2(330.)),p=smoothstep(.46,.26,clN(q*vec2(190.)+9.)),h=clN(q*vec2(40.)+2.);al=mix(vA,vB,h*.5+f*.3);al*=.78+.42*f;al*=1.-.62*p;cav=p*.6;b=slope(q*vec2(330.),.3)*.32+slope(q*vec2(190.)+9.,.3)*.30;ro=.86;}
 else if(k<13.5){float f=clN(q*vec2(260.)),h=clN(q*vec2(52.));al=vA*(.66+.36*f+.30*h);b=slope(q*vec2(52.),.3)*.30+slope(q*vec2(260.),.3)*.24;ro=.70;cav=(1.-h)*.35;gls=.25;}
 else if(k<14.5){float w=clN(vec2(q.x*150.,q.y*26.)),h=clN(q*vec2(30.));al=mix(vA,vB,smoothstep(.45,.9,h)*.7);al*=.62+.6*w;b=vec2(slope(vec2(q.x*150.,q.y*26.),.3).x*.6,0.);ro=.55;gls=.3;cav=(1.-w)*.4;}
 else if(k<15.5){float h=clN(q*vec2(60.)),f=clN(q*vec2(300.));al=mix(vA,vB,smoothstep(.52,.86,h)*.6);al*=.86+.2*f;b=slope(q*vec2(60.),.3)*.12;ro=.5;gls=.4;}
 else if(k<16.5){al=vA*(.93+.10*clN(q*vec2(24.)));ro=.22;gls=1.;}
 else if(k<17.5){float r=1.-smoothstep(.0008,.0030,abs(m.x)),l=1.-smoothstep(.0006,.0022,abs(fract(m.y/.014-abs(m.x)*42.)-.5)*.014);al=mix(vA,vB,clN(q*vec2(40.,30.)));al=mix(al,al*1.7+.01,max(r,l*.5));b=vec2(0.,l*.2);ro=.6;gls=.18;a=step(.0015,vM.z);}
 else if(k<18.5){   // wood on the fire: black, split in squares, red where the air gets in
  vec2 c=vec2(q.x*95.,q.y*62.);float cr=min(abs(fract(c.x+clN(q*30.)*.5)-.5),abs(fract(c.y+clN(q*22.)*.6)-.5)),e=1.-smoothstep(.0,.16,cr),h=smoothstep(.35,.95,vL.y)*(.35+.65*clN(q*vec2(26.,17.)+uGlow*.23));al=mix(vA*(.7+.6*clN(q*170.)),vec3(.16,.15,.14),smoothstep(.55,.8,clN(q*vec2(60.,44.)))*.5*vL.y);al=mix(vB*.8,al,smoothstep(0.,.35,vL.y));em=vec3(1.9,.34,.035)*(e*.9+.14)*h*h*(.82+.18*sin(uGlow*2.3+s));b=slope(q*vec2(170.,90.),.3)*.4;ro=.9;}
 else if(k<19.5){float n=clN(q*vec2(26.)),f=clN(q*vec2(150.)),p=smoothstep(.34,.18,clN(q*vec2(78.)+7.));al=mix(vA,vB,n)*(.66+.5*f);al*=1.-.55*p;al=mix(al,vec3(.012,.010,.009),smoothstep(.45,.8,clN(q*vec2(11.)+3.))*.55*vL.w);b=slope(q*vec2(26.),.3)*.35+slope(q*vec2(150.),.3)*.30;cav=p*.6;ro=.84;}
 else{float n=clN(q*vec2(34.)),f=clN(q*vec2(210.));al=mix(vA,vB,smoothstep(.42,.72,n))*(.7+.45*f);b=slope(q*vec2(90.),.3)*.4;ro=.95;float r=smoothstep(.16,.02,length(m-vec2(m.x,.19)));em=vec3(1.2,.2,.02)*r*smoothstep(.55,.8,clN(q*vec2(48.)+uGlow*.15))*.5;}
 if(a<.5)discard;${LS.der ? 'lsFrame(vP,m);vec3 n=lsBend(g,b);' : 'vec3 n=g;'}
 oc*=1.-cav;bk=mix(texture2D(uBk,vBk.xy),vec4(1.),smoothstep(.030,.095,vBk.w));oc*=bk.g;lsLight(0.);al*=mix(1.,.8,gls*.4);vec3 l=lsCloth(al,n,v,ro,oc,gls)+em;gl_FragColor=vec4(post(lsOut(l),vD),1.);}`);
    } catch (e) { api.err = 'spread program ' + String(e && e.message || e).slice(0, 700); prog = { p: null }; }
    return prog.p ? prog : null;
  }
  const ONE = Float32Array.of(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), LL = { vp: null }, spread = { m: 'spread16', M: ONE, cast: false }, swept = { on: false, x: 0, z: 0, r2: 0 }; let seen = -1e9;
  /* asked for each frame it should be seen */
  api.show = () => { if (!api.on || !built) return; C117.q.push(spread); swept.on = true; seen = performance.now(); if (LS) { near.n = S.quality === 0 ? 8 : 12; LS.near = near; } };
  /* a slice, an end: M where it is. Told apart from the scene's other things by its name, so hands can hold it too (055zzzk) */
  api.put = (name, M) => { if (api.on && part && part[name]) C117.q.push({ m: name, M, cast: false }); };
  function draw(L, list, n) {
    const pr = program(); if (!pr || !buf || !part) return; const u = pr.u, a = pr.a, F = HU.frame || {}, sk = (L && L.sk) || F.sk || skyState(), st = C117.stage || {};
    LL.vp = mVP; LL.sc = sk.sc; LL.lvl = sk.lvl; LL.amb = st.amb != null ? st.amb : (L && L.amb) ?? F.amb ?? .4; LL.sunF = st.sunF != null ? st.sunF : 1; LL.bl = st.bl || 0; LL.fogNear = st.deck16?.near || (L && L.fogNear) || F.fogNear || 60; LL.fogFar = st.deck16?.far || (L && L.fogFar) || F.fogFar || 160; LL.fogCol = (L && L.fogCol) || F.fogCol || sk.hor;
    const eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE), bl = gl.isEnabled(gl.BLEND); LS._pr = pr; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, LL); gl.uniform1f(u.uGlow, performance.now() / 1000 % 600); CM.bind(pr); gl.uniform4fv(u.uMid, mid); gl.uniform4fv(u.uFlm, flame); gl.uniform3fv(u['uDir[0]'], dirs); gl.activeTexture(gl.TEXTURE3); const t6 = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.uBk, 3); gl.activeTexture(gl.TEXTURE0); if (cull) gl.disable(gl.CULL_FACE);
    enableAttrs(a.aP, a.aN, a.aM, a.aL, a.aCA, a.aCB); gl.bindBuffer(gl.ARRAY_BUFFER, buf.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.i); const B = ST * 4; gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, B, 0); gl.vertexAttribPointer(a.aN, 3, gl.FLOAT, false, B, 12); gl.vertexAttribPointer(a.aM, 4, gl.FLOAT, false, B, 24); gl.vertexAttribPointer(a.aL, 4, gl.FLOAT, false, B, 40); gl.vertexAttribPointer(a.aCA, 3, gl.FLOAT, false, B, 56); gl.vertexAttribPointer(a.aCB, 3, gl.FLOAT, false, B, 68);
    for (let i = 0; i < n; i++) { const q = list[i]; gl.uniformMatrix4fv(u.uM, false, q.M);
      if (q === spread) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawElements(gl.TRIANGLES, part.soft[1], gl.UNSIGNED_SHORT, part.soft[0] * 2); gl.depthMask(true); gl.disable(gl.BLEND); gl.drawElements(gl.TRIANGLES, part.still[1], gl.UNSIGNED_SHORT, part.still[0] * 2); }
      else { const p = part[q.m]; gl.disable(gl.BLEND); gl.drawElements(gl.TRIANGLES, p[1], gl.UNSIGNED_SHORT, p[0] * 2); } api.draws++; }
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t6); gl.activeTexture(gl.TEXTURE0); CM.unbind(); if (bl) gl.enable(gl.BLEND); if (cull) gl.enable(gl.CULL_FACE); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); try { restoreProgE(); } catch (_) {}
  }
  const mine = [];
  { const f = c117Draw; c117Draw = function (L) { if (swept.on && performance.now() - seen > 1500) { swept.on = false; if (LS && LS.near === near) LS.near = null; }
      if (part && C117.q.length) { let n = 0; for (let i = 0; i < C117.q.length; i++) { const q = C117.q[i]; if (q === spread || part[q.m]) mine[n++] = q; } if (n) try { draw(L, mine, n); } catch (e) { api.err = api.err || 'spread ' + String(e && e.stack || e).slice(0, 400); part = null; } }
      return f.apply(this, arguments); }; }
  if (typeof window !== 'undefined') window.SUPPERMAT16 = api;
  return api;
})();
