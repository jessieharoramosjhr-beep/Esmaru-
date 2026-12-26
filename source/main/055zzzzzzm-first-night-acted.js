/* ===================== [FIRST NIGHT, ACTED 16] BEGIN · owner claudeA =====================
   Jessie, 26 Dec 2026: "You should be able to see it from what they're doing, and then the caption should only be what they're saying."
   The stage directions for every page of the first night (055zzz6), in the order they are played. What used to be written under the picture ("Mother folds the leaf over the bread.
   Once. Twice.") is what the hands, the heads and the faces do now; docs/LISUNA-DAYS.md section 15 has the old words beside what is seen in their place. How a row is written: 055zzzzzzl.
   The things: an end of the birthday loaf, a leaf folded round one, a clay bowl, the length of ochre cord Asha found. [S] barley bread and clay without a wheel: docs/CLOTHING.md and
   055zzzzzw; [G] the leaf. They are small meshes made once, the first time one is needed. */
if (HH.acted16) (() => {
  const A = HH.acted16, H = (a, b, c) => c117H(a, b, c), sin = Math.sin, cos = Math.cos;
  /* ---------- things ---------- */
  const crustCol = (u, v, i, j) => { const k = .62 + .55 * H(i, j, 3) * (.6 + .4 * H(i >> 1, j >> 1, 5)), h = H(i >> 2, j >> 2, 8) > .55 ? .72 : 1; return [.50 * k * h, .285 * k * h, .115 * k * h]; }, crumbCol = (u, v, i, j) => { const k = .74 + .4 * H(i, j, 4); return [.66 * k, .51 * k, .32 * k]; };
  /* one end of a loaf broken off: crust over the top and the round end, the torn crumb where it came away */
  const crust = (d, w, h, l, seed) => { const f = (u, v) => { const a = u * Math.PI, t = v * 1.45, r = cos(t) * (1 + .05 * sin(a * 5 + seed) + .04 * sin(t * 9 + seed * 2)); return [cos(a) * w * r, .004 + sin(a) * h * (.55 + .45 * r) * (r > 0 ? Math.sqrt(Math.max(0, r)) : 0), (v - .15) * l]; };
    mbGrid(d, 20, 12, f, crustCol, true); mbGrid(d, 20, 5, (u, v) => { const a = u * Math.PI, e = .010 * (H(Math.round(u * 20), Math.round(v * 5), seed) - .5); return [cos(a) * w * v, .004 + sin(a) * h * v, -.15 * l - (1 - v) * .006 + e]; }, crumbCol); mbGrid(d, 10, 6, (u, v) => [(u * 2 - 1) * w * cos(v * 1.3) * .98, .004, (v - .15) * l], crustCol); };
  C117_BUILD.crust16 = d => crust(d, .052, .034, .056, 1); C117_BUILD.crustBit16 = d => crust(d, .036, .027, .036, 4);
  /* a broad leaf brought up round it on both sides and folded over at one corner */
  C117_BUILD.leafBread16 = d => {
    const vein = (u, v, i, j) => { const m = Math.abs(u - .5) < .035 ? 1.5 : (i + j * 2) % 7 === 0 ? 1.22 : 1, k = (.72 + .4 * H(i, j, 6)) * m; return [.135 * k, .205 * k, .062 * k]; };
    mbGrid(d, 26, 18, (u, v) => { const a = (u - .5) * 5.0, r = .043 + .004 * sin(v * 9 + u * 4), z = (v - .5) * .148, e = Math.pow(Math.abs(v - .5) * 2, 3); return [sin(a) * r * 1.35 * (1 - e * .45), .028 - cos(a) * r * .72 * (1 - e * .62) + .006 * e, z]; }, vein, true);
    mbGrid(d, 10, 9, (u, v) => { const x = (u - .5) * .075 * (1 - v * .8); return [x + .012, .061 + .004 * sin(v * 3) - v * v * .010, -.062 + v * .078]; }, vein); mbCyl(d, [-.060, .034, .006], [.060, .034, .010], .0022, .0022, 5, [.20, .19, .085]); mbCyl(d, [-.058, .034, .006], [0, .066, .008], .0022, .0022, 5, [.21, .20, .09]); mbCyl(d, [0, .066, .008], [.058, .034, .010], .0022, .0022, 5, [.21, .20, .09]); };
  C117_BUILD.washBowl16 = d => { const clay = (u, v, i, j) => { const k = .74 + .34 * H(i >> 1, j, 5) + .12 * sin(v * 40 + u * 6); return [.36 * k, .205 * k, .125 * k]; }, P = [[.030, 0], [.052, .006], [.078, .026], [.094, .052], [.098, .072], [.094, .074], [.088, .056], [.070, .030], [.040, .014], [.001, .011]];
    mbGrid(d, 28, P.length - 1, (u, v) => { const p = P[Math.round(v * (P.length - 1))], a = u * 6.28318, w = 1 + .012 * sin(a * 3 + 1); return [cos(a) * p[0] * w, p[1], sin(a) * p[0] * w]; }, clay, true); mbCyl(d, [0, .034, 0], [0, .0345, 0], .073, .073, 22, [.13, .12, .105], true); };
  /* the cord off the thorn: two strands of ochre laid round each other, three knots and a fourth pulled tight against them */
  C117_BUILD.cordBit16 = d => { const N = 44, y = u => -u * .165, sway = u => .010 * sin(u * 4.2) * u; for (let s = 0; s < 2; s++) for (let i = 0; i < N; i++) { const p = u => { const a = u * 70 + s * Math.PI; return [cos(a) * .0022 + sway(u), y(u), sin(a) * .0022]; }, k = .72 + .4 * H(i, s, 2); mbCyl(d, p(i / N), p((i + 1) / N), .0025, .0025, 5, [.50 * k, .235 * k, .085 * k]); }
    for (let i = 0; i < 4; i++) { const u = .34 + i * .105 - (i === 3 ? .034 : 0), c = [sway(u), y(u), 0]; mbEll(d, c, [.0066, .0052, .0066], [.42, .19, .068], 8, .22, 30 + i); mbEll(d, [c[0] + .003, c[1] + .0016, .003], [.0045, .0034, .0045], [.52, .25, .09], 6, .2, 40 + i); }
    for (let i = 0; i < 9; i++) { const a = i * .7, x = sway(1); mbCyl(d, [x, y(1), 0], [x + cos(a) * .006, y(1) - .012 - .008 * H(i, 1, 1), sin(a) * .006], .0009, .0004, 3, [.46, .22, .08]); } };
  Object.assign(A.grip, { crust16: [0, -.088, -.030, 1, 0, 0, 1], crustBit16: [0, -.100, -.030, 1, 0, 0, 1], leafBread16: [0, -.085, -.030, 1, 0, 0, 1], washBowl16: [0, -.085, -.020, 1, 0, 0, 1, .012], cordBit16: [-.012, -.142, -.030, 1, 0, 0, 1, .004] });

  const NEAR = { near: 1.75 };   // two people on a doorstep fill the picture; the scene's own place for the lens is across the yard
  const SAD = { brow: .3, browIn: .55, smile: -.25 }, SOFT = { smile: .18, browIn: .2, lid: .12 }, SCARED = { wide: .5, brow: .35, browIn: .6, jaw: .10 };
  /* ---------- the crisp edge: outside their door, when the guests have gone ---------- */
  const supper = [
    [0, (S, p) => { S.look('Lisuna', 'Ralena.face', 1);
      if (/scrubs the bowls/.test(p)) { S.carry('Ralena', 'l', 'washBowl16').hand('Ralena', 'l', 'front', .5, 'cup').hand('Ralena', 'r', 'Ralena.left', .5, 'claw').rub('Ralena', 'r', .034, 2.6).look('Ralena', 'down', .4).face('Ralena', { brow: -.45, browIn: .5, smile: -.35 }); }
      else if (/touches my hair/.test(p)) S.set('Ralena', { lean: -.30 }, .8).hand('Ralena', 'r', 'Lisuna.hair', 1.0, 'flat', .10).look('Ralena', 'Lisuna.hair', .6).face('Ralena', SAD);
      else S.look('Ralena', 'down', .8); }],
    [2.6, (S, p) => { if (/touches my hair/.test(p)) S.rub('Ralena', 'r', .03, .5); }],
    [4.2, (S, p) => { if (/scrubs the bowls|touches my hair/.test(p)) S.rub('Ralena', 'r', 0).lay('washBowl16', 'Ralena', 'ground').hand('Ralena', 'l', 'lap', .9, 'half').hand('Ralena', 'r', 'lap', .9, 'half').set('Ralena', { lean: 0 }, 1); }]];
  /* the end of the loaf, three ways: folded and pushed across; laid by her hand; or held out */
  const bread = (t, how) => [
    [t, S => { S.carry('Ralena', 'l', 'leafBread16').hand('Ralena', 'l', 'front', .8, 'cup').look('Ralena', 'Ralena.left', .6).set('Ralena', { lean: -.12 }, 1); if (how !== 'quiet') S.lens('Ralena.mouth', 1.25, .06); }],
    ...(how === 'sharp' ? [[t + .9, S => S.hand('Ralena', 'r', 'Ralena.left', .5, 'pinch', .07).face('Ralena', { brow: -.3, browIn: .45, smile: -.3 })], [t + 1.7, S => S.hand('Ralena', 'r', 'Ralena.left', .5, 'flat', .10)], [t + 2.5, S => S.hand('Ralena', 'r', 'lap', .7, 'half').hand('Ralena', 'l', 'between', .9, 'flat').set('Ralena', { lean: -.38 }, .9)], [t + 3.5, S => S.lay('leafBread16', 'Ralena', 'between').hand('Ralena', 'l', 'lap', .9, 'half').set('Ralena', { lean: 0 }, 1).look('Ralena', 'down', .5)], [t + 4.2, S => S.lens().face('Lisuna', SAD).set('Lisuna', { nod: -.1 }, 1)]]
      : how === 'quiet' ? [[t + .9, S => S.hand('Ralena', 'l', 'Lisuna.right', 1.0, 'flat', .06).set('Ralena', { lean: -.34 }, 1)], [t + 2.0, S => S.carry('Ralena', 'l', '').carry('Lisuna', 'r', 'crust16').hand('Lisuna', 'r', 'front', .6, 'cup').hand('Ralena', 'l', 'lap', 1, 'half').set('Ralena', { lean: 0 }, 1)], [t + 2.8, S => S.hand('Lisuna', 'r', 'show', 1, 'cup').look('Lisuna', 'Lisuna.right', .6).lens('Lisuna.right', .62)], [t + 3.8, S => S.hand('Lisuna', 'l', 'Lisuna.right', .7, 'point').rub('Lisuna', 'l', .010, .8)], [t + 5.4, S => S.lens().hand('Lisuna', 'l', 'lap', .8, 'half').look('Lisuna', 'Ralena.face', .7).face('Lisuna', SOFT)]]
      : [[t + .5, S => S.hand('Ralena', 'r', 'Ralena.left', .5, 'pinch').rub('Ralena', 'r', .012, 1.7)], [t + 1.6, S => S.look('Ralena', 'Lisuna.face', .8).face('Ralena', SOFT)], [t + 2.4, S => S.lens('Lisuna.face', 1.0)], [t + 2.8, S => S.look('Ralena', 'Ralena.left', .7).face('Lisuna', SOFT)], [t + 4.4, S => S.lens()]])];
  const crisp = how => { const long = [...supper, ...bread(4.8, how)], short = [supper[0], ...bread(.7, how)]; return [long, short]; };
  for (const [how, re] of [['sharp', /Mother folds the leaf over the bread/], ['quiet', /She puts the crisp edge by my hand/], ['', /^(Mother scrubs|Mother touches)[^]*“I saved you the other end/], ['own', /^“I saved you the other end/]]) {
    const [long, short] = crisp(how === 'own' ? '' : how);
    if (how === 'own') A.add([[re, { hold: 3.6, act: short }]], NEAR);
    else A.add([[new RegExp('^(Mother scrubs|Mother touches)[^]*' + re.source.replace(/^\^\(.*?\)\[\^\]\*/, '')), { hold: how ? 10 : 8.4, say: how ? [] : [['Ralena', 'I saved you the other end.', 5.6]], act: long }], ...(how ? [[new RegExp('^' + re.source), { hold: how === 'quiet' ? 6.4 : 5.2, act: short }]] : [])], NEAR);
  }
  A.add([
    [/^“Aulinai’ll make me hold them up/, { hold: 2.8, act: [
      [0, S => S.carry('Lisuna', 'l', 'crustBit16').carry('Lisuna', 'r', 'crustBit16').hand('Lisuna', 'l', 'front', .5, 'cup').hand('Lisuna', 'r', 'front', .5, 'cup')],
      [.7, S => S.hand('Lisuna', 'l', 'show', .9, 'pinch').hand('Lisuna', 'r', 'show', .9, 'pinch').look('Lisuna', 'Lisuna.left', .5).look('Ralena', 'Lisuna.left', .8)], [1.7, S => S.look('Lisuna', 'Lisuna.right', .5).face('Lisuna', { smile: .5, lid: .1 }).face('Ralena', SOFT)], [2.8, S => S.look('Lisuna', 'Ralena.face', .7).hand('Lisuna', 'l', 'lap', 1, 'cup').hand('Lisuna', 'r', 'lap', 1, 'cup')]] }],
    [/^“Mama, here/, { hold: 3.2, act: [
      [0, S => S.carry('Lisuna', 'r', 'crustBit16').hand('Lisuna', 'r', 'front', .6, 'cup').look('Lisuna', 'Ralena.face', .6)], [.6, S => S.set('Lisuna', { lean: -.26 }, .8).hand('Lisuna', 'r', 'Ralena.front', .9, 'cup').look('Ralena', 'Lisuna.right', .6)],
      [1.7, S => S.hand('Ralena', 'r', 'Lisuna.right', .8, 'half')], [2.7, S => S.carry('Ralena', 'r', 'crustBit16').hand('Ralena', 'r', 'chest', 1, 'cup').hand('Lisuna', 'r', 'lap', 1, 'half').set('Lisuna', { lean: 0 }, 1).look('Ralena', 'Lisuna.face', .7).face('Ralena', { ...SOFT, tears: .3 }).face('Lisuna', SOFT)]] }],
    [/^Two taps on wood/, { hold: 3.4, say: [['Ralena', 'Lisuna. Who’s out there?', 1.4]], act: [
      [0, S => S.pose('Ralena', 'kneel')], [.15, S => S.look('Lisuna', 'past', .16).look('Ralena', 'past', .22).face('Lisuna', SCARED, .25).face('Ralena', SCARED, .25).set('Lisuna', { lean: .06, sob: 0 }, .3).set('Ralena', { lean: .08 }, .3)],
      [.9, S => S.hand('Ralena', 'r', 'Lisuna.hand', .45, 'clasp').set('Ralena', { lean: -.22 }, .6)], [2.2, S => S.look('Ralena', 'Lisuna.face', .5)], [3.1, S => S.look('Lisuna', 'Ralena.face', .5).look('Ralena', 'past', .6)]] }],

    /* ---------- the ravine ---------- */
    [/^Aulinai\. Her wrists are thinner/, { hold: 7.0, say: [], act: [
      [0, S => S.lens('Aulinai.wrist', .62, .1).look('Aulinai', 'Lisuna.face', .5).face('Aulinai', { browIn: .6, wide: .2 }).look('Lisuna', 'Aulinai.wrist', .4).face('Lisuna', SAD)],
      [2.6, S => S.lens('Aulinai.face', .78).face('Aulinai', { jaw: .32, browIn: .75, lid: .1 }, .35)], [3.3, S => S.face('Aulinai', { jaw: .06 }, .25).hand('Aulinai', 'r', 'throat', .8, 'half')], [3.8, S => S.face('Aulinai', { jaw: .36 }, .3)], [4.6, S => S.face('Aulinai', { jaw: .04 }, .4)],
      [5.0, S => S.lens().look('Aulinai', 'sea', .5).look('Lisuna', 'Aulinai.face', .6)], [6.4, S => S.hand('Aulinai', 'r', '', .9)]] }],
    [/^She breaks it exactly in half/, { hold: 7.4, say: [], act: [
      [0, S => S.carry('Lisuna', 'r', 'crust16').hand('Lisuna', 'r', 'between', .9, 'cup').set('Lisuna', { lean: -.32 }, .9).look('Aulinai', 'Lisuna.right', .5)],
      [1.2, S => S.lay('crust16', 'Lisuna', 'between').hand('Lisuna', 'r', 'lap', .9, 'half').set('Lisuna', { lean: 0 }, 1)], [1.5, S => S.hand('Aulinai', 'r', 'thing:crust16', .7, 'half').hand('Aulinai', 'l', 'thing:crust16', .8, 'half').set('Aulinai', { lean: -.25 }, .7)],
      [2.4, S => S.gone('crust16').carry('Aulinai', 'r', 'crustBit16').carry('Aulinai', 'l', 'crust16').hand('Aulinai', 'r', 'front', .7, 'pinch').hand('Aulinai', 'l', 'front', .7, 'cup').set('Aulinai', { lean: 0 }, .8).look('Aulinai', 'Aulinai.left', .5).lens('Aulinai.left', .72, .1)],
      [3.9, S => S.hand('Aulinai', 'l', 'between', .9, 'flat').set('Aulinai', { lean: -.28 }, .9)], [4.8, S => S.lay('crust16', 'Aulinai', 'between').hand('Aulinai', 'l', 'lap', .9, 'half').set('Aulinai', { lean: 0 }, 1).lens()], [5.3, S => S.hand('Aulinai', 'r', 'mouth', 1, 'pinch').look('Lisuna', 'Aulinai.face', .6)], [6.4, S => S.face('Aulinai', { jaw: .18, browIn: .8, tears: .6 }, .5).set('Aulinai', { shake: 1 }, .4)], [7.2, S => S.hand('Aulinai', 'r', 'chest', 1, 'half').face('Aulinai', { jaw: 0 }, .4).look('Aulinai', 'down', .7).face('Lisuna', { ...SAD, tears: .4 })]] }],
    [/^She’s looking at my hair/, { hold: 5.0, say: [['Aulinai', 'You cut it.', 2.9]], act: [
      [0, S => S.look('Aulinai', 'Lisuna.hair', .5).face('Aulinai', { browIn: .5, wide: .25 })], [.8, S => S.hand('Aulinai', 'r', 'Lisuna.hair', 1.1, 'half', .06).set('Aulinai', { lean: -.30 }, 1).look('Lisuna', 'Aulinai.face', .5)],
      [2.0, S => S.look('Aulinai', 'Lisuna.feet', .5).hand('Aulinai', 'r', 'lap', 1.1, 'half').set('Aulinai', { lean: 0 }, 1)], [2.9, S => S.look('Aulinai', 'Lisuna.face', .5)], [3.9, S => S.hand('Lisuna', 'r', 'hair', .9, 'pinch').look('Lisuna', 'down', .8).face('Lisuna', { ...SAD, tears: .5 })]] }],
    [/^“You remember/, { hold: 5.6, act: [
      [0, S => S.look('Lisuna', 'Aulinai.face', .4).face('Lisuna', { smile: .35, browIn: .5, tears: .5 })], [1.3, S => S.look('Aulinai', 'Lisuna.face', .5).hand('Aulinai', 'r', 'ground', .7, 'fist').set('Aulinai', { lean: -.22 }, .7).lens('Aulinai.right', .95, .1)], [2.1, S => S.tap('Aulinai', 'r', 2)],
      [3.3, S => S.lens('Lisuna.face', .74).set('Aulinai', { lean: 0 }, .3).hand('Aulinai', 'r', '', .3).go('Aulinai', 2.6, 3.4).look('Lisuna', 'Aulinai.face', .3)], [4.0, S => S.face('Lisuna', { smile: -.2, wide: .4, browIn: .7 }, .3)], [4.5, S => S.lens().hand('Lisuna', 'r', 'front', .5, 'reach')]] }],
    [/^“Aulinai, wait/, { hold: 4.8, act: [
      [0, S => S.hand('Lisuna', 'r', 'front', .6, 'reach').set('Lisuna', { lean: -.18 }, .6).look('Lisuna', 'Aulinai.face', .4)], [.45, S => S.set('Aulinai', { lean: .20, turn: .3 }, .18).face('Aulinai', SCARED, .15).hand('Aulinai', 'l', 'face', .28, 'spread').look('Aulinai', 'away', .3)],
      [2.2, S => S.lens('Lisuna.face', .74).set('Aulinai', { lean: 0, turn: 0 }, .2).hand('Aulinai', 'l', '', .2).go('Aulinai', 2.6, 3.8).look('Lisuna', 'Aulinai.face', .3)], [3.0, S => S.face('Lisuna', { ...SAD, wide: .2, tears: .5 }, .4)], [3.6, S => S.lens()]] }],

    /* ---------- the way home ---------- */
    [/^When I was small, I asked Mother/, { near: 0, hold: 7.2, act: [
      [0, S => S.look('Lisuna', 'lamp', .8).hand('Lisuna', 'l', 'lamp', 1.4, 'cup').hand('Lisuna', 'r', 'lamp', 1.6, 'cup').set('Lisuna', { lean: -.24 }, 1.4).face('Lisuna', { browIn: .3 })], [1.9, S => S.lens('Lisuna.face', .95).face('Lisuna', { ...SOFT, tears: .35 })],
      [4.8, S => S.lens().look('Lisuna', 'sea', 1.1).set('Lisuna', { lean: -.1 }, 1.2).hand('Lisuna', 'r', 'lap', 1.2, 'half')], [6.3, S => S.look('Lisuna', 'home', 1.2).face('Lisuna', { wide: .3, browIn: .6, smile: -.1 }, .8)]] }],
  ], NEAR);

  /* a handful of hearth ash on the doorstep, and what she draws in it: the shore, the point, and a dot for where they are */
  { const H = (x, z) => .017 - .046 * Math.min(1.1, (x * x / 1.44 + z * z) / .044), line = (pts, w) => d => mbGrid(d, pts.length - 1, 2, (u, v) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = (v - .5) * w * (.75 + .5 * Math.sin(u * 9 + 1)); return [x + (b[1] - a[1]) / m * k, H(x, z) + (v === .5 ? -.001 : .0035), z - (b[0] - a[0]) / m * k]; }, (u, v) => v < .5 ? [.10, .095, .09] : [.15, .145, .14], true);
    C117_BUILD.ashBed16 = d => mbGrid(d, 26, 6, (u, v) => { const a = u * 6.2832, r = v * (.20 + .035 * Math.sin(a * 2 + .6) + .02 * Math.sin(a * 5 + 2) + .012 * Math.sin(a * 11)); const x = Math.cos(a) * r * 1.2, z = Math.sin(a) * r; return [x, H(x, z) + .001 * Math.sin(a * 7 + v * 9), z]; }, (u, v) => { const k = .30 + .05 * Math.sin(u * 40 + v * 17) + .03 * Math.sin(u * 91); return v > .8 ? [k * .72, k * .70, k * .68] : [k, k * .98, k * .95]; }, true);
    C117_BUILD.ashLineA16 = line([[-.19, .03], [-.14, -.01], [-.08, -.02], [-.03, .0], [.02, .035]], .013);
    C117_BUILD.ashLineB16 = line([[.02, .035], [.06, .075], [.10, .08], [.115, .045], [.10, .0], [.13, -.045], [.18, -.06]], .013);
    C117_BUILD.ashLineC16 = line([[.085, -.055], [.075, -.07], [.09, -.08], [.10, -.066], [.086, -.056]], .012); }

  /* ---------- before dawn, at home: what she tells, and what gives her away ---------- */
  const told = {
    lost: ['I tell Mother I lost the trail', [['Lisuna', 'I lost the trail. It was only the wind in the reeds.', .5]], [[0, S => S.look('Lisuna', 'down', .6).look('Ralena', 'Lisuna.face', .6)], [1.8, S => S.look('Ralena', 'Lisuna.feet', .8).hand('Lisuna', 'l', 'foot', .7, 'flat')]]],
    branch: ['“It was only a branch, Mother', null, [[0, S => S.look('Lisuna', 'Ralena.face', .5).look('Ralena', 'past', .7)], [1.2, S => S.look('Lisuna', 'down', .5).hand('Lisuna', 'l', 'foot', .6, 'flat').rub('Lisuna', 'l', .03, 2.2).set('Lisuna', { lean: -.30 }, .7)], [3.0, S => S.look('Ralena', 'Lisuna.face', .6)], [3.3, S => S.rub('Lisuna', 'l', 0).hand('Lisuna', 'l', 'lap', .5, 'half').set('Lisuna', { lean: 0 }, .6).look('Lisuna', 'Ralena.face', .4)]]],
    boat: ['I draw the second landing in the ash', [['Lisuna', 'They’re bringing the boat round the point. To here.', .5], ['Ralena', 'Wake Ivo. Somebody has to run to the spring.', .7]], [[0, S => S.look('Lisuna', 'ground', .5).look('Ralena', 'Lisuna.right', .6).hand('Lisuna', 'r', 'between', .6, 'point').set('Lisuna', { lean: -.36 }, .7).set('Ralena', { lean: -.2 }, .9)], [.05, S => S.lay('ashBed16', 'Lisuna', 'between')], [.8, S => S.rub('Lisuna', 'r', .07, .55)], [1.3, S => S.lay('ashLineA16', 'Lisuna', 'between')], [2.0, S => S.lay('ashLineB16', 'Lisuna', 'between')], [2.7, S => S.lay('ashLineC16', 'Lisuna', 'between')], [3.4, S => S.rub('Lisuna', 'r', 0).hand('Lisuna', 'r', 'lap', .7, 'half').set('Lisuna', { lean: 0 }, .7).look('Lisuna', 'Ralena.face', .6)], [3.6, S => S.look('Ralena', 'past', .4).face('Ralena', SCARED, .4).set('Ralena', { lean: 0 }, .6)]]],
    ship: ['I tell them about the ship', [['Lisuna', 'There’s a ship. It’s full of men. They’re putting a boat down', .4]], [[0, S => S.look('Lisuna', 'Ralena.face', .4).hand('Lisuna', 'r', 'front', .6, 'open').face('Lisuna', SCARED)], [2.6, S => { A.knock?.([P.x + 7, P.y + 1, P.z - 5], 'shutter'); S.look('Ralena', 'past', .25); }], [3.3, S => { A.knock?.([P.x - 8, P.y + 1, P.z + 3], 'shutter'); S.look('Lisuna', 'past', .25).face('Ralena', SCARED, .3); }]]] };
  const after = {
    door: ['I keep looking at the door', [[4.8, S => S.look('Lisuna', 'door', .7).face('Lisuna', SAD)], [6.0, S => S.look('Ralena', 'door', .8)], [7.0, S => S.look('Ralena', 'Lisuna.face', .7).face('Ralena', SAD)]], []],
    bread: ['Mother turns the piece of bread over', [[4.4, S => S.carry('Ralena', 'l', 'crustBit16').hand('Ralena', 'l', 'front', .8, 'cup').look('Ralena', 'Ralena.left', .5).look('Lisuna', 'Ralena.left', .7)], [5.2, S => S.hand('Ralena', 'r', 'Ralena.left', .6, 'pinch').rub('Ralena', 'r', .008, .7).lens('Ralena.left', .66, .1)], [7.0, S => S.lens('Ralena.face', .85).rub('Ralena', 'r', 0).look('Ralena', 'Lisuna.face', .8).face('Ralena', { wide: .35, browIn: .75, jaw: .12, tears: .6 }, .6)], [8.4, S => S.lens()]], []],
    taps: ['I tap twice on the ground', [[4.4, S => S.carry('Ralena', 'l', 'washBowl16').hand('Ralena', 'l', 'front', .5, 'cup').hand('Lisuna', 'r', 'ground', .6, 'fist').set('Lisuna', { lean: -.2 }, .6)], [5.2, S => S.tap('Lisuna', 'r', 2)], [5.9, S => S.look('Ralena', 'Lisuna.right', .3).face('Ralena', { wide: .4, browIn: .7 }, .3)], [6.6, S => S.hand('Ralena', 'l', 'ground', .8, 'cup').set('Ralena', { lean: -.3 }, .8)], [7.4, S => S.lay('washBowl16', 'Ralena', 'ground').hand('Ralena', 'l', 'lap', .8, 'half').set('Ralena', { lean: 0 }, .8).look('Ralena', 'Lisuna.face', .5)]], []],
    name: ['I nearly say her name', [[4.8, S => S.look('Lisuna', 'Ralena.face', .5).face('Lisuna', { jaw: .26, browIn: .6 }, .4)], [5.8, S => S.face('Lisuna', { jaw: 0, browIn: .6, smile: -.25 }, .3).look('Lisuna', 'down', .6)], [6.4, S => S.look('Ralena', 'Lisuna.face', .5)]], []] };
  const wetHair = [[3.9, S => S.look('Ralena', 'Lisuna.hair', .5).hand('Ralena', 'r', 'Lisuna.hair', .8, 'half', .06).set('Ralena', { lean: -.28 }, .8)], [4.7, S => S.hand('Ralena', 'r', 'lap', .9, 'half').set('Ralena', { lean: 0 }, .9).look('Ralena', 'Lisuna.face', .5)]];
  for (const t in told) for (const m in after) for (const w of [1, 0]) A.add([[new RegExp('^' + told[t][0] + (w ? '[^]*still wet[^]*' : '[^]*') + after[m][0]), { hold: m === 'bread' ? 8.8 : 7.6, ...(told[t][1] ? { say: told[t][1] } : {}), act: [...told[t][2], ...(w ? wetHair : []), ...after[m][1]].sort((a, b) => a[0] - b[0]) }]], NEAR);
  const ask = [[0, S => S.look('Ralena', 'Lisuna.face', .5).look('Lisuna', 'down', .7)]];
  A.add([
    [/^“I saw the light go out/, { hold: 3, act: [...ask, [2.2, S => S.look('Ralena', 'down', .8).hand('Ralena', 'l', 'wrist', .8, 'half').hand('Ralena', 'r', 'lap', .8, 'half').face('Ralena', { ...SAD, tears: .5 })], [4.6, S => S.look('Lisuna', 'Ralena.face', .6).look('Ralena', 'Lisuna.face', .6)]] }],
    [/^“You turned the lamp inland/, { hold: 2.4, act: [...ask, [1.6, S => S.set('Ralena', { tip: .10, lean: -.10 }, .8).face('Ralena', { browIn: .4 }).face('Lisuna', SAD)]] }],
    [/^“Then tell me what you saw/, { hold: 5, act: [...ask, [2.4, S => S.hand('Ralena', 'r', 'Lisuna.hand', .7, 'clasp').set('Ralena', { lean: -.24 }, .8)], [4.4, S => S.look('Lisuna', 'door', .6).face('Lisuna', { ...SAD, tears: .7 })]] }],
    [/^“Did she know you\?”\s+“She gave/, { hold: 4, act: [...ask, [1.2, S => S.hand('Ralena', 'r', 'Lisuna.hand', .7, 'clasp').set('Ralena', { lean: -.24 }, .8)], [2.0, S => S.look('Lisuna', 'Ralena.face', .6).face('Lisuna', { smile: .22, browIn: .7, tears: .8 })], [4.2, S => S.hand('Ralena', 'l', 'Lisuna.cheek', 1, 'flat').face('Ralena', { ...SAD, tears: .7 })]] }],
    [/^“Did she know you\?”\s+“She answered/, { hold: 4, act: [...ask, [1.2, S => S.hand('Ralena', 'r', 'Lisuna.hand', .7, 'clasp').set('Ralena', { lean: -.24 }, .8)], [1.8, S => S.look('Lisuna', 'Ralena.face', .6).hand('Lisuna', 'l', 'knee', .5, 'fist')], [2.4, S => S.tap('Lisuna', 'l', 2).face('Lisuna', { smile: .3, browIn: .6, tears: .7 })], [4, S => S.face('Ralena', { wide: .3, browIn: .7, tears: .8, jaw: .08 })]] }],
    [/^“Did she know you\?”\s+“I don’t know/, { hold: 4, act: [...ask, [2, S => S.look('Lisuna', 'Lisuna.right', .6).hand('Lisuna', 'r', 'front', .7, 'open').face('Lisuna', { ...SAD, tears: .6 })], [3.8, S => S.hand('Ralena', 'r', 'Lisuna.right', .8, 'clasp').set('Ralena', { lean: -.26 }, .9).hand('Lisuna', 'r', 'lap', .9, 'half')]] }],
    [/^“You asked me once if he’d know you/, { hold: 6, act: [...ask, [2.6, S => S.look('Lisuna', 'Ralena.face', .5).face('Lisuna', { wide: .25, browIn: .6 })], [4.6, S => S.look('Ralena', 'down', .8).face('Ralena', SAD)], [6.2, S => S.face('Lisuna', { ...SAD, tears: .7 })]] }],

    /* ---------- the ochre cord ---------- */
    [/^“(I lost the turn|Your lamp brought me home)/, { hold: 5, act: [
      [0, S => S.look('Asha', 'Lisuna.face', .4).look('Lisuna', 'Asha.face', .4)], [1.4, S => S.carry('Asha', 'r', 'cordBit16').hand('Asha', 'r', 'front', .8, 'pinch').look('Asha', 'Asha.right', .5).look('Lisuna', 'Asha.right', .5)], [2.6, S => S.lens('Asha.right', .60)],
      [4.0, S => S.hand('Lisuna', 'r', 'Asha.right', .9, 'pinch').set('Lisuna', { lean: -.12 }, .8)], [6.0, S => S.lens().carry('Lisuna', 'r', 'cordBit16').hand('Lisuna', 'r', 'show', .9, 'pinch').hand('Asha', 'r', '', 1, 'rest').look('Lisuna', 'Lisuna.right', .5).look('Asha', 'Lisuna.face', .6).set('Lisuna', { lean: 0 }, .8).face('Lisuna', { ...SAD, wide: .2, tears: .3 })]] }],
    [/^“(Your mother sent me|You know whose it is)/, { hold: 5, act: [
      [0, (S, p) => { S.carry('Lisuna', 'r', 'cordBit16').hand('Lisuna', 'r', 'front', .01, 'half').look('Lisuna', 'Lisuna.right', .5).look('Asha', /whose it is/.test(p) ? 'Lisuna.right' : 'Lisuna.face', .5); }], [2.0, S => S.look('Asha', 'Lisuna.face', .5).look('Lisuna', 'Asha.face', .7)], [3.6, S => S.hand('Asha', 'r', 'Lisuna.arm', .7, 'half').look('Asha', 'cliff', .6)], [4.8, S => S.look('Lisuna', 'cliff', .7).face('Lisuna', { wide: .3, browIn: .5 })], [6.2, S => S.look('Asha', 'Lisuna.face', .5)]] }],

    /* ---------- the watch ---------- */
    [/^“(Right where you said|We saw the sail|You were on the strand)/, { near: 0, act: [[0, S => S.look('Ivo', 'sea', .4)], [1.2, S => S.look('Ivo', 'Lisuna.face', .4).look('Lisuna', 'Ivo.face', .4)], [2.6, S => S.look('Ivo', 'sea', .6)]] }],
    [/^The fourth knot presses/, { near: 0, hold: 3, act: [[0, S => S.hand('Lisuna', 'r', 'Lisuna.left', .9, 'clasp').hand('Lisuna', 'l', 'chest', .9, 'fist').look('Lisuna', 'Lisuna.left', .6)], [2.8, S => S.look('Lisuna', 'sea', .9).face('Lisuna', { wide: .3, browIn: .5 })]] }],
    [/^I picture Mother smoothing/, { near: 0, hold: 3, act: [[0, S => S.look('Lisuna', 'home', .8).hand('Lisuna', 'r', 'lap', .8, 'flat').rub('Lisuna', 'r', .05, .4).face('Lisuna', SOFT)], [3.4, S => S.rub('Lisuna', 'r', 0).look('Lisuna', 'sea', .9).face('Lisuna', SAD)]] }],
    [/^“Don Álvaro … aquí/, { near: 0, say: [['Gil', 'Don Álvaro … aquí …', .4]] }],
  ], NEAR);
})();
/* ===================== [FIRST NIGHT, ACTED 16] END ===================== */
