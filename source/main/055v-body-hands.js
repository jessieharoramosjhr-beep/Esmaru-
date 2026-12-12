/* ===================== [BODY HANDS v1.12.18] BEGIN ===================== */
/* owner claudeA. Jessie: "Add the hand animations to third person too", then "Use my hand animations for the npcs too if you
   can or find appropriate". The first-person hands became real hands in v1.12.14; the bodies everyone sees in third person
   (the player's own, every villager, Original and crew member) still had the v104 mitten: the MakeHuman bind hand uncurled
   into one mass and skinned to the middle finger's three bones, so all four fingers moved as a paddle (and the right hand
   could read as a torn claw up close). The rig always had bones for all five digits; only the mesh ignored them.
   - The mesh hand below the wrist is replaced, once per body when it is built, by a hand modelled the way the first-person
     one is: a palm that narrows to the wrist and widens to the knuckles, the thenar and hypothenar pads, four fingers of
     three phalanges each with swollen knuckles and pads, a thumb that leaves the palm low and turns in, and short nails.
     Proportions are the same real-hand figures (index 40/25/19 mm, middle 45/29/21, ring 42/27/20, little 33/20/18; thumb
     46/32/27), scaled by the body; the wrist ring is measured from the body's own forearm so the seam is covered.
     Each part is skinned to its own bone with blended joints, so a bend creases instead of breaking. The GPU skins it like the
     rest of the body: no per-frame cost beyond fifteen bone matrices a hand, which the rig already sent.
   - The colours follow the body's skin: the palm side lighter on deep skin, darker creases at the joints, nails that follow
     the skin (pink over fair skin, a pinkish brown over deep skin), as in the first-person hand.
   - Every finger is posed on its own: a relaxed hand cascades (index straightest, little finger most curled); a grip wraps
     with the thumb over; a fist folds the fingers into the palm with the thumb across; a point keeps the index out; open
     hands spread; fear tenses; a broken guard goes half closed. Which shape is chosen is unchanged (rig97HandPose).
   - Within 24 m the fingers run on springs, index first and little last, overshoot slightly and settle, so a hand clenches
     and opens with weight. Farther bodies take the relaxed shape with no springs (the rig already marked them far).
   Any error while building a body logs once and leaves that body's mitten; an error while posing logs once and rests the
   fingers straight for that frame. */
const BHANDS = { on: true, built: 0, failed: 0, err: null, st: new Map(), lastPrune: 0, info: null };
(function () {
  'use strict';
  const B = BHANDS;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lrp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  function fail(e) { B.failed++; if (!B.err) { B.err = String(e && e.stack || e).slice(0, 400); try { logErr(B.err, 'bodyhands1216'); } catch (_) {} } }

  /* ---------- the layout: joint origins relative to the wrist (the hand bone's origin), in the bind pose ----------
     The bind hand hangs down (-y), palm toward the body's midline (x = -sd), thumb forward (-z). sd: -1 left, 1 right. */
  const PH = [[.046, .032, .027], [.040, .025, .019], [.045, .029, .021], [.042, .027, .020], [.033, .020, .018]];
  const RAD = [[.0125, .0104, .0094, .0080], [.0093, .0083, .0074, .0066], [.0096, .0086, .0076, .0068], [.0090, .0080, .0071, .0064], [.0080, .0071, .0064, .0058]];
  const KNY = [0, .086, .090, .084, .076], KNZ = [0, -.0285, -.0095, .0095, .027];
  function scales(D) { const K = D.H / 1.75; const w = clamp((D.faR || .045 * K) / (.045 * K), .82, 1.22); return { K, w, t: .94 + .06 * w }; }
  function thumbDir(sd) { return nrm([-sd * .34, -.80, -.50]); }
  /* offsets[f][k] from the wrist for each digit's three joints, plus the tip */
  function layout(D, sd) {
    const S = scales(D), K = S.K, out = [];
    { const d = thumbDir(sd); let p = [-sd * .006 * K, -.020 * K, -.021 * K * S.w]; const j = [p]; for (let k = 0; k < 3; k++) { p = add(p, d, PH[0][k] * K); j.push(p); } out.push(j); }
    for (let f = 1; f < 5; f++) { let p = [0, -KNY[f] * K, KNZ[f] * K * S.w]; const j = [p]; for (let k = 0; k < 3; k++) { p = [p[0], p[1] - PH[f][k] * K, p[2]]; j.push(p); } out.push(j); }
    return out;
  }
  B.layout = layout;
  /* the bone origins follow the layout, so the rig's fingers sit where the mesh's fingers are */
  { const old = rig97Origins; rig97Origins = function (D) { const O = old.apply(this, arguments); if (!B.on) return O;
      try { for (let s = 0; s < 2; s++) { const hand = s ? 21 : 19, base = s ? 41 : 26, sd = s ? 1 : -1, Oh = O[hand], J = layout(D, sd);
          for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) { const q = J[f][k]; O[base + f * 3 + k] = [Oh[0] + q[0], Oh[1] + q[1], Oh[2] + q[2]]; } } } catch (e) { fail(e); }
      return O; }; }

  /* ---------- the mesh ---------- */
  function tones(sk) {
    const Lm = .3 * sk[0] + .59 * sk[1] + .11 * sk[2], dark = clamp(1 - Lm / .62, 0, 1);
    return { sk, palm: lrp(sk, [.8, .6, .52], .1 + .24 * dark), crease: [sk[0] * .8, sk[1] * .72, sk[2] * .7], nail: lrp(sk, [.87, .64, .6], .44 + .1 * (1 - dark)), knuck: lrp(sk, [sk[0] * .8, sk[1] * .7, sk[2] * .68], .25 + .4 * dark), dark };
  }
  /* writes one hand into out (non-indexed triangles, the 16-float body vertex: pos rel. to bone, normal, colour, bone, bone2,
     weight, material, offset to bone2) */
  function buildHand(out, O, D, side, T, mc, wr, N) {
    const sd = side ? 1 : -1, hand = side ? 21 : 19, base = side ? 41 : 26, fore = side ? 20 : 18, Oh = O[hand], S = scales(D), K = S.K;
    const J = layout(D, sd), P = [-sd, 0, 0]; /* palmar direction */
    const W = q => [Oh[0] + q[0], Oh[1] + q[1], Oh[2] + q[2]];
    const vert = (pw, n, c, b, b2, w) => { const o = O[b], o2 = O[b2] || o; out.push(pw[0] - o[0], pw[1] - o[1], pw[2] - o[2], n[0], n[1], n[2], c[0], c[1], c[2], b, w > .001 ? b2 : b, w > .001 ? w : 0, mc, w > .001 ? o[0] - o2[0] : 0, w > .001 ? o[1] - o2[1] : 0, w > .001 ? o[2] - o2[2] : 0); };
    /* connect two rings of vertex records {p,n,c,b,b2,w}, flipping a triangle whose face points inward */
    const tri = (a, b, c) => { const fn = crs([b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], [c.p[0] - a.p[0], c.p[1] - a.p[1], c.p[2] - a.p[2]]); const an = [a.n[0] + b.n[0] + c.n[0], a.n[1] + b.n[1] + c.n[1], a.n[2] + b.n[2] + c.n[2]];
      const L = dot(fn, an) < 0 ? [a, c, b] : [a, b, c]; for (const v of L) vert(v.p, v.n, v.c, v.b, v.b2, v.w); };
    const join = (A, Bv) => { const n = A.length; for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; tri(A[j], A[j2], Bv[j2]); tri(A[j], Bv[j2], Bv[j]); } };
    const cap = (A, tip) => { const n = A.length; for (let j = 0; j < n; j++) tri(A[j], A[(j + 1) % n], tip); };

    /* palm: rings from just above the wrist to the knuckle line, which slopes with the knuckles */
    const knY = z => { const zs = [KNZ[1], KNZ[2], KNZ[3], KNZ[4]].map(v => v * K * S.w), ys = [KNY[1], KNY[2], KNY[3], KNY[4]].map(v => -v * K); if (z <= zs[0]) return ys[0]; if (z >= zs[3]) return ys[3]; for (let i = 0; i < 3; i++) if (z <= zs[i + 1]) return ys[i] + (ys[i + 1] - ys[i]) * (z - zs[i]) / (zs[i + 1] - zs[i]); return ys[3]; };
    const fingerAt = z => { let best = 1, bd = 1e9; for (let f = 1; f < 5; f++) { const d = Math.abs(z - KNZ[f] * K * S.w); if (d < bd) { bd = d; best = f; } } return best; };
    const NP = N + 5, TS = [-.22, -.1, 0, .14, .3, .46, .62, .78, .9, 1, 1.07];
    const rings = [];
    for (const t of TS) {
      const tt = clamp(t, 0, 1);
      /* half thickness (x) and half width (z): the measured wrist, the widening palm, the knuckle span */
      let rx = t < 0 ? wr.rx * 1.05 : t < .3 ? wr.rx * 1.04 + (.0165 * K * S.t - wr.rx * 1.04) * sm(0, .3, t) : .0165 * K * S.t + (.0128 * K * S.t - .0165 * K * S.t) * sm(.3, 1, t);
      let rz = t < 0 ? wr.rz * 1.05 : t < .3 ? wr.rz * 1.04 + (.035 * K * S.w - wr.rz * 1.04) * sm(0, .3, t) : .035 * K * S.w + (.0372 * K * S.w - .035 * K * S.w) * sm(.3, .9, t);
      if (t > 1) { rx *= .8; rz *= .97; }
      const cz = t < .3 ? wr.cz * (1 - sm(0, .3, t)) : 0, cx = t < .3 ? wr.cx * (1 - sm(0, .3, t)) : 0;
      const R = [];
      for (let j = 0; j < NP; j++) {
        const a = j / NP * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        /* a superellipse: flat on the back, a fuller palm, rounded edges */
        const e = .86, px = Math.sign(ca) * Math.pow(Math.abs(ca), e), pz = Math.sign(sa) * Math.pow(Math.abs(sa), e);
        let x = px * rx, z = pz * rz;
        const palmar = ca > 0 ? ca : 0;
        /* thenar (palm side, thumb side, upper palm) and hypothenar pads */
        const then = palmar * sm(.15, -.75, sa) * sm(-.15, .25, t) * (1 - sm(.55, .85, t)), hyp = palmar * sm(.25, .9, sa) * sm(.1, .35, t) * (1 - sm(.7, .95, t));
        if (ca < 0) x -= .0035 * K * S.t * (-ca) * (1 - pz * pz) * sm(-.1, .3, t); /* the back of the hand domes across the metacarpals */
        x += (then * .009 + hyp * .0045) * K * S.t; if (ca < 0 && t > .7) x -= .0015 * K * (-ca) * Math.sin(sa * 9) ** 2; /* knuckles stand up a little on the back */
        const y = t < 0 ? -t * .09 * K : t <= 1 ? (knY(z) + .004 * K) * tt : knY(z) - .002 * K;
        const pw = W([-sd * (x + cx), y, z + cz]);
        const n = nrm([-sd * (ca / Math.max(rx, 1e-4)), t > 1 ? -.4 / Math.max(rx, 1e-4) : 0, sa / Math.max(rz, 1e-4)]);
        /* skinning: the wrist blends into the forearm, the knuckle end into its finger, the thenar into the thumb */
        let b = hand, b2 = hand, w = 0;
        if (t < .14) { b2 = fore; w = .35 + .3 * sm(0, -.22, t) - .35 * sm(0, .14, t); }
        else if (t > .55) { b2 = base + fingerAt(z) * 3; w = .55 * sm(.55, 1.07, t); }
        if (then > .25 && t > .1) { b2 = base; w = Math.max(w, .5 * then); }
        const c = lrp(lrp(T.sk, T.palm, sm(.1, .7, palmar)), T.knuck, (ca < 0 && t > .85 ? .5 : 0));
        R.push({ p: pw, n, c, b, b2, w });
      }
      rings.push(R);
    }
    for (let i = 0; i + 1 < rings.length; i++) join(rings[i], rings[i + 1]);
    { const L = rings[rings.length - 1]; let c = [0, 0, 0]; for (const v of L) c = add(c, v.p, 1 / L.length); c = add(c, [0, -1, 0], .004 * K); cap(L, { p: c, n: [0, -1, 0], c: T.sk, b: hand, b2: base + 6, w: .5 }); }

    /* the digits: tubes of rings, each ring skinned to its phalanx and blended across the joints */
    for (let f = 0; f < 5; f++) {
      const Jf = J[f].map(W), rd = RAD[f].map(r => r * K * S.t), b0 = base + f * 3;
      const dir = f === 0 ? thumbDir(sd) : [0, -1, 0];
      let u = nrm(add(P, dir, -dot(P, dir))), v = crs(dir, u); /* u palmar, v across */
      const seq = []; /* [point, radius, bone, bone2, weight, kind] */
      /* proximal: starts inside the palm */
      const L0 = PH[f][0] * K, L1 = PH[f][1] * K, L2 = PH[f][2] * K;
      const at = (k, s) => add(Jf[k], dir, s);
      if (f === 0) { seq.push([at(0, .1 * L0), rd[0] * .9, b0, hand, .55]); seq.push([at(0, .5 * L0), rd[0], b0, hand, .25]); seq.push([at(0, .85 * L0), rd[1] * 1.05, b0, b0 + 1, .3]); }
      else { seq.push([at(0, -.009 * K), rd[0] * 1.02, b0, hand, .5]); seq.push([at(0, .45 * L0), rd[0] * .97, b0, hand, .08]); seq.push([at(0, .88 * L0), rd[1] * 1.0, b0, b0 + 1, .3]); }
      seq.push([at(1, 0), rd[1] * 1.07, b0 + 1, b0, .5, 'j']);
      seq.push([at(1, .5 * L1), rd[1] * .94, b0 + 1, b0, .06]);
      seq.push([at(1, .88 * L1), rd[2] * 1.0, b0 + 1, b0 + 2, .3]);
      seq.push([at(2, 0), rd[2] * 1.06, b0 + 2, b0 + 1, .5, 'j']);
      seq.push([at(2, .5 * L2), rd[3] * 1.04, b0 + 2, b0 + 1, .05, 'n']);
      seq.push([at(2, .82 * L2), rd[3] * .96, b0 + 2, b0 + 2, 0, 'n']);
      seq.push([at(2, .97 * L2), rd[3] * .7, b0 + 2, b0 + 2, 0, 'n1']);
      const R = [];
      for (const [c0, r, b, b2, w, kind] of seq) {
        const ring = [];
        for (let j = 0; j < N; j++) {
          const a = j / N * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
          const palmar = ca > 0 ? ca : 0, dorsal = ca < 0 ? -ca : 0;
          let rx = r * (ca > 0 ? .98 : .9), rz = r;
          if (kind === 'n' || kind === 'n1') { if (ca > 0) rx *= 1.08; else rx *= .9 + .1 * Math.abs(sa); } /* the pad, and a flatter nail */
          const p = add(add(c0, u, ca * rx), v, sa * rz);
          const n = nrm(add(u, v, 0).map((_, i) => u[i] * ca / rx + v[i] * sa / rz));
          let c = lrp(T.sk, T.palm, sm(.2, .8, palmar));
          if (kind === 'j' && palmar > .4) c = lrp(c, T.crease, .55);
          if (kind === 'j' && dorsal > .5) c = lrp(c, T.knuck, .45);
          if ((kind === 'n' || kind === 'n1') && dorsal > .45 && Math.abs(sa) < .78) c = kind === 'n1' ? lrp(T.nail, [.95, .9, .84], .45) : T.nail;
          ring.push({ p, n, c, b, b2, w });
        }
        R.push(ring);
      }
      for (let i = 0; i + 1 < R.length; i++) join(R[i], R[i + 1]);
      const tipP = at(2, L2 + rd[3] * .2);
      cap(R[R.length - 1], { p: tipP, n: dir, c: T.sk, b: b0 + 2, b2: b0 + 2, w: 0 });
    }
  }

  /* After the rig has skinned the body (order 32308) and island dress has profiled it: drop the mesh hand below the wrist and
     append the modelled one. Triangles are kept in place (collapsed), so no index range anyone stored moves. */
  function rebuild(r, dn) {
    if (!B.on || !r || !r.v || r.stride !== 16 || !r.D || r.bhands1216) return;
    const D = r.D, V = r.v, n = r.n, O = rig97Origins(D), K = D.H / 1.75;
    const isHand = b => b === 19 || b === 21 || (b >= 26 && b <= 55);
    const keep = new Uint8Array(n).fill(1), side = [[], []];
    const col = [[0, 0, 0, 0], [0, 0, 0, 0]], mcs = [new Map(), new Map()];
    for (let i = 0; i < n; i++) {
      const o = i * 16, b = Math.floor(V[o + 9] + .02);
      if (!isHand(b)) continue;
      const s = (b === 21 || b >= 41) ? 1 : 0, Oh = O[s ? 21 : 19], ob = O[b];
      const y = V[o + 1] + ob[1];
      if (y < Oh[1] + .006 * K || b >= 26) { keep[i] = 2; }
      /* the wrist band: what the new palm has to cover */
      if (y > Oh[1] - .004 * K && y < Oh[1] + .014 * K) side[s].push([V[o] + ob[0] - Oh[0], V[o + 2] + ob[2] - Oh[2]]);
      if (y < Oh[1] - .02 * K) { const c = col[s]; c[0] += V[o + 6]; c[1] += V[o + 7]; c[2] += V[o + 8]; c[3]++; const m = mcs[s]; m.set(V[o + 12], (m.get(V[o + 12]) || 0) + 1); }
    }
    if (!col[0][3] || !col[1][3]) return; /* no hands on this mesh (a gloved or partial body): leave it alone */
    /* every triangle touching the old hand goes (no draw call uses a range inside a body mesh: they all draw 0..n) */
    const outV = [];
    let cut = 0;
    for (let t = 0; t + 2 < n; t += 3) {
      if (keep[t] === 2 || keep[t + 1] === 2 || keep[t + 2] === 2) { cut++; continue; }
      for (let j = t * 16; j < (t + 3) * 16; j++) outV.push(V[j]);
    }
    /* a kept vertex blended toward a finger bone keeps only its own bone, or the new fingers would drag it */
    for (let o = 0; o < outV.length; o += 16) { const b2 = Math.floor(outV[o + 10] + .02); if (b2 >= 26 && b2 <= 55 && outV[o + 11] > 0) { outV[o + 10] = Math.floor(outV[o + 9] + .02); outV[o + 11] = 0; } }
    const N = (HU.res || 1) >= 1.2 ? 8 : (HU.res || 1) >= .8 ? 6 : 5;
    for (let s = 0; s < 2; s++) {
      const c = col[s], sk = [c[0] / c[3], c[1] / c[3], c[2] / c[3]], T = tones(sk);
      let mc = 0, best = -1; for (const [k, v] of mcs[s]) if (v > best) { best = v; mc = k; }
      /* the wrist: centre and half sizes of the band of forearm left above the cut */
      const P = side[s]; let wr = { cx: 0, cz: 0, rx: .019 * K, rz: .026 * K };
      if (P.length > 6) { let mx = 0, mz = 0; for (const q of P) { mx += q[0]; mz += q[1]; } mx /= P.length; mz /= P.length; let ax = 0, az = 0; for (const q of P) { ax = Math.max(ax, Math.abs(q[0] - mx)); az = Math.max(az, Math.abs(q[1] - mz)); }
        const sd = s ? 1 : -1; wr = { cx: clamp(-sd * mx, -.01 * K, .01 * K), cz: clamp(mz, -.01 * K, .01 * K), rx: clamp(ax, .013 * K, .028 * K), rz: clamp(az, .018 * K, .036 * K) }; }
      buildHand(outV, O, D, s, T, mc, wr, N);
    }
    r.v = new Float32Array(outV); r.n = outV.length / 16; r.bhands1216 = { cut, n0: n, n: r.n }; B.built++; B.info = r.bhands1216; B.n0 = (B.n0 || 0) + n; B.n1 = (B.n1 || 0) + r.n;
  }
  HH.on('buildHuman:filter', function (r, dn, age, ok) { try { rebuild(r, dn); } catch (e) { fail(e); } return r; }, { id: 'buildHuman@bodyhands1216', owner: 'claudeA', order: 950000 });

  /* ---------- the poses: per finger [knuckle, middle joint, end joint, spread]; thumb [flex, out from the palm, knuckle, tip].
     The thumb angles were solved so its tip lands where a real thumb's does: across the middle phalanges of the index and
     middle fingers in a fist or a point, over the far side of a handle in a grip, beside the index in a relaxed hand.
     The relaxed hang and the open spread follow Jessie's videos of a hand at the side and a hand opening (IMG_2375, IMG_2376):
     at rest the middle joints bend more than the knuckles, index straightest; opened, the fingers fan wide, the thumb far out. */
  const FP = {
    rest: [[.05, -.4, .55, .25], [.30, .55, .25, .05], [.36, .68, .30, .015], [.42, .78, .34, -.02], [.50, .85, .38, -.07]],
    talk: [[-.1, -.3, .4, .15], [.14, .20, .12, .07], [.18, .26, .15, .02], [.22, .32, .18, -.02], [.28, .38, .22, -.08]],
    /* Jessie's third video (v1.12.18): talking hands burst open, fingers fanned wide with a slight claw at the middle joints, thumb well out */
    spread: [[-.85, -.25, .25, .1], [.12, .24, .12, .32], [.08, .20, .10, .08], [.12, .24, .12, -.14], [.16, .28, .14, -.40]],
    tense: [[-.05, -.1, .8, .4], [.42, .55, .32, .03], [.48, .62, .36, .01], [.55, .70, .40, -.01], [.62, .78, .45, -.04]],
    grip: [[-.3, .25, 1.3, .9], [1.05, 1.25, .62, 0], [1.12, 1.32, .66, 0], [1.18, 1.38, .70, 0], [1.25, 1.42, .72, -.02]],
    fist: [[-.15, .2, 1.2, .8], [1.55, 1.85, 1.15, 0], [1.6, 1.88, 1.15, 0], [1.62, 1.9, 1.15, 0], [1.65, 1.9, 1.15, -.03]],
    point: [[-.05, .15, 1.2, .7], [.05, .06, .03, .04], [1.5, 1.78, 1.02, 0], [1.52, 1.8, 1.04, 0], [1.55, 1.8, 1.05, -.03]],
    open: [[-.8, -.2, .3, .05], [.04, .05, .03, .30], [.03, .05, .03, .08], [.04, .06, .03, -.12], [.06, .08, .04, -.36]],
    half: [[-.2, -.15, 1.0, .4], [.62, .75, .42, .02], [.68, .82, .46, 0], [.74, .88, .50, -.02], [.82, .95, .55, -.05]]
  };
  B.poses = FP;
  const rotAxis = (ax, a) => { const [x, y, z] = ax, c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c]; }; /* column-major 3x3 */
  const mul3 = (A, Bm) => { const o = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = A[r] * Bm[c * 3] + A[3 + r] * Bm[c * 3 + 1] + A[6 + r] * Bm[c * 3 + 2]; return o; };
  const setM = (o, R, t) => { o[0] = R[0]; o[1] = R[1]; o[2] = R[2]; o[3] = 0; o[4] = R[3]; o[5] = R[4]; o[6] = R[5]; o[7] = 0; o[8] = R[6]; o[9] = R[7]; o[10] = R[8]; o[11] = 0; o[12] = t[0]; o[13] = t[1]; o[14] = t[2]; o[15] = 1; return o; };
  const KS = [210, 300, 270, 240, 205]; /* spring stiffness per digit: index fastest, little last */
  const layCache = new WeakMap();
  function layOf(D) { let c = layCache.get(D); if (!c) { c = [layout(D, -1), layout(D, 1)]; layCache.set(D, c); } return c; }
  const oldWrite = rig97WriteFingers;
  rig97WriteFingers = function (L, D, o, t, dn, far) {
    if (!B.on) return oldWrite.apply(this, arguments);
    try {
      const LY = layOf(D), now = performance.now() / 1000, uid = dn && dn.uid != null ? dn.uid : null;
      for (let s = 0; s < 2; s++) {
        const sd = s ? 1 : -1, base = s ? 41 : 26, J = LY[s];
        const kind = far ? 'rest' : (rig97HandPose(o || {}, t, dn || {}, s).kind || 'rest'), tgt = FP[kind] || FP.rest;
        if (B.trace) B.trace[(uid ?? '?') + ':' + s] = kind;
        const vary = uid != null ? ((uid * 13 + s * 7) % 9) / 9 - .45 : 0;
        const goal = new Float32Array(20);
        for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) goal[f * 4 + k] = tgt[f][k];
        if (kind === 'talk') { /* gesture beats: each person on their own rhythm, hands out of step */
          const ph = (uid || 0) * 1.37 + s * 2.1, tt = t || now, sp = FP.spread;
          let g = .55 + .7 * Math.sin(tt * 1.6 + ph) + .45 * Math.sin(tt * 2.7 + ph * 1.9); g = g < 0 ? 0 : g > 1 ? 1 : g * g * (3 - 2 * g);
          for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) goal[f * 4 + k] += (sp[f][k] - goal[f * 4 + k]) * g; }
        if (kind === 'rest' || kind === 'talk') { const br = Math.sin((t || now) * .55 + (uid || 0) * .3 + s) * .03; for (let f = 1; f < 5; f++) { goal[f * 4] += .04 * vary + br; goal[f * 4 + 1] += br * .8; } }
        /* Baked performance targets keep the existing hand mesh, springs and distance limit. */
        const captured = !far && o && o.paleCaptureHands && o.paleCaptureHands[s];
        if (captured && captured.length === 20 && captured.every(Number.isFinite)) {
          const weight = o.paleCaptureWeight == null ? 1 : o.paleCaptureWeight;
          for (let i = 0; i < 20; i++) goal[i] += (captured[i] - goal[i]) * weight;
        }
        let a = goal;
        if (!far && uid != null) {
          const key = uid + ':' + s; let st = B.st.get(key);
          if (!st) { st = { a: goal.slice(), v: new Float32Array(20), t: now }; B.st.set(key, st); }
          const dt = now - st.t;
          if (dt > .5) { st.a.set(goal); st.v.fill(0); st.t = now; }
          else if (dt > 1e-4) { st.t = now; const h = Math.min(dt, .05);
            for (let i = 0; i < 20; i++) { const kk = KS[i >> 2], c = 2 * .62 * Math.sqrt(kk); st.v[i] += (kk * (goal[i] - st.a[i]) - c * st.v[i]) * h; st.a[i] += st.v[i] * h; } }
          st.seen = now; a = st.a;
        }
        /* fingers: flex about the joint's z (toward the palm), spread about x at the knuckle */
        for (let f = 1; f < 5; f++) for (let k = 0; k < 3; k++) {
          const i = base + f * 3 + k, q = J[f][k], p = k ? J[f][k - 1] : [0, 0, 0];
          hTRS(L[i], q[0] - p[0], q[1] - p[1], q[2] - p[2], k ? 0 : a[f * 4 + 3], 0, -sd * a[f * 4 + k]);
        }
        /* thumb: flex toward the palm's centre, abduct away from the palm, then the knuckle and tip bend the same way */
        const d = thumbDir(sd), g = nrm([-sd * .5, -.4, 1]), axF = nrm(crs(d, g)), axA = nrm(crs(d, [-sd, 0, 0]));
        for (let k = 0; k < 3; k++) {
          const i = base + k, q = J[0][k], p = k ? J[0][k - 1] : [0, 0, 0];
          const R = k ? rotAxis(axF, a[k + 1]) : mul3(rotAxis(axA, a[1]), rotAxis(axF, a[0]));
          setM(L[i], R, [q[0] - p[0], q[1] - p[1], q[2] - p[2]]);
        }
      }
      if (now - B.lastPrune > 10) { B.lastPrune = now; for (const [k, st] of B.st) if (now - (st.seen || 0) > 20) B.st.delete(k); }
    } catch (e) { fail(e); try { const LY = layOf(D); for (let s = 0; s < 2; s++) { const base = s ? 41 : 26; for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) { const q = LY[s][f][k], p = k ? LY[s][f][k - 1] : [0, 0, 0]; hTRS(L[base + f * 3 + k], q[0] - p[0], q[1] - p[1], q[2] - p[2], 0, 0, 0); } } } catch (_) {} }
  };
})();
/* ===================== [BODY HANDS v1.12.18] END ===================== */
