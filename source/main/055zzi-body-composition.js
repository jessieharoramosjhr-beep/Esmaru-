/* BODYCOMP16: where fat and muscle sit on a body, what children inherit, and the body tab in each mode.
   Why: one "Fat" number made every body grow the same way. Fat sits differently by sex, age and life; Jessie: "a fat man's
   belly comes out, not his hips"; "if you've starved many times and then get fat it goes to your belly and arms"; "a girl
   can get her dad's body type, or the other way round"; creative mode "fat or skinny or muscular anywhere"; story mode
   "based off your parents". Research and sources: docs/BODY-SHAPE.md.
   How:
   - Ten regions on the MakeHuman body (neck; shoulders and upper back; arms; bust or chest; belly; waist and flanks; hips;
     buttocks; thighs; calves), as smooth masks built once from the body's own groups and joints.
   - Each region's fat level = the person's fat, scaled by a profile: sex (women gluteofemoral, men belly, waist and flanks
     [S]), age (the belly share rises [S]), people (a lower belly tendency for West African descent [S, SABRE]), the famine
     scar (dn.famine1: later gain goes to the belly and a little to the arms [S mixed, G]), a personal map (dn.fatMap,
     inherited), and in creative mode the region sliders (dn.rf, beyond real). Losing goes belly first, gynoid last [S weak].
     Muscle is the same (dn.musMap, dn.rm), with men upper-body weighted [S].
   - The shape is the uni weight and muscle targets masked per region, added in a wrapper of mhbShape. Clothes, the rig and the
     supplied bodies (055zzh) all follow, because they all read that surface.
   - Inheritance: every body trait is kept relative to the norm of the parent's own sex, and the child expresses it through
     its own sex. So a broad, stocky father gives a broad, stocky daughter: broad for a woman, with a woman's fat pattern.
     Sex-shaped traits translate: a father's big chest gives a daughter upper-body muscle more than bust; a mother's wide
     pelvis gives a son a little width. Fat tendency leans maternal (h2 .40 vs .22, Lifeways).
   - Starving (055zzj sets dn.starve1, 0..1): fat and then muscle go past the base body, far thinner than the supplied model.
   Saves: every new field is optional (fatMap, musMap, rf, rm, famine1, starve1, parents1); old saves read as before.
   Cost: masks once; the shape once per body change (cached with mhbShape); nothing per frame. */
const BODYCOMP16 = (() => {
  const R = ['neck', 'shoulders', 'arms', 'chest', 'belly', 'waist', 'hips', 'buttocks', 'thighs', 'calves'];
  const NAMES = { neck: 'Neck', shoulders: 'Shoulders and back', arms: 'Arms', chest: 'Bust and chest', belly: 'Belly', waist: 'Waist', hips: 'Hips', buttocks: 'Buttocks', thighs: 'Thighs', calves: 'Calves' };
  const NR = R.length, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  /* fat profiles on gain [S: Karastergiou 2012; G for the numbers] and on loss (trunk first, gynoid last [S weak]) */
  const GAIN = { f: [.6, .7, .95, 1.15, .75, .9, 1.3, 1.35, 1.3, .9], m: [.9, .9, .75, 1.0, 1.75, 1.45, .55, .5, .6, .6] };
  const LOSS = { f: [1, 1, 1, 1.1, 1.3, 1.2, .75, .7, .75, .9], m: [1, 1, 1, 1, 1.3, 1.25, .9, .9, .9, .9] };
  /* muscle: men upper-body weighted [S: Janssen 2000] */
  const MUS = { f: [.9, .9, .85, .8, 1, 1, 1.1, 1.15, 1.15, 1.1], m: [1.1, 1.25, 1.2, 1.2, 1, 1, .9, .9, .95, .95] };
  const api = { R, NAMES, stats: { shapes: 0 } };
  let M = null; /* masks: Float32Array n x NR */
  function masks() {
    if (M) return M; if (!mhbInit()) return null; const n = MB.n, P = MB.pos, J = MHB.J, gc = MB.gc; M = new Float32Array(n * NR);
    const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const shY = J.shL[1], hpY = J.hpL[1], knY = J.knL[1];
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], g = gc[i], ax = Math.abs(x), m = new Float32Array(NR);
      if (g === 2) m[0] = 1;
      else if (g === 4 || g === 5 || g === 6) m[2] = 1;
      else if (g === 7) { const up = sm(hpY - .9, hpY + .2, y); m[8] = 1 - up * .5; if (z < -.2) m[7] = up * .5; else m[6] = up * .5; }
      else if (g === 8 || g === 9) m[9] = 1;
      else { /* torso and hips: up the body from the hips to the shoulders */
        const h = (y - hpY) / (shY - hpY); const front = sm(-.1, .45, z), back = 1 - front, side = sm(.55, 1.05, ax);
        const top = sm(.8, .95, h);
        m[1] = top * .8 + sm(.62, .82, h) * back * .9;
        m[3] = sm(.5, .62, h) * (1 - sm(.86, .96, h)) * front * (1 - side * .6);
        m[4] = sm(.08, .22, h) * (1 - sm(.42, .55, h)) * front * (1 - side * .7);
        m[5] = sm(.05, .2, h) * (1 - sm(.55, .66, h)) * Math.max(side, back * .8);
        m[6] = (1 - sm(.0, .15, h)) * sm(.35, .8, ax) * (z > -.6 ? 1 : .5);
        m[7] = (1 - sm(.0, .2, h)) * (1 - front) * sm(-.1, .25, -z) ;
        if (g === 1 && y < hpY - .2) { m[6] *= .7; m[7] = Math.max(m[7], back); }
        let s = 0; for (let r = 0; r < NR; r++) s += m[r]; if (s < .2) { m[5] += .2 - s; }
      }
      let s = 0; for (let r = 0; r < NR; r++) s += m[r]; for (let r = 0; r < NR; r++) M[i * NR + r] = m[r] / (s || 1);
    }
    /* smooth over the mesh so no region leaves a seam */
    const nb = Array.from({ length: n }, () => []); const [r0, rn] = MB.R.b0;
    for (let t = r0; t < r0 + rn; t += 3) { const a = MB.idx[t], b = MB.idx[t + 1], c = MB.idx[t + 2]; nb[a].push(b, c); nb[b].push(a, c); nb[c].push(a, b); }
    const T = new Float32Array(M.length);
    for (let it = 0; it < 6; it++) { for (let i = 0; i < n; i++) { const L = nb[i]; for (let r = 0; r < NR; r++) { let s = M[i * NR + r] * 2; for (const j of L) s += M[j * NR + r]; T[i * NR + r] = s / (2 + L.length); } } M.set(T); }
    return M;
  }
  const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  /* a person's own map: inherited, or a quiet personal variation from their uid */
  function personal(dn, key) { const a = dn[key]; if (Array.isArray(a) && a.length === NR) return a; const out = []; for (let r = 0; r < NR; r++) out.push(1 + (hash(dn.uid + key + r) - .5) * .3); return out; }
  api.personal = personal; api.masks = () => masks();
  /* region fat levels (0..1 real, beyond in creative) and muscle levels */
  function levels(dn, age) {
    const sex = (dn.frame ?? .5) < .5 ? 'f' : 'm', fat = dn.fat ?? .35, fit = dn.fit ?? .4, a = age ?? 30, fam = clamp(dn.famine1 || 0, 0, 4);
    const af = typeof mhEth === 'function' ? mhEth(dn)[0] : 0; const pf = personal(dn, 'fatMap'), pm = personal(dn, 'musMap'); const rf = dn.rf, rm = dn.rm;
    const F = new Float32Array(NR), U = new Float32Array(NR); const gain = fat >= .35;
    for (let r = 0; r < NR; r++) {
      let k = (gain ? GAIN : LOSS)[sex][r] * pf[r];
      if (gain) {
        if (r === 4) k *= 1 + Math.max(0, a - 40) / 60 * (sex === 'f' ? .9 : .4); /* the belly share rises with age, most after menopause [S] */
        if (r === 4 && sex === 'f') k *= 1 + Math.max(0, fat - .6) * 1.2;          /* a woman's belly grows mostly at high fat [G] */
        if (r === 4 || r === 5) k *= 1 - .15 * af;                                   /* less visceral fat, African descent [S: SABRE] */
        if (r === 4) k *= 1 + .15 * fam; else if (r === 2 || r === 1) k *= 1 + .06 * fam; else if (r >= 6 && r <= 8) k *= 1 - .07 * fam; /* the famine scar */
      }
      let L = .35 + (fat - .35) * k;
      if (Array.isArray(rf) && rf.length === NR) L += (rf[r] - .5) * 1.6; /* creative: anywhere, beyond real */
      F[r] = L;
      let mk = MUS[sex][r] * pm[r]; let mu = .4 + (fit - .4) * mk; if (Array.isArray(rm) && rm.length === NR) mu += (rm[r] - .5) * 1.6; U[r] = mu;
    }
    return { F, U, fat, fit, sex };
  }
  api.levels = levels;
  const wt = L => L >= .35 ? [Math.min(1.8, (L - .35) / .65), 0] : [0, Math.min(1.8, (.35 - L) / .35)];
  const mw = L => L >= .4 ? [Math.min(1.8, (L - .4) / .6), 0] : [0, Math.min(1.8, (.4 - L) / .4)];
  /* starving past what the targets can do: each cross-section shrinks toward its own centre (a limb toward its bone, the
     trunk less, because the skeleton holds it out). MakeHuman's thinnest targets stop near a healthy lean body; severe
     wasting takes about a third off the upper arm (adult MUAC ~28 cm normal, under 18.5 cm severe) [S: WHO/MSF MUAC
     cut-offs; Keys 1950]. Groups: neck, trunk, each arm, each leg, by height slice on the current shape. Build time only. */
  const DK = [.18, .1, .26, .09, .12, .13, .1, .18, .26, .18]; /* per region: neck, shoulders, arms, chest, belly, waist, hips, buttocks, thighs, calves */
  const GRP = r => r === 2 ? 1 : r === 8 || r === 9 ? 2 : r === 0 ? 3 : 0; /* 0 trunk, 1 arm, 2 leg, 3 neck */
  let GA = null, GS = null;
  function deflate(P, Mk, st) {
    const n = MB.n; if (!GA) { GA = new Int32Array(n); GS = new Float64Array(4 * 2 * 256 * 3); } GS.fill(0);
    for (let i = 0; i < n; i++) { let r = 0, b = -1; for (let k = 0; k < NR; k++) { const w = Mk[i * NR + k]; if (w > b) { b = w; r = k; } } if (b < .3) { GA[i] = -1; continue; }
      const g0 = GRP(r), side = g0 === 1 || g0 === 2 ? (P[i * 3] < 0 ? 1 : 0) : 0, bin = clamp(Math.round(P[i * 3 + 1] * 6) + 128, 0, 255), g = ((g0 * 2 + side) << 8) | bin;
      GA[i] = g; GS[g * 3] += P[i * 3]; GS[g * 3 + 1] += P[i * 3 + 2]; GS[g * 3 + 2]++; }
    for (let i = 0; i < n; i++) { const g = GA[i]; if (g < 0) continue; const c = GS[g * 3 + 2]; if (c < 4) continue; const cx = GS[g * 3] / c, cz = GS[g * 3 + 1] / c;
      let k = 0; for (let r = 0; r < NR; r++) k += Mk[i * NR + r] * DK[r]; const f = 1 - st * Math.min(.4, k);
      P[i * 3] = cx + (P[i * 3] - cx) * f; P[i * 3 + 2] = cz + (P[i * 3 + 2] - cz) * f; }
  }
  /* the shape: masked differences from what mhbWeights already put on the whole body */
  function reshape(dn, age, Rs) {
    const Mk = masks(); if (!Mk) return; const ab = ageBucket(age), A = mhAgeW(ab), A3 = [A[0] + A[1], A[2], A[3]], a3 = ['child', 'young', 'old'], gm = clamp(dn.frame ?? .5, 0, 1), G = [1 - gm, gm], gn = ['female', 'male'];
    const lv = levels(dn, ab), g0 = wt(lv.fat), m0 = mw(lv.fit), n = MB.n, P = Rs.P;
    const st = clamp(dn.starve1 || 0, 0, 1);
    /* where a starved sculpt exists (055zzh, Jessie's starved man and woman), it carries starving for its share: the generic
       starvation below (past the base body, the hollow belly, the narrowed limbs, the deflation) keeps only the rest */
    const SVP = st > 0 && typeof SUPPLIED_BODY !== 'undefined' && SUPPLIED_BODY.starvePair ? SUPPLIED_BODY.starvePair(dn, age) : null, gs = SVP ? 1 - SVP.w : 1;
    const add = (name, per) => { const t = MB.T[name]; if (!t) return; const I = t.i, O = t.o, s = t.s; for (let j = 0; j < I.length; j++) { const i = I[j]; let w = 0; for (let r = 0; r < NR; r++) w += Mk[i * NR + r] * per[r]; if (Math.abs(w) < 1e-4) continue; w *= s; P[i * 3] += O[j * 3] * w; P[i * 3 + 1] += O[j * 3 + 1] * w; P[i * 3 + 2] += O[j * 3 + 2] * w; } };
    const dmax = new Float32Array(NR), dmin = new Float32Array(NR), umax = new Float32Array(NR), umin = new Float32Array(NR);
    for (let r = 0; r < NR; r++) { const g = wt(lv.F[r]), m = mw(lv.U[r]); dmax[r] = g[0] - g0[0]; dmin[r] = g[1] - g0[1]; umax[r] = m[0] - m0[0]; umin[r] = m[1] - m0[1];
      if (st > 0) { dmin[r] += st * gs * (r === 4 || r === 5 ? .9 : r >= 6 && r <= 8 ? .7 : .8); umin[r] += Math.max(0, st - .35) * 1.4 * gs; } } /* starving: past the base body, fat first, then muscle */
    /* a supplied body gains toward Jessie's max-weight sculpt (055zzh): each region moves between the two fitted sculpts by
       its own level. The sculpt already carries its sex's pattern, so that profile is divided out; what is left is the
       person's own (age, people, the famine scar, the inherited map, creative sliders). Generic fat keeps the other share. */
    const SB = typeof SUPPLIED_BODY !== 'undefined' && SUPPLIED_BODY.fatPair ? SUPPLIED_BODY.fatPair(dn, age) : null;
    if (SB && lv.fat >= .35) { const tg = clamp((lv.fat - .35) / .65, 0, 1), per = new Float32Array(NR);
      for (let r = 0; r < NR; r++) { const L2 = .35 + (lv.F[r] - .35) / GAIN[lv.sex][r], tr = clamp((L2 - .35) / .65, 0, 1.3);
        /* on the way there the sex's pattern leads (men's belly and waist, women's hips and thighs): each region reaches
           the max-weight sculpt at the same end, but sooner where that sex puts fat first (Jessie: the belly, for men) */
        per[r] = ((tr < 1 ? Math.pow(tr, 1 / GAIN[lv.sex][r]) : tr) - tg) * SB.w; }
      add(SB.fat, per); add(SB.base, per.map(v => -v)); }
    const gk = g => SB && (SB.sex === 'm') === (g === 1) ? 1 - SB.w : 1;
    for (let g = 0; g < 2; g++) for (let a = 0; a < 3; a++) { const w = G[g] * A3[a]; if (w < .01) continue; const k = 'uni/' + gn[g] + '-' + a3[a] + '-';
      add(k + 'averagemuscle-maxweight', dmax.map(v => v * w * (lv.fat >= .35 ? gk(g) : 1))); add(k + 'averagemuscle-minweight', dmin.map(v => v * w));
      add(k + 'maxmuscle-averageweight', umax.map(v => v * w)); add(k + 'minmuscle-averageweight', umin.map(v => v * w)); }
    /* belly and waist shape on top, where the region is fat; the hollow belly of hunger */
    const adult = A[2] + A[3];
    const belly = Math.max(0, lv.F[4] - .55) * (lv.sex === 'm' ? 1.3 : .8) * adult * (SB ? 1 - SB.w : 1) - st * .9 * adult * gs; /* the max-weight and starved sculpts have their own belly */
    if (belly > .01) add('stomach/stomach-pregnant-incr', R.map((_, r) => r === 4 ? belly : r === 5 ? belly * .4 : 0));
    else if (belly < -.01) add('stomach/stomach-pregnant-decr', R.map((_, r) => r === 4 ? -belly : r === 5 ? -belly * .4 : 0));
    if (st > .2) { const s2 = (st - .2) / .8 * adult * gs; add('buttocks/buttocks-volume-decr', R.map((_, r) => r === 7 ? s2 : 0)); add('measure/measure-waist-circ-decr', R.map((_, r) => r === 5 || r === 4 ? s2 * .8 : 0));
      add('measure/measure-thigh-circ-incr', R.map((_, r) => r === 8 ? -s2 * .7 : 0)); add('measure/measure-upperarm-circ-incr', R.map((_, r) => r === 2 ? -s2 * .7 : 0)); add('measure/measure-calf-circ-incr', R.map((_, r) => r === 9 ? -s2 * .6 : 0));
      if (lv.sex === 'f') add('breast/mincup-averagefirmness', R.map((_, r) => r === 3 ? s2 * .8 : 0)); }
    if (st > 0 && gs > .01) deflate(P, Mk, st * adult * gs);
    if (api.parts) api.parts(dn, age, Rs, Mk);   /* single parts taken from other bodies, and their widths (BODYPARTS16, 055zzjc) */
    /* normals again */
    const N = Rs.N; N.fill(0); const [r0, rn] = MB.R.b0; for (let t = r0; t < r0 + rn; t += 3) { const a = MB.idx[t] * 3, b = MB.idx[t + 1] * 3, c = MB.idx[t + 2] * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      N[a] += nx; N[a + 1] += ny; N[a + 2] += nz; N[b] += nx; N[b + 1] += ny; N[b + 2] += nz; N[c] += nx; N[c + 1] += ny; N[c + 2] += nz; }
    let sg = 0; for (let i = 0; i < n; i++) sg += N[i * 3] * P[i * 3] + N[i * 3 + 2] * (P[i * 3 + 2] - .1); const fl = sg < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) { const l = (Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1) * fl; N[i * 3] /= l; N[i * 3 + 1] /= l; N[i * 3 + 2] /= l; }
    let foot = 1e9; for (let i = 1; i < P.length; i += 3) foot = Math.min(foot, P[i]); Rs.foot = foot; api.stats.shapes++;
  }
  /* the signature of everything here that shapes a body: when it changes, the cached shape and sizes are rebuilt */
  const sig = dn => [Math.round((dn.fat ?? .35) * 40), Math.round((dn.fit ?? .4) * 40), dn.famine1 || 0, Math.round((dn.starve1 || 0) * 20), (dn.rf || []).join(), (dn.rm || []).join(), (dn.fatMap || []).length, S.bodyComp16 === false ? 0 : 1].join('|');
  const SIG = new Map();
  function fresh(dn) { if (!dn || dn.uid == null) return; const s = sig(dn); if (SIG.get(dn.uid) === s) return; const had = SIG.has(dn.uid); SIG.set(dn.uid, s); if (SIG.size > 600) SIG.delete(SIG.keys().next().value);
    if (!had) return; const p = dn.uid + ':'; for (const k of [...MBC.keys()]) if (k.startsWith(p)) MBC.delete(k); for (const k of [...MBD.keys()]) if (k.startsWith(p) || k.startsWith('hz:' + p)) MBD.delete(k); }
  api.fresh = fresh;
  { const _s = mhbShape; mhbShape = function (dn, age) { try { fresh(dn); } catch (_) {} const Rs = _s.apply(this, arguments);
      try { if (Rs && !Rs.bc16 && S.bodyComp16 !== false && dn && dn.castId !== 'pc.founder') { Rs.bc16 = 1; reshape(dn, age, Rs); } } catch (e) { console.warn('bodycomp', e); } return Rs; }; }
  { const _bd = bodyDims; bodyDims = function (d) { try { fresh(d); } catch (_) {} return _bd.apply(this, arguments); }; }

  /* ---------- inheritance: relative to each parent's own sex, expressed through the child's ---------- */
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
  function child(c, a, b, sex) {
    /* a and b are the two parents (either order); find the mother and father by frame */
    const fa = (a.frame ?? .5) < .5, mo = fa ? a : b, fo = fa ? b : a, fem = sex === 'f', same = fem ? mo : fo, other = fem ? fo : mo;
    const mix = (x, y, wx, h, mean, sd) => clamp(mean + h * ((x ?? mean) * wx + (y ?? mean) * (1 - wx) - mean) + gauss() * sd, 0, 1);
    c.baseFat = c.fat = mix(mo.baseFat ?? mo.fat, fo.baseFat ?? fo.fat, .58, .8, .35, .1); /* fatness leans maternal [S] */
    c.baseFit = c.fit = mix(mo.baseFit ?? mo.fit, fo.baseFit ?? fo.fit, .5, .8, .4, .1);
    /* sex-shaped traits translate: same-sex parent .7, the other parent's through their build [G] */
    c.hips = mix(same.hips, other.hips, .72, .85, .5, .08);
    const otherChest = fem ? ((other.chest ?? .5) * .3 + (other.fit ?? .4) * .2 + .5 * .5) : (other.chest ?? .5);
    c.chest = mix(same.chest, otherChest, .72, .85, .5, .09);
    for (const k of ['fatMap', 'musMap']) { const A = personal(mo, k), B = personal(fo, k); c[k] = A.map((v, r) => +(1 + ((v * .55 + B[r] * .45) - 1) * .7 + (Math.random() - .5) * .12).toFixed(3)); }
    c.parents1 = { m: mo.uid, f: fo.uid }; delete c.bp; delete c.bw; delete c.al; delete c.bf;
    if (typeof BODYPARTS16 !== 'undefined') BODYPARTS16.child(c, mo, fo, sex);      /* and whose shape each part has (055zzjc) */
    return c;
  }
  api.child = child;
  { const _i = inheritDNA; inheritDNA = function (a, b, sex) { const c = _i.apply(this, arguments); try { if (c && a && b) child(c, a, b, sex); } catch (e) { console.warn('bodycomp inherit', e); } return c; }; }

  /* ---------- the body tab: creative regions, story parents ---------- */
  const PEOPLE = () => Object.keys(typeof LOOKS1125 !== 'undefined' ? LOOKS1125 : {}).filter(k => !LOOKS1125[k].alias);
  function parentOf(key, sex) {
    const d = randomDNA(sex); const G = (typeof LOOKS1125 !== 'undefined' && LOOKS1125[key]) || null; d.look1125 = key || 'own'; if (!G) return d;
    const h = Math.random; if (G.skin) { const t = (h() + h()) / 2, x = G.skin[0], y = G.skin[1]; d.skinRGB = [0, 1, 2].map(i => +(x[i] + (y[i] - x[i]) * t).toFixed(3)); }
    if (G.hair) { const tot = G.hair.reduce((s, q) => s + q[1], 0); let r = h() * tot; for (const q of G.hair) { r -= q[1]; if (r <= 0) { d.hair.col = q[0]; break; } } }
    if (G.eye) { const tot = G.eye.reduce((s, q) => s + q[1], 0); let r = h() * tot; for (const q of G.eye) { r -= q[1]; if (r <= 0) { d.eye = q[0]; break; } } }
    for (const k in (G.face || {})) d[k] = clamp(.5 + ((d[k] ?? .5) - .5) * .75 + G.face[k], 0, 1);
    for (const k in (G.body || {})) d[k] = clamp(.5 + ((d[k] ?? .5) - .5) * .8 + G.body[k], 0, 1);
    d.baseFat = d.fat; d.baseFit = d.fit; return d;
  }
  const ST = { people: 'castilian', mo: null, fo: null };
  function describe(d) { const w = []; w.push((d.height ?? .5) > .62 ? 'tall' : (d.height ?? .5) < .38 ? 'short' : 'middling height'); w.push((d.shoulders ?? .5) > .62 ? 'broad' : (d.shoulders ?? .5) < .38 ? 'narrow' : '');
    w.push((d.baseFat ?? d.fat ?? .35) > .55 ? 'heavy' : (d.baseFat ?? d.fat) < .22 ? 'lean' : ''); w.push((d.baseFit ?? d.fit ?? .4) > .6 ? 'strong' : ''); return w.filter(Boolean).join(', '); }
  function rollChild(d) {
    if (!ST.mo) ST.mo = parentOf(ST.people, 'f'); if (!ST.fo) ST.fo = parentOf(ST.people, 'm');
    const sex = (d.frame ?? .5) < .5 ? 'f' : 'm'; const c = inheritDNA(ST.mo, ST.fo, sex);
    for (const k of ['height', 'shoulders', 'chest', 'hips', 'legs', 'fat', 'fit', 'baseFat', 'baseFit', 'fatMap', 'musMap', 'skin', 'skinRGB', 'eye']) if (c[k] !== undefined) d[k] = Array.isArray(c[k]) ? c[k].slice() : c[k];
    if (c.hair) d.hair = Object.assign({}, d.hair, { col: c.hair.col });
    d.parents1 = { people: ST.people, m: { s: ST.mo.skinRGB, d: describe(ST.mo) }, f: { s: ST.fo.skinRGB, d: describe(ST.fo) } }; delete d.rf; delete d.rm; d._v = (d._v || 1) + 1;
  }
  api.rollChild = rollChild; api.parents = () => ST; api.parentOf = parentOf;
  HH.on('casRows:filter', function (Rw, tab) {
    try {
      if (tab !== 'body' || typeof CAS === 'undefined' || !CAS.draft) return Rw; const d = CAS.draft; const kid = (CAS.holder.age() ?? 30) < 13;
      const bodyRow = d.frame < .5 ? 'Woman 1 (Jessie’s sculpt)' : 'Man 1 (Jessie’s sculpt)';
      const choose = rC('Body', [['s', bodyRow], ['island', 'Island (the old body)']], () => d.body1 === 'island' ? 'island' : 's', v => { if (v === 'island') d.body1 = 'island'; else delete d.body1; d._v = (d._v || 1) + 1; });
      if (isCreative()) {
        const rows = Rw.slice(); if (!kid) rows.splice(1, 0, choose);
        const reg = (key, label, which) => rV(label, () => { const a = d[key]; return Array.isArray(a) ? a[which] : .5; }, v => { if (!Array.isArray(d[key]) || d[key].length !== NR) d[key] = R.map(() => .5); d[key][which] = +v.toFixed(3); d._v = (d._v || 1) + 1; }, 'body');
        R.forEach((r, i) => rows.push(reg('rf', NAMES[r] + ': fat', i)));
        R.forEach((r, i) => rows.push(reg('rm', NAMES[r] + ': muscle', i)));
        rows.push(rB('Even out the regions', () => { delete d.rf; delete d.rm; d._v = (d._v || 1) + 1; }, 'body'));
        return rows;
      }
      if (CAS.opts && CAS.opts.limited) return Rw.filter(r => r.l !== 'Body type' && !BODY_KEYS.includes(r.k)); /* the mirror never reshapes a story body */
      /* story: your body comes from your parents */
      const ppl = PEOPLE(); if (d.parents1 && d.parents1.people) ST.people = d.parents1.people;
      const rows = Rw.filter(r => r.l === 'Frame');
      if (!kid) rows.push(choose);
      rows.push(rC('Your people', ppl.map(k => [k, LOOKS1125[k].name || k]), () => ST.people, v => { ST.people = v; ST.mo = ST.fo = null; rollChild(d); }, 'body'));
      rows.push(rB('Mother: ' + (d.parents1 && d.parents1.m ? d.parents1.m.d || 'average' : 'not yet chosen') + '  (another mother)', () => { ST.mo = parentOf(ST.people, 'f'); rollChild(d); }, 'body'));
      rows.push(rB('Father: ' + (d.parents1 && d.parents1.f ? d.parents1.f.d || 'average' : 'not yet chosen') + '  (another father)', () => { ST.fo = parentOf(ST.people, 'm'); rollChild(d); }, 'body'));
      rows.push(rB('Another child of the same parents', () => rollChild(d), 'body'));
      if (!d.parents1) rollChild(d);
      return rows;
    } catch (e) { console.warn('bodycomp cas', e); return Rw; }
  }, { id: 'casRows@bodycomp16', owner: 'claude1', order: 60000, stage: 'casRows#customize1193' });   /* the host is private: without the stage the filter never ran (fix, 16 Dec) */

  /* the measure, for tests and the HUD: girth (width + depth) of a region on the built shape, in MakeHuman units */
  api.girth = (dn, age, region) => { const Mk = masks(), Rs = mhbShape(dn, age); if (!Mk || !Rs) return 0; const r = R.indexOf(region); let lo = 1e9, hi = -1e9, zl = 1e9, zh = -1e9;
    for (let i = 0; i < MB.n; i++) { if (Mk[i * NR + r] < .6) continue; const x = Rs.P[i * 3], z = Rs.P[i * 3 + 2]; if ((region === 'thighs' || region === 'calves' || region === 'arms') && x < 0) continue; lo = Math.min(lo, x); hi = Math.max(hi, x); zl = Math.min(zl, z); zh = Math.max(zh, z); }
    return +((hi - lo) + (zh - zl)).toFixed(4); };
  api.size = (dn, age, region) => { const Mk = masks(), Rs = mhbShape(dn, age); if (!Mk || !Rs) return 0; const r = R.indexOf(region), side = region === 'arms' || region === 'thighs' || region === 'calves', A = new Map();
    for (let i = 0; i < MB.n; i++) { if (Mk[i * NR + r] < .6) continue; const x = Rs.P[i * 3]; if (side && x < 0) continue; const k = Math.round(Rs.P[i * 3 + 1] * 4); let q = A.get(k); if (!q) A.set(k, q = []); q.push(x, Rs.P[i * 3 + 2]); }
    let s = 0, m = 0; for (const q of A.values()) { let cx = 0, cz = 0; const c = q.length / 2; for (let j = 0; j < q.length; j += 2) { cx += q[j]; cz += q[j + 1]; } cx /= c; cz /= c; for (let j = 0; j < q.length; j += 2) { s += Math.hypot(q[j] - cx, q[j + 1] - cz); m++; } }
    return +(s / Math.max(1, m)).toFixed(4); };
  return api;
})();
try { window.BODYCOMP16 = BODYCOMP16; } catch (_) {}
