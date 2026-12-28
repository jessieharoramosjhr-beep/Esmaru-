/* =====================================================================================================================
   055zzz7t OWNSLEEVE16: the sleeve on the arm before your eyes is the sleeve you have on.
   What: in first person the hand (055t) came out of a plain tube of cloth rolled to the middle of the forearm. In his doublet Mateo looked bare-armed in every
     moment of play, though the sleeve of that doublet goes to the wrist with the linen of the shirt showing under it (docs/concepts/mateo/outfit-sheet.png). Now
     the arm wears what WEAR16 (055zzz7k) has on him: the same sewn cloth with its folds, weave, buttons, darns, damp, dirt and blood, moved by the same joints.
   How: the hand module asks on(J) before it builds an arm: is there a sewn sleeve, and how far over the wrist does its cuff come? The arm's skin is then built only
     up to a little way inside the cuff, and draw(J) puts the set's right or left arm on the forearm that was just drawn: hand and wrist where the hand is, elbow
     along the forearm, shoulder below and beside the eye. The other arm folds up to nothing. No new pictures, no new mesh, nothing made per frame.
   Falls back: no sewn set (the peasant tunic, the river wrap, another person, clothes still loading) leaves the rolled sleeve as it was.
   Rule from Jessie: clothes touch the skin (24 Dec 2026).
   ===================================================================================================================== */
const OWNSLEEVE16 = (() => {
  const api = { enabled: true, err: null, draws: 0, last: null, back: .010, dorsal: -1 };   /* back: metres the cuff sits up from where the pattern has it, so a bent wrist does not cut it. dorsal: the back of a hanging hand looks to -z, where he looks */
  const plan = { set: null, slug: null, off: 0 }, OWN = { at: .166, e: null, p: null }, B = new Float32Array(26 * 16), F = new Float64Array(9), U = new Float64Array(9), RF = new Float64Array(9), V = [0, 0, 0], T = [0, 0, 0], NONE = {};
  const FP = { uid: 0 }, opt = { wet: 0, dirt: 0, blood: 0, eyes16: true, armsOnly: true, side: 0, legsOnly: false, off: 0, feet: 0, dist: 0, t: 0, dn: FP, opts: null, sweat: undefined }, cuffs = new WeakMap(), ARM = [[3, 4, 18, 19], [5, 6, 20, 21]];
  const fail = x => { api.err = String(x && x.stack || x).slice(0, 400); };
  const put = (m, x, y, z, k) => { const l = Math.hypot(x, y, z) || 1; m[k] = x / l; m[k + 1] = y / l; m[k + 2] = z / l; };
  /* a frame from the way up the arm (to the elbow) and the back of the hand: columns side, up, back */
  function frame(m, ax, ay, az, dx, dy, dz) {
    put(m, ax, ay, az, 3); const q = dx * m[3] + dy * m[4] + dz * m[5]; put(m, dx - m[3] * q, dy - m[4] * q, dz - m[5] * q, 6);
    m[0] = m[4] * m[8] - m[5] * m[7]; m[1] = m[5] * m[6] - m[3] * m[8]; m[2] = m[3] * m[7] - m[4] * m[6];
  }
  /* A = P * transpose(Q), three columns each: what turns the arm at rest into the arm that is held up */
  function turn(A, P, Q) { for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) A[c * 3 + r] = P[r] * Q[c] + P[3 + r] * Q[3 + c] + P[6 + r] * Q[6 + c]; }
  function bone(j, A, s, x, y, z) { const o = j * 16; for (let c = 0; c < 3; c++) { B[o + c * 4] = A[c * 3] * s; B[o + c * 4 + 1] = A[c * 3 + 1] * s; B[o + c * 4 + 2] = A[c * 3 + 2] * s; B[o + c * 4 + 3] = 0; } B[o + 12] = x; B[o + 13] = y; B[o + 14] = z; B[o + 15] = 1; }
  /* how far over the wrist the cuff comes, once for a set: the lowest cloth of the right arm */
  function cuff(e, O) {
    let c = cuffs.get(e); if (c !== undefined) return c; if (!e.rest) { cuffs.set(e, null); return null; } const f = new Float32Array(e.rest), n = e.n, st = 10, w = 63, h = 18; let lo = 9; const ax = O[h] - O[w], ay = O[h + 1] - O[w + 1], az = O[h + 2] - O[w + 2], l = Math.hypot(ax, ay, az);
    for (let i = 0; i < n; i++) { const j = e.joint[i]; if (j !== 6 && j !== 20 && j !== 21) continue; const t = ((f[i * st] - O[w]) * ax + (f[i * st + 1] - O[w + 1]) * ay + (f[i * st + 2] - O[w + 2]) * az) / l; if (t < lo) lo = t; }
    c = lo < .12 ? lo : null; cuffs.set(e, c); return c;   /* a sleeve that ends above the wrist is not for this */
  }
  api.on = function (J) {
    try {
      if (!api.enabled || typeof WEAR16 === 'undefined' || typeof MATEO16 === 'undefined' || !MATEO16.on || !WEAR16.usable() || CHARLAB.on) return null; const d = playerDNA(), p = MATEO16.entry; if (!d || d.castId !== 'pc.founder' || !p || p.state !== 1 || !p.O) return null;
      if (RIVER_BATH.active || RIVER_BATH.state().undressed || !(typeof d.wear16 === 'string' || ALVARO_MESH.wearFor && ALVARO_MESH.wearFor(d, 'everyday') || WEAR16.byOutfit && WEAR16.byOutfit[law.outfit])) return null;
      const s = WEAR16.setOf(d, FAM.age, 'everyday', plan), e = s && WEAR16.take(s.set, s.slug, 0); if (!e || e.state !== 1) return null; const c = cuff(e, p.O); if (c === null) return null;
      OWN.at = c + api.back; OWN.e = e; OWN.p = p; FP.uid = d.uid | 0; return OWN;
    } catch (x) { fail(x); return null; }
  };
  api.cuff = () => OWN.e ? cuff(OWN.e, OWN.p.O) : null;   /* metres from the wrist to the end of the cuff; below nought it lies on the hand */
  /* J: the arm 055t has just built, in the camera's own axes; Mm: those axes in the world */
  api.draw = function (J, Mm) {
    const keep = HU.bones;
    try {
      const O = OWN.p.O, s = J.S, right = J.side > 0, A = ARM[right ? 1 : 0], other = ARM[right ? 0 : 1], sh = A[0] * 3, el = A[1] * 3, wr = A[3] * 3;
      const wx = (v, r) => Mm[r] * v[0] + Mm[4 + r] * v[1] + Mm[8 + r] * v[2];   /* the camera's axes are left-handed, so frames are only ever built in the world's */
      frame(F, O[el] - O[wr], O[el + 1] - O[wr + 1], O[el + 2] - O[wr + 2], 0, 0, api.dorsal); frame(U, wx(J.ad, 0), wx(J.ad, 1), wx(J.ad, 2), wx(J.D, 0), wx(J.D, 1), wx(J.D, 2)); turn(RF, U, F);
      const at = (m, dx, dy, dz, r) => m[r] * dx + m[3 + r] * dy + m[6 + r] * dz, W = V; for (let r = 0; r < 3; r++) W[r] = wx(J.O, r) + Mm[12 + r] + U[3 + r] * api.back * s;
      for (let k = 1; k < 4; k++) { const j = A[k], o = j * 3, dx = O[o] - O[wr], dy = O[o + 1] - O[wr + 1], dz = O[o + 2] - O[wr + 2]; bone(j, RF, s, W[0] + at(RF, dx, dy, dz, 0) * s, W[1] + at(RF, dx, dy, dz, 1) * s, W[2] + at(RF, dx, dy, dz, 2) * s); }
      /* the upper arm: from the elbow to a shoulder below and beside the eye, turned from the forearm the short way */
      const eb = A[1] * 16, ex = B[eb + 12], ey = B[eb + 13], ez = B[eb + 14]; T[0] = J.side * .19; T[1] = -.25; T[2] = -.05; const tx = wx(T, 0) + Mm[12] - ex, ty = wx(T, 1) + Mm[13] - ey, tz = wx(T, 2) + Mm[14] - ez, tl = Math.hypot(tx, ty, tz) || 1;
      const ux = O[sh] - O[el], uy = O[sh + 1] - O[el + 1], uz = O[sh + 2] - O[el + 2], ul = Math.hypot(ux, uy, uz), ax = at(RF, ux, uy, uz, 0) / ul, ay = at(RF, ux, uy, uz, 1) / ul, az = at(RF, ux, uy, uz, 2) / ul, bx = tx / tl, by = ty / tl, bz = tz / tl;
      const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, co = Math.max(-.6, ax * bx + ay * by + az * bz), q = 1 / (1 + co);
      for (let c = 0; c < 3; c++) { const x = RF[c * 3], y = RF[c * 3 + 1], z = RF[c * 3 + 2], d = (cx * x + cy * y + cz * z) * q; F[c * 3] = x * co + (cy * z - cz * y) + cx * d; F[c * 3 + 1] = y * co + (cz * x - cx * z) + cy * d; F[c * 3 + 2] = z * co + (cx * y - cy * x) + cz * d; }
      const px = ex + at(F, ux, uy, uz, 0) * s, py = ey + at(F, ux, uy, uz, 1) * s, pz = ez + at(F, ux, uy, uz, 2) * s; bone(A[0], F, s, px, py, pz);
      /* the rest of him stands under that shoulder; the other arm is folded up to nothing */
      const yw = P.yaw || 0, c = Math.cos(yw), n = Math.sin(yw); U[0] = c; U[1] = 0; U[2] = -n; U[3] = 0; U[4] = 1; U[5] = 0; U[6] = n; U[7] = 0; U[8] = c;
      for (let j = 0; j < 26; j++) { if (j === A[0] || j === A[1] || j === A[2] || j === A[3]) continue; if (other.indexOf(j) >= 0) { B.fill(0, j * 16, j * 16 + 16); continue; } const dx = O[j * 3] - O[sh], dy = O[j * 3 + 1] - O[sh + 1], dz = O[j * 3 + 2] - O[sh + 2]; bone(j, U, s, px + at(U, dx, dy, dz, 0) * s, py + dy * s, pz + at(U, dx, dy, dz, 2) * s); }
      const bath = RIVER_BATH.state(), w = MATEO16.water ? MATEO16.water.wet : 0; opt.dirt = Math.min(1, .06 + (+law.dirt || 0) / 100 * .95); opt.blood = Math.min(1, (+P.blood107 || 0) / 70); opt.wet = Math.max(w, bath && bath.wetAt != null ? cl01(1 - (now71() - bath.wetAt) / 1.5) : 0);
      opt.off = plan.off; opt.feet = P.y; opt.t = performance.now() / 1000; opt.side = right ? 2 : 1;   /* only this one is drawn: a point of the folded one that hangs on the chest as well stood halfway between here and nowhere, and pulled a long splinter of cloth across the view */
      HU.bones = B; const Q = HAND1214.args, l16 = HH.oneLight16 && HH.oneLight16.on && Q && Q[1] ? HH.oneLight16.lamp(Q[1], Q[2] ?? .3, HAND1214.vis) : NONE;   /* the light the hand has: it was noon at any hour and in any cave */
      if (WEAR16.draw(OWN.e, OWN.p, l16, opt)) { api.draws++; api.last = OWN.e.key; }
    } catch (x) { fail(x); api.enabled = false; } finally { HU.bones = keep; }
  };
  const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  window.OWNSLEEVE16 = api; return api;
})();
