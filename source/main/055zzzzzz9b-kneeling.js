/* ===== On the knees (HH.kneel16) =====
   What: preparing somebody's remains for the Pale, and the same kneeling when you eat for the cure. Jessie, Dec 2026: "the animations for when you're like cutting the people open to offer
   to the pale ones. Those should be leveled up. And I feel like you should also be able to use that animation for when you're eating people like for the cure."
   Why: the old one swung both arms in the air up to 2.8 m from the body, on a loop of its own, and the cure crouched the way one crouches to look at a plant.
   How: you go to them and kneel by the belly: one knee down, one foot flat, the left palm on them. The hands are given places in the world, on the body as it really lies (055zz blood's
   bones), and the arms are worked out from there with the solver of the blows (055zzzzzz9). The work goes in the order a person does it: steady the body, breathe, the weight over the
   blade, three slow draws with shoulder and trunk, a stop, a look away; then the last of it, the blade wiped, and back on the heels. What the ledger does and when is untouched (055zl).
   For the cure: the same knee and hands, the head goes down, stays, pulls back; and again, weaker as they weaken. The red, the bar, B and the black screen are as Jessie drew them.
   Written with care: no more is shown than before, and nobody enjoys it. [S] a knife is drawn with the whole arm and trunk, not the wrist: docs/BODY-PHYSICS.md. [G] the times.
   Performance: one body at a time, no allocation per frame. */
HH.kneel16 = (() => {
  const { min, max, sin, cos, atan2, asin, hypot } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const M = HH.blows16, K = { err: null, on: null, t: 0, w: 0, stats: { frames: 0 } }; if (!M || !M.long) return K;
  const OPEN = 6.4, FEED = 9, REACH = .56;   /* metres from the middle of the kneeling body to the place the hands work on */
  /* right knee down, left foot flat beside them */
  M.feet.open = M.feet.feed = [[-.19, -.30, .16], [.15, .40, -.06]];
  /* z -.66 is the middle of the belly, y .27 its top; x + is the kneeling one's right */
  const LEFT = [[0, -.22, .86, -.10], [.35, -.21, .76, -.34], [.75, -.17, .37, -.62], [.95, -.16, .335, -.645], [1.9, -.16, .325, -.65], [3.8, -.155, .33, -.65], [4.35, -.17, .345, -.62], [4.75, -.10, .32, -.60], [5.0, -.10, .37, -.585], [5.35, -.11, .375, -.58], [5.7, -.17, .36, -.55], [6.1, -.21, .47, -.36], [6.4, -.22, .50, -.32]],
    RIGHT = [[0, .22, .86, -.08], [.4, .25, .70, -.24], [.85, .24, .54, -.36], [1.3, .20, .52, -.44], [1.62, .06, .49, -.66], [1.92, .035, .395, -.675], [2.18, .04, .395, -.67], [2.62, .185, .43, -.60], [2.80, .04, .43, -.67], [3.25, .195, .435, -.59], [3.42, .05, .43, -.66], [3.80, .20, .45, -.57], [4.25, .24, .52, -.42], [4.78, .05, .42, -.62], [5.02, .12, .42, -.59], [5.14, .055, .42, -.62], [5.38, .13, .44, -.57], [5.62, .22, .60, -.38], [5.85, .20, .555, -.22], [6.08, .215, .55, -.36], [6.4, .22, .54, -.26]];
  M.long('open', OPEN, {
    y: [[0, 0], [.35, -.16], [.8, -.49], [1.0, -.50], [3.9, -.505], [5.3, -.50], [5.9, -.505], [6.4, -.52]], sz: [[0, 0], [.8, -.02], [1.5, 0], [1.9, -.07], [3.7, -.05], [4.2, .03], [5.0, -.03], [5.9, .06], [6.4, .10]], sx: [[0, 0], [.8, .02], [6.4, .02]],
    pp: [[0, 0], [.8, -.12], [1.9, -.20], [3.8, -.16], [4.3, -.05], [5.0, -.14], [6.0, 0], [6.4, .02]], py: [[0, 0], [.8, -.10], [6.4, -.06]],
    tp: [[0, 0], [.35, -.30], [.8, -.52], [1.15, -.44], [1.5, -.48], [1.92, -.72], [2.2, -.66], [2.62, -.70], [2.85, -.62], [3.25, -.70], [3.75, -.60], [4.25, -.36], [4.75, -.58], [5.35, -.56], [5.9, -.30], [6.4, -.22]],
    ty: [[0, 0], [.8, .02], [1.5, -.06], [1.92, .10], [2.18, .06], [2.6, -.16], [2.85, .08], [3.22, -.18], [3.45, .04], [3.8, -.16], [4.3, -.06], [5.0, 0], [5.9, -.12], [6.4, 0]], tr: [[0, 0], [.8, -.03], [1.92, -.08], [3.8, -.05], [4.3, .02], [6.4, 0]],
    hp: [[0, 0], [.8, -.30], [1.92, -.52], [3.8, -.44], [4.2, -.05], [4.7, -.36], [5.9, -.30], [6.4, -.05]],
    g: LEFT,
    f: [[0, -.5, -.9, .3], [.9, -1, .1, .15], [3.8, -1, .15, .15], [5.2, -1, -.05, .3], [6.4, -.8, -.5, .4]],
    h: RIGHT,
    e: [[0, .5, -.8, .5], [.9, .8, -.4, .7], [1.92, .9, .25, .55], [2.62, .8, -.1, .9], [3.42, .9, .2, .6], [3.8, .8, -.1, .9], [4.3, .7, -.5, .7], [5.0, .9, .05, .7], [5.9, .7, -.5, .8], [6.4, .6, -.8, .5]],
    hr: [[0, .1], [.4, .55], [.8, 1.0], [6.4, 1.0]], hl: [[0, 0], [6.4, 0]], fs: [[0, 0], [6.4, 0]] });
  /* the head goes down to them at .8 (EAT16: BITE), stays, tears back, and again; seconds as in EAT16, held at the end for a longer struggle */
  const bites = [[1.05, 2.15], [2.45, 3.6], [3.95, 5.1], [5.5, 7.2]], down = (lo, up, a, b) => { const k = [[0, 0], [.45, a]]; for (const [s, e] of bites) k.push([s, lo], [e - .45, lo * .96 + .04 * up], [e - .12, up], [e + .06, up]); k.push([8.2, b], [FEED, b]); return k; };
  M.long('feed', FEED, {
    y: [[0, 0], [.35, -.2], [.75, -.50], [1.05, -.54], [7.2, -.54], [FEED, -.52]], sz: down(-.13, -.03, -.03, 0), sx: [[0, 0], [.8, .01], [FEED, .01]], pp: down(-.42, -.22, -.14, -.14), py: [[0, 0], [.8, -.08], [FEED, -.04]],
    tp: down(-1.12, -.70, -.42, -.48), ty: [[0, 0], [1.0, .06], [1.7, .06], [2.05, -.16], [2.5, .08], [3.2, .06], [3.5, .18], [4.0, 0], [4.65, 0], [5.0, -.14], [5.6, .04], [FEED, 0]], tr: [[0, 0], [1.0, .10], [1.75, .10], [2.05, -.12], [2.5, -.10], [3.2, -.09], [3.5, .12], [4.0, .08], [5.0, -.06], [FEED, 0]], hp: down(.02, .16, 0, -.12),
    g: [[0, -.22, .86, -.10], [.35, -.24, .74, -.36], [.75, -.27, .37, -.60], [1.0, -.27, .33, -.62], [FEED, -.27, .33, -.62]], f: [[0, -.5, -.9, .3], [.9, -.8, -.1, .8], [FEED, -.8, -.1, .8]],
    h: [[0, .22, .86, -.10], [.35, .24, .74, -.36], [.75, .25, .37, -.60], [1.0, .25, .33, -.62], [FEED, .25, .33, -.62]], e: [[0, .5, -.9, .3], [.9, .8, -.1, .8], [FEED, .8, -.1, .8]],
    hr: [[0, .1], [.4, .55], [.75, 1.0], [FEED, 1.0]], hl: [[0, 0], [FEED, 0]], fs: [[0, 0], [FEED, 0]] });

  /* ---------- where, and how far along ---------- */
  const at = K.at = new Float64Array(3), S0 = { job: '', act: null, eye: 0, yaw: 0, pitch: 0, x: 0, z: 0, x0: 0, z0: 0, y0: 0, p0: 0, side: 1, top: .27, gone: 9, tEnd: 0 };
  /* the belly of a body that lies, as it really lies; its long axis is where it is not to be knelt */
  const LIE = new Map(); /* where the bodies near you lie as they are drawn: the prop's own spot can be 60 cm from the belly */
  HH.on('drawHumanMesh:after', function (dn, a, b, c, x, y, z, yaw, an, mv, t, o) { if (!o || !dn || !o.corpse63 && !(EAT16.ST.on && +dn.uid === +EAT16.ST.uid && !o.player63) || Math.abs(x - P.x) > 5 || Math.abs(z - P.z) > 5) return; const B = HU.bones; let q = LIE.get(+dn.uid); if (!q) { if (LIE.size > 24) LIE.clear(); LIE.set(+dn.uid, q = new Float64Array(6)); } for (let i = 0; i < 3; i++) { q[i] = B[12 + i]; q[3 + i] = B[28 + i]; } }, { id: 'kneel16/where', owner: 'claudeA', order: 900020 });
  function find(b) { const B = LIE.get(Number(b.bodyDNA63 && b.bodyDNA63.uid || b.bodySource63)); let ax = 0, az = 0;
    if (B && hypot(B[0] - b.cx, B[2] - b.cz) < 1.6) { for (let i = 0; i < 3; i++) at[i] = B[i] * .62 + B[3 + i] * .38; ax = B[3] - B[0]; az = B[5] - B[2]; } else { at[0] = b.cx; at[1] = b.y + .12; at[2] = b.cz; } const l = hypot(ax, az); K.ax = l > .05 ? ax / l : 0; K.az = l > .05 ? az / l : 0; }
  function place(tx, tz) { /* beside them, on the side you are already on, square to the belly */
    let dx = P.x - tx, dz = P.z - tz; const along = dx * K.ax + dz * K.az; if (K.ax || K.az) { dx -= along * K.ax; dz -= along * K.az; if (hypot(dx, dz) < .08) { dx = K.az; dz = -K.ax; } } const l = hypot(dx, dz) || 1, nx = dx / l, nz = dz / l; S0.x0 = P.x; S0.z0 = P.z; S0.y0 = P.yaw; S0.p0 = P.pitch; S0.b0 = typeof BR119 !== 'undefined' && BR119.bodyYaw != null ? BR119.bodyYaw : P.yaw; S0.face = atan2(-(tx - P.x), -(tz - P.z));
    const far = thirdPerson63() ? REACH : .34; /* your eyes are where the bent back brings them, a forearm ahead of the hips */ for (const s of [1, -1]) { const x = tx + nx * far * s, z = tz + nz * far * s; if (!coll(x, P.y + .12, z, .25, 1.2) && Math.abs((surfY(x, z) ?? P.y) - P.y) < .5) { S0.x = x; S0.z = z; S0.face = atan2(-(tx - x), -(tz - z)); S0.ok = 1; return; } } S0.x = P.x; S0.z = P.z; S0.ok = 0; }
  const turn = (a, b, k) => { let d = b - a; d -= Math.round(d / 6.283185) * 6.283185; return a + d * k; };
  function look(t, tx, ty, tz, u) { /* the eyes go down to the work in the first second; after that they are the player's own */ if (u >= 1) return; const k = ss(0, 1, u), dx = tx - P.x, dz = tz - P.z; P.yaw = turn(S0.y0, atan2(-dx, -dz), k); P.pitch = S0.p0 + (atan2(ty - P.y - P.eye, hypot(dx, dz) || .3) - S0.p0) * k; }
  /* the seconds of the clip: kneeling down always takes as long as it takes; a job half done goes on from the drawing */
  function clock(a) { const d = a.dur || OPEN, k = min(1.2, d * .35), t = a.t; return t < k ? t / k * 1.2 : 1.2 + (t - k) / max(.05, d - k) * (OPEN - 1.2); }
  function tick(dt) { const a = typeof ACT !== 'undefined' && ACT.cur && ACT.cur.palePrepare ? ACT.cur : null;
    if (a) { if (S0.act !== a) { S0.act = a; S0.eye = P.eyeS || P.eye; find(a.palePrepare); place(at[0], at[2]); K.on = 'open'; K.w = 0; }
      K.t = clock(a); K.w = 1; const u = cl(a.t / .8, 0, 1), k = ss(0, 1, u); if (S0.ok && u < 1) { P.x = S0.x0 + (S0.x - S0.x0) * k; P.z = S0.z0 + (S0.z - S0.z0) * k; } P.vx = P.vz = 0; if (typeof BR119 !== 'undefined') BR119.bodyYaw = turn(S0.b0, S0.face, k); /* seen from outside, the body turns to them and stays, however you look round */
      const lean = ss(1.4, 1.95, K.t) * (1 - ss(3.8, 4.3, K.t)) * .05; P.eye = S0.eye * (1 - .48 * ss(.05, .9, K.t)) - lean; look(a.t, at[0], at[1] + .1, at[2], a.t / .95); S0.gone = 0; S0.tEnd = K.t; return; }
    if (S0.act) { S0.act = null; S0.gone = 0; } const e = typeof EAT16 !== 'undefined' && EAT16.ST;
    if (e && e.on && e.e && e.ph !== 'dark' && e.ph !== 'after') { const h = e.e.hold63, low = !!(h && h.hog118); if (K.on !== 'feed') { K.on = 'feed'; S0.eye = P.eye; S0.low = low; } if (!low) { K.w = 0; return; }
      K.t = e.t < 7.2 ? e.t : 5.5 + (e.t - 5.5) % 1.7; K.w = 1; if (typeof BR119 !== 'undefined' && BR119.bodyYaw != null) BR119.bodyYaw = turn(BR119.bodyYaw, atan2(-(e.e.x - P.x), -(e.e.z - P.z)), min(1, dt * 7)); const b = bite(K.t); P.eye = S0.eye * (1 - .42 * ss(0, .8, e.t)) - .20 * b; S0.gone = 0; S0.tEnd = K.t; return; }
    if (K.on) { /* up again: the clip lets go as the body rises, and the eyes with it */ S0.gone += dt; const k = ss(0, .6, S0.gone); if (S0.eye) P.eye += (S0.eye - P.eye) * min(1, k + dt * 2); K.w = S0.low === false && K.on === 'feed' ? 0 : 1 - k; if (S0.gone >= .6) { if (S0.eye) P.eye = S0.eye; K.on = null; K.w = 0; S0.eye = 0; S0.low = undefined; } } }
  const bite = t => { for (const [s, e] of bites) if (t > s - .3 && t < e) return ss(s - .3, s, t) * (1 - ss(e - .5, e - .1, t)); return 0; };
  HH.on('tick:filter', (r, dt) => { try { if (running && !paused && !inMenu) tick(min(dt || 0, .05)); } catch (x) { K.err = 'tick ' + x.message; } return r; }, { id: 'kneel16/tick', owner: 'claudeA', order: 99445 });

  /* ---------- the body as others see it ---------- */
  HH.on('poseBones:pose', (A, D, dn, o) => { if (!K.on || !(K.w > .001) || !o || !dn || o.armsOnly63 || o.viewmodel63 || !o.player63 && dn.uid !== playerDNA().uid) return;
    try { A.legs = null; o.paleCapturePlant = null; o.paleFeedingGround = false; if (D && D.legLen) A.P0[0] += (D.legLen - A.P0[0]) * K.w; /* the older pose has already lowered the hips: once is enough */ const f = K.on === 'feed'; M.play(A, o, dn, D, K.on, K.t, K.w, .35); K.stats.frames++;
      if (!f) { /* a look away, over the shoulder and down: this is somebody */ const q = ss(3.85, 4.15, K.t) * (1 - ss(4.5, 4.8, K.t)); A.H1[1] += .62 * q; A.H1[2] += .10 * q; } } catch (x) { K.err = 'pose ' + x.message; } }, { id: 'kneel16/pose', owner: 'claudeA', order: 99450 });

  /* ---------- your own hands ----------
     the same path as others see, on the same body: two hands with places in the world, not on the screen, so they stay where they work when you look round. The shoulders are where a
     kneeling, bent back puts them, a hand's breadth under and behind the eyes, and each elbow is worked out from there: both forearms come up from below, as your own do. */
  const key = L => ({ t: L.map(k => k[0]), v: L }), GL = key(LEFT), GR = key(RIGHT), got = new Float64Array(3);
  function read(C, t) { const T = C.t, V = C.v; let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++; const u = ss(T[i], T[i + 1], t); for (let j = 0; j < 3; j++) got[j] = V[i][j + 1] + (V[i + 1][j + 1] - V[i][j + 1]) * u; return got; }
  const mine = () => K.on === 'open' && typeof ACT !== 'undefined' && ACT.cur && ACT.cur.palePrepare, v3 = () => [0, 0, 0], m3 = () => [v3(), v3(), v3()];
  const nrm = v => { const l = hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], orth = (v, u) => { const d = dot(v, u); v[0] -= u[0] * d; v[1] -= u[1] * d; v[2] -= u[2] * d; return nrm(v); };
  const crs = (o, a, b) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2]; o[2] = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; return o; };
  const SIDE = () => ({ p: v3(), R: m3(), el: v3(), sh: v3(), tmp: v3(), po: v3() }), LH = SIDE(), RH = SIDE(), W = { on: false, vb: null, s: 0, c: 1, r: v3() }, GA = .2, TILT = .58, UP = .29, FORE = .34;
  /* right, up and ahead of the kneeling one, turned into the view */
  const view = (o, x, y, z) => { const b = W.vb, X = x * W.c - z * W.s, Z = -x * W.s - z * W.c; o[0] = b.r[0] * X + b.r[1] * y + b.r[2] * Z; o[1] = b.u[0] * X + b.u[1] * y + b.u[2] * Z; o[2] = b.f[0] * X + b.f[1] * y + b.f[2] * Z; return o; };
  function arm(S, C, side) { const g = read(C, K.t), x = g[0], y = g[1] - .17 - (side > 0 ? .05 : .02), z = -g[2] - .66 - (side > 0 ? .07 : .04); reach(S, side, at[0] + x * W.c - z * W.s, at[1] + y, at[2] - x * W.s - z * W.c); }
  function reach(S, side, X, Y, Z) { const b = W.vb, wx = X - W.o[0], wy = Y - W.o[1], wz = Z - W.o[2];
    S.p[0] = b.r[0] * wx + b.r[1] * wy + b.r[2] * wz; S.p[1] = b.u[0] * wx + b.u[1] * wy + b.u[2] * wz; S.p[2] = b.f[0] * wx + b.f[1] * wy + b.f[2] * wz;
    view(S.sh, side * .17, -.15, -.11); const T = S.tmp, sh = S.sh, el = S.el; for (let i = 0; i < 3; i++) T[i] = S.p[i] - sh[i]; let d = hypot(T[0], T[1], T[2]); const m = UP + FORE - .015; if (d > m) { for (let i = 0; i < 3; i++) S.p[i] = sh[i] + T[i] * m / d; d = m; } nrm(T);
    const q = cl((UP * UP - FORE * FORE + d * d) / (2 * d), -UP, UP), h = Math.sqrt(max(0, UP * UP - q * q)); orth(view(S.po, side * .16, -.55, -.80), T); for (let i = 0; i < 3; i++) el[i] = sh[i] + T[i] * q + S.po[i] * h - S.p[i]; }
  /* a palm down on what is under it: fingers away from you and a little across */
  function flat(S, side) { const R = S.R, F = view(S.tmp, side * -.22, -.12, .9), D = view(R[0], 0, 1, 0); nrm(F); orth(D, F); const L = crs(S.po, F, D), c = cos(GA), s = sin(GA); for (let i = 0; i < 3; i++) { L[i] *= side; R[1][i] = c * L[i] + s * F[i]; R[2][i] = c * F[i] - s * L[i]; R[0][i] = side * D[i]; } }
  /* the cure: a hand on either side of the breast, or one above and one below when they lie across you; the hands ride on them as they fight */
  const FEL = new Float64Array(6); /* the breast, and which way the body lies, a little behind it */
  const feeding = () => { if (K.on !== 'feed' || !S0.low) return false; const e = EAT16.ST; return !!(e.on && e.e && e.ph !== 'dark' && e.ph !== 'after' && LIE.has(+e.uid)); };
  function hold(S, side, t) { const B = LIE.get(+EAT16.ST.uid); if (side < 0) for (let i = 0; i < 6; i++) { const v = i < 3 ? B[i] * .4 + B[3 + i] * .6 : B[i] - B[i - 3]; FEL[i] = K.t < .1 ? v : FEL[i] + (v - FEL[i]) * .35; }
    const l = hypot(FEL[3], FEL[5]) || 1; let ax = FEL[3] / l, az = FEL[5] / l, k = ax * W.c - az * W.s; if (k < 0) { ax = -ax; az = -az; k = -k; } const a = .17 * k * side, r = .13 * (1 - k) * side, w = ss(.25, 1, t), x = FEL[0] + ax * a + W.c * r, y = FEL[1] + .11, z = FEL[2] + az * a - W.s * r;
    const x0 = P.x + W.c * .2 * side - W.s * .25, y0 = P.y + P.eye - .5, z0 = P.z - W.s * .2 * side - W.c * .25; reach(S, side, x0 + (x - x0) * w, y0 + (y - y0) * w, z0 + (z - z0) * w); flat(S, side); }
  function hands(vb) { W.feed = feeding(); W.on = !!((W.feed || mine()) && vb && vb.r && !bmOn && !IN.on && !thirdPerson63()); if (!W.on) return; W.vb = vb; W.o = vb.origin || (W.eye || (W.eye = v3())); if (!vb.origin) { W.o[0] = camEx; W.o[1] = camEy; W.o[2] = camEz; } { const y = W.feed ? P.yaw : S0.face; W.s = sin(y); W.c = cos(y); } const t = K.t;
    if (W.feed) { hold(LH, -1, t); hold(RH, 1, t); return; } arm(LH, GL, -1); arm(RH, GR, 1);
    flat(LH, -1);
    { /* the blade: resting along the thigh, then down into the work, edge toward you; laid across the palm, so that it carries on the line of the forearm */
      const R = RH.R, w = ss(.8, 1.6, t) * (1 - ss(5.4, 5.8, t)), Y = view(R[1], -.22, -.35 - .5 * w, .8 - .35 * w); nrm(Y); const Z = R[2]; for (let i = 0; i < 3; i++) Z[i] = -RH.el[i]; orth(Z, Y); crs(R[0], Y, Z);
      W.r[0] = asin(cl(Z[1], -1, 1)); W.r[1] = atan2(Z[0], Z[2]); W.r[2] = atan2(R[0][1], Y[1]); /* what vmEuler turns back into this */ const c = cos(TILT), s = sin(TILT); for (let i = 0; i < 3; i++) { const y = Y[i], z = Z[i]; Y[i] = y * c - z * s; Z[i] = z * c + y * s; } } }
  { const was = drawViewModel; drawViewModel = function (vb) { const f = feeding(); if ((f || mine()) && camEy < P.y - .3) return; /* the water's mirror looks up from under the ground: hands drawn there too made the arms think they had been flung */ try { hands(vb); } catch (x) { W.on = false; K.err = 'hands ' + x.message; } const rec = CB.recent, ho = CB.holster; if (f && W.on) { CB.recent = 1; CB.holster = true; } /* empty hands, both of them */ try { return was.apply(this, arguments); } finally { W.on = false; if (f) { CB.recent = rec; CB.holster = ho; } } }; }
  { const was = vmPose, VP = { p: RH.p, r: W.r }; vmPose = function () { return W.on && !W.feed ? VP : was.apply(this, arguments); }; }
  { const was = vmHand105; vmHand105 = function (g, side, skin, vb, pose) { if (!W.on) return was.apply(this, arguments); if (W.feed) return was.call(this, side > 0 ? RH : LH, side, skin, vb, K.t > 1 ? 'claw' : 'open'); const a = ACT.cur, d = a.palePrepare; a.palePrepare = null; /* past the older hands of 055zl */ try { return was.call(this, side > 0 ? RH : LH, side, skin, vb, side > 0 ? pose : 'open'); } finally { a.palePrepare = d; } }; }
  { const was = vmArm; vmArm = function (h, side, el, skin, sleeve, cuff, vb) { if (!W.on) return was.apply(this, arguments); const S = side > 0 ? RH : LH, H = typeof HAND1214 !== 'undefined' ? HAND1214 : null; if (W.feed) return was.call(this, S.p, side, S.el, skin, sleeve, cuff, vb); const a = ACT.cur, d = a.palePrepare; a.palePrepare = null; if (H && side > 0) H.wrist = .45; try { return was.call(this, S.p, side, S.el, skin, sleeve, cuff, vb); } finally { a.palePrepare = d; if (H) H.wrist = 0; } }; }
  return Object.assign(K, { find, clock, S0, LH, RH, W });
})();
