/* ===================== [MODERN WEAR v1.12] =====================
   Clothes and cars of 2026, for the time caves' city. Modelled from the reference sheets (tourist outfits and the cars
   seen in tourist areas), as geometry on the game's own MakeHuman bodies, not as pictures pasted on:
   - cloth is a shell lifted off the body like the game's own garments, cut with clean hems: shorts that stop above the
     knee (khaki, olive, cargo, faded denim with a pale frayed hem), tank tops cut at the shoulder with a scoop neck,
     short-sleeved shirts and tees, long linen shirts with the sleeves rolled to the elbow, an open overshirt hanging over a
     tank (no buttons done up), and printed shirts whose leaf and flower print is worked into the cloth's own colours;
   - sandals are straps over bare feet, trainers and walking shoes are shoes with their soles;
   - a peaked cap, the wide straw sun hat, sunglasses, a daypack with straps over the shoulders, a crossbody bag, a woven
     tote, a camera on a neck strap; what hangs (bags, camera, tote) sways with the walk, on the game's own sway weights;
   - colours are taken from the sheets' swatch strips (sun-faded naturals: linen, sand, olive, brown, rust, off-white,
     denim, ink; and each look's own strip).
   An outfit carries these as out.mod; anything without it is untouched. Saves never hold these people. */
const MW_PAL112 = {
  linen: [.89, .82, .73], sand: [.76, .66, .54], olive: [.42, .37, .25], brown: [.43, .31, .19], rust: [.57, .33, .22], offwhite: [.89, .84, .78], denim: [.36, .41, .48], ink: [.11, .13, .16],
  cream: [.84, .78, .71], oat: [.76, .69, .61], rose: [.55, .4, .37], navy: [.13, .14, .19], khaki: [.63, .53, .42], stone: [.54, .52, .49], tan: [.72, .61, .47],
  oliveBrown: [.38, .31, .23], leather: [.45, .34, .25], charcoal: [.23, .26, .27], fadedBlue: [.59, .62, .64], slate: [.38, .42, .43], beige: [.73, .64, .54],
  graphite: [.39, .4, .39], peach: [.79, .66, .54], khakiL: [.7, .64, .55], white: [.83, .76, .69], black: [.25, .26, .26], terracotta: [.74, .46, .29],
  plum: [.37, .27, .33], blue: [.48, .55, .6], sage: [.64, .6, .52], rust2: [.62, .36, .25], teal: [.12, .3, .34], linenBlue: [.55, .64, .74], brick: [.62, .27, .2], straw: [.86, .74, .42]
};
/* the looks on the sheets; each gives the garments and what is carried */
const MW_LOOKS112 = [
  { n: 'beach', fem: 1, top: 'dress', tank: 1, topRGB: 'cream', shoe: 'sandal', shoeRGB: 'tan', hat: 'straw', shades: 1, tote: 1 },
  { n: 'resort', top: 'shirt', print: 'flower', topRGB: 'navy', printRGB: 'cream', leafRGB: 'tan', bot: 'shorts', len: .62, botRGB: 'khaki', shoe: 'trainer', shoeRGB: 'offwhite', shades: 1 },
  { n: 'hiking', fem: 1, top: 'shirt', tank: 1, topRGB: 'oat', bot: 'shorts', len: .5, botRGB: 'olive', shoe: 'walk', shoeRGB: 'leather', hat: 'cap', hatC: 13, pack: 'olive', shades: 1 },
  { n: 'sightseeing', top: 'shirt', topRGB: 'offwhite', bot: 'shorts', len: .78, cargo: 1, botRGB: 'charcoal', shoe: 'trainer', shoeRGB: 'stone', pack: 'oliveBrown', camera: 1, shades: 1 },
  { n: 'young', fem: 1, top: 'shirt', graphic: 1, topRGB: 'graphite', bot: 'shorts', len: .4, denim: 1, botRGB: 'fadedBlue', shoe: 'trainer', shoeRGB: 'offwhite', pack: 'olive' },
  { n: 'older', top: 'shirt', check: 1, topRGB: 'khakiL', checkRGB: 'brick', bot: 'trousers', botRGB: 'khaki', shoe: 'walk', shoeRGB: 'brown', hat: 'straw', shades: 1, older: 1 },
  { n: 'casual', fem: 1, top: 'shirt', tank: 1, topRGB: 'ink', over: 'white', bot: 'shorts', len: .38, denim: 1, botRGB: 'blue', shoe: 'sandal', shoeRGB: 'brown', shades: 1, tote: 1 },
  { n: 'festival', top: 'shirt', print: 'flower', topRGB: 'rust2', printRGB: 'plum', leafRGB: 'sage', bot: 'shorts', len: .72, cargo: 1, botRGB: 'ink', shoe: 'trainer', shoeRGB: 'ink', bag: 1, shades: 1 },
  { n: 'backpacker', top: 'shirt', topRGB: 'rust', bot: 'shorts', len: .66, cargo: 1, botRGB: 'olive', shoe: 'walk', shoeRGB: 'stone', hat: 'cap', hatC: 0, pack: 'ink' },
  { n: 'linen', top: 'shirt', long: 1, rolled: 1, topRGB: 'linen', bot: 'trousers', botRGB: 'navy', shoe: 'loafer', shoeRGB: 'leather', shades: 1, older: 1 },
  { n: 'linenBlue', fem: 1, top: 'shirt', tank: 1, topRGB: 'cream', over: 'linenBlue', bot: 'shorts', len: .45, botRGB: 'linen', shoe: 'sandal', shoeRGB: 'tan', hat: 'straw' },
  { n: 'leafPrint', top: 'shirt', print: 'leaf', topRGB: 'teal', printRGB: 'sage', leafRGB: 'cream', bot: 'shorts', len: .66, botRGB: 'khaki', shoe: 'trainer', shoeRGB: 'offwhite', bag: 1 },
  { n: 'tee', top: 'shirt', topRGB: 'sand', bot: 'trousers', denim: 1, botRGB: 'denim', shoe: 'trainer', shoeRGB: 'offwhite' },
  { n: 'sundress', fem: 1, top: 'dress', tank: 1, topRGB: 'terracotta', shoe: 'sandal', shoeRGB: 'brown', shades: 1, bag: 1 }
];
const MW_RGB112 = c => typeof c === 'string' ? (MW_PAL112[c] || [.5, .5, .5]) : c;
/* a person in one of the looks: fem 1 means the look is worn by women, otherwise by either */
function mwOutfit112(fem, R) { R = R || Math.random; const L = MW_LOOKS112.filter(l => fem ? true : !l.fem), l = L[Math.floor(R() * L.length)];
  const out = { top: l.top, topC: 0, sleeves: l.long ? 'long' : 'short', bottom: l.bot === 'trousers' ? 'trousers' : l.top === 'dress' ? 'none' : 'shorts', botC: 1, shoes: 'shoes', shoeC: 2, head: l.hat || 'none', headC: l.hatC ?? 14, belt: !!(l.bot && !fem && R() < .5), apron: false, cloak: false, accC: 10, mod: Object.assign({}, l) };
  return out; }
/* small value noise in three dimensions, for prints, fraying and woven straw */
const mwH112 = (x, y, z) => { let h = Math.imul((x | 0) ^ 0x9e37, 374761393) ^ Math.imul((y | 0) ^ 0x85eb, 668265263) ^ Math.imul((z | 0) ^ 0xc2b2, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function mwPrint112(m, base, i) { const x = MB.pos[i * 3], y = MB.pos[i * 3 + 1], z = MB.pos[i * 3 + 2], s = m.print === 'leaf' ? 2.4 : 3.2;
  /* flowers on a grid jittered per cell: a round bloom with a darker heart; leaves as long slanted blades between them */
  const cx = Math.floor(x * s), cy = Math.floor(y * s), cz = Math.floor(z * s); let best = 9, leaf = 9;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const X = cx + a, Y = cy + b, Z = cz + c, px = (X + mwH112(X, Y, Z)) / s, py = (Y + mwH112(Y, Z, X)) / s, pz = (Z + mwH112(Z, X, Y)) / s;
    const d = Math.hypot(x - px, y - py, z - pz) * s; if (mwH112(X, Y, Z + 7) < .55) best = Math.min(best, d); else { const ang = mwH112(X + 3, Y, Z) * 3.14, u = (x - px) * Math.cos(ang) + (y - py) * Math.sin(ang), v = -(x - px) * Math.sin(ang) + (y - py) * Math.cos(ang); leaf = Math.min(leaf, Math.hypot(u * s * .45, v * s * 1.9)); } }
  const P = MW_RGB112(m.printRGB), Lf = MW_RGB112(m.leafRGB);
  if (best < .3) return best < .1 ? mix3(P, [.1, .08, .06], .45) : P;
  if (leaf < .42) return mix3(Lf, base, leaf / .42 * .5);
  return base; }
function mwColTop112(m, q) { const base = MW_RGB112(m.topRGB);
  if (m.print) return i => mwPrint112(m, base, i);
  if (m.check) { const C = MW_RGB112(m.checkRGB); return i => { const x = MB.pos[i * 3], y = MB.pos[i * 3 + 1], u = Math.abs(((x * 3.2) % 1 + 1) % 1 - .5) < .08, v = Math.abs(((y * 3.2) % 1 + 1) % 1 - .5) < .08; return u && v ? sc3(C, .8) : u || v ? mix3(base, C, .55) : base; }; }
  if (m.graphic) { const G = [.75, .74, .7]; return i => { const x = MB.pos[i * 3], y = MB.pos[i * 3 + 1], z = MB.pos[i * 3 + 2], g = MB.gc[i]; if (g !== 0 || z < .4 || Math.abs(x) > .75) return base;
      const yy = y - (q.chestY || 0); return mwH112(Math.floor(x * 9), Math.floor(y * 9), 3) < .45 && Math.abs(x) < .7 ? G : base; }; }
  return null; }
/* garments: the game's own (mbGarments) are kept and adjusted; shorts, straps and the overshirt are added */
{ const old = mbGarments; mbGarments = function (dn, out, kid) { const G = old.apply(this, arguments); const m = out && out.mod; if (!m) return G;
    try { const IN = 1, OUT = -1, top = G.find(q => q.k === 'top');
      if (top) { top.col = MW_RGB112(m.topRGB); const ca = mwColTop112(m, top); if (ca) top.colorAt = ca; const f0 = top.f;
        if (m.tank) top.f = (g, lt, y, J, i) => g === 4 ? (.03 - lt) : g === 5 ? OUT : (g === 0 || g === 2) ? Math.min(.2, (J.neck[1] - .55 - y) * .1) : f0(g, lt, y, J, i);
        else if (m.rolled) top.f = (g, lt, y, J, i) => g === 5 ? (.32 - lt) : f0(g, lt, y, J, i); }
      if (m.over) { const oc = MW_RGB112(m.over);
        /* the open overshirt: the shirt's own cut, a little looser, the front left open in a band down the middle, sleeves rolled */
        G.push({ k: 'over', off: .0105, col: oc, hem: .02, colorAt: i => { const x = MB.pos[i * 3], z = MB.pos[i * 3 + 2]; return MB.gc[i] === 0 && z > 0 && Math.abs(Math.abs(x) - .52) < .05 ? sc3(oc, .86) : oc; },
          f: (g, lt, y, J, i) => { if (g === 0 || g === 1) { const x = MB.pos[i * 3], z = MB.pos[i * 3 + 2]; if (z > .2 && Math.abs(x) < .46) return OUT; return g === 1 ? (y - (J.hpL[1] - .9)) * .1 : Math.min(.2, (J.neck[1] - .12 - y) * .1); }
            if (g === 2) return OUT; if (g === 4) return IN; if (g === 5) return .3 - lt; return OUT; } }); }
      const bi = G.findIndex(q => q.k === 'bot' || q.k === 'under');
      if (m.bot === 'shorts') { if (bi >= 0) G.splice(bi, 1); const bc = MW_RGB112(m.botRGB), len = m.len || .6, yw = J => J.hpL[1] + .95;
        /* shorts: the waistband, a hem that ends partway down the thigh; denim frays pale at the hem, cargo shorts carry a side pocket */
        G.push({ k: 'bot', off: .0045, col: bc, hem: .025, colorAt: i => { const g = MB.gc[i], t = MB.lt[i] / 1e4, x = MB.pos[i * 3], y = MB.pos[i * 3 + 1], z = MB.pos[i * 3 + 2];
            if (g === 7 && t > len - .05) return m.denim ? mix3(bc, [.9, .9, .88], .55 * mwH112(x * 60, y * 60, z * 60) + .2) : sc3(bc, .86);
            if (m.cargo && g === 7 && t > len * .35 && t < len * .75 && Math.abs(x) > .85) return sc3(bc, .82);
            return m.denim ? sc3(bc, .96 + .08 * mwH112(x * 40, y * 40, z * 40)) : bc; },
          f: (g, lt, y, J) => g === 0 || g === 1 ? (yw(J) - y) * .1 : g === 7 ? (len - lt) : OUT }); }
      else if (m.bot === 'trousers' && bi >= 0) { const q = G[bi]; q.col = MW_RGB112(m.botRGB); if (m.denim) { const bc = q.col; q.colorAt = i => sc3(bc, .95 + .1 * mwH112(MB.pos[i * 3] * 40, MB.pos[i * 3 + 1] * 40, MB.pos[i * 3 + 2] * 40)); } }
      else if (m.top === 'dress' && bi >= 0 && G[bi].k !== 'bot') { /* under a dress: nothing to see */ }
      const si = G.findIndex(q => q.k === 'shoe'), sc = MW_RGB112(m.shoeRGB);
      if (m.shoe === 'sandal') { if (si >= 0) G.splice(si, 1);
        /* sandals: a strap over the toes, one across the instep, one round the ankle */
        G.push({ k: 'strap', off: .0032, col: sc, hem: .006, f: (g, lt) => g === 9 ? Math.max(.045 - Math.abs(lt - .7), .04 - Math.abs(lt - .38), .03 - Math.abs(lt - .08)) : OUT }); }
      else if (si >= 0) { const q = G[si]; q.col = sc; if (m.shoe === 'trainer') q.colorAt = i => { const t = MB.lt[i] / 1e4; return MB.gc[i] === 9 && t > .55 && t < .62 ? sc3(sc, .82) : sc; }; }
    } catch (e) { try { logErr(e && e.message, 'modernwear112'); } catch (_) {} }
    return G; }; }
MB_DROP.shorts = .1;
/* what is carried and worn on the head, modelled on the body's bones; 'cloak' sway lets hanging things swing with the walk */
{ const old = dressDetails83; dressDetails83 = function (M, D, dn, age) { const r = old.apply(this, arguments); try { mwKit112(M, D, dn); } catch (e) { try { logErr(e && e.message, 'modernkit112'); } catch (_) {} } return r; }; }
function mwKit112(M, D, dn) { const out = dn && dn.out && dn.out.everyday, m = out && out.mod; if (!m) return;
  const T = D.torso, K = D.H / 1.75, front = -(D.chD + Math.max(0, D.bust) * .8 + D.pec * .7), hs = D.headH / .235;
  if (m.shades) { /* sunglasses: two dark lenses with a sheen, a bridge, arms back to the ears */
    const ex = .3 + dn.eyeGap * .14, ey = .05 + (dn.eyeY - .5) * .16;
    for (const sd of [-1, 1]) { const p = headPoint(D, dn, ex * sd, ey, -.014); hEll(M, 2, p, [.027 * hs, .02 * hs, .005], d => d[1] > .4 ? [.22, .24, .28] : [.04, .045, .055], { seg: 10, ring: 4 });
      hEll(M, 2, [p[0] + sd * .028 * hs, p[1] + .006, p[2] + .045 * hs], [.0028, .0032, .048 * hs], [.06, .06, .07], { seg: 5, ring: 3 }); }
    const b = headPoint(D, dn, 0, ey + .03, -.016); hEll(M, 2, b, [.012 * hs, .0028, .003], [.06, .06, .07], { seg: 5, ring: 3 }); }
  if (out.head === 'cap') { /* the cap's peak */ const p = headPoint(D, dn, 0, .52, 0); hEll(M, 2, [p[0], p[1] - .004, p[2] - .045 * hs], [.082 * hs, .007, .06 * hs], sc3(DYES[out.headC] || DYES[14], .92), { seg: 12, ring: 3, mask: d => d[2] < .2 }); }
  if (m.pack) { const pc = MW_RGB112(m.pack), z0 = D.chD * .9;
    /* a daypack: body, a front pocket, the lid, straps over the shoulders and down the chest */
    HFX = { D, k: 'cloak' }; hEll(M, 1, [0, T * .56, z0 + .085 * K], [D.shH * .7, T * .3, .075 * K], pc, { seg: 12, ring: 6 });
    hEll(M, 1, [0, T * .42, z0 + .15 * K], [D.shH * .48, T * .13, .03 * K], sc3(pc, .88), { seg: 10, ring: 4 }); hEll(M, 1, [0, T * .84, z0 + .07 * K], [D.shH * .62, T * .06, .06 * K], sc3(pc, .92), { seg: 10, ring: 4 }); HFX = null;
    for (const sd of [-1, 1]) { const x = sd * D.shH * .44; hEll(M, 1, [x, T * .98, 0], [.022 * K, .016 * K, D.chD * 1.02], sc3(pc, .7), { seg: 8, ring: 4 });
      hEll(M, 1, [x, T * .74, front - .006], [.02 * K, T * .2, .008], sc3(pc, .7), { seg: 8, ring: 4 }); } }
  if (m.camera) { /* a camera on a neck strap, resting on the chest: body, lens barrel, strap */
    HFX = { D, k: 'cloak' }; const cy = T * .5, cz = front - .045 * K; hEll(M, 1, [0, cy, cz], [.06 * K, .038 * K, .03 * K], [.08, .08, .09], { seg: 10, ring: 5 });
    hEll(M, 1, [.012 * K, cy - .002, cz - .045 * K], [.026 * K, .026 * K, .03 * K], [.05, .05, .06], { seg: 10, ring: 5 }); hEll(M, 1, [.012 * K, cy - .002, cz - .074 * K], [.019 * K, .019 * K, .004], [.25, .3, .38], { seg: 10, ring: 3 }); HFX = null;
    for (const sd of [-1, 1]) hEll(M, 1, [sd * .055 * K, (cy + T) / 2 + .02, front * .6 - .02], [.006 * K, (T - cy) / 2, .006 * K], [.1, .1, .1], { seg: 6, ring: 4, rot: sd * .25 }); }
  if (m.bag) { /* a crossbody bag at the hip, its strap across the chest from the opposite shoulder */
    const bc = [.07, .07, .08]; HFX = { D, k: 'cloak' }; hEll(M, 1, [D.waH * 1.02, T * .05, front * .55], [.035 * K, .06 * K, .095 * K], bc, { seg: 10, ring: 5 }); HFX = null;
    for (let k = 0; k <= 10; k++) { const t = k / 10, x = -D.shH * .55 + (D.waH * 1.02 + D.shH * .55) * t, y = T * .97 + (T * .05 - T * .97) * t, z = (front - .004) * Math.sin(Math.min(1, t * 1.6 + .1) * Math.PI * .5); hEll(M, 1, [x, y, z], [.022 * K, .014 * K, .006], bc, { seg: 6, ring: 3, rot: .85 }); } }
  if (m.tote) { /* a woven straw tote on the shoulder, hanging at the side */
    HFX = { D, k: 'cloak' }; const x = D.shH * 1.12, st = MW_PAL112.straw; hEll(M, 1, [x, T * .12, .02], [.04 * K, .14 * K, .13 * K], d => sc3(st, .86 + .14 * ((Math.floor(d[1] * 9) + Math.floor(Math.atan2(d[2], d[0]) * 5)) & 1)), { seg: 12, ring: 8 }); HFX = null;
    hEll(M, 1, [x - .01, T * .62, .02], [.008, T * .42, .008], sc3(st, .7), { seg: 5, ring: 4 }); }
}
/* ---------- the cars: body styles from the sheets (hatchbacks, a compact SUV, a square 4x4, a small round city car, a
   people-carrier van, a pickup). Lofted from side profiles so the roofline, bonnet and tail read; wheels sit in arches;
   glass all round with the pillars; lights, mirrors, a number plate. No makes, no badges. */
const MW_CARS112 = {
  /* [length, width, profile: [x along the car 0 nose .. 1 tail, sill height, roof/beltline height] pairs], wheel radius, glass from, to */
  hatch: { L: 4.2, W: 1.79, H: 1.47, wr: .32, prof: [[0, .62], [.06, .78], [.27, .92], [.42, 1.42], [.8, 1.47], [.95, 1.3], [1, .98]], g0: .3, g1: .95, belt: .97 },
  city: { L: 3.6, W: 1.68, H: 1.5, wr: .3, prof: [[0, .62], [.08, .82], [.22, .95], [.36, 1.46], [.78, 1.5], [.94, 1.32], [1, .96]], g0: .26, g1: .95, belt: .98, round: 1 },
  suv: { L: 4.6, W: 1.86, H: 1.68, wr: .37, prof: [[0, .78], [.06, .95], [.25, 1.08], [.38, 1.62], [.85, 1.68], [.97, 1.5], [1, 1.12]], g0: .34, g1: .97, belt: 1.12 },
  jeep: { L: 4.3, W: 1.88, H: 1.85, wr: .42, prof: [[0, .82], [.02, 1.15], [.3, 1.2], [.36, 1.82], [.96, 1.85], [1, 1.82]], g0: .35, g1: .99, belt: 1.22, square: 1 },
  van: { L: 5.1, W: 1.93, H: 1.9, wr: .34, prof: [[0, .7], [.05, .98], [.16, 1.15], [.26, 1.86], [.98, 1.9], [1, 1.85]], g0: .24, g1: .99, belt: 1.15 },
  pickup: { L: 5.4, W: 1.98, H: 1.9, wr: .42, prof: [[0, .95], [.03, 1.2], [.28, 1.3], [.36, 1.88], [.6, 1.9], [.64, 1.3], [1, 1.25]], g0: .36, g1: .62, belt: 1.32, bed: 1 }
};
/* no black: in 2026 a black car means the men from the SUV (54m), and nothing else may look like it */
const MW_CARCOL112 = [[.92, .93, .92], [.92, .93, .92], [.74, .76, .79], [.74, .76, .79], [.2, .32, .55], [.3, .33, .37], [.55, .12, .1], [.4, .44, .3], [.5, .52, .55], [.96, .96, .95]];
/* one car into a time-cave mesh builder M (tcMB112): at x,z on the ground g, heading along +x (ax=1) or +z, its colour */
function mwCar112(M, x, z, g, alongX, sgn, kind, col) { const C = MW_CARS112[kind] || MW_CARS112.hatch, L = C.L, W = C.W, hw = W / 2;
  const P = (u, h, s) => { const a = (u - .5) * L * sgn; return alongX ? [x + a, g + h, z + s] : [x + s, g + h, z + a]; };   /* u 0 nose .. 1 tail, s across */
  const prof = C.prof, topAt = u => { for (let i = 0; i < prof.length - 1; i++) if (u <= prof[i + 1][0]) { const t = (u - prof[i][0]) / (prof[i + 1][0] - prof[i][0]); return prof[i][1] + (prof[i + 1][1] - prof[i][1]) * t; } return prof[prof.length - 1][1]; };
  const N = 18, sill = C.wr * .9, glass = [.12, .15, .19], gl2 = [.3, .36, .44], dark = [.06, .06, .07], tuck = C.round ? .14 : C.square ? .03 : .08;
  const nrm = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l]; };
  const Q = (a, b, c, d, cl) => M.quad(a, b, c, d, cl, 0, nrm(a, b, c));
  for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, t0 = topAt(u0), t1 = topAt(u1), bl = C.belt;
    const inG = (u0 + u1) / 2 > C.g0 && (u0 + u1) / 2 < C.g1 && Math.min(t0, t1) > bl + .15;
    /* the roof narrows over the glasshouse (tumblehome); the body below the beltline is full width */
    const rw0 = t0 > bl + .15 ? hw - tuck - .12 : hw, rw1 = t1 > bl + .15 ? hw - tuck - .12 : hw, b0 = Math.min(t0, bl), b1 = Math.min(t1, bl);
    for (const s of [-1, 1]) { /* sides: lower body, then glass or body up to the roof */
      Q(P(u0, sill, s * hw), P(u1, sill, s * hw), P(u1, b1, s * hw), P(u0, b0, s * hw), col);
      if (t0 > bl || t1 > bl) Q(P(u0, b0, s * hw), P(u1, b1, s * hw), P(u1, Math.max(b1, t1), s * rw1), P(u0, Math.max(b0, t0), s * rw0), inG ? [glass, glass, gl2, gl2] : col); }
    /* roof or bonnet/boot top */
    Q(P(u0, t0, -rw0), P(u0, t0, rw0), P(u1, t1, rw1), P(u1, t1, -rw1), t0 > bl + .15 && t1 > bl + .15 ? (C.bed && u0 > .62 ? dark : col) : (Math.abs(t1 - t0) > .25 ? [glass, glass, gl2, gl2] : col));
    /* the underside and sills, dark */
    Q(P(u0, sill, hw), P(u1, sill, hw), P(u1, sill, -hw), P(u0, sill, -hw), dark); }
  /* nose and tail faces, with lamps and a plate */
  for (const [u, s] of [[0, 1], [1, -1]]) { const t = topAt(u); Q(P(u, sill, -hw), P(u, sill, hw), P(u, t, hw), P(u, t, -hw), col);
    const off = (u ? 1 : -1) * .012, lamp = u ? [.75, .08, .06] : [.95, .93, .85], ly = Math.min(t - .08, C.belt - .06);
    for (const sd of [-1, 1]) Q(P(u + off / L * sgn, ly - .16, sd * (hw - .1)), P(u + off / L * sgn, ly - .16, sd * (hw - .42)), P(u + off / L * sgn, ly, sd * (hw - .42)), P(u + off / L * sgn, ly, sd * (hw - .1)), lamp);
    Q(P(u + off / L * sgn, sill + .12, -.26), P(u + off / L * sgn, sill + .12, .26), P(u + off / L * sgn, sill + .24, .26), P(u + off / L * sgn, sill + .24, -.26), [.92, .92, .88]);
    if (!u) Q(P(off / L * sgn, sill + .02, -hw + .15), P(off / L * sgn, sill + .02, hw - .15), P(off / L * sgn, sill + .13, hw - .15), P(off / L * sgn, sill + .13, -hw + .15), dark); }
  /* wheels in their arches: a dark tyre disc each side with a silver hub */
  for (const u of [.17, .8]) for (const s of [-1, 1]) { const c = P(u, C.wr, s * (hw + .005)); const R = C.wr, n = 10;
    for (let k = 0; k < n; k++) { const a0 = k / n * 6.2832, a1 = (k + 1) / n * 6.2832, o = (a, r) => alongX ? [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]] : [c[0], c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r];
      M.tri(c, o(a0, R), o(a1, R), [.05, .05, .055], 0, alongX ? [0, 0, s] : [s, 0, 0]); M.tri([c[0] + (alongX ? 0 : s * .01), c[1], c[2] + (alongX ? s * .01 : 0)], o(a0, R * .55), o(a1, R * .55), [.62, .63, .65], 0, alongX ? [0, 0, s] : [s, 0, 0]); } }
  /* door mirrors */
  for (const s of [-1, 1]) { const p = P(C.g0 + .02, C.belt + .1, s * (hw + .1)); M.box(p[0] - .07, p[1] - .06, p[2] - .07, p[0] + .07, p[1] + .06, p[2] + .07, col); }
  if (C.square) { const p = P(1.02, C.belt, 0); M.box(p[0] - .4, p[1] - .4, p[2] - .4, p[0] + .4, p[1] + .4, p[2] + .4, dark); }   /* the 4x4's spare wheel on the tail door */
}
/* [MODERN WEAR v1.12] END */
