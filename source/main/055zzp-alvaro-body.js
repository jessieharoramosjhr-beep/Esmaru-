/* Álvaro's body follows his food (ALVARO_BODY). Jessie, 15 Dec: "make sure this applies to Álvaro too", "use the max fat
   for Álvaro too, make sure to make into between states", "smooth out any abs if the players have a gut".
   What it does: Álvaro is drawn from his own sculpted mesh (055zt), so BODYCOMP16 (055zzi) and the supplied bodies
   (055zzh) never touched him and hunger changed only his stamina and voice. Now, once a night (when HUNGER16 weighs
   him, 055zzj), his mesh takes the shape his body has become:
   - the shape comes from the same model as everyone else: two MakeHuman bodies built from copies of his DNA, one at the
     fat and muscle his sculpt stands for (recorded the first time he is seen, d.alvBase16) and one as he is now. The
     copies carry no cast id, so they get men's belly-first fat, the famine scar, starvation, muscle (055zzi) and the
     man1 → man1fat max-weight sculpt Jessie supplied (055zzh), every state in between;
   - the change is measured as girth around each bone (torso, upper arms, forearms, thighs, shins), in bins along the
     bone and around it, so a belly grows forward and a starved arm thins all round. Each of his vertices is moved
     by that ratio around his own bones, blended by his skin weights so no seam opens. Head, hands and feet stay;
   - normals follow the new surface; his arms (first person) and his supplied outfit move with him. The outfit is
     stretched when he is bigger than it was made for, and hangs halfway when he is thinner (it does not shrink);
   - with a gut (men from about 20% body fat, 055zzj's stages), the normal map's abs fade on the belly (uGut in 055zt).
   Why this way: no offline baker or new data file, his sculpt keeps its own detail, and all the body science stays
   in one place (docs/BODY-SHAPE.md). It runs only when his signature changes (a night, a load), never per frame.
   His new model (055zzz7l, Jessie, 26 Dec: "Fix his body model (s) to fit that photo realism") gets more than girth. Its own
   maker (tools/people/anatomy.py, `states`) also shapes him fat (soft belly and breasts that sink, folds at the flanks, the
   muscles gone under it), starved (ribs, collar bones, blades and hip bones stand out, belly and thighs hollow, the muscles
   like strings) and strong (fuller, still lean). Each comes as small steps a point, and layers() lays as much of each over
   him as his fat, his hunger and his muscle ask for: once, when his shape changes, never per frame; drape() takes his clothes along. `relief` tells the skin
   how strongly muscle, bone and veins stand out in its picture (0 fat, 1 as made, 1.6 starved).
   Sources: docs/research/BODY-ANATOMY.md; docs/BODY-SHAPE.md §4–7 (regional fat, Forbes, famine, abs thresholds [S weak]). Owner claude1. */
const ALVARO_BODY = (() => {
  const api = { on: true, built: 0, sig: '', stats: null, err: null, base: null, relief: 1, mix: [0, 0, 0] };
  const NT = 12, NA = 16;
  /* segments: Álvaro's bone pair (rig97 origins) and the MakeHuman joints; side L is the rig's -x (bones 3,4,7,8) */
  const SEG = [
    { k: 'torso', a: [0, 13], mj: ['hip', 'neck'], mb: [0, 1] },
    { k: 'uarmL', a: [3, 4], mj: ['shL', 'elL'], mb: [3] }, { k: 'farmL', a: [4, 19], mj: ['elL', 'wrL'], mb: [4] },
    { k: 'uarmR', a: [5, 6], mj: ['shR', 'elR'], mb: [5] }, { k: 'farmR', a: [6, 21], mj: ['elR', 'wrR'], mb: [6] },
    { k: 'thighL', a: [7, 8], mj: ['hpL', 'knL'], mb: [7] }, { k: 'shinL', a: [8, 22], mj: ['knL', 'anL'], mb: [8] },
    { k: 'thighR', a: [9, 10], mj: ['hpR', 'knR'], mb: [9] }, { k: 'shinR', a: [10, 24], mj: ['knR', 'anR'], mb: [10] },
  ];
  /* Álvaro's rig bones → segment (−1: stays as sculpted) */
  const SEG_OF = new Int8Array(64).fill(-1);
  for (const b of [0, 1, 11, 12, 13, 16, 17]) SEG_OF[b] = 0;
  SEG_OF[3] = 1; SEG_OF[4] = 2; SEG_OF[18] = 2; SEG_OF[5] = 3; SEG_OF[6] = 4; SEG_OF[20] = 4;
  SEG_OF[7] = 5; SEG_OF[8] = 6; SEG_OF[9] = 7; SEG_OF[10] = 8;
  const K = new Float32Array(SEG.length * NT * NA); /* girth ratio per segment, bin along, bin around */
  const KM = new Float32Array(SEG.length * NT * NA); /* the outfit's ratio */
  const Z3 = [0, 0, 0];
  const sstep = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const isFounderDNA = d => !!d && d.castId === 'pc.founder';

  /* a segment's frame: origin, unit axis, length, and the forward reference (world +z) made square to the axis */
  function frame(a0, a1) {
    let ux = a1[0] - a0[0], uy = a1[1] - a0[1], uz = a1[2] - a0[2]; const L = Math.hypot(ux, uy, uz) || 1; ux /= L; uy /= L; uz /= L;
    let ex = -uz * ux, ey = -uz * uy, ez = 1 - uz * uz; const el = Math.hypot(ex, ey, ez) || 1; ex /= el; ey /= el; ez /= el;
    return { o: a0, u: [ux, uy, uz], L, e1: [ex, ey, ez], e2: [uy * ez - uz * ey, uz * ex - ux * ez, ux * ey - uy * ex] };
  }
  /* where a point sits on a segment: t along (0..1), angle bin coordinate, radius */
  const W3 = new Float32Array(3);
  function cyl(F, x, y, z) {
    const dx = x - F.o[0], dy = y - F.o[1], dz = z - F.o[2], a = dx * F.u[0] + dy * F.u[1] + dz * F.u[2];
    const qx = dx - a * F.u[0], qy = dy - a * F.u[1], qz = dz - a * F.u[2];
    W3[0] = a / F.L; W3[1] = Math.atan2(qx * F.e2[0] + qy * F.e2[1] + qz * F.e2[2], qx * F.e1[0] + qy * F.e1[1] + qz * F.e1[2]); W3[2] = Math.hypot(qx, qy, qz);
    return W3;
  }
  /* MakeHuman, turned into the game's orientation (x and z flip, as mhbBuild draws it) */
  function mhJoints(S) {
    const J = S.J, g = k => [-J[k][0], J[k][1], -J[k][2]], hip = [-(J.hpL[0] + J.hpR[0]) / 2, (J.hpL[1] + J.hpR[1]) / 2, -(J.hpL[2] + J.hpR[2]) / 2];
    const out = { hip }; for (const k of ['neck', 'shL', 'elL', 'wrL', 'hpL', 'knL', 'anL', 'shR', 'elR', 'wrR', 'hpR', 'knR', 'anR']) out[k] = g(k);
    return out;
  }
  /* mean radius per bin for one MakeHuman shape */
  function radii(S, swapLR, out, cnt) {
    out.fill(0); cnt.fill(0); const J = mhJoints(S), P = S.P, n = MB.n, BN = MB.bone;
    const F = SEG.map(s => { let [j0, j1] = s.mj; if (swapLR) { j0 = j0.replace(/L$|R$/, m => m === 'L' ? 'R' : 'L'); j1 = j1.replace(/L$|R$/, m => m === 'L' ? 'R' : 'L'); } return frame(J[j0], J[j1]); });
    const segOfBone = new Int8Array(11).fill(-1); SEG.forEach((s, i) => { for (const b of s.mb) segOfBone[b] = i; });
    for (let i = 0; i < n; i++) {
      const si = segOfBone[BN[i]]; if (si < 0) continue;
      const c = cyl(F[si], -P[i * 3], P[i * 3 + 1], -P[i * 3 + 2]); if (c[0] < -.15 || c[0] > 1.15) continue;
      const ti = Math.max(0, Math.min(NT - 1, Math.floor(c[0] * NT))), ai = Math.floor((c[1] + Math.PI) / (2 * Math.PI) * NA) % NA, b = (si * NT + ti) * NA + ai;
      out[b] += c[2]; cnt[b]++;
    }
    for (let b = 0; b < out.length; b++) if (cnt[b]) out[b] /= cnt[b];
  }
  /* ratio now / base, gaps filled from the segment's mean, then softened (wrapping around) */
  function ratios(R0, C0, R1, C1, dst, tmp) {
    for (let s = 0; s < SEG.length; s++) {
      let sum = 0, m = 0; const o = s * NT * NA;
      for (let b = 0; b < NT * NA; b++) if (C0[o + b] > 1 && C1[o + b] > 1 && R0[o + b] > 1e-5) { sum += R1[o + b] / R0[o + b]; m++; }
      const mean = m ? sum / m : 1;
      for (let b = 0; b < NT * NA; b++) dst[o + b] = C0[o + b] > 1 && C1[o + b] > 1 && R0[o + b] > 1e-5 ? R1[o + b] / R0[o + b] : mean;
      for (let pass = 0; pass < 2; pass++) {
        for (let t = 0; t < NT; t++) for (let a = 0; a < NA; a++) { let v = 0, w = 0;
          for (let dt = -1; dt <= 1; dt++) { const tt = t + dt; if (tt < 0 || tt >= NT) continue; for (let da = -1; da <= 1; da++) { const q = (dt || da) ? 1 : 2; v += dst[o + tt * NA + (a + da + NA) % NA] * q; w += q; } }
          tmp[t * NA + a] = v / w; }
        for (let b = 0; b < NT * NA; b++) dst[o + b] = Math.max(.55, Math.min(1.9, tmp[b]));
      }
    }
  }
  function kAt(Kt, s, t, ang) {
    const ft = Math.max(0, Math.min(NT - 1.001, t * NT - .5)), fa = ((ang + Math.PI) / (2 * Math.PI) * NA - .5 + NA) % NA;
    const t0 = Math.floor(ft), a0 = Math.floor(fa), wt = ft - t0, wa = fa - a0, t1 = Math.min(NT - 1, t0 + 1), a1 = (a0 + 1) % NA, o = s * NT * NA;
    return (Kt[o + t0 * NA + a0] * (1 - wa) + Kt[o + t0 * NA + a1] * wa) * (1 - wt) + (Kt[o + t1 * NA + a0] * (1 - wa) + Kt[o + t1 * NA + a1] * wa) * wt;
  }

  /* his own vertices: 25 floats (aP0..aP3 at 0,3,6,9; normal 12; uv 15; joints 17; weights 21), outfit 26 */
  const ORIG = {}, WORK = {}, WELD = {};
  function weld(src, stride) {
    const n = src.length / stride, id = new Int32Array(n), map = new Map(); let g = 0;
    for (let i = 0; i < n; i++) { const o = i * stride, b = Math.round(src[o + 17]), O = ALVARO_MESH.meta.origins[b] || [0, 0, 0];
      const key = Math.round((src[o] + O[0]) * 2e4) + ',' + Math.round((src[o + 1] + O[1]) * 2e4) + ',' + Math.round((src[o + 2] + O[2]) * 2e4);
      let v = map.get(key); if (v === undefined) { v = g++; map.set(key, v); } id[i] = v; }
    return { id, g, n0: new Float32Array(g * 3), n1: new Float32Array(g * 3) };
  }
  let FA = null;
  function deform(kind, stride, Kt, belly) {
    const src = ORIG[kind]; if (!src) return null;
    const out = WORK[kind] || (WORK[kind] = new Float32Array(src.length)); out.set(src);
    const O = ALVARO_MESH.meta.origins, n = src.length / stride;
    if (!FA) FA = SEG.map(s => frame(O[s.a[0]], O[s.a[1]]));
    for (let i = 0; i < n; i++) {
      const o = i * stride, b0 = Math.round(src[o + 17]), R = O[b0] || [0, 0, 0];
      const x = src[o] + R[0], y = src[o + 1] + R[1], z = src[o + 2] + R[2];
      let dx = 0, dy = 0, dz = 0;
      for (let j = 0; j < 4; j++) {
        const w = src[o + 21 + j]; if (w < .01) continue; const si = SEG_OF[Math.round(src[o + 17 + j])]; if (si < 0) continue;
        const F = FA[si], c = cyl(F, x, y, z); let k = kAt(Kt, si, c[0], c[1]);
        if (si === 0) k = 1 + (k - 1) * (1 - sstep(.86, 1.02, c[0]));           /* the neck fades back to his own */
        else k = 1 + (k - 1) * sstep(-.25, .05, c[0]) * (1 - sstep(.95, 1.2, c[0])); /* past the ends: hands, feet */
        const t = c[0] * F.L, f = (k - 1);
        /* the radial vector, rebuilt from the frame (c is shared scratch) */
        const ax = x - F.o[0] - t * F.u[0], ay = y - F.o[1] - t * F.u[1], az = z - F.o[2] - t * F.u[2];
        dx += w * ax * f; dy += w * ay * f; dz += w * az * f;
      }
      for (let p = 0; p < 4; p++) { out[o + p * 3] += dx; out[o + p * 3 + 1] += dy; out[o + p * 3 + 2] += dz; }
      if (belly) { const F = FA[0], c = cyl(F, x, y, z); belly[i] = SEG_OF[b0] === 0 ? sstep(-.05, .1, c[0]) * (1 - sstep(.38, .5, c[0])) * Math.max(0, -Math.cos(c[1])) : 0; } /* the rig faces −z (its toes, rig97 bones 23/25) */
    }
    normals(kind, stride, src, out);
    return out;
  }
  /* new normal = sculpted normal + (new face normal − old face normal) of its welded corner */
  function normals(kind, stride, src, out) {
    const Wd = WELD[kind] || (WELD[kind] = weld(src, stride)), n = src.length / stride, O = ALVARO_MESH.meta.origins;
    Wd.n0.fill(0); Wd.n1.fill(0);
    /* aP0 is relative to the vertex's first joint; a triangle's corners can differ, so add each one's origin back */
    const pos = (A, i, k) => A[i * stride + k] + (O[Math.round(src[i * stride + 17])] || Z3)[k];
    for (let pass = 0; pass < 2; pass++) { const A = pass ? out : src, N = pass ? Wd.n1 : Wd.n0;
      for (let i = 0; i + 2 < n; i += 3) {
        const ax = pos(A, i + 1, 0) - pos(A, i, 0), ay = pos(A, i + 1, 1) - pos(A, i, 1), az = pos(A, i + 1, 2) - pos(A, i, 2);
        const bx = pos(A, i + 2, 0) - pos(A, i, 0), by = pos(A, i + 2, 1) - pos(A, i, 1), bz = pos(A, i + 2, 2) - pos(A, i, 2);
        const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
        for (let k = 0; k < 3; k++) { const g = Wd.id[i + k] * 3; N[g] += cx; N[g + 1] += cy; N[g + 2] += cz; }
      } }
    for (let i = 0; i < n; i++) {
      const g = Wd.id[i] * 3, l0 = Math.hypot(Wd.n0[g], Wd.n0[g + 1], Wd.n0[g + 2]) || 1, l1 = Math.hypot(Wd.n1[g], Wd.n1[g + 1], Wd.n1[g + 2]) || 1, o = i * stride + 12;
      let x = src[o] + Wd.n1[g] / l1 - Wd.n0[g] / l0, y = src[o + 1] + Wd.n1[g + 1] / l1 - Wd.n0[g + 1] / l0, z = src[o + 2] + Wd.n1[g + 2] / l1 - Wd.n0[g + 2] / l0;
      const l = Math.hypot(x, y, z) || 1; out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l;
    }
  }

  /* his body now, his body as sculpted */
  function copyDNA(d, tag, over) {
    const c = Object.assign({}, d, over || {}); delete c.castId; c.uid = 'alv16:' + (d.uid ?? 0) + ':' + tag; c._v = 1; return c;
  }
  const BUF = {};
  const buf = k => BUF[k] || (BUF[k] = new Float32Array(SEG.length * NT * NA));
  function shapeRatios(base, cur, made) {
    const age = FAM.dna && (FAM.age ?? (typeof P !== 'undefined' && P.age)) || 30;
    const S0 = mhbShape(base, age), S1 = mhbShape(cur, age), S2 = made ? mhbShape(made, age) : null;
    /* his trunk follows fat and hunger, not lost muscle: MakeHuman's muscle axis keeps the weight, so a muscular trunk
       is a lean one and losing that muscle puts fat back on it (muscle .79 -> .13 grew his belly 16% while he starved).
       Here fat has its own slider, so on the trunk muscle loss is held at his sculpted level; his limbs still waste. */
    const trunk = (cur.fit ?? .4) < (base.fit ?? .4) ? Object.assign({}, cur, { fit: base.fit, uid: cur.uid + ':trunk' }) : null;
    const S3 = trunk ? mhbShape(trunk, age) : null;
    if (!S0 || !S1 || !S0.J || !S1.J) return false;
    /* MB bone 3 should sit on MakeHuman's +x (its left); if not, the sides are named the other way */
    let sx = 0, m = 0; for (let i = 0; i < MB.n; i++) if (MB.bone[i] === 3) { sx += S0.P[i * 3]; m++; } const swap = m && sx < 0;
    radii(S0, swap, buf('r0'), buf('c0')); radii(S1, swap, buf('r1'), buf('c1')); ratios(buf('r0'), buf('c0'), buf('r1'), buf('c1'), K, buf('tmp'));
    if (S3 && S3.J) { const KT = buf('kt'); radii(S3, swap, buf('r3'), buf('c3')); ratios(buf('r0'), buf('c0'), buf('r3'), buf('c3'), KT, buf('tmp')); K.set(KT.subarray(0, NT * NA), 0); }
    if (S2) { radii(S2, swap, buf('r2'), buf('c2')); ratios(buf('r0'), buf('c0'), buf('r2'), buf('c2'), KM, buf('tmp')); }
    else KM.fill(1); /* his outfit was made for the body he was sculpted with */
    /* the outfit: stretched when he is bigger than it was made for, halfway when he is thinner */
    for (let b = 0; b < K.length; b++) KM[b] = K[b] >= KM[b] ? K[b] : KM[b] + (K[b] - KM[b]) * .5;
    for (const k of [base.uid, cur.uid, made && made.uid, trunk && trunk.uid]) if (k) for (const key of [...MBC.keys()]) if (key.startsWith(k + ':')) MBC.delete(key);
    return true;
  }
  const sigOf = d => [Math.round((d.fat ?? .35) * 200), Math.round((d.fit ?? .4) * 100), Math.round((d.starve1 || 0) * 50), d.famine1 || 0, Math.round((api.outfitMade ?? -1) * 200), d.body1 || ''].join(',');
  function gutOf(d) {
    try { const b = HUNGER16.bm(d), p = b.fm / (b.fm + b.ffm); return sstep(.20, .30, p); /* he is a man: abs gone from about 20–30% fat (BODY-SHAPE §7, [S weak]) */ } catch (_) { return 0; }
  }
  /* how fat, how starved and how strong he is against the body he was made with: three shares, 0 to 1 */
  function mixOf(d) {
    const b = d.alvBase16 || { fat: .35, fit: .4 }, fat = d.fat ?? .35, m = api.mix;
    m[0] = sstep(b.fat + .08, b.fat + .55, fat); m[1] = Math.min(1, (d.starve1 || 0) * 1.6 + .45 * sstep(b.fat - .10, b.fat - .34, fat)); m[2] = sstep(b.fit + .06, b.fit + .5, d.fit ?? .4) * (1 - m[1]) * (1 - .7 * m[0]);
    m[0] *= 1 - m[1]; api.relief = Math.max(0, Math.min(1.6, 1 - m[0] + .6 * m[1] + .15 * m[2])); return m;
  }
  /* the form of each, laid over his skin (e: his model as loaded; f: its points, twelve numbers each, in the game's axes) */
  function layers(e, f) {
    const L = e && e.J && e.J.layers, b = e && e.lay, m = api.mix; if (!L || !b || m[0] + m[1] + m[2] < .01) return false;
    const c0 = m[0] * L.scale[0], c1 = m[1] * L.scale[1], c2 = m[2] * L.scale[2];
    for (let i = 0, p = L.from * 12, q = 0; i < L.n; i++, p += 12, q += 9) for (let k = 0; k < 3; k++) f[p + k] += b[q + k] * c0 + b[q + 3 + k] * c1 + b[q + 6 + k] * c2;
    const S0 = new Float32Array(e.rest); for (let i = 0, p = 0; i < e.n; i++, p += 12) soft(S0[p], S0[p + 1], S0[p + 2], f, p);   /* his head too */
    return true;
  }
  /* the ratios above were found on a body with a thick waist and broad hips; laid whole on his own lean one, the most starved would have the waist of a wasp and the fattest the shape of a
     barrel on a shelf. On his trunk they only give the breadth and level off soon, for there are ribs, hip bones and a spine in there, and count for less down over the hips; the belly itself is soft() */
  /* strength: the shared body only gets leaner with it, so his limbs are given a little girth here (upper arm 8 in a hundred, forearm, thigh and calf 5); he stays a lean man */
  const GROW = [0, .08, .05, .08, .05, .05, .05, .05, .05];
  const own = (Kt, s, t, ang) => { let k = kAt(Kt, s, t, ang); if (s) return k * (1 + api.mix[2] * GROW[s]); const f = .45 + .55 * sstep(-.40, .10, t); return k < 1 ? 1 - f * .13 * (1 - Math.exp((k - 1) / .13)) : 1 + f * .30 * (1 - Math.exp((1 - k) / .30)); };
  /* what is soft on him, as places in space and not as points of his skin: a belly that stands forward and hangs over the waistband, the flanks over the hips, a rounder back, the flesh under the
     jaw, cheeks that fill out or fall in (mateo.json, layers.soft; tools/people/anatomy.py, FIELD). So everything that lies there goes along: skin, shirt, beard. x, y, z: the place on the body
     he was made with; the way it goes is added to f at p */
  function soft(x, y, z, f, p) {
    const L = typeof MATEO16 !== 'undefined' && MATEO16.entry && MATEO16.entry.J && MATEO16.entry.J.layers, S = L && L.soft, m = api.mix; if (!S || m[0] + m[1] < .01) return; const ax = Math.abs(x), sg = x < 0 ? -Math.min(1, ax / .02) : Math.min(1, ax / .02);
    for (let i = 0; i < S.length; i++) { const r = S[i], c = m[r[0]]; if (c < .01) continue; const a = (ax - r[1]) / r[4], b = (y - r[2]) / r[5], d = (z - r[3]) / r[6], q = a * a + b * b + d * d; if (q > 4) continue; const w = c * Math.exp(-.9 * Math.pow(q, 1.3)); f[p] += w * r[7] * sg; f[p + 1] += w * r[8]; f[p + 2] += w * r[9]; }
  }
  /* the same form for what lies on him: each point of a garment (rest: where it is on the body he was made with; f: where his girth has put it) goes along with the skin nearest to it.
     The nearest are looked for once for each garment (g) and kept with it */
  function drape(g, rest, f, stride, n) {
    const e = typeof MATEO16 !== 'undefined' ? MATEO16.entry : null, L = e && e.J && e.J.layers, b = e && e.lay, m = api.mix; if (!L || !b || m[0] + m[1] + m[2] < .01) return false;
    if (!g.near16 || g.near16.length !== n) {
      const S0 = new Float32Array(e.rest), C = .03, X = 40, Y = 64, Z = 40, head = new Int32Array(X * Y * Z).fill(-1), next = new Int32Array(L.n), near = new Int32Array(n), at = (v, a, k) => Math.max(0, Math.min(k - 1, Math.floor((v - a) / C)));
      for (let i = 0, p = L.from * 12; i < L.n; i++, p += 12) { const c = (at(S0[p + 1], 0, Y) * Z + at(S0[p + 2], -.6, Z)) * X + at(S0[p], -.6, X); next[i] = head[c]; head[c] = i; }
      for (let i = 0; i < n; i++) { const x = rest[i * stride], y = rest[i * stride + 1], z = rest[i * stride + 2], cx = at(x, -.6, X), cy = at(y, 0, Y), cz = at(z, -.6, Z); let best = 1e9, who = -1;
        for (let r = 1; r < 5 && who < 0; r++) for (let j = Math.max(0, cy - r); j <= Math.min(Y - 1, cy + r); j++) for (let k = Math.max(0, cz - r); k <= Math.min(Z - 1, cz + r); k++) for (let h = Math.max(0, cx - r); h <= Math.min(X - 1, cx + r); h++)
          for (let q = head[(j * Z + k) * X + h]; q >= 0; q = next[q]) { const p = (L.from + q) * 12, dx = S0[p] - x, dy = S0[p + 1] - y, dz = S0[p + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < best) { best = d; who = q; } }
        near[i] = who; }
      g.near16 = near;
    }
    const c0 = m[0] * L.scale[0], c1 = m[1] * L.scale[1], c2 = m[2] * L.scale[2], near = g.near16;
    for (let i = 0; i < n; i++) { soft(rest[i * stride], rest[i * stride + 1], rest[i * stride + 2], f, i * stride); const q = near[i] * 9; if (q < 0) continue; for (let k = 0; k < 3; k++) f[i * stride + k] += b[q + k] * c0 + b[q + 3 + k] * c1 + b[q + 6 + k] * c2; }
    return true;
  }
  function build(force) {
    const M = typeof ALVARO_MESH !== 'undefined' ? ALVARO_MESH : null, d = FAM && FAM.dna;
    if (!api.on || !M || !M.ready || !M.src || !isFounderDNA(d) || typeof mhbShape !== 'function') return false;
    if (!ORIG.body) { ORIG.body = M.src.body; ORIG.arms = M.src.arms; }
    if (!ORIG.outfit && M.src.outfit) ORIG.outfit = M.src.outfit;
    if (!d.alvBase16) d.alvBase16 = { fat: d.fat ?? .35, fit: d.fit ?? .4 };   /* what his sculpt stands for (optional save field) */
    const sig = sigOf(d) + (ORIG.outfit ? ':o' : '');
    if (!force && sig === api.sig) return false; mixOf(d);
    const t0 = performance.now();
    try {
      const b0 = d.alvBase16, base = copyDNA(d, 'base', { fat: b0.fat, fit: b0.fit, starve1: 0, famine1: 0 }), cur = copyDNA(d, 'cur:' + sig);
      const made = api.outfitMade != null ? copyDNA(d, 'made:' + api.outfitMade, { fat: api.outfitMade, starve1: 0 }) : null;
      if (!shapeRatios(base, cur, made)) return false;
      const belly = api.belly || (api.belly = new Float32Array(ORIG.body.length / 25));
      const body = deform('body', 25, K, belly), arms = deform('arms', 25, K, null);
      M.upload('body', body, belly); M.upload('arms', arms);
      if (ORIG.outfit) M.upload('outfit', deform('outfit', 26, KM, null));
      M.gut = gutOf(d);
      api.sig = sig; api.built++; api.ms = +(performance.now() - t0).toFixed(1); api.err = null;
      api.stats = measure(body);
      return true;
    } catch (e) { api.err = String(e && e.stack || e); console.warn('ALVARO_BODY', e); return false; }
  }
  /* sizes on his own vertices: mean radius at the middle of the belly, upper arm and thigh (metres) */
  function measure(A) {
    const O = ALVARO_MESH.meta.origins, n = A.length / 25, acc = { belly: [0, 0], back: [0, 0], arm: [0, 0], thigh: [0, 0] };
    for (let i = 0; i < n; i++) {
      /* his torso is skinned across several spine bones, so a vertex belongs to the segment holding most of its weight */
      const o = i * 25, b = Math.round(A[o + 17]); let si = -1, best = 0;
      for (let j = 0; j < 4; j++) { const sj = SEG_OF[Math.round(A[o + 17 + j])]; if (sj < 0) continue; let w = 0; for (let q = 0; q < 4; q++) if (SEG_OF[Math.round(A[o + 17 + q])] === sj) w += A[o + 21 + q]; if (w > best) { best = w; si = sj; } }
      if (si < 0 || best < .7) continue;
      const R = O[b] || [0, 0, 0], c = cyl(FA[si], A[o] + R[0], A[o + 1] + R[1], A[o + 2] + R[2]);
      if (si === 0 && c[0] > .12 && c[0] < .32) { const k = Math.abs(c[1]) > 2.5 ? 'belly' : Math.abs(c[1]) < .6 ? 'back' : null; if (k) { acc[k][0] += c[2]; acc[k][1]++; } }
      else if ((si === 1 || si === 3) && c[0] > .35 && c[0] < .65) { acc.arm[0] += c[2]; acc.arm[1]++; }
      else if ((si === 5 || si === 7) && c[0] > .3 && c[0] < .6) { acc.thigh[0] += c[2]; acc.thigh[1]++; }
    }
    const r = {}; for (const k in acc) r[k] = acc[k][1] ? +(acc[k][0] / acc[k][1]).toFixed(4) : null; return r;
  }
  api.build = build; api.layers = layers; api.mixOf = mixOf; api.K = K; api.KM = KM; api.SEG = SEG; api.kAt = own; api.drape = drape; api.soft = soft;
  /* when he is weighed (a night), on load, and a slow watch for anything else that moves his sliders */
  try { HUNGER16.onNight(() => { try { build(); } catch (_) {} }); } catch (_) {}
  let last = 0;
  HH.on('tick:filter', function (r) {
    try { const t = performance.now(); if (t - last < 1000) return r; last = t; if (running && FAM && isFounderDNA(FAM.dna)) build(); } catch (_) {}
    return r;
  }, { id: 'alvaroBody16', owner: 'claude1', order: 99440 });
  return api;
})();
