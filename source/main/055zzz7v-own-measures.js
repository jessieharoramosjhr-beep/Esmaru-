/* =====================================================================================================================
   055zzz7v OWNSIZE16: people who stand at their own height, on their own bones, with their own build. Made for the ship's company, for
   Jessie's "Everybody should be a main character in their own way".
   What: everybody's body comes from one shared shape, which grows as a whole: whoever is taller is larger all over, the head too, and
   long legs, long arms or a barrel of a chest cannot be asked for. Someone who carries `dna.bones` and `dna.build` (game/story/cast.json)
   has them:
     bones: where the joints lie, as shares of the height they stand at: sh (shoulder joint), hip, kn (knee), an (ankle); ua and fa, the
       length of upper arm and forearm (elbow to the crease of the wrist); shX and hipX, half the distance between the shoulder joints and
       between the hip joints. head: chin to crown in metres, because heads differ far less between people than heights do.
     build: how much wider and deeper than the shared shape. trunk: rows of [t, wide, front, back], t from 0 at the hip joint to 1 at the
       shoulder joint (over 1 the neck); arm: rows of [u, k], u 0 shoulder, 1 elbow, 2 wrist; leg: rows of [u, k], u 0 hip, 1 knee,
       2 ankle, 2.1 the foot. All of it is 1 where nothing is said. far: only for the figure the game draws; the person's own model has it
       already (Gil's belly and thin limbs, tools/people/cast/gil.py), and dump.cjs leaves it out.
   Why here: the shape and its joints are changed together, at the one place both come from (mhbShape). So the far figure, the clothes
   made on it, bodyDims, the poses, what a hand holds, and the model of their own that tools/people makes from the same shape
   (tools/people/dump.cjs) all stand on the same bones. Sizes changed in bodyDims alone would pull the far figure apart.
   dna.body1 === 'island' (055zzh) goes with it: the sculpted man that all others wear carries his hip joint at 0.565 to 0.58 of the height, the
   woman at 0.54 to 0.55; people have it at 0.53. So these seven stand on the shared shape before it, whose joints lie where a body has them.
   Old saves carry the dna they were begun with: whoever the cast list has given measures since gets them the first time their body is
   asked for (bodyV says which edition they have). Only the fields named in KEYS change; name, face, colours, clothes and uid stay.
   Research: docs/finish-five.md, Gil’s skeleton and the linked measurements report. [S, search] hip 0.530, knee 0.285, shoulder 0.818 of the height
   (Drillis and Contini 1966, in Winter); men of Castile in the late Middle Ages 164 to 169 cm. [G] what each one of the seven has.
   Cost: once for each body that is built, for those with measures only; for all others one comparison. Nothing per frame, nothing kept.
   S.ownSize16 === false: the shared body as before.
   ===================================================================================================================== */
const OWNSIZE16 = (() => {
  const api = { err: null, made: 0, moved: 0 }, KEYS = ['height', 'body1', 'bones', 'build', 'fatMap', 'musMap', 'bodyV'];
  const S3 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* a smooth line through points, never beyond them (Fritsch and Carlson); outside it goes on with the slope lo or hi */
  function line(X, Y, lo, hi) {
    const n = X.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]);
    for (let i = 0; i < n; i++) m[i] = i === 0 ? lo ?? d[0] : i === n - 1 ? hi ?? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 3 * (X[i + 1] - X[i - 1]) / ((2 * X[i + 1] - X[i] - X[i - 1]) / d[i - 1] + (X[i + 1] + X[i] - 2 * X[i - 1]) / d[i]);
    return x => { if (x <= X[0]) return Y[0] + (x - X[0]) * m[0]; if (x >= X[n - 1]) return Y[n - 1] + (x - X[n - 1]) * m[n - 1]; let i = 0; while (x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, u = t * t, w = u * t;
      return (2 * w - 3 * u + 1) * Y[i] + (w - 2 * u + t) * h * m[i] + (3 * u - 2 * w) * Y[i + 1] + (w - u) * h * m[i + 1]; };
  }
  const col = (T, c) => T && T.length > 1 ? line(T.map(r => r[0]), T.map(r => r[c] ?? 1), 0, 0) : () => 1;
  /* how far each point goes with the arm: the game's own groups (011: 4 upper arm, 5 forearm, 6 hand), eased over the skin of the shoulder */
  let ARM = null;
  function arms() {
    if (ARM) return ARM; const n = MB.n, gc = MB.gc, [r0, rn] = MB.R.b0, I = MB.idx; let a = new Float32Array(n), b = new Float32Array(n); const c = new Uint16Array(n); for (let i = 0; i < n; i++) a[i] = gc[i] === 4 || gc[i] === 5 || gc[i] === 6 ? 1 : 0;
    for (let t = r0; t < r0 + rn; t++) c[I[t]] += 2; for (let k = 0; k < 5; k++) { b.fill(0); for (let t = r0; t < r0 + rn; t += 3) { const p = I[t], q = I[t + 1], r = I[t + 2]; b[p] += a[q] + a[r]; b[q] += a[p] + a[r]; b[r] += a[p] + a[q]; } for (let i = 0; i < n; i++) if (c[i] && gc[i] !== 5 && gc[i] !== 6) a[i] = (a[i] + b[i] / c[i]) / 2; }
    return (ARM = a);
  }
  /* changes the shape R = {P, N, J, foot} of this person in place. top, chin: of their head in the same units (010) */
  function resize(dn, age, R) {
    const B = dn.bones || {}, F = dn.build || {}, P = R.P, J = R.J, n = MB.n, H0 = mhShape(dn, ageBucket(age)); if (!H0) return; const top = H0.P[MH.lm.top * 3 + 1], chin = H0.P[MH.lm.chin * 3 + 1];
    const H = height(dn, age), f = R.foot, s = B.head ? B.head / (top - chin) : H / (top - f), at = q => top - (H - q * H) / s, own = p => (p - f) / (top - f);      /* at: a share of the height in the shape's units, hung from the crown; own: the share the shared shape has there */
    const sh = J.shL[1], hp = J.hpL[1], kn = J.knL[1], an = J.anL[1], el = J.elL[1], wr = J.wrL[1];
    const Ysh = at(B.sh ?? own(sh)), Yhp = at(B.hip ?? own(hp)), Ykn = at(B.kn ?? own(kn)), Yan = at(B.an ?? own(an)), Yf = at(0);
    const Yel = B.ua ? Ysh - B.ua * H / s : Ysh - (sh - el), Ywr = B.fa ? Yel - (B.fa + .030 / 1.75) * H / s : Yel - (el - wr);      /* 055v takes 3 cm off below the elbow: the hand begins there */
    const go = line([f, an, kn, hp, sh, chin], [Yf, Yan, Ykn, Yhp, Ysh, chin], null, 1), arm = line([wr, el, sh], [Ywr, Yel, Ysh], 1, null);
    const jx = Math.abs(J.shL[0]), hx = Math.abs(J.hpL[0]), dx = B.shX ? B.shX * H / s - jx : 0, dh = B.hipX ? B.hipX * H / s - hx : 0, mid = (J.shL[2] + J.hpL[2]) / 2, W = arms();
    const tw = col(F.trunk, 1), tf = col(F.trunk, 2), tb = col(F.trunk, 3), ta = col(F.arm, 1), tl = col(F.leg, 1), crotch = hp - (top - f) * .043, span = sh - hp, wide1 = (jx + dx) / jx;
    for (let i = 0; i < n; i++) {
      const k = i * 3, x = P[k], y = P[k + 1], z = P[k + 2], sg = x < 0 ? -1 : 1, ax = x * sg, a = W[i], t = (y - hp) / span, l = (1 - S3(crotch - .55, crotch + .65, y)) * (1 - a);      /* a: with the arm, l: with the leg */
      const w = tw(t), d = z > mid ? tf(t) : tb(t), over = S3(.80, .98, t) * (1 - S3(1.12, 1.35, t)); let X = ax * (w + (wide1 - 1) * over), Y = go(y), Z = mid + (z - mid) * d;      /* the top of the trunk goes out with the shoulder joints */
      if (l > 0) { const u = y >= kn ? (hp - y) / (hp - kn) : 1 + (kn - y) / (kn - an), q = tl(u), xl = hx + dh + (ax - hx) * q, zl = J.knL[2] + (z - J.knL[2]) * q; X += (xl - X) * l; Z += (zl - Z) * l; }
      if (a > 0) { const u = y >= el ? (sh - y) / (sh - el) : 1 + (el - y) / (el - wr), q = ta(u), xa = jx + dx + (ax - jx) * q, za = J.shL[2] + (z - J.shL[2]) * q, ya = y >= sh ? go(y) : arm(y); X += (xa - X) * a; Y += (ya - Y) * a; Z += (za - Z) * a; }
      P[k] = X * sg; P[k + 1] = Y; P[k + 2] = Z;
    }
    let foot = 1e9; for (let i = 1; i < P.length; i += 3) foot = Math.min(foot, P[i]); const df = Yf - foot; if (Math.abs(df) > 1e-6) for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y < Yan) P[i * 3 + 1] = y + df * (Yan - y) / Math.max(1e-6, Yan - foot); }
    R.foot = Yf;
    for (const c of ['L', 'R']) { const q = c === 'L' ? 1 : -1, set = (k, x, y) => { J[k + c][0] = q * x; J[k + c][1] = y; }; set('sh', jx + dx, Ysh); set('el', jx + dx, Yel); set('wr', jx + dx, Ywr); set('hp', hx + dh, Yhp); set('kn', hx + dh, Ykn); set('an', hx + dh, Yan); }
    for (const k of ['pelvis', 'neck', 'head']) if (J[k]) J[k][1] = go(J[k][1]);
    normals(P, R.N); R.own16 = 1; api.made++;
  }
  function normals(P, N) {
    N.fill(0); const n = MB.n, I = MB.idx, [r0, rn] = MB.R.b0; for (let t = r0; t < r0 + rn; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
    let g = 0; for (let i = 0; i < n; i++) g += N[i * 3] * P[i * 3] + N[i * 3 + 2] * (P[i * 3 + 2] - .1); const q = g < 0 ? -1 : 1; for (let i = 0; i < n; i++) { const l = (Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1) * q; N[i * 3] /= l; N[i * 3 + 1] /= l; N[i * 3 + 2] /= l; }
  }
  /* the height bodyDims gives them, asked before the sizes are taken from the shape */
  const dims0 = bodyDims, height = (dn, age) => { const keep = dn.uid; dn.uid = 0; try { return dims0(dn, age).H; } finally { dn.uid = keep; } };      /* without a uid 011 leaves the first sizes alone */
  /* whoever the cast list has given measures since this save was begun */
  const spec = dn => { try { const q = dn.castId && CAST_SPEC112[dn.castId]; return q && q.dna && q.dna.bodyV ? q.dna : null; } catch (_) { return null; } };
  function current(dn) {
    if (!dn || !dn.castId) return; const q = spec(dn); if (!q || dn.bodyV === q.bodyV) return; for (const k of KEYS) if (q[k] !== undefined) dn[k] = typeof q[k] === 'object' ? JSON.parse(JSON.stringify(q[k])) : q[k]; else delete dn[k];
    dn._v = (dn._v || 0) + 1; api.moved++;
  }
  api.current = current; api.on = dn => !!dn && !!(dn.bones || dn.build) && S.ownSize16 !== false;
  { const old = mhbShape; mhbShape = function (dn, age) { try { current(dn); } catch (e) { api.err = String(e); } const R = old.apply(this, arguments);
      if (R && !R.own16 && dn && (dn.bones || dn.build) && S.ownSize16 !== false && (age ?? 30) >= 16) try { resize(dn, age, R); } catch (e) { R.own16 = 1; api.err = String(e && e.stack || e).slice(0, 400); console.warn('own size', e); } return R; }; }
  { const old = bodyDims; bodyDims = function (dn) { try { current(dn); } catch (e) { api.err = String(e); } return old.apply(this, arguments); }; }
  return api;
})();
try { window.OWNSIZE16 = OWNSIZE16; } catch (_) {}
