/* SUPPLIED_BODY: Jessie's sculpted woman and man as the body of every adult woman and man.
   What: two supplied Meshy sculpts (source/characters/woman-base, man-base) were fitted offline by
   tools/meshy-body/fit_body.py to the game's MakeHuman body (011, v59). The fit is a MakeHuman target,
   `supplied/woman1` and `supplied/man1`, with joint deltas, so every adult woman and man takes the sculpt's proportions at
   native cost, even far away. Each sculpt's detailed skin (24k or 12k triangles) is bound to the fitted surface: per vertex,
   a triangle, barycentric coordinates and an offset in the local frame. At build time it is placed on the *deformed*
   MakeHuman surface as drawn, so fat, muscle, chest, hips, buttocks, age, the neck weld and the rig all move it.
   Why: one body system, not a parallel one. Clothes still lift off the MakeHuman surface (mbGarments), so they fit every
   shape; the native face and head stay above a cut on the neck; 055v still builds the hands; rig97Skin still re-skins to
   the 56 bones.
   Detail: the detailed skin draws where the native skin would (the same garment coverage and hem sliver). Under a garment
   band its outward relief is clamped inside the cloth's lift, so nipples, the navel and ribs never print through. The
   sculpted underwear is undyed linen (a breast band and braies, the Lengberg Castle finds, 1440-1485: docs/BODY-SHAPE.md).
   Who: adult women (frame < .5) and adult men, unless dn.body1==='island' (the old body). Don Alvaro keeps his own mesh.
   Level of detail: the sculpt's LOD 0 at the native LOD 0; its LOD 1 at the native LOD 1 for the player and the character
   lab; otherwise the fitted native body.
   Cost: built once per DNA, outfit and resolution (HU.cache); nothing per frame.
   Abs under a gut (Jessie, 15 Dec: "smooth out any abs if the players have a gut"): each detailed skin also keeps a
   smoothed copy of its offsets (Laplacian over its own faces, made once when first needed). On the belly, between the
   hips and the lower chest and on the front, the offsets blend toward the smooth copy by the gut: men from about 20% body
   fat to 30%, women from 30% to 40% (abs show at roughly 6–15% for men and 14–22% for women [S weak: fitness sources];
   a gut is well past that [G]). docs/BODY-SHAPE.md §7.
   Starved (Jessie, 16 Dec: a starved man and a starved woman): starve1 (055zzj, 0..1) moves a body from its sculpt to
   that sex's starved sculpt (starved.json, a target only); the generic low-fat and low-muscle macros fade for that
   share. Since 28 Dec 2026 the starved bodies are drawn over a real skeleton (Jessie: "you should be able to see the tailbone ...
   everything"; tools/people/starved, docs/plans/BODY-TYPES.md), and starved.json also says how far each point of the detailed skin
   stands off the body by then (`off`, one list per level): the ribs, the spine and the hip rims come in, the muscles go out, by starve1.
   Where a halfway body exists (starved-mid.json; for the men, the first starved man), it is the sculpt at starve1 ½. The native band and
   underlinen are not drawn over the sculpts' own (below). */
const SUPPLIED_BODY = (() => {
  const api = { ready: false, error: null, built: 0, native: 0, last: null, keys: { f: 'woman1', m: 'man1' } };
  const ROOT = { f: 'characters/woman-base/', m: 'characters/man-base/' };
  const DATA = { f: null, m: null }, FAT = { f: null, m: null }, STARVE = { f: null, m: null }, MID = { f: null, m: null };
  const b64 = s => { const r = atob(s); const u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u.buffer; };
  function parse(meta, buf) {
    const lods = meta.lods.map(L => {
      const nv = L.nv, nt = L.nt; let o = L.offset; const take = (T, n, sz) => { const a = new T(buf.slice(o, o + n * sz)); o += n * sz; return a; };
      const tri = take(Uint16Array, nv, 2), uv = take(Uint16Array, nv * 2, 2), off = take(Int16Array, nv * 3, 2), bb = take(Uint8Array, nv * 2, 1),
        w = take(Uint8Array, nv, 1), fl = take(Uint8Array, nv, 1); if (nv % 2) o += 1; const F = take(Uint16Array, nt * 3, 2);
      smoothLinen(fl, F, nv, nt); return { nv, nt, tri, uv, off, bb, w, fl, F };
    });
    return { meta, lods };
  }
  function register(sex) {
    const D = DATA[sex]; if (!D || !mhbInit()) return false; const name = 'supplied/' + D.meta.key;
    if (!MB.T[name]) { const t = D.meta.target; MB.T[name] = { i: new Uint16Array(b64(t.i)), o: new Int16Array(b64(t.o)), s: t.s }; MHB.JT[name] = D.meta.JT; }
    for (const F of [FAT[sex], STARVE[sex], MID[sex]]) if (F && !MB.T['supplied/' + F.key]) { const t = F.target; MB.T['supplied/' + F.key] = smoothFrom(name, { i: new Uint16Array(b64(t.i)), o: new Int16Array(b64(t.o)), s: t.s }, F.sm); MHB.JT['supplied/' + F.key] = F.JT; }
    return true;
  }
  /* Each extra sculpt (max weight, starved) was fitted with its own underwear on, so its target carries the ridges of
     that band and those briefs, which sit elsewhere than the base sculpt's. The detailed skin is the base sculpt's: where
     the ridges disagree, its skin pushes out over its own linen (flecks, ragged hems). So, once at load, the difference
     from the base target is smoothed over the body's surface: the broad change of shape stays, both sets of underwear
     ridges leave the difference, and the base sculpt's hems sit where its skin expects them. */
  const SMOOTH_PASSES = 8;
  function smoothFrom(baseName, T, passes) {
    if (passes === 0) return T; /* a shape without underwear of its own has no ridges to lose */
    try {
      const B = MB.T[baseName], n = MB.n; if (!B || !MB.idx || !MB.R || !MB.R.b0) return T;
      const D = new Float32Array(n * 3); for (let j = 0; j < T.i.length; j++) { const i = T.i[j] * 3; D[i] += T.o[j * 3] * T.s; D[i + 1] += T.o[j * 3 + 1] * T.s; D[i + 2] += T.o[j * 3 + 2] * T.s; }
      for (let j = 0; j < B.i.length; j++) { const i = B.i[j] * 3; D[i] -= B.o[j * 3] * B.s; D[i + 1] -= B.o[j * 3 + 1] * B.s; D[i + 2] -= B.o[j * 3 + 2] * B.s; }
      /* neighbours over the body's own triangles (each edge once per triangle side) */
      const [r0, rn] = MB.R.b0, idx = MB.idx, deg = new Uint16Array(n), body = new Uint8Array(n);
      for (let t = r0; t < r0 + rn; t += 3) for (let e = 0; e < 3; e++) { const a = idx[t + e]; deg[a] += 2; body[a] = 1; }
      const S = new Float32Array(n * 3);
      for (let it = 0; it < (passes ?? SMOOTH_PASSES); it++) { S.fill(0);
        for (let t = r0; t < r0 + rn; t += 3) for (let e = 0; e < 3; e++) { const a = idx[t + e] * 3, b = idx[t + (e + 1) % 3] * 3, c = idx[t + (e + 2) % 3] * 3;
          S[a] += D[b] + D[c]; S[a + 1] += D[b + 1] + D[c + 1]; S[a + 2] += D[b + 2] + D[c + 2]; }
        for (let i = 0; i < n; i++) if (body[i] && deg[i]) { const k = i * 3, g = 1 / deg[i]; D[k] = D[k] * .5 + S[k] * g * .5; D[k + 1] = D[k + 1] * .5 + S[k + 1] * g * .5; D[k + 2] = D[k + 2] * .5 + S[k + 2] * g * .5; } }
      /* back to a sparse target: base + the smoothed difference */
      for (let j = 0; j < B.i.length; j++) { const i = B.i[j] * 3; D[i] += B.o[j * 3] * B.s; D[i + 1] += B.o[j * 3 + 1] * B.s; D[i + 2] += B.o[j * 3 + 2] * B.s; }
      let mx = 0; for (let i = 0; i < n * 3; i++) mx = Math.max(mx, Math.abs(D[i])); const sc = mx / 32767 || 1, I = [], O = [];
      for (let i = 0; i < n; i++) { const k = i * 3; if (Math.abs(D[k]) + Math.abs(D[k + 1]) + Math.abs(D[k + 2]) < sc) continue; I.push(i); O.push(Math.round(D[k] / sc), Math.round(D[k + 1] / sc), Math.round(D[k + 2] / sc)); }
      api.smoothed = (api.smoothed || 0) + 1;
      return { i: Uint16Array.from(I), o: Int16Array.from(O), s: sc };
    } catch (e) { console.warn('supplied smooth', e); return T; }
  }
  function flush() {
    try { MBC.clear(); MBD.clear(); } catch (_) {}
    try { HU.cache && HU.cache.forEach(m => { try { gl.deleteBuffer(m.buf); } catch (_) {} }); HU.cache && HU.cache.clear(); } catch (_) {}
  }
  api.loading = (async () => {
    try {
      for (const sex of ['f', 'm']) {
        const meta = await (await fetch(ROOT[sex] + 'model.json')).json();
        const buf = await (await fetch(ROOT[sex] + 'skin.bin')).arrayBuffer();
        DATA[sex] = parse(meta, buf);
        /* the heaviest body (Jessie, Dec 15: "here's the max weight I want"): a target only, fitted the same way */
        try { const r = await fetch(ROOT[sex] + 'fat.json'); if (r.ok) FAT[sex] = await r.json(); } catch (_) {}
        /* the starved body (Jessie, Dec 16, a man and a woman): where starving ends, fitted the same way */
        try { const r = await fetch(ROOT[sex] + 'starved.json'); if (r.ok) STARVE[sex] = await r.json(); } catch (_) {}
        /* halfway there (Jessie, Dec 16: "an in between starved and starting"), where that sex has one */
        try { const r = await fetch(ROOT[sex] + 'starved-mid.json'); if (r.ok) MID[sex] = await r.json(); } catch (_) {}
      }
      register('f'); register('m'); api.ready = true; flush();
    } catch (e) { api.error = String(e && e.message || e); console.warn('supplied bodies', e); }
  })();

  /* the linen edge, once at load: a vertex takes the majority of its neighbours (twice), so no skin specks sit inside the band
     and the hem is a clean line rather than a ragged one */
  function smoothLinen(fl, F, nv, nt) {
    const c = new Uint16Array(nv), t = new Uint16Array(nv);
    for (let it = 0; it < 4; it++) { c.fill(0); t.fill(0);
      for (let f = 0; f < nt * 3; f += 3) { const a = F[f], b = F[f + 1], d = F[f + 2], s = (fl[a] & 1) + (fl[b] & 1) + (fl[d] & 1); c[a] += s; c[b] += s; c[d] += s; t[a] += 3; t[b] += 3; t[d] += 3; }
      for (let k = 0; k < nv; k++) if (t[k]) fl[k] = (fl[k] & ~1) | (c[k] * 2 > t[k] ? 1 : 0); }
    /* then the islands: where the sculpt's nipples print through the band, or a crease breaks a hem, the crease finder left
       small patches of skin inside the cloth (and specks of cloth on the skin). On a pale body they hardly show; on a dark
       one they are holes. Any patch smaller than 1.5% of the skin is given to what surrounds it. */
    const st = new Uint32Array(nv + 1); for (let f = 0; f < nt * 3; f++) st[F[f] + 1] += 2;
    for (let k = 0; k < nv; k++) st[k + 1] += st[k]; const nb = new Uint32Array(st[nv]), fillp = st.slice(0, nv);
    for (let f = 0; f < nt * 3; f += 3) for (let e = 0; e < 3; e++) { const a = F[f + e], b = F[f + (e + 1) % 3], d = F[f + (e + 2) % 3]; nb[fillp[a]++] = b; nb[fillp[a]++] = d; }
    const seen = new Uint8Array(nv), comp = [], lim = Math.max(24, nv * .015);
    for (let s0 = 0; s0 < nv; s0++) { if (seen[s0] || !t[s0]) continue; const lin = fl[s0] & 1; comp.length = 0; comp.push(s0); seen[s0] = 1;
      for (let h = 0; h < comp.length; h++) { const k = comp[h]; for (let j = st[k]; j < st[k + 1]; j++) { const m = nb[j]; if (!seen[m] && (fl[m] & 1) === lin) { seen[m] = 1; comp.push(m); } } }
      if (comp.length < lim) for (const k of comp) fl[k] = (fl[k] & ~1) | (lin ? 0 : 1); }
    api.linenFixed = (api.linenFixed || 0) + 1;
  }
  /* who takes the supplied bodies */
  const on = dn => !!dn && dn.body1 !== 'island' && dn.castId !== 'pc.founder' && S.suppliedBodies !== false;
  api.on = on;
  /* one set of underwear: the sculpts wear their own breast band and braies (linen, above), so the native band and
     underlinen that a bare top or bare legs put on (011 mbGarments, 'band' and 'under') are not drawn over them. Doubled,
     the two never sit in the same place once the body changes (a starved or a heavy body): the sculpt's skin pushed out
     through the native cloth at the nipples and hips, and its own linen showed above the native band. */
  { const _g = mbGarments; mbGarments = function (dn, out, kid) { const G = _g.apply(this, arguments);
      try { if (!kid && api.ready && on(dn)) for (let i = G.length - 1; i >= 0; i--) if (G[i] && (G[i].k === 'band' || G[i].k === 'under')) G.splice(i, 1); } catch (_) {}
      return G; }; }
  const sexW = dn => { const gm = Math.max(0, Math.min(1, dn.frame ?? .5)); return [1 - gm, gm]; };

  /* the target: weighted by sex and adulthood, like the macros it was fitted against. Fat moves the body from the sculpt
     toward the max-weight sculpt (every state between, by fat .35 -> 1); the generic MakeHuman fat it replaces is taken
     back out for that share. Past fat 1 (creative, beyond real) the generic fat goes on from the max-weight body. */
  const tOf = fat => Math.max(0, Math.min(1, ((fat ?? .35) - .35) / .65));
  api.tOf = tOf;
  { const _w = mhbWeights; mhbWeights = function (dn, age) {
    const W = _w.apply(this, arguments);
    try {
      if (!api.ready || !on(dn)) return W; const A = mhAgeW(age), adult = A[2] + A[3], G = sexW(dn);
      if (adult < .01) return W; const fat = dn.fat ?? .35, u = (fat - .35) / .65, t = tOf(fat);
      for (const [k, sex] of [[0, 'f'], [1, 'm']]) { const w = G[k] * adult; if (w <= .001 || !register(sex)) continue;
        const F = FAT[sex]; if (!F) { W.set('supplied/' + DATA[sex].meta.key, w); continue; }
        W.set('supplied/' + DATA[sex].meta.key, w * (1 - t)); if (t > 0) W.set('supplied/' + F.key, w * t);
        /* starving (dn.starve1, 055zzj) moves the body toward Jessie's starved sculpt, where that sex has one: by the end it
           is that body. The generic thinness (low fat, low muscle) it stands for is faded out for the same share. */
        const SV = STARVE[sex], st = Math.max(0, Math.min(1, dn.starve1 || 0));
        if (SV && st > 0 && t <= 0) { const MD = MID[sex];
          /* with a halfway sculpt: the sculpt -> halfway over starve1 0..½, halfway -> starved over ½..1 */
          if (MD && st < .5) { W.set('supplied/' + DATA[sex].meta.key, w * (1 - st * 2)); W.set('supplied/' + MD.key, w * st * 2); }
          else if (MD) { W.set('supplied/' + DATA[sex].meta.key, 0); W.set('supplied/' + MD.key, w * (2 - st * 2)); W.set('supplied/' + SV.key, w * (st * 2 - 1)); }
          else { W.set('supplied/' + DATA[sex].meta.key, w * (1 - st)); W.set('supplied/' + SV.key, w * st); }
          const g = k ? 'male' : 'female'; for (const [n, v] of W) if (n.startsWith('uni/' + g + '-') && (n.endsWith('-averagemuscle-minweight') || n.endsWith('-minmuscle-averageweight'))) W.set(n, v * (1 - w * st)); }
        if (u > 0) { const g = k ? 'male' : 'female', keep = Math.max(0, u - 1) / u;
          for (const [n, v] of W) if (n.startsWith('uni/' + g + '-') && n.endsWith('-averagemuscle-maxweight')) W.set(n, v * (1 - w) + v * w * keep);
          if (k === 1 && W.has('stomach/stomach-pregnant-incr')) W.set('stomach/stomach-pregnant-incr', W.get('stomach/stomach-pregnant-incr') * (1 - w)); } }
    } catch (e) { console.warn('supplied weights', e); }
    return W;
  }; }
  /* for BODYCOMP16: the pair of targets fat moves between, and how much of the body they hold */
  api.fatPair = (dn, age) => { if (!api.ready || !on(dn)) return null; const A = mhAgeW(ageBucket(age)), adult = A[2] + A[3], G = sexW(dn), sex = G[0] >= .5 ? 'f' : 'm';
    if (!FAT[sex] || !DATA[sex] || adult < .01) return null; return { base: 'supplied/' + DATA[sex].meta.key, fat: 'supplied/' + FAT[sex].key, w: G[sex === 'f' ? 0 : 1] * adult, sex }; };
  api.fatData = () => FAT;
  /* for BODYCOMP16: the sculpt and the starved sculpt starving (dn.starve1) moves between, where that sex has one */
  api.starvePair = (dn, age) => { const p = api.fatPair(dn, age); if (!p || !STARVE[p.sex]) return null; return { base: p.base, starved: 'supplied/' + STARVE[p.sex].key, w: p.w, sex: p.sex }; };
  api.starveData = () => STARVE; api.midData = () => MID;

  /* the detailed skin, spliced over the native skin range */
  const LINEN = [.84, .8, .7];
  /* the gut: body fat from the fat slider, by sex, the same curve HUNGER16 uses (055zzj) */
  const PCT = { f: [.14, .28, .48], m: [.06, .18, .38] };
  const sst = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function gutOf(dn, sex) { const q = PCT[sex], f = dn.fat ?? .35, p = f <= .35 ? q[0] + (q[1] - q[0]) * f / .35 : q[1] + (q[2] - q[1]) * (f - .35) / .65;
    return sex === 'f' ? sst(.30, .40, p) : sst(.20, .30, p); }
  api.gutOf = gutOf;
  /* the smoothed offsets, once per level of detail */
  function smoothOff(L) {
    if (L.offS) return L.offS; const nv = L.nv, F = L.F, nt = L.nt, A = new Float32Array(nv * 3), B = new Float32Array(nv * 3), cnt = new Uint16Array(nv);
    for (let i = 0; i < nv * 3; i++) A[i] = L.off[i];
    for (let t = 0; t < nt * 3; t++) cnt[F[t]] += 2;
    for (let pass = 0; pass < 14; pass++) {
      B.fill(0);
      for (let t = 0; t < nt * 3; t += 3) for (let e = 0; e < 3; e++) { const a = F[t + e] * 3, b = F[t + (e + 1) % 3] * 3; for (let k = 0; k < 3; k++) { B[a + k] += A[b + k]; B[b + k] += A[a + k]; } }
      for (let v = 0; v < nv; v++) if (cnt[v]) for (let k = 0; k < 3; k++) A[v * 3 + k] = A[v * 3 + k] * .5 + B[v * 3 + k] / cnt[v] * .5;
    }
    return (L.offS = A);
  }
  /* the starved skin's own stand-off, unpacked once per level of detail */
  function starvedOff(sex, li, nv) { const SV = STARVE[sex]; if (!SV || !SV.off || !SV.off[li]) return null; if (!SV.offA) SV.offA = []; const A = SV.offA[li] || (SV.offA[li] = new Int16Array(b64(SV.off[li]))); return A.length === nv ? A : null; }
  let PEND = null;
  { const _b = mhbBuild; mhbBuild = function (M, D, dn, age, out, skin, kid) {
    const r = _b.apply(this, arguments); PEND = null;
    try {
      if (!r || !api.ready || !on(dn) || kid || !HMB.surf || HMB.surf.start !== HMB.r[0] || !HMB.skin) return r;
      const A = mhAgeW(ageBucket(age)), adult = A[2] + A[3], G = sexW(dn), sex = G[0] >= .5 ? 'f' : 'm';
      if (G[sex === 'f' ? 0 : 1] * adult < .75) { api.native++; return r; }
      const SF = HMB.surf; const player = typeof FAM !== 'undefined' && FAM.dna && dn.uid === FAM.dna.uid;
      const charlab = typeof CHARLAB !== 'undefined' && CHARLAB.on;
      const li = SF.lod === 0 ? 0 : SF.lod === 1 && (player || charlab) ? 1 : -1;
      if (li < 0) { api.native++; return r; }
      splice(M, D, dn, out, SF, DATA[sex], li, sex);
    } catch (e) { console.warn('supplied body', e); }
    return r;
  }; }

  function splice(M, D, dn, out, SF, DS, li, sex) {
    const L = DS.lods[li], meta = DS.meta, n = MB.n, W = SF.W, s = SF.s, O = SF.O, P = SF.S.P, J = SF.S.J, BN = SF.BN;
    const idx = MB.idx, b0 = MB.R.b0[0], OQ = 1 / meta.offQ, nv = L.nv;
    /* the frame of the fitted surface as drawn: area-weighted normals over the full body (as at binding) */
    const N = new Float32Array(n * 3); const [r0, rn] = MB.R.b0;
    for (let t = r0; t < r0 + rn; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = W[b] - W[a], uy = W[b + 1] - W[a + 1], uz = W[b + 2] - W[a + 2], vx = W[c] - W[a], vy = W[c + 1] - W[a + 1], vz = W[c + 2] - W[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
    let sg = 0; for (let i = 0; i < n; i++) sg += N[i * 3] * SF.WN[i * 3] + N[i * 3 + 1] * SF.WN[i * 3 + 1] + N[i * 3 + 2] * SF.WN[i * 3 + 2];
    const fl = sg < 0 ? -1 : 1; for (let i = 0; i < n; i++) { const l = (Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1) * fl; N[i * 3] /= l; N[i * 3 + 1] /= l; N[i * 3 + 2] /= l; }
    /* garment coverage and the cloth's lift at each native vertex */
    const lodMul = [1, 1.25, 1.7, 2.4][SF.lod]; const cov = new Float32Array(n).fill(-9), lift = new Float32Array(n).fill(9);
    SF.GA.forEach((q, k) => { const F = SF.FV[k]; const o = q.off * lodMul; for (let i = 0; i < n; i++) { const v = F[i]; if (v > cov[i] && !q.over16) cov[i] = v; if (v > 0 && o < lift[i]) lift[i] = o; } });
    const CL = .012;
    /* the native neck stays from just below the head's ring; the sculpt stops under it */
    const Y0 = SF.S.y0, yOf = i => Y0 ? Y0[i] : P[i * 3 + 1]; /* y0: before a chosen part moved it (055zzjc), so the cut runs along the same ring of the neck on everybody */
    let ring = 1e9; for (let i = 0; i < n; i++) if (MB.hv[i] >= 0 && yOf(i) < ring) ring = yOf(i);
    const neckCut = ring - meta.neckRel;
    /* place every sculpt vertex */
    const V = new Float32Array(nv * 3), C = new Float32Array(nv * 3), BO = new Uint8Array(nv), B2 = new Uint8Array(nv), WW = new Float32Array(nv), Y = new Float32Array(nv), CV = new Uint8Array(nv);
    const sk = skinCol(dn);
    /* the belly, in MakeHuman's own frame (it faces +z): hips up to the lower chest, the front of the torso */
    const gut = gutOf(dn, sex), OS = gut > .01 ? smoothOff(L) : null;
    const hy = (J.hpL[1] + J.hpR[1]) / 2, ny_ = J.neck[1], bz = (J.hpL[2] + J.hpR[2]) / 2; api.lastGut = gut;
    const thin = tOf(dn.fat) > 0 ? 0 : Math.max(0, Math.min(1, dn.starve1 || 0)), SO = thin > .01 ? starvedOff(sex, li, nv) : null; api.lastThin = SO ? thin : 0;
    for (let k = 0; k < nv; k++) {
      const t = b0 + L.tri[k] * 3, a = idx[t], b = idx[t + 1], c = idx[t + 2]; const u = L.uv[k * 2] / 65535, v = L.uv[k * 2 + 1] / 65535, w = Math.max(0, 1 - u - v);
      let nx = N[a * 3] * u + N[b * 3] * v + N[c * 3] * w, ny = N[a * 3 + 1] * u + N[b * 3 + 1] * v + N[c * 3 + 1] * w, nz = N[a * 3 + 2] * u + N[b * 3 + 2] * v + N[c * 3 + 2] * w;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      let ex = W[b * 3] - W[a * 3], ey = W[b * 3 + 1] - W[a * 3 + 1], ez = W[b * 3 + 2] - W[a * 3 + 2]; const d = ex * nx + ey * ny + ez * nz; ex -= d * nx; ey -= d * ny; ez -= d * nz;
      const el = Math.hypot(ex, ey, ez) || 1; ex /= el; ey /= el; ez /= el; const fx = ny * ez - nz * ey, fy = nz * ex - nx * ez, fz = nx * ey - ny * ex;
      let on_ = L.off[k * 3] * OQ * s, ot = L.off[k * 3 + 1] * OQ * s, ob = L.off[k * 3 + 2] * OQ * s;
      if (OS) { const py = P[a * 3 + 1] * u + P[b * 3 + 1] * v + P[c * 3 + 1] * w, pz = P[a * 3 + 2] * u + P[b * 3 + 2] * v + P[c * 3 + 2] * w, h = (py - hy) / (ny_ - hy);
        const bw = gut * sst(.0, .12, h) * (1 - sst(.5, .62, h)) * sst(0, .5, pz - bz) * (BN[a] <= 1 ? 1 : 0);
        if (bw > 0) { on_ += (OS[k * 3] * OQ * s - on_) * bw; ot += (OS[k * 3 + 1] * OQ * s - ot) * bw; ob += (OS[k * 3 + 2] * OQ * s - ob) * bw; } }
      if (SO) { on_ += (SO[k] * OQ * s - on_) * thin; ot *= 1 - thin; ob *= 1 - thin; }
      const covered = cov[a] > CL && cov[b] > CL && cov[c] > CL; CV[k] = covered ? 1 : 0;
      const lf = Math.min(lift[a], lift[b], lift[c]); if (lf < 9 && on_ > lf * .55) on_ = lf * .55; /* never through the cloth */
      const y = yOf(a) * u + yOf(b) * v + yOf(c) * w; Y[k] = y; if (y > neckCut - .02) on_ -= .0015; /* the native neck wins the overlap */
      V[k * 3] = W[a * 3] * u + W[b * 3] * v + W[c * 3] * w + nx * on_ + ex * ot + fx * ob;
      V[k * 3 + 1] = W[a * 3 + 1] * u + W[b * 3 + 1] * v + W[c * 3 + 1] * w + ny * on_ + ey * ot + fy * ob;
      V[k * 3 + 2] = W[a * 3 + 2] * u + W[b * 3 + 2] * v + W[c * 3 + 2] * w + nz * on_ + ez * ot + fz * ob;
      const col = SF.col, ca = col[a] || sk, cb = col[b] || sk, cc = col[c] || sk;
      C[k * 3] = ca[0] * u + cb[0] * v + cc[0] * w; C[k * 3 + 1] = ca[1] * u + cb[1] * v + cc[1] * w; C[k * 3 + 2] = ca[2] * u + cb[2] * v + cc[2] * w; /* skin; linen is given per face below */
      let bo = L.bb[k * 2]; const dom = u >= v && u >= w ? a : v >= w ? b : c; if (bo === 1 && BN[dom] === 2) bo = 2; if (bo === 2 && BN[dom] !== 2) bo = 1;
      BO[k] = bo; B2[k] = L.bb[k * 2 + 1]; WW[k] = L.w[k] / 255;
    }
    /* normals from the sculpt's own topology, so its detail shades */
    const F = L.F, nt = L.nt, NN = new Float32Array(nv * 3);
    for (let f = 0; f < nt; f++) { const a = F[f * 3] * 3, b = F[f * 3 + 1] * 3, c = F[f * 3 + 2] * 3;
      const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; NN[a] += x; NN[a + 1] += y; NN[a + 2] += z; NN[b] += x; NN[b + 1] += y; NN[b + 2] += z; NN[c] += x; NN[c + 1] += y; NN[c + 2] += z; }
    for (let k = 0; k < nv; k++) { const l = Math.hypot(NN[k * 3], NN[k * 3 + 1], NN[k * 3 + 2]) || 1; NN[k * 3] /= l; NN[k * 3 + 1] /= l; NN[k * 3 + 2] /= l; }
    /* the new skin: sculpt triangles (skin, then linen), then the native neck */
    const sv = [], lv = []; const vx = [], lvx = []; const sb = [], lb = [];
    /* colour by vertex, not by face: on the decimated skin the hem crosses long thin triangles, and colouring whole faces
       cut it into a sawtooth; per vertex, a hem triangle fades from linen to skin and the edge reads as one soft line */
    const push = (A, X, Bk, k, lin) => { const b = BO[k], o = O[b], lk = (L.fl[k] & 1) === 1, j = lk ? .97 + .05 * Math.sin(V[k * 3] * 210 + V[k * 3 + 1] * 170) : 0;
      A.push(V[k * 3] - o[0], V[k * 3 + 1] - o[1], V[k * 3 + 2] - o[2], NN[k * 3], NN[k * 3 + 1], NN[k * 3 + 2], lk ? LINEN[0] * j : C[k * 3], lk ? LINEN[1] * j : C[k * 3 + 1], lk ? LINEN[2] * j : C[k * 3 + 2], b);
      const t = b0 + L.tri[k] * 3, u = L.uv[k * 2], v = L.uv[k * 2 + 1], w = 65535 - u - v; X.push(u >= v && u >= w ? idx[t] : v >= w ? idx[t + 1] : idx[t + 2]); Bk.push(k); };
    for (let f = 0; f < nt; f++) { const a = F[f * 3], b = F[f * 3 + 1], c = F[f * 3 + 2];
      if (CV[a] && CV[b] && CV[c]) continue; if (Y[a] > neckCut + .03 && Y[b] > neckCut + .03 && Y[c] > neckCut + .03) continue;
      const lin = ((L.fl[a] & 1) + (L.fl[b] & 1) + (L.fl[c] & 1)) >= 2;
      for (const k of [a, b, c]) push(lin ? lv : sv, lin ? lvx : vx, lin ? lb : sb, k, lin); }
    const nk = [], nkx = []; const RG = SF.RG;
    for (let t = RG[0]; t < RG[0] + RG[1]; t += 3) { const ids = [idx[t], idx[t + 1], idx[t + 2]];
      const y0 = yOf(ids[0]), y1 = yOf(ids[1]), y2 = yOf(ids[2]); if (Math.max(y0, y1, y2) < neckCut || Math.min(y0, y1, y2) < neckCut - .45) continue; /* one row further down than the cut, tucked under the sculpt: no gap opens when the head turns */
      if (cov[ids[0]] > CL && cov[ids[1]] > CL && cov[ids[2]] > CL) continue;
      for (const i of ids) { const b = BN[i], o = O[b], in_ = yOf(i) < neckCut ? .004 : 0; nk.push(W[i * 3] - o[0] - N[i * 3] * in_, W[i * 3 + 1] - o[1] - N[i * 3 + 1] * in_, W[i * 3 + 2] - o[2] - N[i * 3 + 2] * in_, SF.WN[i * 3], SF.WN[i * 3 + 1], SF.WN[i * 3 + 2], ...(SF.col[i] || sk), b); nkx.push(i); } }
    /* splice into M.v over the old skin range, and shift what follows */
    const [a0, a1] = HMB.skin, start = HMB.r[0]; const tail = M.v.slice(a1 * 10); M.v.length = a0 * 10;
    for (const A of [sv, nk, lv]) for (let i = 0; i < A.length; i++) M.v.push(A[i]);
    for (let i = 0; i < tail.length; i++) M.v.push(tail[i]);
    const nS = sv.length / 10, nN = nk.length / 10, nL = lv.length / 10, nNew = nS + nN + nL, dl = nNew - (a1 - a0);
    const VX = HMB.vx; HMB.vx = VX.slice(0, a0 - start).concat(vx, nkx, lvx, VX.slice(a1 - start));
    HMB.mats = HMB.mats.map(([p, q, m]) => p === a0 && q === a1 && m === 0 ? null : [p >= a1 ? p + dl : p, q >= a1 ? q + dl : q, m]).filter(Boolean);
    HMB.mats.unshift([a0, a0 + nS + nN, 0], [a0 + nS + nN, a0 + nNew, 15]);
    if (HMB.topR) HMB.topR = [HMB.topR[0] + dl, HMB.topR[1] + dl];
    HMB.skin = [a0, a0 + nS + nN]; HMB.r = [start, start + HMB.vx.length];
    /* the weights to write once the vertex buffer is in its final layout (the filter below) */
    const b2 = new Uint8Array(nS + nL), w2 = new Float32Array(nS + nL); sb.concat(lb).forEach((k, j) => { b2[j] = B2[k]; w2[j] = WW[k]; });
    PEND = { uid: dn.uid, a: a0, nS, nN, nL, b2, w2 };
    api.built++; api.last = { sex, lod: li, sculpt: nS + nL, linen: nL, neck: nN, replaced: a1 - a0, uid: dn.uid };
  }

  /* weights: after 011's MakeHuman skinning pass, before rig97Skin keeps the anatomical blends. rig97Skin is a filter on the
     host stage buildHuman#59, so this must sit on that stage: a filter with no stage runs on the outermost host, after it */
  HH.on('buildHuman:filter', function (r, dn, age) {
    try {
      const Q = PEND; PEND = null; if (!Q || !r || r.stride !== 16 || !dn || dn.uid !== Q.uid) return r;
      const V = r.v, D = r.D || bodyDims(dn, ageBucket(age)), O = restOrigins(D);
      const put = (vi, b2, w) => { const o = vi * 16, b = Math.floor(V[o + 9] + .02); if (b === 2) return; if (!O[b] || !O[b2]) { api.bad = (api.bad || 0) + 1; return; } /* the neck keeps 011's blend into the torso */
        if (b2 === b || w < .002) { V[o + 10] = b; V[o + 11] = 0; V[o + 13] = V[o + 14] = V[o + 15] = 0; return; }
        V[o + 10] = b2; V[o + 11] = w; V[o + 13] = O[b][0] - O[b2][0]; V[o + 14] = O[b][1] - O[b2][1]; V[o + 15] = O[b][2] - O[b2][2]; };
      for (let j = 0; j < Q.nS; j++) put(Q.a + j, Q.b2[j], Q.w2[j]);
      for (let j = 0; j < Q.nL; j++) put(Q.a + Q.nS + Q.nN + j, Q.b2[Q.nS + j], Q.w2[Q.nS + j]);
    } catch (e) { console.warn('supplied weights', e); }
    return r;
  }, { id: 'buildHuman@suppliedBodies', owner: 'claude1', order: 20000, stage: 'buildHuman#59' });

  api.data = () => DATA;
  api.flush = flush;
  return api;
})();
try { window.SUPPLIED_BODY = SUPPLIED_BODY; } catch (_) {}
