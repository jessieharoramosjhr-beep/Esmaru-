/* ===================== [TITLE SHORE 16] BEGIN · owner claudeA · HH.titleShore16 =====================
   The title: Lisuna herself on her rock at sunset, her back to us, the wind in her hair. It is the new Story's own island, already made: The Story only has to let her get up.

   Jessie, 28 and 29 Dec 2026: "I want her to be sitting on a rock on the shore with the wind blowing on her hair" · "it should be sunset because the supper is literally when it's about to be night" ·
   "I want it to be acted out by the actual models in the world. I didn't want you to use the AI reference" · "now that you made that video, use that as a reference for how it should move in the scene" ·
   "her foot looks really fucked up in that photo reference ... Ignore that, improve it" · "her walking should be the loading screen ... I should not see any black screens" · "make sure that the UI kind of
   matches the one that is in the photo as well". So: her own model, clothes and hair, the island's own shore (HH.herShore16), and the pictures in docs/reference/title only show the light and the framing.
   Plan: docs/plans/ROCK-AND-WALK-HOME.md (task 73).

   The world behind the menu
     The whole start of a new Story (001 startGame, casting, 052 begin) runs once, behind the first loading picture, with every write to the saves held back. Then it is put to sleep under the title:
     DEMO94.live, so everything that keeps quiet behind a title keeps quiet. The Story wakes it (wake()): no page is loaded again, no ground is made again. Anything else on the menu takes it down
     (demo94Teardown, as before) and nothing of it was ever saved. Far ground is built a little a picture while the menu is read.
     An island of another size (an old save's) or the setting off: the title without a world, and The Story starts the old way.
   The scene
     her rock   broken basalt; its top is worked out from one formula (top), so hand, skirt and heels lie on it to the centimetre
     her body   SUPPERMAT16's answer for people on the ground (hips, knees and feet from where they are); thirteen breaths a minute; her eyes go along the horizon and come back
     her hair   HAIR16's strands, led along the wind: each lock leaves her head on its own way, high ones nearly level, low ones down her back, and carries waves from root to tip in gusts that never
                repeat (the formula of docs/reference/title/how-it-moves.mp4; docs/research/HAIR-MOTION.md)
     the lens   behind her and a little above; still when the phone asks for less motion
   The menu: letters straight on the picture, one column in the dark right of her. A small dot stands by the choice.
   Frame rules: rock and branch are made once, behind the loading picture; nothing is allocated per picture; nothing runs once a game has begun. Test: tests/title-shore.cjs */
HH.titleShore16 = (() => {
  const DIR = 'images/title/', T = { on: true, live: false, err: null, frames: 0, t: 0, seed: 0, ms: {}, tod: .568, rounds: 0 };
  if (typeof CHARLAB_ON !== 'undefined' && CHARLAB_ON) { T.on = false; return T; }
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, RAD = Math.PI / 180, SHORE = HH.herShore16;

  /* ============================ the Story's island, asleep ============================ */
  const H = T.held = { starting: false, asleep: false, hold: false, over: new Map(), night: null, P: null, S: null, keep: null, slot: null, err: null, late: 0 };
  /* every write to the saves is held back until she gets up. While the start itself runs, what it wrote is what it reads */
  { const P0 = Storage.prototype, g = P0.getItem, s = P0.setItem, r = P0.removeItem, mine = (st, k) => H.starting && (st === window.localStorage || st === window.sessionStorage);
    P0.setItem = function (k, v) { if (mine(this, k)) { H.over.set(String(k), String(v)); return; } return s.apply(this, arguments); };
    P0.removeItem = function (k) { if (mine(this, k)) { H.over.set(String(k), null); return; } return r.apply(this, arguments); };
    P0.getItem = function (k) { if (mine(this, k) && H.over.has(String(k))) return H.over.get(String(k)); return g.apply(this, arguments); }; }
  const can = () => T.on && S.menuWorld94 !== false && SX === HH_NEW_WS && SY === HH_NEW_WY && SX === 320 && !!SHORE && SHORE.on && c117On();
  function begin() {
    if (DEMO94.on || DEMO94.realStart || running || H.starting) return; const t0 = performance.now(); T.ms.begin = Math.round(t0);
    H.keep = JSON.parse(JSON.stringify(S)); H.slot = curSlot; H.over.clear(); H.starting = true; DEMO94.starting = true;
    try { HR3.start = null; } catch (_) {}
    try { CITY112.want = 'firstLight'; campaignIntent70 = true; curSlot = 'shore16'; pendingName = 'The Story'; startGame('survival', false, true); }
    catch (e) { H.err = 'begin ' + (e && e.message); H.starting = false; }
    finally { DEMO94.starting = false; }
  }
  { const was = demo94Start; demo94Start = function () { if (!can()) return was.apply(this, arguments); return begin(); }; }
  if (DEMO94.wait) { clearTimeout(DEMO94.wait); DEMO94.wait = setTimeout(demo94Start, can() ? 60 : 900); }   /* (023 has already put the old one on its clock) */
  /* six worlds and no place for a seventh: the title is made all the same (it is written nowhere). Without this the start stopped half way and the game opened on "Every world slot is full" for good */
  { const was = firstEmpty; firstEmpty = function () { return was.apply(this, arguments) || (H.starting ? SLOTS + 2 : 0); }; }
  loadingScreen = HH.host('loadingScreen', loadingScreen, 'loadingScreen#shore16'); HH.on('loadingScreen:gate', () => !H.starting, { id: 'loadingScreen@titleshore16', owner: 'claudeA', stage: 'loadingScreen#shore16' });
  /* her act is asked for by the start itself: remembered here, played when she is home */
  { const was = HH.firstNight.take; HH.firstNight.take = function () { return H.starting ? { pending: true, story: { doors16: {} } } : was.apply(this, arguments); }; }
  { const was = lisunaOpening; const F = lisunaOpening = function (begin, island) { if (H.starting) { H.night = [].slice.call(arguments); return; } const W = HH.walkHome16; if (W && (W.live || !island && arguments[2] == null && !(window.__HH_TEST && window.__filmFirst16) && W.begin && W.begin())) return; return was.apply(this, arguments); };   /* The Story: she gets up and walks home (055zzzzzzzo) */
    Object.defineProperty(F, 'poll', { get: () => was.poll, set: v => { was.poll = v; } }); for (const k of Object.keys(was)) if (k !== 'poll') F[k] = was[k]; }
  /* the ground near the rock first; the rest is built while the menu is read */
  { const was = buildChunkNow; buildChunkNow = function (c) { if (H.starting && SHORE.at && Math.hypot((c.cx + .5) * CH - SHORE.at.x + 24, (c.cz + .5) * CH - SHORE.at.z) > 78) { dirtyChunks.add(chunks.indexOf(c)); H.late++; return; } return was.apply(this, arguments); }; }
  { const was = finishStart; finishStart = function () { const t = performance.now(), r = was.apply(this, arguments); if (H.starting) { T.ms.finish = Math.round(performance.now() - t); sleep(); } return r; }; }
  function sleep() {
    H.starting = false; H.P = { ...P }; H.tod = tod; H.S = JSON.parse(JSON.stringify(S)); for (const k in S) if (!(k in H.keep)) delete S[k]; Object.assign(S, H.keep); curSlot = H.slot; H.asleep = true;
    DEMO94.on = DEMO94.live = true; DEMO94.boot = false; DEMO94.snap = JSON.parse(JSON.stringify(H.keep)); DEMO94.slot = DEMO94.demoSlot = H.slot; DEMO94.hadSeed = true; DEMO94.oldSeed = window.__seed; applySettings();
    set(); titleScreen(); running = true; inMenu = true; paused = false; setHud(false); document.body.classList.add('menu94world'); for (const el of document.querySelectorAll('#toast>*')) el.remove(); T.ms.asleep = Math.round(performance.now());
  }
  { const was = tutWelcome; tutWelcome = function () { if (H.starting || H.asleep) { Object.assign(tut, { on: false, done: true }); return; } return was.apply(this, arguments); }; }   /* the welcome box of a new game comes 0.9 s after its start: not over the menu */
  HH.on('startGame:before', () => { if (!H.starting) { rest(); H.asleep = false; H.night = null; document.body.classList.remove('shore16'); } }, { id: 'startGame@titleshore16', owner: 'claudeA', order: -20010 });

  /* ============================ the scene ============================ */
  const FACE = T.FACE = c117Yaw(-1, .25), CF = Math.cos(FACE), SF = Math.sin(FACE), SEAT = 1.17;     /* she looks into the sun; how high she sits over the water */
  const AIRDIR = 1.25;                                                                     /* where the wind goes: along the shore to her left, and a little in from the sea */
  /* ---------- her rock ---------- */
  /* its top, in metres over the place she sits. x to her right, z behind her: worn where she sits, higher under her left hand, falling away under her legs and toward the sea */
  const lean = x => sm(.08, .28, -x) * sm(.95, .58, -x);   /* where her left arm comes down */
  const broad = (x, z) => .085 * sm(.16, .36, Math.hypot(x * 1.1 - .02, z - .05)) * sm(-.25, .05, z) * (1 - .6 * sm(.15, .5, x)) * (1 - .92 * lean(x)) - .24 * Math.max(0, x - .12) - .60 * Math.max(0, x - .74) - .55 * Math.max(0, x - .30) * Math.max(0, -z - .20) + .028 * lean(x)
    + .15 * sm(.55, 1.15, -x) + .07 * sm(.4, 1.3, z) * (x < .2 ? 1 : Math.max(0, 1 - (x - .2) * 1.4)) - .40 * Math.max(0, -z - .42);
  const step = q => { const f = q * 5, i = Math.floor(f); return (i + sm(.35, .65, f - i)) / 5; };
  /* broken rock: plates that ended at different heights, and pits where gas was; quiet where her hand, her seat and her legs lie */
  const rough = (x, z) => (step(vn82(x * 1.7 + z * .5 + 4, 2, z * 2.1 - x * .4)) - .5) * .05 + (vn82(x * 5.1 + 9, 7, z * 5.7) - .5) * .022 + (vn82(x * 13 + 1, 3, z * 13) - .5) * .014 + (vn82(x * 27 + 5, 4, z * 27) - .5) * .007 - Math.max(0, .30 - vn82(x * 8, 9, z * 8)) * .05;
  const calm = (x, z) => .12 + .88 * sm(.22, .55, Math.min(Math.hypot(x, z) - .02, Math.hypot(x + .39, z - .13) + .12, (x > 0 && x < .85 ? Math.max(0, Math.abs(z + .2) - .05) : 9) + .12));
  const top = (x, z) => broad(x, z) + rough(x, z) * calm(x, z);
  const BASALT = (k, n) => stoneCol82(scl82([.205, .205, .213], k), n, .5);
  ib82Def('rock82her16', s => {
    const E = .022, face = { v: (x, y, z, nx, ny, nz, k) => {
      const q = top(x, z) + SEAT, u = cl((y - q + .05) / .07, 0, 1); let g = 1;
      if (u > 0) { const ax = -(top(x + E, z) - top(x - E, z)) / (2 * E), az = -(top(x, z + E) - top(x, z - E)) / (2 * E), l = Math.hypot(ax, 1, az); nx = nx * (1 - u) + ax / l * u; ny = ny * (1 - u) + u / l; nz = nz * (1 - u) + az / l * u; g = 1.12 - .42 * u * cl(.5 + (broad(x, z) + SEAT - q) * 9, 0, 1); }
      if (y > q) y = q + (y - q) * .02;
      const wet = 1 - .5 * sm(.34, .10, y); g *= wet; s.v(x, y, z, nx, ny, nz, [k[0] * g, k[1] * g, k[2] * g]); } };   /* 0 is the water: dark where it has been wet */
    HH.common16.rock(face, { x: .05, y: .22, z: .60, rx: 1.85, ry: 1.80, rz: 1.40, yaw: .12, seed: 64, seg: 120, ring: 78, cuts: 17, edge: 28, col: BASALT(.25, 41) });
  }, { yaw: false });
  /* the one beside it, that the tree grows from, and what fell off it into the water */
  ib82Def('rock82lee16', s => {
    const wet = k => { const c = BASALT(k, 47); return (p, n) => { const a = c(p, n), g = 1 - .5 * sm(.34, .10, p[1]); return [a[0] * g, a[1] * g, a[2] * g]; }; };
    HH.common16.rock(s, { x: 0, y: .02, z: 0, rx: 1.25, ry: .98, rz: 1.15, yaw: .5, tilt: .08, seed: 75, seg: 52, ring: 34, cuts: 18, edge: 28, col: wet(.27) });
    HH.common16.rock(s, { x: -.62, y: -.16, z: -.95, rx: .62, ry: .52, rz: .50, yaw: 1.4, tilt: -.16, seed: 91, seg: 34, ring: 22, cuts: 16, edge: 26, col: wet(.24) });
    HH.common16.rock(s, { x: .35, y: -.22, z: -1.55, rx: .50, ry: .40, rz: .42, yaw: 2.3, tilt: .12, seed: 17, seg: 30, ring: 20, cuts: 16, edge: 26, col: wet(.22) });
  }, { yaw: false });
  /* The tree beside it: a peralillo (Maytenus canariensis), a low tree of the islands' warm slopes with thick shining leaves [G: that one stands here]. It leans over the rock from her right; the salt wind has
     bent it. Its boughs are set as the lens sees them, on(across, down, away): 0 to 1 over a phone lying on its side, and metres */
  const EYE0 = [.224, SEAT + .5, 1.887], on = (sx, sy, d) => { const r = (sx - .5) * 1.406 * d; return [EYE0[0] + .206 * d + .978 * r, EYE0[1] + (.367 - sy + .20) * .65 * d, EYE0[2] - .978 * d + .206 * r]; };
  const curve = (P, n) => { const Q = [], m = P.length - 1; for (let i = 0; i < m; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(m, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); Q.push({ p: [f(0), f(1), f(2)], r: f(3) }); } } const e = P[m]; Q.push({ p: e.slice(0, 3), r: e[3] }); return Q; };
  ib82Def('tree16her', s => { for (const P of BOUGH) tube82(s, curve(P, 3), { seg: 6, col: () => [.16, .13, .10] }); }, { sway: .02, H: 3.4, yaw: false });
  const FORK = [2.55, 2.15, .75], BOUGH = [
    [[2.95, -.35, 1.35, .17], [2.86, .55, 1.22, .135], [2.62, 1.45, 1.02, .115], [...FORK, .105]],
    [[...FORK, .098], [...on(1.10, .17, 2.05), .078], [...on(.985, .20, 2.15), .060], [...on(.905, .115, 2.25), .048], [...on(.80, .055, 2.32), .036], [...on(.70, .018, 2.38), .024], [...on(.60, -.05, 2.42), .012]],
    [[...on(.985, .20, 2.15), .040], [...on(.90, .165, 2.05), .030], [...on(.80, .135, 2.0), .022], [...on(.70, .125, 1.98), .015], [...on(.615, .10, 1.98), .010], [...on(.535, .055, 2.0), .005]],
    [[...on(.905, .115, 2.25), .026], [...on(.86, .02, 2.5), .02], [...on(.83, -.12, 2.7), .012]],
    [[...on(1.10, .17, 2.05), .05], [...on(1.03, -.02, 2.1), .04], [...on(.95, -.18, 2.3), .024], [...on(.84, -.30, 2.5), .012]],
    [[...FORK, .085], [2.3, 2.8, .4, .06], [1.75, 3.25, .1, .035], [1.2, 3.45, -.1, .012]],
    [[...FORK, .08], [2.9, 2.85, .5, .055], [3.2, 3.35, .2, .02]], [[...FORK, .07], [2.75, 2.75, 1.2, .045], [2.5, 3.25, 1.6, .016]]];
  { const M = IB82.M.tree16her, plain = M.build; if (typeof LW16 !== 'undefined' && LW16.ready) { M.leaf16 = { key: 'laurel', base: 'tree16her', lv: 0, rec: null }; M.build = s => { if (!leaf16Bake()) { M.leaf16 = null; return plain(s); } peralillo(s); leaf16Sort(M, s); }; } }
  function peralillo(s) {
    const R = rng16(4.4), mid = [2.0, 2.9, .3], leaves = (p, d, h, a, w, ph) => { const up = nrm82([d[0] + (R() - .5) * .5, d[1] + (R() - .5) * .5, d[2] + (R() - .5) * .5]); card16(s, 'laurel', at16(p, up, -.03), up, side16(up, R() * 6.28), h * (.82 + .4 * R()), { n: nrm82([up[0] * .7, .75, up[2] * .7]), nk: .6, s0: a * .55, s1: a, w0: w, w1: Math.min(1, w + .35), ph, dr: R() * R() * .8, fold: .2, droop: .12, seg: 1 }); };
    BOUGH.forEach((P, b) => { const ph = R(), Q = curve(P, 5); limb16(s, Q, { seg: b ? 7 : 10, rep: b ? 1 : 2, tile: .34, sh: b ? .72 : .6, w0: b ? .02 : 0, w1: b ? .3 : .02, ph, rf: (a, t) => 1 + .10 * Math.sin(a * 3 + t * 9 + b) + .06 * Math.sin(a * 5 - t * 21) });
      if (!b) return; const from = b < 3 ? Math.floor(Q.length * (b === 1 ? .42 : .3)) : 4, n = Q.length;
      for (let i = from; i < n; i++) { const t = i / (n - 1), q = Q[i], d = nrm82(sub119(Q[Math.min(n - 1, i + 1)].p, Q[Math.max(0, i - 1)].p)), k = i === n - 1 ? 3 : 1 + (R() < .15);
        for (let j = 0; j < k; j++) { const a = R() * 6.2832, o = side16(d, a), L = (.10 + .20 * R()) * (1.15 - .5 * t), g = nrm82([d[0] * .75 + o[0], d[1] * .75 + o[1] + .15, d[2] * .75 + o[2]]), e = at16(q.p, g, L); if (i < n - 1) limb16(s, [{ p: q.p, r: Math.min(.009, q.r * .5) }, { p: at16(at16(q.p, g, L * .5), [0, 1, 0], .012), r: .006 }, { p: e, r: .003 }], { seg: 3, rep: 1, tile: .3, sh: .7, w0: .3 * t, w1: .5, ph }); const c = i === n - 1 || R() < .75 ? 1 : 2; for (let m = 0; m < c; m++) leaves(m ? at16(q.p, g, L * .55) : e, g, .34, .62 + .38 * R(), .35 + .3 * t, ph); } } });
    const open = crown16(mid, 1.9, 1.0, .4); for (const [x, y, z, r, n] of [[1.2, 3.5, -.1, .55, 26], [1.8, 3.4, .1, .6, 30], [2.4, 3.6, .3, .65, 34], [3.2, 3.4, .2, .6, 30], [2.5, 3.35, 1.6, .55, 26], [2.9, 3.05, .9, .5, 20], [1.75, 3.15, -.35, .4, 16]]) puff16(s, R, [x, y, z], r, n, .42, ['laurel'], { open, mid, w: .5, ph: R(), fold: .15 });
  }
  /* [what, right of her, over the water, behind her, turned, size] */
  const SET = [['rock82her16', 0, 0, 0, 0, 1], ['tree16her', 0, 0, 0, 0, 1]];
  function set() { const a = SHORE.at; T.at = a && { x: a.x, z: a.z, w: W117(), y: W117() + SEAT, cen: [a.x + 1, W117() + SEAT, a.z] }; }
  /* from her own right, up and behind to the world */
  const wx = (x, z) => T.at.x + CF * x + SF * z, wz = (x, z) => T.at.z - SF * x + CF * z;

  /* ---------- how she sits ---------- */
  /* The way people sit who sit there every evening. Her weight is on her left hip; the pelvis lies over on that side and is turned with the legs, which go off to her right together, the upper thigh over the
     lower. No hip is asked for more than it gives: the thighs point where the pelvis does, and the turn back to the sea is made by the waist (38 degrees, about what a sitting back has), so chest and head look out over the water. The left arm
     is a straight prop her shoulder hangs in; the other hand lies slack on her knee; ankles loose.
     Jessie, 29 Dec 2026: "the 3D model is not on the side of her hip" · "her legs are twisted in a weird position that just wouldn't work" · "the rock needs to be changed so that her arm isn't bent like
     that" · "The pose should look effortless, not like she just did it for the first time" · "She's on her left hip and it has like most of her weight on it. And her arm to the left is like straight and holding a lot of
     her weight as well. Her arm to the right is on her body and like her hand is on her leg. And her like chest and head is facing towards the sea." The photo is for the feeling: "it's probably not gonna be
     anatomically correct". */
  const SM = SUPPERMAT16, SIT = T.SIT = { hip: .058, tip: .10, yaw: -.72, roll: .42, lx: .53, ly: -.110, lz: .06, lkx: .2, lky: .12, lkz: 1, rx: .70, ry: -.085, rz: .02, rkx: .3, rky: .32, rkz: 1 };
  const SKIRT = T.SKIRT = [1, .58, -.014, .013];   /* it has ridden up on the thigh that lies on top, and lies flat under her arm */
  const SPINE = T.SPINE = { x: .02, y: .66, z: -.30, hx: .04, hy: .06, hz: -.05 };
  const ways = () => { SM.ways.rock16 = { time: 3, t: Object.keys(SM.ci).map(c => Float32Array.of(0, SIT[c] || 0, 0, 1, SIT[c] || 0, 0)) }; }; ways(); T.ways = ways;
  const HAND = T.HAND = { l: SM.place({ at: [.43, top(-.35, .08) + .040, .10], el: [.5, .1, .9], pn: [0, -1, 0], b: -1.15, shape: 'flat' }), r: SM.place({ at: [.332, .203, -.150], el: [.2, -.9, .4], pn: [0, -1, 0], b: -.26, shape: 'spread' }) };
  C117_POSE.sitRock16 = (A, D, k, t) => {
    SM.pose(A, D, 0, 'rock16'); const b = Math.sin(t * 1.38), far = Math.sin(t * .11 + 1) * .6 + Math.sin(t * .047) * .4;   /* thirteen breaths a minute; her eyes go along the horizon and come back */
    const p = SPINE; A.T1[0] = p.x - .012 * b; A.T1[1] = p.y + .02 * far; A.T1[2] = p.z + .004 * b; A.H1[0] = p.hx + .008 * b + .03 * Math.sin(t * .19); A.H1[1] = p.hy + .10 * far; A.H1[2] = p.hz + .03 * Math.sin(t * .13 + 2);
  };

  /* ---------- the shot ---------- */
  const STAGE = T.STAGE = { tod: .568, wind: 6, rain: 0, fog: 0, centre: null, lens16: 1, grade: 'none' }, OPT = {}, EYE = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
  let who = null;
  const SHOT = { dur: 1, act117: () => {
    if (T.walk) { T.frames++; return T.walk.stage(STAGE); }   /* she has got up: HH.walkHome16 */
    const q = SM.hands(who); SM.into(q.l, 1, HAND.l); SM.into(q.r, 1, HAND.r); c117Cast('Lisuna', T.at.x, T.at.y, T.at.z, FACE, 'sitRock16', OPT);
    for (const L of T.LIGHT) c117Light(wx(L[0], L[2]), T.at.y + L[1], wz(L[0], L[2]), L[3], L[4], L[5]);
    STAGE.tod = T.tod; STAGE.centre = T.at.cen; T.frames++; return STAGE; } };
  T.LIGHT = [];   /* [right of her, over her seat, behind her, how far it reaches, colour, how strong] */
  /* ---------- the evening ---------- */
  /* The sky of this one evening, measured off the reference: gold low over the sea, going to a grey lilac; the sun two fingers over the water; soft light from the sky behind the lens on her back, so that
     she is seen and not only her outline. mood: 1 on the menu, and it runs out while she walks home, into the island's own evening */
  const LOOK = T.LOOK = { mood: 1, top: [.34, .44, .74], hor: [.96, .70, .55], sc: [1, .80, .62], lvl: .95, glow: [1.04, .54, .20], C: [1.7, 1.0, .52], F: [.92, .96, 1.05], G: [.52, .46, .40], side: [3.3, 1.75, .78, .32], sun: .046, glare: .45, shaft: .45, haze: .10, cloud: .85 };
  const toward = (o, w, k) => { for (let i = 0; i < 3; i++) o[i] += (w[i] - o[i]) * k; }, told = () => T.live && LOOK.mood > 0;
  { const was = skyState; skyState = function () { const s = was.apply(this, arguments); if (told() && C117.depth) { const k = LOOK.mood; toward(s.top, LOOK.top, k); toward(s.hor, LOOK.hor, k); toward(s.sc, LOOK.sc, k); s.lvl += (LOOK.lvl - s.lvl) * k; } return s; }; }
  { const was = l116State; l116State = function () { const s = was.apply(this, arguments), k = told() ? LOOK.mood : 0; L116.cloud = LOOK.cloud * k; const V = L116.side || (L116.side = new Float32Array(4)); for (let i = 0; i < 3; i++) V[i] = LOOK.side[i] * k; V[3] = LOOK.side[3] * k; if (k) { toward(s.glowC, LOOK.glow, k); toward(s.C, LOOK.C, k); toward(s.F, LOOK.F, k); toward(s.G, LOOK.G, k); const y = s.sunT[1] + (LOOK.sun - s.sunT[1]) * k, l = Math.hypot(s.sunT[0], y, s.sunT[2]); s.sunT[0] /= l; s.sunT[1] = y / l; s.sunT[2] /= l; } return s; }; }
  { const was = vx84Light; vx84Light = function () { const r = was.apply(this, arguments); if (told()) { const k = LOOK.mood; if (r.best) { r.best.glare *= 1 + (LOOK.glare - 1) * k; r.best.I *= 1 + (LOOK.shaft - 1) * k; } r.fog.amt *= 1 + (LOOK.haze - 1) * k; } return r; }; }
  { const was = c117Shot; c117Shot = function () { return T.live ? SHOT : was.apply(this, arguments); }; }
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (T.at && !IN.on && (T.live || Math.hypot(camEx - T.at.x, camEz - T.at.z) < 90)) try { for (const q of SET) ibAdd(q[0], wx(q[1], q[3]), T.at.w + q[2], wz(q[1], q[3]), FACE + q[4], q[5], q[5], q[5], 1, 1, 1, 1, 0, 1, 0); } catch (e) { T.err = 'rock ' + (e && e.message); } return r; }; }
  /* the air comes off the sea and along the shore, for sea, tree, skirt and hair alike */
  let dir0 = null;
  { const was = air117Tick; air117Tick = function () { const r = was.apply(this, arguments); if (T.live) { if (dir0 === null) dir0 = AIR117.dir; AIR117.dir = AIRDIR; } return r; }; }
  /* how hard it blows, 0 to 1.25: waves that never meet again */
  const gust = T.gust = t => cl(.55 + .33 * Math.sin(.53 * t) + .22 * Math.sin(1.27 * t + 1.1) + .1 * Math.sin(2.9 * t), 0, 1.25);

  /* ---------- her hair ---------- */
  /* Seven guides, from her right temple (0) round the back (1 to 5) to her left temple (6). The wind goes to her left. [how low its way lies, in degrees under level; how soon it leaves her back, 0 to 1 along it; how much of it flies] */
  const WAY = T.WAY = [[62, .75, .35], [56, .62, .8], [44, .5, .95], [33, .38, 1], [22, .28, 1], [10, .16, 1], [16, .2, .8]], LONG = T.LONG = { k: 1.28 }, FAN = T.FAN = Float32Array.of(.006, .012, .008, .010), SUNK = new Float32Array(7), SUN0 = [-1, .05, 0];
  { const was = HAIR16.step; HAIR16.step = function (M, st, B, now, ax, ay, az, y) {
    const r = was.apply(this, arguments); if (!T.live || !M || !M.ok || !st || M.G !== 7 || M.N !== 6 || Math.abs(B[44] - (T.walk ? T.walk.spot.x : T.at.x)) + Math.abs(B[46] - (T.walk ? T.walk.spot.z : T.at.z)) > 2.5) return r; if (T.walk && T.walk.calm) { if (st.wind) { st.fan = st.sun = null; st.wind = false; } return r; }
    const G = 7, N = 6, t = T.hold != null ? T.hold : now, g0 = gust(t), dx = Math.cos(AIRDIR), dz = Math.sin(AIRDIR), rr = st.rr, x = st.x, d = st.disp, sc = st.sc || 1;
    for (let g = 0; g < G; g++) {
      const w = WAY[g], o0 = g * N * 3, low = w[0] * RAD + .22 * (.6 - g0) + .10 * Math.sin(.41 * t + g * .9), cy = -Math.sin(low), ch = Math.cos(low), f1 = 1.3 * Math.sin(g * .7) + g * .42, f2 = 1.1 * Math.sin(g * .9 + 1) - g * .5, f3 = g * 1.3;
      let px = rr[o0], py = rr[o0 + 1], pz = rr[o0 + 2]; x[o0] = px; x[o0 + 1] = py; x[o0 + 2] = pz; d[o0] = d[o0 + 1] = d[o0 + 2] = 0;
      for (let k = 1; k < N; k++) {
        const o = o0 + k * 3, s = k / (N - 1), sx = rr[o] - rr[o - 3], sy = rr[o + 1] - rr[o - 2], sz = rr[o + 2] - rr[o - 1], sl = Math.hypot(sx, sy, sz) || 1e-6, b = sm(w[1] - .3, w[1] + .32, s) * w[2] * (.82 + .3 * g0);
        let vx = sx / sl * (1 - b) + dx * ch * b, vy = sy / sl * (1 - b) + cy * b, vz = sz / sl * (1 - b) + dz * ch * b; const vl = Math.hypot(vx, vy, vz) || 1, L = M.len[g * N + k] * sc * (1 + (LONG.k - 1) * b); vx /= vl; vy /= vl; vz /= vl;
        px += vx * L; py += vy * L; pz += vz * L;
        /* the waves: across the lock, most of it up and down, a part toward us and away */
        const a = Math.pow(s, 1.35) * .052 * .62 * sc * w[2], q = a * (.62 * Math.sin(6.2 * s - 2.7 * t + f1) + .30 * Math.sin(10.5 * s - 4.6 * t + f2) + .13 * Math.sin(17 * s - 8.1 * t + f3)) * (.45 + .75 * g0), u = a * .3 * Math.sin(4.6 * s - 2.1 * t + f2), v = a * .7 * Math.sin(5.1 * s - 2.2 * t + f1 * 1.7);
        let X = px + dx * u - dz * v, Y = py + q, Z = pz + dz * u + dx * v;
        for (let round = 0; round < 3; round++) for (let c = 0; c < M.NC; c++) {   /* over her neck, back and shoulders, never through them */
          const R = M.rad[c] * sc; if (R <= 0) continue; const e = c * 6, C = st.cw, ex = C[e + 3] - C[e], ey = C[e + 4] - C[e + 1], ez = C[e + 5] - C[e + 2], bb = ex * ex + ey * ey + ez * ez, tt = bb > 1e-9 ? cl(((X - C[e]) * ex + (Y - C[e + 1]) * ey + (Z - C[e + 2]) * ez) / bb, 0, 1) : 0, hx = X - C[e] - ex * tt, hy = Y - C[e + 1] - ey * tt, hz = Z - C[e + 2] - ez * tt, hh = hx * hx + hy * hy + hz * hz;
          if (hh < R * R) { const l = Math.sqrt(hh) || 1e-6, p = (R - l) / l; X += hx * p; Y += hy * p; Z += hz * p; } }
        x[o] = X; x[o + 1] = Y; x[o + 2] = Z; d[o] = X - rr[o]; d[o + 1] = Y - rr[o + 1]; d[o + 2] = Z - rr[o + 2]; st.v[o] = st.v[o + 1] = st.v[o + 2] = 0;
      }
    }
    st.fan = FAN; st.wind = true; T.hair = st;
    /* the sun behind her: head and back stand before it (055zzz6za, uSun and uTrunk) */
    const D = L116.side && L116.st?.D || SUN0, dn = Math.max(.2, B[45] - B[13]); SUNK[0] = D[0]; SUNK[1] = D[1]; SUNK[2] = D[2]; SUNK[3] = LOOK.mood; SUNK[4] = (B[12] - B[44]) / dn; SUNK[5] = (B[14] - B[46]) / dn; SUNK[6] = sc; st.sun = SUNK; return r; }; }

  /* ---------- the lens ---------- */
  /* Measured off the reference: she fills the left third, the horizon a little over a third from the top, the sun just past her shoulder. Up and down the picture always takes in the same, so she is as large
     on a long phone as on a tablet; only the lens turns, to keep her on her third. az: degrees to the right of due west */
  const VIEW = T.view = { back: 1.7, up: .50, az: -20.8, v: .285, her: .29, horizon: .36 }, less = matchMedia('(prefers-reduced-motion:reduce)');
  function lens(now) {
    const asp = Math.max(.6, cv.width / Math.max(1, cv.height)), m = less.matches ? 0 : 1, tv = VIEW.v, th = tv * asp, b = (VIEW.az + m * .45 * Math.sin(now * .21)) * RAD, back = VIEW.back + m * .02 * Math.sin(now * .13);
    EYE.x = T.at.x + Math.cos(b) * back; EYE.z = T.at.z + Math.sin(b) * back; EYE.y = T.at.y + VIEW.up + m * .010 * Math.sin(now * .34 + 1);   /* ahead is (-cos, -sin) */
    const l = b + Math.atan((.5 - VIEW.her) * 2 * th), p = Math.atan((.5 - VIEW.horizon) * 2 * tv); EYE.yaw = Math.atan2(Math.cos(l), Math.sin(l)); EYE.pitch = -p; STAGE.lens16 = Math.atan(tv) * 2 / camFovY(asp);
  }
  { const was = cinematicFrame69; cinematicFrame69 = function () { if (!T.live) return was.apply(this, arguments); if (T.walk && T.walk.eye) return T.walk.eye; lens(T.hold != null ? T.hold : performance.now() / 1000); return EYE; }; }
  { const was = menuSceneDrive104; menuSceneDrive104 = function () {
    if (!H.asleep || !T.at || !DEMO94.live) { return was.apply(this, arguments); }
    if (!T.live) { who = c117Dna('Lisuna').dna; T.live = true; T.frames = 0; }
    if (HH.clothes16) HH.clothes16.ease = T.walk ? T.walk.skirt : SKIRT; { const e = STRAND16.on() && STRAND16.set('lisuna'); if (e && e.state === 1 && !e.windAsked16) HH.windHair16.of(e); }
    { const q = T.walk && T.walk.spot || T.at; P.x = q.x; P.z = q.z; P.y = q.y; } P.vx = P.vy = P.vz = 0; P.flying = true; timeFrozen = true; S.camera63 = 'first'; S.viewmodel = false; if (WX.kind !== 'clear') menuSceneApplyWx104('clear'); else WX.next = 1e9;
  }; }
  { const was = HH.menuScene94.cycle; HH.menuScene94.cycle = function () { if (H.asleep || H.starting) return; return was.apply(this, arguments); }; }
  function rest() { if (!T.live) return; T.live = false; T.walk = null; who = null; if (HH.clothes16) HH.clothes16.ease = null; L116.cloud = 0; if (T.hair) { T.hair.fan = T.hair.sun = null; T.hair.wind = false; } if (L116.side) L116.side.fill(0); if (dir0 !== null) { AIR117.dir = dir0; dir0 = null; } }
  T.rest = rest;
  /* the loading picture holds until she is there */
  /* her hair in the wind is asked for first of all: she must never be seen with the other */
  const comb = () => { const e = STRAND16.on() && STRAND16.set('lisuna'); if (e && e.state === 1) HH.windHair16.of(e); return !e || e.state !== 0 && HH.windHair16.settled(e); };
  const ready = () => LISUNA_BODY.ready && c117Dna('Lisuna').dna?.castId === 'orig.lisuna' && comb();
  { const was = window.__bootHold16; window.__bootHold16 = function () { try { HH.windHair16.hurry = false; if (performance.now() < 30000 && can() && !DEMO94.realStart && inMenu && (comb(), H.starting || !H.asleep && !H.err || H.asleep && !(T.live && T.frames > 3 && ready()))) return HH.windHair16.hurry = true; } catch (_) {} return was ? was() : false; }; }

  /* ============================ the menu ============================ */
  { const was = titleScreen; titleScreen = function () { const r = was.apply(this, arguments); try { document.body.classList.add('shore16'); dress(); setTimeout(dress, 0); } catch (e) { T.err = String(e && e.message || e); } return r; }; }
  function dress() {
    const m = document.getElementById('m94'); if (!m) return; const b = m.querySelector('[data-a=new-creative] span'); if (b && b.textContent !== 'Sandbox') b.textContent = 'Sandbox'; const s = m.querySelector('[data-a=settings] small'); if (s) s.remove();
    const st = m.querySelector('#newCampaign70'); if (st) st.classList.toggle('first16', !m.querySelector('.cont1187,[data-a=continue]'));
  }
  { const st = document.createElement('style'); st.id = 'shore16css'; st.textContent = `
@font-face{font-family:"Esmaru Name";font-style:italic;src:url(${DIR}name.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Esmaru Menu";font-style:normal;src:url(${DIR}menu.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Esmaru Menu";font-style:italic;src:url(${DIR}menu-italic.woff2) format("woff2");font-display:swap}
html body.shore16 #screen{background:none}
html body.shore16 #screen:not(:has(#m94)),html body.shore16:not(.menu94) #screen{background:linear-gradient(180deg,rgba(14,12,12,.55),rgba(14,12,12,.72))}
html body.shore16.menu94 #screen{background:linear-gradient(270deg,rgba(6,8,9,.42),rgba(6,8,9,.2) 26%,rgba(6,8,9,0) 44%)}
html body.shore16 #m94{--v:min(1vh,.62vw);--x:min(70vw,calc(100vw - 44 * var(--v) - env(safe-area-inset-right)));font-family:"Esmaru Menu",Optima,Candara,"Segoe UI",sans-serif;color:#f4e8cf}
html body.shore16 #m94 .ttl{left:calc(var(--x) - 3.6 * var(--v));right:auto;top:calc(12 * var(--v) + env(safe-area-inset-top));width:auto;max-width:none;padding:0;margin:0;text-align:left;background:none;text-shadow:none;animation:s16in 1.6s .2s ease both}
html body.shore16 #m94 .ttl .esmaruName{font:italic 400 calc(11.7 * var(--v))/1 "Esmaru Name","Iowan Old Style",Palatino,Georgia,serif;letter-spacing:.022em;margin:0;padding:.04em .1em .1em 0;-webkit-text-stroke:0;color:#eccf96;background:linear-gradient(178deg,#f7e6bd 18%,#eac98b 52%,#c99a58 86%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 .03em .05em rgba(0,0,0,.5))}
html body.shore16 #m94 .ttl .esmaruSubtitle{font:italic 400 max(11.5px,calc(3.4 * var(--v)))/1.1 "Esmaru Name","Iowan Old Style",Palatino,Georgia,serif;letter-spacing:.02em;margin:calc(.5 * var(--v)) 0 0 calc(4 * var(--v));color:#f2e3c3;text-shadow:0 1px 4px rgba(0,0,0,.7);white-space:nowrap}
html body.shore16 #m94 .ttl .ver{position:fixed;right:calc(4.2 * var(--v) + env(safe-area-inset-right));bottom:calc(5 * var(--v) + env(safe-area-inset-bottom));margin:0;font:400 max(10.5px,calc(2.1 * var(--v)))/1 "Esmaru Menu",Optima,sans-serif;letter-spacing:.03em;color:#e9dcc0;opacity:.82;text-shadow:0 1px 3px rgba(0,0,0,.8)}
html body.shore16 #m94 .col{left:var(--x);right:auto;top:calc(35 * var(--v) + env(safe-area-inset-top));bottom:auto;transform:none;width:max-content;max-width:calc(100vw - var(--x) - env(safe-area-inset-right));max-height:none;overflow:visible;gap:0;padding:0;background:none;border:0;border-radius:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
html body.shore16 #m94 .col .btn,html body.shore16 #m94 .links .btn{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;cursor:pointer;white-space:nowrap;color:#f4e8cf;text-shadow:0 1px 5px rgba(0,0,0,.75),0 0 2px rgba(0,0,0,.5);-webkit-tap-highlight-color:transparent;transition:color .25s,opacity .25s;animation:s16in 1.4s .45s ease both}
html body.shore16 #m94 .col .btn[style*="none"],html body.shore16 #m94 .links .btn[style*="none"]{display:none!important}
html body.shore16 #m94 .col .btn svg,html body.shore16 #m94 .desc,html body.shore16 #m94 .sand1187>small{display:none}
html body.shore16 #m94 .col>.btn{font:500 max(18px,calc(4.5 * var(--v)))/1.12 "Esmaru Menu",Optima,sans-serif;letter-spacing:.022em;min-height:calc(9.6 * var(--v));padding:calc(1.3 * var(--v)) calc(3 * var(--v)) calc(1.3 * var(--v)) 0}
html body.shore16 #m94 .col>.btn small{display:block;font:italic 400 max(11px,calc(2.6 * var(--v)))/1.15 "Esmaru Menu",Optima,sans-serif;letter-spacing:.03em;margin:calc(.5 * var(--v)) 0 0 .15em;color:#e8dabb}
html body.shore16 #m94 .col>.cont1187,html body.shore16 #m94 .col>[data-a=continue]{order:-2}
html body.shore16 #m94 .col>#newCampaign70{order:-1}html body.shore16 #m94 .col>[data-a=settings]{order:1}html body.shore16 #m94 .col>.sand1187{order:2}html body.shore16 #m94 .col>.links{order:3}html body.shore16 #m94 .col>#bug1126c{order:-3;max-width:calc(44 * var(--v))}
html body.shore16 #m94 .col .sand1187{display:block;margin:calc(1.4 * var(--v)) 0 0}html body.shore16 #m94 .links{display:block;margin:0;padding:0}
html body.shore16 #m94 .col .btn.sm1187,html body.shore16 #m94 .links .btn{font:400 max(13px,calc(3.05 * var(--v)))/1 "Esmaru Menu",Optima,sans-serif;letter-spacing:.03em;min-height:max(29px,calc(5.6 * var(--v)));padding:calc(1.2 * var(--v)) calc(3 * var(--v)) calc(1.2 * var(--v)) calc(.7 * var(--v));border:0;color:#eadfc6;font-size:max(13px,calc(3.05 * var(--v)))}
html body.shore16 #m94 .btn::before{content:"";position:absolute;left:calc(-3.3 * var(--v));top:50%;width:calc(1.35 * var(--v));height:calc(1.35 * var(--v));margin-top:calc(-.68 * var(--v));border-radius:50%;background:#f8eed6;box-shadow:0 0 6px rgba(0,0,0,.6);opacity:0;transform:scale(.3);transition:opacity .25s,transform .35s cubic-bezier(.2,1.4,.4,1)}
html body.shore16 #m94 .col>.btn:has(small)::before{top:calc(1.3 * var(--v) + .56 * max(18px,calc(4.5 * var(--v))));top:max(calc(1.3 * var(--v) + 10px),calc(3.85 * var(--v)))}
html body.shore16 #m94 .btn.padfocus,html body.shore16 #m94 .btn:focus-visible{outline:0!important;box-shadow:none!important;transform:none;color:#fffaf0}
html body.shore16 #m94 .btn.padfocus::before,html body.shore16 #m94 .btn:focus-visible::before,html body.shore16 #m94 .col:not(:has(.padfocus)):not(:has(:focus-visible)):not(:has(.btn:hover)) .cont1187::before,html body.shore16 #m94 .col:not(:has(.padfocus)):not(:has(:focus-visible)):not(:has(.btn:hover)) .first16::before{opacity:1;transform:none}
@media(hover:hover){html body.shore16 #m94 .btn:hover::before{opacity:1;transform:none}html body.shore16 #m94 .btn:hover{color:#fffaf0}}
html body.shore16 #m94 .btn.padfocus,html body.shore16 #m94 .btn:focus-visible{color:#fffaf0;transform:none;border-color:transparent;box-shadow:none;outline:0}
html body.shore16 #m94 .btn:active{opacity:.7;transform:none}
html body.shore16 #padCheck{display:none!important}
@keyframes s16in{from{opacity:0}to{opacity:1}}
@media(orientation:portrait){html body.shore16 #m94{--v:min(1.15vw,.62vh);--x:13vw}html body.shore16.menu94 #screen{background:none}html body.shore16 #m94 .ttl{top:calc(6vh + env(safe-area-inset-top))}html body.shore16 #m94 .ttl .esmaruName{font-size:15vw}html body.shore16 #m94 .ttl .esmaruSubtitle{font-size:4.4vw}html body.shore16 #m94 .col{top:auto;bottom:calc(6.5vh + env(safe-area-inset-bottom))}html body.shore16 #m94 .ttl .ver{bottom:calc(2.4vh + env(safe-area-inset-bottom))}}`; document.head.appendChild(st); }
  try { if (inMenu && !running && scr && !scr.classList.contains('hidden') && scr.querySelector('.panel')) titleScreen(); } catch (e) { T.err = String(e && e.message || e); }
  return Object.assign(T, { top, SET, FACE, begin, set, sm, ease: (a, b, x) => sm(a, b, x) });
})();
/* ===================== [TITLE SHORE 16] END ===================== */
