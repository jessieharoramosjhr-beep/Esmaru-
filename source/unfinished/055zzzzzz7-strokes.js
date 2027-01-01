/* ===================== [STROKES 16] BEGIN · owner claudeA · HH.strokes16 =====================
   How a body swims (27 Dec 2026). Jessie: "a big one, improve the swimming. I feel like the swimming is like the where it's lacking
   the most, to be honest", "Make the movements extremly natural", "Research physics, gravity, anatomy".

   What was wrong: treading water the body hung under the surface with its arms straight out, at the surface it lay flat with the
   head bowed under and the arms going round like sticks, the legs hardly bent, and a stroke took 0.6 s however slow the swimmer.
   What this does: it poses the swimming body itself, from the water: where each hand is in the water, which way the elbow points,
   which way the palm presses; the hips turned out and the knees drawn up for the frog kick; the shoulders' roll; the head's turn
   for air. The body hangs from the surface by its shoulders, so the mouth is where a swimmer's mouth is. The speed surges with
   the stroke. The physics of the water (depth, breath, currents, hauling out) stays 038's.

   Two people, two ways of swimming (the story, docs/briefs, and history):
     - Mateo is a Castilian of the 1490s. He swims the breaststroke with his head up, and goes arm over arm, head up, only in a hurry.
     - Lisuna's people swim arm over arm with the face in the water and the body long, and tread water with circling legs.
   Research: docs/research/movement/swimming-unfinished.md
     [S] Digby 1587 and Wynmann 1538 teach breaststroke, dog paddle and swimming on the back; strokes like the crawl are avoided.
     [S] Of the old Canarians: "nadaban como peces", men and women. Overarm swimming is described for West Africa in 1602 ("throwing one
         arm after another forward"). [G] That the Keilan swim so is this game's choice.
     [S] Front crawl: open water 30 to 41 cycles a minute at 0.9 to 1.1 m/s; the shoulders roll about 50 degrees each way, the hips less;
         the elbow about a right angle in the pull, the hand 50 to 70 cm deep; the breath is taken while that side's arm recovers;
         untrained swimmers lie 12 to 26 degrees steep; the kick is one wave from hip to knee to ankle.
     [S] Breaststroke: glide about 30 % of the cycle, arms 21, arms and legs forward 21, legs 28. Untrained: 30 to 38 strokes a minute, and
         about 34 to 45 degrees at the steepest. The speed has two peaks (arms in, legs together) and is least while the knees are drawn up.
         Clothes cost half as much effort again at 0.5 m/s, and the breaststroke suffers least from them.
     [S] Treading: thighs bent about 80 degrees and spread, the shins circling in turn; the hands scull with the palms down.
     [S] Under water: arms from overhead right down to the thighs, then a frog kick.
   Cost: one swimmer at a time, about .05 ms; nothing made per frame. HH.strokes16.on = false gives 038's poses again.
   A body that is not the player's swims if its drawing options carry o.swimmer16 = { mode, ph, s, native, tilt }. Two modes are nobody's but theirs: 'glide' and 'hang', for the Pale Ones of the
   stream under the village (055zzzzzzzzz). */
HH.strokes16 = (() => {
  const { sin, cos, abs, min, max, hypot, atan2, asin, acos, PI, floor, exp, sqrt } = Math, TAU = PI * 2;
  const API = { on: true, err: null, stats: { posed: 0, ms: 0 } }, fail = e => { API.err = String(e && e.stack || e).slice(0, 400); };
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, lp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mj = u => { u = cl(u, 0, 1); return u * u * u * (10 - 15 * u + 6 * u * u); };
  const live = () => API.on;

  /* ---------- 1. the strokes ----------
     An arm, every row: when in the stroke; the wrist (out, up, ahead) from between the shoulders, in arm lengths, in the water's own
     directions; where the elbow points; which way the palm faces; which way the fingers point. */
  function table(rows) {   /* a round of keys, smooth through each one */
    const n = rows.length, m = rows[0].length - 1, t = new Float32Array(n), v = new Float32Array(n * m), d = new Float32Array(n * m);
    rows.forEach((r, i) => { t[i] = r[0]; for (let j = 0; j < m; j++) v[i * m + j] = r[j + 1]; });
    for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n, h0 = (t[i] - t[a] + 1) % 1 || 1, h1 = (t[b] - t[i] + 1) % 1 || 1; for (let j = 0; j < m; j++) { const s0 = (v[i * m + j] - v[a * m + j]) / h0, s1 = (v[b * m + j] - v[i * m + j]) / h1; d[i * m + j] = s0 * s1 <= 0 ? 0 : (s0 * h1 + s1 * h0) / (h0 + h1); } }
    return { n, m, t, v, d };
  }
  function read(T, u, o, at) {
    u -= floor(u); const { n, m, t, v, d } = T; let i = n - 1; while (i > 0 && t[i] > u) i--; if (t[i] > u) i = n - 1; const b = (i + 1) % n, h = (t[b] - t[i] + 1) % 1 || 1, x = ((u - t[i] + 1) % 1) / h, x2 = x * x, x3 = x2 * x, a0 = 2 * x3 - 3 * x2 + 1, a1 = (x3 - 2 * x2 + x) * h, b0 = 3 * x2 - 2 * x3, b1 = (x3 - x2) * h;
    for (let j = 0; j < m; j++) o[at + j] = v[i * m + j] * a0 + d[i * m + j] * a1 + v[b * m + j] * b0 + d[b * m + j] * b1;
  }
  /*            u     wrist: out  up  ahead    elbow             palm               fingers */
  const OVER = table([
    [.00, .34, .03, .98, .5, 1, 0, .1, -1, -.1, 0, -.18, 1],            /* the hand slides in ahead of the shoulder */
    [.10, .36, -.16, 1.04, .5, 1, 0, .1, -1, -.15, 0, -.15, 1],         /* and the arm goes long */
    [.22, .46, -.46, .84, .7, 1, .1, .1, -.7, -.7, -.05, -.7, .7],      /* the catch: elbow high, the forearm tips down */
    [.34, .40, -.92, .36, .9, .7, .1, 0, -.1, -1, -.15, -1, .15],
    [.44, .22, -.98, -.12, 1, .4, -.1, 0, .1, -1, -.2, -1, -.1],        /* under the body, the elbow about square */
    [.54, .36, -.70, -.66, .8, .6, -.3, 0, .35, -1, 0, -.85, -.45],
    [.62, .52, -.12, -.84, .6, 1, -.1, -.6, .1, -.7, 0, -.5, -.85],     /* past the hip, out elbow first */
    [.71, .74, .30, -.52, .5, 1, .1, -.2, -.1, -1, .15, -.9, -.4],
    [.81, .92, .44, .05, .4, 1, .1, 0, -.4, -.9, .1, -.9, .35],         /* over the water, the hand hanging from the elbow */
    [.91, .64, .32, .62, .5, 1, 0, .1, -.9, -.3, 0, -.45, .9]]);
  const BREAST = table([
    [.00, .16, -.16, 1.00, .8, .3, 0, .2, -1, -.05, -.05, -.05, 1],     /* the glide */
    [.12, .17, -.17, 1.00, .8, .3, 0, .3, -1, -.1, 0, -.08, 1],
    [.26, .92, -.26, .70, .6, .7, 0, .55, -.6, -.6, .45, -.25, .85],    /* out, a little wider than the shoulders */
    [.36, .82, -.56, .34, .9, .7, .1, -.1, -.3, -1, .1, -.75, .65],     /* the elbows stay up, the forearms press back */
    [.45, .26, -.60, .34, 1, -.1, -.2, -.9, .1, -.35, -.45, -.25, .9],  /* in under the chin: this lifts him */
    [.53, .13, -.38, .50, .9, -.7, -.2, -.75, -.5, 0, -.1, .1, 1],
    [.64, .13, -.21, .84, .8, -.4, 0, -.3, -1, 0, -.05, 0, 1],          /* and straight out ahead */
    [.74, .15, -.15, 1.00, .8, .2, 0, .1, -1, 0, -.05, -.02, 1]]);
  const PULLOUT = table([
    [.00, .12, .02, 1.02, .7, .4, 0, .2, -1, 0, -.05, 0, 1],
    [.10, .13, .01, 1.02, .7, .4, 0, .4, -1, 0, 0, 0, 1],
    [.24, .90, -.08, .58, .6, .8, 0, .5, -.5, -.7, .5, -.3, .8],
    [.36, .74, -.50, .05, 1, .6, 0, -.1, -.2, -1, .1, -.95, .2],
    [.48, .44, -.26, -.86, .8, .8, -.2, -.8, .3, -.4, 0, -.2, -1],      /* right down to the thighs, and the long glide */
    [.62, .42, -.18, -.92, .8, .8, -.2, -1, 0, 0, 0, -.05, -1],
    [.74, .22, -.42, -.36, 1, -.3, -.2, -.7, .7, 0, -.35, -.1, -.6],    /* back up close to the body */
    [.84, .14, -.34, .34, .9, -.6, -.2, -.6, -.8, 0, -.1, .1, 1],
    [.94, .12, -.04, .94, .7, 0, 0, 0, -1, 0, -.05, 0, 1]]);
  /* legs, both alike:  u  thigh forward, turned (heels out), spread, knee, foot (toes up +), foot turned out */
  const FROG = table([
    [.00, -.20, 0, .05, .10, -.80, 0],
    [.40, -.18, 0, .06, .16, -.75, 0],
    [.53, .40, .16, .34, 1.45, -.20, .15],                              /* heels up to the seat, the knees not under the belly */
    [.63, .66, .42, .50, 2.10, .42, .65],                               /* feet turned out to catch the water */
    [.71, .34, .40, .62, 1.20, .40, .60],
    [.79, -.08, .12, .34, .30, -.15, .25],                              /* round, back and together */
    [.86, -.20, 0, .07, .08, -.75, 0]]);

  /* ---------- 2. one moment of a stroke, as numbers that can be blended ---------- */
  const LA = 0, RA = 12, LL = 24, RL = 30, TAU_ = 36, DEEP = 37, BEND = 38, HIPR = 39, SHR = 40, HX = 41, HY = 42, HZ = 43, TILT = 44, TOP = 45, CL = 46, CR = 47, TOE = 48, N = 49;
  const TMP = new Float32Array(N), A6 = new Float32Array(6);
  const LEG = (o, at, flex, turn, splay, knee, foot, out) => { o[at] = flex; o[at + 1] = turn; o[at + 2] = splay; o[at + 3] = knee; o[at + 4] = foot; o[at + 5] = out; };
  /* the kick from the hip: one wave down the leg, the knee and the foot each a little after the joint above. a: size, w: its clock */
  function flutter(o, at, w, a, base) { const s = sin(w); LEG(o, at, base + a * s, 0, .04, .10 + a * 1.5 * (.5 - .5 * sin(w - .85)), -.62 - .30 * sin(w - 1.5), 0); }
  function both(o, T, u) { read(T, u, o, LA); for (let i = 0; i < 12; i++) o[RA + i] = o[LA + i]; }
  function moment(q, o) {
    const m = q.mode, u = q.ph, nat = q.native, fast = q.fast, t = q.t, a = u * TAU; o[TILT] = 0; o[TOP] = 1; o[BEND] = o[HIPR] = o[SHR] = o[HX] = o[HY] = o[HZ] = 0; o[CL] = o[CR] = .04; o[TOE] = -.12;
    if (m === 'tread') {
      const w = t * (nat ? 5.4 : 4.6), h = t * 3.3, c = cos(h), s = sin(h), k = nat ? 1 : .8;   /* hands sculling: out, over, in, over; the leading edge is always a little up */
      for (let i = 0; i < 2; i++) { const at = i * 12, sd = c; o[at] = .92 + .30 * s; o[at + 1] = -.40 + .03 * sin(2 * h + i); o[at + 2] = .56 - .10 * s; o[at + 3] = .8; o[at + 4] = -.75; o[at + 5] = -.55; o[at + 6] = .55 * sd; o[at + 7] = -1; o[at + 8] = -.08; o[at + 9] = .25 + .2 * s; o[at + 10] = -.06; o[at + 11] = 1; }
      for (let i = 0; i < 2; i++) { const p = w + i * PI, flex = nat ? 1.02 + .10 * cos(p) : .62 + .36 * sin(p); LEG(o, LL + i * 6, flex, (nat ? .16 : .04) + (nat ? .46 : .12) * sin(p), (nat ? .66 : .22), (nat ? 1.02 : .98) + (nat ? .50 : .46) * cos(p), .05 + .3 * sin(p + .6) * k, nat ? .3 : .1); }
      o[TAU_] = PI / 2 - .16; o[DEEP] = .085 + .018 * sin(2 * w + .5) + .02 * sin(t * 1.3); o[BEND] = -.04; o[HX] = .10; o[SHR] = .05 * sin(w); o[CL] = o[CR] = .06;
    } else if (m === 'breast') {
      both(o, BREAST, u); read(FROG, u, A6, 0); for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) o[LL + i * 6 + j] = A6[j];
      const up = ss(.24, .47, u) * (1 - ss(.50, .74, u)); o[TAU_] = .40 + .20 * up; o[DEEP] = .135 - .085 * up; o[BEND] = .16 + .16 * up; o[HX] = .86 - .16 * up; o[CL] = o[CR] = .30 - .16 * ss(.15, .45, u) * (1 - ss(.52, .72, u));
    } else if (m === 'crawl') {
      read(OVER, u, o, LA); read(OVER, u + .5, o, RA); const R = cos(TAU * (u + .5 - .80)), roll = nat ? .86 : .52, hip = nat ? .50 : .22;   /* R: +1 when the right arm is over the water */
      o[HIPR] = -hip * cos(TAU * (u + .5 - .78)); o[SHR] = -roll * R - o[HIPR]; o[CL] = .06 + .30 * max(0, cos(TAU * (u - .03))); o[CR] = .06 + .30 * max(0, cos(TAU * (u - .53)));
      const n = nat && !fast ? 1 : 3, kick = nat ? (fast ? .19 : .18) : .25, w = n === 1 ? a + 2.0 : 3 * a + .6;   /* two kicks to a stroke at rest, six in a hurry */
      flutter(o, LL, w, kick, nat ? -.06 : -.02); flutter(o, RL, w + PI, kick, nat ? -.06 : -.02);
      if (nat) { o[TAU_] = .15; o[DEEP] = .10; o[BEND] = .03; const c = (q.cyc | 0) % 6, air = c % 2 === 0 ? ss(.02, .16, u) * (1 - ss(.36, .52, u)) : 0, look = c === 5 ? ss(.05, .22, u) * (1 - ss(.32, .50, u)) : 0;
        /* the face stays down while the shoulders turn; for air it goes round with them; every sixth stroke she looks where she is going */
        const tot = o[HIPR] + o[SHR]; o[HY] = -tot * (1 - .9 * air) - .52 * air; o[HX] = .34 + .52 * look - .10 * air; o[HZ] = 0; o[DEEP] -= .03 * look; }
      else { const tot = o[HIPR] + o[SHR]; o[TAU_] = .33; o[DEEP] = .055; o[BEND] = .20; o[HX] = .84; o[HY] = -tot * .8; o[HZ] = 0; for (let i = 0; i < 24; i += 12) { o[i] += .08; o[i + 2] -= .05; } }
    } else if (m === 'dolphin') {
      for (let i = 0; i < 24; i += 12) { o[i] = .13; o[i + 1] = .02 + .05 * sin(a); o[i + 2] = 1.02; o[i + 3] = .8; o[i + 4] = .5; o[i + 5] = 0; o[i + 6] = 0; o[i + 7] = -1; o[i + 8] = 0; o[i + 9] = -.05; o[i + 10] = .05 * sin(a); o[i + 11] = 1; }
      for (let i = 0; i < 2; i++) LEG(o, LL + i * 6, -.02 + .32 * sin(a - 1.5), 0, .03, .12 + .66 * (.5 - .5 * sin(a - 2.35)), -.62 - .3 * sin(a - 3.0), 0);
      o[TAU_] = .10 * sin(a); o[BEND] = .16 * sin(a - .7); o[HX] = .12 - .10 * sin(a); o[DEEP] = 0; o[TOP] = 0; o[TILT] = q.tilt || 0; o[CL] = o[CR] = .36;
    } else if (m === 'glide') {      /* the people of the stream under the village (055zzzzzzzzz): arms laid back along the thighs, one slow wave from the chest to the feet, brow and eyes out of the water. pull: wholly under */
      const k = q.pull || 0, big = .11 + .09 * (fast ? 1 : 0), sg = sin(a * .5);
      for (let i = 0; i < 2; i++) { const at = i * 12; o[at] = .33; o[at + 1] = -.20 + .03 * sin(a - .5); o[at + 2] = -.93; o[at + 3] = .8; o[at + 4] = .7; o[at + 5] = -.2; o[at + 6] = -.75; o[at + 7] = -.5; o[at + 8] = 0; o[at + 9] = 0; o[at + 10] = -.06 + .05 * sin(a - 1); o[at + 11] = -1; LEG(o, LL + i * 6, -.06 + big * sin(a - 1.5), 0, .035, .09 + 2.4 * big * (.5 - .5 * sin(a - 2.35)), -.68 - .24 * sin(a - 3), 0); }
      o[TAU_] = lp(.15, .05, k) + .045 * sin(a); o[DEEP] = lp(.185, .47, k) + .012 * sin(a + .4); o[BEND] = lp(.17, .05, k) + .07 * sin(a - .7); o[HX] = lp(.80, .30, k) - .05 * sin(a); o[HY] = .10 * sg * (1 - k); o[HIPR] = .05 * sg; o[CL] = o[CR] = .05;
    } else if (m === 'hang') {       /* the same people keeping a place: folded up under the water, a hand's breadth of head above it. up: rising from there on to their feet */
      const k = q.up || 0, c = cos(t * 1.15), s = sin(t * 1.15), g = mj(k);
      for (let i = 0; i < 2; i++) { const at = i * 12, e = i ? 1 : -1; o[at] = lp(.90 + .10 * s, .30, g); o[at + 1] = lp(-.20 + .04 * sin(t * .8 + i), -.96, g); o[at + 2] = lp(.42 - .08 * s * e, .10, g); o[at + 3] = .8; o[at + 4] = lp(-.6, .1, g); o[at + 5] = -.5; o[at + 6] = lp(.3 * c, -.9, g); o[at + 7] = lp(-1, -.1, g); o[at + 8] = lp(-.1, -.3, g); o[at + 9] = lp(.3, .05, g); o[at + 10] = lp(-.05, -1, g); o[at + 11] = lp(1, .15, g); LEG(o, LL + i * 6, lp(1.28 + .05 * sin(t * .7 + i * 2), .05 - .10 * i, g), .12 * (1 - g), lp(.42, .07, g), lp(2.15 + .06 * sin(t * .6 + i), .10, g), lp(-.35, 0, g), .1); }
      o[TAU_] = lp(PI / 2 - .30, PI / 2, g); o[DEEP] = .235 + .012 * sin(t * 1.1); o[TOP] = 1 - g; o[BEND] = lp(.02, -.06, g); o[HX] = lp(.26, .02, g); o[HY] = .07 * sin(t * .37); o[CL] = o[CR] = .05;
    } else {
      both(o, PULLOUT, u); read(FROG, u + .78, A6, 0); for (let i = 0; i < 2; i++) for (let j = 0; j < 6; j++) o[LL + i * 6 + j] = A6[j];
      const pull = ss(.18, .45, u) * (1 - ss(.66, .92, u)); o[TAU_] = .03 + .06 * sin(a - .6); o[BEND] = .05; o[HX] = .30 + .18 * pull; o[DEEP] = 0; o[TOP] = 0; o[TILT] = q.tilt || 0; o[CL] = o[CR] = .34 - .30 * pull;
    }
    if (q.pull) { o[TILT] = lp(o[TILT], q.tilt, q.pull); }
  }

  /* ---------- 3. one swimmer: what he is doing now, carried over from what he did before ---------- */
  const ME = { uid: null, mode: 'tread', ph: 0, native: 0, fast: 0, t: 0, cyc: 0, tilt: 0, s: null };
  const rec = () => ({ cur: new Float32Array(N), from: new Float32Array(N), key: '', t0: -9, last: -9, wr: [0, 0], roll: [0, 0], fx: [0, 0], clav: [0, 0], legs: [0, 0, 0, 0], hips: [0, 0, 0, 0, 0, 0], feet: [0, 0, 0, 0, 0, 0, 0, 0], la: [NaN, NaN] });
  const MINE = rec(), OTHERS = new Map(); let CUR = null;
  function advance(r, q, now) {
    const key = q.mode + (q.mode === 'crawl' && q.fast ? '!' : ''), gone = now - r.last > .5; if (now === r.last && r.key === key) return r.cur; r.last = now;
    if (gone) { r.key = key; r.t0 = -9; r.la[0] = r.la[1] = NaN; } else if (key !== r.key) { r.from.set(r.cur); r.key = key; r.t0 = now; }
    moment(q, TMP); const T = .62, w = mj((now - r.t0) / T); if (w >= 1) r.cur.set(TMP); else for (let i = 0; i < N; i++) r.cur[i] = lp(r.from[i], TMP[i], w); return r.cur;
  }
  function swimmer(o, dn) {
    if (!live() || !o || o.armsOnly63 || o.viewmodel63 || o.fight || o.pose117 || o.corpse63) return null;
    if (o.player63) { if (!SW119.swim) return null; const q = ME; q.mode = SW119.mode; q.ph = SW119.ph; q.t = SW119.t; q.cyc = SW119.cyc || 0; q.native = nativeOf(playerDNA()); q.s = SW119.surf != null ? SW119.surf - P.y : null; q.pull = SW119.duck > 0 ? ss(0, .2, SW119.duck) : 0; q.tilt = q.pull ? -1.15 : sinkOf(); return q; }
    return o.swimmer16 || null;
  }
  let sink = 0; function sinkOf() { return sink; } API.tilt = sinkOf;
  /* where such a body's eyes came out, from its own point: a scene seen through them can put them at the lens */
  HH.on('drawHumanMesh:after', function (dn, a, b, c, x, y, z, yaw, an, mv, t, o) { const q = o && o.swimmer16; if (!q || !q.eye) return; const B = HU.bones; if (!B) return; q.eye[0] = B[44] + B[36] * .085 - B[40] * .085 - x; q.eye[1] = B[45] + B[37] * .085 - B[41] * .085 - y; q.eye[2] = B[46] + B[38] * .085 - B[42] * .085 - z; q.seen = 1; }, { id: 'strokes16@eyes', owner: 'claudeA', order: 60 });
  const nativeOf = dn => dn && (dn.native63 || /^orig\./.test(String(dn.castId || ''))) ? 1 : 0;

  /* ---------- 4. small rotations, as in the standing layer (055zzzzzz3) ---------- */
  const mk = () => new Float64Array(9), M1 = mk(), M2 = mk(), M3 = mk(), RC = mk(), RP = mk(), RK = mk(), RU = mk(), RX = mk();
  function mul(o, a, b) { for (let c = 0; c < 9; c += 3) { const x = b[c], y = b[c + 1], z = b[c + 2]; o[c] = a[0] * x + a[3] * y + a[6] * z; o[c + 1] = a[1] * x + a[4] * y + a[7] * z; o[c + 2] = a[2] * x + a[5] * y + a[8] * z; } return o; }
  function mulT(o, a, b) { for (let c = 0; c < 9; c += 3) { const x = b[c], y = b[c + 1], z = b[c + 2]; o[c] = a[0] * x + a[1] * y + a[2] * z; o[c + 1] = a[3] * x + a[4] * y + a[5] * z; o[c + 2] = a[6] * x + a[7] * y + a[8] * z; } return o; }
  function yxz(o, x, y, z) { const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); o[0] = c * e + d * b * f; o[1] = a * f; o[2] = -d * e + c * b * f; o[3] = -c * f + d * b * e; o[4] = a * e; o[5] = d * f + c * b * e; o[6] = d * a; o[7] = -b; o[8] = c * a; return o; }
  /* a direction in the water (out to this side, up, ahead) as the chest sees it */
  function toChest(o, sd, out, up, ahead) { const x = sd * out, y = up, z = -ahead; o[0] = RC[0] * x + RC[1] * y + RC[2] * z; o[1] = RC[3] * x + RC[4] * y + RC[5] * z; o[2] = RC[6] * x + RC[7] * y + RC[8] * z; return o; }

  /* ---------- 5. the body in the water ---------- */
  const NOPLANT = [0, 0];   /* the standing legs' solver is off: it would straighten a swimmer's legs to put the feet on the ground */
  const BR = new Float32Array(16), BO = new Float32Array(16), W3 = [0, 0, 0], H3 = [0, 0, 0], N3 = [0, 0, 0], G3 = [0, 0, 0];
  function place(base, D, q, c) {   /* the whole body leans about the hips; at the surface it hangs from it by the shoulders */
    const hp = D.legLen || .9, S0 = rig97Origins(D)[3], th = -(PI / 2 - c[TAU_]) + c[TILT], sc = hypot(base[4], base[5], base[6]) || 1, up = S0[1] - hp;
    hTRS(BR, 0, 0, 0, th, 0, 0); let hip = hp + .15 * min(1, abs(th) / 1.3);
    if (q.s != null && c[TOP] > .001) hip = lp(hip, (q.s - c[DEEP]) / sc - up * sin(c[TAU_]), c[TOP]);
    BR[12] = 0; BR[13] = hip - BR[5] * hp; BR[14] = -BR[6] * hp; hMul(BO, base, BR); base.set(BO);
  }
  function pose(A, D, dn, o, r, c) {
    const st = HH.stand16; A.P0[0] = 0 * A.P0[0] + (D.legLen || .9); A.P0[1] = 0; A.P0[2] = c[HIPR]; A.P0[3] = 0; A.T1[0] = c[BEND]; A.T1[1] = c[SHR]; A.T1[2] = 0; A.H1[0] = c[HX]; A.H1[1] = c[HY]; A.H1[2] = c[HZ];
    /* the chest, seen from the stroke's own level (the lean of a dive goes with the whole stroke) */
    yxz(M1, -(PI / 2 - c[TAU_]), 0, 0); yxz(M2, 0, c[HIPR], 0); mul(RP, M1, M2); yxz(M1, A.T1[0] * .28, A.T1[1] * .22, 0); mul(M2, RP, M1); yxz(M1, A.T1[0] * .32, A.T1[1] * .30, 0); mul(M3, M2, M1); yxz(M1, A.T1[0] * .40, A.T1[1] * .48, 0); mul(RC, M3, M1);
    const lift = sin((A.t || 0) * 1.7) * .03 - .045; r.clav[0] = c[CL]; r.clav[1] = c[CR]; A.clav16 = r.clav;
    for (let s = 0; s < 2; s++) {
      const at = s * 12, sd = s ? 1 : -1; toChest(W3, sd, c[at], c[at + 1], c[at + 2]); toChest(H3, sd, c[at + 3], c[at + 4], c[at + 5]); toChest(N3, sd, c[at + 6], c[at + 7], c[at + 8]); toChest(G3, sd, c[at + 9], c[at + 10], c[at + 11]);
      const h = st.handAt(D, dn, s, W3, H3, G3, N3, RU); if (!h) continue;
      /* the upper arm's turn as the rig's three numbers, under the collarbone given above. Of the two ways to write it, the one nearer to the last */
      const k = c[CL + s], kz = -sd * (.04 * lift + k * .28); yxz(RK, k, 0, kz); mulT(RX, RK, RU);
      let x = asin(cl(-RX[7], -1, 1)), z = atan2(RX[1], RX[4]), y = atan2(RX[6], RX[8]); if (abs(z) > PI / 2) { x = PI - x; z -= z > 0 ? PI : -PI; y -= y > 0 ? PI : -PI; }
      const ab = D.mbS && !D.lisunaMesh && typeof HMB !== 'undefined' ? HMB.ab : 0;
      if (s) { A.ra = x + k; A.rf = h[0]; A.rz = z - ab; o._ry = y || 1e-6; } else { A.la = x + k; A.lf = h[0]; A.lz = z + ab; o._ly = y || 1e-6; }
      r.roll[s] = h[1] - ((s ? A.rz : A.lz) * .45 - sd * .12); r.wr[s] = h[2]; r.fx[s] = h[3];
    }
    o.roll16 = r.roll; o.paleCaptureWrists = r.wr; o.wrist16 = r.fx; o.handL16 = o.handR16 = 'flat';
    const L = r.legs, H = r.hips, F = r.feet; for (let s = 0; s < 2; s++) { const at = LL + s * 6, sd = s ? 1 : -1; H[s * 3] = c[at]; H[s * 3 + 1] = sd * c[at + 1]; H[s * 3 + 2] = sd * c[at + 2]; L[s * 2] = c[at]; L[s * 2 + 1] = -max(.02, c[at + 3]); F[s * 2] = c[at + 4]; F[s * 2 + 1] = c[TOE]; F[4 + s] = -sd * c[at + 5]; }
    A.legs = L; A.hips16 = H; A.feet = F; A.plant = NOPLANT; A.kL = A.kR = 0; A.wsh = 0; A.m = 0; try { const n = nat95State(dn.uid); if (n) n.stopM = 0; } catch (_) {} API.stats.posed++;
  }
  { const old = poseBones; poseBones = function (base, D, dn, anim, mvf, t, o) {
      const keep = CUR; CUR = null; let q = null; try { q = base && D ? swimmer(o, dn) : null; } catch (e) { fail(e); }
      if (q) try { const now = performance.now() / 1000; let r = MINE; if (!o.player63) { r = OTHERS.get(dn.uid); if (!r) { if (OTHERS.size > 40) OTHERS.clear(); OTHERS.set(dn.uid, r = rec()); } } const c = advance(r, q, now); if (o.player63) SW119.pitchB = 0; place(base, D, q, c); CUR = r; } catch (e) { fail(e); CUR = null; }
      try { return old.apply(this, arguments); } finally { CUR = keep; }
    }; }
  HH.on('poseBones:pose', function (A, D, dn, o) { const r = CUR; if (!r) return; try { const t0 = performance.now(); pose(A, D, dn, o, r, r.cur); API.stats.ms += (performance.now() - t0 - API.stats.ms) * .05; } catch (e) { fail(e); } }, { id: 'strokes16@pose', owner: 'claudeA', order: 905 });

  /* ---------- 6. the stroke moves the body: how fast, how often, and the surge ---------- */
  const PACE = {   /* metres a second, strokes a second */
    breast: [.75, .60], over: [.95, .60], overFast: [1.35, .80], headUp: [1.07, .82] };
  API.PACE = PACE;
  /* the speed through one breaststroke, 1 on average: the arms pull, the knees come up and brake, the legs drive, the glide runs out */
  function surge(m, u) { const g = (c, w) => { let d = abs(u - c); d = min(d, 1 - d); return exp(-d * d / (w * w)); }; return m === 'breast' ? .82 + .42 * g(.42, .09) - .30 * g(.62, .07) + .70 * g(.80, .10) : 1 + .13 * sin(TAU * 2 * u - .9); }
  { const old = updatePlayer; updatePlayer = function (dt) {
      const mv = HH.movement1194; if (live() && mv && mv.cfg) mv.cfg.swimRef = 0; const p0 = SW119.ph, was = SW119.swim, r = old.apply(this, arguments);
      try {
        if (!live() || !(dt > 0)) return r; if (!SW119.swim) { stirring(dt); return r; } const m = SW119.mode, nat = nativeOf(typeof playerDNA === 'function' ? playerDNA() : null), v = hypot(P.vx, P.vz), carry = typeof carrySpeed78 === 'function' ? max(.55, carrySpeed78()) : 1, tired = P.stam < 6 ? .72 : 1;
        let hz = m === 'tread' ? .5 : m === 'dolphin' ? 1.15 : .52; ME.fast = 0;
        if (m === 'crawl' || m === 'breast') {
          const fast = !!P.sprint && (P.stam > 4 || isCreative()), st = HH.landingCrawl16?.state, hush = nat && st && st.phase && st.phase !== 'done' && HH.islandNight?.active, k = hush || !nat && !fast ? 'breast'   /* with men on the shore she keeps her arms under and makes no sound (her own pose there is 055zzzzz's) */
            : nat ? (fast ? 'overFast' : 'over') : 'headUp', pc = PACE[k], stick = cl(hypot(inp.mx || 0, inp.mz || 0) || 1, .45, 1); ME.fast = fast ? 1 : 0;
          SW119.mode = k === 'breast' ? 'breast' : 'crawl'; hz = pc[1] * lp(.72, 1, stick) * (tired < 1 ? 1.06 : 1); const cap = pc[0] * lp(.62, 1, stick) * tired * carry * surge(SW119.mode, SW119.ph); if (v > cap) { P.vx *= cap / v; P.vz *= cap / v; }
        }
        SW119.ph = was ? (p0 + hz * dt) % 1 : 0; const a = -atan2(P.vy, max(.35, v)); sink += (cl(a, -1.25, 1.25) * -.9 - sink) * min(1, 5 * dt);
              stirring(dt);
      } catch (e) { fail(e); } return r;
    }; }
  /* ---------- 7. what the body does to the water: ripples, foam, drops ----------
     Before: white balls and circles drawn on the glass of the screen, as bright by night as by day. Now each hand that goes in, each
     kick and each breath of the stroke is a place where the water was moved. The ripples are slopes that lean the sky's picture; foam is
     where air was beaten in; drops are small and take their light from the sky.
     [S] The slowest ripple runs at .23 m/s; one a hand long about .5 m/s (the ordinary law for short waves on deep water). [G] sizes and fading. */
  const NS = typeof L116 !== 'undefined' && L116.NL > 4 ? 14 : 8, SRC = new Float32Array(NS * 4), AIR = new Float32Array(NS), LIFE = 2.4; let nsrc = 0;
  const ND = 120, DP = new Float32Array(ND * 8), DB = new Float32Array(ND * 5); let ndrop = 0, clock = 0, tickT = 0;
  for (let i = 0; i < NS; i++) SRC[i * 4 + 2] = 9;
  function stir(x, z, amp, air) { const i = nsrc = (nsrc + 1) % NS; SRC[i * 4] = x; SRC[i * 4 + 1] = z; SRC[i * 4 + 2] = 0; SRC[i * 4 + 3] = amp; AIR[i] = air || 0; }
  function spray(x, y, z, n, up, out, fx, fz, size) { for (let k = 0; k < n; k++) { const i = (ndrop = (ndrop + 1) % ND) * 8, a = Math.random() * TAU, q = sqrt(Math.random()), h = Math.random(); DP[i] = x + cos(a) * q * .07; DP[i + 1] = y + .01; DP[i + 2] = z + sin(a) * q * .07; DP[i + 3] = cos(a) * q * out + fx; DP[i + 4] = up * (.35 + .65 * h); DP[i + 5] = sin(a) * q * out + fz; DP[i + 6] = 1.2; DP[i + 7] = size * (.35 + Math.random() * Math.random() * 1.6); } }
  /* a hand going in ahead (side -1 left, 1 right) */
  { const old = sw119Splash; sw119Splash = function (side) { if (!live()) return old.apply(this, arguments); if (SW119.mode !== 'crawl') return; const nat = ME.native, fast = ME.fast, sy = sin(P.yaw), cy = cos(P.yaw), y = SW119.surf ?? P.y + 1.3, x = P.x - sy * 1.1 + cy * side * .19, z = P.z - cy * 1.1 - sy * side * .19;
      /* a practised hand slides in; a hurried, untaught one slaps */
      if (nat && !fast) { stir(x, z, .55, .16); spray(x, y, z, 5, .8, .35, -sy * .4, -cy * .4, .006); } else { stir(x, z, nat ? .9 : 1.15, nat ? .5 : .75); spray(x, y, z, nat ? 14 : 24, nat ? 1.5 : 2.1, .75, -sy * .8, -cy * .8, .008); } }; }
  let phWas = 0, inWas = false, vyWas = 0; const past = (a, b, k) => a < b ? a < k && k <= b : a < k || k <= b;
  function stirring(dt) {
    SW119.rings.length = 0; SW119.drops.length = 0; const y = SW119.surf, m = SW119.mode, u = SW119.ph, sy = sin(P.yaw), cy = cos(P.yaw); clock += dt;
    for (let i = 0; i < NS; i++) SRC[i * 4 + 2] += dt;
    for (let i = 0; i < ND * 8; i += 8) if (DP[i + 6] > 0) { DP[i + 4] -= 9.8 * dt; const d = 1 - min(.9, .9 * dt); DP[i + 3] *= d; DP[i + 5] *= d; DP[i] += DP[i + 3] * dt; DP[i + 1] += DP[i + 4] * dt; DP[i + 2] += DP[i + 5] * dt; DP[i + 6] -= dt; if (y != null && DP[i + 1] < y && DP[i + 4] < 0) DP[i + 6] = 0; }
    if (SW119.swim && y != null) {
      if (!inWas && vyWas < -2.2) { const k = min(1, -vyWas / 9); stir(P.x, P.z, 1.2 + k, .9 + k); spray(P.x, y, P.z, 24 + 50 * k | 0, 2.2 + 2.6 * k, 1.1 + k, P.vx * .4, P.vz * .4, .011); }
      const top = y - P.y < P.eye + .5; tickT -= dt;
      if (top && m === 'breast') { if (past(phWas, u, .30)) { for (let s = -1; s < 2; s += 2) stir(P.x - sy * .72 + cy * s * .5, P.z - cy * .72 - sy * s * .5, .34, 0); } if (past(phWas, u, .47)) stir(P.x - sy * .5, P.z - cy * .5, .62, .10); if (past(phWas, u, .80)) stir(P.x + sy * .85, P.z + cy * .85, .5, .12); }
      else if (top && m === 'tread') { if (tickT <= 0) { tickT = .85 + Math.random() * .5; stir(P.x + (Math.random() - .5) * .5, P.z + (Math.random() - .5) * .5, .30, 0); } }
      else if (top && m === 'crawl') { const n = ME.fast ? 3 : 1, a = phWas * 2 * n % 1, b = u * 2 * n % 1; if (b < a) { const s = Math.random() < .5 ? -1 : 1, x = P.x + sy * (.95 + Math.random() * .2) + cy * s * .1, z = P.z + cy * (.95 + Math.random() * .2) - sy * s * .1; stir(x, z, ME.fast ? .6 : .3, ME.fast ? .8 : .22); if (ME.fast) spray(x, y, z, 9, 1.7, .5, sy * .3, cy * .3, .009); } }
    }
    inWas = SW119.swim; vyWas = P.vy; phWas = u;
  }
  let RPL = null, DRP = null, rb = null, db = null;
  function programs() {
    RPL = mkProg(`attribute vec2 aQ;uniform mat4 uVP;uniform highp vec2 uO;uniform highp float uY;varying highp vec3 vW;void main(){vec3 w=vec3(uO.x+aQ.x*4.2,uY,uO.y+aQ.y*4.2);vW=w;gl_Position=uVP*vec4(w,1.);}`,
    `precision highp float;varying highp vec3 vW;uniform highp vec3 uC;uniform highp vec2 uO;uniform highp vec4 uS[${NS}];uniform float uA[${NS}];uniform vec3 uSky,uHor,uSunD,uLt;uniform float uT,uDay;
    float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
    vec3 sky(float y){return mix(uHor,uSky,smoothstep(-.02,.55,y));}
    void main(){vec2 p=vW.xz,g=vec2(0.);float fo=0.,rO=length(p-uO),ed=1.-smoothstep(2.6,4.1,rO);if(ed<=0.)discard;
    /* the water is never flat: other small waves push the rings out of round */
    vec2 q=p+(vec2(no(p*2.1+uT*.31),no(p*2.1-uT*.27+7.))-.5)*.22;
    for(int i=0;i<${NS};i++){vec4 s=uS[i];if(s.z<${LIFE.toFixed(1)}){vec2 e=q-s.xy;float d=length(e)+1e-3,t=s.z,R=.05+.52*t,w=.07+.15*t,x=(d-R)/w;if(x<2.2){float k=6.283/(.10+.075*t),a=s.w*exp(-x*x)*exp(-t*1.35)*(1.-t/${LIFE.toFixed(1)})/(.55+R*1.3);g+=e/d*a*cos((d-R)*k);}
     float r=.10+.24*t;fo+=uA[i]*exp(-t*1.5)*(1.-t/${LIFE.toFixed(1)})*(1.-smoothstep(r*.2,r,length(p-s.xy)));}}
    vec3 V=normalize(uC-vW);vec3 n=normalize(vec3(-g.x*.42,1.,-g.y*.42));float c0=max(V.y,.04),c1=max(dot(V,n),.04);vec3 R1=2.*c1*n-V;
    float F0=.02+.98*pow(1.-c0,5.),F1=.02+.98*pow(1.-c1,5.);vec3 dl=sky(abs(R1.y))*F1-sky(V.y)*F0;dl*=1.25;
    float hs=max(dot(n,normalize(V+uSunD)),0.);vec3 up=max(dl,0.)+uLt*pow(hs,420.)*1.6*min(1.,length(g)*5.);float dn=clamp(dot(max(-dl,0.),vec3(.6)),0.,.5);
    float web=no(p*17.+uT*.2)*.55+no(p*39.-uT*.3)*.45,f=smoothstep(.40,.78,fo*(.55+.9*web)*1.5)*.85;
    vec3 c=mix(up,vec3(.80,.84,.83)*uLt*(.72+.28*web),f);float al=max(dn,f);gl_FragColor=vec4(c*ed,al*ed);}`);
    DRP = mkProg(`attribute vec3 aP;attribute vec2 aK;uniform mat4 uVP;uniform highp float uH;varying float vA;void main(){gl_Position=uVP*vec4(aP,1.);float s=aK.x*uH/max(gl_Position.w,.2);vA=aK.y*min(1.,s*.7);gl_PointSize=clamp(s,1.3,14.);}`,
    `precision mediump float;varying float vA;uniform vec3 uHor,uSky,uLt;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;float up=.5-.5*c.y;vec3 k=mix(uHor*.35,uSky*.8+uHor*.3,up)+uLt*.55*smoothstep(.45,.0,length(c-vec2(-.25,-.4)));float a=vA*(1.-r*r)*(.45+.35*up);gl_FragColor=vec4(k*a,a);}`);
    rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); db = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferData(gl.ARRAY_BUFFER, DB.byteLength, gl.DYNAMIC_DRAW);
  }
  const SD = [0, 1, 0], LT = [1, 1, 1]; let drawn = -1;
  function water() {
    if (!live() || bmOn || IN.on || !running) return; const y = SW119.surf; let any = false; for (let i = 0; i < NS; i++) if (SRC[i * 4 + 2] < LIFE) { any = true; break; } let n = 0;
    for (let i = 0; i < ND * 8; i += 8) if (DP[i + 6] > 0) { const o = n++ * 5; DB[o] = DP[i]; DB[o + 1] = DP[i + 1]; DB[o + 2] = DP[i + 2]; DB[o + 3] = DP[i + 7] * 2; DB[o + 4] = min(1, DP[i + 6] * 4); }
    if (!any && !n || y == null || camEy < y) return; if (!RPL) programs();
    const sk = skyState(), day = max(.03, sk.day ?? 1), hor = sk.hor, top = sk.top, sd = typeof sunDir === 'function' ? sunDir() : null, l = sd ? hypot(sd[0], sd[1], sd[2]) || 1 : 1; if (sd) { SD[0] = sd[0] / l; SD[1] = sd[1] / l; SD[2] = sd[2] / l; } const lk = min(1, .06 + .94 * day); for (let i = 0; i < 3; i++) LT[i] = lk * min(1.05, .55 + .5 * (sk.sc ? sk.sc[i] : 1));
    const wasB = gl.isEnabled(gl.BLEND), wasC = gl.isEnabled(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
    if (any) { const u = RPL.u; gl.useProgram(RPL.p); enableAttrs(RPL.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.vertexAttribPointer(RPL.a.aQ, 2, gl.FLOAT, false, 0, 0); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uC, camEx, camEy, camEz); gl.uniform2f(u.uO, P.x, P.z); gl.uniform1f(u.uY, y + .014); gl.uniform4fv(u.uS || u['uS[0]'], SRC); gl.uniform1fv(u.uA || u['uA[0]'], AIR); gl.uniform1f(u.uT, clock % 600); gl.uniform3f(u.uSky, top[0], top[1], top[2]); gl.uniform3f(u.uHor, hor[0], hor[1], hor[2]); gl.uniform3f(u.uSunD, SD[0], abs(SD[1]), SD[2]); gl.uniform3f(u.uLt, LT[0], LT[1], LT[2]); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    if (n) { const u = DRP.u, a = DRP.a; gl.useProgram(DRP.p); enableAttrs(a.aP, a.aK); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, DB); gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(a.aK, 2, gl.FLOAT, false, 20, 12); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform1f(u.uH, gl.drawingBufferHeight * .5 * abs(mProj[5])); gl.uniform3f(u.uHor, hor[0], hor[1], hor[2]); gl.uniform3f(u.uSky, top[0], top[1], top[2]); gl.uniform3f(u.uLt, LT[0], LT[1], LT[2]); gl.drawArrays(gl.POINTS, 0, n); }
    gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!wasB) gl.disable(gl.BLEND); if (wasC) gl.enable(gl.CULL_FACE);
  }
  /* ---------- 8. through the swimmer's own eyes: the same arms in the same places ----------
     Before, the first-person hands had a path of their own: they met inside each other in front of the breast, and arm over arm there was
     often nothing to see. The wrist, the elbow, the palm and the fingers are now the stroke's, measured from the eye; the sea is drawn over
     whatever is under it. */
  const HP = [[0, 0, 0], [0, 0, 0]], EL = [[0, 0, 0], [0, 0, 0]], OWN = API.own = [{ on: false, F: [0, 0, 1], D: [0, 1, 0] }, { on: false, F: [0, 0, 1], D: [0, 1, 0] }], FLAT = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], SL = [.42, .32, .22], CF = [.3, .22, .15], SK = [0, 0, 0], MEO = { player63: true }, UA = .285, FA = .265;
  const VH = [{ p: HP[0], R: FLAT }, { p: HP[1], R: FLAT }]; let ct = 1, st = 0;
  function toEye(o, vb, x, y0, z0) { const y = y0 * ct + z0 * st, z = z0 * ct - y0 * st, sy = sin(P.yaw), cy = cos(P.yaw), X = cy * x - sy * z, Z = -sy * x - cy * z; o[0] = vb.r[0] * X + vb.r[1] * y + vb.r[2] * Z; o[1] = vb.u[0] * X + vb.u[1] * y + vb.u[2] * Z; o[2] = vb.f[0] * X + vb.f[1] * y + vb.f[2] * Z; return o; }
  { const old = sw119Arms; sw119Arms = function (vb, sk, amb, fogCol) {
      if (!live()) { OWN[0].on = OWN[1].on = false; return old.apply(this, arguments); } const dn = playerDNA(), q = swimmer(MEO, dn); if (!q) return; const c = advance(MINE, q, performance.now() / 1000), prone = cos(c[TAU_]); { const w = (1 - cl(c[TOP], 0, 1)) * P.pitch; ct = cos(w); st = sin(w); }   /* under water the arms reach where he looks */
      gl.clear(gl.DEPTH_BUFFER_BIT); restoreEyes(sk, amb, fogCol); const skin = skinCol(dn), uw = P.headWater ? 1 : 0; SK[0] = skin[0] * (uw ? .75 : 1); SK[1] = skin[1] * (uw ? .88 : 1); SK[2] = skin[2] * (uw ? .95 : 1);
      for (let s = 0; s < 2; s++) {
        const at = s * 12, sd = s ? 1 : -1, L = UA + FA;
        /* between the shoulders, from the eye: below it upright; below and a little behind when he lies with his head up */
        const sx = sd * (.165 - .03 * c[CL + s]), sy = -.23 + .05 * c[CL + s] + .05 * prone, sz = .02 - .13 * prone + .10 * c[CL + s]; let x = sd * c[at] * L, y = c[at + 1] * L, z = c[at + 2] * L; x -= sx; const d0 = hypot(x, y, z) || 1, dm = L * .985, k = d0 > dm ? dm / d0 : 1; x *= k; y *= k; z *= k; const d = d0 * k, ux = x / d, uy = y / d, uz = z / d;
        const m = (UA * UA - FA * FA + d * d) / (2 * d), h = sqrt(max(0, UA * UA - m * m)); let ex = sd * c[at + 3], ey = c[at + 4], ez = c[at + 5], w = ex * ux + ey * uy + ez * uz; ex -= w * ux; ey -= w * uy; ez -= w * uz; w = hypot(ex, ey, ez) || 1; ex *= h / w; ey *= h / w; ez *= h / w;
        const H = HP[s], E = EL[s]; toEye(H, vb, sx + x, sy + y, sz + z); toEye(E, vb, sx + ux * m + ex, sy + uy * m + ey, sz + uz * m + ez); E[0] -= H[0]; E[1] -= H[1]; E[2] -= H[2];
        const O = OWN[s]; toEye(O.F, vb, sd * c[at + 9], c[at + 10], c[at + 11]); toEye(O.D, vb, -sd * c[at + 6], -c[at + 7], -c[at + 8]); O.on = true; if (H[2] < .07 && H[2] + E[2] < .07) { O.on = false; continue; }
        vmArm(H, sd, E, SK, SL, CF, vb); vmHand105(VH[s], sd, SK, vb); O.on = false; }
      if (!uw) sw119FilmDraw();
    }; }
  function restoreEyes(sk, amb, fogCol) { gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12); gl.uniformMatrix4fv(progE.u.uVP, false, mVP); gl.uniform3f(progE.u.uCam, camEx, camEy, camEz); gl.uniform3fv(progE.u.uSkyCol, sk.sc); gl.uniform1f(progE.u.uSkyLevel, sk.lvl); gl.uniform1f(progE.u.uAmb, amb); gl.uniform1f(progE.u.uSunF, P.headWater ? .55 : 1); gl.uniform1f(progE.u.uBL, 0); setFogU(progE, 200, 400, fogCol); }
  /* seen from outside, the body is drawn late and the water over it later still: the ripples go on top of that. Through the swimmer's own eyes, over the arms */
  { const old = sw119FilmDraw; sw119FilmDraw = function () { const r = old.apply(this, arguments); try { water(); } catch (e) { fail(e); } return r; }; }
  HH.on('drawAmbient:after', function () { try { if (SW119.swim && S.viewmodel !== false || HH.wading16?.over()) return; water(); } catch (e) { fail(e); } }, { id: 'strokes16@water', owner: 'claudeA', order: 41 });
  API.moment = moment; API.stir = stir; API.spray = spray; API.sources = SRC; API.me = ME; API.mine = MINE; API.N = N; try { if (QA102) window.STROKES16 = API; } catch (_) {}
  return API;
})();
/* ===================== [STROKES 16] END ===================== */
