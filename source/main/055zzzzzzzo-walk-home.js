/* ===================== [WALK HOME 16] BEGIN · owner claudeA · HH.walkHome16 =====================
   The Story is chosen: Lisuna looks towards home, gets up off her rock and walks there. That walk is the loading.

   Jessie, 28 and 29 Dec 2026: "her walking should be the loading screen. So, like, I should not see any black screens. I should not see the phone, like, fucking up. Like, make sure that it runs seamlessly" ·
   "And no lines. She's walking." · "Her footprints and all that, that's going to be, like, the lines now" · "if it's starts lagging, she pauses naturally and the wind blow than she continues walking" ·
   "very cinematic, like very much like that photo, but then like as she starts to walk, then it kind of switches back to how our gameplay actually is". Her storyboard has ten pictures; SHOTS follows them.
   Plan: docs/plans/ROCK-AND-WALK-HOME.md (task 73).

   Getting up   [S] healthy grown-ups take about 4 seconds from the floor, in three parts: starting, the weight over the feet, coming upright (Bohannon and Lusardi 2004; 055zzzzzw). [G] Hers: the foot of the
                leg that lies on top is set down first, she turns over her left hip towards her legs, leans until her weight is over her feet, pushes off the rock with the straight arm and off her own
                knee with the other hand, hips first, head last; then the back foot comes up beside the front one.
   Walking      the game's own stride (HH.stride16) along the worn path of HH.herShore16, so her feet stay where they land and leave prints.
   Waiting      need() says what the supper still lacks. She only stops where a shot has room for it: slows over two steps, stands, a gust comes in off the water, and she goes on when it is there.
   Lenses       each shot has a few places it can be filmed from; they are looked at one a picture while she gets up, and the first with nothing in the way is kept.
   Frame rules: nothing is allocated per picture; nothing runs before the choice or after she is home. No save field. Test: tests/walk-home.cjs */
HH.walkHome16 = (() => {
  const T = HH.titleShore16, R = HH.herShore16, W = { on: true, live: false, err: null, shot: -1, t: 0, at: 0, s: 0, v: 0, wait: 0, waited: 0, cuts: [] };
  if (!T || !T.held || !R || typeof SUPPERMAT16 === 'undefined') { W.on = false; return W; }
  const { sin, cos, min, max, abs, hypot, atan2, floor, exp, PI } = Math, RAD = PI / 180, SM = SUPPERMAT16, H = T.held, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, wrap = a => atan2(sin(a), cos(a));
  const CF = cos(T.FACE), SF = sin(T.FACE), wx = (x, z) => T.at.x + CF * x + SF * z, wz = (x, z) => T.at.z - SF * x + CF * z;   /* from her own right and behind her, on the rock, to the world */

  /* ============================ getting up ============================ */
  /* Places in legs of .82 m from where she sits: x to her right, y up, z ahead. She turns to her right as she rises, so "ahead" is x by the end. g: on the rock, plus so much. lkx, rkx: a knee's way out to its own side */
  const UP = W.UP = { time: 4.3, unit: .739, leg: .8695,   /* one of those places in metres on the island, and in her own */
    hx: [0, 0, .12, .01, .24, .10, .36, .27, .52, .45, .74, .56, 1, .60], hip: [0, .058, .12, .062, .22, .074, .34, .23, .52, .55, .72, .82, .86, .893, 1, .902], hz: [0, 0, .26, .03, .50, .09, 1, .12],
    tip: [0, .10, .10, .08, .22, -.10, .36, -.26, .54, -.46, .74, -.20, .88, .03, 1, 0], yaw: [0, -.72, .12, -.78, .28, -1.12, .48, -1.34, .8, -1.48, 1, -1.50], roll: [0, .42, .12, .36, .28, .16, .48, .02, .7, -.03, 1, 0],
    lx: [0, .53, .12, .53, .27, .42, .62, .40, .72, .44, .84, .60, 1, .61], ly: ['g', 0, .0, .12, .02, .27, .0, .62, .0, .72, .06, .84, 0, 1, 0], lz: [0, .06, .12, .08, .27, .19, .62, .19, .84, .205, 1, .205],
    lkx: [0, .2, .14, -.3, .30, -1, 1, -1], lky: [0, .12, .14, .5, .30, .45, .6, .2, 1, .04], lkz: [0, 1, .14, .7, .30, .25, 1, .05], lflat: [0, 0, .12, .05, .28, 1, 1, 1], lup: [0, 0, .14, .1, .28, .70, .50, .55, .64, .72, .76, .3, .86, 0, 1, 0],
    rx: [0, .70, .10, .67, .20, .64, 1, .64], ry: ['g', 0, .013, .10, .06, .20, 0, 1, 0], rz: [0, .02, .10, .04, .20, .035, 1, .035],
    rkx: [0, .3, .14, .7, .28, 1, 1, 1], rky: [0, .32, .14, .75, .30, .6, .6, .2, 1, .04], rkz: [0, 1, .14, .55, .30, .05, 1, -.05], rflat: [0, 0, .08, .15, .20, 1, 1, 1], rup: [0, 0, .10, .25, .20, 0, 1, 0],
    chest: [0, .02, .12, -.10, .24, -.36, .40, -.52, .60, -.26, .80, -.03, .92, .035, 1, .02], cturn: [0, .66, .12, .44, .28, .14, .50, 0, .80, 0, 1, .10], croll: [0, -.30, .14, -.14, .30, .02, .6, 0, 1, 0],
    nod: [0, .04, .12, -.02, .26, .18, .42, .36, .60, .24, .80, .02, 1, .02], look: [0, .06, .12, -.28, .30, -.06, .56, 0, .78, .10, 1, .42] };
  /* smooth between keys, never past them (as 055zzzzzw) */
  const slopes = a => { const n = a.length / 2, m = new Float32Array(n * 3); for (let i = 0; i < n; i++) { m[i * 3] = a[i * 2]; m[i * 3 + 1] = a[i * 2 + 1]; } for (let i = 1; i < n - 1; i++) { const h0 = m[i * 3] - m[i * 3 - 3], h1 = m[i * 3 + 3] - m[i * 3], d0 = (m[i * 3 + 1] - m[i * 3 - 2]) / h0, d1 = (m[i * 3 + 4] - m[i * 3 + 1]) / h1; m[i * 3 + 2] = d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); } return m; };
  function ways() {
    const ch = Object.keys(SM.ci), k = UP.unit, ground = (a, X, Z) => { const b = a.slice(1); for (let i = 0; i < b.length; i += 2) if (i) b[i + 1] += T.top(SM.chan('rise16x', X, b[i]) * k, -SM.chan('rise16x', Z, b[i]) * k) / k; else b[1] = T.SIT[X === 'lx' ? 'ly' : 'ry']; return b; };
    const w = SM.ways.rise16x = { time: UP.time, t: ch.map(c => slopes(UP[c] && UP[c][0] !== 'g' ? UP[c] : [0, 0, 1, 0])) }; SM.ways.rise16 = { time: UP.time, t: ch.map((c, i) => UP[c] && UP[c][0] === 'g' ? slopes(ground(UP[c], c === 'ly' ? 'lx' : 'rx', c === 'ly' ? 'lz' : 'rz')) : w.t[i]) };
  }
  W.ways = ways; ways();
  C117_POSE.rise16 = (A, D, k, t) => {
    const c = SM.pose(A, D, k, 'rise16'), v = n => c[SM.ci[n]], b = sin(t * 1.38), st = sm(.62, .95, k);
    A.T1[0] = v('chest') - .012 * b; A.T1[1] = v('cturn'); A.T1[2] = v('croll'); A.H1[0] = v('nod') + .008 * b; A.H1[1] = v('look'); A.H1[2] = -.05 * (1 - st);
    const hang = max(0, -(v('tip') + A.T1[0])) * .86; A.la = .12 - .02 * st + hang; A.lf = .30 - .06 * st; A.lz = -.10 + .05 * st; A.ra = .14 - .04 * st + hang; A.rf = .46 - .20 * st; A.rz = .10 - .05 * st; if (k >= 1 && HH.herHair16) HH.herHair16.head(A);
  };
  /* towards home over her right shoulder: the eyes first, then the head, then the chest a little */
  C117_POSE.lookHome16 = (A, D, k, t) => { C117_POSE.sitRock16(A, D, k, t); const h = sm(0, .7, k), c = sm(.2, 1, k); A.H1[1] -= 1.08 * h; A.H1[0] += .05 * h; A.T1[1] -= .44 * c; A.T1[2] += .06 * c; };
  const ONKNEE = SM.place({ kn: 1, ko: [.004, .036, .045], el: [.55, -.70, .5], pn: [0, -1, 0], b: -.22, shape: 'spread' }), HAND = T.HAND;
  const LEFT = { ...HAND.l, at: Float64Array.from(HAND.l.at) }, RIGHT = { ...HAND.r, at: Float64Array.from(HAND.r.at) }, OFF = { x: 0, z: 0 };
  /* her hips leave the place she sat on, and with them everything that is measured from her: what lies on the rock stays where it is */
  function hands(k) {
    const bx = SM.chan('rise16', 'hx', k), bz = SM.chan('rise16', 'hz', k), a = HAND.l.at, b = HAND.r.at, g = UP.leg; OFF.x = bx * UP.unit; OFF.z = -bz * UP.unit; const near = k > 0 ? 1 : 0; LEFT.at[0] = a[0] - .22 * near + bx * g; LEFT.at[1] = a[1]; LEFT.at[2] = a[2] + .05 * near + bz * g; LEFT.b = near ? -.95 : HAND.l.b;   /* to push herself up she has set the hand down closer to her (behind the cut) */ RIGHT.at[0] = b[0] - bx * g; RIGHT.at[1] = b[1]; RIGHT.at[2] = b[2] + bz * g;
    const q = SM.hands(c117Dna('Lisuna').dna), l = 1 - sm(.15, .31, k), r = 1 - sm(.56, .74, k); SM.into(q.l, 1, LEFT); q.l.w = l;
    if (r > 0) { SM.into(q.r, 1, RIGHT); ONKNEE.b = .62 - 1.07 * sm(.22, .52, k); { const a = -SM.chan('rise16', 'yaw', k), c = cos(a), n = sin(a); ONKNEE.el[0] = .30 * c - .60 * n; ONKNEE.el[1] = -.75; ONKNEE.el[2] = .30 * n + .60 * c; }   /* her elbow stays by her own side, whichever way she has turned */ if (k > 0) SM.into(q.r, sm(.02, .20, k), ONKNEE); q.r.w = r; }
  }
  const FEET = { x: 0, y: 0, z: 0 };
  function sweep() { const HR = HH.herHair16; if (!HR) return; FEET.x = wx(OFF.x, OFF.z); FEET.y = T.at.y; FEET.z = wz(OFF.x, OFF.z); HR.sweep(W.t, FEET, T.FACE, SM.chan('rise16', 'yaw', 1), SM.hands(c117Dna('Lisuna').dna).r); }
  const SKIRT = W.skirt = Float32Array.from(T.SKIRT);
  function skirt(k) { const u = sm(.42, .74, k), S0 = T.SKIRT; for (let i = 0; i < 4; i++) SKIRT[i] = S0[i] + ((i < 2 ? 1 : 0) - S0[i]) * u; }

  /* ============================ the way ============================ */
  /* the worn path as one smooth line: X, Z and the way she faces, every quarter metre */
  const LN = W.line = { x: null, z: null, a: null, n: 0, len: 0 }, D4 = .25;
  function line() {
    const Q = R.path; if (!Q || Q.length < 40) return false; const m = Q.length / 2, n = LN.n = (m - 1) * 4 + 1, X = LN.x = new Float32Array(n), Z = LN.z = new Float32Array(n), A = LN.a = new Float32Array(n);
    const f = (o, i, t) => { const p = k => Q[cl(k, 0, m - 1) * 2 + o], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
    for (let k = 0; k < n; k++) { const i = min(m - 2, k >> 2), t = k / 4 - i; X[k] = f(0, i, t); Z[k] = f(1, i, t); }
    for (let turn = 0; turn < 6; turn++) for (let k = 1; k < n - 1; k++) { X[k] = X[k] * .5 + (X[k - 1] + X[k + 1]) * .25; Z[k] = Z[k] * .5 + (Z[k - 1] + Z[k + 1]) * .25; }
    for (let k = 0; k < n; k++) { const a = max(0, k - 3), b = min(n - 1, k + 3); A[k] = c117Yaw(X[b] - X[a], Z[b] - Z[a]); }
    LN.len = (n - 1) * D4; return true;
  }
  const on = { x: 0, y: 0, z: 0, yaw: 0 };
  function where(s, o) { const q = cl(s, 0, LN.len) / D4, i = min(LN.n - 2, floor(q)), t = q - i; o.x = LN.x[i] + (LN.x[i + 1] - LN.x[i]) * t; o.z = LN.z[i] + (LN.z[i + 1] - LN.z[i]) * t; o.yaw = LN.a[i] + wrap(LN.a[i + 1] - LN.a[i]) * t; o.y = c117Gy(o.x, o.z); return o; }

  /* ============================ the shots ============================ */
  /* Jessie's ten pictures. pose: what she does; s: where on the way it may start (metres; below 0: from the end); v: how fast; for: seconds; stop: she may stand here while something is still missing.
     orb: degrees round from straight behind her (+ to her right), d: metres away, h: over her feet, aim: what height it looks at, far: metres ahead of her it looks at, fov: degrees up and down; mood: how much of the
     title's light is left at its end. door: s counts from where the player has to have her (GIVE metres before the first of the four doors, 055zzzzzzzp). spare: only if something is still missing: a quick phone never sees it. Each start and orb is tried in turn; most: with more than that in the way it is left out */
  const SHOTS = W.SHOTS = [
    { name: 'look', pose: 'look', for: 2.7, mood: 1 },
    { name: 'up', pose: 'up', for: 4.0, eye: [1.15, .40, 2.75], to: [.34, .38, 0], up: .24, fov: 31, mood: 1 },
    { name: 'stand', pose: 'stand', for: 4.9, eye: [-.45, .78, 3.05], to: [.66, .52, 0], fov: 32, mood: .96 },   /* she lays her hair over her shoulder (055zzzzzzzu) */
    { name: 'feet', s: [1.3], v: 1.08, for: 3.0, orb: [26], d: 1.7, h: 1.18, aim: .12, far: -.08, fov: 38, mood: .9 },   /* the prints come up out of the sand behind her: they are the loading line */
    { name: 'foam', s: [3.6], v: 1.08, for: 5.4, orb: [84, 92, 76, 100], ok: 1.1, d: 4.3, h: 1.35, clear: 1.2, aim: .62, far: .3, fov: 35, mood: .72, side: 1 },
    { name: 'bank', s: [16, 19, 22], v: 1.0, for: 5.5, orb: [28, -28, 16, -16, 42, -42], d: 3.3, h: .75, aim: .82, far: .8, fov: 40, mood: .46, most: 4, spare: 1 },
    { name: 'far', s: [34, 42, 50, 28, 58, 66], v: 1.15, for: 6.5, orb: [24, -24, 40, -40, 58, -58, 8], d: 16, h: 4, clear: 2.4, aim: 1.1, far: 4, fov: 32, mood: .24, still: 1, most: 3, spare: 1 },
    { name: 'smoke', door: 1, s: [0, -3, 2], v: 1.18, for: 6.0, orb: [9, -9, 20, -20, 32, -32], d: 4.2, h: 1.35, aim: 1.15, far: 3, fov: 42, mood: 0, stop: 1, join: 1 }];
  const EYE = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, POSE = { k: 0 }, GO = { spd: 0, mvf: 0, anim: 0, look: 0 }, tmp = { x: 0, y: 0, z: 0, yaw: 0 };
  function aim(tx, ty, tz) { const dx = tx - EYE.x, dz = tz - EYE.z; EYE.yaw = atan2(-dx, -dz); EYE.pitch = atan2(ty - EYE.y, hypot(dx, dz)); }
  /* where the game's own lens is when she walks (RIG[BEHIND], 055zzzzzz4): the last shot comes down to it, so the player gets her without a cut */
  const JOIN = { orb: 13, d: 2.75, h: 1.06, aim: .98, fov: 47 };
  /* side: it goes along beside her and keeps looking the same way, whichever way the path bends */
  const wind = q => { const i = min(LN.n - 1, floor((start(q) + q.v * q.for * .5) / D4)); return LN.a[i]; };
  /* the lens of a walking shot when she is at s: beside her on orb, or where it stood when the shot began */
  function lens(q, s, orb, d, still, j) {
    if (j) { const J = JOIN, o = orb < 0 ? -J.orb : J.orb; orb += (o - orb) * j; d += (J.d - d) * j; }
    where(still != null ? still : s, tmp); const a = (q.side ? wind(q) : tmp.yaw) + orb * RAD, x = tmp.x + sin(a) * d, z = tmp.z + cos(a) * d; EYE.x = x; EYE.z = z; EYE.y = max(tmp.y + q.h + (j ? (JOIN.h - q.h) * j : 0), c117Gy(x, z) + (q.clear || min(.28, q.h)), W117() + .22);
    where(s, tmp); const f = q.far; aim(tmp.x - sin(tmp.yaw) * f, tmp.y + q.aim + (j ? (JOIN.aim - q.aim) * j : 0), tmp.z - cos(tmp.yaw) * f);
  }
  /* Jessie, 29 Dec 2026, "Let's do your suggested changes": the film ends sooner, so that all the doors are walked by the player. GIVE: six steps and the first two lines before the first of them */
  const GIVE = 17.5; W.door = 0;
  function door() { const h = HH.fourDoors16 && HH.fourDoors16.H[0]; W.door = 0; if (!h) return; let b = 1e9; for (let i = 0; i < LN.n; i++) { const d = hypot(LN.x[i] - h.cx, LN.z[i] - h.fz); if (d < b) { b = d; W.door = i * D4; } } }
  const start = (q, i) => q.door ? q.at != null && i == null ? q.at : max(10, (W.door || LN.len - 14) - GIVE - q.v * q.for + q.s[i || 0]) : i == null && q.at != null ? q.at : q.s[i || 0] < 0 ? max(26, LN.len + q.s[i || 0]) : q.s[i || 0];
  /* the wild bushes of the vale (SC82, 012) are in none of the lists the lens asks: how many of them stand between it and her. A broom is as tall as she is and two metres wide */
  function bushes(x0, y0, z0, x1, y1, z1) {   /* (the broom and the tabaibas of the dry coast are 055zzzzzzzzk7's since 31 Dec 2026, and they say it themselves) */
    const DC = HH.dryCoast16, own = DC && DC.between ? DC.between(x0, y0, z0, x1, y1, z1) : 0; if (typeof SC82 === 'undefined' || !SC82.items.length) return own; const dx = x1 - x0, dz = z1 - z0, L = dx * dx + dz * dz || 1, i0 = floor(min(x0, x1) - 1.5) >> 3, i1 = floor(max(x0, x1) + 1.5) >> 3, j0 = floor(min(z0, z1) - 1.5) >> 3, j1 = floor(max(z0, z1) + 1.5) >> 3; let n = 0;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const g = SC82.grid.get(i * 4096 + j); if (!g) continue; for (const f of g.items) { if (f.k !== 'broom' && f.k !== 'shrub') continue; const u = ((f.x - x0) * dx + (f.z - z0) * dz) / L; if (u < -.05 || u > .93) continue; const r = (f.k === 'broom' ? .95 : .55) * f.s, h = (f.k === 'broom' ? 1.95 : .9) * f.sy; if (hypot(x0 + dx * u - f.x, z0 + dz * u - f.z) < r + .15 && y0 + (y1 - y0) * u < f.y + h) n++; } }
    return n + own;
  }
  /* a fallen trunk (054, laid to rest by 055zzzzf) is in none of those lists either: one that lies within two or three metres before the lens fills the lower half of the picture */
  const LOGS = [];
  function logs() { LOGS.length = 0; if (typeof FALLEN16 === 'undefined' || typeof treeCanopies === 'undefined') return; for (const t of treeCanopies) { const p = typeof t._lk === 'string' && t._lk.startsWith('fall11') ? t._lk.split(':') : null; if (!p) continue; const E = FALLEN16.rest(t.x, t.y + 1, t.z, +p[4] || 0, +p[1], +p[2]), L = 5.5 * E.sx; LOGS.push(t.x, t.z, cos(E.yaw) * L, -sin(E.yaw) * L, .34 * p[2], t.y + 1); } }
  function log(x0, z0, x1, z1) {   /* how much of one lies before the lens, on this side of her */
    const dx = x1 - x0, dz = z1 - z0, L = hypot(dx, dz) || 1; let n = 0;
    for (let i = 0; i < LOGS.length; i += 6) { const ax = LOGS[i] - x0, az = LOGS[i + 1] - z0, bx = LOGS[i + 2], bz = LOGS[i + 3]; if (abs(ax) > 26 || abs(az) > 26) continue;
      for (let k = 0; k <= 24; k++) { const X = ax + bx * k / 24, Z = az + bz * k / 24, f = (X * dx + Z * dz) / L, side = abs(X * dz - Z * dx) / L; if (f > .1 && f < L + .3 && side < LOGS[i + 4] + .3 + (f < 2.4 ? f * .6 : 0)) { n += 1.4 - f / L * .6; break; } } }
    return n;
  }
  /* is there anything in the way, from the beginning of the shot to its end */
  function free(q, orb, d, s0) {
    const s1 = s0 + q.v * q.for; let bad = 0;
    for (let i = 0; i < 7; i++) { const s = s0 + (s1 - s0) * i / 6; lens(q, s, orb, d, q.still ? (s0 + s1) / 2 : null); const { x, y, z } = EYE; where(s, tmp); bad += min(2, bushes(x, y, z, tmp.x, tmp.y + .9, tmp.z)) * (q.still ? .5 : .9); if (!q.still && LOGS.length) bad += log(x, z, tmp.x, tmp.z) * .7; }
    for (let i = 0; i < 4; i++) { const s = s0 + (s1 - s0) * i / 3; lens(q, s, orb, d, q.still ? (s0 + s1) / 2 : null); const { x, y, z } = EYE; where(s, tmp); const hx = tmp.x, hy = tmp.y, hz = tmp.z;
      if (cameraBlocked63(x, y, z)) bad += 3; if (!lawLOS(x, y, z, hx, hy + 1.05, hz)) bad += 3; else if (!lawLOS(x, y, z, hx, hy + .35, hz)) bad += 1; { const room = lisunaLensRoom(x, y, z); if (room < .25) bad += 2; else if (room < 1 && q.d > 3) bad += .5; } if (camSolid106(x, y, z, .3)) bad += 1.5; if (lisunaGrowthBetween(x, y, z, hx, hy + .9, hz)) bad += 1.5; if (lisunaTrunkBetween(x, z, hx, hz)) bad += 1; if (q.still && y > hy + 9) bad += 1; }
    return bad;
  }
  let look = 0, tryO = 0;   /* which shot is being looked at, and which of its places */
  function seek() {   /* one place a picture */
    while (look < SHOTS.length && !SHOTS[look].orb) { look++; tryO = 0; } if (look >= SHOTS.length) return true;
    const q = SHOTS[look], n = q.orb.length, m = q.s.length, one = n * m === 1, i = floor(tryO / n) % m, near = tryO >= n * m, s0 = start(q, i), orb = q.orb[tryO % n], d = q.d * (near && !one ? .7 : 1), last = SHOTS[SHOTS.length - 1];
    const b = q !== last && q.name === 'far' && s0 + q.v * q.for > start(last, 0) + 2 ? 99 : free(q, orb, d, s0) + (near ? .4 : 0) + tryO * .01;
    if (!tryO || b < q.bad) { q.bad = b; q.o = orb; q.dd = d; q.at = s0; } if (one || b < (q.ok || .4) || ++tryO >= n * m * 2) { q.skip = q.most != null && q.bad > q.most; look++; tryO = 0; } return look >= SHOTS.length;
  }

  /* ============================ what is still missing ============================ */
  /* the people of the supper, the ground round the house, the shaders */
  function need() {
    if (W.held) return 'held'; if (look < SHOTS.length) return 'lenses'; try { if (typeof PEOPLE16 !== 'undefined' && !PEOPLE16.ready()) return 'people'; if (dirtyChunks.size) return 'ground'; if (typeof SHADE16 !== 'undefined' && SHADE16.on && SHADE16.left && SHADE16.left()) return 'shaders'; } catch (_) {} return '';
  }
  W.need = need;

  /* ============================ the story is chosen ============================ */
  function begin() {
    if (W.live || !W.on || !T.live || !H.asleep || !H.night) return false; if (!firstEmpty()) { openWorlds('Every world slot is full. Delete one to begin the Story.'); return true; } if (!line()) { W.err = 'no path'; return false; } door();
    W.live = true; W.err = null; W.shot = -1; W.s = W.v = W.wait = W.waited = 0; W.cuts.length = 0; look = tryO = 0; for (const q of SHOTS) q.o = q.dd = q.at = undefined; ways(); try { logs(); } catch (e) { W.err = 'logs ' + e.message; } W.last = performance.now(); W.began = W.last; document.body.classList.add('walk16');
    try { audioInit(); } catch (_) {}
    try { if (typeof PEOPLE16 !== 'undefined') PEOPLE16.preload(); } catch (e) { W.err = 'people ' + (e && e.message); } next(); T.walk = W; return true;
  }
  W.begin = begin;
  /* the low boughs hang where her head comes when she stands: from the first cut on, where nobody can compare, the tree leans a little further away */
  const TREE = T.SET[1], TREE0 = TREE.slice();
  function next() {
    do W.shot++; while (SHOTS[W.shot] && (SHOTS[W.shot].skip || SHOTS[W.shot].spare && !W.stay && !need())); W.t = 0; W.wait = 0; TREE[1] = TREE0[1] + (W.shot > 0 ? .55 : 0); TREE[2] = TREE0[2] + (W.shot > 0 ? .22 : 0); TREE[5] = W.shot > 3 ? .001 : TREE0[5];   /* by the foam the lens stands where its trunk is */ const q = SHOTS[W.shot]; W.cuts.push([q ? q.name : 'end', Math.round(performance.now() - W.began)]); if (!q) { W.done = true; return; } W.calm = !!q.join; if (HH.herHair16) { HH.herHair16.reset(); HH.herHair16.u = q.v ? 1 : 0; }   /* far from the shore the wind lets go of her hair: from this cut on it is as the player will have it */
    if (q.v) { W.s = start(q); W.v = q.v; W.still = q.still ? W.s + q.v * q.for / 2 : null; feet(); }   /* a cut: her feet begin again where she is now */
  }
  const feet = () => { const id = c117Dna('Lisuna').dna.uid, F = HH.stride16 && HH.stride16.people && HH.stride16.people.get(id), n = typeof nat95State === 'function' && nat95State(id); if (F && F[0]) F[0].t = -9; if (n) { n.bodyYaw = undefined; n.bodyW = 0; } };   /* and her body faces the way she goes: it turns after her slowly (023), so for the first second of a cut she swung round, her hair flying */
  /* for the tests: any moment of it */
  W.stay = false; W.go = (i, t) => { W.stay = true; W.shot = i - 1; next(); W.t = t || 0; if (SHOTS[i].v) W.s += SHOTS[i].v * W.t; W.done = false; };
  const spot = W.spot = { x: 0, y: 0, z: 0 };
  /* one picture of it. Called by the title's own shot (055zzzzzzzn), so the whole of the title's frame goes on as it was */
  W.stage = STAGE => {
    const now = performance.now(), dt = W.hold != null ? 0 : cl((now - W.last) / 1000, 0, .1); W.last = now; let q = SHOTS[W.shot]; if (!q) { q = SHOTS[SHOTS.length - 1]; W.shot = SHOTS.length - 1; }
    try {
      const step = W.foot; W.foot = false; seek(); W.noMusic(dt); try { sea(dt); } catch (_) { AIR.v = 0; }   /* a sound that fails never stops the picture */ const pushing = q.for - W.t < 1.6 && q.stop && need(); W.wait += ((pushing ? 1 : 0) - W.wait) * (1 - exp(-dt * 2.2)); if (pushing) W.waited += dt;
      W.t += dt * (pushing ? 0 : 1); if (W.t >= q.for && W.shot < SHOTS.length - 1) { next(); q = SHOTS[W.shot]; } else if (W.t >= q.for && !W.done && !need() && (step || W.t > q.for + .7)) {   /* on her next step: the foot comes down, and she is the player's */ W.done = true; W.cuts.push(['home', Math.round(now - W.began)]); if (!W.stay) snap = 1; }
      const u = cl(W.t / q.for, 0, 1), m0 = W.shot ? SHOTS[W.shot - 1].mood : 1; T.LOOK.mood = m0 + (q.mood - m0) * u; let fov = q.fov;
      if (q.pose) {
        const A = T.at; spot.x = A.x; spot.y = A.y; spot.z = A.z; const k = q.pose === 'look' ? 0 : q.pose === 'up' ? min(1, .05 + W.t / UP.time) : 1; W.k = k; skirt(k); hands(k); if (q.pose === 'stand') sweep(); POSE.k = q.pose === 'look' ? sm(.35, 1.9, W.t) : k;
        c117Cast('Lisuna', wx(OFF.x, OFF.z), A.y, wz(OFF.x, OFF.z), T.FACE, q.pose === 'look' ? 'lookHome16' : 'rise16', POSE);
        if (q.eye) { const e = q.eye, d = 1 - .03 * u; EYE.x = wx(e[0] * d, e[2] * d); EYE.z = wz(e[0] * d, e[2] * d); EYE.y = A.y + e[1]; EYE.y += (q.up || 0) * .5 * sm(.2, .8, k); aim(wx(q.to[0], q.to[2]), A.y + q.to[1] + (q.up || 0) * sm(.2, .8, k), wz(q.to[0], q.to[2])); W.eye = EYE; } else W.eye = null;
      } else {
        for (let i = 0; i < 4; i++) SKIRT[i] = i < 2 ? 1 : 0; const v = q.v * (1 - W.wait); W.v += (v - W.v) * (1 - exp(-dt * 6)); if (W.wait > .97) W.v = 0; W.s = min(LN.len, W.s + W.v * dt); where(W.s, on); spot.x = on.x; spot.y = on.y; spot.z = on.z;
        GO.spd = W.v; GO.mvf = min(1, W.v / 1.05); GO.anim += W.v * dt * 4.6; GO.look = .5 * W.wait; c117Cast('Lisuna', on.x, on.y, on.z, on.yaw, null, GO); const j = q.join ? sm(q.for - 2.6, q.for - .1, W.t) : 0; lens(q, W.s, q.o ?? q.orb[0], q.dd ?? q.d, W.still, j); if (j) fov += (JOIN.fov - fov) * j; W.eye = EYE;
      }
      if (fov) W.fov = fov; if (fov) STAGE.lens16 = fov * RAD / camFovY(max(.6, cv.width / max(1, cv.height)));
      const c = STAGE.centre = CEN; c[0] = spot.x; c[1] = spot.y + .5; c[2] = spot.z; STAGE.tod = T.tod + .003 * cl(W.shot / SHOTS.length, 0, 1);
    } catch (e) { W.err = 'stage ' + (e && e.stack || e); }
    return STAGE;
  };
  const CEN = [0, 0, 0];

  /* ============================ she is home: the Story wakes ============================ */
  /* No page is loaded, no ground made and no sheet drawn. The last picture is kept for half a second while the act begins under it (melt), and she goes on along the same path with the player's own thumb. */
  let snap = 0, sheet = null;
  /* The water's mirror (031) is a drawing inside the drawing, and it ends with the same call while the screen itself is still empty. Caught there, the "last picture" was a third of a second of black exactly where nobody may see
     one (29 Dec, only on a picture in which the mirror was drawn anew). So nothing is taken while something else than the screen is being drawn on, and a black one is thrown away and taken again from the next picture. */
  const inside = () => !!gl.getParameter(gl.FRAMEBUFFER_BINDING);
  function dark(g, c) { for (let k = 0; k < 9; k++) { const p = g.getImageData(c.width * (1 + k % 3 * 2) / 6 | 0, c.height * (1 + (k / 3 | 0) * 2) / 6 | 0, 1, 1).data; if (p[0] + p[1] + p[2] > 6) return false; } return true; }
  function melt() { try { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0); if (dark(g, c)) return null; c.id = 'melt16'; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;transition:opacity ' + (S.reduce ? .2 : .6) + 's ease'; return c; } catch (_) { return null; } }
  HH.on('render:after', () => { if (!snap || C117.depth > 1 || inside() && ++snap < 20) return; sheet = melt(); if (!sheet && ++snap < 24) return; snap = 0; setTimeout(wake, 0); }, { id: 'render@walkhome16', owner: 'claudeA', order: 100000, stage: 'render#light116' });
  /* it goes as soon as two pictures have been drawn under it */
  W.lift = root => { const c = sheet; sheet = null; if (!c) return false; root.appendChild(c); let n = 0; const go = () => { if (++n < 3) return requestAnimationFrame(go); c.style.opacity = 0; setTimeout(() => { c.remove(); c.width = c.height = 0; }, S.reduce ? 260 : 700); }; requestAnimationFrame(go); return true; };
  /* the last picture, kept over a cut inside the act (she sits down). Asked for right after a picture was drawn */
  W.keep = () => { sheet = melt(); return !!sheet; };
  W.snap = () => { snap = 1; };   /* for tests/no-black.cjs: the next picture is kept as at the end of the film. On the title nothing wakes */
  function wake() {
    if (!W.live || !H.asleep || !H.night) return; const t0 = performance.now(), night = H.night, own = H.S, was = H.keep, at = H.P, hour = H.tod, over = new Map(H.over), had = +over.get('hh_last') || H.slot, slot = firstEmpty();
    if (!slot) { W.live = false; T.walk = null; openWorlds('Every world slot is full. Delete one to begin the Story.'); return; }
    where(W.s, on); W.from = { x: on.x, y: on.y, z: on.z, yaw: on.yaw, v: W.v || 0, s: W.s, eye: { x: EYE.x - on.x, y: EYE.y - on.y, z: EYE.z - on.z, yaw: EYE.yaw, pitch: EYE.pitch, fov: W.fov || JOIN.fov } };   /* and where the lens stood: the game's own begins there */
    T.rest(); W.live = false; H.asleep = false; hush(); demo94Teardown('story'); document.body.classList.remove('shore16', 'walk16', 'menu94');
    for (const k in own) if (JSON.stringify(own[k]) !== JSON.stringify(was[k])) S[k] = own[k]; Object.assign(P, at); if (hour != null) tod = hour; timeFrozen = false;
    /* what the start wrote into thin air is written down now, in the first empty place, under its own name */
    curSlot = slot; pendingName = 'The Story'; const L = localStorage, put = (k, v) => { try { v == null ? L.removeItem(k) : L.setItem(k, v); } catch (_) {} };
    try { const cp = cpKey63(); curSlot = had; const cp0 = cpKey63(); curSlot = slot; const m = JSON.parse(over.get('hh_meta') || '{}')[had] || {}; for (const [k, v] of over) if (k.includes('shore16') && v == null) put(k.replace('shore16', slot), null); put(cp, over.get(cp0)); put(slotKey(slot), over.get(slotKey(had))); metaSet(slot, { ...m, name: 'The Story', mode: 'survival', day: 1, campaign70: true, t: Date.now() }); put('hh_last', String(slot));
      for (const K of ['hh_points', 'hh_autos']) { const a = JSON.parse(L.getItem(K) || 'null'); if (a && a[slot]) { delete a[slot]; put(K, JSON.stringify(a)); } } } catch (e) { W.err = 'save ' + (e && e.message); }
    H.over.clear(); H.night = null; hideScreen(); running = true; inMenu = false; paused = false; setHud(true); applySettings();
    W.woke = true; try { lisunaOpening.apply(null, night); } catch (e) { W.err = 'night ' + (e && e.stack || e); } W.ms = Math.round(performance.now() - t0);
  }
  W.wake = wake;
  /* A way for a body, not for a block: half a metre at a time over the drawn ground, with room for her shoulders past trunks, kerbs and posts (the same question her own steps ask, bodyBlocked111), shortest first. Within 14 m; null: there is none */
  function round(a, b) {
    const N = 64, G = .5, ox = (a.x + b.x) / 2 - N * G / 2, oz = (a.z + b.z) / 2 - N * G / 2, id = (x, z) => cl(Math.round((x - ox) / G), 0, N - 1) + cl(Math.round((z - oz) / G), 0, N - 1) * N, A0 = id(a.x, a.z), B0 = id(b.x, b.z), cost = new Float32Array(N * N).fill(1e9), from = new Int16Array(N * N).fill(-1), Y = new Float32Array(N * N).fill(NaN), heap = [];
    const tall = i => { if (Y[i] === Y[i]) return Y[i]; const x = ox + (i % N) * G, z = oz + floor(i / N) * G, y = terrainSupport111(x, z, .36); return Y[i] = y == null || i !== A0 && i !== B0 && bodyBlocked111(x, y + .002, z, .36, 1.45, true) || waterAt(x, y + .2, z) ? 1e6 : y; };
    const put = (i, f) => { let k = heap.push([f, i]) - 1; while (k) { const u = k - 1 >> 1; if (heap[u][0] <= f) break; [heap[u], heap[k]] = [heap[k], heap[u]]; k = u; } }, get1 = () => { const t = heap[0], l = heap.pop(); if (heap.length) { let k = 0; for (;;) { let c = k * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[k] = heap[c]; k = c; } heap[k] = l; } return t[1]; };
    const bx = B0 % N, bz = floor(B0 / N); cost[A0] = 0; put(A0, 0); let left = N * N, met = false;
    while (heap.length && left--) { const i = get1(), x = i % N, z = floor(i / N), h = tall(i); if (i === B0) { met = true; break; } for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { if (!p && !q || x + p < 0 || z + q < 0 || x + p >= N || z + q >= N) continue; const j = i + p + q * N, y = tall(j), d = G * (p && q ? 1.414 : 1); if (abs(y - h) > d * 1.15) continue; const c = cost[i] + d * (1 + abs(y - h) / d); if (c < cost[j] - .001) { cost[j] = c; from[j] = i; put(j, c + hypot(x + p - bx, z + q - bz) * G); } } }
    if (!met) return null; const o = []; for (let i = from[B0]; i >= 0 && i !== A0; i = from[i]) o.push({ x: ox + (i % N) * G, y: tall(i), z: oz + floor(i / N) * G }); o.reverse(); return o.filter((q, i) => i % 2 || i === o.length - 1);
  }
  /* The last of the way is the player's: from where the film left her to her own place by the fire. Her people sit there already. null: the act was opened some other way */
  /* where the film left her, once: her walk goes on past the four doors from there (055zzzzzzzq) */
  W.left = () => { if (!W.woke) return null; W.woke = false; return W.from; };
  W.way = seat => {
    if (!W.woke) return null; W.woke = false; const f = W.from; let k = 0, b = 1e9; for (let i = floor(f.s / D4); i < LN.n; i++) { const d = hypot(LN.x[i] - seat.x, LN.z[i] - seat.z); if (d < b - .05) { b = d; k = i; } }
    const R16 = [{ x: f.x, y: f.y, z: f.z }], leave = max(f.s, k * D4 - 7); for (let s = f.s + 1; s < leave; s++) { where(s, on); R16.push({ x: on.x, y: on.y, z: on.z }); }
    /* the path goes on to the door; she leaves it a few steps before, round whatever stands there (an old dragon tree, the kerb of the cobbles), to the fire */
    const e = R16[R16.length - 1], r = round(e, seat); if (r) R16.push(...r); else { const x = seat.x | 0, y = seat.y | 0, z = seat.z | 0, ex = floor(e.x), ez = floor(e.z), ids = findPath(ex, groundY(ex, ez) + 1, ez, i => i === IDX(x, y, z), x, y, z, 20000); if (ids) for (const i of ids) R16.push({ x: i % SX + .5, y: floor(i / (SX * SZ)) + .02, z: floor(i / SX) % SZ + .5 }); } W.round = !!r; R16.push({ x: seat.x, y: seat.y, z: seat.z });
    return { from: { ...R16[0], yaw: f.yaw }, route: R16 };
  };
  /* ============================ what is heard ============================ */
  /* The surf at her rock, going away behind her, and every step she takes, where the foot comes down (the stride tells: API.down). No music and no words: until her own act there is only the shore. */
  const AIR = { p: null, v: 0 }, FOOT = { x: 0, y: 0, z: 0 }, HEAR = { level: .4, cooldown: 0 };
  const heard = () => typeof AC !== 'undefined' && !!AC && AC.state === 'running' && S.volume > 0;
  /* No music from the press on "The Story" until Asha hums: only the sea, the wind and her feet. The island's own score keeps out of it (it had played on under all of it, 29 Dec). Past the doors 055zzzzzzzq asks for the same */
  let quietT = 0; W.noMusic = dt => { if ((quietT -= dt) > 0) return; quietT = 1; try { window.HearthSoundtrack?.hush(2.6); } catch (_) {} };
  function sea(dt) {
    if (typeof MUSICPOOL16 === 'undefined' || !heard()) return; if (!AIR.p) AIR.p = MUSICPOOL16.take('audio/amb/surf-shingle.mp3', true); const p = AIR.p; if (p.a.paused) MUSICPOOL16.play(p);
    const want = document.hidden || S.soundscape === false ? 0 : .5 / (1 + (max(0, W.s) / 15) ** 1.5); AIR.v += (want - AIR.v) * (1 - exp(-dt * 1.1)); if (p.g) p.g.gain.value = AIR.v; else p.a.volume = cl(AIR.v * S.volume, 0, 1);
  }
  function hush() { for (let i = 0; i < TREE0.length; i++) TREE[i] = TREE0[i];   /* the tree by her rock stands as it did */ const p = AIR.p; if (!p) return; AIR.p = null; AIR.v = 0; try { if (p.g) p.g.gain.setTargetAtTime(0, AC.currentTime, .5); else p.a.volume = 0; } catch (_) {} setTimeout(() => MUSICPOOL16.give(p), 2400); }
  function hear(F, f) { if (!W.live || F.uid !== c117Dna('Lisuna').dna.uid) return; W.foot = true; if (!heard()) return; FOOT.x = f.px; FOOT.z = f.pz; FOOT.y = c117Gy(f.px, f.pz); HEAR.level = .34 + .14 * hash3(floor(f.px * 9), 0, floor(f.pz * 9), 5); try { effect112(materialSound112(FOOT.x, FOOT.y, FOOT.z, FOOT.y < W117() - .02), HEAR, FOOT); } catch (_) {} }
  if (HH.stride16) HH.stride16.down = hear;

  /* ============================ the stick on the glass ============================ */
  /* Where the film leaves her a phone shows the game's own stick, so the thumb knows at once that she is the player's now. It lies inside her act's page (nothing outside it can be seen or touched). Left thumb: she walks; the other one looks. A controller or keys: no stick. */
  const K = W.stick = { el: null, knob: null, id: null, x: 0, y: 0, A: [0, 0, 0, 0],
    axes(g, drag) { const A = K.A; for (let i = 0; i < 4; i++) A[i] = g && g[i] || 0; if (K.id != null) { A[0] = K.x; A[1] = K.y; } if (drag) { A[2] = cl(A[2] + cl(drag.dx / 100, -1, 1), -1, 1); A[3] = cl(A[3] + cl(drag.dy / 120, -1, 1), -1, 1); } return A; } };
  const glass = () => S.touch === 'on' || S.touch !== 'off' && !PAD.on && matchMedia('(pointer:coarse)').matches;
  function knob() { K.knob.style.transform = 'translate(' + (K.x * 2.35).toFixed(2) + 'rem,' + (K.y * 2.35).toFixed(2) + 'rem)'; }
  function pull(e) { const r = K.el.getBoundingClientRect(), R = r.width * .42; let x = (e.clientX - r.left - r.width / 2) / R, y = (e.clientY - r.top - r.height / 2) / R; const m = hypot(x, y); if (m > 1) { x /= m; y /= m; } K.x = x; K.y = y; knob(); }
  W.thumb = root => {
    if (!root || !glass()) { if (K.el) { K.el.remove(); K.el = K.knob = K.id = null; K.x = K.y = 0; } return; } if (K.el) return;
    const el = K.el = document.createElement('section'); el.id = 'stick16'; el.setAttribute('aria-label', 'Walk'); K.knob = el.appendChild(document.createElement('i')); root.appendChild(el);
    el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (K.id != null) return; K.id = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (_) {} pull(e); });
    el.addEventListener('pointermove', e => { if (e.pointerId !== K.id) return; e.stopPropagation(); pull(e); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, e => { e.stopPropagation(); if (e.pointerId !== K.id) return; K.id = null; K.x = K.y = 0; knob(); });
  };
  /* while she walks home nothing of the menu that has gone can be pressed */
  for (const n of ['click', 'keydown']) window.addEventListener(n, e => { if (!W.live || n === 'keydown' && !/^(Enter|Space|Escape|Arrow|Tab)/.test(e.code)) return; e.stopImmediatePropagation(); e.preventDefault(); }, true);

  /* the menu goes: its letters first, then the shade behind them */
  { const st = document.createElement('style'); st.id = 'walk16css'; st.textContent = `html body.walk16 #screen{opacity:0!important;pointer-events:none!important;transition:opacity 1.1s ease!important}
#stick16{position:absolute;z-index:5;left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:8.4rem;height:8.4rem;border-radius:50%;background:rgba(16,14,12,.22);border:1.5px solid rgba(255,238,214,.34);touch-action:none;user-select:none;-webkit-user-select:none;animation:stick16 1.2s ease both}#stick16 i{position:absolute;left:50%;top:50%;width:3.4rem;height:3.4rem;margin:-1.7rem 0 0 -1.7rem;border-radius:50%;background:rgba(255,238,214,.3);border:1.5px solid rgba(255,244,228,.5);pointer-events:none}@keyframes stick16{from{opacity:0}}
body.lefty #stick16{left:auto;right:max(18px,env(safe-area-inset-right))}`; document.head.appendChild(st); }
  { const was = window.__walk16; void was; HH.on('startGame:before', () => { if (W.live) { W.live = false; T.walk = null; hush(); document.body.classList.remove('walk16'); } }, { id: 'startGame@walkhome16', owner: 'claudeA', order: -20011 }); }
  return W;
})();
/* ===================== [WALK HOME 16] END ===================== */
