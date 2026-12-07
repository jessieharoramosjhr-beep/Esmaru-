/* ===================== [STRAYS REDRAWN v1.11] BEGIN (owner lead) · Jessie's four strays, sculpted and furred from her photos =====================
   Jessie (7 Dec 2026): "Improve animations for the strays too", with photos of Mantecas, Cheto, Sofia and Lolo, and "notice how they're
   not much bigger than the Little Caesars box" (a 14 inch box, about 36 cm across). So, at real size (1 unit = 1 metre):
   - Mantecas: an old, heavy cream longhair. Thick ruff, fluffy britches, a plumed tail; eyes usually half shut. Loafs, sprawls,
     and sits splay-legged with one hind leg up to groom.
   - Cheto: a slim young orange mackerel tabby, ringed tail, small white patch low on the belly. Sleeps stretched on his side,
     sits slouched back on his haunches with a paw up, and does the sideways play-arch with his tail in an upside-down U.
   - Sofia: a small shaggy grey terrier (about 25 cm at the shoulder): salt-and-pepper coat with lighter tips, dark face and ears,
     a beard and brows, folded ears, coat hanging in a skirt that hides most of her legs. No tail shows.
   - Lolo: a tiny cream dog (about 21 cm at the shoulder, body no longer than the box), Chihuahua and Pomeranian build: apple-domed
     head, short muzzle, big round dark eyes, very big upright fringed ears, fine legs, a plumed tail curled up over the back;
     tongue out when he is happy. Sleeps curled in a ring.
   claudeA owns the strays' behaviour (027, [LIFE v107]); this only replaces how they are drawn and posed, using the same states.
   If the fur shader cannot run, the old painted figures still draw. */
const STRAYD111 = { on: true, err: null };
/* ---------- the dogs' bodies ---------- */
const DOGCOAT111 = {
  grey: { base: [.4, .385, .37], tip: [.72, .7, .66], dark: [.15, .14, .14], low: [.3, .26, .22], belly: [.52, .5, .47], nose: [.05, .045, .045], eye: [.06, .045, .04], inner: [.4, .32, .3] },
  blonde: { base: [.93, .86, .72], tip: [.98, .95, .88], dark: [.8, .62, .42], low: [.88, .72, .52], belly: [.97, .93, .85], nose: [.42, .26, .22], eye: [.035, .03, .03], inner: [.86, .66, .58] } };
function dogCol111(C, part) {
  return (p, n, u, a, al) => {
    const nz = noise111(p[0] * 70, p[1] * 70, p[2] * 70), gr = hash111(p[0] * 700 | 0, p[1] * 700 | 0, p[2] * 700 | 0);
    let c = mix111(C.belly, C.base, sst111(-.6, .1, n[1]));
    if (C === DOGCOAT111.grey) { c = mix111(c, gr > .55 ? C.tip : C.dark, gr > .55 ? .45 : gr < .18 ? .5 : 0); /* salt and pepper */
      if (part === 'head' || part === 'ear') c = mix111(c, C.dark, part === 'ear' ? .75 : sst111(-.01, -.05, p[2]) * .6);
      if (part === 'leg' || part === 'paw') c = mix111(c, C.low, .5); }
    else { if (part === 'ear') c = mix111(C.dark, C.inner, n[2] < -.3 ? .8 : 0); if (part === 'leg' || part === 'paw' || part === 'tail') c = mix111(c, C.low, .45); if (part === 'body') c = mix111(c, C.low, sst111(.5, .95, n[1]) * .35); }
    return mul111(c, .92 + .16 * nz);
  };
}
/* hanging strands of coat (Sofia's skirt, beard and brows; Lolo's ear fringe and ruff) */
function strand111(V, x, y, z, dx, dy, dz, r, colF) { loft111(V, [{ t: y, rx: r, rz: r, cx: x, cz: z }, { t: y + dy * .5, rx: r * .7, rz: r * .7, cx: x + dx * .55, cz: z + dz * .55 }, { t: y + dy, rx: r * .15, rz: r * .15, cx: x + dx, cz: z + dz }], 'y', 5, colF, 0, 1); }
function dogBuild111(kind) {
  if (FUR111.M['dog' + kind]) return FUR111.M['dog' + kind];
  const C = DOGCOAT111[kind], shag = kind === 'grey', M = { _x: 'dog', C, shag }, col = part => dogCol111(C, part), rnd = (i, k) => hash111(i, k, kind.length * 7);
  /* torso: forward is -z. Lolo 26 cm long, Sofia 30 cm; chest deeper than the loin */
  const L = shag ? .15 : .13, cy = shag ? .175 : .165, rx = shag ? .07 : .052, ry = shag ? .078 : .062;
  M.L = L; M.cy = cy;
  M.body = part111(V => {
    loft111(V, [{ t: -L - .01, rx: rx * .35, ry: ry * .4, cy: cy + .01 }, { t: -L + .02, rx: rx * .9, ry: ry * 1.02, cy, bot: 1.12 }, { t: -L * .45, rx, ry: ry * 1.05, cy, bot: 1.15 }, { t: 0, rx: rx * .92, ry: ry * .9, cy: cy + .004, bot: .95 }, { t: L * .5, rx: rx * .9, ry: ry * .85, cy: cy + .006 }, { t: L - .015, rx: rx * .8, ry: ry * .8, cy: cy + .004 }, { t: L + .012, rx: rx * .35, ry: ry * .4, cy: cy + .004 }], 'z', 24, col('body'), 0, 3);
    if (shag) for (let i = 0; i < 70; i++) { const z = -L + .01 + rnd(i, 1) * (2 * L - .02), side = rnd(i, 2) < .5 ? -1 : 1, ang = -.2 - rnd(i, 3) * 1.2, x = side * Math.cos(ang) * rx * .95, y = cy + Math.sin(ang) * ry * .95; strand111(V, x, y, z, side * (.008 + rnd(i, 4) * .012), -(.05 + rnd(i, 5) * .045), (rnd(i, 6) - .5) * .02, .009, col('body')); }
    else for (let i = 0; i < 26; i++) { const z = -L + rnd(i, 1) * .1, side = rnd(i, 2) < .5 ? -1 : 1, ang = -.9 + rnd(i, 3) * 1.4; strand111(V, side * Math.cos(ang) * rx * .9, cy + Math.sin(ang) * ry * .9, z, side * .012, -.025 - rnd(i, 4) * .02, -.01, .007, col('body')); } /* Lolo's chest ruff */
  });
  M.neck = part111(V => loft111(V, [{ t: -.01, rx: rx * .7, rz: rx * .8 }, { t: .03, rx: rx * .58, rz: rx * .62 }, { t: .055, rx: rx * .5, rz: rx * .55 }], 'y', 14, col('body'), 0, 3));
  /* head: Lolo's round apple dome and short muzzle; Sofia's flatter skull, longer muzzle, beard and brows */
  const hr = shag ? .043 : .04, mz = shag ? .042 : .026;
  M.head = part111(V => {
    loft111(V, [{ t: hr * .9, rx: hr * .4, ry: hr * .4, cy: .004 }, { t: hr * .6, rx: hr * .9, ry: hr * (shag ? .85 : 1), cy: .004 }, { t: 0, rx: hr, ry: hr * (shag ? .9 : 1.05), cy: .006 }, { t: -hr * .6, rx: hr * .85, ry: hr * .8, cy: 0 }, { t: -hr * .9, rx: hr * .55, ry: hr * .5, cy: -.012 }, { t: -hr * .9 - mz * .6, rx: hr * .42, ry: hr * .38, cy: -.016 }, { t: -hr * .9 - mz, rx: hr * .3, ry: hr * .3, cy: -.017 }, { t: -hr * .9 - mz - .004, rx: hr * .08, ry: hr * .08, cy: -.017 }], 'z', 20, col('head'), 0, 3);
    if (shag) { for (let i = 0; i < 26; i++) { const a = (rnd(i, 7) - .5) * 2.2, z = -hr * .9 - mz * (.2 + rnd(i, 8) * .75); strand111(V, Math.sin(a) * hr * .36, -.02 - Math.cos(a) * hr * .2, z, Math.sin(a) * .008, -(.025 + rnd(i, 9) * .02), -.006, .006, col('head')); } /* beard */
      for (let i = 0; i < 14; i++) { const sd = i % 2 ? 1 : -1; strand111(V, sd * (.012 + rnd(i, 10) * .014), .022, -hr * .7, sd * .006, -.012, -.022, .005, col('head')); } /* brows falling over the eyes */
      for (let i = 0; i < 20; i++) { const a = rnd(i, 11) * 6.28; strand111(V, Math.cos(a) * hr * .8, Math.sin(a) * hr * .6 + .01, hr * (rnd(i, 12) - .4), Math.cos(a) * .01, -.02, .005, .006, col('head')); } }
  });
  M.nose = part111(V => ell111(V, [0, 0, 0], [.009, .007, .006], 10, 6, () => [...C.nose, 3], 3));
  M.eye = part111(V => ell111(V, [0, 0, 0], shag ? [.0075, .0075, .006] : [.0105, .0105, .009], 12, 8, () => [...C.eye, 3], 3));
  M.tongue = part111(V => ell111(V, [0, -.012, 0], [.009, .014, .003], 10, 6, () => [.86, .42, .46, 3], 3));
  M.ear = part111(V => {
    if (shag) { loft111(V, [{ t: 0, rx: .016, rz: .006 }, { t: -.018, rx: .019, rz: .005, cz: -.006 }, { t: -.034, rx: .013, rz: .004, cz: -.01 }, { t: -.04, rx: .003, rz: .002, cz: -.011 }], 'y', 12, col('ear'), 0, 3); for (let i = 0; i < 8; i++) strand111(V, (rnd(i, 13) - .5) * .026, -.03, -.008, (rnd(i, 14) - .5) * .01, -.02, -.004, .004, col('ear')); }
    else { loft111(V, [{ t: 0, rx: .02, rz: .005 }, { t: .02, rx: .021, rz: .004, cz: -.002 }, { t: .042, rx: .013, rz: .003, cz: -.003 }, { t: .06, rx: .004, rz: .002, cz: -.003 }, { t: .064, rx: .0005, rz: .0005, cz: -.003 }], 'y', 14, (p, n) => [...(n[2] < -.3 && Math.abs(p[0]) < .015 * (1 - p[1] / .064) ? C.inner : C.dark), 2], 2, 3);
      for (let i = 0; i < 10; i++) { const sd = i % 2 ? 1 : -1, y = .008 + rnd(i, 15) * .04; strand111(V, sd * .016 * (1 - y / .066), y, 0, sd * .016, -.004, .004, .0035, () => C.tip); } } /* the fringe on Lolo's ears */
  });
  const lg = shag ? 1 : .8; /* Lolo's fine legs */
  M.upper = part111(V => loft111(V, [{ t: .015, rx: .019 * lg, rz: .024 * lg }, { t: -.03, rx: .014 * lg, rz: .016 * lg }, { t: -.06, rx: .011 * lg, rz: .012 * lg }], 'y', 12, col('leg'), 0, 3));
  M.fore = part111(V => loft111(V, [{ t: .005, rx: .011 * lg, rz: .012 * lg }, { t: -.065, rx: .008 * lg, rz: .009 * lg }], 'y', 10, col('leg'), 0, 2));
  M.thigh = part111(V => loft111(V, [{ t: .02, rx: .024 * lg, rz: .034 * lg, back: 1.2 }, { t: -.03, rx: .019 * lg, rz: .026 * lg }, { t: -.058, rx: .012 * lg, rz: .013 * lg }], 'y', 12, col('leg'), 0, 3));
  M.shin = part111(V => loft111(V, [{ t: .004, rx: .011 * lg, rz: .012 * lg }, { t: -.062, rx: .007 * lg, rz: .008 * lg }], 'y', 10, col('leg'), 0, 2));
  M.meta = part111(V => loft111(V, [{ t: .004, rx: .008 * lg, rz: .009 * lg }, { t: -.04, rx: .007 * lg, rz: .008 * lg }], 'y', 8, col('leg'), 0, 2));
  M.paw = part111(V => { ell111(V, [0, .006, -.006], [.012 * lg, .008, .015 * lg], 10, 6, col('paw'), 0); if (shag) for (let i = 0; i < 6; i++) strand111(V, (rnd(i, 16) - .5) * .02, .03, (rnd(i, 17) - .5) * .02, (rnd(i, 18) - .5) * .01, -.025, -.006, .006, col('leg')); });
  M.tail = []; if (!shag) for (let i = 0; i < 6; i++) { const r = .014 - i * .0012; LOFTK111 = 1.9; try { M.tail.push(part111(V => { loft111(V, [{ t: .003, rx: r, rz: r }, { t: -.026, rx: r - .0012, rz: r - .0012 }], 'y', 10, col('tail'), 0, 2); })); } finally { LOFTK111 = 1; } }
  M.stub = part111(V => ell111(V, [0, 0, 0], [.02, .02, .022], 10, 6, col('body'), 0));
  return FUR111.M['dog' + kind] = M;
}
/* posing: walk/trot (diagonal pairs), stand (panting, head tilts), sit, lie (sphinx), sleep (Lolo curled in a ring, Sofia flat out),
   play (play-bow and bounce), down (dead) */
function drawDog111(e, B, t) {
  const M = dogBuild111(e.kind), A = a111(e), TAU = 6.2832, mode = A.mode, sp = A.sp || 0, ph = A.ph || 0, walk = Math.min(1, sp / .5), trot = sp > .7;
  const L = M.L, cy = M.cy, wag = e.wag || 0, happy = e.happy111 || 0;
  const sit = mode === 'sit', lie = mode === 'lie', curl = mode === 'curl', flat = mode === 'flat' || mode === 'down', play = mode === 'play';
  const breath = Math.sin(t * (happy > .5 ? 9 : 1.7)) * (happy > .5 ? .012 : .008);
  let body = B;
  if (sit) body = mM(B, mT(0, -.1, 0), mT(0, cy, L * .8), mRx(.75), mT(0, -cy, -L * .8));
  else if (lie) body = mM(B, mT(0, -cy + .06, 0));
  else if (curl) body = mM(B, mT(0, -cy + .055, 0), mRy(.5), mRz(.25));
  else if (flat) body = mM(B, mT(0, .062, 0), mRz(1.5 * (e.side111 || 1)), mT(0, -cy, 0));
  else if (play) { const bounce = Math.max(0, Math.sin(t * 7)); body = mM(B, mT(0, bounce * .05 - .02, 0), mRx(-.38 + bounce * .2)); }
  else body = mM(B, mT(0, Math.abs(Math.sin(ph * TAU)) * .008 * walk, 0), mRz(Math.sin(ph * TAU) * .03 * walk));
  fd111(mM(body, mS(1, 1 + breath, 1 + breath * .5)), M.body);
  /* legs: a trot moves diagonal pairs together */
  const P2 = [0, .5, .5, 0], amp = (trot ? .7 : .45) * walk;
  for (let i = 0; i < 4; i++) {
    const front = i < 2, sd = i % 2 ? 1 : -1, ph2 = (ph + P2[i]) * TAU, swing = Math.sin(ph2) * amp, lift = Math.max(0, Math.cos(ph2)) * walk;
    if (front) { let n0 = -.15 + swing, n1 = .05 + swing * .4 - lift * .6;
      if (sit) { n0 = -.75; n1 = 0; } if (lie) { n0 = 1.5; n1 = 0; } if (curl) { n0 = 1.3; n1 = -1.6; } if (flat) { n0 = .7; n1 = .2; } if (play) { n0 = 1.1 + Math.sin(t * 7 + sd) * .2; n1 = .2; }
      const end = limb111(body, [sd * (M.shag ? .03 : .024), cy - .02, -L + .03], [M.upper, M.fore], [.06, .065], [n0, n1]); fd111(mM(end, mRx(-lift * .5 + (lie ? -1.5 : 0))), M.paw); }
    else { let n0 = .35 + swing, n1 = -.6 + swing * .3 - lift * .6, n2 = .25;
      if (sit) { n0 = 1.57 - .75; n1 = -1.57 - .75; n2 = 1.57 - .75; } if (lie || curl) { n0 = 1.5; n1 = -2.7; n2 = 1.5; } if (flat) { n0 = .5; n1 = -.6; n2 = .2; } if (play) { n0 = .25; n1 = -.5; n2 = .2; }
      const end = limb111(body, [sd * (M.shag ? .034 : .026), cy - .01, L - .03], [M.thigh, M.shin, M.meta], [.058, .062, .04], [n0, n1, n2]); fd111(mM(end, mRx(-lift * .4)), M.paw); }
  }
  /* tail: Lolo's plume curls up and over the back, wagging; Sofia shows no tail */
  if (M.tail.length) { const wg = Math.sin(wag) * (play || happy > .5 ? .55 : .2);
    let T = mM(body, mT(0, cy + .03, L + .005), mRx(curl ? -1.4 : -.25), mRz(wg)); for (let i = 0; i < M.tail.length; i++) { fd111(T, M.tail[i]); T = mM(T, mT(0, -.026, 0), mRx(curl ? 0 : .5), mRz(curl ? .35 : wg * .2)); } }
  else fd111(mM(body, mT(0, cy + .03, L + .01)), M.stub);
  /* neck and head */
  const na = sit ? -1.1 : lie ? -.75 : curl ? -.2 : flat ? -1.45 : play ? -.35 : -.8 + Math.sin(ph * TAU * 2) * .04 * walk;
  const N = mM(body, mT(0, cy + .02, -L + .01), mRx(na)); fd111(N, M.neck);
  const tilt = (mode === 'stand' && Math.sin(t * .5 + (e.seed111 || 0)) > .75) ? .35 : 0, look = curl ? 1.9 : A.headYaw || 0;
  const Hd = mM(N, mT(0, .055, -.008), mRy(look), mRx(-na - (curl ? .4 : 0)), mRz(tilt), mT(0, .01, 0)); fd111(Hd, M.head);
  const hr = M.shag ? .043 : .04, mz = M.shag ? .042 : .026, nzz = -hr * .9 - mz;
  fd111(mM(Hd, mT(0, -.012, nzz + .002)), M.nose);
  if (happy > .5 && !curl && !flat && mode !== 'down') fd111(mM(Hd, mT(0, -.026, nzz + .012), mRx(.3 + breath * 6)), M.tongue); /* panting, tongue out */
  const shut = e.shut111 || 0;
  for (const sd of [-1, 1]) {
    fd111(mM(Hd, mT(sd * hr * .5, .008, -hr * .78), mS(1, Math.max(.08, 1 - shut * .95), 1)), M.eye);
    if (M.shag) fd111(mM(Hd, mT(sd * hr * .72, .022, .002), mRz(-sd * .5), mRx(.25 + (play ? Math.sin(t * 7) * .2 : 0))), M.ear);
    else { const back = curl || flat ? 1.1 : mode === 'avoid' ? .7 : 0, tw = Math.sin(t * 1.3 + sd * 2) > .9 ? .2 : 0; fd111(mM(Hd, mT(sd * hr * .62, hr * .7, .006), mRz(-sd * (.42 + back * .3)), mRx(-.08 + back + tw)), M.ear); }
  }
}
/* ---------- states from claudeA's stray behaviour to poses ---------- */
function strayPose111(a) {
  const A = a111(a), cat = a.K.species === 'cat', st = a.arrived && a.restPose ? a.restPose : a.st, gs = a.gaitSpeed111 ?? a.sp ?? 0, still = gs < .05;
  A.sp = gs; A.ph = (a.ph || 0) / 6.2832 * (cat ? 1 : 1.2); a.seed111 ??= Math.random() * 9;
  const t = performance.now() / 1000, dP = Math.hypot(P.x - a.x, P.z - a.z);
  a.breath111 = true; a.shut111 = a.kind === 'cream' ? .5 : 0; a.happy111 = 0;
  if (a.dead) { A.mode = cat ? 'sprawl' : 'flat'; a.shut111 = 1; return; }
  const asleep = a.st === 'sleep' && a.arrived;
  if (cat) {
    a.sz111 = a.kind === 'cream' ? 1.08 : .86; /* Mantecas about 53 cm nose to tail base (fur makes him look half again as broad), Cheto about 42 cm; the model is 49 cm at 1 */ a.coat111 = a.kind;
    if (!still) { A.mode = 'walk'; if (a.K.prowl && a.st === 'follow' && gs < .5) A.mode = 'stalk'; }
    else if (st === 'sprawl' || (asleep && a.restPose === 'sprawl')) { A.mode = 'sprawl'; a.side111 = a.kind === 'cream' ? -1 : 1; }
    else if (st === 'loaf' || asleep) A.mode = 'loaf';
    else if (a.eating) A.mode = 'eat';
    else if (st === 'sit') A.mode = a.kind === 'cream' ? (Math.sin(t * .21 + a.seed111) > .35 ? 'groom' : 'sit') : (Math.sin(t * .17 + a.seed111) > .5 ? 'slouch' : 'sit');
    else if (a.kind === 'tabby' && a.watch && dP < 3.2 && Math.sin(t * .4 + a.seed111) > .6) { A.mode = 'arch'; A.headYaw = .9; } /* the sideways play-arch */
    else A.mode = 'walk';
    if (asleep || ((st === 'sprawl' || st === 'loaf') && a.K.sleepy)) a.shut111 = 1; else if (st === 'loaf' || st === 'sprawl') a.shut111 = Math.max(a.shut111, .6);
    if (A.mode !== 'arch' && A.mode !== 'groom') A.headYaw = a.watch && dP < 10 ? headTo111(a) : null;
    if (A.mode === 'sprawl' || (A.mode === 'loaf' && a.shut111 > .9)) A.headYaw = null;
  } else {
    a.sz111 = 1; a.happy111 = dP < 5 || a.st === 'play' || a.st === 'follow' ? 1 : 0;
    if (a.st === 'play') A.mode = a.closeP != null && a.closeP < .8 ? 'stand' : (Math.sin(t * 1.3 + a.seed111) > 0 ? 'play' : 'stand');
    else if (!still) A.mode = 'walk';
    else if (asleep || st === 'sprawl') { A.mode = a.kind === 'blonde' ? 'curl' : 'flat'; a.side111 = 1; a.shut111 = 1; a.happy111 = 0; }
    else if (st === 'loaf') A.mode = 'lie';
    else if (st === 'sit') A.mode = 'sit';
    else A.mode = 'stand';
    if (A.mode === 'play' || !still) a.happy111 = 1;
    A.headYaw = a.watch && dP < 10 && A.mode !== 'curl' ? headTo111(a) : 0;
  }
}
function headTo111(a) { let h = Math.atan2(-(P.x - a.x), -(P.z - a.z)) - a.yaw; while (h > Math.PI) h -= 6.2832; while (h < -Math.PI) h += 6.2832; return Math.max(-1, Math.min(1, h)); }
function drawStrays111() {
  if (!STRAYD111.on || typeof STRAY107 === 'undefined' || !STRAY107.list.length || IN.on || !furProg111()) return false;
  const t = performance.now() / 1000; let began = false;
  try {
    for (const a of STRAY107.list) {
      if (a.gone) continue; const dx = a.x - camEx, dz = a.z - camEz; if (dx * dx + dz * dz > 70 * 70 || !frusSphere(a.x, a.y + .3, a.z, 1)) continue;
      strayPose111(a);
      if (!furBegin111(a)) return false; began = true;
      const s = a.sz111 || 1, B = mM(mT(a.x, a.y, a.z), mRy(a.yaw), mS(s, s, s));
      try { softShadow?.(a.x, a.y, a.z, .2 * s, .3 * s); } catch (_) { }
      if (a.K.species === 'cat') drawCat111(a, B, false, t); else drawDog111(a, B, t);
    }
  } catch (err) { STRAYD111.err = String(err && err.message || err); STRAYD111.on = false; }
  finally { if (began) restoreProgE(); }
  return STRAYD111.on;
}
/* draw them in the creature pass, and keep only the dish and the tug rag from the old figures */
{ const old = drawProps; drawProps = function () { try { STRAYD111.drew = drawStrays111(); } catch (_) { STRAYD111.drew = false; } return old.apply(this, arguments); }; }
{ const old = strayDraw107; strayDraw107 = function () {
  if (!STRAYD111.drew) return old.apply(this, arguments);
  const b = STRAY107.bowl; if (b) { const dx = b.x - camEx, dz = b.z - camEz; if (dx * dx + dz * dz < 3600) { const sf = sunFrac(Math.floor(b.x), Math.floor(b.y + 1), Math.floor(b.z)); ibAdd('ell81', b.x, b.y + .04, b.z, 0, .2, .045, .2, .62, .36, .24, 1, 0, sf, 0); ibAdd('ell81', b.x, b.y + .075, b.z, 0, .15, .012, .15, .42, .3, .18, 1, 0, sf, 0); } }
  for (const a of STRAY107.list) if (a.st === 'play' && a.kind === 'grey' && a.mate && a.closeP < .8 && !a.gone) { const m = a.mate, t = performance.now() / 1000, mx = (a.x + m.x) / 2 + Math.sin(t * 14) * .03, mz = (a.z + m.z) / 2, sf = sunFrac(Math.floor(a.x), Math.floor(a.y + 1), Math.floor(a.z)); ibAdd('ell81', mx, a.y + .2, mz, a.yaw, .05, .03, .12, .82, .8, .74, 1, 0, sf, 0); }
}; }
window.__strays111 = { clear: () => { /* move the player to open, flat ground with nothing growing close by (for close-ups) */
    for (let r = 6; r < 80; r += 3) for (let k = 0; k < 16; k++) { const a = k * .3927, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, y = surfaceY(x, z); if (!(y > SEA + .5) || steep111(x, z)) continue;
      let ok = true; try { for (const f of floraPlan119()) if (Math.abs(f.x - x) < 5 && Math.abs(f.z - z) < 5) { ok = false; break; } for (const t of treeCanopies) if (Math.abs(t.x - x) < 7 && Math.abs(t.z - z) < 7) { ok = false; break; } } catch (_) {} if (!ok) continue;
      for (const q of props) { if (Math.hypot((q.cx ?? q.x) - x, (q.cz ?? q.z) - z) < 7) { ok = false; break; } } if (!ok) continue;
      for (let dx = -3; dx <= 3 && ok; dx++) for (let dz = -3; dz <= 3; dz++) { const X = Math.floor(x) + dx, Z = Math.floor(z) + dz, g = groundY(X, Z); if (get(X, g + 1, Z) !== AIR || Math.abs(g - groundY(Math.floor(x), Math.floor(z))) > 1) { ok = false; break; } } if (!ok) continue;
      P.x = x; P.z = z; P.y = y + .05; return [x, y, z]; } return null; }, where: name => { const a = STRAY107.list.find(q => q.K.name === name); if (!a) return null; const m = mVP, p = [a.x, a.y + .12, a.z], o = [0, 1, 3].map(r => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); return [o[0] / o[2] * .5 + .5, .5 - o[1] / o[2] * .5]; }, list: () => (typeof STRAY107 === 'undefined' ? [] : STRAY107.list.map(a => a.K.name + ':' + a.st + ':' + (a.a111?.mode || '') + '@' + Math.hypot(a.x - P.x, a.z - P.z).toFixed(1))), err: () => STRAYD111.err, drew: () => !!STRAYD111.drew,
  pose: (name, st, rest) => { const a = STRAY107.list.find(q => q.K.name === name); if (!a) return null; a.st = st; a.t = 999; a.arrived = !!rest; a.restPose = rest || null; a.sp = 0; a.gaitSpeed111 = 0; a.hold111 = { st, rest: rest || null, x: a.x, y: a.y, z: a.z, yaw: a.yaw }; return true; },
  free: () => { for (const a of STRAY107.list) { if (a.hold111) { a.x += 9; a.z += 9; a.y = surfaceY(a.x, a.z); } delete a.hold111; } }, /* the last one held is sent off out of the next shot */
  bring: (name, fwd, side) => { const a = STRAY107.list.find(q => q.K.name === name); if (!a) return null; let fx = P.x - camEx, fz = P.z - camEz; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; const d = fwd < 0 ? l - fwd : fwd < 1 ? fwd * l : fwd; a.x = camEx + fx * d + fz * (side || 0); a.z = camEz + fz * d - fx * (side || 0); a.y = surfaceY(a.x, a.z); a.yaw = Math.atan2(fx, fz) + Math.PI / 2; if (a.hold111) Object.assign(a.hold111, { x: a.x, y: a.y, z: a.z, yaw: a.yaw }); return [a.x, a.y, a.z]; } };
/* test-only: a stray held for a close-up keeps its place and pose whatever the old brain decides */
{ const old = strayTick107; strayTick107 = function () { const r = old.apply(this, arguments); if (typeof STRAY107 !== 'undefined') for (const a of STRAY107.list) { const h = a.hold111; if (!h) continue; a.st = h.st; a.restPose = h.rest; a.arrived = !!h.rest; a.sp = 0; a.gaitSpeed111 = 0; a.t = 999; if (h.x !== undefined) { a.x = h.x; a.y = h.y; a.z = h.z; a.yaw = h.yaw; } } return r; }; }
/* ===================== [STRAYS REDRAWN v1.11] END ===================== */
