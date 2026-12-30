/* ===================== [CARCASS v1.11] BEGIN (owner claudeA) =====================
   Every animal in the game can be skinned, pets included; only Jessie's four strays (Lolo, Sofia, Mantecas, Cheto) cannot.
   Each kind of animal is skinned the way it is really done (research and Jessie's three reference videos):
   - rabbit: the tear method, by hand (054e).
   - goat, deer: open skinning (Jessie's goat video). Bled into a bowl, laid on its back with the legs up; the skin cut down the
     inside of each leg and along the belly line; the lower legs off at the knees and hocks; the hide fisted off the sides, one
     hand holding it back, the purple-white membrane (the fell) left shining on the meat; then hung head-down by the hind legs and
     the hide pulled down off the back "like a sweatshirt"; gutted hanging.
   - pig, bull: on the back on the ground (Jessie's pig video). Cut round each foot, leaving a strip of skin on the foot "to be
     able to pull on"; down the inside of each leg; the belly line from throat to tail; then each side peeled away, the knife
     skimming the fat, until the hide lies spread flat underneath like a sheet. A pig is white fat streaked pink under its skin; a
     bull is cream fat in patches over dark red meat, with silvery membrane.
   - cat, rat, hare, lynx, wolf: case skinning, as trappers do furbearers: cut round the hind feet and from heel to heel past the
     vent, then the skin is peeled down off the body inside out like a sock, the forelegs worked out, the head eased off.
   - birds: the breast skin is pinched and torn open and the skin peeled off with the feathers; wings and feet cut off.
   - snake: head off, skin peeled down like a sock. Lizard: slit along the belly, skin worked back. Seal: opened jaw to tail and
     flensed, hide and blubber together. Tortoise: cut free of its shell.
   Dead animals now fall like dead weight (a ragdoll settle, the legs paddling for a few seconds as real reflexes do), hang limp
   and swing when carried, and bleed a pool onto the ground. */
const CARC111 = { err: null };
defI('feathers111', 'Feathers', 'mat'); defI('snakeskin111', 'Snake Skin', 'mat'); defI('pelt111', 'Small Pelt', 'mat');
const STRAYNAMES111 = new Set(['Lolo', 'Sofia', 'Mantecas', 'Cheto']);
/* ---------- the plans: each step drives one "channel" of the drawing from 0 to 1 ---------- */
const st111 = (k, n, d, pose, o) => Object.assign({ k, n, d, pose, ch: k }, o || {});
const PLANS111 = {
  openhang: [
    st111('bleed', 'Bleeding it out into a bowl', 3, 'stoop', { fresh: 1 }),
    st111('back', 'Rolling it onto its back, legs up, and propping it', 2.5, 'stoop', { ch: 'roll' }),
    st111('legs', 'Cutting the skin down the inside of each leg, hoof to belly', 8, 'stoopcut', { blade: 1 }),
    st111('open', 'Opening the belly line from the brisket to the tail', 6, 'stoopcut', { blade: 1, ch: 'belly' }),
    st111('shanks', 'Taking the lower legs off at the knees and hocks', 5, 'stoopcut', { blade: 1 }),
    st111('peel', 'Fisting the hide off the sides, one hand holding it back', 10, 'fist', { ch: 'sides' }),
    st111('hang', 'Hanging it head-down by the hind legs', 3, 'hang', { ch: 'hang' }),
    st111('down', 'Pulling the hide down off the back and over the shoulders', 8, 'hang', { ch: 'back', tear: 1 }),
    st111('gut', 'Gutting it as it hangs, and cutting it into joints', 12, 'hangcut', { blade: 1 })],
  flat: [
    st111('bleed', 'Bleeding it out into a bowl', 3.5, 'stoop', { fresh: 1 }),
    st111('back', 'Laying it on its back and propping it', 3, 'stoop', { ch: 'roll' }),
    st111('ring', 'Cutting round each foot, leaving a strip on the foot to pull on', 7, 'stoopcut', { blade: 1 }),
    st111('legs', 'Cutting down the inside of each leg', 8, 'stoopcut', { blade: 1 }),
    st111('open', 'Opening the belly line from the throat to the tail', 6, 'stoopcut', { blade: 1, ch: 'belly' }),
    st111('peelL', 'Peeling back the near side, the knife skimming the fat', 11, 'flay', { blade: 1, ch: 'sideL', tear: 1 }),
    st111('peelR', 'Peeling back the far side', 11, 'flay', { blade: 1, ch: 'sideR', tear: 1 }),
    st111('spread', 'Laying the hide out flat underneath it', 3, 'stoop', { ch: 'spread' }),
    st111('gut', 'Opening the belly and gutting it', 12, 'stoopcut', { blade: 1 })],
  cased: [
    st111('ring', 'Cutting round the hind feet', 3, 'cut', { blade: 1 }),
    st111('vent', 'Slitting from heel to heel, round the vent', 2.5, 'cut', { blade: 1, ch: 'belly' }),
    st111('case', 'Peeling the skin down over the hips and body, inside out like a sock', 6, 'pull', { tear: 1 }),
    st111('fore', 'Working the forelegs out of the skin', 3, 'pull'),
    st111('head', 'Easing it off the head: the ears, the eyes, the lips', 4, 'cut', { blade: 1 }),
    st111('gut', 'Opening the belly and cleaning it out', 4, 'cut', { blade: 1 })],
  /* a kid (baifo) for a zurrón: the skin taken off whole, as Canarian herders did. A cut at the neck to bleed it; cuts only round
     the forelegs, the neck and the rear, never the belly; air blown in under the skin to loosen it; then it is eased off whole,
     inside out, from the back end forward (CanariWiki, Enciclopedia Guanche: zurrón) */
  kid: [
    st111('bleed', 'Bleeding it from a cut at the throat', 2.5, 'cut', { blade: 1, fresh: 1 }),
    st111('ring', 'Cutting round the forelegs, the neck and the rear: no cut along the belly', 4, 'cut', { blade: 1 }),
    st111('blow', 'Blowing air in under the skin at a leg, to loosen it all over', 4, 'blow', { ch: 'blow' }),
    st111('case', 'Easing the skin off whole, from the rear forward, inside out', 7, 'pull', { tear: 1 }),
    st111('fore', 'Working the forelegs out of the skin', 3, 'pull'),
    st111('head', 'Drawing it off over the neck: the skin comes away whole', 3, 'pull'),
    st111('gut', 'Opening the belly and cleaning it out', 4, 'cut', { blade: 1 })],
  bird: [
    st111('breast', 'Pinching the breast skin and tearing it open', 2.5, 'pinch', { feathers: 1 }),
    st111('skinb', 'Peeling the skin and feathers off the breast and back', 5, 'pull', { feathers: 1, ch: 'case' }),
    st111('wings', 'Cutting the wings off at the first joint', 3, 'cut', { blade: 1 }),
    st111('feetb', 'Taking off the head and the feet', 2.5, 'twist', { blade: 1, ch: 'head' }),
    st111('gut', 'Opening it and drawing out the insides', 3.5, 'cut', { blade: 1 })],
  snake: [
    st111('headoff', 'Taking off the head, well clear of the fangs', 2, 'cut', { blade: 1, ch: 'head' }),
    st111('peel', 'Peeling the skin off down the body like a sock', 5, 'pull', { ch: 'case', tear: 1 }),
    st111('gut', 'Slitting it open and cleaning it', 3, 'cut', { blade: 1 })],
  lizard: [
    st111('open', 'Slitting the belly from the throat to the vent', 3, 'cut', { blade: 1, ch: 'belly' }),
    st111('peel', 'Working the skin back off the body and legs', 6, 'pull', { ch: 'case', tear: 1 }),
    st111('gut', 'Cleaning it out', 3, 'cut', { blade: 1 })],
  seal: [
    st111('back', 'Rolling it onto its back', 3, 'stoop', { ch: 'roll' }),
    st111('open', 'Opening it from the jaw to the tail', 6, 'stoopcut', { blade: 1, ch: 'belly' }),
    st111('peelL', 'Flensing the near side: hide and blubber together', 10, 'flay', { blade: 1, ch: 'sideL' }),
    st111('peelR', 'Flensing the far side', 10, 'flay', { blade: 1, ch: 'sideR' }),
    st111('gut', 'Gutting it and cutting the dark meat into joints', 10, 'stoopcut', { blade: 1 })],
  shell: [
    st111('shell', 'Cutting it free of its shell', 6, 'cut', { blade: 1, ch: 'case' }),
    st111('gut', 'Cleaning it out', 4, 'cut', { blade: 1 })]
};
/* a bull's feet come off at the knees and hocks rather than keeping a pull-strip like the pig's */
PLANS111.bull = PLANS111.flat.map(s => s.k === 'ring' ? Object.assign({}, s, { n: 'Taking the lower legs off at the knees and hocks', d: 9 }) : s.k === 'back' ? Object.assign({}, s, { n: 'Rolling it onto its back with a pole and propping it' }) : s);
const KIND111 = { goat72: 'openhang', deer: 'openhang', boar72: 'flat', aurochs72: 'flat', cat111: 'cased', shiprat111: 'cased', rat72: 'cased', hare72: 'cased', lynx72: 'cased', wolf72: 'cased',
  dove72: 'bird', auk72: 'bird', shearwater72: 'bird', crane72: 'bird', owl72: 'bird', vulture72: 'bird', eagle72: 'bird', reedhen72: 'bird', viper72: 'snake', lizard72: 'lizard', seal72: 'seal', tortoise72: 'shell' };
/* how long it takes against a goat: a bull is a long job */
const SIZEK111 = { aurochs72: 2.4, boar72: 1.3, deer: 1.2, wolf72: 1.4, lynx72: 1.2, seal72: 1.6, crane72: 1.2, vulture72: 1.2, shiprat111: .5, rat72: .6, dove72: .6, viper72: .8 };
/* a young goat is skinned whole, for a zurrón; it draws as a cased skin */
function isKid111(e) { return !!(e && e.type === 'goat72' && (e.young111 || e.kind16 === 'kid' || (e.sz111 && e.sz111 < .62))); }
function kindOf111(e) { return isKid111(e) ? 'cased' : KIND111[e && e.type]; }
function isStray111(e) { return !!(e && (e.stray107 || e.K && STRAYNAMES111.has(e.K.name) || (e.pet111 && e.pet111.stray) || STRAYNAMES111.has(e.name111))); }
{ const old = skinPlan111; skinPlan111 = function (e) {
  if (!e || !e.carcass72 || isStray111(e)) return null;
  if (e.type === 'rabbit') return old.apply(this, arguments);
  const k = KIND111[e.type]; if (e.type === 'aurochs72') return PLANS111.bull; if (isKid111(e)) return PLANS111.kid; if (k) return PLANS111[k];
  return old.apply(this, arguments); }; }
SKIN111.bowl = e => { const p = skinPlan111(e); return p ? Math.max(0, p.findIndex(s => s.k === 'back')) : -1; };
{ const old = skinSlow111; skinSlow111 = function (e, st) { const k = (SIZEK111[e.type] || 1) * (st.tear && st.k !== 'down' ? skinStiff111(e) : 1); return old.apply(this, arguments) * k; }; }
/* the moments inside a step: tears, feathers, blood at the knife */
{ const old = skinTick111; skinTick111 = function (e, plan, dt) {
  try { const S = e.skin111, st = plan[S.i];
    if (st && st.tear && st.k !== 'pull' && st.k !== 'peel' && !S.rolled && S.p > .6) { S.rolled = 1; if (Math.random() < skinTearOdds111(e) * .7) { S.torn = 1; toast('skin111', 'The knife slips and goes through the hide. It will fetch less.', 3200); } }
    if (st && st.feathers && Math.random() < dt * 9) burstCol(e.x, e.y + .12, e.z, Math.random() < .5 ? [.92, .9, .86] : (FCOAT72[e.type] || [[.5, .5, .5]])[0], 1, .9);
    if (st && st.blade && Math.random() < dt * 1.5) { const T = CARC111.tip; if (T) burstCol(T[0], T[1], T[2], [.45, .04, .04], 1, .25); }
  } catch (err) { CARC111.err = String(err && err.message || err); }
  return old.apply(this, arguments); }; }
/* yields beyond the old butchering: feathers, snake skin, small pelts */
{ const old = finishSkin111; finishSkin111 = function (e) {
  const k = KIND111[e.type], torn = e.skin111 && e.skin111.torn, r = old.apply(this, arguments);
  try { if (!isCreative()) {
    if (k === 'bird') giveItem('feathers111', 2 + Math.floor(Math.random() * 4));
    if (k === 'snake' && !torn) giveItem('snakeskin111', 1);
    if ((e.type === 'cat111' || e.type === 'hare72' || e.type === 'lynx72') && !torn) { let f = null; try { f = fauna72(e); } catch (_) { } if (!f || !f.hide) giveItem('pelt111', 1); } } } catch (_) { }
  return r; }; }
/* small skins sell too */
{ const old = sellPelts72; sellPelts72 = function () { let n = 0; for (const [id, v] of [['pelt111', 2], ['snakeskin111', 1], ['feathers111', 0]]) { const c = inv[id] || 0; if (c && v) { takeItem(id, c); n += c * v; } } if (n) law.purse += n; const o = old.apply(this, arguments); if (n && !o) toast('butcher72', 'Small skins sold for ' + n + ' coins.', 2600); return o || n > 0; }; }
/* the action is there for every carcass you can skin, whatever kind (and never for the strays) */
HH.on('actionsFor:filter', o => { try { const e = tgtEnt; if (!e || !e.carcass72 || isStray111(e) || !skinPlan111(e) || Math.hypot(e.x - P.x, e.z - P.z) > 2.8) return o; if (!o.some(a => /^(Skin and butcher|Go on skinning)/.test(a.n))) o.push({ n: e.skin111 ? 'Go on skinning' : 'Skin and butcher', ic: '', fn: () => skin72(e) }); } catch (_) { } return o; }, { id: 'lead-carc111-acts', owner: 'lead', order: 40.5 });

/* ---------- what the drawing reads: each channel's progress ---------- */
function chans111(e) { const S = e.skin111, plan = skinPlan111(e) || [], C = {}; for (let i = 0; i < plan.length; i++) C[plan[i].ch] = i < S.i ? 1 : i === S.i ? Math.min(1, S.p) : 0; C.step = plan[S.i] || null; return C; }
const ease111 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/* ---------- the player at work (replaces the pose in 054e, adding the flaying and plucking) ---------- */
ACTpose('skin111', (A, w, t, D, o) => {
  const p = SKIN111.pose, s = Math.sin(t * 9), c = Math.sin(t * 2.6);
  if (p === 'stoop' || p === 'stoopcut' || p === 'fist' || p === 'flay') { /* standing over it, feet apart, bent at the hips */
    lLegs(A, [.34, -.5, .34, -.5], w); lwA(A.T1, 0, -1.05, w); lwA(A.H1, 0, .28, w);
    if (p === 'stoop') { const k = Math.max(0, Math.sin(t * 1.4)); lW(A, 'la', -.25 - k * .1, w); lW(A, 'lf', -.3, w); lW(A, 'ra', -.25 - k * .1, w); lW(A, 'rf', -.3, w); }
    else if (p === 'stoopcut') { /* the left hand steadies, the right draws long knife strokes */ lW(A, 'la', -.35, w); lW(A, 'lf', -.4, w); lW(A, 'lz', .15, w); lW(A, 'ra', -.32 + s * .1, w); lW(A, 'rf', -.5 - Math.sin(t * 4.5) * .25, w); lwO(o, '_ry', -.2 + Math.sin(t * 4.5) * .3, w); }
    else if (p === 'fist') { /* one hand holds the hide back, the fist punches in between hide and meat */ const k = Math.max(0, Math.sin(t * 3.2)); lW(A, 'la', -.55, w); lW(A, 'lf', -.9, w); lW(A, 'lz', .35, w); lW(A, 'ra', -.15 - k * .35, w); lW(A, 'rf', -.25 + k * .3, w); lW(A, 'rz', -.2 - k * .25, w); lwA(A.T1, 0, -1.05 + k * .08, w); }
    else { /* flaying: the left hand lifts the edge of the hide up and out, the right skims short strokes along the fat */ lW(A, 'la', -.9, w); lW(A, 'lf', -1.1, w); lW(A, 'lz', .5 + c * .08, w); lW(A, 'ra', -.3 + Math.sin(t * 7) * .08, w); lW(A, 'rf', -.55 - Math.sin(t * 7) * .15, w); lwA(A.T1, 1, .12, w); }
    return;
  }
  if (p === 'hang' || p === 'hangcut') { /* upright at the hanging carcass, hands high, pulling the hide down with the body's weight */
    lLegs(A, [.15, -.2, .15, -.2], w); lwA(A.H1, 0, -.05, w);
    if (p === 'hang') { const k = Math.max(0, Math.sin(t * 2.2)); lW(A, 'la', -1.75 + k * 1.05, w); lW(A, 'ra', -1.75 + k * 1.05, w); lW(A, 'lf', -.5, w); lW(A, 'rf', -.5, w); lwA(A.T1, 0, -.1 - k * .3, w); lwA(A.P0, 0, A.P0[0] - k * .05, w); }
    else { lwA(A.T1, 0, -.15, w); lW(A, 'la', -1.2, w); lW(A, 'lf', -.4, w); lW(A, 'ra', -1.0 + s * .15, w); lW(A, 'rf', -.7 - s * .2, w); }
    return;
  }
  kneel81(A, w, D); lwA(A.T1, 0, -.68, w); lwA(A.H1, 0, .35, w); /* small game: kneeling, bent right over it */
  if (p === 'cut') { lW(A, 'la', -.4, w); lW(A, 'lf', -.5, w); lW(A, 'lz', .12, w); lW(A, 'ra', -.5 + s * .14, w); lW(A, 'rf', -.6 - s * .2, w); lW(A, 'rz', -.05, w); }
  else if (p === 'pinch') { lArms(A, o, w, [-.5 + Math.max(0, c) * .15, -.9, .02, .35]); }
  else if (p === 'pull') { const k = Math.max(0, Math.sin(t * 2.4)); lW(A, 'la', -.4 - k * .3, w); lW(A, 'ra', -.4 - k * .3, w); lW(A, 'lf', -1.2 + k * .9, w); lW(A, 'rf', -1.2 + k * .9, w); lW(A, 'lz', .05 + k * .45, w); lW(A, 'rz', -.05 - k * .45, w); lwA(A.T1, 0, -.68 + k * .2, w); }
  else if (p === 'blow') { const k = Math.max(0, Math.sin(t * 1.6)); lwA(A.T1, 0, -.95, w); lwA(A.H1, 0, .55 - k * .1, w); lW(A, 'la', -.9, w); lW(A, 'lf', -1.3, w); lW(A, 'ra', -.9, w); lW(A, 'rf', -1.3, w); lW(A, 'lz', .3, w); lW(A, 'rz', -.3, w); } /* mouth to the cut, blowing; the chest rises and falls */
  else if (p === 'twist') { lW(A, 'la', -.45, w); lW(A, 'lf', -.6, w); lW(A, 'ra', -.55, w); lW(A, 'rf', -.9, w); lwO(o, '_ry', -.4 + Math.sin(t * 3.2) * .6, w); }
});

/* ---------- flesh: what is under the skin, by animal ---------- */
const FLESH111 = {
  goat: { a: [.74, .42, .5], b: [.9, .8, .88], m: .62, fas: [.96, .93, .97], fat: [.95, .9, .9], inner: [.93, .84, .88] }, /* lean, the purple-white fell over pink meat, ribs showing */
  pig: { a: [.88, .6, .6], b: [.97, .93, .89], m: .82, fas: [.99, .96, .93], fat: [.97, .93, .89], inner: [.97, .93, .9] }, /* thick white fat streaked pink */
  bull: { a: [.58, .16, .15], b: [.95, .88, .72], m: .48, fas: [.88, .86, .9], fat: [.95, .88, .72], inner: [.92, .84, .74] }, /* cream fat in patches over dark red, silver fascia */
  seal: { a: [.32, .07, .09], b: [.5, .18, .2], m: .3, fas: [.6, .4, .45], fat: [.95, .9, .8], inner: [.96, .92, .84] }, /* almost black-red meat; the blubber goes with the hide */
  small: { a: [.78, .48, .5], b: [.92, .82, .86], m: .55, fas: [.96, .94, .97], fat: [.95, .9, .88], inner: [.93, .86, .88] }
};
const FLESHOF111 = { boar72: 'pig', aurochs72: 'bull', seal72: 'seal', goat72: 'goat', deer: 'goat', wolf72: 'goat', lynx72: 'small', hare72: 'small' };
function fleshCol111(F, belly) {
  return (p, n) => {
    const nz = noise111(p[0] * 26 + 3, p[1] * 26, p[2] * 26), fine = noise111(p[0] * 90, p[1] * 90, p[2] * 90);
    let c = mix111(F.a, F.b, sst111(.5 - F.m * .5, .9 - F.m * .4, nz * .7 + fine * .3)); /* fat and membrane over meat, patchy */
    const vein = sst111(.9, 1, Math.abs(Math.sin(p[2] * 30 + Math.sin(p[0] * 40 + p[1] * 30) * 2.2))); c = mix111(c, F.a, vein * .35); /* the meat showing through in streaks */
    const rib = sst111(.86, 1, Math.abs(Math.sin(p[2] * 34))) * sst111(.3, .8, Math.abs(n[0])); c = mix111(c, F.fas, rib * .5); /* ribs and fascia lines on the flanks */
    if (belly && n[1] < -.6) c = mix111(c, [.6, .1, .1], sst111(.75, 1, hash111(p[0] * 700 | 0, p[1] * 700 | 0, p[2] * 700 | 0)) * .7); /* blood smears along the cut */
    return [c[0], c[1], c[2], 3];
  };
}
/* ---------- geometry helpers ---------- */
/* the body's cross-section along its length, per kind of animal: deeper than wide at the ribs for goats, deer and cattle,
   round with heavy hams for the pig, rounded at both ends (shoulder and haunch) rather than cut off flat */
const PROFT111 = new WeakMap();
const PROFS111 = {
  base: [[-.5, .1, .14, 1], [-.47, .5, .6, 1], [-.4, .78, .9, 1], [-.28, .9, 1.05, .99], [-.1, .93, 1.08, 1], [.1, .9, 1.0, 1.02], [.28, .85, .94, 1.03], [.4, .84, .9, 1.02], [.47, .55, .62, 1], [.5, .1, .14, 1]],
  boar72: [[-.5, .12, .12, 1], [-.46, .6, .62, 1], [-.36, .92, .95, 1], [-.15, 1.0, 1.0, 1], [.1, 1.0, .98, 1.01], [.3, 1.04, 1.0, 1.02], [.42, .9, .88, 1.01], [.48, .5, .5, 1], [.5, .1, .1, 1]],
  aurochs72: [[-.5, .12, .16, 1], [-.45, .6, .78, 1], [-.35, .88, 1.12, .98], [-.15, .95, 1.14, .99], [.1, .9, 1.0, 1.01], [.3, .88, .95, 1.02], [.42, .82, .86, 1.02], [.48, .5, .55, 1], [.5, .1, .14, 1]] };
function prof111(o) { /* the barrel, as a function of z */
  const L = o.len, g = o.girth, hy = o.belly, R = PROFS111[PROFT111.get(o)] || PROFS111.base;
  return z => { const u = z / L; let i = 0; while (i < R.length - 2 && u > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], k = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))), s = k * k * (3 - 2 * k);
    return { rx: g * (a[1] + (b[1] - a[1]) * s), ry: g * (a[2] + (b[2] - a[2]) * s), cy: hy * (a[3] + (b[3] - a[3]) * s) }; };
}
function m4111(a) { const m = new Float32Array(16); m.set(a); return m; }
/* a matrix that puts a segment hanging along local -y from point p along direction d (unit), scaled r across and len long */
function seg111(B, p, d, r, len) {
  const y = [-d[0], -d[1], -d[2]]; let x = Math.abs(y[1]) < .9 ? [y[2], 0, -y[0]] : [1, 0, 0]; let l = Math.hypot(...x) || 1; x = x.map(v => v / l);
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return mM(B, m4111([x[0] * r, x[1] * r, x[2] * r, 0, y[0] * len, y[1] * len, y[2] * len, 0, z[0] * r, z[1] * r, z[2] * r, 0, p[0], p[1], p[2], 1]));
}
const nrm111 = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
const DYN111 = {};
function dyn111(key, arr) { let m = DYN111[key]; if (!m) m = DYN111[key] = { b: gl.createBuffer(), n: 0 }; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); m.n = arr.length / 12; return m; }
function carcMeshes111(type, o, F) {
  const key = 'carc111_' + type; if (FUR111.M[key]) return FUR111.M[key];
  const K = {}, pf = prof111(o), L = o.len, rings = [];
  for (let i = 0; i <= 28; i++) { const z = -L * .5 + L * i / 28, q = pf(z); rings.push({ t: z, rx: q.rx * .93, ry: q.ry * .93, cy: q.cy }); }
  K.body = part111(V => loft111(V, rings, 'z', 24, fleshCol111(F, true), 3, 1));
  K.cavity = part111(V => ell111(V, [0, 0, 0], [1, 1, 1], 14, 7, () => [.32, .04, .05, 3], 3));
  K.unit = part111(V => loft111(V, [{ t: 0, rx: 1, rz: 1 }, { t: -1, rx: .78, rz: .78 }], 'y', 10, fleshCol111(F, false), 3, 1)); /* a bare leg segment */
  K.disc = part111(V => ell111(V, [0, 0, 0], [1, .25, 1], 12, 6, () => [.62, .2, .2, 3], 3)); /* a cut end: bone and meat */
  K.line = part111(V => loft111(V, [{ t: 0, rx: 1, rz: 1 }, { t: -1, rx: 1, rz: 1 }], 'y', 6, () => [.42, .03, .04, 3], 3, 1)); /* a knife cut */
  K.rumen = part111(V => ell111(V, [0, 0, 0], [1, .7, .85], 16, 9, p => { const k = noise111(p[0] * 9, p[1] * 9, p[2] * 9); return [.7 + k * .1, .68 + k * .08, .6, 3]; }, 3));
  K.coil = part111(V => ell111(V, [0, 0, 0], [1, .45, .45], 12, 6, p => { const k = noise111(p[0] * 14, p[1] * 14, p[2] * 14); return [.82 + k * .1, .66 + k * .1, .62, 3]; }, 3));
  K.liver = part111(V => ell111(V, [0, 0, 0], [1, .3, .7], 12, 6, () => [.3, .06, .07, 3], 3));
  K.lung = part111(V => ell111(V, [0, 0, 0], [1, .55, .7], 12, 6, p => [.9, .62 + noise111(p[0] * 20, p[1] * 20, p[2] * 20) * .1, .66, 3], 3));
  K.blade = part111(V => loft111(V, [{ t: 0, rx: .004, rz: .011 }, { t: -.08, rx: .002, rz: .009, cz: .002 }, { t: -.11, rx: .0005, rz: .001, cz: .007 }], 'y', 8, () => [.78, .79, .8, 3], 3, 2));
  K.handle = part111(V => loft111(V, [{ t: .07, rx: .009, rz: .012 }, { t: 0, rx: .008, rz: .011 }], 'y', 8, () => [.36, .22, .12, 1], 1, 1));
  return FUR111.M[key] = K;
}
/* a furred segment for the legs and head, in the animal's coat (built per colour) */
function coatUnit111(c, kind) { const key = 'coatu111_' + c.map(v => v.toFixed(2)).join('_') + (kind || 0); if (FUR111.M[key]) return FUR111.M[key];
  return FUR111.M[key] = part111(V => loft111(V, [{ t: 0, rx: 1, rz: 1 }, { t: -1, rx: .8, rz: .8 }], 'y', 10, p => mul111(c, .9 + .2 * noise111(p[0] * 30, p[1] * 30, p[2] * 30)), kind || 0, 1)); }
function coatBlob111(c) { const key = 'coatb111_' + c.map(v => v.toFixed(2)).join('_'); if (FUR111.M[key]) return FUR111.M[key];
  return FUR111.M[key] = part111(V => ell111(V, [0, 0, 0], [1, 1, 1], 16, 9, p => mul111(c, .9 + .2 * noise111(p[0] * 9, p[1] * 9, p[2] * 9)), 0)); }

/* ---------- the hide: two halves, rebuilt each frame as they peel away and drape ---------- */
const HIDEBUF111 = new Float32Array((17 * 23 * 2 + 60) * 6 * 12);
/* the free flap's fall from where it leaves the body to the ground: a soft S (it rolls over, slopes, and settles flat),
   sampled by arc length; h is the drop, the curve reaches out about as far as it falls */
const DRAPE111 = new Map();
function drape111(h) { const key = Math.round(h * 200); if (DRAPE111.has(key)) return DRAPE111.get(key); h = key / 200;
  const w = h * 1.5 + .01, P = []; for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t; /* bezier (0,0) (w*.45,h*.25) (w*.62,h) (w,h): it leaves the body sloping, not straight down */
    P.push([3 * u * u * t * w * .45 + 3 * u * t * t * w * .62 + t * t * t * w, 3 * u * u * t * h * .25 + 3 * u * t * t * h + t * t * t * h]); }
  const Ls = [0]; for (let i = 1; i < P.length; i++) Ls.push(Ls[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const len = Ls[Ls.length - 1], at = s => { let i = 1; while (i < Ls.length - 1 && Ls[i] < s) i++; const k = (s - Ls[i - 1]) / ((Ls[i] - Ls[i - 1]) || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; };
  const r = { len, w, at }; if (DRAPE111.size > 400) DRAPE111.clear(); DRAPE111.set(key, r); return r; }
/* 30 Dec 2026 (work sheet 46): the spread hide was a white plate with straight edges. A real one is as wide as what it covered: tabs where the legs were, a ragged line where the knife went, the hair showing past the rim;
   its flesh side is a dull greyish pink, tan where fat stayed on it, dark red where shreds of the skin's own muscle did, and wettest near the body */
function hideHalf111(o, sd, D, zc, mode, coat, dk, F, inside) {
  const pf = prof111(o), L = o.len, g = o.girth, hy = o.belly, NZ = 16, NA = 22, yG = hy + g * .98 - .012, P = [], th = .006 + g * .02; /* the ground, lifted a hair so the spread hide never fights the grass */
  const zOff = mode === 'hang' ? 1 : 0;
  for (let i = 0; i <= NZ; i++) { const z = -L * .5 + L * i / NZ, q = pf(z), rx = q.rx * 1.035, ry = q.ry * 1.035, row = [];
    const ph = Math.PI * (1 - D), Hx = sd * Math.sin(ph) * rx, Hy = q.cy + Math.cos(ph) * ry, ar = Math.max((rx + ry) * .5, g * .8); /* a hide is wider than the neck and rump it covered: the free flap keeps its width to the ends */
    for (let j = 0; j <= NA; j++) { const phi = Math.PI * j / NA;
      if (phi <= ph + 1e-4) { row.push([sd * Math.sin(phi) * rx, q.cy + Math.cos(phi) * ry, z]); continue; }
      /* a detached flap: out from the hinge, then hanging under gravity (to the ground, or down past the head when hung) */
      const tab = Math.exp(-Math.pow((z / L + .27) * 13, 2)) + Math.exp(-Math.pow((z / L - .31) * 13, 2)), out = (phi - ph) / Math.max(.2, Math.PI - ph), end = Math.pow(Math.abs(z) * 2 / L, 6);
      let s = (phi - ph) * ar * (1 + (.46 * tab - .10 + .20 * (noise111(z * 23, sd * 4 + 7, 2.5) - .5)) * out * out); const zw = z + L * out * (.05 * (noise111(phi * 5 + 3, sd * 9, 4.5) - .5) - Math.sign(z) * .05 * out) * end, xo = sd * Math.max(Math.abs(Hx) + .02, rx * 1.12), l1 = Math.abs(xo - Hx);
      if (s <= l1) { row.push([Hx + sd * s, Hy, zw]); continue; } s -= l1;
      if (zOff) { row.push([xo + sd * s * .15, Hy, z - s]); continue; }
      const C2 = drape111(Math.max(0, yG - Hy)); if (s <= C2.len) { const [dx, dy] = C2.at(s); row.push([xo + sd * dx, Hy + dy, zw]); continue; } s -= C2.len;
      row.push([xo + sd * (C2.w + s), yG, zw]); }
    P.push(row); }
  let n = 0; const B = HIDEBUF111, put = (p, nn, c, kind, u, v) => { B[n++] = p[0]; B[n++] = p[1]; B[n++] = p[2]; B[n++] = nn[0]; B[n++] = nn[1]; B[n++] = nn[2]; B[n++] = c[0]; B[n++] = c[1]; B[n++] = c[2]; B[n++] = u; B[n++] = v; B[n++] = kind; };
  const N = (i, j) => { const a = P[Math.min(NZ, i + 1)][j], b = P[Math.max(0, i - 1)][j], c2 = P[i][Math.min(NA, j + 1)], d = P[i][Math.max(0, j - 1)]; const t1 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], t2 = [c2[0] - d[0], c2[1] - d[1], c2[2] - d[2]]; return nrm111([t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]]).map(v => v * fl); };
  /* which way is out: where the hide still lies on the body its normal must point away from the body's axis (mirroring a half flips the cross product) */
  const fl = (() => { const i = NZ >> 1, p = P[i][0], q = pf(p[2]); let fl0 = 1; const a = P[Math.min(NZ, i + 1)][0], b = P[Math.max(0, i - 1)][0], c2 = P[i][1], d = P[i][0]; const t1 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], t2 = [c2[0] - d[0], c2[1] - d[1], c2[2] - d[2]]; const nn = [t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]]; if (nn[0] * p[0] + nn[1] * (p[1] - q.cy) < 0) fl0 = -1; return fl0; })();
  const outC = (p, j) => { const k = .88 + .24 * noise111(p[0] * 40, p[1] * 40, p[2] * 40), dark = sst111(.75, 1, j / NA) * .25; return mul111(mix111(coat, dk, dark), k); }; /* paler or darker toward the belly */
  const inC = (p, j) => { const x = p[0] + p[1] * .7, z = p[2], big = noise111(x * 11 + 3, sd * 5, z * 11), mid = noise111(x * 29, 8.5, z * 23), fine = noise111(x * 70, 3.5, z * 60), wet = 1 - sst111(0, .45, j / NA - (1 - D));
    let c = mix111(mul111(F.inner, .60), [.54, .41, .41], .35 + .5 * big); c = mix111(c, [.60, .49, .34], sst111(.52, .8, 1 - big) * sst111(.35, .7, mid) * .75); c = mix111(c, [.40, .13, .12], sst111(.60, .80, mid) * sst111(.3, .7, fine) * .7 + wet * .22);
    return mul111(c, .86 + .26 * fine); };
  for (let i = 0; i < NZ; i++) { const zi = -L * .5 + L * i / NZ, zi1 = -L * .5 + L * (i + 1) / NZ; if (zc != null && zi1 > zc + 1e-4) continue;
    for (let j = 0; j < NA; j++) { if (o.flap16 && (j + 1) / NA <= 1 - D) continue; /* GOAT16 (055zzzzzzzx) draws the hide that is still on the body itself */
      const q0 = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]], q = sd < 0 ? [q0[0], q0[2], q0[1], q0[3], q0[5], q0[4]] : q0; /* a mirrored half winds the other way: swap so each face shows on its own side */
      for (const [a, b] of q) { const p = P[a][b], nn = N(a, b); if (inside) put(p, nn, inC(p), 3, a * .05, b * .05); else put(p, nn, outC(p, b), 0, a * L / NZ, b * .03); }
      for (const [a, b] of [q[0], q[2], q[1], q[3], q[5], q[4]]) { const p = P[a][b], nn = N(a, b); const pi = [p[0] - nn[0] * th, p[1] - nn[1] * th, p[2] - nn[2] * th]; if (inside) put(pi, nn.map(v => -v), outC(p, b), 0, a * .05, b * .03); else put(pi, nn.map(v => -v), inC(p, b), 3, a * .05, b * .05); } } }
  /* the hair shows past the rim: a narrow fringe round the free edge, lying flat, its outer line uneven */
  if (!inside && D > .25) { const free = j => Math.PI * j / NA > Math.PI * (1 - D) + .12, cut = i => zc != null && -L * .5 + L * i / NZ > zc + 1e-4;
    const strip = (a, b, ox, oz) => { const A = P[a[0]][a[1]], B2 = P[b[0]][b[1]], w = q => .012 + .022 * noise111(q[0] * 61, q[1] * 31, q[2] * 61), wa = w(A), wb = w(B2), up = th + .003, A2 = [A[0] + ox * wa, A[1] + .004, A[2] + oz * wa], B3 = [B2[0] + ox * wb, B2[1] + .004, B2[2] + oz * wb], A0 = [A[0] - ox * .006, A[1] - up, A[2] - oz * .006], B0 = [B2[0] - ox * .006, B2[1] - up, B2[2] - oz * .006];
      const f = (B0[2] - A0[2]) * (A2[0] - A0[0]) - (B0[0] - A0[0]) * (A2[2] - A0[2]) , T = [A0, B0, B3, A0, B3, A2], Q = f < 0 ? T : [A0, B3, B0, A0, A2, B3]; for (const q of Q) put(q, [ox * .35, -.93, oz * .35], outC(q, NA), 0, (q[0] + q[2]) * .9, (q[2] - q[0]) * .9); };
    for (let i = 0; i < NZ; i++) if (!cut(i + 1)) strip([i, NA], [i + 1, NA], sd, 0);
    for (let j = 0; j < NA; j++) if (free(j)) { strip([0, j], [0, j + 1], 0, -1); if (zc == null) strip([NZ, j], [NZ, j + 1], 0, 1); } }
  return B.subarray(0, n);
}

/* the head on the carcass: a skull tapering to the muzzle, ears, horns for goats and bulls, the eye closed; bare when skinned */
function coatHead111(c) { const key = 'coath111_' + (c ? c.map(v => v.toFixed(2)).join('_') : 'bare'); if (FUR111.M[key]) return FUR111.M[key];
  const col = c ? p => mul111(c, .88 + .24 * noise111(p[0] * 30, p[1] * 30, p[2] * 30)) : p => mix111([.62, .2, .2], [.86, .78, .78], .3 + .4 * noise111(p[0] * 20, p[1] * 20, p[2] * 20));
  return FUR111.M[key] = part111(V => loft111(V, [{ t: 0, rx: .7, rz: .72 }, { t: -.14, rx: .96, rz: 1 }, { t: -.42, rx: .88, rz: .9 }, { t: -.74, rx: .6, rz: .66 }, { t: -.94, rx: .48, rz: .54 }, { t: -1, rx: .26, rz: .3 }], 'y', 14, col, c ? 0 : 3, 1)); }
function hornUnit111() { const key = 'hornu111'; if (FUR111.M[key]) return FUR111.M[key];
  return FUR111.M[key] = part111(V => loft111(V, [{ t: 0, rx: 1, rz: 1 }, { t: -.5, rx: .7, rz: .7 }, { t: -1, rx: .18, rz: .18 }], 'y', 9, p => mix111([.4, .34, .26], [.62, .56, .46], .5 + .5 * Math.sin(p[1] * 260)), 1, 1)); }
function headParts111(W, type, hp, hd, o, coat, dk, K, side, hung) {
  const R = o.headR, Lh = o.head * .95, up0 = hung ? [0, 1, 0] : [0, 1, 0];
  let sx = [hd[1] * up0[2] - hd[2] * up0[1], hd[2] * up0[0] - hd[0] * up0[2], hd[0] * up0[1] - hd[1] * up0[0]]; sx = nrm111(sx);
  const up = nrm111([sx[1] * hd[2] - sx[2] * hd[1], sx[2] * hd[0] - sx[0] * hd[2], sx[0] * hd[1] - sx[1] * hd[0]]);
  const at = (a, b, c2) => [hp[0] + hd[0] * a + sx[0] * b + up[0] * c2, hp[1] + hd[1] * a + sx[1] * b + up[1] * c2, hp[2] + hd[2] * a + sx[2] * b + up[2] * c2];
  fd111(seg111(W, hp, hd, R, Lh), coatHead111(coat));
  for (const s2 of [-1, 1]) {
    if (coat) { /* ears, lying back along the neck */ const ep = at(Lh * .12, s2 * R * .78, R * .45), ed = nrm111([-hd[0] * .7 + sx[0] * s2 * .6 + up[0] * .2, -hd[1] * .7 + sx[1] * s2 * .6 + up[1] * .2, -hd[2] * .7 + sx[2] * s2 * .6 + up[2] * .2]);
      fd111(seg111(W, ep, ed, R * .28, (o.ear || R * .7) * .9), coatUnit111(dk || coat)); }
    if (type === 'aurochs72') { /* horns: from the poll, out and forward */
      const hl = Lh * .75, hr = R * .24; let p = at(Lh * .18, s2 * R * .42, R * .82);
      for (let k = 0; k < 3; k++) { const d = nrm111([sx[0] * s2 * (1 - k * .3) + hd[0] * k * .5 + up[0] * .3, sx[1] * s2 * (1 - k * .3) + hd[1] * k * .5 + up[1] * .3, sx[2] * s2 * (1 - k * .3) + hd[2] * k * .5 + up[2] * .3]);
        const l = hl / 3; fd111(seg111(W, p, d, hr * (1 - k * .28), l * 1.05), hornUnit111()); p = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; } }
    if (coat) fd111(seg111(W, at(Lh * .38, s2 * R * .74, R * .3), nrm111([hd[0] + sx[0] * s2 * .2, hd[1] + sx[1] * s2 * .2, hd[2] + sx[2] * s2 * .2]), .004 + R * .02, R * .3), K.line); /* the closed eye */
  }
  if (coat) for (const s2 of [-1, 1]) fd111(seg111(W, at(Lh * .985, s2 * R * .14, R * .1), hd, R * .07, .01), K.line); /* nostrils */
}
/* the animal's own head and neck on the carcass (the living model's meshes): on its back the neck reaches forward and down
   to the ground and the head lies turned on its cheek; hanging, it hangs straight down. Eyes shut, ears fallen back. */
function neckDir111(hung) { return hung ? [0, 0, -1] : [0, .41, -.91]; }
function livingHead111(W, e, M, coat, dk, hung, side, neckToo) {
  const o = M._o, X = M._x, B = M; if (!B.head || !B.neck) return false;
  if (typeof HMS !== 'undefined' && !HMS.on && !hmBegin(e.x, e.y, e.z)) return false;
  const c = coat;
  const N = mM(W, mT(0, o.belly * 1.05, -o.len * .42), mRx(hung ? -Math.PI / 2 : -1.15));
  if (neckToo) hm(N, null, B.neck, c, .3);
  if (X === 'aurochs' && neckToo) hm(mM(N, mT(0, o.neck * .2, .12)), null, B.dewlap, c, .2);
  const Hd = hung ? mM(N, mT(0, o.neck, 0), mRx(Math.PI / 2)) : mM(N, mT(0, o.neck, 0), mRx(Math.PI / 2 + .25), mRz(side * 1.3));
  hm(Hd, null, B.head, c, .3);
  if (X === 'aurochs') { hm(mM(Hd, mT(0, -o.headR * .12, -o.head * .88)), null, B.muzzle, [.38, .35, .32], .25); hm(mM(Hd, mT(0, o.headR * .85, -o.head * .02)), null, B.curl, [.16, .11, .08], .1); }
  if (X === 'wolf' && B.muzzle) hm(mM(Hd, mT(0, -o.headR * .35, -o.head * .7)), null, B.muzzle, mix111(c, [.72, .68, .6], .6), .2);
  for (const sd of [-1, 1]) {
    hm(mM(Hd, mT(sd * o.headR * .5, o.headR * .35, -o.head * .35), mS(1.15, .3, 1.1)), null, B.eye, mul111(c, .55), .2); /* the lid, shut */
    if (B.ear) hm(mM(Hd, mT(sd * o.headR * .55, o.headR * .62, o.head * .1), mRz(-sd * .9), mRx(.75)), null, B.ear, c, .2); /* fallen back */
    if (X === 'aurochs' && B.hornR) hm(mM(Hd, mT(sd * o.headR * .62, o.headR * .78, -o.head * .05), mRz(-sd * 1.5708)), null, sd > 0 ? B.hornR : B.hornL, [.8, .74, .6], .35);
    else if (X === 'deer' && B.beam && (e.q72 || 1) > 1) { const big = (e.q72 || 1) === 3, Bm = mM(Hd, mT(sd * o.headR * .45, o.headR * .9, o.head * .05), mRz(-sd * .42), mRx(.35)), sc = big ? 1 : .45; hm(mM(Bm, mS(sc, sc, sc)), null, B.beam, [.78, .72, .6], .3); if (big) for (const [k, a] of [[.12, -.9], [.26, -.75], [.4, -.6]]) hm(mM(Bm, mT(0, k, 0), mRx(a)), null, B.tine, [.78, .72, .6], .3); }
    else if (e.type === 'boar72' && B.horn) hm(mM(Hd, mT(sd * o.snoutR * .9, -o.headR * .15, -o.head * .78), mRz(-sd * .35), mRx(-.25)), null, B.horn, [.9, .86, .76], .3); /* the tusks, at the snout */
  }
  /* the tongue, just showing (a dead animal's mouth falls open a little) */
  if (B.eye) hm(mM(Hd, mT(0, -o.headR * .42, -o.head * .86), mS(.9, .35, 1.4)), null, B.eye, [.62, .32, .34], .4);
  return true;
}
/* ---------- the big carcass, drawn with the fur shader through the whole job ---------- */
function drawBigCarc111(e, M, coat, dk, t) {
  const o = M._o; if (!PROFT111.has(o)) PROFT111.set(o, PROFS111[e.type] ? e.type : 'base'); const C = chans111(e), S = e.skin111, plan = kindOf111(e) || 'openhang', F = FLESH111[FLESHOF111[e.type] || 'goat'], K = carcMeshes111(e.type, o, F);
  const L = o.len, g = o.girth, hy = o.belly, side = e.side72 || 1, yaw = e.yaw || 0, sz = typeof size111 === 'function' ? size111(e) : 1;
  const roll = C.roll != null ? ease111(C.roll) : 1, hung = S.hang && (C.hang || 0) > .12, a = side * (1.45 + (Math.PI - 1.45) * roll);
  /* where it lies: on its side rolling onto its back; or hanging head-down from the branch */
  const groundW = (x, y, z) => e.tilt111 && !hung0 ? mM(mT(x, y, z), e.tilt111, mRy(yaw), mS(sz, sz, sz)) : mM(mT(x, y, z), mRy(yaw), mS(sz, sz, sz)), hung0 = S.hang && (C.hang || 0) > .12;
  let W = hung ? mM(mT(S.hang.x, S.hang.y + (L * .5 + .62) * sz + Math.sin(t * .9) * .005, S.hang.z), mRy(yaw + Math.sin(t * .7) * .04), mS(sz, sz, sz), mRx(-Math.PI / 2), mT(0, -hy, -L * .5))
    : mM(groundW(e.x, e.y, e.z), mT(0, g * .98, 0), mRz(a), mT(0, -hy, 0));
  const Cg = C, headBareG = plan === 'cased' && (Cg.head || 0) > .6, neckBareG = plan === 'cased' ? (Cg.head || 0) > .2 : hung && (Cg.back || 0) > .8;
  let livingHead = false; if (!headBareG) { try { livingHead = livingHead111(W, e, M, coat, dk, hung, side, !neckBareG); } catch (err) { CARC111.err = String(err && err.message || err); } }
  if (!furBegin111(e)) return false;
  try {
    const sides = C.sides != null ? C.sides : 0, Dl = Math.max(sides * .72, C.sideL || 0, (C.back || 0) * 1), Dr = Math.max(sides * .72, C.sideR || 0, (C.back || 0) * 1);
    const open = C.belly || 0, gap = Math.min(.06, open * .03 + Math.min(Dl, Dr) * 0);
    const zc = plan === 'cased' ? L * .55 - (L * 1.1) * ease111((C.case || 0) * .8 + (C.fore || 0) * .2) : (hung && plan === 'openhang') ? L * .55 - L * 1.15 * ease111(C.back || 0) : null;
    const mode = hung ? 'hang' : 'ground', spreadK = C.spread || 0;
    const blow = isKid111(e) ? Math.min(1, C.blow || 0) * (1 - Math.min(1, (C.case || 0) * 1.5)) : 0; if (blow > 0) { const k = 1 + blow * .16 + Math.sin(t * 9) * .01 * blow; W = mM(W, mT(0, hy, 0), mS(k, k, 1 + blow * .05), mT(0, -hy, 0)); }
    fd111(W, K.body);
    /* the hide halves (left, right), outer and flesh side */
    const hideOn = !(plan === 'openhang' && (C.gut || 0) > 0) && !(plan === 'cased' && (C.head || 0) > .9);
    for (const sd of [-1, 1]) { const D = Math.min(1, (sd < 0 ? Dl : Dr) + open * .04 + (plan === 'flat' ? spreadK * .1 : 0)); if (!hideOn) break;
      fd111(W, dyn111('hide' + sd, hideHalf111(o, sd, D, zc, mode, coat, dk, F, false))); } /* each half carries its hair side and its flesh side */
    /* the rolled lip where the skin is coming off inside out (cased, or pulled down off the back) */
    if (zc != null && zc < L * .5 && zc > -L * .55 && hideOn) { const q = prof111(o)(Math.max(-L * .5, zc)); fd111(mM(W, mT(0, q.cy, zc + .01), mS(q.rx * 1.12, q.ry * 1.12, g * .14)), coatBlob111(F.inner)); fd111(mM(W, mT(0, q.cy, zc - .015), mS(q.rx * 1.1, q.ry * 1.1, g * .1)), coatBlob111(mul111(coat, .8))); }
    /* the belly line: drawn by the knife, then gaping as the sides come away */
    const pf = prof111(o), blen = open; if (blen > 0 && (C.gut || 0) < 1) { const n = 10; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; if (u0 > blen) break; const z0 = -L * .46 + L * .9 * u0, z1 = -L * .46 + L * .9 * Math.min(u1, blen), q0 = pf(z0), q1 = pf(z1); const p0 = [0, q0.cy - q0.ry * 1.03, z0], p1 = [0, q1.cy - q1.ry * 1.03, z1], d = nrm111([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]), ln = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); fd111(seg111(W, p0, d, .0035 + gap * .3 + g * .01, ln), K.line); } }
    /* legs: up in the air and splayed on its back; bare where skinned; stumps where the shanks came off; a skin strip left on a pig's foot */
    const legsBare = Math.min(1, (C.legs || 0) * .4 + Math.max(Dl, Dr)), shOff = (plan === 'openhang' && (C.shanks || 0) >= 1) || (e.type === 'aurochs72' && (C.ring || 0) >= 1);
    for (let li = 0; li < 4; li++) { const fr = li < 2, sd = li % 2 ? 1 : -1, hip = [sd * g * .62, hy - g * .45, (fr ? -1 : 1) * L * .32];
      const bareHere = plan === 'cased' ? (fr ? (C.fore || 0) > .5 : zc != null && zc < hip[2]) : legsBare > .45;
      const twitch = RAG111.amp(e) * Math.sin(t * 11 + li * 1.7) * .25;
      const d1 = nrm111([sd * .38, -1, (fr ? -.3 : .35) + twitch]), d2 = nrm111([sd * .16, -1, fr ? -.5 : .15]), l1 = o.leg * .55, l2 = o.leg * .5, r1 = o.legR * 1.5, r2 = o.legR * .9;
      if (hung) { d1[0] = sd * .25; d1[1] = fr ? -1 : 1; d1[2] = fr ? -.2 : .2; const dn = nrm111(d1); d1[0] = dn[0]; d1[1] = dn[1]; d1[2] = dn[2]; } /* hind legs up to the branch, forelegs dangling */
      fd111(seg111(W, hip, d1, r1, l1), bareHere ? K.unit : coatUnit111(coat));
      const knee = [hip[0] + d1[0] * l1, hip[1] + d1[1] * l1, hip[2] + d1[2] * l1], dd = hung ? d1 : d2;
      if (shOff) { fd111(seg111(W, knee, dd, r2 * 1.1, .02), K.disc); }
      else { const pig = e.type === 'boar72'; fd111(seg111(W, knee, dd, r2, l2), bareHere && !pig ? K.unit : coatUnit111(pig && bareHere ? coat : coat));
        if (pig && (C.ring || 0) > 0) { const k = Math.min(1, (C.ring || 0) * 4 - li); if (k > 0) fd111(seg111(W, [knee[0] + dd[0] * l2 * .62, knee[1] + dd[1] * l2 * .62, knee[2] + dd[2] * l2 * .62], dd, r2 * 1.06, .006), K.line); }
        const ft = [knee[0] + dd[0] * l2, knee[1] + dd[1] * l2, knee[2] + dd[2] * l2]; fd111(seg111(W, ft, dd, r2 * 1.05, o.legR * 1.3), coatUnit111(mul111(dk, .45), 1)); /* the hoof */ }
      /* the cut down the inside of the leg, growing hoof to body */
      const lc = plan === 'cased' ? 0 : Math.min(1, (C.legs || 0) * 4 - li); if (lc > 0 && legsBare < .45) { const st = [knee[0] - sd * r2 * 1.02, knee[1], knee[2]]; fd111(seg111(W, [hip[0] - sd * r1, hip[1], hip[2]], d1, .0035, l1 * lc), K.line); if (lc > .5) fd111(seg111(W, st, dd, .003, l2 * .9), K.line); }
      /* ringed feet (cased: the hind feet) */
      if (plan === 'cased' && (!fr || isKid111(e)) && (C.ring || 0) > (fr ? (sd < 0 ? .2 : .4) : (sd < 0 ? .6 : .8))) fd111(seg111(W, [knee[0] + dd[0] * l2 * .7, knee[1] + dd[1] * l2 * .7, knee[2] + dd[2] * l2 * .7], dd, r2 * 1.08, .006), K.line);
    }
    if (isKid111(e) && (C.ring || 0) > .1 && (C.head || 0) < .5) fd111(seg111(W, [0, hy * 1.05, -L * .42], neckDir111(hung), o.neckR * 1.12, .006), K.line); /* the cut round the neck */
    /* neck and head: furred until the head is skinned (cased); a big head lies turned on its cheek */
    const nb = [0, hy + g * .2, -L * .48], hd = hung ? nrm111([0, .05, -1]) : nrm111([side * .5, .2, -1]);
    const headBare = plan === 'cased' && (C.head || 0) > .6, neckBare = plan === 'cased' ? (C.head || 0) > .2 : hung && (C.back || 0) > .8;
    if (livingHead) { if (neckBare) fd111(seg111(W, [0, hy * 1.05, -L * .42], neckDir111(hung), o.neckR * .95, o.neck), K.unit); }
    else { fd111(seg111(W, nb, hd, o.neckR * 1.05, o.neck + .06), neckBare ? K.unit : coatUnit111(coat));
      const hp = [nb[0] + hd[0] * (o.neck + .06), nb[1] + hd[1] * (o.neck + .06), nb[2] + hd[2] * (o.neck + .06)];
      headParts111(W, e.type, hp, hd, o, headBare ? null : coat, dk, K, side, hung); }
    /* the open belly and the guts beside it */
    const gut = C.gut || 0; if (gut > 0) { const q = pf(0); fd111(mM(W, mT(0, q.cy - q.ry * .86, L * .02), mS(g * .3 * Math.min(1, gut * 2), g * .14, L * .36 * Math.min(1, gut * 3))), K.cavity);
      const G = hung ? groundW(S.hang.x, surfaceY(S.hang.x, S.hang.z), S.hang.z) : groundW(e.x, e.y, e.z), gk = Math.min(1, gut * 1.6), off = hung ? 0 : g * 1.9 * side;
      const big = e.type === 'aurochs72' || e.type === 'deer'; /* ruminants: the great paunch */
      if (big) fd111(mM(G, mT(off, g * .5 * gk, .05), mS(g * .75 * gk, g * .75 * gk, g * .75 * gk)), K.rumen);
      for (let i = 0; i < 6; i++) fd111(mM(G, mT(off + Math.cos(i * 2.1) * g * .5, g * .12, -.1 + Math.sin(i * 2.1) * g * .5), mRy(i * 1.3), mS(g * .3 * gk, g * .3 * gk, g * .3 * gk)), K.coil);
      if (gut > .5) { fd111(mM(G, mT(off + g * .7, g * .08, -g * .6), mS(g * .42, g * .42, g * .42)), K.liver); fd111(mM(G, mT(off - g * .5, g * .1, -g * .8), mS(g * .35, g * .35, g * .35)), K.lung); } }
    /* the finished hide: spread on the ground beside the tree once it is off the hanging carcass; a pig's or bull's lies under it */
    if (plan === 'openhang' && hung && (C.back || 0) >= 1) { const hx = S.hang.x + Math.cos(yaw) * (L * .9 + .3) * sz, hz = S.hang.z - Math.sin(yaw) * (L * .9 + .3) * sz, Wp = mM(groundW(hx, surfaceY(hx, hz), hz), mT(0, g * .98, 0), mRz(Math.PI), mT(0, -hy, 0));
      for (const sd of [-1, 1]) { fd111(Wp, dyn111('pelt' + sd + 'o', hideHalf111(o, sd, 1, null, 'ground', coat, dk, F, false))); } }
    /* the knife, at the end of the cut it is making */
    CARC111.tip = null; const step = C.step; if (step && step.blade && ACT.cur && ACT.cur.skin111 === e) { const p = S.p; let tip = null, dir = [0, 0, 1];
      if (step.ch === 'belly' || step.ch === 'gut') { const z = -L * .46 + L * .9 * (step.ch === 'gut' ? .5 + Math.sin(t * 2) * .2 : p), q = pf(z); tip = [0, q.cy - q.ry * 1.05, z]; }
      else if (step.ch === 'legs' || step.ch === 'ring' || step.ch === 'shanks') { const li = Math.min(3, Math.floor(p * 4)), fr = li < 2, sd = li % 2 ? 1 : -1, f = (p * 4) % 1; const hip = [sd * g * .62, hy - g * .45, (fr ? -1 : 1) * L * .32], d1 = nrm111([sd * .38, -1, fr ? -.3 : .35]), u = step.ch === 'legs' ? 1 - f : 1; tip = [hip[0] + d1[0] * o.leg * .55 * u, hip[1] + d1[1] * o.leg * .55 * u, hip[2] + d1[2] * o.leg * .55 * u]; dir = d1; }
      else if (step.ch === 'sideL' || step.ch === 'sideR' || step.ch === 'sides') { const sd = step.ch === 'sideR' ? 1 : -1, D = sd < 0 ? Dl : Dr, ph = Math.PI * (1 - D), z = Math.sin(t * 3.1) * L * .35, q = pf(z); tip = [sd * Math.sin(ph) * q.rx, q.cy + Math.cos(ph) * q.ry, z]; }
      else { const z = zc != null ? zc : 0, q = pf(Math.max(-L * .5, Math.min(L * .5, z))); tip = [0, q.cy - q.ry, z]; }
      if (tip) { const saw = Math.sin(t * 10) * .012; const T = [tip[0] + dir[0] * saw, tip[1] + dir[1] * saw - .02, tip[2] + dir[2] * saw]; const KW = mM(W, mT(T[0], T[1], T[2]), mRx(.9), mRz(.4)); fd111(KW, K.blade); fd111(mM(KW, mT(0, .075, 0)), K.handle);
        const wp = [W[0] * T[0] + W[4] * T[1] + W[8] * T[2] + W[12], W[1] * T[0] + W[5] * T[1] + W[9] * T[2] + W[13], W[2] * T[0] + W[6] * T[1] + W[10] * T[2] + W[14]]; CARC111.tip = wp; } }
  } finally { restoreProgE(); }
  return true;
}
/* small furred animals (cats, rats) are drawn by their own fur model; the skin comes off them as a line sweeping from the
   tail to the head, with flesh behind it and a rolled lip of skin at the line (the fur shader does this from uFlesh/uPeel) */
const FLESHCUR111 = { u: null };
{ const old = furBegin111; furBegin111 = function (e) { const r = old.apply(this, arguments); try { const pr = FUR111.prog, U = FLESHCUR111.u; if (r && pr && pr.u.uFlesh) { if (U && e === U.e) { gl.uniform4f(pr.u.uFlesh, U.c[0], U.c[1], U.c[2], U.a); gl.uniform4f(pr.u.uFlesh2, U.f[0], U.f[1], U.f[2], .8); gl.uniform4f(pr.u.uPeel, U.n[0], U.n[1], U.n[2], U.w); } else gl.uniform4f(pr.u.uFlesh, 0, 0, 0, 0); } } catch (_) { } return r; }; }
/* how far along each small animal is, nose to tail (in its own metres), to place the line */
const LEN111 = { cat111: [-.32, .24], shiprat111: [-.12, .1], rat72: [-.14, .12] };
{ const old = drawQuad72; drawQuad72 = function (B, M, coat, dk, e, step, walk, down, t) {
  FLESHCUR111.u = null;
  const S = e && e.skin111;
  if (S && e.carcass72 && e.type !== 'rabbit' && M) {
    try {
      if (M._o && (kindOf111(e) === 'openhang' || kindOf111(e) === 'flat' || (kindOf111(e) === 'cased' && !LEN111[e.type]))) { if (drawBigCarc111(e, M, coat, dk, t)) return; }
      else if (LEN111[e.type]) { const C = chans111(e), k = ease111((C.case || 0) * .75 + (C.fore || 0) * .1 + (C.head || 0) * .15), [zh, zr] = LEN111[e.type], s = typeof size111 === 'function' ? size111(e) : 1;
        const hx = -B[8], hy = -B[9], hz = -B[10], l = Math.hypot(hx, hy, hz) || 1, n = [hx / l, hy / l, hz / l], zc = (zr + (zh - .04 - zr) * k) * s; /* the line, from the tail toward (and past) the nose */
        const cx = B[12] + n[0] * -zc, cy = B[13] + n[1] * -zc, cz = B[14] + n[2] * -zc, F = FLESH111.small;
        if (k > 0) FLESHCUR111.u = { e, c: F.b.map((v, i) => v * .6 + F.a[i] * .4), f: F.fas, a: 1, n: [-n[0], -n[1], -n[2]], w: (n[0] * cx + n[1] * cy + n[2] * cz) }; } /* the shader paints flesh where dot(x, n) + w > 0: n points to the tail, so flesh is behind the line */
    } catch (err) { CARC111.err = String(err && err.message || err); }
  }
  return old.apply(this, arguments); }; }
/* everything else (birds, seals, lizards, snakes, tortoises): the coat colour gives way to skin and flesh as the job goes on */
const SKINC111 = { bird: [.92, .78, .7], snake: [.86, .66, .64], lizard: [.88, .7, .66], seal: [.32, .08, .1], shell: [.82, .6, .56] };
{ const old = drawFauna72; drawFauna72 = function (e) {
  const k = KIND111[e && e.type], S = e && e.skin111, col = FCOAT72[e && e.type];
  if (!S || !e.carcass72 || !col || !SKINC111[k]) return old.apply(this, arguments);
  const C = chans111(e), m = ease111(Math.max(C.case || 0, C.sideL ? (C.sideL + (C.sideR || 0)) / 2 : 0)), f = SKINC111[k];
  FCOAT72[e.type] = [mix111(col[0], f, m), mix111(col[1], mul111(f, .8), m * .8)];
  try { return old.apply(this, arguments); } finally { FCOAT72[e.type] = col; } }; }

/* ---------- dead weight: the fall, the paddling, the limp carry, the blood ---------- */
const RAG111 = { cur: null,
  amp: e => { const r = e && e.rag111; if (!r) return 0; const a = (performance.now() - r.t0) / 1000; return a < 7 ? Math.exp(-a * .55) * (a < .4 ? a / .4 : 1) : 0; } };
{ const old = drawFauna72; drawFauna72 = function (e) {
  const down = e && (e.down72 || e.ko72 || e.carcass72);
  if (!e || !down) { if (e) e.rag111 = null; return old.apply(this, arguments); }
  const now = performance.now(); if (!e.rag111) e.rag111 = { t0: now, dead: !!e.carcass72 };
  const r = e.rag111, a = (now - r.t0) / 1000, sd = e.side72 || (e.side72 = Math.random() < .5 ? 1 : -1);
  if (e.carcass72) { try { ragPhys111(e, r, now); } catch (err) { CARC111.err = String(err && err.message || err); } } RAG111.ent = e;
  /* the fall: the legs go, it drops onto its side with a heavy little bounce */
  let f = a < .38 ? (a / .38) * (a / .38) : 1 + .07 * Math.sin((a - .38) * 17) * Math.exp(-(a - .38) * 7);
  /* carried or dragged: hangs limp and swings with your steps */
  const carried = typeof CARRY72 !== 'undefined' && CARRY72.e === e, sp = carried ? Math.hypot(P.vx || 0, P.vz || 0) : 0;
  if (carried) f = 1 + Math.sin(now / 1000 * 7.5) * .07 * Math.min(1, sp / 2) + Math.sin(now / 1000 * 2.1) * .03;
  if (e.skin111 || f === 1) { RAG111.cur = r.dead ? e : null; try { return old.apply(this, arguments); } finally { RAG111.cur = null; } }
  e.side72 = sd * f; RAG111.cur = r.dead ? e : null;
  try { return old.apply(this, arguments); } finally { e.side72 = sd; RAG111.cur = null; } }; }
/* dead weight on real ground: a body keeps the speed it died with and skids to a stop; on ground steeper than it can grip
   (about 35 degrees) it slides, and fast on a steep slope it tumbles over and over; it lies tilted to the slope; it stops at
   the water. Stepped where it is drawn, from real time (a carcass nobody sees does not need to move). */
function rotAxis111(ax, ang) { const [x, y, z] = nrm111(ax), c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
  return m4111([t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]); }
/* the ground is 1 m blocks: the slope is a plane fitted to the block tops round the body (5 by 5), not one step's edge */
/* how steep it is where something lies: the hill as it is drawn. Reckoned from the steps of the blocks, every edge of a step was a cliff and a dead goat slid down a mild hill for ever (30 Dec 2026) */
function lean111(x, z) { if (typeof c117Gy !== 'function') return grad111(x, z); const d = .45; return [(c117Gy(x + d, z) - c117Gy(x - d, z)) / (2 * d), (c117Gy(x, z + d) - c117Gy(x, z - d)) / (2 * d)]; }
function grad111(x, z) { const h0 = surfaceY(x, z); let sx = 0, sz = 0, n = 0;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (!i && !j) continue; let h = surfaceY(x + i, z + j); if (h < 0) continue; h = Math.max(h0 - 3, Math.min(h0 + 3, h)); sx += i * (h - h0); sz += j * (h - h0); n++; }
  return n ? [sx / 20, sz / 20] : [0, 0]; }
function ragPhys111(e, r, now) {
  const dt = Math.min(.05, Math.max(0, (now - (r.last || now)) / 1000)); r.last = now;
  if (r.vx == null) { const sp = Math.hypot(e.vx || 0, e.vz || 0), k = sp > 6 ? 6 / sp : 1; r.vx = (e.vx || 0) * k; r.vz = (e.vz || 0) * k; r.tum = 0; r.n = [0, 1, 0]; }
  const held = (typeof CARRY72 !== 'undefined' && CARRY72.e === e) || e.drag72 || e.carried63 || e.onHorse72 || e.hold111 || (e.skin111 && (e.skin111.i > 0 || e.skin111.p > 0));
  if (!r.g || r.gx !== e.x || r.gz !== e.z) { r.g = lean111(e.x, e.z); r.gx = e.x; r.gz = e.z; }   /* asked again only once it has moved */
  const gx = r.g[0], gz = r.g[1], sl = Math.hypot(gx, gz);
  if (!held && dt > 0) {
    const G = 9.8, cosT = 1 / Math.sqrt(1 + sl * sl), sinT = sl * cosT, sp = Math.hypot(r.vx, r.vz), muS = r.still > .8 ? 1.15 : .7, muK = .5;   /* once it has lain still it has bedded in */
    if (!r.air && (sp > .02 || sl > muS)) { /* downhill pull minus sliding friction */
      const dx = sl > 1e-4 ? -gx / sl : 0, dz = sl > 1e-4 ? -gz / sl : 0; r.vx += dx * G * sinT * dt; r.vz += dz * G * sinT * dt;
      const sp2 = Math.hypot(r.vx, r.vz), fr = muK * G * cosT * dt; if (sp2 <= fr) { r.vx = r.vz = 0; } else { r.vx -= r.vx / sp2 * fr; r.vz -= r.vz / sp2 * fr; } }
    const nx = e.x + r.vx * dt, nz = e.z + r.vz * dt, ny = surfaceY(nx, nz), gy = surfaceY(e.x, e.z);
    if (ny < SEA - .3 || ny > (r.air ? e.y : gy) + .55) { r.vx *= .2; r.vz *= .2; if (Math.hypot(r.vx, r.vz) < .05) r.vx = r.vz = 0; } /* the water's edge, or a step up it cannot climb */
    else { e.x = nx; e.z = nz; }
    /* over a ledge it drops under its own weight, and lands with a thud (and a roll if it came down hard) */
    const floor = surfaceY(e.x, e.z); if (floor >= 0) { if (e.y > floor + .02) { r.air = 1; r.vy = (r.vy || 0) - G * dt; e.y = Math.max(floor, e.y + r.vy * dt); if (e.y <= floor) { r.air = 0; if (r.vy < -3) r.tum += Math.sign(r.vx || 1) * .9; r.vy = 0; } } else { e.y = floor; r.air = 0; r.vy = 0; } }
    const v = Math.hypot(r.vx, r.vz); r.still = v < .05 && !r.air ? (r.still || 0) + dt : 0; if (v > 1.6 && sl > .55) r.tum += v * dt / Math.max(.12, ((e.def && e.def.w) || .3) * .5); /* rolling like a log */
    else if (r.tum) { const k = Math.round(r.tum / Math.PI) * Math.PI; r.tum += (k - r.tum) * Math.min(1, dt * 6); } /* comes to rest on its side or its back */
  }
  /* lie along the ground: the slope's normal, eased */
  const cl = Math.min(1, .58 / Math.max(1e-4, sl)), n = nrm111([-gx * cl, 1, -gz * cl]); r.n = nrm111([r.n[0] + (n[0] - r.n[0]) * .2, r.n[1] + (n[1] - r.n[1]) * .2, r.n[2] + (n[2] - r.n[2]) * .2]);
  let T = null; const ang = Math.acos(Math.max(-1, Math.min(1, r.n[1])));
  if (ang > .01) T = rotAxis111([r.n[2], 0, -r.n[0]], ang);
  if (Math.abs(r.tum % (2 * Math.PI)) > .01) { const v = Math.hypot(r.vx, r.vz) || 1, R = rotAxis111([-(r.vz || 0) / v || 1, 0, (r.vx || 0) / v], r.tum); T = T ? mM(T, R) : R; }
  e.tilt111 = T; }
/* the tilt, put under any animal's drawing: about the point where it lies */
const tiltB111 = (e, B) => { const T = e && e.tilt111; if (!T) return B; const h = ((e.def && e.def.w) || .3) * .3; return mM(mT(e.x, e.y + h, e.z), T, mT(-e.x, -e.y - h, -e.z), B); };
for (const nm of ['drawQuad72', 'drawBird72', 'drawSeal72', 'drawTortoise72', 'drawSerpent72', 'drawLizard72']) { try {
  const old = eval(nm); if (typeof old !== 'function') continue;
  const w = function (B) { const e = arguments[4] && typeof arguments[4] === 'object' ? arguments[4] : RAG111.ent; if (e && e.tilt111 && e.carcass72 && !e.skin111) { const a = Array.prototype.slice.call(arguments); a[0] = tiltB111(e, B); return old.apply(this, a); } return old.apply(this, arguments); };
  eval(nm + ' = w'); } catch (err) { CARC111.err = 'tilt ' + nm + ': ' + (err && err.message || err); } }
/* the legs paddle for a few seconds after death (reflexes; seen in every kill), dying away: the fur models' jointed limbs... */
{ const old = limb111; limb111 = function (B, at, segs, lens, net, tint) { const e = RAG111.cur; if (e) { const k = RAG111.amp(e); if (k > .01) { const t = performance.now() / 1000, j = (at[0] * 37 + at[2] * 53); net = net.map((v, i) => v + Math.sin(t * (9 + i * 2) + j) * .45 * k * (i ? .6 : 1)); } } return old.call(this, B, at, segs, lens, net, tint); }; }
/* ...and the older models' legs */
{ const old = legSwing72; legSwing72 = function (body, M, x, leg, z, half, sw, kn) { const e = RAG111.cur; if (e) { const k = RAG111.amp(e); if (k > .01) { const t = performance.now() / 1000; arguments[6] = sw + Math.sin(t * 10 + x * 31 + z * 17) * .5 * k; arguments[7] = kn + Math.max(0, Math.sin(t * 13 + z * 23)) * .4 * k; } } return old.apply(this, arguments); }; }
/* a pool of blood that spreads under a fresh carcass from the neck end, darkening and soaking in as it dries: a few
   overlapping low blobs so the edge is ragged, kept under the body (a bled goat loses about 2 litres; a pool, not a lake) */
{ const old = drawProps; drawProps = function () {
  try { for (const e of ents) { if (!e.carcass72 || e.dead) continue; const dx = e.x - camEx, dz = e.z - camEz; if (dx * dx + dz * dz > 1600) continue; const r = e.rag111; if (!r) continue;
    const a = (performance.now() - r.t0) / 1000, w = Math.min(.55, ((e.def && e.def.w) || .3) * .45), k = Math.min(1, a / 30) * (e.skin111 ? 1.2 : 1), dry = Math.min(1, a / 300), sf = sunFrac(Math.floor(e.x), Math.floor(e.y + 1), Math.floor(e.z));
    const yaw = e.yaw || 0, hx = -Math.sin(yaw), hz = -Math.cos(yaw), sd = e.side72 > 0 ? 1 : -1, L = ((e.def && e.def.w) || .3) * .5, cx = e.x + hx * L * .7 + Math.cos(yaw) * sd * w * .25, cz = e.z + hz * L * .7 - Math.sin(yaw) * sd * w * .25, by = surfaceY(cx, cz) + .006;
    /* 30 Dec 2026: it runs out onto the ground as it is drawn (HH.bleed16) and dries there like all other blood. The discs below lay at the height of a block, in the air or under the turf on a hill */
    const B16 = typeof HH !== 'undefined' && HH.bleed16; if (B16 && B16.state.on && typeof c117Gy === 'function') { if (r.air || Math.abs(r.vx || 0) + Math.abs(r.vz || 0) > .05 || e.hold111 === 1 || a < .8) continue; if (e.k16 && e.bled16 == null && e.k16.bled) e.bled16 = 1e9; const V = 1.5e5 * Math.min(6, (((e.def && e.def.w) || .3) / .3) ** 2) * (e.sz111 || 1) ** 2 * (e.skin111 ? 1.8 : 1) * (1 - Math.exp(-a / 11)), more = V - (e.bled16 || 0); if (more > 9e3) { const d = Math.min(.6, ((e.def && e.def.h) || .6) * .5) * (e.sz111 || 1), px = e.x + hx * d, pz = e.z + hz * d; B16.land(px, c117Gy(px, pz), pz, more, 0, -1, 0, true); e.bled16 = V; if (e.k16) e.k16.bled = 1; } continue; }
    const seed = e.seed72 || ((e.x * 7 + e.z * 13) % 1), col = [.24 - dry * .1, .015, .02 + dry * .01];
    for (let i = 0; i < 4; i++) { const ang = seed * 9 + i * 1.7, off = i ? w * .35 * k : 0, R = w * (i ? .45 : .7) * (.25 + .75 * k) * (1 - i * .08);
      ibAdd('ell81', cx + Math.cos(ang) * off, by + i * .0005, cz + Math.sin(ang) * off, ang, R, .003, R * (.6 + .3 * ((i * .37 + seed) % 1)), col[0], col[1], col[2], 1, 0, sf * .8, 0); } } } catch (_) { }
  return old.apply(this, arguments); }; }

/* test hook */
window.__carc111 = {
  err: () => CARC111.err, kinds: () => Object.assign({}, KIND111),
  lay: (type, i, p, d, side, young) => { for (const q of ents.slice()) if (q.skin111 && q.test111) removeEnt72(q); window.__wild111.closeup(type, 'down', d ?? .7, side || 0, {}); const r = ents.find(q => q.test111 && !q.dead && q.type === type); if (!r) return null; if (!r.carcass72) { r.hp = 0; makeCarcass72(r, null); } r.carcass72.at = now71(); delete r.hold111; if (young) { r.young111 = true; r.sz111 = .55; } r.skin111 = { i: i || 0, p: p || 0, torn: 0 }; SKIN111.laid = r; const pl = skinPlan111(r); return pl ? pl.map(s => s.k).join(',') : 'no plan'; },
  kill: (type, d, side) => { window.__wild111.closeup(type, 'walk', d ?? .7, side || 0, {}); const r = ents.find(q => q.test111 && !q.dead && q.type === type); if (!r) return null; delete r.hold111; r.hp = 0; makeCarcass72(r, null); return true; },
  stray: name => isStray111({ K: { name } }),
  /* drop one dead on the steepest ground near you, to watch it slide; then where it got to */
  slope: (type, min) => { let best = null; for (let i = 0; i < 400; i++) { const a = i * 2.39996, r = 3 + (i % 40) * .6, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, y = surfaceY(x, z); if (y < SEA) continue; const [gx, gz] = grad111(x, z), sl = Math.hypot(gx, gz); if (sl > (min || .8) && sl < 2.2 && (!best || sl > best.sl)) best = { x, z, sl }; } if (!best) return null;
    window.__wild111.closeup(type, 'walk', .7, 0, {}); const e = ents.find(q => q.test111 && !q.dead && q.type === type); if (!e) return null; delete e.hold111; e.x = best.x; e.z = best.z; e.y = surfaceY(best.x, best.z); e.hp = 0; makeCarcass72(e, null); CARC111.slid = { e, x: e.x, z: e.z, y: e.y };
    P.x = best.x + 2.5; P.z = best.z + 2.5; P.y = surfaceY(P.x, P.z) + .05; return { sl: +best.sl.toFixed(2), deg: +(Math.atan(best.sl) * 57.3).toFixed(1) }; },
  slid: () => { const S = CARC111.slid; if (!S) return null; const e = S.e, r = e.rag111 || {}; return { moved: +Math.hypot(e.x - S.x, e.z - S.z).toFixed(2), drop: +(S.y - e.y).toFixed(2), v: +Math.hypot(r.vx || 0, r.vz || 0).toFixed(2), tumble: +((r.tum || 0)).toFixed(2), tilt: !!e.tilt111 }; }
};
/* ===================== [CARCASS v1.11] END ===================== */
