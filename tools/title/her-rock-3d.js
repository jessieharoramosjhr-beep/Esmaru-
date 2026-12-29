/* ===================== [HER ROCK 16] BEGIN · owner claudeA · HH.herRock16 =====================
   The picture behind the title: Lisuna on her rock on the shore, her back to us, the wind in her hair.

   Jessie, 28 Dec 2026: "I want her to be sitting on a rock on the shore with the wind blowing on her hair"; 29 Dec, with two pictures (docs/reference/title): "I want something
   like this". So: a bright day, close to her, on the left; her weight on one hand, her legs to the side; dark rock under her; long hair streaming out to the left; deep blue sea;
   a twisted tree reaching in from the right. We see her from behind: her face stays unseen in the first stories.
   Plan: docs/plans/ROCK-AND-WALK-HOME.md, step 2 (task 73).

   What it does, only while the title's own island is up:
     the place   that island has another size for everybody who has a save, so the place is looked for: a low shore that faces the west (the sun's side in the afternoon) with open sea before it.
                 Rock, boulder and tree are brought along, so the picture is the same on all of them. No such shore: the village, as before.
     her rock    broken basalt; its top is worked out from one formula (top), so hand, skirt and heels lie on it to the centimetre
     her pose    SUPPERMAT16's answer for people on the ground (hips, knees and feet from where they are), with a way of sitting of its own; she breathes and looks along the sea
     her hair    HAIR16's strands, but pushed as air pushes: with the square of its speed. And each lock has an air of its own, a little beside the others', and a wave that runs from root to tip.
     the lens    behind her and a little above, breathing a few centimetres; still when "reduce motion" is on

   Research: docs/research/HAIR-MOTION.md ("Her hair in a wind off the sea", 29 Dec 2026). [S] Tabaiba dulce (Euphorbia balsamifera) grows low and twisted on the coast of every island; [G] this one beside her.
   Frame rules: rock and boulder are made once, behind the loading picture; nothing is allocated per picture; nothing runs once a game has begun. Nothing is saved.
   Switch: HH.herRock16.on = false (the four village pictures as before). Test: tests/her-rock.cjs */
HH.herRock16 = (() => {
  const NAME = 'rock', R = { on: true, live: false, err: null, at: null, tried: false, frames: 0, rounds: 0, air: 8.5, tod: .568, looks: null };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, RAD = Math.PI / 180;
  const FACE = c117Yaw(-1, .25), CF = Math.cos(FACE), SF = Math.sin(FACE), SEAT = 1.17;     /* she looks into the sun; how high she sits over the water */
  const AIRDIR = 1.25;                                                                     /* where the wind goes: along the shore to her left, and a little in from the sea */

  /* ---------- her rock ---------- */
  /* its top, in metres over the place she sits. x to her right, z behind her: worn where she sits, higher under her left hand, falling away under her legs and toward the sea */
  const broad = (x, z) => .085 * sm(.16, .36, Math.hypot(x * 1.1 - .02, z - .05)) * sm(-.25, .05, z) * (1 - .6 * sm(.15, .5, x)) - .21 * Math.max(0, x - .12) - .10 * Math.max(0, x - .7) + .13 * sm(.20, .62, -x) + .06 * Math.max(0, -x - .6)
    + .07 * sm(.4, 1.3, z) * (x < .2 ? 1 : Math.max(0, 1 - (x - .2) * 1.4)) - .40 * Math.max(0, -z - .42);
  const step = q => { const f = q * 5, i = Math.floor(f); return (i + sm(.35, .65, f - i)) / 5; };
  /* broken rock: plates that ended at different heights, and pits where gas was; quiet where her hand, her seat and her legs lie */
  const rough = (x, z) => (step(vn82(x * 2.3 + z * .7 + 4, 2, z * 2.9 - x * .5)) - .5) * .13 + (step(vn82(x * 5.1 + 9, 7, z * 5.7)) - .5) * .045 + (vn82(x * 13 + 1, 3, z * 13) - .5) * .016 - Math.max(0, .30 - vn82(x * 8, 9, z * 8)) * .09;
  const calm = (x, z) => .12 + .88 * sm(.22, .55, Math.min(Math.hypot(x, z) - .02, Math.hypot(x + .39, z - .13) + .12, (x > 0 && x < .85 ? Math.max(0, Math.abs(z + .2) - .05) : 9) + .12));
  const top = (x, z) => broad(x, z) + rough(x, z) * calm(x, z);
  const BASALT = (k, n) => stoneCol82(scl82([.25, .23, .205], k), n, .5);
  ib82Def('rock82her16', s => {
    const E = .022, face = { v: (x, y, z, nx, ny, nz, k) => {
      const q = top(x, z) + SEAT, u = cl((y - q + .05) / .07, 0, 1); let g = 1;
      if (u > 0) { const ax = -(top(x + E, z) - top(x - E, z)) / (2 * E), az = -(top(x, z + E) - top(x, z - E)) / (2 * E), l = Math.hypot(ax, 1, az); nx = nx * (1 - u) + ax / l * u; ny = ny * (1 - u) + u / l; nz = nz * (1 - u) + az / l * u; g = 1.12 - .42 * u * cl(.5 + (broad(x, z) + SEAT - q) * 9, 0, 1); }
      if (y > q) y = q + (y - q) * .02;
      const wet = 1 - .5 * sm(.34, .10, y); g *= wet; s.v(x, y, z, nx, ny, nz, [k[0] * g, k[1] * g, k[2] * g]); } };   /* 0 is the water: dark where it has been wet */
    HH.common16.rock(face, { x: .05, y: .22, z: .60, rx: 1.85, ry: 1.80, rz: 1.40, yaw: .12, seed: 64, seg: 120, ring: 78, cuts: 17, edge: 28, col: BASALT(.30, 41) });
  }, { yaw: false });
  /* the one beside it, that the tree grows from, and what fell off it into the water */
  ib82Def('rock82lee16', s => {
    const wet = k => { const c = BASALT(k, 47); return (p, n) => { const a = c(p, n), g = 1 - .5 * sm(.34, .10, p[1]); return [a[0] * g, a[1] * g, a[2] * g]; }; };
    HH.common16.rock(s, { x: 0, y: .02, z: 0, rx: 1.25, ry: .98, rz: 1.15, yaw: .5, tilt: .08, seed: 75, seg: 52, ring: 34, cuts: 18, edge: 28, col: wet(.27) });
    HH.common16.rock(s, { x: -.62, y: -.16, z: -.95, rx: .62, ry: .52, rz: .50, yaw: 1.4, tilt: -.16, seed: 91, seg: 34, ring: 22, cuts: 16, edge: 26, col: wet(.24) });
    HH.common16.rock(s, { x: .35, y: -.22, z: -1.55, rx: .50, ry: .40, rz: .42, yaw: 2.3, tilt: .12, seed: 17, seg: 30, ring: 20, cuts: 16, edge: 26, col: wet(.22) });
  }, { yaw: false });
  /* [what, right of her, over the water, behind her, turned, size] */
  const SET = [['rock82her16', 0, 0, 0, 0, 1], ['rock82lee16', 2.35, 0, -.35, .2, 1], ['tabS3', 2.45, .86, -.30, 2.2, 1.25]];

  /* ---------- the place ---------- */
  /* One bay, laid into the title's own island while it is made (never into anybody's story), so that the picture is the same on every size of island. All of it is measured from her:
     f = metres in front of her (west), r = metres to her right (north). Black sand begins under her rock and goes round to her right; a headland closes the bay; to the left the sea is open and the sun goes down in it. */
  const SPOT = { 256: [92, 203], 320: [76, 206] };
  const COAST = [-60, -74, -34, -44, -18, -22, -6, -8.5, 2.4, -3, 4.6, .2, 7.5, 3.6, 13, 7, 20, 10, 30, 11.5, 39, 8.5, 47, 3, 55, -3, 62, -9, 66, -7, 65, 6, 60, 24, 52, 44, 44, 70, -60, 70];
  const RIDGE = [61, -7.5, 2, 55, 0, 5, 49, 10, 9, 42, 19, 11.5, 32, 28, 14, 18, 36, 15, 0, 43, 14, -20, 50, 12];
  function shoreAt(f, r) {   /* metres inland (+) or out at sea (-) */
    let d2 = 1e9, inside = false; for (let i = 0, j = COAST.length - 2; i < COAST.length; j = i, i += 2) {
      const ax = COAST[j], ay = COAST[j + 1], bx = COAST[i], by = COAST[i + 1], ex = bx - ax, ey = by - ay, t = cl(((f - ax) * ex + (r - ay) * ey) / (ex * ex + ey * ey), 0, 1), dx = f - ax - ex * t, dy = r - ay - ey * t; d2 = Math.min(d2, dx * dx + dy * dy);
      if ((ay > r) !== (by > r) && f < (bx - ax) * (r - ay) / (by - ay) + ax) inside = !inside; }
    return (inside ? 1 : -1) * Math.sqrt(d2);
  }
  function bay(x, z, h) {
    const c = SPOT[SX]; if (!c) return h; const f = c[0] - x, r = c[1] - z, w = sm(-26, -12, f) * sm(66, 50, r) * (r < 0 ? sm(-90, -72, r) : 1); if (w <= 0) return h;
    const s = shoreAt(f, r) + (fbm2(x * .16 + 3, z * .16, 77, 2) - .5) * 2.4 * sm(9, 22, Math.hypot(f, r)); let q;
    if (s < 0) q = SEA - .6 + Math.max(-9, s * .42); else {
      q = SEA - .1 + Math.min(s, 6) * .13 + Math.max(0, Math.min(s, 30) - 6) * .16;
      let best = 0; for (let i = 0; i + 5 < RIDGE.length; i += 3) { const ax = RIDGE[i], ay = RIDGE[i + 1], ex = RIDGE[i + 3] - ax, ey = RIDGE[i + 4] - ay, t = cl(((f - ax) * ex + (r - ay) * ey) / (ex * ex + ey * ey), 0, 1), d = Math.hypot(f - ax - ex * t, r - ay - ey * t), top = RIDGE[i + 2] + (RIDGE[i + 5] - RIDGE[i + 2]) * t; best = Math.max(best, top * sm(1.15, 0, d / (7 + top * .75))); }
      const rough = fbm2(x * .11 + 40, z * .11, 78, 3) - .5; q += best * (1 + rough * .5) * sm(0, 3.5, s); }
    return Math.round(h + (q - h) * w);
  }
  const mine = () => R.on && DEMO94.boot && !DEMO94.realStart && !!SPOT[SX];   /* the island is made a moment after the title asks for it: boot, not starting */
  { const was = worldShape; worldShape = function (x, z, h, d, isl) { const q = was.call(this, x, z, h, d, isl); return mine() ? bay(x, z, q) : q; }; }
  /* the open bay: no wood stands on the sand or in front of the headland */
  const bare = (x, z) => { const c = SPOT[SX], f = c[0] - x, r = c[1] - z; return f > -9 && r > -60 && r < 58; };
  { const was = generate; generate = function () { const res = was.apply(this, arguments); R.at = null; if (mine()) try {
    for (let i = treeCanopies.length - 1; i >= 0; i--) { const t = treeCanopies[i]; if (!bare(t.x, t.z)) continue; const tx = Math.floor(t.x), tz = Math.floor(t.z);
      for (let z = Math.max(0, tz - 3); z <= Math.min(SZ - 1, tz + 3); z++) for (let x = Math.max(0, tx - 3); x <= Math.min(SX - 1, tx + 3); x++) { if (!bare(x + .5, z + .5) && Math.abs(x - tx) + Math.abs(z - tz) > 0) continue; for (let y = t.y + 1; y < Math.min(SY, t.y + t.h + 4); y++) { const k = IDX(x, y, z), b = world[k]; if (b === LOG || b === LEAVES) { world[k] = AIR; treeTrunkCells.delete(k); } } recalcCol(x, z); }
      treeCanopies.splice(i, 1); }
    look(); } catch (e) { R.err = 'bay ' + (e && e.message); } return res; }; }
  function look() { R.tried = true; const c = SPOT[SX], A = c && { x: c[0], z: c[1], w: W117(), y: 0, cen: null }; if (A) { A.y = A.w + SEAT; A.cen = [A.x + 1, A.y, A.z]; } return R.at = A || null; }
  /* from her own right, up and behind to the world */
  const wx = (x, z) => R.at.x + CF * x + SF * z, wz = (x, z) => R.at.z - SF * x + CF * z;

  /* ---------- how she sits ---------- */
  const SM = SUPPERMAT16, SIT = { hip: .045, tip: .06, yaw: -.28, roll: -.05, lx: .60, ly: -.085, lz: .20, lkx: .35, lky: .25, lkz: .9, rx: .80, ry: -.095, rz: .16, rkx: .25, rky: .75, rkz: .75 };
  SM.ways.rock16 = { time: 3, t: Object.keys(SM.ci).map(c => Float32Array.of(0, SIT[c] || 0, 0, 1, SIT[c] || 0, 0)) };
  const LEFT = SM.place({ at: [.39, top(-.39, .13) + .04, .13], el: [.35, -.1, .9], pn: [0, -1, 0], b: -1.2, shape: 'flat' }), RIGHT = SM.place({ at: [.36, .245, -.27], el: [.8, -.45, .3], pn: [0, -1, 0], b: -.05, shape: 'half' });
  C117_POSE.sitRock16 = (A, D, k, t) => {
    SM.pose(A, D, 0, 'rock16'); const b = Math.sin(t * 1.38), far = Math.sin(t * .11 + 1) * .6 + Math.sin(t * .047) * .4;   /* thirteen breaths a minute; her eyes go along the horizon and come back */
    A.T1[0] = -.02 - .012 * b; A.T1[1] = .10 + .02 * far; A.T1[2] = .13; A.H1[0] = .02 + .008 * b + .03 * Math.sin(t * .19); A.H1[1] = -.12 + .13 * far; A.H1[2] = .03 * Math.sin(t * .13 + 2);
  };

  /* ---------- the shot ---------- */
  const STAGE = { tod: .568, wind: 6, rain: 0, fog: 0, centre: null }, OPT = {};
  let who = null;
  const SHOT = { dur: 1, act117: () => {
    const q = SM.hands(who); SM.into(q.l, 1, LEFT); SM.into(q.r, 1, RIGHT); c117Cast('Lisuna', R.at.x, R.at.y, R.at.z, FACE, 'sitRock16', OPT);
    STAGE.tod = R.tod; STAGE.centre = R.at.cen; R.frames++; return STAGE; } };
  { const was = c117Shot; c117Shot = function () { return R.live ? SHOT : was.apply(this, arguments); }; }
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (R.live && !IN.on) try { for (const q of SET) ibAdd(q[0], wx(q[1], q[3]), R.at.w + q[2], wz(q[1], q[3]), FACE + q[4], q[5], q[5], q[5], 1, 1, 1, 1, 0, 1, 0); } catch (e) { R.err = 'rock ' + (e && e.message); } return r; }; }
  /* the air comes off the sea and along the shore, for sea, tree, skirt and hair alike */
  let dir0 = null;
  { const was = air117Tick; air117Tick = function () { const r = was.apply(this, arguments); if (R.live) { if (dir0 === null) dir0 = AIR117.dir; AIR117.dir = AIRDIR; } return r; }; }

  /* ---------- her hair ---------- */
  /* HAIR16 pushes a strand in step with the wind's speed, which is right for the small winds of the valley. Air pushes with the square of it: past 5 m/s a lock no longer leans, it flies.
     And no two locks stand in quite the same air: each has its own way off to the side and up, and a wave that runs down it from the scalp and grows toward the tip. */
  const GS = new Float32Array(16), LS = new Float32Array(16);
  { const was = HAIR16.step; HAIR16.step = function (M, st, B, now, ax, ay, az, y) {
    if (!R.live || !M || !M.ok || !st || M.N > 16 || Math.abs(B[44] - R.at.x) + Math.abs(B[46] - R.at.z) > 2.5) return was.apply(this, arguments);
    const t = now, v = R.air * (1 + .16 * Math.sin(t * .53) + .10 * Math.sin(t * 1.27 + 1.1) + .05 * Math.sin(t * 2.9)), sp = Math.min(26, v * v / 2), c = Math.cos(AIRDIR), s = Math.sin(AIRDIR), gs = M.gsc, ls = M.lsc, G = M.G, N = M.N;
    for (let i = 0; i < N; i++) { GS[i] = i ? gs[i] * (i < 2 ? .6 : .3) : 1; LS[i] = ls[i] * (i < 2 ? .7 : .3); }
    const more = R.frames < 4 ? 24 : R.rounds; let r; M.gsc = GS; M.lsc = LS;   /* more: when the picture opens her hair is already in the wind (tests on slow machines ask for more, too) */
    try { for (let q = 0; q <= more; q++) {
      if (q) { st.acc = 4 / 60; st.t = now; }
      if (st.live) { const dt = q ? 4 / 60 : cl(now - st.t, 0, .066), T = t + q * 4 / 60, V = st.v, A = 8.5 * dt;
        for (let g = 0; g < G; g++) { const ph = g * 1.9 + Math.sin(g * 7.1) * 2, w = 7.5 + 1.7 * Math.sin(g * 3.3), w2 = 12.6 + 2.1 * Math.sin(g * 5.7), side = Math.sin(g * 2.399 + .6) * .22, up = Math.sin(g * 4.11 + 1.3) * .15 + .06;
          for (let i = 1; i < N; i++) { const h = i / (N - 1), j = (g * N + i) * 3, f = A * h * (Math.sin(w * T - 4.2 * h + ph) + .55 * Math.sin(w2 * T - 7.5 * h + ph * 1.7)) + sp * .8 * dt * side * h;
            V[j] -= s * f; V[j + 2] += c * f; V[j + 1] += A * h * .7 * Math.sin(w * .83 * T - 4.6 * h + ph * 2.3) + sp * .8 * dt * up * h; } } }
      r = was.call(this, M, st, B, now, c * sp, .3, s * sp, y); } } finally { M.gsc = gs; M.lsc = ls; }
    R.hair = st; return r; }; }

  /* ---------- the lens ---------- */
  const EYE = { x: 0, y: 0, z: 0 }, AIM = { x: 0, y: 0, z: 0 };
  /* Measured off Jessie's picture: 1.9 m behind her, the eye half a metre over the rock, the horizon a little over a third from the top, her head a quarter from the left, and the sun just past her shoulder.
     Up and down the picture always takes in the same, so she is as large on a long phone as on a tablet; only the lens turns, to keep her on her third. */
  const VIEW = R.view = { back: 1.9, up: .50, az: -20.8, v: .325, her: .26, horizon: .367 };
  function lens(now) {
    const asp = Math.max(.6, cv.width / Math.max(1, cv.height)), m = S.reduce ? 0 : 1, tv = VIEW.v, th = tv * asp, b = (VIEW.az + m * .45 * Math.sin(now * .21)) * RAD, back = VIEW.back + m * .02 * Math.sin(now * .13);
    EYE.x = R.at.x + Math.cos(b) * back; EYE.z = R.at.z + Math.sin(b) * back; EYE.y = R.at.y + VIEW.up + m * .010 * Math.sin(now * .34 + 1);   /* az is counted to the right of due west: ahead is (-cos, -sin) */
    const l = b + Math.atan((.5 - VIEW.her) * 2 * th), p = Math.atan((.5 - VIEW.horizon) * 2 * tv); AIM.x = EYE.x - Math.cos(l) * 10; AIM.z = EYE.z - Math.sin(l) * 10; AIM.y = EYE.y - Math.tan(p) * 10; return Math.atan(th) * 2 / RAD;
  }
  { const was = menuSceneDrive104; menuSceneDrive104 = function () {
    const want = R.on && R.at && DEMO94.live && MSC104.active && MSC104.name === NAME && demo94IsSandbox(); if (!want) { rest(); return was.apply(this, arguments); }
    if (!R.live) { who = c117Dna('Lisuna').dna; R.live = true; R.frames = 0; }
    const fov = lens(performance.now() / 1000), l = Math.atan2(EYE.x - AIM.x, EYE.z - AIM.z), p = Math.atan2(AIM.y - EYE.y, Math.hypot(AIM.x - EYE.x, AIM.z - EYE.z));
    MSC104.eye = EYE; MSC104.target = AIM; P.x = EYE.x; P.z = EYE.z; P.y = EYE.y - (P.eye || 1.6); P.yaw = l; P.pitch = p; P.vx = P.vy = P.vz = 0; P.flying = true;
    tod = R.tod; timeFrozen = true; S.fovH = fov; S.camera63 = 'first'; S.viewmodel = false; if (WX.kind !== 'clear') menuSceneApplyWx104('clear'); else WX.next = 1e9; MSC104.framed = true;
  }; }
  function rest() { if (!R.live) return; R.live = false; who = null; if (dir0 !== null) { AIR117.dir = dir0; dir0 = null; } }
  HH.on('menu:teardown', rest, { id: 'menu:teardown@herrock16', owner: 'claudeA' });
  HH.on('startGame:before', function () { if (!DEMO94.starting) rest(); }, { id: 'startGame@herrock16', owner: 'claudeA', order: -10380 });

  /* ---------- in place of the four pictures of the village ---------- */
  /* Her body comes in on its own; until it is there the loading picture stays (at most as long as it always may), and if it never comes the village is shown. */
  const can = () => R.on && c117On() && typeof LISUNA_BODY !== 'undefined' && !LISUNA_BODY.error && !!R.at;
  const ready = () => LISUNA_BODY.ready && c117Dna('Lisuna').dna?.castId === 'orig.lisuna';
  HH.menuScene94.register(NAME, { eye: { x: 0, y: 30, z: 0 }, target: { x: -9, y: 30, z: 0 }, fov: 54, tod: R.tod, weather: 'clear', npcs: [] });
  let wait = 0;
  { const was = HH.menuScene94.cycle; HH.menuScene94.cycle = function (ms) {
    clearTimeout(wait); const self = this, a = arguments; if (!DEMO94.live || !can()) return was.apply(self, a);
    if (ready()) { menuSceneStop104(); menuSceneSet104(NAME, { blend: 0 }); return; }
    const t0 = performance.now(), again = () => { if (!DEMO94.live || MSC104.torn) return; if (ready()) { menuSceneStop104(); menuSceneSet104(NAME, { blend: 0 }); } else if (performance.now() - t0 > 20000 || LISUNA_BODY.error) was.apply(self, a); else wait = setTimeout(again, 120); }; wait = setTimeout(again, 120);
  }; }
  { const was = window.__bootHold16; window.__bootHold16 = function () { try { if (was && was()) return true; return R.on && DEMO94.live && !DEMO94.realStart && performance.now() < 20000 && can() && !(R.live && R.frames > 4); } catch (_) { return false; } }; }
  return Object.assign(R, { top, look, place: () => R.at, SET, SIT, FACE });
})();
/* ===================== [HER ROCK 16] END ===================== */
