/* =====================================================================================================================
   055zzzzzzg CLOSET16 (HH.closet16): her things on pegs in the Reed House, and changing.
   What: a branch with pegs on the inside wall of her house. What she isn't wearing hangs there; what she wears is gone from
   its peg. Y in front of it, and up, down, left and right change her top, her skirt, her hair and what is over her shoulders,
   seen on her as it happens. It works from the first free hour, for whoever finds it. Ralena shows it on the morning after the
   supper: "Take it when it's cold. He wouldn't have minded."
   Why: Jessie, 25 Dec 2026: "have her start out in the second one until she learns how to change in gameplay"; "Lisuna should
   be able to change in her house, too, she should be able to change her hairstyles, clothing, swap the tops and skirts"; "And
   then she could put the goatskin cape on top if she's cold". Their answers to the questions about it are in docs/CLOTHING.md.
   Hair (Jessie: "a combination of all"): loose, tied back, wound up and Aulinai's plaits are hers to do. Two braids and the slick braid
   she has from Asha, the pinned braid from Ralena. The short cuts are for mourning: only after a loss, and hair does not go back.
   Nobody is ever seen undressed: the picture goes dark for the moment it takes.
   Research: docs/CLOTHING.md. [S] goat hide, plaited palm, cords, bone. [G] the pegs, and every number of warmth in 055zzzzzzf.
   Frame rules: the place is worked out once a house; the branch is one baked mesh; at most seven small draws for the clothes, and
   only within nine metres of them; matrices are made when something is taken off a peg, not in a frame.
   Saves: closet16 { taught, asha, ralena, cut, gone, other }, optional. other: which cape hangs there when her father's is gone (055zzzzzzr).
   ===================================================================================================================== */
const CLOSET16 = (() => {
  'use strict';
  const C = CLOTHES16, fresh = () => ({ taught: 0, asha: 0, ralena: 0, cut: 0, seen: 0 }), ST = { on: true, err: null, drawn: 0, open: null, s: fresh() }, err = (x, w) => { ST.err = w + ': ' + String(x && x.message || x); };
  const hersNow = () => { try { return !!(HH.safeHouse16 && HH.safeHouse16.hers()); } catch (_) { return false; } };
  /* what the cold asks (055zzk): her own clothes while she is the one being played */
  const felt = () => ST.on && C.ready && hersNow() ? C.body() : null;

  /* ---------- 1. where it is ---------- */
  const AT = { h: null, key: '', x: 0, y: 0, z: 0, sx: 0, sz: 0, a: 0, ok: false }, WIDE = .98, HIGH = 1.74;   /* half the branch, and how high it is over the floor */
  function house() {
    const L = VALE63 && VALE63.structures || [], fine = h => h && h.style82 && !h.removed && !h.ruined && h.broken81 !== 2;
    try { const e = campaignPerson70('Mira Vale'), u = e && uid68(e), q = (CAMP70.homes || []).find(q => q.residents && q.residents.includes(u)); if (q) { const h = L.find(h => fine(h) && Math.hypot(h.x - q.x, h.z - q.z) < 4); if (h) return h; } } catch (_) {}
    return fine(L[2]) ? L[2] : L.find(fine) || null;   /* house2 is the Reed House */
  }
  /* on the wall, clear of the door, the beds and the posts, with room to stand before it */
  /* the square blocks behind the plaster are taken out of the ground's mesh a moment after somebody comes near */
  const bare = () => { try { if (dirtyChunks.size || !AT.h) return false; if (!cells0) cells0 = islHideCells81(AT.h); return !cells0.length || !!(skinCells && skinCells.has(cells0[0])); } catch (_) { return true; } };
  let cells0 = null;
  function place() {
    const h = house(); if (!h) { AT.ok = false; return AT; } const key = h.x + ',' + h.y + ',' + h.z; if (AT.ok && AT.key === key) return AT;
    const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5, y = h.y + 1; let best = null;
    for (const a of [-.80, .80, 1.57, -1.57, 2.1, -2.1, 2.62, -2.62, Math.PI]) {   /* beside the door first: the light is there */
      const s = Math.sin(a), c = Math.cos(a), sx = cx + s * 2.15, sz = cz + c * 2.15; let bad = 0;
      for (const p of roomProps82(h)) { const d = Math.hypot(p.cx - sx, p.cz - sz); if (d < 1.15) bad += p.tid === 'bed' ? 1.4 : .8; }
      if (Math.abs(Math.abs(sx - cx) - 2) < .5 && Math.abs(sz - cz) < .5) bad += 1; if (!standOK(Math.floor(sx), y, Math.floor(sz))) bad += 3;
      if (!best || bad < best.bad) best = { bad, a, s, c, sx, sz };
    }
    AT.h = h; cells0 = null; AT.key = key; AT.a = best.a; AT.y = y; AT.x = cx + best.s * (RL82 - .17); AT.z = cz + best.c * (RL82 - .17); AT.sx = best.sx; AT.sz = best.sz; AT.ok = true; AT.made = ''; return AT;
  }
  const near = (d = 1.75) => { if (!AT.ok && !place().ok) return false; return Math.abs(P.y - AT.y) < 1.4 && Math.hypot(P.x - AT.sx, P.z - AT.sz) < d; };

  /* ---------- 2. the branch and what hangs on it ---------- */
  const WOOD = [.36, .27, .19], WORN = [.55, .43, .31], FUR = [[.40, .29, .20], [.25, .175, .12], [.60, .50, .38], [.33, .235, .16]];
  /* from her left to her right as she stands before it. The cape hangs apart, at the end nearest the bed */
  const PEGS = [-.80, -.36, -.04, .28, .68];
  try {
    C117_BUILD.pegs16 = d => {   /* a dead branch, stripped, polished where hands go; x along the wall, z out of it */
      const P0 = i => [-WIDE + i / 9 * 2 * WIDE, .03 * Math.sin(i * 1.7) + .012 * i, .02 * Math.cos(i * 2.3)]; for (let i = 0; i < 9; i++) mbCyl(d, P0(i), P0(i + 1), .029 - i * .0012, .028 - i * .0012, 9, i % 3 ? WOOD : [.31, .23, .16], true);
      for (const x of PEGS) { const i = (x + WIDE) / (2 * WIDE) * 9, y = .03 * Math.sin(i * 1.7) + .012 * i; mbCyl(d, [x, y, .01], [x + .012, y + .035, .10], .013, .010, 7, WORN, true); mbCyl(d, [x + .012, y + .035, .10], [x + .014, y + .075, .125], .010, .006, 6, WORN, true); }
      for (const x of [-.62, .66]) { mbCyl(d, [x, .02, -.05], [x, .02, .035], .034, .030, 7, [.44, .36, .24], true); for (let k = 0; k < 3; k++) mbCyl(d, [x - .02 + k * .018, -.035, .032], [x - .016 + k * .018, .062, .034], .0065, .0065, 5, [.62, .50, .32], true); }   /* tied to two stakes driven between the stones */
    };
    /* her father's cape on its peg: a big hide, hair side out, hanging in folds by its neck. Hair is thin tufts laid down it, in rows */
    C117_BUILD.capepeg16 = d => {
      const N = 26, M = 17, at = (u, v) => { const w = .11 + .235 * Math.pow(v, .62), a = (u - .5) * 2, f = Math.sin(u * 23) * .5 + Math.sin(u * 41 + 1.3) * .25, y = -.02 - v * 1.06 - .035 * Math.sin(u * 9 + 2) * v * v - (1 - a * a) * .0; return [a * w + .012 * Math.sin(v * 5 + u * 4), y, .055 + .045 * f * (.25 + v) + .075 * (1 - a * a) * (.5 + .5 * v)]; };
      const col = (u, v) => { const n = Math.sin(u * 13.1 + v * 7.7) * .5 + Math.sin(u * 5.3 - v * 11.2 + 2) * .5, f = Math.sin(u * 23) * .5 + Math.sin(u * 41 + 1.3) * .25, a = n > .25 ? FUR[0] : n > -.3 ? FUR[3] : FUR[1], k = .82 + .22 * f; return [a[0] * k, a[1] * k, a[2] * k]; };
      const tri = (A, B, D, c) => { const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [D[0] - A[0], D[1] - A[1], D[2] - A[2]]; let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); if (n[2] < 0) n = n.map(q => -q); for (const p of [A, B, D]) d.push(...p, ...n, ...c); };
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = at(i / N, j / M), b = at((i + 1) / N, j / M), c = at((i + 1) / N, (j + 1) / M), e = at(i / N, (j + 1) / M), k = col((i + .5) / N, (j + .5) / M); tri(a, b, c, k); tri(a, c, e, k); }
      let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let q = 0; q < 1500; q++) { const u = R(), v = Math.pow(R(), .8) * .985, p = at(u, v), l = .045 + .05 * R(), k = col(u, v), b = .8 + .55 * R(), x = (R() - .5) * .026, w = .0032 + .003 * R(), c = [k[0] * b, k[1] * b, k[2] * b]; tri([p[0] - w, p[1], p[2] + .004], [p[0] + w, p[1], p[2] + .004], [p[0] + x, p[1] - l, p[2] + .012 + .014 * R()], c); }
      mbCyl(d, [-.05, -.045, .115], [.075, -.062, .118], .0075, .005, 6, [.80, .75, .62], true);   /* its pin, bone, stuck through from the left: he was left-handed */
    };
  } catch (x) { err(x, 'build'); }
  /* each thing: which peg, the height and the side of the place it hangs by (measured on the pieces), how flat, and how far it swings until its weight is under the peg */
  const HANG = { palm: [1, 1.38, .34, 0, .03], hide: [2, 1.378, .34, -.076, -.36], short: [3, .955, .34, -.02, .05], oldskirt: [4, .985, .36, -.04, -.06], oldtop: [4, 1.388, .36, -.101, -.38], dress: [4, 1.388, .36, -.101, -.19] };   /* her old top and skirt share a peg: both there, they hang as the dress they are */
  const LIST = []; let nList = 0, RAIL = null, CAPE = null;
  function arrange(up) {   /* up: which thing her mother has in her hands */
    const s = C.st, key = AT.key + s.top + s.skirt + (s.cape ? 1 : 0) + ST.gone + ST.other + (up ? 'up' + up + HELD.x.toFixed(3) + HELD.y.toFixed(3) + HELD.z.toFixed(3) : ''); if (AT.made === key) return; AT.made = key; nList = 0;
    const yaw = AT.a + Math.PI, c = Math.cos(yaw), n = Math.sin(yaw), c1 = c, n1 = n;   /* the branch's z looks into the room */
    RAIL = c117TRS(AT.x, AT.y + HIGH, AT.z, yaw, 0, 0, 1);
    const put = (what, peg, how) => { const [i, top, flat, at, swing] = HANG[how || what], hand = up === what, c = hand ? Math.cos(HELD.yaw) : c1, n = hand ? Math.sin(HELD.yaw) : n1, x = PEGS[i], w = .90, cs = Math.cos(swing), sn = Math.sin(swing), M = new Float32Array(16);
      /* her front is -z, so what hangs is turned to face the room */
      const Z = [-n * flat, 0, -c * flat], ox = hand ? HELD.x : AT.x + c * x + n * .085, oz = hand ? HELD.z : AT.z - n * x + c * .085, oy = hand ? HELD.y : AT.y + HIGH + .03;
      const g = hand && ST.shown ? w * .62 : w;   /* gathered by its strings into one hand */ M[0] = -c * cs * g; M[1] = sn * g; M[2] = n * cs * g; M[4] = c * sn; M[5] = cs; M[6] = -n * sn; M[8] = Z[0]; M[10] = Z[2]; M[12] = ox - M[0] * at - M[4] * top; M[13] = oy - M[1] * at - M[5] * top; M[14] = oz - M[2] * at - M[6] * top; M[15] = 1; LIST[nList++] = peg || what; LIST[nList++] = M; };
    if (s.top !== 'palm') put('palm'); if (s.top !== 'hide') put('hide'); const both = s.top !== 'old' && s.skirt !== 'old' && up !== 'oldtop' && up !== 'oldskirt' ? 'dress' : null; if (s.top !== 'old') put('oldtop', null, both); if (s.skirt !== 'short') { put('short'); put('short', 'kit'); } if (s.skirt !== 'old') put('oldskirt', null, both);
    CAPE = s.cape || !has() ? null : c117TRS(AT.x + c * PEGS[0] + n * .05, AT.y + HIGH + .02, AT.z - n * PEGS[0] + c * .05, yaw, 0, 0, 1);
  }
  /* Until the lesson, her mother stands by the pegs with the hide top held up to the light of the door (the goal says so: 'She is in the house, holding something up to the light') */
  const HELD = { on: false, x: 0, y: 0, z: 0, yaw: 0 }, MUM = { k: 0 };
  C117_POSE.holdUp16 = (A, D, k, t) => { C117_POSE.watch(A, D, k, t); const s = Math.sin(t * .8) * .02; A.la = 1.36 + s; A.ra = 1.36 + s; A.lf = A.rf = .52; A.lz = -.03; A.rz = .03; A.T1[0] = .03; A.H1[0] = -.03 + s; A.H1[2] = .07; };
  function mother() {
    if (ST.shown) return; HELD.on = false; const found = ST.mother16; if (!C.ready || !found && (!ST.leading || !ST.leading() || C.st.top === 'hide') || !place().ok) return; const dx = P.x - AT.x, dz = P.z - AT.z; if (dx * dx + dz * dz > 400) return;
    const inX = -Math.sin(AT.a), inZ = -Math.cos(AT.a), acX = Math.cos(AT.a), acZ = -Math.sin(AT.a), x = AT.sx + acX * 1.02 + inX * .05, z = AT.sz + acZ * 1.02 + inZ * .05, tx = AT.h.x + MID81 + .5 - x, tz = AT.h.z + MID81 + .5 + RL82 - z, l = Math.hypot(tx, tz) || 1;
    HELD.on = found || 'hide'; HELD.yaw = Math.atan2(tx, tz); HELD.x = x + tx / l * .47; HELD.z = z + tz / l * .47; HELD.y = AT.y + 1.52; c117Cast('Mira Vale', x, AT.y, z, c117Yaw(tx, tz), 'holdUp16', MUM);
  }
  /* in a scene of its own (055zzzzzzp): what she holds, at this place, turned this way */
  function show(n, x, y, z, yaw) { ST.shown = n; HELD.on = n || false; if (n) { HELD.x = x; HELD.y = y; HELD.z = z; HELD.yaw = yaw; } }
  const LIT = { vp: null, sc: null, lvl: 1, amb: .4, sunF: 0, bl: 0, fogNear: 60, fogFar: 160, fogCol: null }; let due = false;
  function draw() {
    due = false; if (!ST.on || !running || IN.on || bmOn || !hersNow() || !place().ok) return; const dx = P.x - AT.x, dz = P.z - AT.z; if (dx * dx + dz * dz > 81 || Math.abs(P.y - AT.y) > 5) return;
    arrange(HELD.on); c117Put('pegs16', RAIL); if (CAPE) c117Put('capepeg16', CAPE, PEG[ST.other]); due = C.ready;
  }
  try {
    const d0 = scatterDraw82; scatterDraw82 = function () { const r = d0.apply(this, arguments); try { draw(); } catch (x) { err(x, 'draw'); } return r; };
    const c0 = c117Draw; c117Draw = function (L) { const r = c0.apply(this, arguments); if (due) { due = false; try { const F = HU.frame || L || {}, sk = (L && L.sk) || F.sk || skyState(); LIT.vp = mVP; LIT.sc = sk.sc; LIT.lvl = sk.lvl; LIT.amb = (L && L.amb) != null ? L.amb : F.amb != null ? F.amb : .4; LIT.fogNear = (L && L.fogNear) || F.fogNear || 60; LIT.fogFar = (L && L.fogFar) || F.fogFar || 160; LIT.fogCol = (L && L.fogCol) || F.fogCol || sk.hor; ST.drawn = LISUNA_BODY.pegs(LIST, nList, LIT); restoreProgE(); } catch (x) { err(x, 'pegs'); } } return r; };
  } catch (x) { err(x, 'drawhook'); }

  /* ---------- 2b. the cape on her: the islanders' own simulated cloth (032 and CLOTH16, 055zzz7c), hung on the body she really has. It is a man's: it reaches her knees and stands
     off her shoulders. Her outline is measured once, the first time it is put on, from the file her body is drawn from ---------- */
  const COAT = { L: { cape: { kind: 'shag', len: 'knee', c0: [.31, .222, .152], c1: [.38, .275, .19], c2: [.225, .158, .108], c3: [.27, .19, .13], fringe: .15, tatter: .05, open: .74, mend: 1 } }, name: null, kid: false, fem: true, age: 18, key: 'lisuna:father16' };
  /* and the two she may have when his is gone (055zzzzzzr): Oren's own, lighter and mended, and the one she sews: two goats, one dark and one light, cut to her, with small stitches */
  const COATS = [COAT, { ...COAT, L: { cape: { kind: 'shag', len: 'knee', c0: 'furT', c1: 'tan', c2: 'furD', c3: 'furD', fringe: .18, tatter: .05, open: .74, mend: 1 } }, key: 'lisuna:oren16' }, { ...COAT, L: { cape: { kind: 'shag', len: 'thigh', c0: [.205, .15, .108], c1: [.52, .40, .285], c2: [.165, .12, .088], c3: [.44, .335, .235], fringe: .12, tatter: .02, open: .62 } }, key: 'lisuna:new16' }], PEG = [{}, { tint: [1.25, 1.2, 1.12] }, { tint: [.92, .92, .94] }];
  const has = () => !ST.gone || !!ST.other;
  let RAW = null, asked = false; const DONE = new WeakSet();
  function raw() {
    if (asked) return; asked = true; const root = (LISUNA_BODY.root || 'characters/lisuna/');
    Promise.all([fetch(root + 'lead.json').then(r => r.json()), fetch(root + 'lead.bin').then(r => r.arrayBuffer())]).then(([J, bin]) => {
      const [at, len] = J.blocks.skin, n = len / 48 | 0, F = new Float32Array(bin, at, n * 12), U = new Uint8Array(bin, at, n * 48), I = new Uint16Array(bin, J.blocks.skinI[0], J.blocks.skinI[1] / 2), V = new Float32Array(I.length * 16);
      for (let q = 0; q < I.length; q++) { const i = I[q], o = q * 16; let m = 0; for (let j = 1; j < 4; j++) if (U[i * 48 + 24 + j] > U[i * 48 + 24 + m]) m = j; const b = U[i * 48 + 20 + m], O = J.origins[b]; for (let c = 0; c < 3; c++) V[o + c] = F[i * 12 + c] - O[c]; V[o + 9] = b; V[o + 10] = b; }
      RAW = { stride: 16, v: V, n: I.length };
    }).catch(x => { asked = false; err(x, 'outline'); });
  }
  try {
    const look0 = isw117LookOf; isw117LookOf = function (dn, age) {
      if (!dn || dn.castId !== 'orig.lisuna' || !ST.on || !C.st.cape || !(age == null || age >= 18)) return look0.apply(this, arguments);
      if (!RAW) { raw(); return look0.apply(this, arguments); }
      if (!DONE.has(dn)) { DONE.add(dn); try { const D = bodyDims(dn, 18), r = { stride: 16, v: RAW.v, n: RAW.n, D }; isw117Profile(r, dn); if (typeof CLOTH16 !== 'undefined' && CLOTH16.measure) CLOTH16.measure(r, dn); } catch (x) { err(x, 'profile'); } }
      return ISW117.prof.get(Number(dn.uid)) ? COATS[ST.other] || COAT : look0.apply(this, arguments);
    };
  } catch (x) { err(x, 'cape'); }
  /* it is gone when she leaves it over somebody's face (055zzzc, the first strand) */
  function lose() { C.st.cape = 0; if (ST.other) ST.other = 0; else ST.gone = 1; }

  /* ---------- 3. what she may do with her hair ---------- */
  const day = () => { try { return now71() / 24; } catch (_) { return 0; } };
  const HAIR = [[null, 'Loose'], ['tied-back', 'Tied back'], ['wound-knot', 'Wound up'], ['temple-plaits', 'Aulinai’s plaits'], ['two-braids', 'Two braids'], ['slick-braid', 'One braid'], ['pinned-braid', 'Mother’s pin'], ['cropped', 'Cut it off']];
  const loss = story => !!(story && (story.strand || story.lostSomeone16));
  function mayHair(story, withHer) {
    const s = ST.s; if (s.cut) { const d = day() - s.cut; return d < 4 ? [['cropped', 'Cropped']] : d < 12 ? [['close-curls', 'Growing back']] : [['short-curls', 'Growing back']]; }   /* [G] the game's days are long ones */
    return HAIR.filter(([k]) => k === 'two-braids' || k === 'slick-braid' ? s.asha : k === 'pinned-braid' ? s.ralena || withHer : k === 'cropped' ? loss(story) : true);
  }

  /* ---------- 4. changing ---------- */
  /* what she says to her mother about each thing. Only said when Ralena is in the room: by herself she does not explain her clothes to anybody (Jessie, 26 Dec: "the caption should only be what they're saying") */
  const SAY = {
    palm: '“It’s cool to run in. The edges are splitting already.”', hide: '“This one keeps the rain off. For a while.”', old: ['“Aulinai has the other one. We cut them side by side.”', '“She was wearing hers.”'],
    short: '“I can run in this one.”', long: '“It takes a whole day to dry.”', cape: ['“It comes down to my knees.”', ''],
    hair: { '': '“It gets in my eyes when I run.”', 'tied-back': '“The walkers tie theirs like this.”', 'wound-knot': '“Off my neck. For work.”', 'temple-plaits': '“The left one always comes out crooked when I do it.”', 'two-braids': '“Asha showed me.”', 'slick-braid': '“Asha says people stand up straighter.”', 'pinned-braid': '“It’s heavier than it looks.”', cropped: '“Don’t ask me why.”', 'close-curls': '“It’s soft. Feel.”', 'short-curls': '“It’s long enough to pull again.”' } };
  const TOPS = ['palm', 'hide', 'old'], SKIRTS = ['short', 'old'], NAME = { palm: 'The palm leaves', hide: 'The goat hide', old: 'The one like Aulinai’s', short: 'The short one', long: 'The long one' };
  /* her hands go to what she has just put on */
  C117_POSE.dress16 = (A, D, k, t) => {
    C117_POSE.watch(A, D, k, t); const w = Math.min(1, Math.max(0, k % 1)), on = Math.sin(w * Math.PI), sh = on * on * (3 - 2 * on), what = Math.floor(k);   /* 1 top, 2 skirt, 3 hair, 4 cape */
    if (what === 1) { A.la += .95 * sh; A.lf += 1.45 * sh; A.lz -= .30 * sh; A.ra += .80 * sh; A.rf += 1.35 * sh; A.rz += .24 * sh; A.H1[0] -= .34 * sh; }
    else if (what === 2) { A.la += .16 * sh; A.lf += .55 * sh; A.lz += .10 * sh; A.ra += .16 * sh; A.rf += .55 * sh; A.rz -= .10 * sh; A.T1[0] -= .10 * sh; A.H1[0] -= .42 * sh; }
    else if (what === 3) { A.la += 1.9 * sh; A.lf += 1.75 * sh; A.lz += .42 * sh; A.ra += 1.9 * sh; A.rf += 1.75 * sh; A.rz -= .42 * sh; A.H1[0] -= .22 * sh; }
    else if (what === 4) { A.la += 1.15 * sh; A.lf += 1.6 * sh; A.lz -= .12 * sh; A.ra += .5 * sh; A.rf += .9 * sh; A.rz += .10 * sh; A.T1[0] -= .06 * sh; }
  };
  const rustle = what => { try { if (what === 'palm' || what === 'short') { fxN({ f: 3400, f2: 1700, d: .16, v: .05, g: .4, p: .1 }); fxN({ f: 2600, f2: 1200, d: .22, v: .04, g: .4, dl: .17 }); } else { fxN({ f: 900, f2: 330, d: .30, v: .07, g: .5, p: .05 }); fxN({ f: 640, f2: 260, d: .26, v: .05, g: .5, dl: .22 }); } } catch (_) {} };

  /* the whole of it as a scene of hers. ctx, stage, view: from 055zzzc. lesson: Ralena is there and speaks first */
  function play(ctx, stage, view, lesson, done) {
    raw(); HELD.on = false; const { story, island, el } = ctx, s = C.st, p = story.prep16, was = { top: s.top, skirt: s.skirt, cape: s.cape, hair: HAIRSET16.worn() }; place(); ST.s.seen = 1;
    const nav = el('nav'), footer = el('footer'), text = el('p'), by = el('small'), veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:#000;opacity:1;transition:opacity .13s;pointer-events:none;z-index:0'; ctx.veil?.(veil); { const all = el('nav').closest('article') || el('nav').parentNode; all.insertBefore(veil, all.firstChild); }   /* over the whole picture, under the words */
    let t = 0, spin = 0, turn = 0, row = 0, act = 0, actT = 9, dark = 0, first = 0, next = null, stick = 0, side = 0, sure = 0, phase = lesson === true ? 0 : 9, wait = 0, over = false, rows = [];
    const face = Math.atan2(-(AT.sx - AT.x), -(AT.sz - AT.z)) + Math.PI;   /* the way from the wall into the room, as an actor's yaw */
    const inX = -Math.sin(AT.a), inZ = -Math.cos(AT.a), acX = Math.cos(AT.a), acZ = -Math.sin(AT.a), her = { x: AT.sx - inX * .25, z: AT.sz - inZ * .25 }, eye = { x: her.x, y: AT.y + .98, z: her.z };
    const door = { x: AT.h.x + MID81 + .5, z: AT.h.z + MID81 + .5 + RL82 - .35 };
    const hour = p?.tod ?? .1, day16 = hour < .44 || hour > .985 ? 1 : hour > .52 && hour < .94 ? 0 : hour < .6 ? (.52 - hour) / .08 : (hour - .94) / .045;
    if (day16 > .5) for (const q of props) if (q.tid === 'door' && islStructure81(q) === AT.h && q.open105 === false) q.open105 = true;   /* by day the door stands open: it is the only light to dress by */
    const yawIn = c117Yaw(inX, inZ), her2 = { x: her.x + acX * 1.02 + inX * .30, z: her.z + acZ * 1.02 + inZ * .30 };
    stage(h => {
      const a = yawIn + spin, k = act && actT < 1.15 ? act + Math.min(.999, actT / 1.15) : 0;
      c117Cast('Lisuna', her.x, AT.y, her.z, a, k ? 'dress16' : 'watch', { k, ...(h.says ? h.says('Lisuna') : {}) });
      if (lesson && phase < 10) c117Cast('Mira Vale', her2.x, AT.y, her2.z, c117Yaw(her.x - her2.x, her.z - her2.z), 'watch', { k: .4, ...(h.says ? h.says('Ralena') : {}) });
      if (day16 > 0) c117Light(door.x, AT.y + 1.55, door.z, 5.2, [1, .93, .82], .95 * day16, false);   /* day, through the door, from her side */
      if (day16 < 1) c117Light(door.x, AT.y + .55, AT.h.z + MID81 + .5, 4.6, [1, .60, .28], (.95 - .5 * day16) * (.92 + .08 * Math.sin(performance.now() * .011) * Math.sin(performance.now() * .0063)), false);   /* at night, her mother's fire */
      const two = lesson && phase < 9, d = two ? 2.35 : 2.0, s = two ? .30 : .42, l = two ? .40 : .36; h.camera(her.x + inX * d + acX * s, AT.y + (two ? 1.36 : 1.22), her.z + inZ * d + acZ * s, { x: her.x + acX * l, y: AT.y + (two ? 1.12 : .98), z: her.z + acZ * l });   /* she stands a little to one side; the words are on the other */
    }, { tod: p?.tod, grade: 'none', amb: .16 + .22 * day16, sunF: .05, still16: true });
    ctx.scene(lesson ? 'Pegs' : 'My things', lesson ? 'Ralena' : 'Lisuna', '', 'warm', []); { const h = el('h2'); if (h) h.textContent = ''; }
    const say = (who, line, dur = 0) => { t = 0; wait = dur; by.textContent = who; text.textContent = line; island.scene('Pegs', who || 'Lisuna', line ? Math.min(dur || 9, .7 + line.length * .055) : 0, 'warm'); };
    const value = r => r === 0 ? NAME[s.top] : r === 1 ? NAME[s.skirt === 'old' ? 'long' : 'short'] : r === 2 ? (mayHair(story, lesson).find(([k]) => (k || null) === (HAIRSET16.worn() || null)) || [, 'Loose'])[1] : s.cape ? ['Father’s cape', 'Oren’s cape', 'The new cape'][ST.other] : has() ? 'Nothing' : 'Nothing. It’s gone.';
    const LABEL = ['Top', 'Skirt', 'Hair', 'Shoulders'];
    function paint() { footer.textContent = sure ? 'Y · Cut it off with the knife' : '↑ ↓ Choose    ← → Change    Right stick · Turn round'; for (let i = 0; i < 4; i++) { rows[i].textContent = LABEL[i] + ' · ' + value(i); } rows.forEach((b, i) => { if (i === row) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
    function open() {
      phase = 9; nav.replaceChildren(); nav.hidden = false; rows = [0, 1, 2, 3, 4].map(i => { const b = document.createElement('button'); b.onclick = e => { e.stopPropagation(); if (row === i || i === 4) i === 4 ? end() : change(1); else { row = i; change(1); } }; nav.appendChild(b); return b; });
      rows[4].textContent = lesson ? 'I’m ready' : 'Done'; paint(); about();
    }
    let pinned = false;
    function about(r = row) { if (pinned) { pinned = false; return say('Ralena', '“Sit still. This was my mother’s. Watch my hands. I won’t always be here to do it.”', 0); } if (!lesson) return say('', '', 0); const found = story.strand ? 1 : 0; say('Lisuna', r === 0 ? s.top === 'old' ? SAY.old[found] : SAY[s.top] : r === 1 ? s.skirt === 'old' ? SAY.long : SAY.short : r === 2 ? SAY.hair[HAIRSET16.worn() || ''] || '' : r === 3 ? !has() ? '“It’s with Aulinai.”' : !s.cape ? '' : ST.other === 1 ? '“Oren sleeps in the middle of them now.”' : ST.other === 2 ? '“I counted. It’s sixteen stitches.”' : SAY.cape[0] : ''); }
    function change(dir) {
      if (dark || over || phase !== 9 || row > 3) return; let what = '';
      if (row === 0) { const v = TOPS[(TOPS.indexOf(s.top) + dir + 3) % 3]; what = v; next = () => C.wear(v, null); }
      else if (row === 1) { const v = s.skirt === 'short' ? 'old' : 'short'; what = v; next = () => C.wear(null, v); }
      else if (row === 2) { const L = mayHair(story, lesson); if (L.length < 2) return about(); let i = L.findIndex(([k]) => (k || null) === (HAIRSET16.worn() || null)); const v = L[((i < 0 ? 0 : i) + dir + L.length) % L.length][0]; if (v === 'cropped' && !ST.s.cut) { sure = 1; say('', ''); paint(); return; } next = () => { HAIRSET16.wear(v); if (v === 'pinned-braid' && !ST.s.ralena) { ST.s.ralena = 1; pinned = true; } }; }
      else { if (!has()) return about(); what = 'cape'; next = () => { s.cape = s.cape ? 0 : 1; }; }
      sure = 0; dark = .30; act = row + 1; veil.style.opacity = '1'; rustle(what);
    }
    function cut() { sure = 0; next = () => { HAIRSET16.wear('cropped'); ST.s.cut = Math.max(.001, day()); }; dark = .5; act = 3; veil.style.opacity = '1'; try { fxN({ f: 5200, f2: 2600, d: .09, v: .07, g: .3 }); fxN({ f: 4800, f2: 2300, d: .1, v: .07, g: .3, dl: .24 }); } catch (_) {} }
    function end() {
      if (over || dark) return; if (!lesson) return close(); over = true; nav.replaceChildren(); footer.textContent = ''; const L = story.strand ? 1 : 0;
      say('Ralena', s.cape && !was.cape && !ST.other ? '“He pinned it on the left. Like that.”' : s.top === 'old' || s.skirt === 'old' ? L ? '“That one.”' : '“You haven’t had that on since she went.”' : s.top === 'hide' ? '“Good. That one will still be yours next winter.”' : '“Leaves again. Then stay out of the rain.”', 4.6);
    }
    function close() {
      ST.open = null; ctx.direct(null); island.observeScene(null); veil.remove(); footer.textContent = '↑ ↓ Choose    A / Enter Act';
      if (lesson) { ST.s.taught = 1; try { const m = campaignPerson70('Mira Vale'); if (m) remember68(m, 'closet16', s.top === 'old' ? 'She took down the dress she and Aulinai made.' : 'I showed her the pegs. She is old enough to dress for the weather.', 1); } catch (_) {} } done();
    }
    if (lesson === true) say('Ralena', '“You ran through half the island in leaves. Turn round, let me see.”', 4.2); else open();
    const LINES = [['Ralena', '“Leaves when it’s hot. Hide when it isn’t. If it rains, come home.”', 4.6], ['Lisuna', '“And Father’s?”', 3.0], ['Ralena', '“Take it when it’s cold. He wouldn’t have minded.”', 5.2]];
    ctx.direct({ locked: () => true,
      input(b, prev, g) {
        const x = g?.axes[2] || 0, y = g?.axes[1] || 0, lx = g?.axes[0] || 0, yy = Math.abs(y) > .55 ? Math.sign(y) : 0, xx = Math.abs(lx) > .55 ? Math.sign(lx) : 0; turn = Math.abs(x) > .18 ? x : 0;
        if (phase < 9) { if (b[0] && !prev[0] && t > .5) wait = 0; stick = yy; side = xx; return; } if (over) { if (b[0] && !prev[0] && t > .5) wait = 0; return; }
        if (sure && b[3] && !prev[3]) return cut();
        const m = (b[13] && !prev[13] ? 1 : 0) - (b[12] && !prev[12] ? 1 : 0) + (yy && yy !== stick ? yy : 0), c = (b[15] && !prev[15] ? 1 : 0) - (b[14] && !prev[14] ? 1 : 0) + (xx && xx !== side ? xx : 0); stick = yy; side = xx;
        if (m) { sure = 0; row = (row + Math.sign(m) + 5) % 5; paint(); about(); } else if (c) change(Math.sign(c)); else if (b[0] && !prev[0]) row === 4 ? end() : change(1); else if (b[1] && !prev[1]) { row = 4; paint(); end(); }
      },
      key(e) {
        const k = e.code; if (phase < 9 || over) { if (k === 'Enter' || k === 'Space') wait = 0; return true; } if (sure && k === 'KeyY') { cut(); return true; }
        if (k === 'ArrowUp' || k === 'ArrowDown') { sure = 0; row = (row + (k === 'ArrowDown' ? 1 : 4)) % 5; paint(); about(); } else if (k === 'ArrowLeft') change(-1); else if (k === 'ArrowRight') change(1); else if (k === 'Enter' || k === 'KeyE') row === 4 ? end() : change(1); else if (k === 'KeyQ') turn = -1; else if (k === 'KeyR') turn = 1; return true;
      },
      tick(dt) {
        if (document.hidden) return;
        /* the room as it is lived in: the picture opens when the walls behind the plaster are gone (they are built a moment after she comes in) */
        if (first >= 0) { first += dt; if (first < .25 || (first < 4 && !bare())) return; first = -1; veil.style.opacity = '0'; t = 0; }
        t += dt; actT += dt; spin += turn * dt * 2.4; if (!turn) spin *= Math.exp(-dt * .5);
        if (dark > 0 && (dark -= dt) <= 0) { dark = 0; if (next) { try { next(); } catch (x) { err(x, 'change'); } next = null; } actT = 0; veil.style.opacity = '0'; paint(); about(); }
        if (phase < 9 && t >= wait) { if (phase < LINES.length) say(...LINES[phase++]); else open(); } else if (over && t >= wait) { over = false; close(); }
      } });
    ST.open = { get row() { return row; }, get busy() { return dark > 0; }, get phase() { return phase; }, close, change, rows: () => rows.map(b => b.textContent) };
  }

  /* ---------- 4b. Asha, at her door: the two braids ---------- */
  C117_POSE.braid16 = (A, D, k, t) => { C117_POSE.watch(A, D, k, t); const a = Math.sin(t * 2.3), b = Math.sin(t * 2.3 + Math.PI * .9); A.la = 1.02 + a * .10; A.ra = 1.02 + b * .10; A.lf = 1.30 + b * .14; A.rf = 1.30 + a * .14; A.lz = -.24 - a * .07; A.rz = .24 + b * .07; A.T1[0] = -.14; A.H1[0] = -.40; };
  const ASHA = [['Asha', '“Sit. And don’t talk. You move your head when you talk.”', 4.4], ['Lisuna', '“Ow.”', 2.6], ['Asha', '“Over, under, over. Feel it? The rest is the same all the way down.”', 4.8], ['Asha', '“There. Now you can do it yourself.”', 4.6]];
  const asha = () => { try { const e = campaignPerson70('Asha Wren'); return e && !e.dead && !e.hidden ? e : null; } catch (_) { return null; } };
  function braids(ctx, stage, view, done) {
    const { island, el } = ctx, e = asha(); if (!e) return done(); const dx = P.x - e.x, dz = P.z - e.z, l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l, her = { x: e.x + fx * .62, z: e.z + fz * .62 }, y = P.y, a = c117Yaw(fx, fz); let t = 0, i = -1, wait = 0, done1 = false;
    HAIRSET16.wear(null);
    stage(h => { c117Cast('Asha Wren', e.x, y, e.z, a, 'braid16', { ...(h.says ? h.says('Asha') : {}) }); c117Cast('Lisuna', her.x, y, her.z, a, 'kneel', { ...(h.says ? h.says('Lisuna') : {}), look: .05 }); const s = 1.15 + i * .06; h.camera(her.x + fx * 1.75 + fz * s, y + 1.12, her.z + fz * 1.75 - fx * s, { x: her.x - fx * .2, y: y + .98, z: her.z - fz * .2 }); }, { tod: ctx.story.prep16?.tod, grade: 'none' });
    ctx.scene('Two braids', 'Asha', '', 'warm', []); el('nav').replaceChildren(); el('footer').textContent = '';
    const page = () => { i++; if (i === 3) { ST.s.asha = 1; HAIRSET16.wear('two-braids'); } if (i >= ASHA.length) return end(); const [who, line, d] = ASHA[i]; t = 0; wait = d; el('small').textContent = who; el('p').textContent = line; island.scene('Two braids', who, who === 'Asha' ? d : 0, 'warm'); };
    const end = () => { if (done1) return; done1 = true; ST.open = null; ctx.direct(null); el('footer').textContent = '↑ ↓ Choose    A / Enter Act'; try { remember68(e, 'braid16', 'I braided Lisuna’s hair at my door. She did not say much. I did not make her.', 1); } catch (_) {} done(); };
    ctx.direct({ locked: () => true, input(b, prev) { if (b[0] && !prev[0] && t > .6) page(); }, key(ev) { if ((ev.code === 'Enter' || ev.code === 'Space') && t > .6) page(); return true; }, tick(dt) { if (document.hidden) return; t += dt; if (t >= wait) page(); } });
    ST.open = { phase: 'asha', get page() { return i; } }; page();
  }

  /* ---------- 5. in her free hours (055zzzp) ---------- */
  function start(ctx, p, L, id) {
    const kinds = id === 'spring' || id === 'dusk', lead = () => kinds && !ST.s.taught && !p.flags.pegsLater; let far = 0;
    ST.leading = () => ST.on && C.ready && !C.err && lead() && p.tod < .6;   /* the village (055zzzzp) leaves her quern empty meanwhile */
    return {
      draw: mother, stop() { ST.leading = null; HELD.on = false; },
      /* the lesson leads her in, softly: a goal and a marker until she goes in or walks off */
      tick(dt, leg, use) {
        if (!ST.on || !C.ready || !place().ok) return; const n = near();
        /* only the day's own idle line gives way: a drink at the spring, a root, a date palm speak first */ const idle = !leg.hint || leg.hint.endsWith('Plans') && !/Wait here|· Begin/.test(leg.hint);   /* 29 Dec: at the spring, where she waits for Asha, this covered the way to wait, and nobody could tell how to go on */
        if (idle && !ST.s.asha && !ST.s.cut && kinds && p.tod < .6 && !ctx.story.asha) { const e = asha(); if (e && Math.abs(e.y - P.y) < 1.6 && Math.hypot(e.x - P.x, e.z - P.z) < 2.1) { leg.hint = 'Y / E · Ask Asha to braid my hair'; if (use) return 'closet:asha'; } }
        if (lead()) { leg.noPin = false; leg.target = leg.target || MARK; MARK.x = AT.sx; MARK.y = AT.y; MARK.z = AT.sz; leg.goal = 'See what Mother wants'; if (idle) leg.hint = 'She is in the house, holding something up to the light'; if (Math.hypot(P.x - AT.sx, P.z - AT.sz) > 40 && (far += dt) > 4) p.flags.pegsLater = true; }
        /* somebody who already knows how needs no showing (Jessie: "the option will be there before"): Y a step short of the pegs. Walking right up to the pegs is what starts the showing */
        const show = kinds && !ST.s.taught && p.tod < .6; if (show && near(lead() ? 3.1 : 1.75)) { leg.hint = 'Y / E · Change my clothes'; if (use) return 'closet:knows'; if (n && lead()) return 'closet:lesson'; return; }
        if (!n) return; leg.hint = 'Y / E · Change my clothes'; if (use) return 'closet';
      }
    };
  }
  const MARK = { x: 0, y: 0, z: 0 };

  try {
    HH.on('extSave:filter', d => { try { const s = ST.s; if (d && (s.taught || s.asha || s.ralena || s.cut || s.seen || ST.gone || ST.other)) d.closet16 = { taught: s.taught | 0, asha: s.asha | 0, ralena: s.ralena | 0, cut: s.cut || 0, seen: s.seen | 0, gone: ST.gone | 0, other: ST.other | 0 }; else if (d) delete d.closet16; } catch (_) {} return d; }, { id: 'extSave@closet16', owner: 'claudeA', order: 99565 });
    HH.on('extLoad:after', d => { try { const c = d && d.closet16; ST.s = fresh(); ST.gone = ST.other = 0; AT.ok = false; if (c && typeof c === 'object') { for (const k in ST.s) if (Number.isFinite(c[k])) ST.s[k] = c[k]; ST.gone = c.gone ? 1 : 0; ST.other = c.other === 1 || c.other === 2 ? c.other : 0; } } catch (x) { err(x, 'load'); } }, { id: 'extLoad@closet16', owner: 'claudeA', order: 99566 });
    HH.on('startGame:before', () => { ST.s = fresh(); ST.gone = ST.other = 0; AT.ok = false; }, { id: 'startGame@closet16', owner: 'claudeA', order: 99567 });
  } catch (x) { err(x, 'hooks'); }
  ST.gone = ST.other = 0; return Object.assign(ST, { mother16: null, shown: null, show, waiting: () => !!(ST.mother16 || ST.leading && ST.leading()), lose, braids, place, near, felt, play, start, mayHair, spot: AT, C });
})();
if (typeof window !== 'undefined') window.CLOSET16 = CLOSET16;
HH.closet16 = CLOSET16;
