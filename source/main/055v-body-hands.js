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
   23 Dec 2026 (Jessie: "improve those hand animation too", "Not just motion but the way it looks", "make a more masculine version of
   my hand for playing as Mateo or male heir"): the tubes are replaced by a sculpted hand (055uz, tools/hands/bake-hand.py) in two
   versions, and the motion was rebuilt: Jessie's takes read with their fingers fanned the right way, their idle fingers under
   every quiet hand, talking in phrases, hands that open before they take hold, a wrist that gives, a runner's half-closed hands.
   Research and what is guessed: docs/HANDS.md.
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
  function scales(D) { const K = D.H / 1.75; const w = D.handW || clamp((D.faR || .045 * K) / (.045 * K), .82, 1.22); return { K, w, t: .94 + .06 * w }; }
  function thumbDir(sd) { return nrm([-sd * .34, -.80, -.50]); }
  /* offsets[f][k] from the wrist for each digit's three joints, plus the tip */
  function layout(D, sd) {
    const S = scales(D), K = S.K, out = [];
    { const d = thumbDir(sd); let p = [-sd * .006 * K, -.020 * K, -.021 * K * S.w]; const j = [p]; for (let k = 0; k < 3; k++) { p = add(p, d, PH[0][k] * K); j.push(p); } out.push(j); }
    for (let f = 1; f < 5; f++) { let p = [0, -KNY[f] * K, KNZ[f] * K * S.w]; const j = [p]; for (let k = 0; k < 3; k++) { p = [p[0], p[1] - PH[f][k] * K, p[2]]; j.push(p); } out.push(j); }
    return out;
  }
  B.layout = layout;
  /* 23 Dec 2026: the hand hung from a joint 3 cm below the real wrist (measured on four MakeHuman bodies: the arm is narrowest 4 to 5 cm
     above it, the palm already full at it), so every villager had a long, heavy wrist. The forearm ends where the wrist is; everything
     that counts from the elbow (ropes, bracelets, what the hand holds) comes up with it. */
  { const old = bodyDims; bodyDims = function (d, age) { const D = old.apply(this, arguments); if (B.on && D && !D.wrist1223) { D.wrist1223 = 1; if (D.fa > .1) D.fa -= .030 * D.H / 1.75; } return D; }; }
  /* the bone origins follow the layout, so the rig's fingers sit where the mesh's fingers are */
  { const old = rig97Origins; rig97Origins = function (D) { const O = old.apply(this, arguments); if (!B.on) return O;
      try { for (let s = 0; s < 2; s++) { const hand = s ? 21 : 19, base = s ? 41 : 26, sd = s ? 1 : -1, Oh = O[hand], J = layout(D, sd);
          for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) { const q = J[f][k]; O[base + f * 3 + k] = [Oh[0] + q[0], Oh[1] + q[1], Oh[2] + q[2]]; } } } catch (e) { fail(e); }
      return O; }; }

  /* ---------- the mesh ---------- */
  function tones(sk) {
    const Lm = .3 * sk[0] + .59 * sk[1] + .11 * sk[2], dark = clamp(1 - Lm / .62, 0, 1);
    return { sk, palm: lrp(sk, [.8, .6, .52], .1 + .24 * dark), crease: [sk[0] * .8, sk[1] * .72, sk[2] * .7], nail: lrp([sk[0] * 1.06, sk[1], sk[2] * 1.02], [.80, .56, .50], .20 + .14 * (1 - dark)), knuck: lrp(sk, [sk[0] * .8, sk[1] * .7, sk[2] * .68], .25 + .4 * dark), dark };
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
      const end = sm(.72, 1.02, t); /* the palm thins to the fingers' own depth at the knuckles, or its end reads as a slab */
      rx += (.0098 * K * S.t - rx) * end; if (t > 1) { rx *= .86; rz *= .97; }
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
        if (ca < 0) x -= .0035 * K * S.t * (-ca) * (1 - pz * pz) * sm(-.1, .3, t) * (1 - .8 * end); /* the back of the hand domes across the metacarpals */
        x += (then * .009 + hyp * .0045) * K * S.t; if (ca < 0 && t > .7) { /* a knuckle stands up on the back over each finger, with a dip between */
          let kn = 0; for (let f = 1; f < 5; f++) { const q = (z - KNZ[f] * K * S.w) / (.0052 * K * S.w); kn = Math.max(kn, Math.exp(-q * q)); }
          x -= .0026 * K * S.t * -ca * kn * sm(.7, .9, t) * (1 - .5 * sm(1, 1.07, t)); }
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
      if (f === 0) { seq.push([at(0, -.24 * L0), rd[0] * .3, b0, hand, .7]); seq.push([at(0, -.13 * L0), rd[0] * .72, b0, hand, .65]); seq.push([at(0, .1 * L0), rd[0] * .98, b0, hand, .55]); seq.push([at(0, .5 * L0), rd[0], b0, hand, .25]); seq.push([at(0, .85 * L0), rd[1] * 1.05, b0, b0 + 1, .3]); }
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

  /* ---------- the sculpted hand (tools/hands/bake-hand.py, docs/HANDS.md) ----------
     Jessie, 23 Dec 2026: "improve those hand animation too please", "Not just motion but the way it looks", "Also make a more
     masculine version of my hand for playing as Mateo or male heir". The tubes above stay as the fallback. */
  const TAPES = {};
  B.sexOf = dn => dn && dn.castId === 'orig.lisuna' ? 'f' : dn && dn.castId === 'pc.founder' ? 'm' : dn && typeof FAM !== 'undefined' && dn === FAM.dna && FAM.sex ? (FAM.sex === 'f' ? 'f' : 'm') : dn && dn.sex ? (dn.sex === 'f' ? 'f' : 'm') : ((dn && dn.frame) ?? .5) > .5 ? 'm' : 'f';
  B.tape = function (sex, lod) {
    const key = sex + lod; if (TAPES[key]) return TAPES[key];
    if (typeof HAND_MESH_DATA === 'undefined' || !HAND_MESH_DATA[sex]?.[lod]) return null;
    const d = HAND_MESH_DATA[sex][lod], bin = atob(d.d), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const n = d.n, dv = new DataView(u8.buffer); let o = 0; const T = { n, t: d.t, P: new Float32Array(n * 3), UV: null, F: new Uint16Array(d.t * 3), N: new Float32Array(n * 3), C: new Float32Array(n * 4), b: null, b2: null, w: new Float32Array(n) };
    for (let i = 0; i < n * 3; i++, o += 2) T.P[i] = dv.getInt16(o, true) * 1e-5;
    if (d.uv) { T.UV = new Uint16Array(n * 2); for (let i = 0; i < n * 2; i++, o += 2) T.UV[i] = dv.getUint16(o, true); }
    for (let i = 0; i < d.t * 3; i++, o += 2) T.F[i] = dv.getUint16(o, true);
    for (let i = 0; i < n * 3; i++, o++) T.N[i] = dv.getInt8(o) / 127;
    for (let i = 0; i < n * 4; i++, o++) T.C[i] = u8[o] / 255;
    T.b = u8.slice(o, o + n); o += n; T.b2 = u8.slice(o, o + n); o += n; for (let i = 0; i < n; i++, o++) T.w[i] = u8[o] / 255;
    return TAPES[key] = T;
  };
  const ORG = [[0, 0, 0], [0, 0, 0]]; { const j = layout({ H: 1.75, faR: .045 }, 1); for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) ORG.push(j[f][k]); }
  /* one hand in a body's own bind pose: each vertex scaled about its bone (length by height, palm breadth by frame), the wrist
     drawn to the size of that body's forearm. x is mirrored for the left hand. */
  B.place = function (T, D, side, wr) {
    const S = scales(D), K = S.K, sd = side ? 1 : -1, J = layout(D, sd), out = new Float32Array(T.n * 3), at = [0, 0, 0];
    const one = (i, b, w) => { const o = ORG[b], x = T.P[i * 3] - o[0], y = T.P[i * 3 + 1] - o[1], z = T.P[i * 3 + 2] - o[2], f = b < 2 ? 0 : 1, q = f ? J[((b - 2) / 3) | 0][(b - 2) % 3] : null;
      at[0] += w * (sd * x * K * S.t + (f ? q[0] : 0)); at[1] += w * (y * K + (f ? q[1] : 0)); at[2] += w * (z * K * (f ? S.t : S.w) + (f ? q[2] : 0)); };
    for (let i = 0; i < T.n; i++) {
      at[0] = at[1] = at[2] = 0; one(i, T.b[i], 1 - T.w[i]); if (T.w[i] > 0) one(i, T.b2[i], T.w[i]);
      const q = sm(-.042, -.002, T.P[i * 3 + 1]);
      if (q > 0) { at[0] += q * (T.P[i * 3] * sd / .0185 * wr.rx * 1.04 - sd * (wr.cx || 0) - at[0]); at[2] += q * (T.P[i * 3 + 2] / .026 * wr.rz * 1.04 + (wr.cz || 0) - at[2]); }
      out.set(at, i * 3);
    }
    return out;
  };
  /* the same skin, spelled once for vertices and once for the shaders that carry the height map */
  function skinAt(T, i, tn, c) {
    const pal = T.C[i * 4], dk = T.C[i * 4 + 1] * 2 - 1, nl = T.C[i * 4 + 2], rd = T.C[i * 4 + 3];
    for (let k = 0; k < 3; k++) { let v = tn.sk[k] + (tn.palm[k] - tn.sk[k]) * pal; v += (tn.crease[k] - v) * clamp(dk, 0, 1) * .6; v *= 1 + rd * [.05, -.09, -.08][k]; c[k] = v + (tn.nail[k] - v) * nl; }
    return c;
  }
  B.glsl = `vec3 handTone(vec3 s,vec3 m){float dk=clamp(1.-dot(s,vec3(.3,.59,.11))/.62,0.,1.),q=(m.r-.5)*2.,nl=smoothstep(.55,.72,m.b),rd=(1.-nl)*clamp(m.b/.46,0.,1.);
 vec3 c=q>0.?mix(s,mix(s,vec3(.8,.6,.52),.1+.24*dk),q):s*(1.+q*vec3(.42,.58,.62));c*=1.+rd*vec3(.05,-.09,-.08);
 vec3 a=mix(mix(s*vec3(1.06,1.,1.02),vec3(.80,.56,.50),.20+.14*(1.-dk)),vec3(.86,.78,.66),smoothstep(.84,.97,m.b)*(.40+.2*(1.-dk)));a*=1.+clamp(m.r-.5,-.5,.5)*vec3(.55,.75,.85);return mix(c,a,nl);}`;   // a nail's own tone: paler at the half moon, darker where it runs under the skin (tools/hands/bake-hand.py, nail_picture)
  B.glslBump = `vec3 handBump(sampler2D t,vec2 uv,vec3 n,vec3 p,float k){vec2 dx=dFdx(uv),dy=dFdy(uv);float h=texture2D(t,uv).g;float hx=texture2D(t,uv+dx).g-h,hy=texture2D(t,uv+dy).g-h;
 vec3 px=dFdx(p),py=dFdy(p),r1=cross(py,n),r2=cross(n,px);float d=dot(px,r1);return normalize(abs(d)*n-sign(d)*(hx*r1+hy*r2)*.0022*k);}`;
  /* one look at a texture that has just been filled: five places on it, all of them black? Whatever can't be read counts as good. */
  function isBlank(t) {
    const was = gl.getParameter(gl.FRAMEBUFFER_BINDING), f = gl.createFramebuffer(), q = new Uint8Array(4); let sum = 0, read = false;
    try { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) { read = true; for (const [x, y] of [[512, 512], [200, 300], [800, 300], [300, 800], [750, 750]]) { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); sum += q[0] + q[1] + q[2]; } } } catch (_) { read = false; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, was); gl.deleteFramebuffer(f); return read && sum < 15;
  }
  B.mapState = () => MAPS;
  /* the height map, for the close hands. Lazy: a phone that never shows one never loads it. */
  const MAPS = {};
  B.map = function (sex) {
    const m = MAPS[sex] || (MAPS[sex] = { tex: null, on: 0 }); if (m.on) return m.tex; m.on = 1;
    const lay = im => { try { const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const blank = !im.pressed16 && isBlank(t); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit);
      /* A phone short of memory can hand over a picture that decoded to nothing, and says no word about it: all black. This map darkens the skin where it is black, so the hands went nearly black and the rest of the
         body did not (Jessie, 24 Dec 2026: "the hands are like black"). Without a map a hand is only smoother: so a blank one is thrown away and asked for again, after four seconds, then eight, and at last once a minute. */
      if (blank) { gl.deleteTexture(t); m.blank = (m.blank || 0) + 1; setTimeout(() => { m.on = 0; }, Math.min(60000, 4000 * Math.pow(2, m.blank - 1))); return; } m.tex = t; } catch (e) { fail(e); } };
    ASTC1500.image('characters/hands/' + sex + '.jpg').then(lay, () => { m.err = 1; }); return null;   /* pressed where the chip reads that (000z): nothing to unpack, so never a blank one */
  };
  /* how much of a wrist's skin goes with the forearm, by height above the joint: the native arm's own measured weights */
  B.foreShare = y => sm(-.012, .020, y);
  /* into a native body's own vertices (non-indexed, 16 floats) */
  function sculpted(out, O, D, side, T, mc, wr, N, sex) {
    const M = B.tape(sex, N >= 8 ? 1 : 2); if (!M) return false;
    const P = B.place(M, D, side, wr), sd = side ? 1 : -1, base = side ? 41 : 26, hand = side ? 21 : 19, fore = side ? 20 : 18, Oh = O[hand], bone = b => b === 0 ? fore : b === 1 ? hand : base + b - 2, c = [0, 0, 0]; let l1 = 1;
    for (let t = 0; t < M.F.length; t += 3) for (let k = 0; k < 3; k++) {
      const i = M.F[t + (sd > 0 ? k : 2 - k)], ar = M.b[i] < 2 && M.b2[i] < 2, b = ar ? hand : bone(M.b[i]), w = ar ? B.foreShare(M.P[i * 3 + 1]) : M.w[i], b2 = w > .004 ? ar ? fore : bone(M.b2[i]) : b, o = O[b], q = O[b2], k1 = 1 - .14 * sm(.004, .018, M.P[i * 3 + 1]) /* the top slips under the forearm's skin */, x = P[i * 3] * k1 + Oh[0], y = P[i * 3 + 1] + Oh[1], z = P[i * 3 + 2] * k1 + Oh[2], y0 = M.P[i * 3 + 1], e = sm(-.034, .002, y0), g = sm(-.012, .006, y0); skinAt(M, i, T, c);
      /* over the last 3 cm the hand takes the forearm's colour and its roundness, so no line shows where they meet */
      if (e > 0) for (let q2 = 0; q2 < 3; q2++) c[q2] += (wr.col[q2] - c[q2]) * e;
      let nx = sd * M.N[i * 3], ny = M.N[i * 3 + 1], nz = M.N[i * 3 + 2]; if (g > 0) { const u = P[i * 3] / wr.rx / wr.rx, v = P[i * 3 + 2] / wr.rz / wr.rz, l = Math.hypot(u, v) || 1; nx += (u / l - nx) * g; ny *= 1 - g; nz += (v / l - nz) * g; l1 = Math.hypot(nx, ny, nz) || 1; nx /= l1; ny /= l1; nz /= l1; }
      out.push(x - o[0], y - o[1], z - o[2], nx, ny, nz, c[0], c[1], c[2], b, b2, w > .004 ? w : 0, mc, o[0] - q[0], o[1] - q[1], o[2] - q[2]);
    }
    return true;
  }
  B.build = buildHand; B.tones = tones; B.scales = scales; B.skinAt = skinAt;
  /* After the rig has skinned the body (order 32308) and island dress has profiled it: drop the mesh hand below the wrist and
     append the modelled one. Triangles are kept in place (collapsed), so no index range anyone stored moves. */
  function rebuild(r, dn) {
    if (!B.on || !r || !r.v || r.stride !== 16 || !r.D || r.bhands1216) return;
    const D = r.D, V = r.v, n = r.n, O = rig97Origins(D), K = D.H / 1.75;
    const isHand = b => b === 19 || b === 21 || (b >= 26 && b <= 55);
    const keep = new Uint8Array(n).fill(1), side = [[], []], arm = [[0, 0, 0, 0], [0, 0, 0, 0]];
    const col = [[0, 0, 0, 0], [0, 0, 0, 0]], mcs = [new Map(), new Map()];
    for (let i = 0; i < n; i++) {
      const o = i * 16, b = Math.floor(V[o + 9] + .02);
      if (!isHand(b) && b !== 18 && b !== 20) continue;
      const s = (b === 20 || b === 21 || b >= 41) ? 1 : 0, Oh = O[s ? 21 : 19], ob = O[b];
      const y = V[o + 1] + ob[1];
      if (isHand(b) || y < Oh[1] + .006 * K) keep[i] = 2;
      /* the wrist band: what the new palm has to cover */
      if (!isHand(b) && y > Oh[1] + .004 * K && y < Oh[1] + .030 * K) { side[s].push([V[o] + ob[0] - Oh[0], V[o + 2] + ob[2] - Oh[2]]); const c = arm[s]; c[0] += V[o + 6]; c[1] += V[o + 7]; c[2] += V[o + 8]; c[3]++; }
      if (isHand(b) && y < Oh[1] - .02 * K) { const c = col[s]; c[0] += V[o + 6]; c[1] += V[o + 7]; c[2] += V[o + 8]; c[3]++; const m = mcs[s]; m.set(V[o + 12], (m.get(V[o + 12]) || 0) + 1); }
    }
    if (!col[0][3] || !col[1][3]) return; /* no hands on this mesh (a gloved or partial body): leave it alone */
    /* the wrists: centre and half sizes of the band of forearm just above the cut */
    const WR = side.map((P, s) => { if (P.length < 7) return { cx: 0, cz: 0, rx: .019 * K, rz: .026 * K }; let mx = 0, mz = 0; for (const q of P) { mx += q[0]; mz += q[1]; } mx /= P.length; mz /= P.length; let ax = 0, az = 0; for (const q of P) { ax = Math.max(ax, Math.abs(q[0] - mx)); az = Math.max(az, Math.abs(q[1] - mz)); }
      return { cx: clamp((s ? -1 : 1) * mx, -.01 * K, .01 * K), cz: clamp(mz, -.01 * K, .01 * K), rx: clamp(ax, .013 * K, .028 * K), rz: clamp(az, .018 * K, .036 * K) }; });
    /* every triangle of the old hand goes (no draw call uses a range inside a body mesh: they all draw 0..n). One that crosses the cut
       is drawn in to the wrist, just inside the new hand, and bends with it: the arm used to end in a torn edge there */
    const outV = new Float32Array(n * 16), SH = B.foreShare(.006); let cut = 0, w0 = 0;   /* what is kept goes straight into place; only the new hands are gathered in a list (28 Dec 2026) */
    for (let t = 0; t + 2 < n; t += 3) {
      const low = (keep[t] === 2) + (keep[t + 1] === 2) + (keep[t + 2] === 2);
      if (low === 3) { cut++; continue; }
      for (let i = t; i < t + 3; i++) {
        const j = i * 16; if (keep[i] !== 2) { for (let q = 0; q < 16; q++) outV[w0++] = V[j + q]; continue; }
        const b = Math.floor(V[j + 9] + .02), s = b === 20 || b === 21 || b >= 41 ? 1 : 0, h = s ? 21 : 19, w = WR[s], mx = s ? -w.cx : w.cx, dx = V[j] + O[b][0] - O[h][0] - mx, dz = V[j + 2] + O[b][2] - O[h][2] - w.cz, k = Math.min(1, .93 / (Math.hypot(dx / w.rx, dz / w.rz) || 1));
        outV[w0++] = mx + dx * k; outV[w0++] = .006 * K; outV[w0++] = w.cz + dz * k; for (let q = 3; q < 9; q++) outV[w0++] = V[j + q]; outV[w0++] = h; outV[w0++] = h - 1; outV[w0++] = SH; outV[w0++] = V[j + 12]; outV[w0++] = O[h][0] - O[h - 1][0]; outV[w0++] = O[h][1] - O[h - 1][1]; outV[w0++] = O[h][2] - O[h - 1][2];
      }
    }
    /* a kept vertex blended toward a finger bone keeps only its own bone, or the new fingers would drag it */
    for (let o = 0; o < w0; o += 16) { const b2 = Math.floor(outV[o + 10] + .02); if (b2 >= 26 && b2 <= 55 && outV[o + 11] > 0) { outV[o + 10] = Math.floor(outV[o + 9] + .02); outV[o + 11] = 0; } }
    const N = (HU.res || 1) >= 1.2 ? 8 : (HU.res || 1) >= .8 ? 6 : 5, hands = [];
    for (let s = 0; s < 2; s++) {
      const c = col[s], sk = [c[0] / c[3], c[1] / c[3], c[2] / c[3]], T = tones(sk);
      let mc = 0, best = -1; for (const [k, v] of mcs[s]) if (v > best) { best = v; mc = k; }
      const wr = WR[s], a = arm[s]; wr.col = a[3] ? [a[0] / a[3], a[1] / a[3], a[2] / a[3]] : sk;
      if (!sculpted(hands, O, D, s, T, mc, wr, N, B.sexOf(dn))) buildHand(hands, O, D, s, T, mc, wr, N);
    }
    const all = new Float32Array(w0 + hands.length); all.set(outV.subarray(0, w0)); all.set(hands, w0); r.v = all; r.n = all.length / 16; r.bhands1216 = { cut, n0: n, n: r.n }; B.built++; B.info = r.bhands1216; B.n0 = (B.n0 || 0) + n; B.n1 = (B.n1 || 0) + r.n;
  }
  HH.on('buildHuman:filter', function (r, dn, age, ok) { try { rebuild(r, dn); } catch (e) { fail(e); } return r; }, { id: 'buildHuman@bodyhands1216', owner: 'claudeA', order: 950000 });

  /* ---------- the poses: per finger [knuckle, middle joint, end joint, spread]; thumb [flex, out from the palm, knuckle, tip].
     The thumb angles were solved so its tip lands where a real thumb's does: across the middle phalanges of the index and
     middle fingers in a fist or a point, over the far side of a handle in a grip, beside the index in a relaxed hand.
     The relaxed hang and the open spread follow Jessie's videos of a hand at the side and a hand opening (IMG_2375, IMG_2376):
     at rest the middle joints bend more than the knuckles, index straightest; opened, the fingers fan wide, the thumb far out.
     23 Dec 2026: the open thumb came down from 86 degrees off the index to 62 (docs/HANDS.md: a thumb reaches about 63), and
     the last row is new, made up for moments Jessie has not filmed. */
  const FP = {
    rest: [[.05, -.32, .42, .22], [.30, .52, .25, .05], [.36, .66, .32, .015], [.42, .78, .38, -.02], [.50, .85, .42, -.07]],
    talk: [[-.1, -.22, .3, .15], [.14, .24, .13, .08], [.20, .32, .18, .02], [.26, .42, .23, -.03], [.32, .48, .27, -.10]],
    /* Jessie's third video (v1.12.18): talking hands burst open, fingers fanned wide with a slight claw at the middle joints, thumb well out */
    spread: [[-.42, -.16, .06, -.08], [.12, .26, .14, .30], [.08, .22, .12, .06], [.12, .26, .14, -.15], [.18, .30, .16, -.38]],
    tense: [[-.05, -.1, .8, .4], [.42, .62, .36, .03], [.48, .70, .40, .01], [.55, .78, .44, -.01], [.62, .84, .48, -.04]],
    grip: [[-.3, .25, 1.3, .9], [1.05, 1.25, .62, 0], [1.12, 1.32, .66, 0], [1.18, 1.38, .70, 0], [1.25, 1.42, .72, -.02]],
    fist: [[-.15, .2, 1.2, .8], [1.52, 1.76, .98, 0], [1.55, 1.80, .98, 0], [1.57, 1.82, .98, 0], [1.60, 1.82, .98, -.03]],
    point: [[-.05, .15, 1.2, .7], [.05, .06, .03, .04], [1.42, 1.66, .92, 0], [1.46, 1.72, .94, 0], [1.50, 1.74, .95, -.03]],
    open: [[-.42, -.14, .02, -.06], [.04, .05, .03, .28], [.03, .05, .03, .06], [.04, .06, .03, -.13], [.06, .08, .04, -.34]],
    half: [[-.2, -.15, 1.0, .4], [.62, .75, .42, .02], [.68, .82, .46, 0], [.74, .88, .50, -.02], [.82, .95, .55, -.05]],
    limp: [[.02, -.24, .30, .16], [.42, .58, .30, .03], [.46, .68, .34, .01], [.52, .78, .38, -.01], [.60, .84, .42, -.05]],
    run: [[-.02, .02, .72, .38], [.66, .98, .50, .02], [.72, 1.06, .54, 0], [.78, 1.12, .56, -.01], [.84, 1.14, .58, -.04]],
    cup: [[-.30, .12, .26, .18], [.34, .42, .24, .14], [.38, .48, .27, .03], [.42, .52, .29, -.07], [.46, .54, .30, -.20]],
    clasp: [[-.26, .34, .62, .40], [.74, .92, .50, .06], [.80, 1.0, .54, .01], [.84, 1.04, .56, -.03], [.88, 1.04, .56, -.10]],
    claw: [[-.24, .10, .58, .46], [.40, .98, .62, .16], [.40, 1.04, .66, .04], [.44, 1.04, .66, -.08], [.50, .98, .62, -.22]],
    /* a hand on rock (after photographs Jessie took of their own arms reaching, 24 Dec 2026): fingers apart and hooked at the middle joints, thumb out to the side */
    reach: [[-.44, -.18, .22, .30], [.10, .66, .44, .34], [.14, .62, .42, .08], [.18, .66, .44, -.17], [.26, .70, .46, -.42]],
    flat: [[-.20, -.06, .10, .04], [.14, .14, .08, .06], [.14, .16, .09, .01], [.16, .18, .10, -.04], [.20, .20, .12, -.11]],
    pinch: [[-.02, .44, .50, .34], [.72, .82, .44, .02], [.76, .86, .46, 0], [.62, .74, .38, -.05], [.54, .64, .34, -.14]],
    hook: [[-.10, -.08, .50, .26], [.34, 1.36, .74, .01], [.36, 1.42, .78, 0], [.40, 1.42, .78, -.01], [.46, 1.38, .74, -.03]]
  };
  B.poses = FP;
  for (const k in FP) if (!RIG104_HANDS[k]) RIG104_HANDS[k] = [FP[k][2][0], FP[k][2][1], FP[k][2][2]];   /* the far mitten, and hand104 accepts the new names */

  /* ---------- Jessie's captured fingers, put right ----------
     The takes were measured from the wrist to each knuckle, so their spread is the fan of the palm's bones, not of the fingers, and
     it reached the rig with its sign turned: every captured hand squeezed its fingers together where Jessie's fan. The thumb's two
     angles carried the same fixed offset. Bends were measured bone to bone and stand. The spread is given back from how open the
     hand is: fingers fan as they straighten and close up as they bend. The end joint, the noisiest track, is held near its middle
     joint (a finger cannot bend one far without the other). */
  const FAN = [0, .19, .035, -.10, -.25];
  function captured(src, dst) {
    dst[0] = clamp(src[0] - .24, -.42, .7); dst[1] = clamp((src[1] - .29) * .9, -.3, .5); dst[2] = clamp(src[2], -.15, 1.3); dst[3] = clamp(src[3], -.15, 1.1);
    for (let f = 1; f < 5; f++) { const o = f * 4, a = clamp(src[o], -.2, 1.62), b = clamp(src[o + 1], 0, 1.86), e = clamp(src[o + 2], 0, 1.2), u = clamp(1 - (a + b * .5) / 1.35, 0, 1);
      dst[o] = a; dst[o + 1] = b; dst[o + 2] = e * .45 + b * .60 * .55; dst[o + 3] = FAN[f] * u * (.45 + .55 * u); }
    return dst;
  }
  B.captured = captured;
  /* a take played as living fingers: how far the hand is, at this moment, from that take's own average */
  const TAKES = {}, RAW = new Float32Array(20), CAP = new Float32Array(20);
  B.take = function (name, side, t, dst) {
    let k = TAKES[name]; if (k === undefined) { const C = typeof PALE_CAPTURE_DATA !== 'undefined' && PALE_CAPTURE_DATA.clips[name]; k = null;
      if (C) { const at = PALE_CAPTURE_DATA.keys, n = C.frames.length; k = { n, fps: C.fps || 15, d: [], mean: [] }; for (let s = 0; s < 2; s++) { const o = at.indexOf((s ? 'right' : 'left') + '0'), d = new Float32Array(n * 20), m = new Float32Array(20);
        for (let i = 0; i < n; i++) { for (let j = 0; j < 20; j++) RAW[j] = C.frames[i][o + j]; captured(RAW, CAP); d.set(CAP, i * 20); for (let j = 0; j < 20; j++) m[j] += CAP[j] / n; } k.d.push(d); k.mean.push(m); } }
      TAKES[name] = k; }
    if (!k) return null;
    /* there and back, so a loop never jumps; a cubic through the samples, since 15 a second is coarse for a finger */
    const span = k.n - 1; let x = (t * k.fps) % (span * 2); if (x < 0) x += span * 2; if (x > span) x = span * 2 - x;
    const i = Math.min(span - 1, x | 0), u = x - i, a = Math.max(0, i - 1) * 20, b = i * 20, c = (i + 1) * 20, e = Math.min(span, i + 2) * 20, d = k.d[side];
    for (let j = 0; j < 20; j++) { const p0 = d[a + j], p1 = d[b + j], p2 = d[c + j], p3 = d[e + j]; dst[j] = p1 + .5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); }
    return k.mean[side];
  };

  const KS = [210, 300, 270, 240, 205]; /* spring stiffness per digit: index fastest, little last */
  const layCache = new WeakMap();
  function layOf(D) { let c = layCache.get(D); if (!c) { c = [layout(D, -1), layout(D, 1)]; layCache.set(D, c); } return c; }
  /* the thumb's two hinges, once per side; rotations written straight into the bone (nothing new per frame) */
  const AX = [-1, 1].map(sd => { const d = thumbDir(sd); return { F: nrm(crs(d, nrm([-sd * .5, -.4, 1]))), A: nrm(crs(d, [-sd, 0, 0])) }; });
  const R1 = new Float64Array(9), R2 = new Float64Array(9), LIVE = new Float32Array(20), GOAL = new Float32Array(20);
  function rotTo(o, ax, a) { const x = ax[0], y = ax[1], z = ax[2], c = Math.cos(a), s = Math.sin(a), t = 1 - c; o[0] = t * x * x + c; o[1] = t * x * y + s * z; o[2] = t * x * z - s * y; o[3] = t * x * y - s * z; o[4] = t * y * y + c; o[5] = t * y * z + s * x; o[6] = t * x * z + s * y; o[7] = t * y * z - s * x; o[8] = t * z * z + c; }
  function bone3(m, R, S, x, y, z) { for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m[c * 4 + r] = S ? R[r] * S[c * 3] + R[3 + r] * S[c * 3 + 1] + R[6 + r] * S[c * 3 + 2] : R[c * 3 + r]; m[3] = m[7] = m[11] = 0; m[12] = x; m[13] = y; m[14] = z; m[15] = 1; }
  const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, ez = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* A talking hand works in phrases (Kendon): it gets ready, makes its stroke, holds it, and lets go. One phrase after another, each a
     different shape and length, both hands on the same phrase with one of them leading. */
  const SAYS = ['spread', 'spread', 'pinch', 'cup', 'flat', 'spread', 'half', 'open'];
  function phrase(goal, uid, s, t) {
    const T = 2.7, seed = (uid % 97) * 1.37, q = t / T + seed, i = Math.floor(q), h = hash(i + uid * .31), lead = hash(uid * 3.3) > .35 ? 1 : 0, u = (q - i) * T - (s === lead ? 0 : .07);
    const quiet = h < .16 || s !== lead && hash(i * 1.7 + uid) < .38, a = .15 + h * .35, stroke = .20 + hash(i + 5.1) * .12, hold = .35 + hash(i + 9.4) * .75, end = a + .22 + stroke + hold;
    const sh = FP[SAYS[(hash(i * 2.3 + uid * .7) * SAYS.length) | 0]], ready = ez((u - a) / .22) * (1 - ez((u - a - .22) / stroke)), k = quiet ? .22 * ez((u - a) / .5) * (1 - ez((u - end) / .6)) : ez((u - a - .22) / stroke) * (1 - ez((u - end) / .62));
    for (let f = 0; f < 5; f++) for (let j = 0; j < 4; j++) { const o = f * 4 + j; goal[o] += (sh[f][j] - goal[o]) * k * (s === lead ? 1 : .8); if (f && j < 2) goal[o] += ready * .16; }
    return k;
  }
  /* twenty numbers written into the finger bones as they are: no spring, no life of its own, no mending of a recording. For whoever sets a hand by hand (the studio, 06e-hands). side: 0 left, 1 right */
  B.put = function (L, D, side, a) { const sd = side ? 1 : -1, base = side ? 41 : 26, J = layOf(D)[side], X = AX[side];
    for (let f = 1; f < 5; f++) { const g = f * 4, fan = a[g + 3] * (1 - ez((a[g] - .5) / .9)); for (let k = 0; k < 3; k++) { const q = J[f][k], i = base + f * 3 + k; if (k) { const p = J[f][k - 1]; hTRS(L[i], q[0] - p[0], q[1] - p[1], q[2] - p[2], 0, 0, -sd * a[g + k]); } else hTRS(L[i], q[0], q[1], q[2], fan, 0, -sd * a[g]); } }
    rotTo(R1, X.A, a[1]); rotTo(R2, X.F, a[0]); bone3(L[base], R1, R2, J[0][0][0], J[0][0][1], J[0][0][2]);
    for (let k = 1; k < 3; k++) { const q = J[0][k], p = J[0][k - 1]; rotTo(R1, X.F, a[k + 1]); bone3(L[base + k], R1, null, q[0] - p[0], q[1] - p[1], q[2] - p[2]); } };
  const newState = () => ({ a: new Float32Array(20), v: new Float32Array(20), t: 0, seen: 0, kind: '', at: 0, wf: 0, pitch: 0, om: 0, on: false });
  const oldWrite = rig97WriteFingers;
  rig97WriteFingers = function (L, D, o, t, dn, far) {
    if (!B.on) return oldWrite.apply(this, arguments);
    try {
      o = o || {}; const LY = layOf(D), now = performance.now() / 1000, uid = dn && dn.uid != null ? dn.uid : null, un = +uid || 0; let pair = null;
      if (!far && uid != null) { pair = B.st.get(uid); if (!pair) { pair = [newState(), newState()]; B.st.set(uid, pair); } }
      const pace = o.fight || o.pose117 ? 0 : clamp(((o.spd || 0) - 2.6) / 1.6, 0, 1), red = typeof S !== 'undefined' && S.reduce ? .4 : 1;
      for (let s = 0; s < 2; s++) {
        const sd = s ? 1 : -1, base = s ? 41 : 26, J = LY[s], own = s ? o.handR16 : o.handL16, st = pair && pair[s];
        const kind = far ? 'rest' : own && FP[own] ? own : (rig97HandPose(o, t, dn || {}, s).kind || 'rest'), tgt = FP[kind] || FP.rest, loose = kind === 'rest' || kind === 'talk' || kind === 'limp';
        if (B.trace) B.trace[(uid ?? '?') + ':' + s] = kind;
        const vary = uid != null ? ((un * 13 + s * 7) % 9) / 9 - .45 : 0, goal = GOAL;
        for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) goal[f * 4 + k] = tgt[f][k];
        if (!far) {
          if (kind === 'talk') phrase(goal, un, s, t || now);
          if (kind === 'rest' && pace) for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) goal[f * 4 + k] += (FP.run[f][k] - goal[f * 4 + k]) * pace;   /* a runner's hands half close */
          if (loose) { /* Jessie's own idle fingers (IMG_2510, IMG_2511) under every quiet hand, each person at a different moment of the take */
            const mean = B.take(kind === 'talk' ? 'grin' : o.take16 || 'watch', s, (t || now) * .8 + (un % 53) * 1.9, LIVE), w = (kind === 'talk' ? .8 : o.take16 ? o.takeW16 : 1) * (1 - pace) * red;
            if (mean) for (let i = 0; i < 20; i++) goal[i] += (LIVE[i] - mean[i]) * w;
            for (let f = 1; f < 5; f++) goal[f * 4] += .05 * vary; }
          else if (o.take16) { const mean = B.take(o.take16, s, (t || now) + (un % 53) * 1.9, LIVE), w = (o.takeW16 == null ? .7 : o.takeW16) * red; if (mean) for (let i = 0; i < 20; i++) goal[i] += (LIVE[i] - mean[i]) * w; }   /* the pose's own shape, moved by the clip it names (055zzzzw) */
          const cap = o.paleCaptureHands && o.paleCaptureHands[s];
          if (cap && cap.length === 20 && cap.every(Number.isFinite)) { const w = o.paleCaptureWeight == null ? 1 : o.paleCaptureWeight; captured(cap, CAP); for (let i = 0; i < 20; i++) goal[i] += (CAP[i] - goal[i]) * w; }
        }
        let a = goal, flex = 0;
        if (st) {
          const dt = now - st.t, fresh = !st.on || dt > .5 || dt < 0;
          if (st.kind !== kind) { const from = st.kind; st.kind = kind; st.at = fresh || !(from === 'rest' || from === 'talk' || from === 'limp' || from === 'open') ? -9 : now; }
          /* a hand opens before it takes hold, wider than the thing, and closes in the last third (Jeannerod): not for a fist, which must be quick */
          const since = now - st.at; if (since < .3 && (kind === 'grip' || kind === 'cup' || kind === 'clasp' || kind === 'claw' || kind === 'pinch' || kind === 'hook')) { const k = 1 - ez((since - .10) / .16); for (let f = 0; f < 5; f++) for (let j = 0; j < 4; j++) goal[f * 4 + j] += (FP.open[f][j] * .7 + tgt[f][j] * .12 - goal[f * 4 + j]) * k; }
          /* fear, cold and hard effort shake the fingers (8 to 10 a second), each a little apart */
          const shake = (kind === 'tense' ? .022 : 0) + (o.shiver16 || 0) * .05; if (shake) for (let f = 1; f < 5; f++) { const q = Math.sin(now * 56 + f * 1.3 + s * 2 + un) * Math.sin(now * 13.7 + f + un) * shake * red; goal[f * 4] += q; goal[f * 4 + 1] += q * 1.4; }
          /* the arm's swing drags the loose hand behind it */
          const A1 = L[s ? 5 : 3], A2 = L[s ? 6 : 4], pitch = Math.atan2(A1[6], A1[5]) + Math.atan2(A2[6], A2[5]);
          if (fresh) { st.pitch = pitch; st.om = 0; } else if (dt > 1e-4) { const w = clamp((pitch - st.pitch) / Math.max(dt, .008), -9, 9); st.pitch = pitch; st.om += (w - st.om) * Math.min(1, dt * 12); }
          if (loose) for (let f = 1; f < 5; f++) { goal[f * 4 + 3] += clamp(-st.om * .014, -.09, .09) * red; goal[f * 4] += Math.abs(st.om) * .012 * red; }
          /* the wrist: it hangs a little bent, and gives with the arm. As it bends back the fingers curl, as it drops they open (tenodesis) */
          const want = o.wrist16 ? o.wrist16[s] : loose && !o.fight ? (kind === 'talk' ? -.16 : .13 + Math.sin((t || now) * .6 + un + s) * .03 - pace * .1) : 0;
          if (fresh) st.wf = want; else st.wf += (want - st.wf) * Math.min(1, dt * 7); flex = st.wf;
          if (loose) for (let f = 1; f < 5; f++) { goal[f * 4] -= flex * .35; goal[f * 4 + 1] -= flex * .45; }
          if (fresh) { st.a.set(goal); st.v.fill(0); st.on = true; st.t = now; }
          else if (dt > 1e-4) { st.t = now; let h = Math.min(dt, .05); const n = h > .024 ? 2 : 1; h /= n; for (let r = 0; r < n; r++) for (let i = 0; i < 20; i++) { const kk = KS[i >> 2], c = 2 * .72 * Math.sqrt(kk); st.v[i] += (kk * (goal[i] - st.a[i]) - c * st.v[i]) * h; st.a[i] += st.v[i] * h; } }
          st.seen = now; a = st.a;
        }
        if (flex) { const m = L[s ? 21 : 19], c = Math.cos(flex), z = -sd * Math.sin(flex); for (let r = 0; r < 3; r++) { const p = m[r], q = m[4 + r]; m[r] = c * p + z * q; m[4 + r] = c * q - z * p; } }
        /* fingers: flex about the joint's z (toward the palm), spread about x at the knuckle; a bent finger cannot spread */
        for (let f = 1; f < 5; f++) { const kn = clamp(a[f * 4], -.35, 1.62), fan = a[f * 4 + 3] * (1 - ez((kn - .5) / .9));
          for (let k = 0; k < 3; k++) { const i = base + f * 3 + k, q = J[f][k], b = k ? clamp(a[f * 4 + k], -.06, k === 1 ? 1.9 : 1.25) : kn; if (k) { const p = J[f][k - 1]; hTRS(L[i], q[0] - p[0], q[1] - p[1], q[2] - p[2], 0, 0, -sd * b); } else hTRS(L[i], q[0], q[1], q[2], fan, 0, -sd * b); } }
        /* thumb: flex toward the palm's centre, abduct away from the palm, then the knuckle and tip bend the same way */
        const X = AX[s]; rotTo(R1, X.A, a[1]); rotTo(R2, X.F, Math.max(-.46, a[0])); bone3(L[base], R1, R2, J[0][0][0], J[0][0][1], J[0][0][2]);
        for (let k = 1; k < 3; k++) { const q = J[0][k], p = J[0][k - 1]; rotTo(R1, X.F, a[k + 1]); bone3(L[base + k], R1, null, q[0] - p[0], q[1] - p[1], q[2] - p[2]); }
      }
      if (now - B.lastPrune > 10) { B.lastPrune = now; for (const [k, st] of B.st) if (now - (st[0].seen || 0) > 20) B.st.delete(k); }
    } catch (e) { fail(e); try { const LY = layOf(D); for (let s = 0; s < 2; s++) { const base = s ? 41 : 26; for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) { const q = LY[s][f][k], p = k ? LY[s][f][k - 1] : [0, 0, 0]; hTRS(L[base + f * 3 + k], q[0] - p[0], q[1] - p[1], q[2] - p[2], 0, 0, 0); } } } catch (_) {} }
  };
})();
/* ===================== [BODY HANDS v1.12.18] END ===================== */
