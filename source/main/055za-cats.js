/* ===================== [CATS FROM LIFE v1.12.29] =====================
   Jessie's videos of Mantecas (IMG_2484-2490) and five photos, put into every cat in the game until there are more cats to film.
   What the videos show, measured frame by frame with the mocap tools:
   - walking: head carried low, below the line of the back, looking down ahead; the big plumed tail held up, its tip curling into a
     forward hook and straightening again about once a second, swaying side to side; short steps (about 38 cm a stride for him).
   - settling to eat: the tail comes down flat over about a second; he crouches with the hind legs folded under, front legs bent,
     head down in the bowl, tail lying straight back on the floor with the tip flicking. Now and then he lifts his head to chew and
     look round, then goes back down.
   - greeting: he walks up and looks up at the person, tail straight up with a question-mark hook.
   - lounging: rolled onto one hip with the chest propped up and the head held high; the near front paw curled under at the wrist,
     the other forward; the hind legs out to the side with one bent back; the plume lying straight back on the floor.
   - his face: heavy upper lids, the eyes only about 60% open at rest; slow blinks (just under a second) when he looks at you;
     long squints with quick peeks open; dozing, the eyes shut and the head sinks slowly, then the eyes open wide when it bottoms out;
     ears very still apart from a burst of quick flicks on one ear; a steady slight tilt of the head.
   Every cat now moves between poses by blending (no more snapping from one pose to the next): it sits before it lies down, goes
   through a loaf before it rolls onto its side, and gets up with a stretch, front legs out and then one back leg. A startled cat
   skips all that. Hunting, fighting, play, the arch and running flat out still use the older drawing. */
const CAT129 = { on: true, err: null, force: {} };

/* his coat from the photos and the reference sheet: pale cream-orange, darker on the back, almost white on the belly and ruff,
   green-grey eyes, a pale pink nose */
Object.assign(STRAYCAT111.cream, { base: [.84, .67, .48], stripe: [.66, .46, .31], k: .28, belly: [.96, .91, .84], nose: [.8, .6, .55], eye: [.45, .52, .38] });
try { Object.assign(STRAY_KINDS107.cream, { base: [.84, .67, .48], light: [.96, .91, .84], dark: [.66, .46, .31], nose: [.8, .6, .55], iris: [.45, .52, .38] }); } catch (_) { }

/* extra parts: a plume tail in three pieces so it can curl, cheek fur, the hanging belly fur of an old longhair, and upper lids */
function cat129Mesh(v) {
  const key = 'c129_' + v; if (FUR111.M[key]) return FUR111.M[key];
  const M0 = catBuild111(v), C = M0.C, X = {};
  try {
    const tc = catCol111(C, 'tail');
    if (C.long) {
      /* one plume mesh, bent on the CPU every frame along a smooth curve, so it curls like a real tail with no joins */
      LOFTK111 = 2.3; const V = [];
      loft111(V, Array.from({ length: 13 }, (_, j) => { const k = j / 12, r = .0155 * (1 + .75 * Math.sin(Math.PI * Math.min(1, k * 1.15 + .08))) * (k > .92 ? (1 - k) / .08 * .8 + .2 : 1); return { t: .01 - k * .3, rx: r, rz: r * 1.08 }; }), 'y', 16, (p, nn, u, a, al) => tc(p, nn, Math.max(0, Math.min(1, (.01 - p[1]) / .3)), a, al), 0, 3);
      X.plumeRest = new Float32Array(V); X.plumeWork = new Float32Array(V.length); X.plumeMesh = { b: gl.createBuffer(), n: V.length / 12 };
      gl.bindBuffer(gl.ARRAY_BUFFER, X.plumeMesh.b); gl.bufferData(gl.ARRAY_BUFFER, X.plumeRest, gl.DYNAMIC_DRAW);
      LOFTK111 = 1.45; X.cheek = part111(V => ell111(V, [0, 0, 0], [.021, .019, .023], 12, 7, (p, n) => mul111(mix111(C.base, C.belly, .45 + .35 * Math.max(0, -n[1])), .95 + .1 * noise111(p[0] * 90, p[1] * 90, p[2] * 90)), 0));
      LOFTK111 = 1.3; X.pouch = part111(V => ell111(V, [0, 0, 0], [.044, .03, .072], 14, 8, (p, n) => mul111(mix111(C.belly, C.base, .3 * Math.max(0, n[1])), .95 + .1 * noise111(p[0] * 70, p[1] * 70, p[2] * 70)), 0));
    }
    LOFTK111 = 1; X.lidUp = part111(V => ell111(V, [0, 0, 0], [.0138, .0072, .0042], 12, 7, () => mix111(C.base, C.stripe, .3 * C.k), 0));
  } finally { LOFTK111 = 1; }
  return FUR111.M[key] = X;
}

/* ---------- poses: every number a cat's body can take, so any two poses can be blended ---------- */
const POSE129 = {
  stand: { h: 0, pit: 0, rol: 0, wag: 0, br: 0, fl0: -.34, fl1: .1, fl2: 0, fr0: -.34, fr1: .1, fr2: 0, fla: 0, fra: 0,
    hl0: .55, hl1: -.72, hl2: .06, hl3: 0, hr0: .55, hr1: -.72, hr2: .06, hr3: 0, hla: 0, hra: 0,
    na: -.42, hy: 0, hp: -.12, hr: 0, tb: -2.75, tz: 0, tc1: .08, tc2: -.35, tz1: 0, tz2: 0, sh: 0, efL: 0, efR: 0, ep: 0, etL: 0, etR: 0 } };
const pz129 = o => Object.assign({}, POSE129.stand, o);
Object.assign(POSE129, {
  sit: pz129({ h: -.16, pit: .8, fl0: -.76, fl1: 0, fr0: -.76, fr1: 0, hl0: .77, hl1: -2.37, hl2: .77, hr0: .77, hr1: -2.37, hr2: .77, hla: .12, hra: .12, na: -1.12, hp: -.08, tb: -2.3, tz: .55, tc1: .5, tc2: .6, tz1: .9, tz2: .7 }),
  loaf: pz129({ h: -.15, fl0: 1.45, fl1: -1.5, fl2: -.3, fr0: 1.45, fr1: -1.5, fr2: -.3, hl0: 1.5, hl1: -2.7, hl2: 1.5, hr0: 1.5, hr1: -2.7, hr2: 1.5, na: -.75, hp: -.1, tb: -1.62, tz: .35, tc1: .1, tc2: 0, tz1: .55, tz2: .5 }),
  /* rolled onto the right hip, chest propped up, head high: the near front paw curled under, the other forward; the hind legs
     out to the side from under the belly with the knees bent and the feet turned back; the plume straight back on the floor */
  lounge: pz129({ h: -.125, pit: .1, rol: -.55, fl0: 1.25, fl1: -1.75, fl2: -1.1, fr0: 1.2, fr1: .2, fr2: .3, fra: .1,
    hl0: .95, hl1: -1.45, hl2: .35, hl3: -.4, hla: .95, hr0: .6, hr1: -1.1, hr2: .25, hr3: -.3, hra: -.35,
    na: -1.25, hp: -.05, tb: -1.6, tz: -.15, tc1: .02, tc2: .04, tz1: -.1, tz2: -.08 }),
  sprawl: pz129({ h: -.139, rol: -1.5, fl0: .95, fl1: .15, fr0: 1.2, fr1: .15, hl0: .75, hl1: -.9, hl2: .35, hr0: 1.05, hr1: -.9, hr2: .35, na: -1.35, hp: 0, hr: -1.3, tb: -1.62, tc1: .05, tc2: .05 }),
  eat: pz129({ h: -.085, pit: -.1, fl0: -1.0, fl1: .5, fr0: -1.0, fr1: .5, hl0: 1.35, hl1: -2.3, hl2: 1.2, hr0: 1.35, hr1: -2.3, hr2: 1.2, hla: .1, hra: .1, na: .5, hp: -1.05, tb: -1.5, tc1: 0, tc2: .03 }),
  crouch: pz129({ h: -.068, fl0: -1.05, fl1: .35, fr0: -1.05, fr1: .35, hl0: 1.15, hl1: -1.45, hl2: .35, hr0: 1.15, hr1: -1.45, hr2: .35, na: -1.25, hp: -.04, tb: -1.42, tc1: .02, tc2: .02, ep: .25 }),
  /* getting up: front legs out and the chest down, then one back leg stretched out behind */
  stretchF: pz129({ h: -.04, pit: -.34, fl0: 1.05, fl1: .1, fl2: .2, fr0: 1.1, fr1: .1, fr2: .2, hl0: .32, hl1: -.48, hl2: .12, hr0: .32, hr1: -.48, hr2: .12, na: .05, hp: -.06, tb: -2.55, tc1: .1, tc2: -.2, sh: .55 }),
  stretchR: pz129({ pit: .08, fl0: -.55, fl1: .1, fr0: -.55, fr1: .1, hl0: -.45, hl1: -.25, hl2: -.35, hl3: .55, hr0: .62, hr1: -.8, hr2: .1, na: -.3, hp: -.1, tb: -2.4, tc1: .1, tc2: -.25, sh: .3 }) });
const KEYS129 = Object.keys(POSE129.stand);
const REST129 = { sit: 1, groom: 1, loaf: 1, lounge: 1, sprawl: 1 };

/* the gait: lateral sequence (left hind, left fore, right hind, right fore) with Mantecas's low head and hooked plume */
function walk129(e, C, t, base, slow) {
  const Q = Object.assign({}, base), TAU = 6.2832, ph = C.ph, w = Math.min(1, C.sp / (.25 * C.s)), amp = .38 * w, P2 = [.25, .75, 0, .5], keys = [['fl', -1], ['fr', 1], ['hl', -1], ['hr', 1]];
  for (let i = 0; i < 4; i++) {
    const [k] = keys[i], ph2 = (ph + P2[i]) * TAU, sw = Math.sin(ph2) * amp, lift = Math.max(0, Math.cos(ph2)) * w;
    if (i < 2) { Q[k + '0'] += sw; Q[k + '1'] += sw * .55 - lift * .55; Q[k + '2'] -= lift * .6; }
    else { Q[k + '0'] += sw; Q[k + '1'] += sw * .4 - lift * .7; Q[k + '2'] += sw * .2 + lift * .2; Q[k + '3'] -= lift * .5; }
  }
  Q.h += Math.abs(Math.sin(ph * TAU)) * .005 * w; Q.rol += Math.sin(ph * TAU) * .035 * w; Q.wag += Math.sin(ph * TAU + .6) * .03 * w;
  Q.hp += Math.sin(ph * TAU * 2 + 1) * .02 * w; /* the head stays steady while the shoulders work under it */
  return Q;
}
/* the plume's own life, from the skeleton traced over IMG_2486: a slow wave of about 1.5 s runs up the tail. The base stays put;
   the top third swings from curled backward, through straight up, over into the forward question-mark hook and back, and
   the tip goes round a little to the side as it does, so it traces a loop rather than a flat swing */
function tail129(Q, t, C, k) {
  const w = 4.19 * t + C.seed; /* 2 pi / 1.5 s */
  Q.tb += Math.sin(w) * .05 * k; Q.tz += Math.sin(w + 1.57) * .05 * k;
  Q.tc1 += (.12 + .3 * Math.sin(w - .7)) * k; Q.tc2 += (-.25 + 1.1 * Math.sin(w - 1.4)) * k;
  Q.tz1 += Math.sin(w - .7 + 1.57) * .14 * k; Q.tz2 += Math.sin(w - 1.4 + 1.57) * .3 * k;
}
/* small grooming bouts on a sitting cat: lick the chest, lick a paw and wash the face, then a hind leg up */
function groom129(Q, t, C) {
  const c = (t + C.seed * 3) % 14, lap = Math.sin(t * 9.5) * .5 + .5;
  if (c < 4.5) { Q.na = -.55; Q.hp = -.95 + lap * .12; Q.hy = .15; Q.sh = Math.max(Q.sh, .7); }
  else if (c < 9.5) { const wash = c > 6.5, rub = Math.sin(t * 5.2) * .5 + .5; Q.fr0 = wash ? .95 + rub * .55 : .55; Q.fr1 = wash ? 1.75 - rub * .2 : 1.95; Q.fr2 = -1;
    Q.hy = wash ? -.35 : -.25; Q.hp = wash ? -.35 - rub * .3 : -.7 + lap * .1; Q.hr = wash ? -.3 * rub : -.15; Q.na = -1.0; Q.sh = Math.max(Q.sh, .75); Q.efR = wash ? .5 * rub : 0; }
  else { Q.hr0 = 2.6 - .8; Q.hr1 = 2.7 - .8; Q.hr2 = 2.7 - .8; Q.hra = .35; Q.pit = .62; Q.hy = .75; Q.na = -.45; Q.hp = -.9 + lap * .1; Q.sh = Math.max(Q.sh, .75); }
}

/* the face, for every cat: blinks, slow blinks at you, squints with peeks, dozing with the head sinking, and ear flicks */
function face129(e, C, t, dt, md, Q) {
  const F = C.f, cream = e.kind === 'cream' || e.coat111 === 'cream', rest = !!REST129[md], dP = Math.hypot(P.x - e.x, P.z - e.z);
  const asleep = !!C.asleep, watching = (e.K ? e.watch : true) && dP < 6 && md !== 'eat';
  let base = cream ? .42 : .08, sh = base;
  /* resting: awake, then a long squint with quick peeks, then (for a sleepy cat) a doze that ends with the eyes wide */
  if (rest && !asleep) {
    F.rt += dt; if (F.rt > F.rd) { F.rt = 0; F.rs = F.rs === 'awake' ? 'squint' : F.rs === 'squint' ? ((e.K?.sleepy || cream) && Math.random() < .7 ? 'doze' : 'awake') : 'awake'; F.rd = F.rs === 'awake' ? 8 + Math.random() * 12 : F.rs === 'squint' ? 7 + Math.random() * 7 : 2.5 + Math.random() * 1.5; F.pk = 1 + Math.random() * 2; }
    if (F.rs === 'squint') { F.pk -= dt; sh = .88; if (F.pk < 0) { sh = base; if (F.pk < -.35) F.pk = 1.5 + Math.random() * 2.5; } }
    else if (F.rs === 'doze') { const k = Math.min(1, F.rt / 2.3); sh = 1; Q.hp -= .3 * k * k; Q.na += .12 * k * k; if (F.rt > F.rd - .9) { sh = 0; Q.ep += .2; } }
  } else if (!rest) { F.rs = 'awake'; F.rt = 0; }
  if (asleep) sh = 1;
  /* blinks: quick ones every few seconds; slow ones when looking at you */
  if (!asleep) {
    F.nb -= dt; if (F.nb <= 0) { F.bt = 0; F.slow = watching && Math.random() < .55; F.nb = F.slow ? 5 + Math.random() * 5 : 4 + Math.random() * 5; }
    if (F.bt != null) { F.bt += dt; const b = F.bt;
      if (F.slow) { const c = b < .3 ? b / .3 : b < .65 ? 1 : b < 1.1 ? 1 - (b - .65) / .45 : -1; if (c >= 0) sh = Math.max(sh, base + (.78 - base) * c * c * (3 - 2 * c)); else F.bt = null; }
      else { const c = b < .06 ? b / .06 : b < .15 ? 1 - (b - .06) / .09 : -1; if (c >= 0) sh = Math.max(sh, base + (1 - base) * c); else F.bt = null; } }
  }
  /* an ear flick now and then: a short burst of quick flicks on one ear */
  F.ne -= dt; if (F.ne <= 0) { F.et = 0; F.es = Math.random() < .5 ? 'L' : 'R'; F.ne = 8 + Math.random() * 12; }
  if (F.et != null) { F.et += dt; if (F.et < .8) Q['et' + F.es] += Math.sin(F.et * 55) * .14 * (1 - F.et / .8); else F.et = null; }
  Q.sh = Math.max(Q.sh, sh);
  if (cream && md !== 'sprawl') Q.hr += -.14; /* his steady head tilt */
}

/* ---------- which pose each cat wants this frame ---------- */
function target129(e, C, md, t, dt) {
  let Q; const look = e.a111 && e.a111.headYaw;
  if (md === 'walk' || md === 'avoid') {
    /* his walk: shoulders lower than the rump, front legs a little more bent, the head hanging low and looking down ahead */
    Q = walk129(e, C, t, pz129(C.cream ? { pit: -.07, h: -.01, fl1: .2, fr1: .2, na: -.26, hp: -.36, tb: -2.95, tc1: 0, tc2: 0 } : { tb: -2.8, tc2: 0 }));
    tail129(Q, t, C, 1);
    if (md === 'avoid') { Q.tb = -2.25; Q.efL = Q.efR = .65; Q.hy = Math.sin(t * .9 + C.seed) > .4 ? (look ?? .8) : 0; }
  } else if (md === 'stand' || md === 'greet') {
    Q = pz129(C.cream ? { tb: -2.7, na: -.38 } : {}); Q.br = Math.sin(t * 1.6) * .006;
    if (md === 'greet') { Q.tb = -3.1; Q.tc1 = 0; Q.tc2 = -.75; Q.na = -.7; Q.hp = .3; Q.ep = .15; Q.hy = look ?? 0; tail129(Q, t, C, .4); }
    else { Q.hy = look ?? Math.sin(t * .37 + C.seed) * .35; tail129(Q, t, C, .6); }
  } else if (md === 'stalk' || md === 'freeze') {
    Q = walk129(e, C, t, POSE129.crouch); Q.tz2 += Math.sin(t * (md === 'freeze' ? 12 : 5)) * (md === 'freeze' ? .3 : .12);
  } else if (md === 'eat') {
    Q = pz129(POSE129.eat); Q.tz2 += Math.max(0, Math.sin(t * 1.3 + C.seed)) * Math.sin(t * 11) * .25; /* the tip flicks on the floor */
    /* every so often he lifts his head to chew and look round, then goes back down */
    const c = (t + C.seed * 5) % 9, up = c < 2.8 ? Math.sin(Math.min(1, c / 2.8) * Math.PI) : 0, u = Math.min(1, up * 1.6);
    Q.na += (-.75) * u; Q.hp += .8 * u; Q.hy = u * Math.sin(t * .8) * .5; Q.hp += Math.sin(t * 13) * .03 * (1 - u * .5);
  } else if (md === 'sit' || md === 'groom') {
    Q = pz129(POSE129.sit); Q.br = Math.sin(t * 1.4) * .008; Q.hy = look ?? Math.sin(t * .3 + C.seed) * .3;
    if (C.slouch) { Q.pit = 1.15; Q.fr0 = .5; Q.fr1 = 1.9; Q.na = -1.3; Q.hp = -.1; }
    if (md === 'groom') groom129(Q, t, C); else Q.tz2 += Math.sin(t * .7 + C.seed) * .15;
  } else if (md === 'loaf') { Q = pz129(POSE129.loaf); Q.br = Math.sin(t * 1.2) * .012; Q.hy = C.asleep ? 0 : look ?? Math.sin(t * .23 + C.seed) * .25; if (C.asleep) { Q.na = -.25; Q.hp = -.35; } }
  else if (md === 'lounge') { Q = pz129(POSE129.lounge); Q.br = Math.sin(t * 1.25) * .012; Q.hy = look ?? Math.sin(t * .21 + C.seed) * .3; Q.tz2 += Math.sin(t * .55 + C.seed) * .12; }
  else if (md === 'sprawl') { Q = pz129(POSE129.sprawl); Q.br = Math.sin(t * 1.1) * .014; }
  else if (POSE129[md]) Q = pz129(POSE129[md]);
  else Q = pz129({});
  /* being stroked: the head pushes up into the hand, eyes shut, ears flatten under it, the rump lifts as the hand goes over the
     haunches, and the tail goes straight up and quivers; a resting cat stays down but lifts its head into the hand */
  const pt = e.pet129;
  if (pt && pt.on) {
    const k = Math.min(1, pt.w || 0), u = pt.u || 0, nearHead = Math.max(0, 1 - u * 2.2), nearRump = sst111(.55, .9, u);
    Q.hp += (.28 * nearHead + .1) * k; Q.na += -.12 * nearHead * k; Q.hy *= 1 - k; Q.efL += .55 * nearHead * k; Q.efR += .55 * nearHead * k; Q.sh = Math.max(Q.sh, .9 * k);
    if (!REST129[md]) { Q.hl0 -= .14 * nearRump * k; Q.hr0 -= .14 * nearRump * k; Q.hl1 += .12 * nearRump * k; Q.hr1 += .12 * nearRump * k; Q.pit -= .05 * nearRump * k; Q.tb = Q.tb + (-3.12 - Q.tb) * k; Q.tc2 *= 1 - k * .7; Q.tz += Math.sin(t * 19) * .035 * k; }
    else Q.hp += .1 * k;
  }
  face129(e, C, t, dt, md, Q);
  return Q;
}

/* ---------- blending: each cat keeps the pose it is drawn in, and moves to a new one over a short time ---------- */
function plan129(C, from, to, stray) {
  const q = [], up = !REST129[from], rest = !!REST129[to];
  if (to === 'avoid' || to === 'stalk' || from === 'old') q.push([to, from === 'old' ? 0 : .3]);
  else if (up && rest) {
    if (to === 'sit' || to === 'groom') q.push([to, .55]);
    else { q.push(['sit', .55]); if (to === 'loaf') q.push(['loaf', 1.0]); else { q.push(['loaf', .9]); q.push([to, to === 'sprawl' ? 1.3 : 1.0]); } }
  } else if (!up && !rest) {
    if (from === 'lounge' || from === 'sprawl') q.push(['loaf', .8]);
    if (stray && to !== 'eat') { q.push(['stretchF', .9]); q.push(['stretchR', .6]); q.push([to, .45]); } else q.push([to, .6]);
  } else if (!up && rest) {
    if ((from === 'sit' || from === 'groom') && (to === 'lounge' || to === 'sprawl')) { q.push(['loaf', .9]); q.push([to, 1.0]); }
    else if ((from === 'lounge' || from === 'sprawl') && (to === 'sit' || to === 'groom')) { q.push(['loaf', .8]); q.push([to, .6]); }
    else q.push([to, .9]);
  } else q.push([to, from === 'eat' || to === 'eat' ? .8 : .35]);
  return q;
}
const ease129 = x => x * x * (3 - 2 * x);
function pose129(e, md, t) {
  const C = e.c129 || (e.c129 = { m: 'old', goal: null, q: [], tt: 0, du: 0, S: null, Q: null, lt: t, ph: Math.random(), sp: 0, px: e.x, pz: e.z, seed: Math.random() * 9, still: 0,
    f: { nb: 2 + Math.random() * 4, bt: null, slow: false, ne: 5 + Math.random() * 10, et: null, rs: 'awake', rt: 0, rd: 6 + Math.random() * 8, pk: 1 } });
  let dt = t - C.lt; C.lt = t; if (!(dt >= 0) || dt > .25) dt = dt > .25 ? .25 : 0;
  C.s = e.sz111 || (typeof size111 === 'function' && !e.K ? size111(e) : 1) || 1; C.cream = e.kind === 'cream' || e.coat111 === 'cream';
  /* the stride is measured from how far the cat really moved, so its feet keep up with the ground */
  const mv = Math.hypot(e.x - C.px, e.z - C.pz); C.px = e.x; C.pz = e.z;
  if (C.fakeSp) { C.sp = C.fakeSp; C.ph += C.fakeSp * dt / (.4 * C.s); } /* test-only: walking on the spot */
  else if (mv < .6 && dt > 0) { C.sp += (mv / dt - C.sp) * (1 - Math.exp(-dt * 6)); C.ph += mv / (.4 * C.s); } else if (dt > 0) C.sp *= .9;
  if (md !== C.goal) {
    const from = C.m === 'old' || !C.Q ? 'old' : C.m;
    C.goal = md; C.q = plan129(C, from, md, !!e.K); C.S = C.Q ? Object.assign({}, C.Q) : null; C.tt = 0; const n = C.q.shift(); C.m = n[0]; C.du = n[1];
  }
  C.tt += dt;
  while (C.tt >= C.du && C.q.length) { C.S = C.Q ? Object.assign({}, C.Q) : null; C.tt -= C.du; const n = C.q.shift(); C.m = n[0]; C.du = n[1]; }
  C.hold = e.K && (C.m === 'stretchF' || C.m === 'stretchR' || (C.m === 'loaf' && C.q.length && C.q[0][0] === 'stretchF'));
  const T = target129(e, C, C.m, t, dt), k = C.S && C.du > 0 ? ease129(Math.min(1, C.tt / C.du)) : 1;
  const Q = C.Q || (C.Q = {});
  for (const key of KEYS129) Q[key] = k >= 1 || !C.S ? T[key] : C.S[key] + (T[key] - C.S[key]) * k;
  return Q;
}

/* bend the plume: the curl and the sideways turn are spread smoothly round two points a third and two thirds of the way up */
const PLF129 = { n: 31, L: .31 };
function bendPlume129(X, c1, c2, z1, z2) {
  const n = PLF129.n, ds = PLF129.L / (n - 1), F = X.frames || (X.frames = new Float32Array(n * 12)), g = (s, m) => Math.exp(-((s - m) * (s - m)) / (2 * .035 * .035)) / (.035 * 2.5066);
  let R = [1, 0, 0, 0, 1, 0, 0, 0, 1], p = [0, .01, 0]; /* R columns: x axis, y axis, z axis */
  for (let i = 0; i < n; i++) {
    F.set(p, i * 12); F.set(R, i * 12 + 3);
    const s = i * ds, kx = (c1 * g(s, .1) + c2 * g(s, .2)) * ds, kz = (z1 * g(s, .1) + z2 * g(s, .2)) * ds;
    const cx = Math.cos(kx), sx = Math.sin(kx), cz = Math.cos(kz), sz = Math.sin(kz);
    /* R = R * Rx(kx) * Rz(kz) */
    let y = [R[3] * cx + R[6] * sx, R[4] * cx + R[7] * sx, R[5] * cx + R[8] * sx], z = [-R[3] * sx + R[6] * cx, -R[4] * sx + R[7] * cx, -R[5] * sx + R[8] * cx], x = [R[0], R[1], R[2]];
    const x2 = [x[0] * cz + y[0] * sz, x[1] * cz + y[1] * sz, x[2] * cz + y[2] * sz], y2 = [-x[0] * sz + y[0] * cz, -x[1] * sz + y[1] * cz, -x[2] * sz + y[2] * cz];
    R = [...x2, ...y2, ...z]; p = [p[0] - R[3] * ds, p[1] - R[4] * ds, p[2] - R[5] * ds];
  }
  const A = X.plumeRest, W = X.plumeWork;
  for (let v = 0; v < A.length; v += 12) {
    const yy = A[v + 1], sv = Math.max(0, Math.min(PLF129.L - 1e-6, .01 - yy)), fi = sv / ds, i = Math.floor(fi), o = i * 12, r = (fi - i) * ds, px = A[v], pz = A[v + 2], nx = A[v + 3], ny = A[v + 4], nz = A[v + 5];
    const Rx0 = F[o + 3], Rx1 = F[o + 4], Rx2 = F[o + 5], Ry0 = F[o + 6], Ry1 = F[o + 7], Ry2 = F[o + 8], Rz0 = F[o + 9], Rz1 = F[o + 10], Rz2 = F[o + 11];
    W[v] = F[o] + Rx0 * px + Rz0 * pz - Ry0 * r; W[v + 1] = F[o + 1] + Rx1 * px + Rz1 * pz - Ry1 * r; W[v + 2] = F[o + 2] + Rx2 * px + Rz2 * pz - Ry2 * r;
    W[v + 3] = Rx0 * nx + Ry0 * ny + Rz0 * nz; W[v + 4] = Rx1 * nx + Ry1 * ny + Rz1 * nz; W[v + 5] = Rx2 * nx + Ry2 * ny + Rz2 * nz;
    W[v + 6] = A[v + 6]; W[v + 7] = A[v + 7]; W[v + 8] = A[v + 8]; W[v + 9] = A[v + 9]; W[v + 10] = A[v + 10]; W[v + 11] = A[v + 11];
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, X.plumeMesh.b); gl.bufferData(gl.ARRAY_BUFFER, W, gl.DYNAMIC_DRAW);
  return X.plumeMesh;
}
/* ---------- drawing a cat from a pose, with the same meshes as before ---------- */
function limb129(B, at, segs, lens, net, ab, bz) { let T = mM(B, mT(at[0], at[1], at[2]), mRz(ab), mRx(net[0])); for (let i = 0; i < segs.length; i++) { if (i) T = mM(T, mT(0, -lens[i - 1], 0), mRx(net[i] - net[i - 1]), i === 1 && bz ? mRz(bz) : mT(0, 0, 0)); fd111(T, segs[i]); } return mM(T, mT(0, -lens[lens.length - 1], 0), mRx(-net[net.length - 1]), mRz(-ab - (bz || 0))); }
function drawCat129(e, B, t, md) {
  const Q = pose129(e, md, t), v = e.coat111 ?? (e.coat111 = Math.floor(hash111(e.x * 13 | 0, e.z * 7 | 0, 3) * CATCOAT111.length));
  /* the new one-piece body (055zb), once it has been built; the old pieces stand in until then */
  if (typeof catBody130 === 'function' && catBody130(e, B, Q, t, md, v, skyDay() < .3 ? 3.2 : md === 'stalk' || md === 'freeze' ? 2 : 1)) return;
  const M = catBuild111(v), X = cat129Mesh(v);
  const piv = (m, y, z, R) => mM(m, mT(0, y, z), R, mT(0, -y, -z));
  let body = mM(B, mT(0, Q.h, 0)); body = piv(body, .21, .15, mRx(Q.pit)); body = piv(body, .205, 0, mRz(Q.rol)); if (Q.wag) body = piv(body, .205, 0, mRy(Q.wag));
  const bodyB = Q.br ? piv(body, .2, 0, mS(1 + Q.br * .5, 1 + Q.br, 1)) : body;
  fd111(bodyB, M.body); if (X.pouch) fd111(mM(bodyB, mT(0, .132, .045)), X.pouch);
  for (const [k, sd] of [['fl', -1], ['fr', 1]]) {
    const n0 = Q[k + '0'], n1 = Q[k + '1'], ab = sd * Q[k + 'a'];
    fd111(mM(body, mT(sd * .03, .262 + Math.max(0, -(n0 + .34)) * .012, -.128), mRx(-.25 + (n0 + .34) * .4)), M.scap);
    /* Mantecas's front legs curve in: elbows a little out, the forearms angled in so the paws come close together, toes turned in */
    const bow = e.kind === 'cream' || e.coat111 === 'cream' ? 1 : 0;
    const end = limb129(body, [sd * .036, .214, -.135], [M.upperF, M.foreF], [.1, .105], [n0, n1], ab + sd * .12 * bow, -sd * .3 * bow); fd111(mM(end, mRy(sd * .3 * bow), mRx(Q[k + '2'])), M.paw);
  }
  for (const [k, sd] of [['hl', -1], ['hr', 1]]) {
    const n0 = Q[k + '0'], ab = sd * Q[k + 'a'];
    fd111(mM(body, mT(sd * .036, .205, .13), mRz(ab * .5), mRx(n0 * .5)), M.haunch);
    const end = limb129(body, [sd * .038, .222, .14], [M.thigh, M.shin, M.meta], [.09, .095, .065], [n0, Q[k + '1'], Q[k + '2']], ab); fd111(mM(end, mRx(Q[k + '3'])), M.paw);
  }
  /* the tail */
  const tl = e.young111 ? .7 : 1; let T = mM(body, mT(0, .222, .205), mRz(Q.tz), mRx(Q.tb));
  if (X.plumeMesh) fd111(tl < 1 ? mM(T, mS(1, tl, 1)) : T, bendPlume129(X, Q.tc1, Q.tc2, Q.tz1, Q.tz2));
  else { const n = M.tail.length; for (let i = 0; i < n; i++) { fd111(mM(T, mS(1, tl, 1)), M.tail[i]); const g = i < 2 ? 0 : i < 5 ? 0 : 1, f = i < 2 ? .15 : 1 / 3; T = mM(T, mT(0, -.033 * tl, 0), mRx((g ? Q.tc2 : Q.tc1) * f), mRz((g ? Q.tz2 : Q.tz1) * f)); } fd111(T, M.tip); }
  /* neck and head: the head is levelled against the body, then turned, tipped and tilted on its own */
  const N = mM(body, mT(0, .238, -.17), mRx(Q.na)); fd111(N, M.neck); if (M.ruff) fd111(mM(N, mT(0, .02, -.014)), M.ruff);
  const hk = e.young111 ? 1.3 : e.male111 ? 1.07 : 1;
  const Hd = mM(N, mT(0, .085, -.004), mRx(-Q.na), mRz(-Q.rol), mRx(-Q.pit), mRy(Q.hy), mRx(Q.hp), mRz(Q.hr), mT(0, .016, 0), mS(hk * (e.male111 ? 1.05 : 1), hk, hk)); fd111(Hd, M.head);
  fd111(mM(Hd, mT(0, -.03, -.036)), M.chin); fd111(mM(Hd, mT(0, -.0115, -.0605), mRx(.35)), M.nose);
  const shut = Math.max(0, Math.min(1, Q.sh)), dil = skyDay() < .3 ? 3.2 : md === 'stalk' || md === 'freeze' ? 2 : 1;
  for (const sd of [-1, 1]) {
    fd111(mM(Hd, mT(sd * .0115, -.0205, -.05)), M.pad); if (X.cheek) fd111(mM(Hd, mT(sd * .034, -.014, -.008)), X.cheek);
    const Ey = mM(Hd, mT(sd * .0195, .006, -.0385), mRy(-sd * .38)), op = Math.max(.06, 1 - shut * .95);
    fd111(mM(Ey, mT(0, 0, .0012)), M.lid); fd111(mM(Ey, mT(0, -.0093 * (1 - op) * .45, 0), mS(1, op, 1)), M.iris);
    if (shut < .72) fd111(mM(Ey, mT(0, -.0093 * (1 - op) * .45, -.0045), mS(dil, Math.max(.1, op), 1)), M.pupil);
    /* the upper lid comes down flat across the eye: heavy-lidded at rest */
    fd111(mM(Ey, mT(0, .0093 * op - .0093 * (1 - op) * .45 + .0058, -.0024)), X.lidUp);
    const flat = Math.min(1, sd < 0 ? Q.efL : Q.efR), tw = sd < 0 ? Q.etL : Q.etR, prick = Q.ep;
    fd111(mM(Hd, mT(sd * .024, .028, .006), mRz(-sd * (.32 + flat * .9 - prick * .3)), mRx(-.18 - prick + flat * .9 + tw)), M.ear);
    for (let w = 0; w < 4; w++) fd111(mM(Hd, mT(sd * .016, -.022 - w * .0018, -.052), mRz(-sd * (1.35 + w * .09)), mRx(-.15 + w * .05 + (Q.efL + Q.efR) * .1)), M.whisk);
  }
}

/* ---------- choosing the pose ---------- */
/* Jessie's strays: what the old pose chooser decided, read into the new poses */
{ const old = strayPose111; strayPose111 = function (a) {
  const r = old.apply(this, arguments);
  try {
    if (a.K.species !== 'cat') return r;
    const A = a111(a), gs = a.gaitSpeed111 ?? a.sp ?? 0, still = gs < .05, dP = Math.hypot(P.x - a.x, P.z - a.z), C = a.c129;
    let md = A.mode;
    if (a.dead || md === 'arch') md = 'old';
    else if (!still) md = a.st === 'avoid' ? 'avoid' : gs > 2 ? 'old' : md === 'stalk' ? 'stalk' : 'walk';
    else if (md === 'walk') md = a.watch && dP < 3.5 && (a.st === 'follow' || a.st === 'idle') ? 'greet' : 'stand';
    else if (md === 'sprawl') md = a.st === 'sleep' ? 'sprawl' : 'lounge'; /* awake, a sprawling cat lies propped up on one hip */
    else if (md === 'slouch') md = 'sit';
    if (C) { C.slouch = A.mode === 'slouch'; C.asleep = a.st === 'sleep' && !!a.arrived && !!REST129[md]; }
    if (a.pet129 && a.pet129.on && (md === 'walk' || md === 'avoid' || md === 'greet')) md = 'stand';
    a.m129 = md;
  } catch (err) { CAT129.err = String(err && err.message || err); }
  return r; }; }
/* the ship cats and adopted cats: sit after a few seconds standing still, then lie down in a loaf */
function entMode129(e) {
  const A = a111(e), sp = A.sp || 0, C = e.c129, md = A.mode;
  if (md === 'walk' || md === 'sit' || md === 'sniff') {
    if (sp > 2) return 'old';
    if (sp > .05) { if (C) C.still = 0; return 'walk'; }
    if (e.pet129 && e.pet129.on) return 'stand';
    const s = C ? C.still : 0; return s > 14 ? 'loaf' : s > 3.5 ? 'sit' : 'stand';
  }
  if (md === 'eat' || md === 'stalk' || md === 'freeze') return md;
  return 'old';
}
{ const old = drawCat111; drawCat111 = function (e, B, down, t) {
  if (!CAT129.on) return old.apply(this, arguments);
  try {
    let md = down ? 'old' : e.K ? (e.m129 || 'old') : entMode129(e); const f = CAT129.force[e.K ? e.K.name : e.type]; if (f && !down) md = f;
    if (md !== 'old') { if (!e.K && e.c129) { const dt = Math.min(.25, Math.max(0, t - e.c129.lt)); e.c129.still = md === 'walk' ? 0 : e.c129.still + dt; } drawCat129(e, B, t, md); return; }
    if (e.c129) { e.c129.m = 'old'; e.c129.goal = 'old'; e.c129.Q = null; }
  } catch (err) { CAT129.err = String(err && err.stack || err).slice(0, 300); CAT129.on = false; }
  return old.apply(this, arguments); }; }
/* a stray getting up holds its place while it stretches */
{ const old = strayTick107; strayTick107 = function () {
  const hold = []; try { if (typeof STRAY107 !== 'undefined') for (const a of STRAY107.list) if (a.c129 && a.c129.hold && !a.hold111) hold.push([a, a.x, a.y, a.z, a.yaw]); } catch (_) { }
  const r = old.apply(this, arguments);
  for (const [a, x, y, z, yaw] of hold) { a.x = x; a.y = y; a.z = z; a.yaw = yaw; }
  return r; }; }
window.__cats129 = { err: () => CAT129.err, on: v => { CAT129.on = v !== false; }, force: (name, mode) => { if (mode) CAT129.force[name] = mode; else delete CAT129.force[name]; return Object.assign({}, CAT129.force); },
  walk: (name, sp) => { const a = STRAY107.list.find(q => q.K.name === name); if (a && a.c129) a.c129.fakeSp = sp || 0; return !!(a && a.c129); },
  pet: (name, u, w) => { const a = STRAY107.list.find(q => q.K.name === name); if (!a) return null; a.pet129 = w ? { on: true, u, w } : null; return true; },
  state: name => { const a = typeof STRAY107 !== 'undefined' && STRAY107.list.find(q => q.K.name === name); const C = a && a.c129; return C ? { m: C.m, goal: C.goal, q: C.q.map(x => x[0]), sh: C.Q && +C.Q.sh.toFixed(2), rs: C.f.rs, m129: a.m129 } : null; } };
/* ===================== [CATS FROM LIFE v1.12.29] END ===================== */
