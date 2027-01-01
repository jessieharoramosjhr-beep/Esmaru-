/* =====================================================================================================================
   055zzz7f MADE16: a person made of parts, for the heirs' time and for anyone the game makes up.
   What: turns a recipe of about 500 bytes (dna.face16) into the points of a head: the average of three or four of our people,
   nine parts laid on it (brows, eyes, nose, mouth, jaw, chin, cheeks, ears, forehead), each from one of them, nine lines of
   proportion of the person's own, and whatever the player pulled. It also makes the recipes: a random mix, a child of two
   parents, a picked photo; it holds the rule, pulls a part by its ring, gives skin tones, words and a code to copy.
   Pure arithmetic: no page, no picture, no input. It runs in node as it runs in the game (tests/made-person.cjs).
   Why, in Jessie's words, 25 Dec 2026: "Make sure the create a character never gives anyone a full character model but instead
   a random mix of features, have the features like eyes, nose, mouth, jaw (with photos) that the character can pick and adjust
   using that of our existing models"; "still be able to adjust the features and stretch them out to their liking like in the sims 4";
   "photos of like the eyes, of the different noses, of like the jaw lines, of the face shapes, head shapes, all of that. I want you
   to be able to pick all of that and be able to make your character how you want it to look"; "make it so that you can make whoever".
   Who makes the face decides the rule (her answers of the same day):
   - What the GAME gives (random, child, a stir, townspeople) is always a mix: two parts of one person at most, five people at least,
     and LIMIT mm (root mean square over the front of the face, after the best turn, size and place) from every one of our people, as
     they are and at 25. What moves for that is the head under the parts and where the parts sit, never the shape of a part.
   - What a HAND picks or pulls is never nudged. A picked part keeps the shape of its photo; every part, face shape and head shape
     from one person gives exactly that person.
   - Two ranges (ends): the human one, a good deal wider than our own people, and behind the switch recipe.free the wide one. Even
     there the eyeball follows its lids, lids keep their thickness off the ball, lips never cross and skin that turned over is
     smoothed out (ballsOn, lids, lipsApart, unfold). Switched back, what was made stays, and pulls then only bring it nearer.
   Research and marks [S] sourced, [G] our choice: docs/HEIR-CREATOR.md. Layer mixing of parts: Blanz and Vetter 1999 [S].
   Pulling a point and finding the shapes that carry it there: Lewis and Anjyo 2010 [S]. Best turn between two point sets by one
   quaternion: Horn 1987, and its fast root by Theobald 2005 [S]. Skin from melanin and blood: Donner and Jensen 2006 [S], table [G].
   Frame rules: arrays are made once (newHead, grab); solve and pull make nothing new. Data: game/characters/parts (tools/creator).
   ===================================================================================================================== */
const MADE16 = (() => {
  const LIMIT = 2.0, FOLDS = 12, api = { ready: false, err: null, LIMIT, GIVERS: [], OUTLINES: [], FACES: [], HEADS: [], tall: 0 };
  const P9 = ['brows', 'eyes', 'nose', 'mouth', 'jaw', 'chin', 'cheeks', 'ears', 'forehead'];            // the order in the files and in head.move
  const ORDER = ['forehead', 'cheeks', 'jaw', 'ears', 'chin', 'brows', 'eyes', 'nose', 'mouth'].map(p => P9.indexOf(p));   // the order they are laid on
  const isPart = p => P9.includes(p), clip = (v, a, b) => v < a ? a : v > b ? b : v, step = (a, b, x) => { const t = clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- the shapes a player can pull, one line each ----------
     key | what the game's 5,000 points call it, with its two ends | least,most in hundredths | one way | the other way
     Ends: i decr/incr, u down/up, o in/out, f backward/forward, c concave/convex, z compress/uncompress. % is the left and the right one.
     Limits [G]: what our own people use (tools/people/cast), a quarter more, and plan-player.md section 6. ONLY EVER ADD AT THE END: codes count these lines. */
  const ENDS = { i: ['decr', 'incr'], u: ['down', 'up'], o: ['in', 'out'], f: ['backward', 'forward'], c: ['concave', 'convex'], z: ['compress', 'uncompress'] };
  const TABLE = `
face.w|own-face-wide:i|-80,80|narrower|wider
face.len|own-face-long:i|-80,80|shorter|longer
face.full|head-fat:i|-60,50|leaner|fuller
face.oval|<head-round>head-oval|-60,60|rounder|a longer oval
face.taper|<head-invertedtriangular>head-triangular|-60,60|narrow below|broad below
face.square|>head-square|0,80|softer|squarer
face.heart|>head-invertedtriangular|0,80|even|broad above, narrow below
face.diamond|>head-diamond|0,80|even|broad at the cheekbones
head.w|head-scale-horiz:i|-45,45|narrower|wider
head.h|head-scale-vert:i|-30,30|lower|higher
head.back|head-back-scale-depth:i|-45,45|flatter behind|fuller behind
head.d|head-scale-depth:i|-30,30|shallower|deeper
head.size|head-scale-horiz:i*.8+head-scale-vert:i*.6+head-scale-depth:i|-25,25|smaller|larger
head.angle|head-angle:o|-30,30|chin drawn in|chin carried out
head.crown|forehead-nubian:i|-20,20|a flat crown|a crown drawn up and back
forehead.w|forehead-temple:i|-80,80|narrow at the temples|broad at the temples
forehead.h|forehead-scale-vert:i|-35,35|lower|higher
forehead.out|forehead-trans:f|-55,55|sloping back|standing forward
brows.gap|own-brow-gap:i|-100,100|closer together|further apart
brows.up|eyebrows-trans:u|-80,80|lower|higher
brows.out|eyebrows-trans:f|-50,50|a flatter ridge|a heavier ridge
brows.tilt|eyebrows-angle:u*-1|-70,70|falling outward|rising outward
brows.thick||-40,40|finer|thicker
brows.arch|own-brow-arch:i|-100,100|straighter|more arched
eyes.w|own-eye-wide:i|-60,60|shorter|longer
eyes.open|%-eye-height1:i+%-eye-height2:i+%-eye-height3:i|-80,80|narrower|wider open
eyes.out|%-own-eye-deep:i|-80,80|deeper set|further forward
eyes.gap|%-eye-trans:o|-80,80|closer together|further apart
eyes.up|%-eye-trans:u|-80,80|lower|higher
eyes.tilt|%-eye-corner1:u+%-eye-corner2:u*-.8|-80,80|falling outward|rising outward
eyes.size|%-eye-scale:i|-35,60|smaller|larger
eyes.lidup|%-own-lid-up:i|-80,80|a lower upper lid|a higher upper lid
eyes.lidlow|%-own-lid-low:i|-80,80|a higher lower lid|a lower lower lid
eyes.upper|%-eye-height2:i|-80,80|narrow in the middle|round in the middle
eyes.fold|%-eye-eyefold:u|-80,80|a heavy lid|a clear lid
eyes.foldtilt|%-eye-eyefold-angle:u*-1|-60,60|lid falling outward|lid rising outward
eyes.bag|%-eye-bag:i|-60,100|flat below|full below
eyes.bagup|%-eye-bag-height:i|-60,60|a short lower lid|a deep lower lid
eyes.inner|%-eye-corner2:u|-80,80|inner corner lower|inner corner higher
eyes.in|%-eye-push2:o*-1|-70,70|inner corner nearer the nose|inner corner further from the nose
eyes.epic|%-eye-epicanthus:o|-60,60|inner corner open|inner corner folded
eyes.outer|%-eye-corner1:u|-80,80|outer corner lower|outer corner higher
eyes.out2|%-eye-push1:o|-60,60|outer corner drawn in|outer corner drawn out
eyes.h1|%-eye-height1:i|-80,80|closer at the nose|wider at the nose
eyes.h3|%-eye-height3:i|-80,80|closer outside|wider outside
cheeks.bone|%-cheek-bones:i|-90,110|flat cheekbones|broad cheekbones
cheeks.up|%-cheek-trans:u|-70,70|lower|higher
cheeks.out|own-cheek-out:i|-100,100|further back|further forward
cheeks.full|%-cheek-volume:i|-90,80|hollower|fuller
cheeks.inner|%-cheek-inner:i|-60,60|sunken beside the mouth|full beside the mouth
nose.w|nose-scale-horiz:i|-90,100|narrower|wider
nose.len|nose-scale-vert:i|-70,70|shorter|longer
nose.out|nose-scale-depth:i|-70,70|flatter|standing out more
nose.up|nose-trans:u|-80,80|lower|higher
nose.fwd|nose-trans:f|-40,40|further back|further forward
nose.turn|nose-trans:o|-40,40|bent to one side|bent to the other
nose.size|nose-scale-horiz:i+nose-scale-vert:i+nose-scale-depth:i|-50,50|smaller|larger
nose.tip|nose-point:u|-60,60|tip lower|tip turned up
nose.tipw|nose-point-width:i|-80,80|a narrow tip|a broad tip
nose.tipr|nose-volume:i|-60,80|a sharper tip|a rounder tip
nose.root|nose-width1:i|-80,80|narrow at the root|broad at the root
nose.greek|nose-greek:i|-60,60|a deep root|straight from the forehead
nose.hump|nose-hump:i|-80,100|a flat bridge|a bump on the bridge
nose.curve|nose-curve:c|-60,60|a hollow bridge|an arched bridge
nose.mid|nose-width2:i|-80,100|a narrow bridge|a broad bridge
nose.press|nose-compression:z|-50,50|pressed in|standing free
nose.wing|nose-nostrils-width:i|-80,80|narrow nostrils|broad nostrils
nose.wingup|nose-nostrils-angle:u|-80,80|nostrils lower|nostrils higher
nose.flare|nose-flaring:i|-80,100|closed nostrils|flared nostrils
nose.low|nose-width3:i|-80,100|narrow below|broad below
nose.base|nose-base:u|-60,60|base lower|base higher
nose.septum|nose-septumangle:i|-60,60|foot turned down|foot turned up
mouth.w|mouth-scale-horiz:i|-90,100|narrower|wider
mouth.full|mouth-upperlip-volume:i*.8+mouth-lowerlip-volume:i*.8+mouth-scale-vert:i*.6|-90,90|thinner lips|fuller lips
mouth.h|mouth-scale-vert:i|-80,80|lower lips|higher lips
mouth.out|mouth-scale-depth:i|-60,60|flatter|standing out more
mouth.up|mouth-trans:u|-60,60|lower|higher
mouth.fwd|mouth-trans:f|-40,40|further back|further forward
mouth.side|mouth-trans:o|-30,30|to one side|to the other side
mouth.tilt|mouth-angles:u|-80,80|corners falling|corners rising
mouth.size|mouth-scale-horiz:i+mouth-scale-vert:i+mouth-scale-depth:i|-60,60|smaller|larger
mouth.ulip|mouth-upperlip-height:i|-80,80|a low upper lip|a high upper lip
mouth.uvol|mouth-upperlip-volume:i|-90,90|a thin upper lip|a full upper lip
mouth.umid|mouth-upperlip-middle:u|-60,60|low in the middle|high in the middle
mouth.uw|mouth-upperlip-width:i|-60,60|a short upper lip|a long upper lip
mouth.uext|mouth-upperlip-ext:u|-60,60|falling outside|rising outside
mouth.llip|mouth-lowerlip-height:i|-80,80|a low lower lip|a deep lower lip
mouth.lvol|mouth-lowerlip-volume:i|-90,90|a thin lower lip|a full lower lip
mouth.lmid|mouth-lowerlip-middle:u|-60,60|high in the middle|deep in the middle
mouth.lw|mouth-lowerlip-width:i|-60,60|a short lower lip|a long lower lip
mouth.lext|mouth-lowerlip-ext:u|-60,60|rising outside|falling outside
mouth.bow|mouth-cupidsbow:i|-100,100|a flat bow|a deep bow
mouth.boww|mouth-cupidsbow-width:i|-100,100|a narrow bow|a wide bow
mouth.groove|mouth-philtrum-volume:i|-100,100|a flat groove|a deep groove
mouth.dimple|mouth-dimples:o|-80,80|dimples|no dimples
mouth.lines|mouth-laugh-lines:o|-60,60|lines beside the mouth|no lines beside the mouth
jaw.w|own-jaw-wide:i|-90,90|narrower|wider
jaw.drop|chin-jaw-drop:i|-80,80|higher|lower
jaw.out|chin-prognathism:i|-60,60|set back|jutting
jaw.square|<head-square*-.7>head-square|-60,60|rounder|squarer
jaw.corner|own-jaw-corner:i|-100,100|soft corners|strong corners
jaw.deep|chin-bones:i|-60,50|a slight jawbone|a heavy jawbone
chin.w|chin-width:i|-70,70|narrower|wider
chin.len|chin-height:i|-35,35|shorter|longer
chin.out|chin-prominent:i|-70,70|further back|further forward
chin.point|>chin-triangle|0,80|rounder|pointed
chin.size|chin-width:i*.7+chin-height:i*.5|-60,60|smaller|larger
chin.cleft|chin-cleft:i|-60,100|smooth|cleft
chin.under|neck-double:i|-50,60|tight below|soft below
ears.out|%-ear-wing:i|-80,80|close to the head|standing out
ears.h|%-ear-scale-vert:i|-60,60|shorter|longer
ears.d|%-ear-scale-depth:i|-60,60|narrower|deeper
ears.up|%-ear-trans:u|-30,30|lower|higher
ears.fwd|%-ear-trans:f|-30,30|further back|further forward
ears.turn|%-ear-rot:f|-80,80|leaning back|leaning forward
ears.size|%-ear-scale:i|-60,60|smaller|larger
ears.lobe|%-ear-lobe:i|-80,80|a small lobe|a long lobe
ears.rim|%-ear-flap:i|-60,60|a flat rim|a folded rim
ears.round|>%-ear-shape-round|0,60|longer|rounder
ears.point|>%-ear-shape-pointed|0,20|rounder|pointed above`;
  const WIDE = 2.2;                    // the switch "No limits": how much further than the human range a shape goes [G]; what breaks or turns ugly earlier is listed in LESS (tests/made-person.cjs, ends)
  const LESS = { 'face.w': [1.6, 2.2], 'eyes.open': [2.2, 1.7], 'nose.w': [1.6, 2.2], 'nose.out': [1.3, 2.2], 'nose.size': [1.5, 2.2], 'brows.up': [1.4, 1.8], 'brows.tilt': [1.4, 1.6], 'eyes.up': [1.6, 1.4], 'eyes.gap': [1.6, 1.4], 'eyes.out': [1.6, 1.4], 'eyes.tilt': [1.4, 1.4], 'eyes.lidlow': [1.4, 1.8], 'eyes.outer': [1.6, 1.4], 'eyes.size': [1.4, 1.8], 'eyes.out2': [1.4, 1.6], 'eyes.in': [1.4, 1.6], 'face.len': [1.6, 1.8], 'cheeks.full': [1.7, 1.7], 'cheeks.up': [1.7, 1.7], 'cheeks.inner': [2, 1.7], 'mouth.w': [1.4, 1.8], 'mouth.size': [1.2, 1.8], 'mouth.h': [1.3, 1.8], 'mouth.up': [1.8, 1.5], 'mouth.tilt': [1.6, 1.6], 'jaw.w': [1.5, 2], 'jaw.out': [1.7, 1.7], 'ears.out': [1.2, 2.2], 'ears.point': [1, 3], 'head.crown': [1.5, 1.5] };
  const GROUP = { head: 'head', forehead: 'forehead', eyebrows: 'eyebrows', eye: 'eyes', cheek: 'cheek', nose: 'nose', mouth: 'mouth', chin: 'chin', ear: 'ears', neck: 'neck', own: 'own' };
  const full = n => GROUP[n.replace('%-', '').split('-')[0]] + '/' + n, SHAPES = {}, KEYS = [];
  for (const l of TABLE.trim().split('\n')) {
    const [key, what, lim, less, more] = l.split('|'), lo = [], hi = [], put = (a, n, w) => a.push(w === 1 ? full(n) : full(n) + '*' + w), [min, max] = lim.split(',').map(Number), m = /^(?:<([^>]*))?>(.*)$/.exec(what);
    if (m) { if (m[1]) put(lo, m[1], 1); put(hi, m[2], 1); }
    else if (what) for (const t of what.split('+')) { const [n, e] = t.split(':'), w = Number(e.split('*')[1] || 1), [a, b] = ENDS[e[0]]; put(lo, n + '-' + (w < 0 ? b : a), Math.abs(w)); put(hi, n + '-' + (w < 0 ? a : b), Math.abs(w)); }
    SHAPES[key] = { key, part: key.split('.')[0], lo, hi, min, max, less, more, small: false, pair: what.includes('%'), human: [min, max], wide: [Math.round(min * (LESS[key] || [WIDE])[0]), Math.round(max * (LESS[key] || [0, WIDE])[1])] }; KEYS.push(key);
  }
  api.SHAPES = SHAPES; api.KEYS = KEYS; api.ends = (key, free) => { const s = SHAPES[key]; return s ? free ? s.wide : s.human : null; };

  /* ---------- the parts, from top to bottom, and what the ring does on each: [sideways, up and down]; for size: [turn, size] ---------- */
  const PARTS = [], PULLS = {}, part = (id, word, front, side, move, sideMove, size, sideSize, of) => {
    PARTS.push({ id, word, small: !!of, ...(of ? { of } : {}) }); const t = s => (s || '').split(' ').filter(Boolean).map(k => k === '-' ? null : k);
    PULLS[id] = { front: { pull: t(front), move: t(move), size: t(size) }, side: { pull: t(side || front), move: t(sideMove || move), size: t(sideSize || size) } };
    if (of) for (const v of ['front', 'side']) for (const q of ['pull', 'move', 'size']) for (const k of PULLS[id][v][q]) if (k && !PARTS.some(p => !p.small && Object.values(PULLS[p.id]).some(a => Object.values(a).some(l => l.includes(k))))) SHAPES[k].small = true;
  };
  part('face', 'Face shape', 'face.w face.len', 'face.full face.len', '', '', 'face.taper face.full');
  part('head', 'Head shape', 'head.w head.h', 'head.back head.h', '', '', '- head.size', 'head.angle head.size');
  part('forehead', 'Forehead', 'forehead.w forehead.h', 'forehead.out forehead.h', '', '', '');
  part('brows', 'Brows', 'brows.gap brows.up', 'brows.out brows.up', 'brows.gap brows.up', 'brows.out brows.up', 'brows.tilt brows.thick');
  part('eyes', 'Eyes', 'eyes.w eyes.open', 'eyes.out eyes.open', 'eyes.gap eyes.up', 'eyes.out eyes.up', 'eyes.tilt eyes.size');
  part('ears', 'Ears', 'ears.out ears.h', 'ears.d ears.h', '- ears.up', 'ears.fwd ears.up', 'ears.turn ears.size');
  part('cheeks', 'Cheeks', 'cheeks.bone cheeks.up', 'cheeks.out cheeks.up', 'cheeks.bone cheeks.up', 'cheeks.out cheeks.up', '- cheeks.full');
  part('nose', 'Nose', 'nose.w nose.len', 'nose.out nose.len', '- nose.up', 'nose.fwd nose.up', 'nose.turn nose.size', 'nose.tip nose.size');
  part('mouth', 'Mouth', 'mouth.w mouth.full', 'mouth.out mouth.full', 'mouth.side mouth.up', 'mouth.fwd mouth.up', 'mouth.tilt mouth.size');
  part('jaw', 'Jaw', 'jaw.w jaw.drop', 'jaw.out jaw.drop', '', '', 'jaw.square jaw.deep');
  part('chin', 'Chin', 'chin.w chin.len', 'chin.out chin.len', '', '', 'chin.point chin.size');
  part('brows.peak', 'Peak of the brow', '- brows.arch', '', '', '', '', '', 'brows');
  part('eyes.lid', 'Upper lid', '- eyes.lidup', '', '- eyes.fold', '', 'eyes.foldtilt eyes.upper', '', 'eyes');
  part('eyes.below', 'Lower lid', '- eyes.lidlow', 'eyes.bag eyes.lidlow', '- eyes.bagup', '', '- eyes.bag', '', 'eyes');
  part('eyes.in', 'Inner corner', 'eyes.in eyes.inner', '', '', '', 'eyes.epic eyes.h1', '', 'eyes');
  part('eyes.end', 'Outer corner', 'eyes.out2 eyes.outer', '', '', '', '- eyes.h3', '', 'eyes');
  part('cheeks.hollow', 'Hollow of the cheek', 'cheeks.full -', 'cheeks.inner -', '', '', '- cheeks.inner', '', 'cheeks');
  part('nose.top', 'Root of the nose', 'nose.root -', 'nose.greek -', '', '', '', '', 'nose');
  part('nose.bridge', 'Bridge', 'nose.mid -', 'nose.hump -', '', '', 'nose.curve nose.press', '', 'nose');
  part('nose.end', 'Tip', 'nose.tipw nose.tip', 'nose.out nose.tip', '', '', '- nose.tipr', '', 'nose');
  part('nose.wings', 'Nostrils', 'nose.wing nose.wingup', '', '', '', '- nose.flare', '', 'nose');
  part('nose.foot', 'Base of the nose', 'nose.low nose.base', '- nose.base', '', '', '- nose.septum', '', 'nose');
  part('mouth.lip', 'Upper lip', 'mouth.uw mouth.ulip', '', '- mouth.umid', '', 'mouth.uext mouth.uvol', '', 'mouth');
  part('mouth.under', 'Lower lip', 'mouth.lw mouth.llip', '', '- mouth.lmid', '', 'mouth.lext mouth.lvol', '', 'mouth');
  part('mouth.cupid', 'Bow of the lip', 'mouth.boww mouth.bow', '', '', '', '', '', 'mouth');
  part('mouth.furrow', 'Groove above the lip', '- mouth.groove', 'mouth.groove -', '', '', '', '', 'mouth');
  part('mouth.ends', 'Corners of the mouth', 'mouth.dimple mouth.tilt', '', '', '', '- mouth.lines', '', 'mouth');
  part('jaw.edge', 'Corner of the jaw', 'jaw.corner jaw.drop', '', '', '', '', '', 'jaw');
  part('chin.dip', 'Dip in the chin', '- chin.cleft', 'chin.cleft -', '', '', '', '', 'chin');
  part('chin.below', 'Under the chin', '- chin.under', '', '', '', '', '', 'chin');
  part('ears.end', 'Ear lobe', '- ears.lobe', '', '', '', '', '', 'ears');
  part('ears.edge', 'Rim of the ear', 'ears.rim ears.round', '', '', '', '', '', 'ears');
  api.PARTS = PARTS; api.PULLS = PULLS;

  /* ---------- the nine lines of the person's own: the head's go on before the parts are laid on it, the others only shift a whole part ---------- */
  const LINES = [['head-scale-horiz:i', 1], ['head-scale-vert:i', .4], ['head-scale-depth:i', .45], ['forehead-scale-vert:i', 1], ['nose-trans:u', 1, 'nose'], ['mouth-trans:u', 1, 'mouth'], ['%-eye-trans:u', 1, 'eyes'], ['%-eye-trans:o', 1, 'eyes', 1], ['eyebrows-trans:u', 1, 'brows']]
    .map(([n, half, p, apart]) => { const [q, e] = n.split(':'), f = k => full(q + '-' + ENDS[e][k]); return { lo: f(0), hi: f(1), half, part: p ? P9.indexOf(p) : -1, apart: !!apart, mm: 1 }; });
  const HL = 4, NL = LINES.length, CAP = .55, T0 = .45, TOP = 1.1;
const OUTL = { faces: [['f1', 'round', { 'face.oval': -60 }], ['f2', 'square', { 'face.square': 70 }], ['f3', 'long', { 'face.len': 60 }], ['f4', 'heart', { 'face.heart': 70 }]], skulls: [['h1', 'high', { 'head.h': 26 }], ['h2', 'broad', { 'head.w': 34 }], ['h3', 'narrow', { 'head.w': -34 }], ['h4', 'deep', { 'head.d': 26, 'head.back': 18 }]] };

  /* ---------- numbers out of a seed: the same on every machine ---------- */
  function rng(seed) { let a = seed >>> 0; const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; r.n = () => { let u = r(); if (u < 1e-9) u = 1e-9; return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307179586 * r()); }; r.of = a => a[Math.min(a.length - 1, r() * a.length | 0)]; return r; }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const mix2 = (a, b) => { let h = Math.imul(a ^ b, 2654435761); h ^= h >>> 15; return Math.imul(h, 2246822519) >>> 0; };

  /* ---------- the data ---------- */
  let rvAt, rvIx, nh = 0, U = 2e-5, mean, heads, masks, kind, tri, weld, hp, hi_, hw, MT, MP, n5 = 0, d5, side5, fade, FULL, SMALL, CK = [], Q9 = new Float64Array(9), K1 = 1, rimIx, baseFold, eye0, women, men, ao, tri9;
  const typed = { i16: Int16Array, u16: Uint16Array, u8: Uint8Array, i8: Int8Array, f32: Float32Array, u32: Uint32Array };
  function shapesOfGame() {        // the game's own 5,000 points and their shapes (010, MH); in node the same file, read here
    if (typeof mhInit === 'function' && typeof MH !== 'undefined' && mhInit()) return { T: MH.T, pos: MH.pos, lm: MH.lm };
    if (typeof MHD === 'undefined') throw Error('the shapes of the game are not there');
    const B = s => { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u.buffer; }, T = {};
    for (const k in MHD.t) { const t = MHD.t[k]; T[k] = { i: new Uint16Array(B(t[0])), o: new Int16Array(B(t[1])), s: t[2] }; }
    return { T, pos: new Float32Array(B(MHD.pos)), lm: MHD.lm };
  }
  // shapes nobody made: brows apart, brow's peak, longer eye, eye deeper, each lid by itself, cheekbone forward, corner and width of the jaw, width and length of the face.
  // Worked out from the 5,000 points (decimetres, z forward); a unit is about as strong as its neighbours' [G]
  function ownShapes(S) {
    const { pos: p, T } = S, n = p.length / 3, mag = names => { const m = new Float32Array(n); for (const nm of names) { const t = T[nm]; for (let j = 0; j < t.i.length; j++) m[t.i[j]] = Math.max(m[t.i[j]], Math.hypot(t.o[j * 3], t.o[j * 3 + 1], t.o[j * 3 + 2]) * t.s); } let q = 0; for (const v of m) q = Math.max(q, v); for (let i = 0; i < n; i++) m[i] /= q; return m; };
    const make = (name, f) => { for (const [e, g] of [['decr', -1], ['incr', 1]]) { const I = [], O = [], o = [0, 0, 0]; for (let i = 0; i < n; i++) { o[0] = o[1] = o[2] = 0; f(i, p[i * 3], p[i * 3 + 1], p[i * 3 + 2], o); if (Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) > 2e-5) { I.push(i); O.push(o[0] * g, o[1] * g, o[2] * g); } } T['own/' + (name[1] === '#' ? name[0] + '-own-' + name.slice(2) : 'own-' + name) + '-' + e] = { i: Uint16Array.from(I), o: Float32Array.from(O), s: 1 }; } };
    const br = mag(['eyebrows/eyebrows-trans-up']), ck = mag(['cheek/l-cheek-bones-incr', 'cheek/r-cheek-bones-incr']), jw = mag(['chin/chin-bones-incr']), ey = { l: mag(['eyes/l-eye-scale-incr', 'eyes/l-eye-height2-incr']), r: mag(['eyes/r-eye-scale-incr', 'eyes/r-eye-height2-incr']) };
    const mid = m => { let x = 0, y = 0, z = 0, w = 0; for (let i = 0; i < n; i++) { const q = m[i] * m[i]; x += p[i * 3] * q; y += p[i * 3 + 1] * q; z += p[i * 3 + 2] * q; w += q; } return [x / w, y / w, z / w]; }, cl = mid(ey.l), cr = mid(ey.r), s = Math.sign(cl[0]);      // s: which way her left is in these points
    make('brow-gap', (i, x, y, z, o) => { o[0] = (x < 0 ? -1 : 1) * step(.02, .16, Math.abs(x)) * step(.10, .75, br[i]) * .045; });
    make('brow-arch', (i, x, y, z, o) => { const a = Math.abs(x) - Math.abs(cl[0]) - .04, w = step(.10, .75, br[i]); o[1] = w * .045 * (Math.exp(-a * a / .012) - .45 * Math.exp(-(a + .22) * (a + .22) / .014)); });
    make('eye-wide', (i, x, y, z, o) => { for (const [m, c] of [[ey.l, cl], [ey.r, cr]]) { const w = step(.05, .6, m[i]); if (w) { o[0] += (x - c[0]) * w * .17; o[2] += -Math.abs(x - c[0]) * w * .03; } } });
    make('cheek-out', (i, x, y, z, o) => { o[2] = step(.06, .7, ck[i]) * .055; });
    // the corner of the jaw: where the jaw's own shape is felt, low and far to the side
    let jx = 0, jy = 0, jz = 0, q = 0; for (let i = 0; i < n; i++) if (jw[i] > .75) { const w = Math.abs(p[i * 3]) ** 4; jx += Math.abs(p[i * 3]) * w; jy += p[i * 3 + 1] * w; jz += p[i * 3 + 2] * w; q += w; } jx /= q; jy /= q; jz /= q;
    make('jaw-corner', (i, x, y, z, o) => { const d = ((Math.abs(x) - jx) ** 2 + (y - jy) ** 2 + (z - jz) ** 2) / .055, w = Math.exp(-d) * step(.15, .5, jw[i]); o[0] = (x < 0 ? -1 : 1) * w * .055; o[2] = -w * .012; });
    // the jaw from the ear to the chin, out to the side, and nothing of the neck behind and below it
    make('jaw-wide', (i, x, y, z, o) => { const a = Math.abs(x); o[0] = (x < 0 ? -1 : 1) * .085 * step(.08, .42, a) * step(jy + .62, jy + .12, y) * step(jy - .42, jy - .16, y - (z - jz) * .28 + .1) * step(jz - .5, jz - .12, z); });
    // the face as a whole: wider by its own width, longer from the eyes down. The features ride along unchanged (stiff)
    const eh = (cl[1] + cr[1]) / 2, low = p[S.lm.chin * 3 + 1];
    make('face-wide', (i, x, y, z, o) => { o[0] = x * .13 * step(eh + .55, eh + .05, y) * step(low - .34, low - .06, y - (z - 1.2) * .18) * step(-.15, .55, z); });
    make('face-long', (i, x, y, z, o) => { o[1] = -.10 * step(eh + .05, low + .30, y) * step(-.05, .85, z); });
    for (const q of ['l', 'r']) {
      const reg = mag(['eyes/' + q + '-eye-trans-up']); make(q + '#eye-deep', (i, x, y, z, o) => { o[2] = step(.08, .75, reg[i]) * .045; });
      for (const [e, up] of [['incr', 1], ['decr', -1]]) {          // the opening of the eye, taken apart into the lid above and the lid below
        const D = new Float32Array(n * 3); for (const h of [1, 2, 3]) { const t = T['eyes/' + q + '-eye-height' + h + '-' + e]; for (let j = 0; j < t.i.length; j++) for (let k = 0; k < 3; k++) D[t.i[j] * 3 + k] += t.o[j * 3 + k] * t.s; }
        for (const [name, sg] of [['lid-up', up], ['lid-low', -up]]) { const I = [], O = []; for (let i = 0; i < n; i++) { const v = D[i * 3 + 1] * sg; if (v > 1e-5) { I.push(i); O.push(D[i * 3], D[i * 3 + 1], D[i * 3 + 2]); } } T['own/' + q + '-own-' + name + '-' + e] = { i: Uint16Array.from(I), o: Float32Array.from(O), s: 1 }; }
      }
    }
    return s;
  }
  const terms = {};                    // "group/%-name*w" -> [[real name, weight, side]]: side 0 both halves by place, 1 her left, 2 her right
  function term(n) { let t = terms[n]; if (t) return t; const [q, w] = n.split('*'), f = Number(w || 1); t = q.includes('%') ? [[q.replace('%', 'l'), f, 1], [q.replace('%', 'r'), f, 2]] : [[q, f, 0]]; for (const [m] of t) if (!MT[m]) throw Error('no shape ' + m); return terms[n] = t; }
  function add5(name, l, r) {          // a shape onto the 5,000 points, the left and the right half by their own amount (1 = full)
    for (const [m, f, s] of term(name)) {
      const t = MT[m], I = t.i, O = t.o, a = l * f * t.s, b = r * f * t.s, n = I.length; if (s === 1 && !a || s === 2 && !b || !a && !b) continue;
      if (s || a === b) { const w = s === 2 ? b : a; for (let j = 0, o = 0; j < n; j++, o += 3) { const q = I[j] * 3; d5[q] += O[o] * w; d5[q + 1] += O[o + 1] * w; d5[q + 2] += O[o + 2] * w; } }
      else for (let j = 0, o = 0; j < n; j++, o += 3) { const q = I[j] * 3, w = b + (a - b) * side5[I[j]]; d5[q] += O[o] * w; d5[q + 1] += O[o + 1] * w; d5[q + 2] += O[o + 2] * w; }
    }
  }
  function addShape(key, v, k) {       // v: hundredths, one number or [left, right]
    const s = SHAPES[key]; if (!s || v == null) return; let l = v, r = v; if (typeof v !== 'number') { l = v[0]; r = v[1]; } l = clip(l, s.wide[0], s.wide[1]) * .01 * k; r = clip(r, s.wide[0], s.wide[1]) * .01 * k;
    for (const n of s.lo) add5(n, l < 0 ? -l : 0, r < 0 ? -r : 0); for (const n of s.hi) add5(n, l > 0 ? l : 0, r > 0 ? r : 0);
  }
  function spread(g, P, w) {           // the 5,000 points' moves onto the fine head's, added to P
    const n = g.n, ix = g.ix, a = Q9;
    for (let i = 0; i < n; i++) {
      const q = ix ? ix[i] : i; let x = 0, y = 0, z = 0; for (let k = hp[q], e = hp[q + 1]; k < e; k++) { const c = hw[k], j = hi_[k] * 3; x += d5[j] * c; y += d5[j + 1] * c; z += d5[j + 2] * c; }
      if (x === 0 && y === 0 && z === 0) continue; const f = fade[q] * w, o = i * 3; P[o] += (a[0] * x + a[1] * y + a[2] * z) * f; P[o + 1] += (a[3] * x + a[4] * y + a[5] * z) * f; P[o + 2] += (a[6] * x + a[7] * y + a[8] * z) * f;
    }
  }

  /* ---------- the best turn, size and place from X onto Y over weighted points (Horn; the root by Newton, Theobald) ---------- */
  const F = { q: new Float64Array(4), R: new Float64Array(9), s: 1, a: new Float64Array(3), c: new Float64Array(3), l: 0 }, det3 = (a, b, c, d, e, f, g, h, i) => a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  function root(xx, xy, xz, yx, yy, yz, zx, zy, zz, E) {        // the largest eigenvalue of Horn's matrix; E is above it
    const c2 = -2 * (xx * xx + xy * xy + xz * xz + yx * yx + yy * yy + yz * yz + zx * zx + zy * zy + zz * zz), c1 = -8 * det3(xx, xy, xz, yx, yy, yz, zx, zy, zz);
    const a = xx + yy + zz, b = yz - zy, c = zx - xz, d = xy - yx, e = xx - yy - zz, f = xy + yx, g = zx + xz, h = yy - xx - zz, i = yz + zy, j = zz - xx - yy;
    const c0 = a * det3(e, f, g, f, h, i, g, i, j) - b * det3(b, f, g, c, h, i, d, i, j) + c * det3(b, e, g, c, f, i, d, g, j) - d * det3(b, e, f, c, f, h, d, g, i);
    let x = E; for (let k = 0; k < 40; k++) { const x2 = x * x, p = ((x2 + c2) * x + c1) * x + c0, dp = (4 * x2 + 2 * c2) * x + c1; if (dp === 0) break; const t = p / dp; x -= t; if (Math.abs(t) < 1e-11 * E) break; } return x;
  }
  function fit(X, Y, ix, w) {
    let ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, W = 0; const n = ix ? ix.length : X.length / 3;
    for (let k = 0; k < n; k++) { const i = (ix ? ix[k] : k) * 3, u = w ? w[k] : 1; W += u; ax += X[i] * u; ay += X[i + 1] * u; az += X[i + 2] * u; cx += Y[i] * u; cy += Y[i + 1] * u; cz += Y[i + 2] * u; }
    ax /= W; ay /= W; az /= W; cx /= W; cy /= W; cz /= W; let xx = 0, xy = 0, xz = 0, yx = 0, yy = 0, yz = 0, zx = 0, zy = 0, zz = 0, A = 0, C = 0;
    for (let k = 0; k < n; k++) { const i = (ix ? ix[k] : k) * 3, u = w ? w[k] : 1, x = (X[i] - ax) * u, y = (X[i + 1] - ay) * u, z = (X[i + 2] - az) * u, p = Y[i] - cx, q = Y[i + 1] - cy, r = Y[i + 2] - cz; A += x * (X[i] - ax) + y * (X[i + 1] - ay) + z * (X[i + 2] - az); C += u * (p * p + q * q + r * r); xx += x * p; xy += x * q; xz += x * r; yx += y * p; yy += y * q; yz += y * r; zx += z * p; zy += z * q; zz += z * r; }
    const l = root(xx, xy, xz, yx, yy, yz, zx, zy, zz, (A + C) / 2), a = xx + yy + zz - l, b = yz - zy, c = zx - xz, d = xy - yx, e = xx - yy - zz - l, f = xy + yx, g = zx + xz, h = yy - xx - zz - l, i = yz + zy, j = zz - xx - yy - l;
    let q0 = det3(e, f, g, f, h, i, g, i, j), q1 = -det3(b, f, g, c, h, i, d, i, j), q2 = det3(b, e, g, c, f, i, d, g, j), q3 = -det3(b, e, f, c, f, h, d, g, i), m = Math.sqrt(q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3); if (!(m > 0)) { q0 = m = 1; q1 = q2 = q3 = 0; } if (q0 < 0) m = -m; q0 /= m; q1 /= m; q2 /= m; q3 /= m;
    const R = F.R; F.q[0] = q0; F.q[1] = q1; F.q[2] = q2; F.q[3] = q3; R[0] = 1 - 2 * (q2 * q2 + q3 * q3); R[1] = 2 * (q1 * q2 - q0 * q3); R[2] = 2 * (q1 * q3 + q0 * q2); R[3] = 2 * (q1 * q2 + q0 * q3); R[4] = 1 - 2 * (q1 * q1 + q3 * q3); R[5] = 2 * (q2 * q3 - q0 * q1); R[6] = 2 * (q1 * q3 - q0 * q2); R[7] = 2 * (q2 * q3 + q0 * q1); R[8] = 1 - 2 * (q1 * q1 + q2 * q2);
    F.s = A > 0 ? l / A : 1; F.a[0] = ax; F.a[1] = ay; F.a[2] = az; F.c[0] = cx; F.c[1] = cy; F.c[2] = cz; F.l = l; return F;
  }

  /* ---------- a set of points of the head: all of them, or the few that settle needs ---------- */
  let ckAll = null; const fitIx = [], fitW = [], shift = [];      // of each part: the points round it and their weights; of each line: its shift
  function Geo(ix) {
    const n = ix ? ix.length : nh, g = { n, ix, src: [], mean: null, mask: [], fit: [], hard: [], side: new Float32Array(n), P: new Float32Array(n * 3), H: new Float32Array(n * 3), S: new Float32Array(n * 3), par: [], F: null }, back = ix ? new Int32Array(nh).fill(-1) : null; if (ix) ix.forEach((q, i) => { back[q] = i; });
    g.mean = pick3(mean, ix, U); for (let i = 0; i < n; i++) { const q = ix ? ix[i] : i; g.side[i] = 1 - 2 * step(-.010, .010, mean[q * 3] * U); }      // 1 on her left (-x), -1 on her right
    for (let p = 0; p < 9; p++) { const I = [], w = []; for (let i = 0; i < n; i++) { const m = masks[p * nh + (ix ? ix[i] : i)]; if (m) { I.push(i); w.push(m / 255); } } g.mask.push({ ix: Uint16Array.from(I), w: Float32Array.from(w) }); g.fit.push(back ? Uint16Array.from(fitIx[p], q => back[q]) : fitIx[p]); g.hard.push(Uint16Array.from(back ? Array.from(ckAll).filter(q => masks[p * nh + q] > 250 && !kind[q]).map(q => back[q]) : Array.from(ckAll).filter(q => masks[p * nh + q] > 250 && !kind[q]))); }
    g.back = back; return g;
  }
  function pick3(A, ix, k, o = 0) { const n = ix ? ix.length : nh, B = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const q = ((ix ? ix[i] : i) + o) * 3, j = i * 3; B[j] = A[q] * k; B[j + 1] = A[q + 1] * k; B[j + 2] = A[q + 2] * k; } return B; }
  function giver(g, k) { let X = g.src[k]; if (!X) { X = g.src[k] = pick3(heads, g.ix, U, k * nh); for (let i = 0; i < X.length; i++) X[i] += g.mean[i]; } return X; }
  function meanOf(g, sex) { const k = sex === 'm' ? 'M' : 'W'; if (g[k]) return g[k]; const l = sex === 'm' ? men : women, X = g[k] = new Float32Array(g.n * 3); if (!l.length) { X.set(g.mean); return X; } for (const q of l) { const Y = giver(g, q); for (let i = 0; i < X.length; i++) X[i] += Y[i] / l.length; } return X; }

  /* ---------- a recipe, read: what is unknown shows the next best and stays in the recipe as it is ---------- */
  const numOf = {}, R_ = { sk: [], w: [], src: new Int16Array(9), own: new Float64Array(NL), much: new Float32Array(9) };
  const who = (id, salt) => id in numOf ? numOf[id] : hash(id + salt) % api.GIVERS.length;
  function readRecipe(r) {
    R_.sk.length = R_.w.length = 0; let t = 0; for (const [id, w] of r.skull || []) if (w > 0) { R_.sk.push(who(String(id), '')); R_.w.push(w); t += w; }
    if (!t) { api.GIVERS.forEach((_, k) => { R_.sk.push(k); R_.w.push(1); t++; }); } for (let i = 0; i < R_.w.length; i++) R_.w[i] /= t;
    for (let p = 0; p < 9; p++) { const id = (r.parts || {})[P9[p]]; R_.src[p] = id === 'm' ? -2 : id === 'f' ? -3 : id == null ? -1 : who(String(id), P9[p]); R_.much[p] = clip((r.much && r.much[P9[p]]) ?? 100, 0, 100) / 100; }
    for (let i = 0; i < NL; i++) R_.own[i] = clip(((r.own || [])[i] || 0) / 1000, -CAP, CAP); return R_;
  }
  const outline = (r, w) => { const id = r[w]; return id && api[w === 'face' ? 'FACES' : 'HEADS'].find(o => o.id === id); };
  function putOutline(o, front) { if (o) for (const k in o.sh) { const v = o.sh[k]; if (SHAPES[k]) { if (front === undefined || front === (SHAPES[k].part !== 'head')) addShape(k, v, 1); } else if (front === undefined || front === (k.slice(0, 5) !== 'head/')) add5(k.replace('*', '%-'), v, v); } }
  function before(r, own) {            // what goes on the averaged head before any part: a head shape, the head's own lines, the parents' head at half, what was pulled on the head
    d5.fill(0); putOutline(outline(r, 'head'), false);
    for (const s of ['m', 'f']) { const p = r.par && r.par[s]; if (p) for (const k in p) if (SHAPES[k] && SHAPES[k].part === 'head') addShape(k, p[k], .5); }
    for (const k in r.sh) if (SHAPES[k] && SHAPES[k].part === 'head') addShape(k, r.sh[k], 1);
    if (own) for (let i = 0; i < HL; i++) if (own[i]) { const w = Math.abs(own[i]); add5(own[i] < 0 ? LINES[i].lo : LINES[i].hi, w, w); }
  }
  function after(g, r, age) {          // into g.S: the outline of the face (the features ride on it unchanged), then what was pulled on the parts, then the years
    const S = g.S; S.fill(0); d5.fill(0); let any = false, f = outline(r, 'face'), h = outline(r, 'head');
    if (f) { putOutline(f); any = true; } if (h) { putOutline(h, true); any = true; } for (const k in r.sh) if (SHAPES[k] && SHAPES[k].part === 'face') { addShape(k, r.sh[k], 1); any = true; }
    if (any) { spread(g, S, 1); stiff(g, S); } let some = false; d5.fill(0);
    for (const k in r.sh) if (SHAPES[k] && SHAPES[k].part !== 'head' && SHAPES[k].part !== 'face' && !LIDS.has(k)) { addShape(k, r.sh[k], 1); some = true; }
    const y = years(age); if (y > 0) { some = true; for (const [n, w] of OLD) add5(n, w * y, w * y); } if (some) spread(g, S, 1);
    let lid = false; for (const k in r.sh) if (LIDS.has(k)) { if (!lid) d5.fill(0); addShape(k, r.sh[k], 1); lid = true; }
    if (lid) { if (g === FULL) { const L = g.L || (g.L = new Float32Array(S.length)); L.fill(0); spread(g, L, 1); const f = lidHold(g, L, r); api.lidPart = f; for (let i = 0; i < S.length; i++) S[i] += L[i] * f; } else spread(g, S, 1); }
    return any || some || lid;
  }
  const STIFF = [0, 1, 2, 3], md = new Float64Array(6);
  function stiff(g, S) {               // brows, eyes, nose and mouth keep their shape: inside them the move is the same for every point (one for her left, one for her right)
    for (const p of STIFF) {
      const I = g.mask[p].ix, W = g.mask[p].w, two = p < 2; md.fill(0); let a = 0, b = 0; const H = g.hard[p];
      for (let k = 0; k < H.length; k++) { const i = H[k] * 3, o = two && g.side[H[k]] < 0 ? 3 : 0; if (o) b++; else a++; md[o] += S[i]; md[o + 1] += S[i + 1]; md[o + 2] += S[i + 2]; }
      for (let c = 0; c < 3; c++) { md[c] /= a || 1; md[c + 3] = b ? md[c + 3] / b : md[c]; }
      for (let k = 0; k < I.length; k++) { const i = I[k] * 3, w = W[k], u = two ? (1 + g.side[I[k]]) / 2 : 1; for (let c = 0; c < 3; c++) S[i + c] += (md[c] * u + md[c + 3] * (1 - u) - S[i + c]) * w; }
    }
  }
  const OLD = [['head/head-age-incr', 1.1], ['eyes/%-eye-bag-incr', .55], ['eyes/%-eye-eyefold-down', .45], ['mouth/mouth-laugh-lines-in', .6], ['chin/chin-jaw-drop-incr', .3], ['neck/neck-double-incr', .3], ['mouth/mouth-upperlip-volume-decr', .3], ['mouth/mouth-lowerlip-volume-decr', .2], ['cheek/%-cheek-volume-decr', .3]].map(([n, w]) => [n, w]);
  const years = a => !(a > 30) ? 0 : a < 40 ? .2 * (a - 30) / 10 : a < 55 ? .2 + .3 * (a - 40) / 15 : Math.min(1.15, .5 + .5 * (a - 55) / 20);     // a fifth at 40, half at 55, all at 75 [G]
  api.years = years;
  function sources(g, r) {             // a parent without a model gives an average of their sex with their own shapes on it
    for (let p = 0; p < 9; p++) {
      const s = R_.src[p]; if (s >= 0) { g.par[p] = giver(g, s); continue; } if (s === -1) { g.par[p] = null; continue; }
      const w = s === -2 ? 'm' : 'f', X = g['v' + p] || (g['v' + p] = new Float32Array(g.n * 3)), q = r.par && r.par[w]; X.set(meanOf(g, w === 'm' ? 'f' : 'm')); if (q) { d5.fill(0); for (const k in q) if (SHAPES[k] && SHAPES[k].part === P9[p]) addShape(k, q[k], 1); spread(g, X, 1); } g.par[p] = X;
    }
  }
  function skull(g, P) { P.fill(0); for (let k = 0; k < R_.sk.length; k++) { const X = giver(g, R_.sk[k]), w = R_.w[k]; for (let i = 0; i < P.length; i++) P[i] += X[i] * w; } }
  const shv = new Float64Array(6);     // the shift of one part: x y z for both, then x y z that turns round between her left and her right
  function shiftOf(p, own) { shv.fill(0); for (let i = HL; i < NL; i++) { const l = LINES[i]; if (l.part !== p || !own[i]) continue; const v = shift[i][own[i] < 0 ? 0 : 1], w = Math.abs(own[i]), o = l.apart ? 3 : 0; shv[o] += v[0] * w; shv[o + 1] += v[1] * w; shv[o + 2] += v[2] * w; } }
  const got = { s: new Float32Array(9), M: null };
  function lay(g, P, own, M) {         // the nine parts onto the head: best fit on the ring of skin round each, then blended in by its weights
    for (const p of ORDER) {
      const X = g.par[p]; if (!X) continue; const f = fit(X, P, g.fit[p], fitW[p]), R = f.R, s = f.s, I = g.mask[p].ix, W = g.mask[p].w, m = R_.much[p]; got.s[p] = s; shiftOf(p, own);
      const r0 = R[0] * s, r1 = R[1] * s, r2 = R[2] * s, r3 = R[3] * s, r4 = R[4] * s, r5 = R[5] * s, r6 = R[6] * s, r7 = R[7] * s, r8 = R[8] * s, a = f.a, tx = f.c[0] - r0 * a[0] - r1 * a[1] - r2 * a[2] + shv[0], ty = f.c[1] - r3 * a[0] - r4 * a[1] - r5 * a[2] + shv[1], tz = f.c[2] - r6 * a[0] - r7 * a[1] - r8 * a[2] + shv[2], sx = shv[3], sy = shv[4], sz = shv[5], two = sx || sy || sz;
      for (let k = 0; k < I.length; k++) { const i = I[k] * 3, x = X[i], y = X[i + 1], z = X[i + 2], w = W[k] * m, e = two ? g.side[I[k]] : 0; P[i] += (r0 * x + r1 * y + r2 * z + tx + sx * e - P[i]) * w; P[i + 1] += (r3 * x + r4 * y + r5 * z + ty + sy * e - P[i + 1]) * w; P[i + 2] += (r6 * x + r7 * y + r8 * z + tz + sz * e - P[i + 2]) * w; }
      if (M) { const o = p * 7; M[o] = f.q[1]; M[o + 1] = f.q[2]; M[o + 2] = f.q[3]; M[o + 3] = s; M[o + 4] = tx; M[o + 5] = ty; M[o + 6] = tz; if (p === 1) { eyeShift[0] = sx; eyeShift[1] = sy; eyeShift[2] = sz; } }
    }
  }
  const eyeShift = new Float64Array(3);

  /* ---------- build: a recipe into a head ---------- */
  api.newHead = () => { const h = { P: new Float32Array(nh * 3), N: new Int8Array(nh * 4), eyes: [new Float32Array(4), new Float32Array(4)], move: new Float32Array(63), rim: new Float32Array(rimIx.length * 3), folds: 0, size: new Float32Array(9), home: new Float64Array(20), gap: gapU.map(l => new Float32Array(l.length)), bowl: bowl.map(l => new Float32Array(l.length * 3)), deep: new Float32Array(inAt.length) }; for (let i = 0; i < nh; i++) h.N[i * 4 + 3] = ao ? ao[i] : 127; for (let p = 0; p < 9; p++) h.move[p * 7 + 3] = 1; return h; };
  /* Between the brows two people meet: one's heavy brow over another's deep root of the nose made a shelf of fifty degrees, and its shadow drew the brows into one bar (27 Dec 2026).
     None of our own people has more than thirty-one there. So where it is steeper, the depth alone is evened out, a little wider each time, until it is as steep as a real face. */
  let lv = null; const STEEP = Math.tan(27 * Math.PI / 180);
  function levelOf() {
    const mid = [], at = new Map(), list = [], w = [], near = []; for (let i = 0; i < nh; i++) { const o = i * 3, x = mean[o] * U, y = mean[o + 1] * U, z = mean[o + 2] * U; if (kind[i] || weld[i] !== i || z > -.07 || Math.abs(x) > .026 || y < .096 || y > .146) continue; if (Math.abs(x) < .0012) mid.push(i); const q = Math.exp(-((x / .012) ** 4) - ((y - .119) / .017) ** 4); if (q > .02) { at.set(i, list.length); list.push(i); w.push(q); near.push(new Set()); } }
    for (let t = 0; t < tri.length; t += 3) for (let c = 0; c < 3; c++) { const a = at.get(weld[tri[t + c]]); if (a === undefined) continue; for (let d = 0; d < 3; d++) if (d !== c) near[a].add(weld[tri[t + d]]); }
    mid.sort((a, b) => mean[b * 3 + 1] - mean[a * 3 + 1]); const twins = []; for (let i = 0; i < nh; i++) if (weld[i] !== i && at.has(weld[i])) twins.push(i, weld[i]); return { mid, list, w, near: near.map(s => [...s]), z: new Float32Array(list.length), twins };
  }
  function level(P) {
    if (!lv) lv = levelOf(); const { mid, list, w, near, z, twins } = lv; let n = 0;
    for (; n < 50; n++) { let steep = 0; for (let k = 2; k < mid.length - 2; k++) { const a = mid[k - 1] * 3, b = mid[k + 1] * 3, dy = P[a + 1] - P[b + 1]; steep = Math.max(steep, (P[b + 2] - P[a + 2]) / Math.max(dy, 5e-4)); } if (steep <= STEEP) break;
      for (let k = 0; k < list.length; k++) { let s = 0; const l = near[k]; for (const j of l) s += P[j * 3 + 2]; z[k] = P[list[k] * 3 + 2] + (s / l.length - P[list[k] * 3 + 2]) * .9 * w[k]; } for (let k = 0; k < list.length; k++) P[list[k] * 3 + 2] = z[k]; }
    if (n) for (let k = 0; k < twins.length; k += 2) P[twins[k] * 3 + 2] = P[twins[k + 1] * 3 + 2]; api.levelled = n; return n;
  }
  let lidAt, lidN = 0, lidMin, near4 = [];
  /* ---------- growing up: the same face, younger (Jessie, 29 Dec 2026: "when there is children in the game that it can actually look like both parents and not look crazy") ----------
     A child is not a small grown-up: the skull is nearly done at five, the face under it is not; nose and jaw come last, girls' before boys' (docs/CHILDREN.md, [S]).
     Two moves for every point of the head. One is what the years do to anybody, from the way the game's own bodies grow, with their size, turn and place taken out so that only the change of
     shape is left. The other: what makes this face this face counts for less the younger it is, two fifths at one year, all of it at sixteen [G]. So a boy has his father's brow in small and
     grows into it, nobody is born with a ridge over the eyes or with lines, and it stays one person from the first year to the last */
  let gw = null; const GROWN = 16;
  function growth() {
    if (gw !== null) return gw; gw = false; const g = FULL, m = n5, X = new Float32Array(m * 3), low = []; let a = 1e9, b = -1e9; for (let i = 0; i < m; i++) { a = Math.min(a, MP[i * 3 + 1]); b = Math.max(b, MP[i * 3 + 1]); } for (let i = 0; i < m; i++) if (MP[i * 3 + 1] > a + (b - a) * .3) low.push(i);
    const ix = Uint16Array.from(low), high = P => { let u = -1, v = 1; for (let i = 0; i < nh; i++) { if (kind[i]) continue; u = Math.max(u, P[i * 3 + 1]); if (masks[P9.indexOf('chin') * nh + i] > 200) v = Math.min(v, P[i * 3 + 1]); } return u - v; }, h0 = high(g.mean);
    const make = age => {
      d5.fill(0); for (const e of ['african', 'asian', 'caucasian']) for (const s of ['female', 'male']) { if (!MT['macro/' + e + '-' + s + '-' + age]) return null; add5('macro/' + e + '-' + s + '-' + age, 1 / 6, 1 / 6); add5('macro/' + e + '-' + s + '-young', -1 / 6, -1 / 6); }
      for (let i = 0; i < m * 3; i++) X[i] = MP[i] + d5[i]; const f = fit(X, MP, ix, null), R = f.R, s = f.s, p = f.a, q = f.c;
      for (let i = 0; i < m * 3; i += 3) { const x = X[i] - p[0], y = X[i + 1] - p[1], z = X[i + 2] - p[2]; d5[i] = s * (R[0] * x + R[1] * y + R[2] * z) + q[0] - MP[i]; d5[i + 1] = s * (R[3] * x + R[4] * y + R[5] * z) + q[1] - MP[i + 1]; d5[i + 2] = s * (R[6] * x + R[7] * y + R[8] * z) + q[2] - MP[i + 2]; }
      let D = new Float32Array(nh * 3), E = new Float32Array(nh * 3); spread(g, D, 1);
      for (let it = 0; it < 30; it++) { for (let i = 0; i < nh; i++) { if (weld[i] !== i) continue; const a0 = nbAt[i], b0 = nbAt[i + 1], c = b0 - a0; for (let k = 0; k < 3; k++) { let v = 0; for (let j = a0; j < b0; j++) v += D[nbIx[j] * 3 + k]; E[i * 3 + k] = c ? D[i * 3 + k] * .5 + v / c * .5 : D[i * 3 + k]; } } const u = D; D = E; E = u; }
      for (let i = 0; i < nh; i++) if (weld[i] !== i) for (let k = 0; k < 3; k++) D[i * 3 + k] = D[weld[i] * 3 + k]; for (let i = 0; i < nh * 3; i++) E[i] = g.mean[i] + D[i]; const k = h0 / high(E); for (let i = 0; i < nh * 3; i++) D[i] = E[i] * k - g.mean[i]; return D; };
    const baby = make('baby'), child = make('child'); d5.fill(0); if (baby && child) gw = { baby, child }; return gw;
  }
  /* of an age: how much of the first year's shape, how much of an eleven-year-old's, and how much of what is this person's own */
  const young = age => { if (!(age < GROWN)) return null; const a = Math.max(1, age), t = (a - 1) / (GROWN - 1), b = Math.pow(Math.max(0, 1 - (a - 1) / 14), 1.25); return { b, c: a < 11 ? 1 - b : (1 - b) * (1 - Math.pow((a - 11) / 5, 2)), k: .42 + .58 * Math.pow(t, .85) }; };      /* the roundness of the first years fades until fifteen: with it gone at eleven, fourteen looked like twenty-four */
  api.young = young;
  function younger(g, P, y) { const w = growth(); if (!w) return false; const S = g.S, M = g.mean, B = w.baby, C = w.child, { b, c, k } = y; for (let i = 0; i < P.length; i++) S[i] = M[i] + B[i] * b + C[i] * c + (P[i] + S[i] - M[i]) * k - P[i];
    /* the mouth of the first years is small: narrower and less full than the shape lines leave it [G] */
    if (b > .02) { const q = 2 * nh; let n = 0, y0 = 0; for (let i = 0; i < nh; i++) if (masks[q + i] > 240) { n++; y0 += P[i * 3 + 1] + S[i * 3 + 1]; } y0 /= n || 1; for (let i = 0; i < nh; i++) { const w = masks[q + i] / 255 * b; if (!w) continue; const o = i * 3; S[o] -= (P[o] + S[o]) * .17 * w; S[o + 1] -= (P[o + 1] + S[o + 1] - y0) * .13 * w; } }
    return true; }
  api.build = (r, age, h) => {
    h = h || api.newHead(); const g = FULL, P = h.P, a = readRecipe(r); skull(g, P); before(r, a.own); spread(g, P, 1); (g.B1 || (g.B1 = new Float32Array(P.length))).set(P); sources(g, r); lay(g, P, a.own, h.move); level(P); { const k = metOf(r); if (g.met === k) P.set(g.E1); else { even(g, P, g.B1); (g.E1 || (g.E1 = new Float32Array(P.length))).set(P); g.met = k; } } h.size.set(got.s);
    eyesOn(r, h); homeOf(h, P); gapsOf(h, P); if (inside(P, h.deep, true)) inside(P, h.deep); g.P0 = P; const kid = young(age), pulled = after(g, r, age); if (kid && younger(g, P, kid) || pulled) { const S = g.S; g.B0 = g.B0 || new Float32Array(P.length); g.B0.set(P); for (let i = 0; i < P.length; i++) P[i] += S[i]; ballsOn(h, P); tidy(h); normals(h); h.folds = folds(P);
      h.fell = 0; if (h.folds > 2) { normals(g.B0, null); folds(g.B0, null, 1); for (let i = 0; i < P.length; i++) P[i] = g.B0[i] + S[i]; unfold(g.B0, S, P); ballsOn(h, P); tidy(h); normals(h); h.folds = folds(P); h.fell = badOf(P, uf.bad); normals(h); } inside(P, h.deep); rideOn(h, S); }
    else { tidy(h); normals(h); h.folds = folds(P); } for (let k = 0; k < rimIx.length; k++) { const i = rimIx[k] * 3; h.rim[k * 3] = P[i]; h.rim[k * 3 + 1] = P[i + 1]; h.rim[k * 3 + 2] = P[i + 2]; } return h;
  };
  function eyesOn(r, h) {              // the balls come with the eyes' giver, sized with their fit, never with what the player pulls: larger eyes open the lids
    const s = R_.src[1], E = s >= 0 ? api.GIVERS[s].eyes : eye0, M = h.move, x = M[7], y = M[8], z = M[9], w = Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z)), k = M[10], R = F.R;
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y); R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x); R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y); const m = R_.much[1];
    for (let e = 0; e < 2; e++) { const q = E[e], o = h.eyes[e], g = q[0] < 0 ? 1 : -1; for (let c = 0; c < 3; c++) o[c] = (R[c * 3] * q[0] + R[c * 3 + 1] * q[1] + R[c * 3 + 2] * q[2]) * k + M[11 + c] + eyeShift[c] * g; o[3] = q[3] * k; if (m < 1) { let v = 0; for (let c = 0; c < 4; c++) { v = 0; for (let j = 0; j < R_.sk.length; j++) v += api.GIVERS[R_.sk[j]].eyes[e][c] * R_.w[j]; o[c] = v + (o[c] - v) * m; } } lidFrom(e, s, q); }
  }
  // a lid may sit no deeper in the ball than it does at home
  function lidFrom(e, s, q) { const L = lidAt[e], X = s >= 0 ? giver(FULL, s) : FULL.mean, m = lidMin[e]; for (let k = 0; k < L.length; k++) { const i = L[k] * 3, d = Math.sqrt((X[i] - q[0]) ** 2 + (X[i + 1] - q[1]) ** 2 + (X[i + 2] - q[2]) ** 2) / q[3]; m[k] = d; }
    const W = wetAt[e], N = wetBy[e], O = wetOff[e], far = i => Math.sqrt((X[i] - q[0]) ** 2 + (X[i + 1] - q[1]) ** 2 + (X[i + 2] - q[2]) ** 2); for (let k = 0; k < W.length; k++) { let t = 1e9; for (let j = 0; j < 4; j++) t = Math.min(t, far(N[k * 4 + j] * 3)); t -= far(W[k] * 3); O[k] = t > 0 ? t * .7 : t - 1e-6; } }
  function lids(P, E, e) {             // every point of the lids keeps at least its own thickness off the ball, what lay on the ball lies on it again, and the wet lining stays behind the skin
    const L = lidAt[e], m = lidMin[e], x = E[0], y = E[1], z = E[2], r = E[3];
    for (let k = 0; k < L.length; k++) { const i = L[k] * 3, a = P[i] - x, b = P[i + 1] - y, c = P[i + 2] - z, d = Math.sqrt(a * a + b * b + c * c) || 1e-6, h = m[k]; let t = r * (h > 1.10 ? 1.10 : h); if (d >= t) { if (h > 1.09) continue; t = r * (h + .012); if (d <= t) continue; t += (d - t) * step(1.0, 1.09, h); } const f = t / d; P[i] = x + a * f; P[i + 1] = y + b * f; P[i + 2] = z + c * f; }
    const W = wetAt[e], N = wetBy[e], O = wetOff[e]; for (let k = 0; k < W.length; k++) { let t = 1e9; for (let j = 0; j < 4; j++) { const i = N[k * 4 + j] * 3, d = Math.sqrt((P[i] - x) ** 2 + (P[i + 1] - y) ** 2 + (P[i + 2] - z) ** 2); if (d < t) t = d; } t -= O[k]; const i = W[k] * 3, a = P[i] - x, b = P[i + 1] - y, c = P[i + 2] - z, d = Math.sqrt(a * a + b * b + c * c) || 1e-6; if (d > t) { const f = t / d; P[i] = x + a * f; P[i + 1] = y + b * f; P[i + 2] = z + c * f; } }
  }
  let wetAt = [], wetBy = [], wetOff = [];
  let lipA, lipB, lipG;                // pairs of points, one on each lip, that lie on each other when the mouth is shut
  function lipsApart(P) { for (let k = 0; k < lipA.length; k++) { const a = lipA[k] * 3 + 1, b = lipB[k] * 3 + 1, d = lipG[k] - (P[a] - P[b]); if (d > 0) { P[a] += d / 2; P[b] -= d / 2; } } }
  function tidy(h) { lids(h.P, h.eyes[0], 0); lids(h.P, h.eyes[1], 1); lipsApart(h.P); floor(h.P); }
  let flAt = [], flBy = [];            /* the floor of the mouth stays over the skin of the throat: an old man's long mouth on a short chin hung out under it as a black tag (29 Dec 2026) */
  function floor(P) { for (let k = 0; k < flAt.length; k++) { let y = -1e9; for (let j = k * 4, e = j + 4; j < e; j++) y = Math.max(y, P[flBy[j] * 3 + 1]); const i = flAt[k] * 3 + 1; if (P[i] < y + .0025) P[i] = y + .0025; } }
  let inAt, inBy, inOff, inHas, inOf;  // the insides of mouth and nose: each point has four spots of the skin outside it, seen from the middle of its hollow, and how deep it has to stay under them
  const hol = new Float64Array(9), holN = new Float64Array(3);
  function hollows(P) {                // the middle of the mouth, and of the nose on either side
    let y = 0, z = 0, x = 0; const n = lipA.length; for (let k = 0; k < n; k++) { const a = lipA[k] * 3, b = lipB[k] * 3; x += P[a] + P[b]; y += P[a + 1] + P[b + 1]; z += P[a + 2] + P[b + 2]; } hol.fill(0); holN.fill(0); hol[0] = x / n / 2; hol[1] = y / n / 2; hol[2] = z / n / 2 + .035;
    for (let k = 0; k < inAt.length; k++) { const o = inOf[k]; if (!o) continue; const i = inAt[k] * 3; holN[o]++; hol[o * 3] += P[i]; hol[o * 3 + 1] += P[i + 1]; hol[o * 3 + 2] += P[i + 2]; } for (let o = 1; o < 3; o++) if (holN[o]) for (let c = 0; c < 3; c++) hol[o * 3 + c] /= holN[o];
  }
  function inside(P, D, home) {        // whatever comes nearer to the skin than that is drawn back toward the middle of the hollow. home: only write down in D how deep each lies before anything is pulled
    let out = 0; hollows(P); for (let k = 0; k < inAt.length; k++) { const o = inOf[k] * 3, x = hol[o], y = hol[o + 1], z = hol[o + 2], i = inAt[k] * 3; let t = 1e9; for (let j = k * 4, e = j + 4; j < e; j++) { const q = inBy[j] * 3, d = Math.sqrt((P[q] - x) ** 2 + (P[q + 1] - y) ** 2 + (P[q + 2] - z) ** 2); if (d < t) t = d; } const a = P[i] - x, b = P[i + 1] - y, c = P[i + 2] - z, d = Math.sqrt(a * a + b * b + c * c); if (home) { t = (t - d) * .9; D[k] = t < inOff[k] ? t : inOff[k]; if (t < .0015 && inOff[k] > t) { D[k] = Math.min(.0022, inOff[k]); out++; } if (inOff[k] > .0012) { const f = 1 - Math.min(.35, .0034 / d); P[i] = x + a * f; P[i + 1] = y + b * f; P[i + 2] = z + c * f; } continue; } t -= D[k]; if (d > t) { const f = t > 0 ? t / d : 0; P[i] = x + a * f; P[i + 1] = y + b * f; P[i + 2] = z + c * f; } }
return out;      // a narrow nose laid over a wide one's hollow: its inside stood out beside the nostrils as black flakes. So what lies deep lies three millimetres deeper
  }
  function rideOn(h, S) {              // lashes, teeth and brow hairs ride on their part: its shift takes along what was pulled
    for (let p = 0; p < 9; p++) { const I = core[p]; if (!I.length) continue; let x = 0, y = 0, z = 0; for (const i of I) { x += S[i * 3]; y += S[i * 3 + 1]; z += S[i * 3 + 2]; } h.move[p * 7 + 4] += x / I.length; h.move[p * 7 + 5] += y / I.length; h.move[p * 7 + 6] += z / I.length; }
  }
  const core = [];
  /* An eye may be made narrow, never shut: the lids belong to the blink. SHUT is how much of the opening at home is left at least. The shapes that move lids are felt together, and held back together */
  const LIDS = new Set(['eyes.open', 'eyes.lidup', 'eyes.lidlow', 'eyes.upper', 'eyes.h1', 'eyes.h3', 'eyes.fold', 'eyes.foldtilt', 'eyes.outer', 'eyes.inner', 'eyes.tilt', 'eyes.bagup', 'eyes.bag']);
  let gapU = [], gapL = []; const SHUT = r => r.free ? .20 : .34;
  function lidHold(g, L, r) {          // L: what the lids' shapes add. How much of it may be used, for each eye
    const B = g.P0; let f = 1; for (let e = 0; e < 2; e++) { const U = gapU[e], D = gapL[e]; for (let k = 0; k < U.length; k++) { const a = U[k] * 3 + 1, b = D[k] * 3 + 1, home = B[a] - B[b], d = L[a] - L[b]; if (home > .0022 && d < 0 && home + d < home * SHUT(r)) f = Math.min(f, home * (1 - SHUT(r)) / -d); } } return f;
  }
  let rimOf = [], cornerOf = [], nbAt, nbIx, uf;      // the edge of the lids round each eye; every point's neighbours; what unfold needs
  function homeOf(h, P) { for (let e = 0; e < 2; e++) for (let k = 0; k < 2; k++) mid3(P, cornerOf[e][k], h.home, 8 + (e * 2 + k) * 3); for (let e = 0; e < 2; e++) { for (let c = 0; c < 4; c++) h.home[e * 4 + c] = h.eyes[e][c]; const I = bowl[e], Q = h.bowl[e]; for (let j = 0; j < I.length; j++) for (let c = 0; c < 3; c++) Q[j * 3 + c] = P[I[j] * 3 + c] - h.eyes[e][c]; } }
  const gapsOf = (h, P) => { for (let e = 0; e < 2; e++) for (let k = 0; k < gapU[e].length; k++) h.gap[e][k] = P[gapU[e][k] * 3 + 1] - P[gapL[e][k] * 3 + 1]; };
  function mid3(P, I, o, at) { let x = 0, y = 0, z = 0; const n = I.length; for (let k = 0; k < n; k++) { const i = I[k] * 3; x += P[i]; y += P[i + 1]; z += P[i + 2]; } o[at] = x / n; o[at + 1] = y / n; o[at + 2] = z / n; }
  const cn = new Float64Array(6); let bowl = [[], []], bowlW = [[], []];
  function ballsOn(h, P) {             // the ball goes with the two corners of its eye: along with them, and larger or smaller with a longer or shorter eye, so it always fills the opening
    const H = h.home; for (let e = 0; e < 2; e++) {
      const E = h.eyes[e], a = 8 + e * 6, b = a + 3; mid3(P, cornerOf[e][0], cn, 0); mid3(P, cornerOf[e][1], cn, 3); const l0 = Math.hypot(H[a] - H[b], H[a + 1] - H[b + 1], H[a + 2] - H[b + 2]), l1 = Math.hypot(cn[0] - cn[3], cn[1] - cn[4], cn[2] - cn[5]), k = 1 + (l1 / l0 - 1) * .7;
      for (let c = 0; c < 3; c++) { const m = (H[a + c] + H[b + c]) / 2; E[c] = (cn[c] + cn[c + 3]) / 2 + k * (H[e * 4 + c] - m); } E[3] = H[e * 4 + 3] * k;
      const I = bowl[e], W = bowlW[e], Q = h.bowl[e]; for (let j = 0; j < I.length; j++) { const i = I[j] * 3, w = W[j]; P[i] += (E[0] + Q[j * 3] * k - P[i]) * w; P[i + 1] += (E[1] + Q[j * 3 + 1] * k - P[i + 1]) * w; P[i + 2] += (E[2] + Q[j * 3 + 2] * k - P[i + 2]) * w; }      // the hollow behind the ball goes with the ball
    }
  }
  /* strong pulls can turn small triangles over. There the move itself is smoothed, a little and only there, until the skin lies flat again: P = B + S */
  function unfold(B, S, P) {
    const u = uf, w = u.w, L = u.l; let left = 0;
    let best = 1e9, since = 0; for (let round = 0; round < 24; round++) {
      left = badOf(P, u.bad); if (left <= 1) break; if (left < best * .97) { best = left; since = 0; } else if (++since > 6) break; w.fill(0); let n = 0; const add = (q, v) => { if (w[q] === 0) L[n++] = q; if (v > w[q]) w[q] = v; };
      for (let t = 0; t < tri.length; t += 3) if (u.bad[t / 3]) for (let c = 0; c < 3; c++) add(weld[tri[t + c]], 1); let from = 0;
      for (let ring = 0; ring < 2 + (round >> 2); ring++) { const to = n; for (; from < to; from++) { const q = L[from], v = w[q] * .72; for (let k = nbAt[q]; k < nbAt[q + 1]; k++) add(nbIx[k], v); } }
      for (let it = 0; it < 4; it++) for (let j = 0; j < n; j++) { const q = L[j], a = nbAt[q], b = nbAt[q + 1], m = b - a; if (!m) continue; let x = 0, y = 0, z = 0; for (let k = a; k < b; k++) { const o = nbIx[k] * 3; x += S[o]; y += S[o + 1]; z += S[o + 2]; } const o = q * 3, v = w[q] * .8; S[o] += (x / m - S[o]) * v; S[o + 1] += (y / m - S[o + 1]) * v; S[o + 2] += (z / m - S[o + 2]) * v; }
      for (let i = 0; i < nh; i++) { const q = weld[i]; if (w[q]) { const o = i * 3, g = q * 3; if (q !== i) { S[o] = S[g]; S[o + 1] = S[g + 1]; S[o + 2] = S[g + 2]; } P[o] = B[o] + S[o]; P[o + 1] = B[o + 1] + S[o + 1]; P[o + 2] = B[o + 2] + S[o + 2]; } }
    }
    api.rounds = left; return left;
  }
  /* Two people's features can meet in a step: a flat forehead under a high one folded over itself below the hair, an old man's hollow cheek stood out of a young one with an edge like a plate, a wide jaw
     made notches beside the chin (29 Dec 2026, every feature swapped with everybody's). What bends more sharply than it does on the head underneath or on whoever the feature is from was made by the
     meeting, not by a face. There, and only there, the move off the head underneath is evened out until it lies as on a person. What is somebody's own, a lid, a nostril, a fold, bends so at home too and stays */
  let ev = null; const EVEN = { edge: .22, rings: 10, fade: .90, times: 8, eyes: .5, lids: .9 };   // how much sharper than at home counts (1 - cosine, about), how far round it is evened, and where a mask of the eyes or lips begins and ends to hold
  const metOf = r => { let s = JSON.stringify([r.skull, r.head, r.parts, r.much, r.own, r.par]); for (const k in r.sh) if (SHAPES[k] && SHAPES[k].part === 'head') s += k + r.sh[k]; return s; };      // while one part is pulled, who meets whom stays as it was: evened once, not at every step of the hand
  function straight(X, out) { normals(X, null); folds(X, null, 1); out.set(uf.c); return out; }
  function even(g, P, B) {
    const T = tri.length / 3; if (!ev) { ev = { own: [], ref: new Float32Array(T), cur: new Float32Array(T), S: new Float32Array(nh * 3), keep: new Float32Array(nh), of: [] }; for (let p = 0; p < 9; p++) { const l = []; for (let k = 0; k < T; k++) { const o = k * 3, q = p * nh; if (!kind[tri[o]] && masks[q + tri[o]] + masks[q + tri[o + 1]] + masks[q + tri[o + 2]] > 12) l.push(k); } ev.of.push(Uint16Array.from(l)); }
      for (let i = 0; i < nh; i++) { let m = 0; for (const p of [1, 3]) m = Math.max(m, masks[p * nh + weld[i]] / 255); ev.keep[i] = kind[i] ? 0 : 1 - step(EVEN.eyes, EVEN.lids, m); } }   /* eyes and lips are whole from one person, and what lies on the eyeball stays on it */
    const { ref, cur, S, keep } = ev, u = uf, w = u.w, L = u.l; straight(B, ref);
    for (let p = 0; p < 9; p++) { const X = g.par[p]; if (!X) continue; const s = R_.src[p]; let c = s >= 0 ? ev.own[s] : null; if (!c) { c = straight(X, new Float32Array(T)); if (s >= 0) ev.own[s] = c; } for (const k of ev.of[p]) if (c[k] < ref[k]) ref[k] = c[k]; }
    let n = 0, left = 0, best = 1e9, since = 0; const add = (q, v) => { if (w[q] === 0) L[n++] = q; if (v > w[q]) w[q] = v; }; api.evened = 0; for (let i = 0; i < S.length; i++) S[i] = P[i] - B[i];
    for (let round = 0; round < 20; round++) {
      straight(P, cur); left = 0; w.fill(0); n = 0; for (let k = 0; k < T; k++) { const o = k * 3; if (kind[tri[o]] || kind[tri[o + 1]] || kind[tri[o + 2]]) continue; const d = ref[k] - cur[k]; if (d > EVEN.edge && keep[weld[tri[o]]] + keep[weld[tri[o + 1]]] + keep[weld[tri[o + 2]]] > 1.5) { left++; for (let c = 0; c < 3; c++) add(weld[tri[o + c]], 1); } }
      if (round === 0) api.edges = left; if (left < 3) break; if (left < best * .97) { best = left; since = 0; } else if (++since > 5) break; api.evened++;
      let from = 0; for (let ring = 0; ring < EVEN.rings + (round >> 1); ring++) { const to = n; for (; from < to; from++) { const q = L[from], v = w[q] * EVEN.fade; for (let k = nbAt[q]; k < nbAt[q + 1]; k++) add(nbIx[k], v); } }
      for (let it = 0; it < EVEN.times; it++) for (let j = 0; j < n; j++) { const q = L[j], a = nbAt[q], b = nbAt[q + 1], m = b - a, v = w[q] * .8 * keep[q]; if (!m || !v) continue; let x = 0, y = 0, z = 0; for (let k = a; k < b; k++) { const o = nbIx[k] * 3; x += S[o]; y += S[o + 1]; z += S[o + 2]; } const o = q * 3; S[o] += (x / m - S[o]) * v; S[o + 1] += (y / m - S[o + 1]) * v; S[o + 2] += (z / m - S[o + 2]) * v; }
      for (let i = 0; i < nh; i++) { const q = weld[i]; if (w[q]) { const o = i * 3, g = q * 3; P[o] = B[o] + S[g]; P[o + 1] = B[o + 1] + S[g + 1]; P[o + 2] = B[o + 2] + S[g + 2]; } }
    }
    api.edgesLeft = left; return left;
  }
  const nn = { P: null, N: null };
  function badOf(P, bad) { bad.fill(0); normals(P, null); return folds(P, bad, 2); }
  function normals(h, N) {
    const P = N === null ? h : h.P, A = tri9.v, T = tri9.n; A.fill(0); if (N === undefined) N = h.N;
    for (let t = 0, o = 0; t < tri.length; t += 3, o += 3) { const a = weld[tri[t]] * 3, b = weld[tri[t + 1]] * 3, c = weld[tri[t + 2]] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; T[o] = x; T[o + 1] = y; T[o + 2] = z; A[a] += x; A[a + 1] += y; A[a + 2] += z; A[b] += x; A[b + 1] += y; A[b + 2] += z; A[c] += x; A[c + 1] += y; A[c + 2] += z; }
    if (N) for (let i = 0; i < nh; i++) { const q = weld[i] * 3, x = A[q], y = A[q + 1], z = A[q + 2], l = 127 * flip / (Math.sqrt(x * x + y * y + z * z) || 1); N[i * 4] = Math.round(x * l); N[i * 4 + 1] = Math.round(y * l); N[i * 4 + 2] = Math.round(z * l); }
  }
  let flip = 1;
  function folds(P, mark, own) {     // own: 1 writes how straight every triangle stands into uf.c, 2 marks those that fell over since then, however crooked they stood before            // small triangles turned against the skin round them, that none of our people has at home
    const A = tri9.v, T = tri9.n, L = tri9.l; let n = 0; for (let i = 0; i < nh; i++) { const o = i * 3; L[i] = 1 / (Math.sqrt(A[o] * A[o] + A[o + 1] * A[o + 1] + A[o + 2] * A[o + 2]) || 1); }
    for (let t = 0, k = 0; t < tri.length; t += 3, k++) { const a = weld[tri[t]], b = weld[tri[t + 1]], c = weld[tri[t + 2]]; if (a === b || b === c || a === c) continue; const x = T[t], y = T[t + 1], z = T[t + 2], l = Math.sqrt(x * x + y * y + z * z), i = a * 3, j = b * 3, m = c * 3, d = x * (A[i] * L[a] + A[j] * L[b] + A[m] * L[c]) + y * (A[i + 1] * L[a] + A[j + 1] * L[b] + A[m + 1] * L[c]) + z * (A[i + 2] * L[a] + A[j + 2] * L[b] + A[m + 2] * L[c]); if (own) { const q = d / (l || 1); if (own === 1) uf.c[k] = q; else if (q < .6 && uf.c[k] - q > .8) { mark[k] = 1; n++; } } else if (d < .6 * l) { if (mark) mark[k] = 1; else if (!baseFold[k]) n++; } }
    return n;
  }

  /* ---------- the rule ---------- */
  let check = [], ckIx, lineF = [], LX;       // everyone nobody may come too close to: their points centred, and how large they are
  const person = X => { const n = X.length / 3; let a = 0, b = 0, c = 0, g = 0; for (let i = 0; i < X.length; i += 3) { a += X[i]; b += X[i + 1]; c += X[i + 2]; } a /= n; b /= n; c /= n; for (let i = 0; i < X.length; i += 3) { X[i] -= a; X[i + 1] -= b; X[i + 2] -= c; g += X[i] ** 2 + X[i + 1] ** 2 + X[i + 2] ** 2; } return { X, g }; };
  function centre(P) { const I = ckIx, n = I.length, A = LX; let a = 0, b = 0, c = 0, g = 0; for (let k = 0; k < n; k++) { const i = I[k] * 3; a += P[i]; b += P[i + 1]; c += P[i + 2]; } a /= n; b /= n; c /= n; for (let k = 0, o = 0; k < n; k++, o += 3) { const i = I[k] * 3, x = A[o] = P[i] - a, y = A[o + 1] = P[i + 1] - b, z = A[o + 2] = P[i + 2] - c; g += x * x + y * y + z * z; } return g; }
  function apart(gA, C) { const A = LX, X = C.X; let xx = 0, xy = 0, xz = 0, yx = 0, yy = 0, yz = 0, zx = 0, zy = 0, zz = 0; for (let i = 0; i < A.length; i += 3) { const x = A[i], y = A[i + 1], z = A[i + 2], p = X[i], q = X[i + 1], r = X[i + 2]; xx += x * p; xy += x * q; xz += x * r; yx += y * p; yy += y * q; yz += y * r; zx += z * p; zy += z * q; zz += z * r; } const l = root(xx, xy, xz, yx, yy, yz, zx, zy, zz, (gA + C.g) / 2); return Math.sqrt(Math.max(0, C.g - l * l / gA) / (A.length / 3)) * 1000; }
  const nearest = { mm: 0, who: null };
  function nearOf(P, also) { const g = centre(P); nearest.mm = 1e9; for (const C of check) { const d = apart(g, C); if (d < nearest.mm) { nearest.mm = d; nearest.who = C; } } if (also) for (const C of also) { const d = apart(g, C); if (d < nearest.mm) { nearest.mm = d; nearest.who = C; } } return nearest.mm; }
  function away(P, C, g, out) {        // each line turned the way that leads away from C
    centre(P); const f = fit(C.X, LX, null, null), R = f.R, s = f.s, n = LX.length, X = C.X;
    for (let l = 0; l < NL; l++) { const L = lineF[l]; let d = 0; for (let i = 0; i < n; i += 3) d += (LX[i] - s * (R[0] * X[i] + R[1] * X[i + 1] + R[2] * X[i + 2])) * L[i] + (LX[i + 1] - s * (R[3] * X[i] + R[4] * X[i + 1] + R[5] * X[i + 2])) * L[i + 1] + (LX[i + 2] - s * (R[6] * X[i] + R[7] * X[i + 1] + R[8] * X[i + 2])) * L[i + 2]; out[l] = d < 0 ? -Math.abs(g[l]) : Math.abs(g[l]); }
  }
  const evenLine = (r, g) => { let t = 0; for (let i = 0; i < NL; i++) { g[i] = r.n(); t += Math.abs(g[i]); } t = 12.6 / t; for (let i = 0; i < NL; i++) g[i] *= t; return g; };
  const wk = { g: new Float64Array(NL), h: new Float64Array(NL), m: new Float64Array(NL), o: new Float64Array(NL), b: new Float64Array(NL) };
  function prep(r) { const g = SMALL; readRecipe(r); skull(g, g.H); before(r, null); spread(g, g.H, 1); sources(g, r); g.any = after(g, r, 0); return g; }
  function face(g, own) {              // the few points of the face with these nine lines
    const P = g.P, H = g.H; P.set(H); for (let i = 0; i < HL; i++) { const w = Math.abs(own[i]); if (!w) continue; const L = g.F[i * 2 + (own[i] > 0 ? 1 : 0)]; for (let k = 0; k < P.length; k++) P[k] += L[k] * w; } lay(g, P, own, null); if (g.any) { const S = g.S; for (let k = 0; k < P.length; k++) P[k] += S[k]; } return P;
  }
  function own16(r) { for (let i = 0; i < NL; i++) wk.o[i] = clip(((r.own || [])[i] || 0) / 1000, -CAP, CAP); return wk.o; }
  api.near = r => { const g = prep(r); return nearOf(face(g, own16(r)), null); };
  const others = also => also && also.length ? also.map(r => { const g = prep(r), P = face(g, own16(r)), X = new Float32Array(ckIx.length * 3); for (let k = 0; k < ckIx.length; k++) for (let c = 0; c < 3; c++) X[k * 3 + c] = P[ckIx[k] * 3 + c]; return person(X); }) : null;
  // what of a face was chosen or pulled by hand stays exactly where it was put: its lines of the rule are nailed down at what they are
  const locks = r => { const L = new Uint8Array(NL), pin = new Set(r.pin || []); if (pin.has('head')) L.fill(1, 0, HL); for (let i = HL; i < NL; i++) if (pin.has(P9[LINES[i].part])) L[i] = 1; return L; };
  /* asked from outside, it measures; a face touched by hand is never moved (Jessie, 25 Dec 2026: "Yes, let them"). Only a face nobody has touched yet is moved away from people */
  api.settle = (r, lastPart, also) => lastPart || r.pin && r.pin.length || Object.keys(r.sh || {}).length ? { recipe: r, moved: false, near: api.near(r) } : rule(r, also);
  function rule(r, also) {
    const nail = locks(r), was0 = own16(r).slice(), vec = (g, t, o) => { for (let i = 0; i < NL; i++) o[i] = nail[i] ? was0[i] : Math.round(clip(g[i] * t * LINES[i].half / LINES[i].mm, -CAP, CAP) * 1000) / 1000; return o; };
    const lim = LIMIT + .01, more = Array.isArray(also) && also.length ? (also[0].X ? also : others(also)) : null, g = prep(r), was = Array.from(own16(r)), rn = rng(mix2(r.seed >>> 0, 77)), { h, m, o, b } = wk; let G = evenLine(rn, wk.g), best = -1, moved = false, tries = 0, d;
    d = nearOf(face(g, vec(G, T0, o)), more); if (d >= lim) { best = d; b.set(o); }
    else {
      if (was.some(v => v)) { for (let i = 0; i < NL; i++) o[i] = was[i]; d = nearOf(face(g, o), more); if (d >= lim) { best = d; b.set(o); } }          // already moved off, and still far enough: nothing moves again
      if (best < 0) {
        moved = true; for (let k = 0; k < 8 && best < lim; k++) {
          let t = T0; if (k) evenLine(rn, G); d = nearOf(face(g, vec(G, t, o)), more); if (d > best) { best = d; b.set(o); }
          for (let j = 0; d < lim && j < 6 + Math.round((TOP - t) / .08) + 14 && j < 26; j++) { if (j % 6 === 0) away(g.P, nearest.who, G, h); const u = Math.min(1, (j + 1) / 6); for (let i = 0; i < NL; i++) m[i] = G[i] * (1 - u) + h[i] * u; d = nearOf(face(g, vec(m, t, o)), more); tries++; if (d > best) { best = d; b.set(o); } if (j >= 5 && t < TOP) t += .08; }
        }
      }
    }
    const out = clone(r); out.own = Array.from(b, v => Math.round(v * 1000)); api.tries = tries; return { recipe: out, moved: moved && out.own.some((v, i) => Math.abs(v - Math.round(was[i] * 1000)) > 2), near: best };
  }

  /* ---------- recipes ---------- */
  const clone = r => JSON.parse(JSON.stringify(r)), idOf = k => api.GIVERS[k].id;
  function trim(r) { if (!r.free) delete r.free; else r.free = 1; if (r.face == null) delete r.face; if (r.head == null) delete r.head;                   // only what is still used stays: the parents' shapes of parts they still give, no zeros
    for (const s of ['m', 'f']) { const p = r.par && r.par[s]; if (p) { for (const k in p) if (!SHAPES[k] ? 0 : !p[k] || SHAPES[k].part !== 'head' && r.parts[SHAPES[k].part] !== s) delete p[k]; if (!Object.keys(p).length) delete r.par[s]; } } if (r.par && !Object.keys(r.par).length) delete r.par;
    for (const k in r.sh) { const v = r.sh[k]; if (!v || Array.isArray(v) && !v[0] && !v[1]) delete r.sh[k]; else if (Array.isArray(v) && v[0] === v[1]) r.sh[k] = v[0]; } if (r.from) { for (const p in r.from) if (!r.from[p]) delete r.from[p]; if (!Object.keys(r.from).length) delete r.from; } if (r.much) { for (const p in r.much) if (r.much[p] >= 100) delete r.much[p]; if (!Object.keys(r.much).length) delete r.much; } return r;
  }
  api.pick = (r, p, id) => { const o = clone(r), own = o.own = Array.from({ length: NL }, (_, i) => (o.own || [])[i] || 0), one = q => { o.parts[q] = id; if (o.from) delete o.from[q]; for (let i = HL; i < NL; i++) if (P9[LINES[i].part] === q) own[i] = 0; };
    // the nine lines are the game's own nudges: what a hand picks sits where its giver has it, so they go
    if (p === 'head') { if (!id) delete o.head; else if (api.HEADS.some(h => h.id === id)) o.head = id; else { o.skull = [[id, 100]]; delete o.head; for (let i = 0; i < HL; i++) own[i] = 0; if (o.par) for (const s of ['m', 'f']) for (const k in o.par[s] || {}) if (SHAPES[k] && SHAPES[k].part === 'head') delete o.par[s][k]; } }
    else if (p === 'face') { if (!id) delete o.face; else if (api.FACES.some(h => h.id === id)) o.face = id; else { delete o.face; for (const q of OUTER) one(q); } }
    else if (isPart(p)) one(p); o.pin = [...new Set([...(o.pin || []), ...(p === 'face' ? ['face', ...OUTER] : [p])])]; return trim(o); };
  const OUTER = ['jaw', 'chin', 'cheeks'];         // what the outline of a face is made of
  api.picked = (r, p) => p === 'head' ? r.head || (r.skull && r.skull.length === 1 ? r.skull[0][0] : null) : p === 'face' ? r.face || (r.parts.jaw === r.parts.chin && r.parts.jaw === r.parts.cheeks ? r.parts.jaw : null) : r.parts[p] || null;
  function mend(r) {                   // a recipe from a save, a code or an older game, made whole. What it does not know it leaves alone
    if (!r || typeof r !== 'object') return null; const o = clone(r), num = (v, a, b, d) => Number.isFinite(+v) && v !== null ? Math.round(clip(+v, a, b)) : d; o.v = 1; o.seed = Number.isFinite(+o.seed) ? +o.seed >>> 0 : hash(JSON.stringify(r)); const rn = rng(o.seed ^ 0x5a5a);
    o.skull = (Array.isArray(o.skull) ? o.skull : []).filter(s => Array.isArray(s) && typeof s[0] === 'string' && s[1] > 0).slice(0, 4).map(s => [s[0], num(s[1], 1, 100, 30)]); const l = api.GIVERS.map((_, k) => k); if (!o.skull.length) while (o.skull.length < 3 && l.length) { const k = l.splice(rn() * l.length | 0, 1)[0]; if (!o.skull.some(s => s[0] === idOf(k))) o.skull.push([idOf(k), 30]); }
    if (typeof o.parts !== 'object' || !o.parts) o.parts = {}; for (const p of P9) { const v = o.parts[p]; if (typeof v !== 'string' || (v === 'm' || v === 'f') && !(o.par && o.par[v]) && !(o.from && o.from[p])) o.parts[p] = idOf(rn() * api.GIVERS.length | 0); }
    o.own = Array.from({ length: NL }, (_, i) => num((Array.isArray(o.own) ? o.own : [])[i], -CAP * 1000, CAP * 1000, 0)); if (typeof o.sh !== 'object' || !o.sh || Array.isArray(o.sh)) o.sh = {};
    for (const k in o.sh) { const s = SHAPES[k]; if (!s) continue; const v = o.sh[k]; const [lo, hi] = s.wide; o.sh[k] = Array.isArray(v) ? [num(v[0], lo, hi, 0), num(v[1], lo, hi, 0)] : num(v, lo, hi, 0); }
    if (typeof o.skin !== 'object' || !o.skin) o.skin = {}; o.skin.m = num(o.skin.m, 100, 1300, 780); o.skin.b = num(o.skin.b, 0, 100, 45); if (typeof o.skin.base !== 'string') o.skin.base = 's1'; if (!Array.isArray(o.eye)) o.eye = [0, 0]; if (o.browCol == null) o.browCol = -1; if (typeof o.hair !== 'object' || !o.hair) o.hair = { style: Object.keys(api.styles)[0] || 'tied-back', root: [28, 20, 15], tip: [44, 31, 22], grey: 0 }; { const h = o.hair, q = Array.isArray(h.line) ? [0, 1, 2, 3].map(i => num(h.line[i], -200, 200, 0)) : null; if (q && q.some(v => v)) h.line = q; else delete h.line; h.vol = num(h.vol, -200, 200, 0); if (!h.vol) delete h.vol; } return trim(o);
  }
  api.mend = mend;

  /* a face the game makes: at most two parts from one person, eyes and brows never from the same, three or four people in the head, head, jaw, chin and brows from the person's own sex */
  const OWNSEX = new Set(['brows', 'jaw', 'chin']), CARRY = ['cheeks', 'nose', 'mouth', 'eyes', 'chin', 'jaw', 'brows', 'ears', 'forehead'];
  function draw(o, rn, fixed) {        // fixed: parts already settled {part: id}
    const G = api.GIVERS, sex = o.sex === 'm' ? 'm' : o.sex === 'f' ? 'f' : null, w = G.map(g => typeof FEATURES16 !== 'undefined' && (FEATURES16.row(o.people) || FEATURES16.mixed(o.people)) ? FEATURES16.weigh(o.people, g) : g.people && o.people && g.people !== o.people ? .25 : 1), same = G.map((g, k) => k).filter(k => !sex || G[k].sex === sex), all = G.map((g, k) => k), own = same.length > 3 ? same : all, some = (l, n) => { let t = 0; for (const k of l) t += w[k]; let u = rn() * t; for (const k of l) if ((u -= w[k]) <= 0) return k; return l[l.length - 1]; };
    for (let t = 0; t < 400; t++) {
      const parts = {}, c = {}, use = id => { if (id === 'm' || id === 'f') return; c[id] = (c[id] || 0) + 1; }; for (const p of P9) if (fixed[p]) { parts[p] = fixed[p]; use(fixed[p]); } const free = { ...c }; let ok = true;
      for (const p of P9) if (!parts[p]) { const id = idOf(some(OWNSEX.has(p) || rn() < .6 ? own : all)); parts[p] = id; use(id); if (c[id] > 2 && !(free[id] > 2)) { ok = false; break; } if (c[id] > 2) { ok = false; break; } }
      if (!ok || parts.eyes === parts.brows && !(fixed.eyes && fixed.brows)) continue; const l = own.filter(k => (c[idOf(k)] || 0) < 2), n = Math.min(l.length, rn() < .5 ? 3 : 4); if (n < 3) continue; const sk = []; while (sk.length < n) { const k = some(l); if (!sk.includes(k)) sk.push(k); }
      let q, u = 0; do { q = sk.map(() => { let e = 0; for (let i = 0; i < 3; i++) e -= Math.log(Math.max(1e-9, rn())); return e; }); const s = q.reduce((a, b) => a + b); q = q.map(v => v / s); } while ((Math.max(...q) > .445 || Math.min(...q) < .125) && ++u < 200); if (u >= 200) q = sk.map(() => 1 / n);
      return { parts, skull: sk.map((k, i) => [idOf(k), Math.round(q[i] * 100)]) };
    }
    return null;
  }
  const HOMES = { keilan: [640, 1250, 5, 95], settler: [120, 760, 10, 95], boats: [120, 1250, 5, 95], two: [380, 1000, 10, 95] };      // skin [G]: the Keilan only browns, columns six to thirteen of the table
  function looks(o, rn) {
    if (typeof FEATURES16 !== 'undefined') { const q = FEATURES16.looks({ people: o.people, sex: o.sex, seed: o.seed, age: o.age, styles: Object.keys(api.styles), beards: typeof MADEDRAW16 !== 'undefined' && MADEDRAW16.parts() ? (MADEDRAW16.parts().beards || []).map(b => b.id) : null }); if (q) return q; }      /* what this people looks like: 055zzz7w */
    const H = HOMES[o.people] || HOMES.keilan, m = Math.round(H[0] + rn() * (H[1] - H[0])), dark = o.people === 'settler' ? rn() : rn() * .55, root = [24 + dark * 34, 18 + dark * 22, 14 + dark * 14].map(Math.round), st = Object.keys(api.styles), e = o.people === 'settler' ? rn.of([0, 0, 0, 1, 1, 5, 6]) : rn.of([0, 0, 0, 6, 6, 5]);
    return { skin: { m, b: Math.round(H[2] + rn() * (H[3] - H[2])), base: o.sex === 'm' ? 's2' : 's1', fr: rn() < .18 ? Math.round(10 + rn() * 25) : 0, su: Math.round(rn() * 35), mo: rn() < .5 ? 0 : 1 + (rn() * 3 | 0), lip: 0, tired: 0 }, eye: [e, e], browCol: -1, hair: { style: st.length ? rn.of(st) : 'tied-back', root, tip: root.map(v => Math.round(v * 1.55)), grey: 0 } };
  }
  const T9 = new Float64Array(NL), headT = { h: null };
  function finish(o, make) {           // draws until the face holds: every part fits, few folds, far enough from everyone
    const rn = rng(mix2(o.seed >>> 0, 1)), also = others(o.also), h = headT.h || (headT.h = api.newHead()); let best = null;
    for (let t = 0; t < 14; t++) { const r = make(rn, t); if (!r) continue; const s = rule(r, also); api.build(s.recipe, 25, h); let far = 0; for (let p = 0; p < 9; p++) { const q = h.size[p]; far = Math.max(far, q < .88 ? .88 / q : q > 1.14 ? q / 1.14 : 1); } const bad = (s.near < LIMIT ? 100 * (LIMIT - s.near) + 50 : 0) + Math.max(0, h.folds - FOLDS) + (far > 1.0001 && !o.fixed ? 5 + 100 * (far - 1) : 0); if (!best || bad < best.bad) best = { bad, r: s.recipe, t }; if (!bad) break; }
    api.draws = best.t + 1; return trim(best.r);
  }
  api.random = (o = {}) => {
    o = { ...o }; o.seed = o.seed == null ? (Math.random() * 4294967296) >>> 0 : o.seed >>> 0; if (o.parents && (o.parents.m || o.parents.f)) return api.child(o.parents.m && o.parents.m.parts ? o.parents.m : null, o.parents.f && o.parents.f.parts ? o.parents.f : null, { ...o, mShapes: o.parents.m && !o.parents.m.parts ? o.parents.m : o.mShapes, fShapes: o.parents.f && !o.parents.f.parts ? o.parents.f : o.fShapes });
    const k = o.keep ? mend(o.keep) : null, pin = new Set(o.pin || (k && k.pin) || []), fixed = {}; if (k) for (const p of P9) if (pin.has(p)) fixed[p] = k.parts[p]; o.fixed = Object.keys(fixed).length;
    const L = looks(o, rng(mix2(o.seed, 2)));
    return finish(o, rn => {
      const d = draw(o, rn, fixed) || draw(o, rn, {}); if (!d) return null; const r = { v: 1, seed: o.seed, skull: d.skull, parts: d.parts, own: new Array(NL).fill(0), sh: {}, ...clone(L) };
      if (k) { for (const f of ['skin', 'eye', 'browCol', 'hair', 'beard']) if (k[f] !== undefined) r[f] = clone(k[f]); r.pin = [...pin]; if (pin.has('head')) { r.skull = clone(k.skull); if (k.head) r.head = k.head; } if (pin.has('face') && k.face) r.face = k.face; if (k.free) r.free = 1; for (let i = 0; i < NL; i++) if (i < HL ? pin.has('head') : pin.has(P9[LINES[i].part])) r.own[i] = k.own[i]; if (k.par) r.par = clone(k.par); if (k.from) { r.from = {}; for (const p of P9) if (pin.has(p) && k.from[p]) r.from[p] = k.from[p]; } if (k.much) { r.much = {}; for (const p in k.much) if (pin.has(p)) r.much[p] = k.much[p]; } for (const q in k.sh) if (SHAPES[q] && pin.has(SHAPES[q].part)) r.sh[q] = k.sh[q]; for (const s of ['m', 'f']) if (r.par && r.par[s] && !Object.values(r.parts).includes(s)) delete r.par[s]; }
      return r;
    });
  };
  /* a child of two people whose faces are known: theirs alone (Jessie, 29 Dec 2026: "it can actually look like both parents and not look crazy").
     How much of it is the mother's is thrown anew for every child (Jessie, the same night: "I don't mind if it looks more like one parent, it should be random, and sometimes kids do look more like one parent"):
     most are near half and half, one in five or so clearly takes after one of the two, and nobody has fewer than two of the nine parts from either. The head is both heads in one.
     On it every part leans to one of them, more than half and never quite all of it; brows, jaw and chin rather from the parent of the child's own sex. What was pulled or nudged on a parent
     goes along by the same share. So nobody is a copy of one parent, and brothers and sisters differ */
  function born(m, f, o, L) {
    const rn = rng(mix2(o.seed, 5)), side = { m, f }, lean = .5 + (rn() + rn() - 1) * .42, nm = Math.max(2, Math.min(7, Math.round(9 * lean + rn() - .5))), most = { m: nm, f: 9 - nm }, half = Math.max(.15, Math.min(.85, lean + (rn() - .5) * .2)), of = { m: half, f: 1 - half }, r = { v: 1, seed: o.seed, skull: [], parts: {}, own: new Array(NL).fill(0), sh: {}, ...clone(L) }, from = {}, much = {}, q = {}, n = { m: 0, f: 0 }, near = o.sex === 'm' ? 'f' : 'm';      // m: the mother, f: the father
    for (const s in side) { let t = 0; for (const [, v] of side[s].skull) t += v; for (const [id, v] of side[s].skull) q[id] = (q[id] || 0) + v / t * of[s]; }
    let l = Object.entries(q).sort((a, b) => b[1] - a[1]).slice(0, 4), t = 0; for (const e of l) t += e[1]; r.skull = l.map(e => [e[0], Math.max(1, Math.round(e[1] / t * 100))]);
    /* lean: how much of the child is the mother's, thrown anew for every child: most are near half and half, some take after one of the two. most: how many parts that is */
    const order = P9.map(p => [p, rn()]).sort((a, b) => a[1] - b[1]).map(e => e[0]), real = (s, p) => { const id = side[s].parts[p]; return id !== 'm' && id !== 'f' && id != null; };
    for (const p of order) {
      let s = rn() < (OWNSEX.has(p) ? .7 : .5) ? near : near === 'm' ? 'f' : 'm'; if (n[s] >= most[s]) s = s === 'm' ? 'f' : 'm'; if (!real(s, p) && real(s === 'm' ? 'f' : 'm', p)) s = s === 'm' ? 'f' : 'm'; n[s]++;
      const R = side[s], O = side[s === 'm' ? 'f' : 'm'], w = (.6 + rn() * .35) * ((R.much && R.much[p]) ?? 100) / 100; r.parts[p] = real(s, p) ? R.parts[p] : r.skull[0][0]; from[p] = s; much[p] = Math.round(w * 100);
      for (let i = HL; i < NL; i++) if (P9[LINES[i].part] === p) r.own[i] = Math.round((R.own[i] || 0) * w);
      for (const [Q, u] of [[R, w], [O, (1 - w) * .5]]) for (const k in Q.sh) if (SHAPES[k] && SHAPES[k].part === p) blend(r.sh, k, Q.sh[k], u);
    }
    for (const s in side) for (const k in side[s].sh) if (SHAPES[k] && (SHAPES[k].part === 'head' || SHAPES[k].part === 'face')) blend(r.sh, k, side[s].sh[k], of[s]);
    for (let i = 0; i < HL; i++) r.own[i] = Math.round(m.own[i] * of.m + f.own[i] * of.f + (rn() - .5) * 160); for (const k of ['head', 'face']) { const s = rn() < of.m ? 'm' : 'f'; if (side[s][k]) r[k] = side[s][k]; }
    r.from = from; r.much = much; return trim(r);
  }
  const blend = (sh, k, v, w) => { const a = sh[k], z = q => Array.isArray(q) ? q : [q || 0, q || 0], x = z(a), y = z(v); sh[k] = [Math.round(x[0] + y[0] * w), Math.round(x[1] + y[1] * w)]; };
  /* a parent without a model gives average parts with their own shapes on them; what neither gives comes from others of their people, as from a grandparent */
  api.child = (M, D, o = {}) => {
    o = { ...o }; o.seed = o.seed == null ? (Math.random() * 4294967296) >>> 0 : o.seed >>> 0; const m = M && mend(M), f = D && mend(D), k = o.keep ? mend(o.keep) : null, pin = new Set(o.pin || (k && k.pin) || []), L = looks(o, rng(mix2(o.seed, 2))), rc = rng(mix2(o.seed, 3)), has = { m: m || o.mShapes, f: f || o.fShapes };
    if (m && f) { L.skin.m = Math.round((m.skin.m + f.skin.m) / 2 + (rc() - .5) * .3 * Math.abs(m.skin.m - f.skin.m)); L.skin.b = Math.round((m.skin.b + f.skin.b) / 2); L.eye = clone((rc() < .5 ? m : f).eye); const h = rc() < .5 ? m : f; L.hair = { ...L.hair, root: h.hair.root, tip: h.hair.tip }; }
    if (m && f && !k && !o.also) return born(m, f, o, L);
    const order = [], pool = CARRY.slice(); while (pool.length) { let t = 0; const w = pool.map((_, i) => 1 / (1.6 + i)); for (const v of w) t += v; let u = rc() * t, i = 0; while (i < pool.length - 1 && (u -= w[i]) > 0) i++; order.push(pool.splice(i, 1)[0]); }
    return finish({ ...o, fixed: 1 }, rn => {
      const fixed = {}, from = {}, sh = {}, par = {}, c = {}; if (k) for (const p of P9) if (pin.has(p)) { fixed[p] = k.parts[p]; c[k.parts[p]] = (c[k.parts[p]] || 0) + 1; if (k.from && k.from[p]) from[p] = k.from[p]; }
      const turn = rn() < .5 ? ['m', 'f'] : ['f', 'm'], want = { m: has.m ? 4 : 0, f: has.f ? 4 : 0 }; for (const p in from) want[from[p]]--;
      for (const p of order) { if (fixed[p]) continue; const s = want[turn[0]] >= want[turn[1]] ? turn[0] : turn[1]; if (want[s] <= 0) break; const R = s === 'm' ? m : f, id = R ? R.parts[p] : s; if (R && (id === 'm' || id === 'f' || (c[id] || 0) >= 2 || p === 'eyes' && fixed.brows === id || p === 'brows' && fixed.eyes === id)) continue; fixed[p] = id; from[p] = s; c[id] = (c[id] || 0) + 1; want[s]--; if (R) for (const q in R.sh) if (SHAPES[q] && SHAPES[q].part === p) { const v = R.sh[q]; sh[q] = Array.isArray(v) ? v.map(x => Math.round(x / 2)) : Math.round(v / 2); } }
      for (const s of ['m', 'f']) { const S = s === 'm' ? o.mShapes : o.fShapes, R = s === 'm' ? m : f; if (S && !R) { const q = Object.entries(S).filter(([a, v]) => SHAPES[a] && Math.abs(v) >= 4 && (SHAPES[a].part === 'head' ? a === 'head.w' || a === 'head.d' : from[SHAPES[a].part] === s)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 13); if (q.length) par[s] = Object.fromEntries(q.map(([a, v]) => [a, Math.round(clip(v, SHAPES[a].min, SHAPES[a].max))])); } }
      const d = draw(o, rn, fixed); if (!d) return null; const r = { v: 1, seed: o.seed, skull: d.skull, parts: d.parts, own: new Array(NL).fill(0), sh, ...clone(L) }; if (Object.keys(par).length) r.par = par; if (Object.keys(from).length) r.from = from;
      if (m && f) { const q = {}; for (const R of [m, f]) for (const [id, w] of R.skull) q[id] = (q[id] || 0) + w; const l = Object.entries(q).filter(([id]) => id in numOf && (Object.values(r.parts).filter(x => x === id).length < 2)).sort((a, b) => b[1] - a[1]).slice(0, 4); if (l.length >= 3) { let v = l.map(e => e[1]); for (let i = 0; i < 9; i++) { const t = v.reduce((a, b) => a + b); v = v.map(x => clip(x / t, .12, .45)); } const t = v.reduce((a, b) => a + b); r.skull = l.map((e, i) => [e[0], Math.round(v[i] / t * 100)]); } }
      if (k) { r.pin = [...pin]; for (const q of ['skin', 'eye', 'browCol', 'hair', 'beard']) if (k[q] !== undefined) r[q] = clone(k[q]); if (pin.has('head')) { r.skull = clone(k.skull); if (k.head) r.head = k.head; } if (pin.has('face') && k.face) r.face = k.face; if (k.free) r.free = 1; for (let i = 0; i < NL; i++) if (i < HL ? pin.has('head') : pin.has(P9[LINES[i].part])) r.own[i] = k.own[i]; for (const q in k.sh) if (SHAPES[q] && pin.has(SHAPES[q].part)) r.sh[q] = k.sh[q]; for (const s of ['m', 'f']) if (k.par && k.par[s]) r.par = { ...(r.par || {}), [s]: { ...k.par[s], ...((r.par || {})[s] || {}) } }; }
      return trim(r);
    });
  };

  /* ---------- the old sliders, both ways ---------- */
  const oldMap = () => typeof MHMAP !== 'undefined' ? MHMAP : api.MHMAP || [], oldOne = [['chinCleft', 'chin.cleft', 0, 100], ['eyeBags', 'eyes.bag', 0, 100], ['smileL', 'mouth.lines', 0, 60]];
  let byGene = null; function genes() { if (byGene) return byGene; byGene = {}; const first = {}; for (const k of KEYS) { const s = SHAPES[k]; if (s.lo.length === 1 && s.hi.length === 1) { first[s.lo[0] + '|' + s.hi[0]] = first[s.lo[0] + '|' + s.hi[0]] || [k, 1]; first[s.hi[0] + '|' + s.lo[0]] = first[s.hi[0] + '|' + s.lo[0]] || [k, -1]; } } for (const [g, lo, hi, w] of oldMap()) { const f = q => q.replace('lr:', ''), k = first[f(lo) + '|' + f(hi)]; if (k) (byGene[g] = byGene[g] || []).push([k[0], w * k[1]]); } return byGene; }
  api.genesToShapes = dna => { const o = {}, G = genes(); for (const g in G) { const v = (dna[g] ?? .5) - .5; if (Math.abs(v) < .004) continue; for (const [k, w] of G[g]) { const s = SHAPES[k]; o[k] = Math.round(clip((o[k] || 0) + v * 200 * w, s.min, s.max)); } } for (const [g, k, z, w] of oldOne) if (dna[g] > z) o[k] = Math.round(clip((o[k] || 0) + dna[g] * w, SHAPES[k].min, SHAPES[k].max)); return o; };
  /* the nearest old sliders to a made face, for far away, for children and for an older game: least squares over the few points, the old head on one side and the made one on the other */
  let normal = null;
  api.shapesToGenes = (r, dna) => {
    const G = Object.keys(genes()), n = G.length, g = SMALL, N3 = g.n * 3; if (!n) return dna;
    if (!normal) { const A = []; for (const q of G) { const X = new Float32Array(N3); d5.fill(0); for (const [k, w] of byGene[q]) { const s = SHAPES[k]; for (const m of s.hi) add5(m, w * .5, w * .5); for (const m of s.lo) add5(m, -w * .5, -w * .5); } spread(g, X, 1); A.push(X); } const M = new Float64Array(n * n); let t = 0; for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = 0; const a = A[i], b = A[j]; for (let k = 0; k < N3; k++) s += a[k] * b[k]; M[i * n + j] = M[j * n + i] = s; if (i === j) t += s; } normal = { A, M, e: t / n * .15 }; }
    prep(r); const P = Float32Array.from(face(g, own16(r))), B = new Float32Array(N3), fr = clip(dna.frame ?? .5, 0, 1), e = [dna.ethAf ?? 1 / 3, dna.ethAs ?? 1 / 3, dna.ethEu ?? 1 / 3].map(v => Math.max(0, +v || 0)), es = e[0] + e[1] + e[2] || 1; d5.fill(0); for (let i = 0; i < 3; i++) for (const [x, w] of [['female', 1 - fr], ['male', fr]]) { const q = 'macro/' + ['african', 'asian', 'caucasian'][i] + '-' + x + '-young', v = e[i] / es * w; if (MT[q] && v > .001) add5(q, v, v); }
    for (let i = 0; i < d5.length; i++) d5[i] += MP[i]; for (let i = 0; i < g.n; i++) { const q = g.ix[i]; let x = 0, y = 0, z = 0; for (let k = hp[q]; k < hp[q + 1]; k++) { const c = hw[k], j = hi_[k] * 3; x += d5[j] * c; y += d5[j + 1] * c; z += d5[j + 2] * c; } B[i * 3] = Q9[0] * x + Q9[1] * y + Q9[2] * z; B[i * 3 + 1] = Q9[3] * x + Q9[4] * y + Q9[5] * z; B[i * 3 + 2] = Q9[6] * x + Q9[7] * y + Q9[8] * z; }
    const x = new Float64Array(n), D = new Float32Array(N3); for (let pass = 0; pass < 2; pass++) { const f = fit(P, B, null, null), R = f.R, s = f.s, a = f.a, c = f.c; for (let i = 0; i < N3; i += 3) { const u = P[i] - a[0], v = P[i + 1] - a[1], w = P[i + 2] - a[2]; D[i] = s * (R[0] * u + R[1] * v + R[2] * w) + c[0] - B[i]; D[i + 1] = s * (R[3] * u + R[4] * v + R[5] * w) + c[1] - B[i + 1]; D[i + 2] = s * (R[6] * u + R[7] * v + R[8] * w) + c[2] - B[i + 2]; }
      const M = Float64Array.from(normal.M), y = new Float64Array(n); for (let i = 0; i < n; i++) { M[i * n + i] += normal.e; let s = 0; const X = normal.A[i]; for (let k = 0; k < N3; k++) s += X[k] * D[k]; y[i] = s; } for (let i = 0; i < n; i++) { const p = M[i * n + i]; for (let j = i + 1; j < n; j++) { const q = M[j * n + i] / p; if (!q) continue; for (let k = i; k < n; k++) M[j * n + k] -= q * M[i * n + k]; y[j] -= q * y[i]; } } for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= M[i * n + k] * x[k]; x[i] = s / M[i * n + i]; }
      for (let i = 0; i < n; i++) x[i] = clip(x[i], -.9, .9); }
    for (let i = 0; i < n; i++) dna[G[i]] = Math.round((.5 + x[i] / 2) * 1000) / 1000; return dna;
  };

  /* ---------- the ring: take hold of a part, find the shapes that carry the held point where the hand goes, let go ---------- */
  const KNEE = .7, soft = (w, a, b) => { const L = w < 0 ? -a : b; if (!L) return 0; const x = Math.abs(w) / L, y = x <= KNEE ? x : KNEE + (1 - KNEE) * Math.tanh((x - KNEE) / (1 - KNEE)); return (w < 0 ? -1 : 1) * y * L; }, hard = (u, a, b) => { const L = u < 0 ? -a : b; if (!L) return 0; const x = Math.min(.999, Math.abs(u) / L), y = x <= KNEE ? x : KNEE + (1 - KNEE) * Math.atanh((x - KNEE) / (1 - KNEE)); return (u < 0 ? -1 : 1) * y * L; };
  let probe = null;
  api.grab = (r, h, id, verb, view, small) => {
    const pl = PULLS[id], one = SHAPES[small] ? small : null; if (!pl && !one) return null; const list = one ? [one] : (pl[view === 'side' ? 'side' : 'front'][verb] || []), keys = list.filter(Boolean), n = keys.length; if (!n) return null; probe = probe || new Float32Array(nh * 3); const g = FULL, F4 = [], touched = new Uint8Array(nh);
    // which points these shapes reach
    const heady = keys.some(k => SHAPES[k].part === 'head'), facey = keys.some(k => SHAPES[k].part === 'face'), reach = names => { for (const nm of names) for (const [q] of term(nm)) { const I = MT[q].i; for (let j = 0; j < I.length; j++) for (let c = I[j], e = rvAt[c], z = rvAt[c + 1]; e < z; e++) touched[rvIx[e]] = 1; } };
    if (heady) touched.fill(1); else for (const k of keys) { reach(SHAPES[k].lo); reach(SHAPES[k].hi); } if (facey) for (const p of STIFF) for (const i of g.mask[p].ix) touched[i] = 1;
    if (cornerOf.some(c => c.some(l => l.some(i => touched[i])))) for (const l of bowl) for (const i of l) touched[i] = 1;
    let within = false; for (let i = 0; i < nh; i++) if (inHas[i] && touched[i]) { within = true; break; } if (within) for (const i of inAt) touched[i] = 1;
    for (let i = 0; i < nh; i++) if (fade[i] === 0) touched[i] = 0;
    const idx = []; for (let i = 0; i < nh; i++) if (touched[i]) idx.push(i); if (!idx.length) idx.push(0); const m = idx.length, few = { n: m, ix: Uint16Array.from(idx) }, G = { part: id, verb, view: view === 'side' ? 'side' : 'front', small: !!small, keys, n, slot: list.map(k => k ? keys.indexOf(k) : -1), idx: few.ix, side: 'both', u: new Float32Array(n), full: 0, d: [], f: [], B: new Float32Array(m * 3), w: new Float64Array(n * 2), v: new Float64Array(n * 2), lim: [], ratio: new Float64Array(n).fill(1), at: 0, at2: 0, du: new Float64Array(n) };
    const cut = X => { const Y = new Float32Array(m * 3); for (let j = 0; j < m; j++) { const i = idx[j] * 3; Y[j * 3] = X[i]; Y[j * 3 + 1] = X[i + 1]; Y[j * 3 + 2] = X[i + 2]; } return Y; };
    // how they move for one unit of each shape: [her left up, her right up, her left down, her right down]
    let zero = null; const none = new Float32Array(m * 3);
    for (const k of keys) {
      const s = SHAPES[k], q = []; for (const end of [1, 0]) for (const sd of [0, 1]) {
        const L = end ? s.max : s.min, names = end ? s.hi : s.lo; if (!L || !names.length) { q.push(none); continue; }
        if (s.part === 'head') {       // a pull on the head is felt through the parts laid on it: tried out once an end, divided, and shared out between her left and her right by place
          if (sd) continue; const u = L * .6, t = clone(r); t.sh = { ...t.sh }; const at = z => { t.sh[k] = z; const a = readRecipe(t); skull(g, probe); before(t, a.own); spread(g, probe, 1); sources(g, t); lay(g, probe, a.own, null); return cut(probe); }, was = t.sh[k];
          const Y = at(u), Z = was ? at(0) : zero || (zero = at(0)), X = new Float32Array(m * 3); for (let j = 0; j < m; j++) { const l = (1 + g.side[idx[j]]) / 2; for (let c = j * 3, e = c + 3; c < e; c++) { const d = (Y[c] - Z[c]) / Math.abs(u) * 100; Y[c] = d * l; X[c] = d * (1 - l); } } q.push(Y, X);
        } else { d5.fill(0); for (const nm of names) add5(nm, sd ? 0 : 1, sd ? 1 : 0); if (s.part === 'face') { probe.fill(0); spread(g, probe, 1); stiff(g, probe); q.push(cut(probe)); } else { const Y = new Float32Array(m * 3); spread(few, Y, 1); q.push(Y); } }
      }
      F4.push(q);
    }
    keys.forEach((k, a) => { const s = SHAPES[k], v0 = r.sh && r.sh[k] || 0, l = (Array.isArray(v0) ? v0[0] : v0) / 100, q = (Array.isArray(v0) ? v0[1] : v0) / 100; G.f.push(F4[a]); const D = new Float32Array(m * 3), up = G.f[a][0], ur = G.f[a][1]; for (let i = 0; i < D.length; i++) D[i] = up[i] + ur[i]; if (!s.max) for (let i = 0; i < D.length; i++) D[i] = -(G.f[a][2][i] + G.f[a][3][i]); G.d.push(D); const E = api.ends(k, r.free), lo = Math.min(E[0] / 100, l, q), hi = Math.max(E[1] / 100, l, q); G.lim.push(lo, hi); G.v[a * 2] = l; G.v[a * 2 + 1] = q; G.w[a * 2] = hard(l, lo, hi); G.w[a * 2 + 1] = hard(q, lo, hi); G.u[a] = (l + q) / 2; });
    // a pull stops before the lids meet
    if (keys.some(k => LIDS.has(k))) { const at = new Int32Array(nh).fill(-1); for (let j = 0; j < m; j++) at[idx[j]] = j; keys.forEach((k, a) => { if (LIDS.has(k)) for (let e = 0; e < 2; e++) for (let q = 0; q < gapU[e].length; q++) { const u = at[gapU[e][q]], d = at[gapL[e][q]]; if (u < 0 || d < 0) continue; const now = h.P[gapU[e][q] * 3 + 1] - h.P[gapL[e][q] * 3 + 1], home = h.gap[e][q]; if (home < .0022) continue; for (const [way, x] of [[0, 1], [2, -1]]) { const D = G.f[a][way + e], c = D[u * 3 + 1] - D[d * 3 + 1]; if (c > -1e-7) continue; const v = G.v[a * 2 + e], room = Math.max(0, now - home * SHUT(r)) / -c, L = v * x + room; if (x > 0) G.lim[a * 2 + 1] = Math.min(G.lim[a * 2 + 1], Math.max(L, v, 0)); else G.lim[a * 2] = Math.max(G.lim[a * 2], Math.min(-L, v, 0)); } } for (let s = 0; s < 2; s++) G.w[a * 2 + s] = hard(G.v[a * 2 + s], G.lim[a * 2], G.lim[a * 2 + 1]); }); }
    // where the thread is tied: a spot of the part that answers to every direction of this verb, on the side the ring stands (her left, the right of the picture); from the side the outermost
    const P = h.P, p = P9.indexOf(id.split('.')[0]), wide = G.view === 'side' ? 2 : 0; let best = -1, big = keys.map((_, a) => { let q = 0; for (let j = 0; j < m; j++) q = Math.max(q, Math.hypot(G.d[a][j * 3], G.d[a][j * 3 + 1], G.d[a][j * 3 + 2])); return q || 1; });
    for (let j = 0; j < m; j++) { const i = idx[j]; if (kind[i] || G.view === 'front' && P[i * 3] > .002 || h.N[i * 4 + 2] > (G.view === 'side' ? 90 : -20)) continue; let s = p >= 0 ? .25 + masks[p * nh + i] / 255 : 1; for (let a = 0; a < n; a++) { const sl = G.slot[0] === a ? wide : 1, o = Math.abs(G.d[a][j * 3 + (verb === 'size' ? 1 : sl)]) / big[a]; s *= verb === 'size' ? .2 + o : .02 + o; } if (s > best) { best = s; G.at = j; } }
    keys.forEach((k, a) => { const s = SHAPES[k], o = G.at * 3, [lu, ru, ld, rd] = G.f[a]; if (!s.max || !s.min) return; let x = 0, y = 0, z = 0; for (let c = 0; c < 3; c++) { const p = lu[o + c] + ru[o + c], q = ld[o + c] + rd[o + c]; x += p * q; y += p * p; } G.ratio[a] = y > 1e-12 ? clip(-x / y, .25, 4) : 1; });
    { const i = idx[G.at] * 3; let q = 1e9; for (let j = 0; j < m; j++) { const o = idx[j] * 3, d = (P[o] + P[i]) ** 2 + (P[o + 1] - P[i + 1]) ** 2 + (P[o + 2] - P[i + 2]) ** 2; if (d < q) { q = d; G.at2 = j; } } }
    // what the skin's directions need: the triangles round every moved point, and the points at the edge whose direction changes though they stay
    const V = new Uint8Array(nh), W = new Uint8Array(nh), T1 = []; for (const i of idx) W[weld[i]] = 1; for (let i = 0; i < nh; i++) if (W[weld[i]]) V[i] = 1; const V1 = new Uint8Array(nh); for (let t = 0; t < tri.length; t += 3) if (V[tri[t]] || V[tri[t + 1]] || V[tri[t + 2]]) { V1[weld[tri[t]]] = V1[weld[tri[t + 1]]] = V1[weld[tri[t + 2]]] = 1; }
    for (let t = 0; t < tri.length; t += 3) if (V1[weld[tri[t]]] || V1[weld[tri[t + 1]]] || V1[weld[tri[t + 2]]]) T1.push(t); const ring = [], fresh = []; for (let i = 0; i < nh; i++) if (V1[weld[i]]) { fresh.push(i); if (!touched[i]) ring.push(i); } G.ring = Uint16Array.from(ring); G.fresh = Uint16Array.from(fresh); G.T = Uint32Array.from(T1); G.lid = [0, 1].map(e => lidAt[e].some(i => touched[i])); G.lip = Array.from(lipA).some(i => touched[i]) || Array.from(lipB).some(i => touched[i]);
    for (const a of keys) if (!SHAPES[a].lo.length && !SHAPES[a].hi.length) G.flat = true; sum(G, -1); for (let j = 0; j < m; j++) { const i = idx[j] * 3; for (let c = 0; c < 3; c++) G.B[j * 3 + c] += P[i + c]; } G.within = within && !heady; G.ball = cornerOf.some(c => c.some(l => l.some(i => touched[i]))); return G;
  };
  function sum(G, sign, out) {         // what the shapes add right now, into G.B (once, when taken hold of)
    const B = G.B; for (let a = 0; a < G.n; a++) for (let s = 0; s < 2; s++) { const v = G.v[a * 2 + s]; if (!v) continue; const D = G.f[a][(v > 0 ? 0 : 2) + s], w = Math.abs(v) * sign; for (let i = 0; i < B.length; i++) B[i] += D[i] * w; }
  }
  // one shape alone, for a slider; and a value put outright, without the soft end (1 = 100 hundredths)
  api.hold = (r, h, key) => SHAPES[key] ? api.grab(r, h, SHAPES[key].part, 'pull', 'front', key) : null;
  api.set = (G, a, v) => { const lo = G.lim[a * 2], hi = G.lim[a * 2 + 1]; v = clip(v, lo, hi); for (let s = 0; s < 2; s++) if (G.side === 'both' || (G.side === 'left') === (s === 0)) { G.v[a * 2 + s] = v; G.w[a * 2 + s] = hard(v, lo, hi); } G.u[a] = G.side === 'both' ? v : G.v[a * 2 + (G.side === 'right' ? 1 : 0)]; return v; };
  /* du = s Jt inverse(J s Jt + e I) d, then the soft end. J: [px to the right for one unit of each shape..., px down ...]. Says how much of the wish was met */
  api.solve = (G, J, dx, dy) => {
    const n = G.n, du = G.du; let a = 0, b = 0, c = 0; for (let k = 0; k < n; k++) { const L = (G.lim[k * 2 + 1] - G.lim[k * 2]) / 2, s = L * L; a += J[k] * J[k] * s; b += J[k] * J[n + k] * s; c += J[n + k] * J[n + k] * s; } const e = Math.max(a, c) * .002 + 1e-9, D = (a + e) * (c + e) - b * b, x = ((c + e) * dx - b * dy) / D, y = ((a + e) * dy - b * dx) / D; let ux = 0, uy = 0;
    for (let k = 0; k < n; k++) { const L = (G.lim[k * 2 + 1] - G.lim[k * 2]) / 2; du[k] = L * L * (J[k] * x + J[n + k] * y); if (G.u[k] + du[k] / 2 < 0) du[k] /= G.ratio[k]; const was = G.u[k], lo = G.lim[k * 2], hi = G.lim[k * 2 + 1]; for (let s = 0; s < 2; s++) if (G.side === 'both' || (G.side === 'left') === (s === 0)) { const i = k * 2 + s; G.w[i] = clip(G.w[i] + du[k], 1.7 * lo, 1.7 * hi); G.v[i] = soft(G.w[i], lo, hi); } G.u[k] = G.side === 'left' ? G.v[k * 2] : G.side === 'right' ? G.v[k * 2 + 1] : (G.v[k * 2] + G.v[k * 2 + 1]) / 2; ux += J[k] * (G.u[k] - was); uy += J[n + k] * (G.u[k] - was); }
    const w = dx * dx + dy * dy; return w > 1e-9 ? clip((ux * dx + uy * dy) / w, 0, 1) : 1;
  };
  api.pull = (G, h) => {               // the touched points where the shapes now put them, lids and lips kept right, and the directions round them
    const P = h.P, N = h.N, I = G.idx, B = G.B, m = I.length; for (let j = 0, o = 0; j < m; j++, o += 3) { const i = I[j] * 3; P[i] = B[o]; P[i + 1] = B[o + 1]; P[i + 2] = B[o + 2]; }
    for (let a = 0; a < G.n; a++) for (let s = 0; s < 2; s++) { const v = G.v[a * 2 + s]; if (!v) continue; const D = G.f[a][(v > 0 ? 0 : 2) + s], w = v < 0 ? -v : v; for (let j = 0, o = 0; j < m; j++, o += 3) { const i = I[j] * 3; P[i] += D[o] * w; P[i + 1] += D[o + 1] * w; P[i + 2] += D[o + 2] * w; } }
    if (G.ball) ballsOn(h, P);
    if (G.lid[0]) lids(P, h.eyes[0], 0); if (G.lid[1]) lids(P, h.eyes[1], 1); if (G.lip) lipsApart(P);
    const A = tri9.v, T = G.T, V = G.fresh; for (let k = 0; k < V.length; k++) { const q = weld[V[k]] * 3; A[q] = A[q + 1] = A[q + 2] = 0; } for (let k = 0; k < T.length; k++) { const t = T[k], a = weld[tri[t]] * 3, b = weld[tri[t + 1]] * 3, c = weld[tri[t + 2]] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; A[a] += x; A[a + 1] += y; A[a + 2] += z; A[b] += x; A[b + 1] += y; A[b + 2] += z; A[c] += x; A[c + 1] += y; A[c + 2] += z; }
    for (let k = 0; k < V.length; k++) { const i = V[k], q = weld[i] * 3, x = A[q], y = A[q + 1], z = A[q + 2], l = 127 * flip / (Math.sqrt(x * x + y * y + z * z) || 1), o = i * 4; N[o] = Math.round(x * l); N[o + 1] = Math.round(y * l); N[o + 2] = Math.round(z * l); } if (G.within) inside(P, h.deep); return h;
  };
  api.drop = (G, r) => { const o = clone(r); o.sh = o.sh || {}; G.keys.forEach((k, a) => { const l = Math.round(G.v[a * 2] * 100), q = Math.round(G.v[a * 2 + 1] * 100); o.sh[k] = l === q ? l : [l, q]; }); return trim(o); };

  /* ---------- skin: melanin across (100 = first column, light; 1300 = one step past the last, deepest), blood down (0 olive, 100 rosy). sims.md 6.2 [G], calculated from measured skin [S] ---------- */
  const TONE = ['beac9fb8a18db1977caa8c6da3815e9b7651936c468a623d815735774e306c442c603c2a', 'baa296b49885ad8d76a683679f795a986f4e906544875c3b7e5334744a2f6a412c5e392b', 'b5988daf8e7da9846fa27b619b715594684a8c5f418456397b4e3371452f673e2c5c372b', 'b08c82aa8374a47a679d715b9668508f604687583e7f50377748326e412e643a2c5a342b', 'a87e77a3766a9d6e5e966654905f4a89574282503b7a49357242316a3c2e60372c56322b'].map(s => Float64Array.from({ length: 36 }, (_, i) => { const c = parseInt(s.substr(i * 2, 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }));
  const cell = (r, c, k) => c < 12 ? TONE[r][c * 3 + k] : TONE[r][33 + k] * TONE[r][33 + k] / TONE[r][30 + k];       // past the end the last step is carried on
  api.eyeOf = i => { const g = i > 9 ? api.GIVERS[i - 10] : null; return g && !g.eyes0 && g.iris || null; };      /* 10 and on: the eyes of one of our own people [outer, inner], linear */
  api.tone = (m, b, out) => { out = out || [0, 0, 0]; const x = clip(m / 100 - 1, 0, 12), y = clip(b / 25, 0, 4), c = Math.min(11, x | 0), r = Math.min(3, y | 0), u = x - c, v = y - r; for (let k = 0; k < 3; k++) out[k] = (cell(r, c, k) * (1 - u) + cell(r, c + 1, k) * u) * (1 - v) + (cell(r + 1, c, k) * (1 - u) + cell(r + 1, c + 1, k) * u) * v; return out; };

  /* ---------- words, and a code to copy ---------- */
  api.words = (r, p) => {
    const l = []; for (const k in r.sh || {}) { const s = SHAPES[k]; if (!s || p && s.part !== p) continue; const v = r.sh[k], x = Array.isArray(v) ? (Math.abs(v[0]) > Math.abs(v[1]) ? v[0] : v[1]) : v, q = Math.abs(x) / (x < 0 ? -s.min : s.max); if (Math.abs(x) < 2) continue; l.push([q, (q < .25 ? 'a little ' : q > .75 ? 'much ' : '') + (x < 0 ? s.less : s.more) + (Array.isArray(v) && Math.abs(v[0] - v[1]) > 2 ? ' on one side' : '')]); }
    return l.sort((a, b) => b[0] - a[0]).slice(0, 3).map(e => e[1].replace(/^(a little|much) (an?|no|tip|foot|base|corners|inner|outer|lid|middle|upper|lower|chin|lines|dimples|closed|flared|narrow|broad|pressed|straight|nostrils|soft|strong|bent|to|close|cleft|smooth|flat|full|even|square|sunken|standing) /, (s, a, b) => (a === 'much' ? '' : 'slightly ') + b + ' ').replace(/^slightly (an?) /, '$1 slightly ')).join(', ');
  };
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', to64 = b => { let s = ''; for (let i = 0; i < b.length; i += 3) { const n = b[i] << 16 | (b[i + 1] || 0) << 8 | (b[i + 2] || 0), e = Math.min(4, b.length - i + 1); for (let k = 0; k < e; k++) s += B64[n >> 18 - 6 * k & 63]; } return s; }, from64 = s => { const b = []; for (let i = 0; i < s.length; i += 4) { let n = 0; for (let k = 0; k < 4; k++) { const v = i + k < s.length ? B64.indexOf(s[i + k]) : 0; if (v < 0) return null; n = n << 6 | v; } const e = Math.min(4, s.length - i) - 1; for (let k = 0; k < e; k++) b.push(n >> 16 - 8 * k & 255); } return b; };
  api.code = r => {
    r = mend(r); const b = [1], u8 = v => b.push(v & 255), u16 = v => { u8(v >> 8); u8(v); }, g = id => id === 'm' ? 254 : id === 'f' ? 255 : /^g\d+$/.test(id) ? Math.min(253, +id.slice(1)) : 0, zz = (v, two) => { v = v < 0 ? -v * 2 - 1 : v * 2; const a = v & 31 | (two ? 64 : 0), b = v >> 5; if (b) { u8(a | 32 | 128); u8(b); } else u8(a); }, txt = s => { s = String(s || '').replace(/[^\x20-\x7e]/g, '').slice(0, 40); u8(s.length); for (const c of s) u8(c.charCodeAt(0)); }, shs = o => { const l = Object.entries(o || {}).filter(([k]) => SHAPES[k]).slice(0, 250); u8(l.length); for (const [k, v] of l) { u8(KEYS.indexOf(k)); if (Array.isArray(v)) { zz(v[0], 1); zz(v[1], 0); } else zz(v, 0); } };
    u16(r.seed >>> 16); u16(r.seed); u8(r.skull.length); for (const [id, w] of r.skull) { u8(g(id)); u8(w); } u8(r.head ? +String(r.head).slice(1) || 0 : 0); u8(r.face ? +String(r.face).slice(1) || 0 : 0); u8((r.free ? 1 : 0) | ((r.pin || []).includes('head') ? 2 : 0) | ((r.pin || []).includes('face') ? 4 : 0)); for (const p of P9) u8(g(r.parts[p])); for (const v of r.own) u16(v); shs(r.sh); shs(r.par && r.par.m); shs(r.par && r.par.f); for (const p of P9) u8((r.from && r.from[p] === 'm' ? 1 : r.from && r.from[p] === 'f' ? 2 : 0) | ((r.pin || []).includes(p) ? 4 : 0)); for (const p of P9) u8(r.much ? r.much[p] ?? 100 : 100);
    const s = r.skin; u16(s.m); for (const v of [s.b, +String(s.base).slice(1) || 1, s.fr || 0, s.su || 0, s.mo || 0, s.lip || 0, s.tired || 0, (s.sc || 0) | (s.bm || 0) << 4, r.eye[0], r.eye[1], r.browCol]) u8(v); txt(r.hair.style); for (const c of [r.hair.root, r.hair.tip]) for (let k = 0; k < 3; k++) u8((c || [])[k] || 0); u8(r.hair.grey || 0); txt(r.beard && r.beard.style); u8(r.beard && r.beard.len || 0); u8(s.ln || 0); u8(s.ss || 0); { const q = r.hair.line || [0, 0, 0, 0]; if (r.hair.line || r.hair.vol) for (const v of [...q, r.hair.vol || 0]) u8(Math.round(v / 2)); }      /* where the hairline was pulled to: only written if it was */
    u16(hash(String.fromCharCode(...b))); return 'EF1-' + to64(b);
  };
  api.read = t => {
    try {
      const m = /EF1-([\w-]+)/.exec(String(t || '').replace(/\s+/g, '')); if (!m) return null; const b = from64(m[1]); if (!b || b.length < 60 || b[0] !== 1) return null; const h = hash(String.fromCharCode(...b.slice(0, -2))) & 65535; if (h !== (b[b.length - 2] << 8 | b[b.length - 1])) return null; let i = 1; const u8 = () => b[i++], i8 = () => { const v = b[i++]; return v > 127 ? v - 256 : v; }, u16 = () => u8() << 8 | u8(), i16 = () => { const v = u16(); return v > 32767 ? v - 65536 : v; }, g = () => { const v = u8(); return v === 254 ? 'm' : v === 255 ? 'f' : 'g' + String(v).padStart(2, '0'); }, txt = () => { let s = ''; for (let n = u8(); n > 0; n--) s += String.fromCharCode(u8()); return s; }, zz = () => { const a = u8(); let v = a & 31; if (a & 32) v |= u8() << 5; return [v & 1 ? -(v + 1) / 2 : v / 2, a & 64]; }, shs = () => { const o = {}; for (let n = u8(); n > 0; n--) { const k = u8(), [a, two] = zz(), v = two ? [a, zz()[0]] : a; if (KEYS[k]) o[KEYS[k]] = v; } return o; };
      const r = { v: 1, seed: (u16() * 65536 + u16()) >>> 0, skull: [], parts: {} }; for (let n = u8(); n > 0; n--) { const id = g(); r.skull.push([id, u8()]); } const o = u8(), fc = u8(), fl = u8(); if (o) r.head = 'h' + o; if (fc) r.face = 'f' + fc; if (fl & 1) r.free = 1; for (const p of P9) r.parts[p] = g(); r.own = Array.from({ length: NL }, i16); r.sh = shs(); r.par = { m: shs(), f: shs() }; r.from = {}; r.pin = []; for (const p of P9) { const v = u8(); if (v & 3) r.from[p] = v & 1 ? 'm' : 'f'; if (v & 4) r.pin.push(p); } if (fl & 2) r.pin.push('head'); if (fl & 4) r.pin.push('face'); r.much = {}; for (const p of P9) r.much[p] = u8();
      r.skin = { m: u16(), b: u8(), base: 's' + u8(), fr: u8(), su: u8(), mo: u8(), lip: i8(), tired: u8() }; const sc = u8(); if (sc & 15) r.skin.sc = sc & 15; if (sc >> 4) r.skin.bm = sc >> 4;      /* the one dark mole stands in the upper half of the scar's byte: codes from before have none */
      r.eye = [u8(), u8()]; r.browCol = i8(); r.hair = { style: txt(), root: [u8(), u8(), u8()], tip: [u8(), u8(), u8()], grey: u8() }; const st = txt(), len = u8(); if (st) r.beard = { style: st, len }; if (i < b.length - 2) { const ln = u8(), ss = u8(); if (ln) r.skin.ln = ln; if (ss) r.skin.ss = ss; if (i < b.length - 2) { r.hair.line = [i8() * 2, i8() * 2, i8() * 2, i8() * 2]; r.hair.vol = i8() * 2; } }     // lines and sun marks came later: older codes end before them
      if (!r.pin.length) delete r.pin; for (const p of P9) if (r.parts[p] === 'm' || r.parts[p] === 'f') r.par[r.parts[p]] = r.par[r.parts[p]] || {}; return mend(r);
    } catch (_) { return null; }
  };

  /* ---------- loading: parts.json says what lies where in parts.bin ---------- */
  api.styles = {}; let loading = null;
  api.load = get => loading || (loading = (async () => {
    try {
      get = get || (async f => { const q = await fetch('characters/parts/' + f); if (!q.ok) throw Error(f + ' ' + q.status); return q.arrayBuffer(); });
      const J = JSON.parse(new TextDecoder().decode(new Uint8Array(await get('parts.json')))); api.mark = J.mark; const bin = await get('parts.bin' + (J.mark ? '?v=' + J.mark : '')); api.J = J; api.bin = bin; start(J, bin); api.ready = true; return api;
    } catch (e) { api.err = String(e && e.message || e); loading = null; throw e; }
  })());
  api.block = name => { const b = api.J && api.J.blocks[name]; return b ? b[0] % (typed[b[2]].BYTES_PER_ELEMENT) ? new typed[b[2]](api.bin.slice(b[0], b[0] + b[1] * typed[b[2]].BYTES_PER_ELEMENT)) : new typed[b[2]](api.bin, b[0], b[1]) : null; };
  function start(J, bin) {
    const G = SMALL, need = n => { const b = api.block(n); if (!b) throw Error('parts.bin has no ' + n); return b; }; nh = J.nh; U = J.unit; mean = need('mean'); heads = need('heads'); masks = need('masks'); tri = need('tri'); weld = need('twin'); kind = need('part'); ao = api.block('ao');
    api.GIVERS.length = 0; api.GIVERS.push(...J.givers); J.givers.forEach((g, k) => { numOf[g.id] = k; }); women = []; men = []; J.givers.forEach((g, k) => { (g.sex === 'm' ? men : women).push(k); }); api.styles = J.styles || {}; for (const [to, from] of [['FACES', 'faces'], ['HEADS', 'skulls']]) { api[to].length = 0; api[to].push(...(J[from] || OUTL[from].map(([id, word, sh]) => ({ id, word, sh }))));      /* empty since 28 Dec 2026: the shapes of face and head are our people's own */
      } api.OUTLINES.length = 0; api.OUTLINES.push(...api.FACES, ...api.HEADS);
    { const c = need('hr_ptr'); if (c.length === nh) { hp = new Uint32Array(nh + 1); for (let i = 0; i < nh; i++) hp[i + 1] = hp[i] + c[i]; } else hp = Uint32Array.from(c); hi_ = need('hr_ind'); const w = need('hr_w'); hw = new Float32Array(w.length); for (let i = 0; i < nh; i++) { let t = 0; for (let k = hp[i]; k < hp[i + 1]; k++) t += w[k]; for (let k = hp[i]; k < hp[i + 1]; k++) hw[k] = w[k] / t; } }
    { rvAt = new Uint32Array(5001); for (let k = 0; k < hi_.length; k++) rvAt[hi_[k] + 1]++; for (let i = 0; i < 5000; i++) rvAt[i + 1] += rvAt[i]; const at = rvAt.slice(); rvIx = new Uint16Array(hi_.length); for (let i = 0; i < nh; i++) for (let k = hp[i]; k < hp[i + 1]; k++) rvIx[at[hi_[k]]++] = i; }      // which fine points hang on each of the 5,000
    const S = shapesOfGame(); MT = { ...S.T }; MP = S.pos; n5 = MP.length / 3; d5 = new Float32Array(n5 * 3); const left = ownShapes({ T: MT, pos: MP, lm: S.lm }); side5 = new Float32Array(n5); for (let i = 0; i < n5; i++) side5[i] = step(-.08, .08, MP[i * 3] * left);
    tri9 = { v: new Float32Array(nh * 3), n: new Float32Array(tri.length), l: new Float32Array(nh) }; eye0 = [0, 1].map(e => [0, 1, 2, 3].map(c => J.givers.reduce((s, g) => s + g.eyes[e][c], 0) / J.givers.length));
    // the 5,000 points in the frame of the heads: one turn, one size
    const Pm = pick3(mean, null, U), P5 = new Float32Array(nh * 3), sk = []; for (let i = 0; i < nh; i++) { let x = 0, y = 0, z = 0; for (let k = hp[i]; k < hp[i + 1]; k++) { const j = hi_[k] * 3; x += MP[j] * hw[k]; y += MP[j + 1] * hw[k]; z += MP[j + 2] * hw[k]; } P5[i * 3] = -x; P5[i * 3 + 1] = y; P5[i * 3 + 2] = -z; if (!kind[i]) sk.push(i); }
    { const f = fit(P5, Pm, Uint16Array.from(sk), null); K1 = f.s; for (let r = 0; r < 3; r++) { Q9[r * 3] = -f.R[r * 3] * K1; Q9[r * 3 + 1] = f.R[r * 3 + 1] * K1; Q9[r * 3 + 2] = -f.R[r * 3 + 2] * K1; } }
    // the open edge at the neck, and how far every point is from it: shapes fade out over the last 28 mm, the neck belongs to the body
    { const E = new Map(); for (let t = 0; t < tri.length; t += 3) { const a = weld[tri[t]], b = weld[tri[t + 1]], c = weld[tri[t + 2]]; if (a === b || b === c || a === c) continue; for (const [x, y] of [[a, b], [b, c], [c, a]]) { const k = x < y ? x * 65536 + y : y * 65536 + x; E.set(k, (E.get(k) || 0) + 1); } } const lone = new Uint8Array(nh); for (const [k, n] of E) if (n === 1) { lone[Math.floor(k / 65536)] = 1; lone[k % 65536] = 1; } const l = []; let y = 0; for (let i = 0; i < nh; i++) y += Pm[i * 3 + 1] / nh; for (let i = 0; i < nh; i++) if (lone[weld[i]] && !kind[i] && Pm[i * 3 + 1] < y) l.push(i); rimIx = Uint16Array.from(l); const rw = l.filter(i => weld[i] === i); fade = new Float32Array(nh); for (let i = 0; i < nh; i++) { let d = 1e9; for (const q of rw) { const a = Pm[i * 3] - Pm[q * 3], b = Pm[i * 3 + 1] - Pm[q * 3 + 1], c = Pm[i * 3 + 2] - Pm[q * 3 + 2], e = a * a + b * b + c * c; if (e < d) d = e; } fade[i] = l.length ? step(0, .028, Math.sqrt(d)) : 1; } api.rimIx = rimIx; }
    // round every part: the skin its edge lies on. The fit looks at that ring, and a little at the head as a whole, so nobody's nose comes on turned
    for (let p = 0; p < 9; p++) { const I = [], W = []; let n = 0; for (let i = 0; i < nh; i++) { if (kind[i] || weld[i] !== i) continue; const m = masks[p * nh + i] / 255, a = (m - .35) / .25; if (m > .02 && m < .98) { if (n++ % 3 === 0) { I.push(i); W.push(Math.exp(-a * a) * 3); } } else if (m <= .02 && i % 40 === 0) { I.push(i); W.push(FAR * 40); } } fitIx[p] = Uint16Array.from(I); fitW[p] = Float32Array.from(W); const c = []; for (let i = 0; i < nh; i++) if (!kind[i] && masks[p * nh + i] > 250) c.push(i); core[p] = Uint16Array.from(c); }
    const ci = need('check_ix'), all = new Set(ci); for (const l of fitIx) for (const i of l) all.add(i); ckAll = Uint16Array.from(ci); FULL = Geo(null); SMALL = Geo(Uint16Array.from([...all].sort((a, b) => a - b))); ckIx = Uint16Array.from(ci, q => SMALL.back[q]); LX = new Float32Array(ci.length * 3); const c = need('check'); check = (J.check || []).map((p, k) => { const X = new Float32Array(ci.length * 3); for (let i = 0; i < X.length; i++) X[i] = c[k * X.length + i] * U; return Object.assign(person(X), { id: p.id }); }); api.checked = check.length;
    // the nine lines: what each does at full strength
    SMALL.F = []; LINES.forEach((l, i) => {
      const A = [l.lo, l.hi].map(n => { const X = new Float32Array(nh * 3); d5.fill(0); add5(n, 1, 1); spread(FULL, X, 1); return X; }); let q = 0; for (const j of ci) q += A[1][j * 3] ** 2 + A[1][j * 3 + 1] ** 2 + A[1][j * 3 + 2] ** 2; l.mm = Math.sqrt(q / ci.length) * 1000;
      if (i < HL) { for (const X of A) { const Y = new Float32Array(SMALL.n * 3); for (let k = 0; k < SMALL.n; k++) for (let c = 0; c < 3; c++) Y[k * 3 + c] = X[SMALL.ix[k] * 3 + c]; SMALL.F.push(Y); } } else shift[i] = A.map(X => { const v = [0, 0, 0], I = core[l.part].filter(j => !l.apart || Pm[j * 3] < 0); for (const j of I) for (let c = 0; c < 3; c++) v[c] += X[j * 3 + c] / I.length; if (!l.apart) v[0] = 0; return v; });
      const Y = new Float32Array(ci.length * 3); for (let k = 0; k < ci.length; k++) { const j = ci[k]; if (i < HL) for (let c = 0; c < 3; c++) Y[k * 3 + c] = A[1][j * 3 + c] - A[0][j * 3 + c]; else { const w = masks[l.part * nh + j] / 255 * (l.apart ? FULL.side[j] : 1); for (let c = 0; c < 3; c++) Y[k * 3 + c] = (shift[i][1][c] - shift[i][0][c]) * w; } } lineF[i] = Y;
    });
    // lids round each ball, and the points near it that carry it
    lidAt = [[], []]; near4 = [[], []]; for (let i = 0; i < nh; i++) { const x = Pm[i * 3], y = Pm[i * 3 + 1], z = Pm[i * 3 + 2]; for (let e = 0; e < 2; e++) { const q = eye0[e], d = Math.hypot(x - q[0], y - q[1], z - q[2]); if (kind[i] !== 3 && d < q[3] + .009 && masks[nh + i] > 60) lidAt[e].push(i); if (!kind[i] && d < q[3] + .004) near4[e].push(i); } } lidAt = lidAt.map(l => Uint16Array.from(l)); lidMin = lidAt.map(l => new Float32Array(l.length).fill(1)); near4 = near4.map(l => Uint16Array.from(l.length ? l : [0]));
    bowl = [[], []]; bowlW = [[], []]; for (let e = 0; e < 2; e++) { for (let i = 0; i < nh; i++) if (kind[i] === 2 && Pm[i * 3] * eye0[e][0] > 0) { const w = Math.max(step(-.0085, -.0045, Pm[i * 3 + 2] - eye0[e][2]), step(-.0080, -.0105, Pm[i * 3 + 1] - eye0[e][1])); if (w > 0) { bowl[e].push(i); bowlW[e].push(w); } } bowl[e] = Uint16Array.from(bowl[e]); bowlW[e] = Float32Array.from(bowlW[e]); }
    // the wet lining of the lids: the four points of skin that lie in front of each of its points, and how far behind them it stays
    wetAt = [[], []]; wetBy = [[], []]; wetOff = [[], []]; for (let e = 0; e < 2; e++) { const q = eye0[e], skin = [], dir = i => { const x = Pm[i * 3] - q[0], y = Pm[i * 3 + 1] - q[1], z = Pm[i * 3 + 2] - q[2], d = Math.hypot(x, y, z); return [x / d, y / d, z / d, d]; }; for (let i = 0; i < nh; i++) if (!kind[i] && weld[i] === i) { const d = dir(i); if (d[3] < q[3] + .020) skin.push([i, d]); } for (let i = 0; i < nh; i++) if (kind[i] === 2) { const d = dir(i); if (d[3] > q[3] + .02) continue; const l = skin.filter(s => s[1][3] > d[3] + .0002).map(s => [s[0], s[1][0] * d[0] + s[1][1] * d[1] + s[1][2] * d[2], s[1][3]]).sort((a, b) => b[1] - a[1]).slice(0, 4); if (l.length < 4 || l[1][1] < .975) continue; wetAt[e].push(i); wetBy[e].push(...l.map(s => s[0])); } } wetAt = wetAt.map(l => Uint16Array.from(l)); wetBy = wetBy.map(l => Uint16Array.from(l)); wetOff = wetAt.map(l => new Float32Array(l.length));
    // lips that touch: a point of the upper one straight above a point of the lower one, less than 2.5 mm apart, their skins facing each other
    { flip = 1; const h = { P: Pm, N: new Int8Array(nh * 4) }; normals(h); let s = 0; for (const i of sk) s += h.N[i * 4] * Pm[i * 3] + h.N[i * 4 + 1] * (Pm[i * 3 + 1] - eye0[0][1]) + h.N[i * 4 + 2] * Pm[i * 3 + 2]; flip = s < 0 ? -1 : 1; if (flip < 0) normals(h); const m = [], a = [], b = [], g = []; for (let i = 0; i < nh; i++) if (weld[i] === i && kind[i] !== 2 && masks[3 * nh + i] > 200 && Pm[i * 3 + 2] < eye0[0][2] + .012) m.push(i); const dn = m.filter(i => h.N[i * 4 + 1] < -50), up = m.filter(i => h.N[i * 4 + 1] > 50); for (const i of dn) { let k = -1, d = .0025 ** 2; for (const j of up) { const x = Pm[i * 3] - Pm[j * 3], y = Pm[i * 3 + 1] - Pm[j * 3 + 1], z = Pm[i * 3 + 2] - Pm[j * 3 + 2], e = x * x * 6 + z * z * 6 + y * y; if (y > -.001 && e < d) { d = e; k = j; } } if (k >= 0) { a.push(i); b.push(k); } } lipA = Uint16Array.from(a); lipB = Uint16Array.from(b); lipG = new Float32Array(a.length); for (let k = 0; k < a.length; k++) { let q = 1e9; for (let j = 0; j < J.givers.length; j++) { const X = giver(FULL, j); q = Math.min(q, X[a[k] * 3 + 1] - X[b[k] * 3 + 1]); } lipG[k] = q; } }
    { const h = { P: Pm, N: new Int8Array(nh * 4) }; normals(h); const N = h.N, A = [], B = [], O = [], G = []; let low = 0; for (let k = 0; k < lipA.length; k++) low = Math.max(low, Pm[lipA[k] * 3 + 1]); inHas = new Uint8Array(nh);
      inAt = []; inOf = []; for (let i = 0; i < nh; i++) if (kind[i] === 3) { inAt.push(i); inOf.push(Pm[i * 3 + 1] < low + .012 ? 0 : Pm[i * 3] < 0 ? 1 : 2); } hollows(Pm);
      for (let k = 0; k < inAt.length; k++) { const i = inAt[k], o = inOf[k] * 3, x = Pm[i * 3] - hol[o], y = Pm[i * 3 + 1] - hol[o + 1], z = Pm[i * 3 + 2] - hol[o + 2], d = Math.hypot(x, y, z) || 1e-9, l = []; if (z > .012) continue;
        for (let q = 0; q < nh; q++) { if (kind[q] || weld[q] !== q) continue; const u = Pm[q * 3] - hol[o], v = Pm[q * 3 + 1] - hol[o + 1], w = Pm[q * 3 + 2] - hol[o + 2], e = Math.hypot(u, v, w), c = (u * x + v * y + w * z) / d / e; if (c < .97 || e < d + .0008 || (N[q * 4] * u + N[q * 4 + 1] * v + N[q * 4 + 2] * w) / 127 / e < .35) continue; l.push([c, q, e - d]); } if (!l.length) continue; l.sort((a, b) => b[0] - a[0]); const t = l.slice(0, 8), four = [0, 2, 4, 6].map(j => t[Math.min(j, t.length - 1)]);
        A.push(i); G.push(inOf[k]); inHas[i] = 1; for (const e of four) { B.push(e[1]); inHas[e[1]] = 1; } O.push(Math.min(.0045, Math.min(...four.map(e => e[2])) * .9)); }
      inAt = Uint16Array.from(A); inOf = Uint8Array.from(G); inBy = Uint16Array.from(B); inOff = Float32Array.from(O);
      const fa = [], fb = [], skin = []; for (let q = 0; q < nh; q++) if (!kind[q] && weld[q] === q && Pm[q * 3 + 1] < low && Pm[q * 3 + 2] < .03 && N[q * 4 + 1] * 1 < 40) skin.push(q);
      for (let i = 0; i < nh; i++) { if (kind[i] !== 3 || Pm[i * 3 + 1] > low - .004) continue; const l = skin.filter(q => Pm[q * 3 + 1] < Pm[i * 3 + 1] - .002).map(q => [q, Math.hypot(Pm[q * 3] - Pm[i * 3], Pm[q * 3 + 2] - Pm[i * 3 + 2])]).filter(s => s[1] < .008).sort((a, b) => a[1] - b[1]).slice(0, 4); if (l.length < 4) continue; fa.push(i); for (const s of l) fb.push(s[0]); } flAt = Uint16Array.from(fa); flBy = Uint16Array.from(fb); api.floors = fa.length; }
    // the edge of the lids: the open edge round each ball; and who lies next to whom
    { const E = new Map(); for (let t = 0; t < tri.length; t += 3) { const l = [weld[tri[t]], weld[tri[t + 1]], weld[tri[t + 2]]]; if (l[0] === l[1] || l[1] === l[2] || l[0] === l[2]) continue; for (let c = 0; c < 3; c++) { const x = l[c], y = l[(c + 1) % 3], q = x < y ? x * 65536 + y : y * 65536 + x; E.set(q, (E.get(q) || 0) + 1); } } const on = new Set(); for (const [q, n] of E) if (n === 1) { on.add(Math.floor(q / 65536)); on.add(q % 65536); } rimOf = [[], []]; for (const i of on) for (let e = 0; e < 2; e++) if (Math.hypot(Pm[i * 3] - eye0[e][0], Pm[i * 3 + 1] - eye0[e][1], Pm[i * 3 + 2] - eye0[e][2]) < eye0[e][3] + .006) rimOf[e].push(i); rimOf = rimOf.map((l, e) => Uint16Array.from(l.length > 5 ? l : near4[e])); cornerOf = rimOf.map(l => { const q = Array.from(l).sort((a, b) => Math.abs(Pm[a * 3]) - Math.abs(Pm[b * 3])); return [q.slice(0, 4), q.slice(-4)]; });
      gapU = [[], []]; gapL = [[], []]; rimOf.forEach((l, e) => { const [a, b] = cornerOf[e], x0 = Pm[a[0] * 3], y0 = Pm[a[0] * 3 + 1], x1 = Pm[b[3] * 3], y1 = Pm[b[3] * 3 + 1], up = [], lo = []; for (const i of l) (Pm[i * 3 + 1] > y0 + (y1 - y0) * (Pm[i * 3] - x0) / (x1 - x0) ? up : lo).push(i); for (const i of up) { let k = -1, d = .0012; for (const j of lo) { const q = Math.abs(Pm[i * 3] - Pm[j * 3]); if (q < d) { d = q; k = j; } } if (k >= 0) { gapU[e].push(i); gapL[e].push(k); } } });
      const N = Array.from({ length: nh }, () => new Set()); for (let t = 0; t < tri.length; t += 3) for (let c = 0; c < 3; c++) { const a = weld[tri[t + c]], b = weld[tri[t + (c + 1) % 3]]; if (a !== b) { N[a].add(b); N[b].add(a); } } nbAt = new Uint32Array(nh + 1); for (let i = 0; i < nh; i++) nbAt[i + 1] = nbAt[i] + N[i].size; nbIx = new Uint16Array(nbAt[nh]); for (let i = 0; i < nh; i++) { let k = nbAt[i]; for (const j of N[i]) nbIx[k++] = j; } uf = { w: new Float32Array(nh), l: new Uint16Array(nh), bad: new Uint8Array(tri.length / 3), c: new Float32Array(tri.length / 3) }; }
    // folds our people have at home (inner lips, ears) are not counted
    baseFold = new Uint8Array(tri.length / 3); { const h = { P: null, N: new Int8Array(nh * 4) }; for (let k = 0; k < J.givers.length; k++) { h.P = giver(FULL, k); normals(h); folds(h.P, baseFold); } }
    { let top = -1e9; for (const i of sk) top = Math.max(top, Pm[i * 3 + 1]); let c = 0, w = 0; for (let i = 0; i < nh; i++) for (let k = hp[i]; k < hp[i + 1]; k++) if (hi_[k] === S.lm.chin && hw[k] > w) { w = hw[k]; c = i; } api.tall = top; api.chinAt = c; }
    api.MARKS = {}; for (const p of PARTS) api.MARKS[p.id] = markOf(p.id, Pm, core); api.nh = nh; api._ = { FULL, SMALL, fit, giver, core, fitIx, fitW, masks, kind, weld, tri, LINES, shift, check, ckIx, face, prep, nearOf, lay, readRecipe, lipA, lipB, baseFold, folds, normals, lidAt, d5, add5, spread, fade, got, rimOf, unfold, badOf, rule, MT, term, stiff, normals, gapU, gapL, cornerOf, lipG, wetAt, inAt, inBy, inOff, inside };
    for (const k of KEYS) for (const n of [...SHAPES[k].lo, ...SHAPES[k].hi]) term(n);          // a shape that is not there is heard of now, not in somebody's hands
  }
  const FAR = .02;                     // how much the fit of a part looks at the rest of the head [G]: see tests/made-person.cjs, fit
  function markOf(id, Pm, core) {      // where a part's marker sits: [her left, her right] or one point in the middle
    const own = id.split('.')[0], p = P9.indexOf(own), mid = ['nose', 'mouth', 'chin', 'forehead', 'head'].includes(own) && !['mouth.ends', 'nose.wings'].includes(id), X = new Float32Array(nh * 3), k = (PULLS[id].front.pull.filter(Boolean).slice(-1)[0]), s = SHAPES[k], w = new Float32Array(nh); d5.fill(0); if (id.includes('.') && s) for (const n of s.hi) add5(n, 1, 1); if (id.includes('.')) spread(FULL, X, 1);
    let q = 0; for (let i = 0; i < nh; i++) { w[i] = kind[i] ? 0 : id.includes('.') ? Math.hypot(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]) : p >= 0 ? masks[p * nh + i] / 255 : 0; q = Math.max(q, w[i]); } if (!q) { let b = 0; for (let i = 0; i < nh; i++) if (!kind[i] && Math.abs(Pm[i * 3]) < .003 && Pm[i * 3 + 2] < -.02 && Pm[i * 3 + 1] > Pm[b * 3 + 1]) b = i; return [b]; }
    const at = sd => { let x = 0, y = 0, z = 0, t = 0; for (let i = 0; i < nh; i++) if (w[i] > q * .7 && (!sd || Pm[i * 3] * sd > 0)) { x += Pm[i * 3]; y += Pm[i * 3 + 1]; z += Pm[i * 3 + 2]; t++; } x /= t; y /= t; z /= t; if (!sd) x = 0; let b = 0, d = 1e9; for (let i = 0; i < nh; i++) if (!kind[i] && w[i] > q * .3) { const e = (Pm[i * 3] - x) ** 2 * (sd ? 1 : 9) + (Pm[i * 3 + 1] - y) ** 2 + (Pm[i * 3 + 2] - z) ** 2 * .2; if (e < d) { d = e; b = i; } } return b; }; return mid ? [at(0)] : [at(-1), at(1)];
  }
  return api;
})();
