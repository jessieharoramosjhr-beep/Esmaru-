/* =====================================================================================================================
   055zzzzzzzh STILLCLOTH16: the clothes of somebody who sits on the ground fall into place, and then lie there. Work sheet 58,
   docs/CLOTHING.md, docs/PERFORMANCE.md.
   Jessie, 24 Dec 2026: "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of
   interacting with the skin the way real fabric would"; 28 Dec: "Like I want the game to run extremely smoothly."
   Why: at the first supper every place on a skirt, a shawl or a cape jumped 5 to 17 mm from one picture to the next, forwards and back, for as
   long as people sat there. A skirt stood over the lap like a dome or a board, and it all cost a fifth of the picture's time. 032 works cloth
   out for people who walk: it has speed, it swings, and a push out of the body leaves most of its speed behind, so what lies on a thigh keeps
   bouncing off it. Cloth on a lap does something else. It sinks under its own weight until the body or the ground holds it, rubbing keeps it
   there, and it stays until what is under it moves. [G]
   What, only for people who sit on the ground (SUPPERMAT16.lap):
     1. it falls without speed. In each round every place sinks a little, the weave pulls it together again, it is put out of the body wherever it
        went in, and what touches keeps half its sideways movement back. The step grows while the cloth is really falling and shrinks when it lies;
     2. where it came to rest is its home: every place is remembered against the bones it lies on, with the way back worked out exactly (a hip is
        higher than it is wide and breathes, so its directions are not square; the short way let the skirts creep off the thighs within a minute);
     3. in every picture one question: how far has the body gone from the pose the cloth came to rest in? Less than 1.2 cm: it lies at home, one
        pass over its points, breath included. Further: a skirt, always, and a cape or shawl up to 6 cm, are worked out from home, two rounds, so
        the same pose always gives the same folds and nothing builds up; then they sleep again. An arm that goes far takes a cape or a shawl along
        from where it is, and home draws it back as the arm comes down;
     4. somebody who really sits differently (8 cm, for 25 pictures) gets another home: a hidden copy falls in the course of the next pictures and
        the cloth goes over to it gently. Homes are kept (48 pieces, five each) longer than the piece itself: after a cut, or when 051 has let go of
        what nobody saw for four seconds, the cloth lies in its folds in the first picture;
     5. the body it lies on is closed: the measured outlines of thigh and shin end at the joints, so a drawn-up knee and the root of a thigh were
        open. Knees are balls here, and thighs go on to the hip;
     6. a skirt has room: hide is cut wider at the hem than the tube 032 hangs round straight legs, stalks of rush fan out, stiff along and free
        of one another. Between the thighs it may sink to the shins;
     7. a finer piece (24 by 11 places in place of a phone's 12 by 7) for as long as they sit, or a knee comes through between two places. It
        costs little, for it lies still nearly all the time. When they stand up the coarse one takes over, lying as this one lay;
     8. what lies over a skirt is laid on it, at the distance it was cut with, and goes where the skirt goes.
   Measured at the first supper as an iPhone (28 Dec, this machine): a place on the four people's clothes went 10.4 mm from one picture to the next
   and goes .03 mm now; 1.5 ms a picture in place of 6.2; 3.5 of a hundred places inside the body, before 7.
   Cost: nothing new is made in a picture (only the finer piece, once, when somebody sits down near by). What is awake shares a fixed number of
   rounds in each picture, those that waited longest first.
   Off with ?stillcloth=old. Test: tests/still-cloth.cjs
   ===================================================================================================================== */
const STILLCLOTH16 = { on: true, err: null, solved: 0, slept: 0, waited: 0, laid: 0, woke: 0, rounds: 0, finer: 0, homes: 0, known: 0, ms: 0 };
HH.stillCloth16 = (() => {
  const M = STILLCLOTH16; try { if (/[?&]stillcloth=old/.test(location.search)) M.on = false; } catch (_) {}
  const parts = typeof CLOTH16 !== 'undefined' && CLOTH16.parts; if (!parts) { M.on = false; return M; }
  const { carry, LEG } = parts, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  /* the bones a piece minds: what hangs from the hips the trunk, thighs and shins; what hangs from the shoulders the hips and both arms */
  const LOWER = [1, 7, 9, 8, 10], UPPER = [0, 11, 13, 3, 5, 4, 6];
  /* metres and rounds. wake: how far a bone goes before the cloth on it is worked out again. sagLow, sagHigh: how far a place sinks in one round. start, more: rounds for somebody who is there all at once,
     and how many more may follow; far: the same from more than NEAR metres; again: after waking; per: in one picture; ease: how much of a picture's change is let in. wide, fan: extra room at the hem, hide and stalks;
     sink: how far under the legs' own surface the middle of a skirt may go, lie: the same on the legs; rub: how much of its sideways movement what touches keeps back. thigh, chest, cap: how far the cloth keeps off
     thighs and shins, off the trunk, off the middle of a knee; root, knee: how far a thigh goes on past its outline, at the hip and at the knee. stalk: how stiff a stalk is along itself */
  const T = M.tune = { wake: .010, sagLow: .0014, sagHigh: .013, start: 60, more: 70, far: 14, again: 22, per: 3, ease: .34, wide: .7, fan: .5, sink: .36, lie: .16, rub: .5, home: .1, same: .012, close: .06, anew: .08, back: .1, thigh: .026, chest: .016, cap: .094, root: .14, knee: .07, stalk: .3 };
  const NEAR = 7, budget = () => S.phone1202 === true ? 1100 : 2600;   /* places times rounds in one picture, for everybody together */
  let keep = new Float32Array(3 * 300), frame = -1, spent = 0, made = -1, calls = 0;

  /* ---------- 1. where the bones have gone, and how a place goes with them ---------- */
  /* how a bone lies against the piece's own: where it begins and two of its directions, nine numbers */
  function pose(B, pin, b, o, A) {
    const p = pin * 16, m = b * 16, x = B[m + 12] - B[p + 12], y = B[m + 13] - B[p + 13], z = B[m + 14] - B[p + 14];
    for (let k = 0; k < 3; k++) { const a = B[p + k * 4], c = B[p + k * 4 + 1], d = B[p + k * 4 + 2], s2 = a * a + c * c + d * d || 1; A[o + k] = (a * x + c * y + d * z) / s2; A[o + 3 + k] = (a * B[m + 4] + c * B[m + 5] + d * B[m + 6]) / s2; A[o + 6 + k] = (a * B[m] + c * B[m + 1] + d * B[m + 2]) / s2; }
  }
  /* the farthest anything on those bones has gone since A was written: a place 25 cm along the limb, 8 cm beside it. first: how much the first of them counts (a leaning trunk hardly touches a skirt) */
  function gone(now, A, n, first) { let most = 0; for (let i = 0; i < n; i += 9) { const d = (i ? 1 : first) * (Math.hypot(now[i] - A[i], now[i + 1] - A[i + 1], now[i + 2] - A[i + 2]) + .25 * Math.hypot(now[i + 3] - A[i + 3], now[i + 4] - A[i + 4], now[i + 5] - A[i + 5]) + .08 * Math.hypot(now[i + 6] - A[i + 6], now[i + 7] - A[i + 7], now[i + 8] - A[i + 8])); if (d > most) most = d; } return most; }
  /* where the bones alone would have a place, and which way is out there: a skirt between hips, thighs and shins as it was cut, everything else with the bone it hangs from */
  const at = new Float64Array(6);
  function base(pc, B, lap, i) {
    const G = pc.leg16; if (!G) { const m = pc.pinB * 16; at[0] = B[m + 12]; at[1] = B[m + 13]; at[2] = B[m + 14]; return; }
    let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0; const g = i * 24, ax = G[g + 20], az = G[g + 21];
    for (let b = 0; b < 5; b++) { const w = G[g + b * 4]; if (w < .001) continue; const m = LEG[b] * 16, u = G[g + b * 4 + 1], v = G[g + b * 4 + 2], t = G[g + b * 4 + 3]; x += w * (lap[m] * u + lap[m + 4] * v + lap[m + 8] * t + lap[m + 12]); y += w * (lap[m + 1] * u + lap[m + 5] * v + lap[m + 9] * t + lap[m + 13]); z += w * (lap[m + 2] * u + lap[m + 6] * v + lap[m + 10] * t + lap[m + 14]);
      nx += w * (lap[m] * ax + lap[m + 8] * az); ny += w * (lap[m + 1] * ax + lap[m + 9] * az); nz += w * (lap[m + 2] * ax + lap[m + 10] * az); }
    at[0] = x; at[1] = y; at[2] = z; at[3] = nx; at[4] = ny; at[5] = nz;
  }
  /* how far each place lies from there, in the piece's own bone, so it can be found again wherever the body has gone. The way back is the exact one: a hip is higher than it is wide and breathes, so its three
     directions are not square to one another, and with each direction taken by itself every picture moved a hem by up to two centimetres: after a minute of supper the skirts had crept off the thighs (28 Dec 2026) */
  function bind(pc, B, lap, D) {
    const p = pc.p, m = pc.pinB * 16, a = B[m], b = B[m + 1], c = B[m + 2], d = B[m + 4], e = B[m + 5], f = B[m + 6], g = B[m + 8], h = B[m + 9], j = B[m + 10], ux = e * j - f * h, uy = f * g - d * j, uz = d * h - e * g, q = 1 / (a * ux + b * uy + c * uz || 1);
    for (let i = 0; i < pc.N; i++) { const o = i * 3; base(pc, B, lap, i); const x = (p[o] - at[0]) * q, y = (p[o + 1] - at[1]) * q, z = (p[o + 2] - at[2]) * q; D[o] = ux * x + uy * y + uz * z; D[o + 1] = (h * c - j * b) * x + (j * a - g * c) * y + (g * b - h * a) * z; D[o + 2] = (b * f - c * e) * x + (c * d - a * f) * y + (a * e - b * d) * z; }
  }
  function find(pc, B, lap, D, to) { const p = to || pc.p, q = to || pc.q, m = pc.pinB * 16; for (let i = 0; i < pc.N; i++) { const o = i * 3; base(pc, B, lap, i); const x = D[o], y = D[o + 1], z = D[o + 2]; for (let k = 0; k < 3; k++) p[o + k] = q[o + k] = at[k] + B[m + k] * x + B[m + 4 + k] * y + B[m + 8 + k] * z; } }
  function pins(pc, B) { const m = pc.pinB * 16, p = pc.p, q = pc.q, L = pc.pinL; for (let a = 0; a < pc.C; a++) { const o = pc.pinIdx[a] * 3, x = L[a * 3], y = L[a * 3 + 1], z = L[a * 3 + 2]; for (let k = 0; k < 3; k++) p[o + k] = q[o + k] = B[m + k] * x + B[m + 4 + k] * y + B[m + 8 + k] * z + B[m + 12 + k]; } }

  /* ---------- 2. the body it lies on ---------- */
  const sph = [0, 0, 0], off = new Float32Array(64), root = new Float32Array(64), end = new Float32Array(64), cap = new Float32Array(8), one = new Float32Array(16);
  /* only when something is worked out: what sleeps needs none of it */
  function bones(st, B, sc) { if (st.bones16 === calls) return; st.bones16 = calls; const L = st.P.list; if (!st.invA || st.invA.length !== L.length * 16) { st.invA = new Float32Array(L.length * 16); st.sphA = new Float32Array(L.length * 4); }
    for (let k = 0; k < L.length; k++) { const b = L[k].b, P = L[k].P; for (let c = 0; c < 16; c++) one[c] = B[b * 16 + c]; isw117Inv(one, ISW117_TMP.m); st.invA.set(ISW117_TMP.m, k * 16); isw117Xf(B, b * 16, P.cmx, P.ymid, P.cmz, sph); st.sphA[k * 4] = sph[0]; st.sphA[k * 4 + 1] = sph[1]; st.sphA[k * 4 + 2] = sph[2]; st.sphA[k * 4 + 3] = (P.half + P.rmax) * sc * 1.05 + .04 * sc; } st.k0 = st.P.k0; }
  /* how far this piece keeps off each part, and how far each part goes on. A top lies between a shawl and the chest, and a shawl lies on the skirt */
  function gaps(st, pc, B, sc) {
    const L = st.P.list, K = pc.K16 || 1, low = !!pc.leg16; for (let k = 0; k < L.length; k++) { const b = L[k].b, thigh = b === 7 || b === 9, leg = b > 6 && b < 11, dy = L[k].P.dy * .3; off[k] = (pc.margin + (low ? leg ? T.thigh : 0 : leg || b === 0 ? .018 : T.chest) * K) * sc; root[k] = thigh ? T.root * K : leg ? T.knee * K : dy; end[k] = thigh ? T.knee * K : dy; }
    if (low) for (let c = 0; c < 2; c++) { const b = (c ? 10 : 8) * 16; cap[c * 4] = B[b + 12]; cap[c * 4 + 1] = B[b + 13]; cap[c * 4 + 2] = B[b + 14]; cap[c * 4 + 3] = (T.cap * K + pc.margin) * sc; }
  }
  /* one place out of one part of the body, as isw117CollideAt (032) does it; here the outline goes on past where it was measured */
  function push(P, bo, B, V, io, p, o, m, sc, past, below) {
    const x = p[o], y0 = p[o + 1], z = p[o + 2], ly = V[io + 1] * x + V[io + 5] * y0 + V[io + 9] * z + V[io + 13]; if (ly > P.y1 + past || ly < P.y0 - below) return 0; const lx = V[io] * x + V[io + 4] * y0 + V[io + 8] * z + V[io + 12], lz = V[io + 2] * x + V[io + 6] * y0 + V[io + 10] * z + V[io + 14];
    const NS = P.NS, NA = P.NA; let yy = (ly - P.y0) / P.dy; yy = yy < 0 ? 0 : yy > NS - 1 ? NS - 1 : yy; const s = NS < 2 ? 0 : Math.min(NS - 2, Math.floor(yy)), fy = NS < 2 ? 0 : yy - s, s1 = NS < 2 ? s : s + 1, cx = P.cx[s] + (P.cx[s1] - P.cx[s]) * fy, cz = P.cz[s] + (P.cz[s1] - P.cz[s]) * fy, dx = lx - cx, dz = lz - cz, d2 = dx * dx + dz * dz, mm = m / sc, rq = P.rmax + mm; if (d2 >= rq * rq) return 0;
    let a = Math.atan2(dz, dx) * .15915494; a -= Math.floor(a); const ak = a * NA - .5, k0 = Math.floor(ak), fa = ak - k0, ka = ((k0 % NA) + NA) % NA, kb = ka + 1 === NA ? 0 : ka + 1, r = P.r, r0 = r[s * NA + ka] * (1 - fa) + r[s * NA + kb] * fa, r1 = r[s1 * NA + ka] * (1 - fa) + r[s1 * NA + kb] * fa, R = r0 + (r1 - r0) * fy + mm;
    if (d2 >= R * R) return 0; const d = Math.sqrt(d2), k = d > 1e-5 ? R / d : 0, nx = d > 1e-5 ? cx + dx * k : cx + R, nz = d > 1e-5 ? cz + dz * k : cz; p[o] = B[bo] * nx + B[bo + 4] * ly + B[bo + 8] * nz + B[bo + 12]; p[o + 1] = B[bo + 1] * nx + B[bo + 5] * ly + B[bo + 9] * nz + B[bo + 13]; p[o + 2] = B[bo + 2] * nx + B[bo + 6] * ly + B[bo + 10] * nz + B[bo + 14]; return 1;
  }
  function knees(p, o) { let h = 0; for (let c = 0; c < 8; c += 4) { const x = p[o] - cap[c], y = p[o + 1] - cap[c + 1], z = p[o + 2] - cap[c + 2], R = cap[c + 3], d2 = x * x + y * y + z * z; if (d2 >= R * R || d2 < 1e-8) continue; const k = R / Math.sqrt(d2); p[o] = cap[c] + x * k; p[o + 1] = cap[c + 1] + y * k; p[o + 2] = cap[c + 2] + z * k; h = 1; } return h; }
  /* every place out of the body. Arms and hands remember which side the cloth was on (isw117Sided, 032) */
  function touch(st, pc, B, sc) {
    const L = st.P.list, Q = st.sphA, I = st.invA, cand = pc.cand, nc = pc.nc, p = pc.p, hit = pc.hit, inv = pc.inv, low = !!pc.leg16;
    for (let i = 0; i < pc.N; i++) { if (!inv[i]) continue; const o = i * 3; let h = 0;
      for (let c = 0; c < nc; c++) { const k = cand[c], m = off[k], x = p[o] - Q[k * 4], y = p[o + 1] - Q[k * 4 + 1], z = p[o + 2] - Q[k * 4 + 2], R = Q[k * 4 + 3] + m; if (x * x + y * y + z * z > R * R) continue; const b = L[k].b; h |= ISW117_LIMBS.has(b) ? isw117Sided(L[k].P, b * 16, B, I, k * 16, p, o, m, sc, pc, i, k) : push(L[k].P, b * 16, B, I, k * 16, p, o, m, sc, root[k], end[k]); }
      if (low) h |= knees(p, o); if (h) hit[i] = 1; }
  }
  /* and the cloth between the places: the middle of every square, and the middles of two of its sides for what hangs from the shoulders (its squares are wide) and round the knees. A corner takes the mean of what is asked of it */
  let sum = new Float32Array(4 * 300); const mid = new Float32Array(3), side = { sideK: new Int16Array(1), sideA: new Float32Array(1), sideT: new Uint8Array(1) };
  function between(st, pc, B, sc) {
    const L = st.P.list, Q = st.sphA, I = st.invA, cand = pc.cand, nc = pc.nc, p = pc.p, inv = pc.inv, R = pc.R, C = pc.C, n = pc.closed ? C : C - 1, low = !!pc.leg16, Z = pc.sideT, W = pc.sideK; if (sum.length < pc.N * 4) sum = new Float32Array(pc.N * 4); sum.fill(0, 0, pc.N * 4);
    for (let a = 0; a < n; a++) { const a1 = a + 1 === C ? 0 : a + 1; for (let r = 0; r < R - 1; r++) for (let w = 0; w < 3; w++) {
      const i0 = a * R + r, i1 = w === 2 ? i0 + 1 : a1 * R + r, i2 = w ? i1 : i1 + 1, i3 = w ? i0 : i0 + 1, free = inv[i0] + inv[i1] + inv[i2] + inv[i3]; if (!free) continue; const x = (p[i0 * 3] + p[i1 * 3] + p[i2 * 3] + p[i3 * 3]) * .25, y = (p[i0 * 3 + 1] + p[i1 * 3 + 1] + p[i2 * 3 + 1] + p[i3 * 3 + 1]) * .25, z = (p[i0 * 3 + 2] + p[i1 * 3 + 2] + p[i2 * 3 + 2] + p[i3 * 3 + 2]) * .25; mid[0] = x; mid[1] = y; mid[2] = z; let h = 0;
      if (!low || !w) for (let c = 0; c < nc; c++) { const k = cand[c], m = off[k], dx = mid[0] - Q[k * 4], dy = mid[1] - Q[k * 4 + 1], dz = mid[2] - Q[k * 4 + 2], q = Q[k * 4 + 3] + m; if (dx * dx + dy * dy + dz * dz > q * q) continue; const P = L[k].P, b = L[k].b;
        if (ISW117_LIMBS.has(b)) { const e = Z[i0] > 0 && W[i0] === k ? i0 : Z[i1] > 0 && W[i1] === k ? i1 : Z[i2] > 0 && W[i2] === k ? i2 : Z[i3] > 0 && W[i3] === k ? i3 : -1; if (e >= 0) { side.sideK[0] = k; side.sideA[0] = pc.sideA[e]; side.sideT[0] = 1; h |= isw117Sided(P, b * 16, B, I, k * 16, mid, 0, m, sc, side, 0, k); continue; } }
        h |= push(P, b * 16, B, I, k * 16, mid, 0, m, sc, root[k], end[k]); }
      if (low) h |= knees(mid, 0); if (!h) continue; let dx = mid[0] - x, dy = mid[1] - y, dz = mid[2] - z; const l = Math.sqrt(dx * dx + dy * dy + dz * dz), g = (l > .035 * sc ? .035 * sc / l : 1) * Math.min(2, 4 / free); dx *= g; dy *= g; dz *= g;
      for (let c = 0; c < 4; c++) { const i = c === 0 ? i0 : c === 1 ? i1 : c === 2 ? i2 : i3, o = i * 4; if (!inv[i]) continue; sum[o] += dx; sum[o + 1] += dy; sum[o + 2] += dz; sum[o + 3]++; } } }
    for (let i = 0; i < pc.N; i++) { const o = i * 4, w = sum[o + 3]; if (!w) continue; p[i * 3] += sum[o] / w; p[i * 3 + 1] += sum[o + 1] / w; p[i * 3 + 2] += sum[o + 2] / w; pc.hit[i] = 1; }
  }
  /* a skirt stays by its legs: no farther from where they would carry it than its length allows, and not inside them; between them it may sink, down to the shins. Nothing goes under the ground */
  function guide(pc, B, lap, sc, floor) {
    const G = pc.leg16, p = pc.p, K = pc.K16 || 1; for (let i = 0; i < pc.N; i++) { if (!pc.inv[i]) continue; const o = i * 3, g = i * 24; base(pc, B, lap, i); if (at[1] < floor) at[1] = floor;
      const L = G[g + 4] + G[g + 12], R = G[g + 8] + G[g + 16], t = L + R, both = t > .01 ? 4 * L * R / t : 0, lim = (G[g + 22] * 1.9 + both * T.sink * K) * sc, back = (G[g + 23] + (t * T.lie + both * T.sink) * K) * sc;
      let dx = p[o] - at[0], dy = p[o + 1] - at[1], dz = p[o + 2] - at[2]; const d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > lim) { const k = lim / d; dx *= k; dy *= k; dz *= k; }
      const l = Math.sqrt(at[3] * at[3] + at[4] * at[4] + at[5] * at[5]) || 1, s = (dx * at[3] + dy * at[4] + dz * at[5]) / l; if (s < -back) { const k = (-back - s) / l; dx += at[3] * k; dy += at[4] * k; dz += at[5] * k; }
      p[o] = at[0] + dx; p[o + 1] = at[1] + dy; p[o + 2] = at[2] + dz; if (p[o + 1] < floor) p[o + 1] = floor; }
  }

  /* ---------- 3. how it falls into place ---------- */
  /* what holds it together while it lies: which places, how long, how stiff, and whether it may be shorter. Made once a piece */
  function grip(pc) {
    if (pc.grip16) return pc.grip16; const n = pc.cR.length, R = pc.R, C = pc.C, rm = pc.restM, stem = pc.mat === 'rush' || pc.mat === 'palm', mat = pc.mat === 'plait', wide = pc.leg16 ? stem ? T.fan : T.wide : 0, k = new Float32Array(n), l = new Float32Array(n), both = new Uint8Array(n);
    for (let c = 0; c < n; c++) { const i = pc.cI[c * 2], j = pc.cI[c * 2 + 1], ra = i % R, rb = j % R; let da = Math.abs(Math.floor(j / R) - Math.floor(i / R)); if (pc.closed) da = Math.min(da, C - da); const dr = Math.abs(rb - ra), s = 1 + wide * (ra + rb) / 2 / (R - 1), dx = Math.hypot(rm[i * 3] - rm[j * 3], rm[i * 3 + 2] - rm[j * 3 + 2]), dy = rm[i * 3 + 1] - rm[j * 3 + 1];
      l[c] = da ? Math.hypot(dx * s, dy) : pc.cR[c]; both[c] = da + dr === 1 || !da && (stem || mat) ? 1 : 0;
      k[c] = !da ? dr === 1 ? 1 : stem ? T.stalk : mat || pc.mat === 'fur' ? .5 : .32 : da === 1 ? dr ? stem ? .06 : mat ? .4 : .34 : stem ? .35 : .9 : stem ? .02 : mat ? .25 : .12; }
    return pc.grip16 = { k, l, both };
  }
  function round(st, pc, B, lap, sc, floor, s, aim) {
    const N = pc.N, R = pc.R, p = pc.p, inv = pc.inv, G = grip(pc), k = G.k, l = G.l, both = G.both, cI = pc.cI, nC = k.length, P0 = keep, hit = pc.hit, sag = s.sag; for (let i = 0; i < N; i++) { const o = i * 3; P0[o] = p[o]; P0[o + 1] = p[o + 1]; P0[o + 2] = p[o + 2]; hit[i] = 0; if (!inv[i]) continue; if (aim) { p[o] += (aim[o] - p[o]) * T.home; p[o + 1] += (aim[o + 1] - p[o + 1]) * T.home; p[o + 2] += (aim[o + 2] - p[o + 2]) * T.home; } p[o + 1] -= sag; }
    for (let it = 0; it < 3; it++) {
      for (let c = 0; c < nC; c++) { const i = cI[c * 2], j = cI[c * 2 + 1], wi = inv[i], wj = inv[j], ws = wi + wj; if (!ws) continue; const i3 = i * 3, j3 = j * 3, dx = p[j3] - p[i3], dy = p[j3 + 1] - p[i3 + 1], dz = p[j3 + 2] - p[i3 + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, rest = l[c] * sc; let f = (d - rest) / d * k[c] / ws; if (d < rest && !both[c]) f *= .25; const fi = f * wi, fj = f * wj; p[i3] += dx * fi; p[i3 + 1] += dy * fi; p[i3 + 2] += dz * fi; p[j3] -= dx * fj; p[j3 + 1] -= dy * fj; p[j3 + 2] -= dz * fj; }
      /* never farther from where it hangs than the cloth between allows */
      for (let a = 0; a < pc.C; a++) { const i0 = pc.pinIdx[a], o0 = i0 * 3; for (let r = 1; r < R; r++) { const i = i0 + r, o = i * 3, dx = p[o] - p[o0], dy = p[o + 1] - p[o0 + 1], dz = p[o + 2] - p[o0 + 2], d2 = dx * dx + dy * dy + dz * dz, m = pc.teth[i] * sc; if (inv[i] && d2 > m * m) { const q = m / Math.sqrt(d2); p[o] = p[o0] + dx * q; p[o + 1] = p[o0 + 1] + dy * q; p[o + 2] = p[o0 + 2] + dz * q; } } } }
    touch(st, pc, B, sc); between(st, pc, B, sc); touch(st, pc, B, sc); if (pc.leg16) guide(pc, B, lap, sc, floor);
    let fall = 0, free = 0, go = 0; const slip = 1 - T.rub; for (let i = 0; i < N; i++) { if (!inv[i]) continue; const o = i * 3; if (hit[i] > .5) { p[o] = P0[o] + (p[o] - P0[o]) * slip; p[o + 2] = P0[o + 2] + (p[o + 2] - P0[o + 2]) * slip; } const dy = P0[o + 1] - p[o + 1]; go += Math.abs(p[o] - P0[o]) + Math.abs(dy) + Math.abs(p[o + 2] - P0[o + 2]); free++; fall += dy; }
    s.fall = fall / Math.max(1, free) / sag; s.go = go / Math.max(1, free); M.rounds++;
  }
  /* n rounds, fewer if it has come to rest: six in a row in which a place moves a millimetre in all */
  function rounds(st, pc, B, lap, sc, floor, s, n, aim) {
    if (keep.length < pc.N * 3) keep = new Float32Array(pc.N * 3); bones(st, B, sc); isw117Cand(st, pc, sc); gaps(st, pc, B, sc);
    for (let q = 0; q < n && s.left > 0; q++) { if (q % 8 === 7) isw117Cand(st, pc, sc); round(st, pc, B, lap, sc, floor, s, aim); s.left--; s.sag = aim ? T.sagLow : s.fall > .35 ? Math.min(T.sagHigh, s.sag * 1.22) : Math.max(T.sagLow, s.sag * .78); if (s.go < .0011 && s.sag <= T.sagLow) { if (++s.calm > 5) s.left = 0; } else s.calm = 0; }
    pc.q.set(pc.p);
  }
  /* where it begins, for somebody who is there all at once: a skirt as the legs carry it; what hangs from the shoulders as it was cut, its front gathered above the lap */
  function begin(st, pc, B, lap, sc, floor) {
    const p = pc.p, N = pc.N; pc.sideT.fill(0); pc.fresh = false; if (pc.leg16) { for (let i = 0; i < N; i++) { base(pc, B, lap, i); const o = i * 3; p[o] = at[0]; p[o + 1] = Math.max(at[1], floor); p[o + 2] = at[2]; } return; }
    const m = pc.pinB * 16, O = st.P.O[pc.pinB], rm = pc.restM, K = pc.K16 || 1, zc = st.P.core.cmz, top = Math.max(B[7 * 16 + 13], B[9 * 16 + 13]) + .085 * K * sc;
    for (let i = 0; i < N; i++) { const o = i * 3, x = rm[o] - O[0], y = rm[o + 1] - O[1], z = rm[o + 2] - O[2]; for (let k = 0; k < 3; k++) p[o + k] = B[m + k] * x + B[m + 4 + k] * y + B[m + 8 + k] * z + B[m + 12 + k]; if (rm[o + 2] - zc < .03 * K) { const t = top + .004 * (pc.R - 1 - i % pc.R) * sc; if (p[o + 1] < t) p[o + 1] = t; } }
  }
  const now9 = new Float32Array(9 * 8), note = A => { for (let i = A.length; i--;) A[i] = now9[i]; };
  let aim = new Float32Array(3 * 300);
  /* where somebody's clothes have come to rest, and how they sat then: a few ways of sitting for every piece. They are kept when 051 forgets who has not been seen for four seconds: the lens comes back, and
     everything lies as it lay. And whoever sits again as they sat before gets the same folds again, or a cape would slide off a shoulder a little further with every gesture */
  const HOMES = new Map(), nameOf = (st, pc) => st.uid + ':' + pc.kind + pc.C + 'x' + pc.R + ':' + pc.mat + ':' + pc.teth[pc.N - 1].toFixed(3);
  /* the copy that falls, out of sight: it changes places with the piece for as long as it is worked out */
  function trade(pc, f) { let a = pc.p; pc.p = f.p; f.p = a; a = pc.q; pc.q = f.q; f.q = a; a = pc.sideK; pc.sideK = f.K; f.K = a; a = pc.sideA; pc.sideA = f.A; f.A = a; a = pc.sideT; pc.sideT = f.T; f.T = a; }
  function drop(f, rounds) { f.on = true; f.born = false; f.did = 0; f.left = rounds; f.sag = .006; f.fall = f.go = 1; f.calm = 0; }
  /* what hangs from the shoulders falls from where it is: an arm may be under it, and has to stay there */
  function slide(pc, s) { const f = s.f; drop(f, T.start); f.born = true; f.sag = T.sagLow * 2; f.p.set(pc.p); f.q.set(pc.p); f.K.set(pc.sideK); f.A.set(pc.sideA); f.T.set(pc.sideT); f.D.set(s.D); }
  function known(s, n, first) { const L = HOMES.get(s.name); let best = null, bd = T.anew; if (L) for (let i = 0; i < L.length; i++) { const d = gone(now9, L[i].at, n, first); if (d < bd) { bd = d; best = L[i]; } } return best; }
  function falls(st, pc, B, lap, sc, floor, f, n) {
    trade(pc, f); try { if (f.born) { find(pc, B, lap, f.D); pins(pc, B); for (let i = 0; i < pc.N; i++) if (pc.sideT[i]) pc.sideT[i]--; } else { begin(st, pc, B, lap, sc, floor); pins(pc, B); f.born = true; } carry(pc, B); const left = f.left; rounds(st, pc, B, lap, sc, floor, f, n, null); f.did += left - f.left; if (f.did >= T.start + T.more) f.left = 0; carry(pc, B); bind(pc, B, lap, f.D); } finally { trade(pc, f); }
  }
  /* it has come to rest: this is where the piece belongs, for as long as they sit like this */
  function settle(s, h) { s.H = h.H; s.K = h.K; s.A = h.A; s.S = h.S; s.at.set(h.at); s.home = true; s.odd = s.how = 0; s.there = s.asleep = false; }
  function home(s) {
    const f = s.f; f.on = false; let L = HOMES.get(s.name); if (!L) { if (HOMES.size > 48) HOMES.delete(HOMES.keys().next().value); HOMES.set(s.name, L = []); }
    /* at most five; the first one is how they sat down. Always new ones: somebody may still lie by the one that goes */
    if (L.length > 4) L.splice(1, 1); const h = { H: f.D.slice(), at: new Float32Array(s.at.length), K: f.K.slice(), A: f.A.slice(), S: f.T.slice() }; L.push(h); note(h.at); settle(s, h); M.homes++;
  }
  /* what is awake shares a fixed number of rounds in every picture; whoever has waited two pictures gets the least it needs all the same */
  function share(pc, s, want, least) { let n = Math.min(want, Math.floor((budget() - spent) / pc.N)); if (n < least) { if (s.wait++ < 2) { M.waited++; return 0; } n = least; } s.wait = 0; spent += n * pc.N; return n; }
  /* one piece, one picture */
  function piece(st, pc, B, lap, floor, sc, fresh) {
    let s = pc.still16; const N = pc.N, low = !!pc.leg16, hips = pc.pinB === 0, minds = hips ? LOWER : UPPER, first = hips ? .4 : 1, n = minds.length * 9, near = !(st.dist > NEAR); for (let i = 0; i < minds.length; i++) pose(B, pc.pinB, minds[i], i * 9, now9);
    if (!s) { const F = k => new Float32Array(k); s = pc.still16 = { D: F(N * 3), G: F(N * 3), was: F(N * 3), H: null, K: null, A: null, S: null, ref: F(n), at: F(n), left: 0, sag: T.sagLow, fall: 1, go: 1, calm: 0, wait: 0, odd: 0, how: 0, there: false, asleep: false, home: false, name: nameOf(st, pc), f: { p: F(N * 3), q: F(N * 3), D: F(N * 3), K: new Int16Array(N).fill(-1), A: F(N), T: new Uint8Array(N), on: false, born: false, did: 0, left: 0, sag: 0, fall: 1, go: 1, calm: 0 } }; if (fresh !== true) { bind(pc, B, lap, s.D); fresh = 1; } }
    const f = s.f, p = pc.p;
    if (fresh) {
      note(s.ref); s.asleep = s.home = s.there = false; s.left = s.how = 0; s.calm = s.wait = s.odd = 0; f.on = false; const h = known(s, n, first);
      if (h) { settle(s, h); M.known++; } else drop(f, near ? T.start + T.more : T.start);
      if (fresh === true) { if (h) s.D.set(h.H); else { falls(st, pc, B, lap, sc, floor, f, near ? T.start : T.far); s.D.set(f.D); } find(pc, B, lap, s.D); pins(pc, B); carry(pc, B); pc.sideT.fill(0); pc.fresh = false; M.solved++; return; }
    }
    const d = gone(now9, s.ref, n, first);
    /* 1. it falls. From its twenty-fourth round on what is seen goes after it: quickly when they sit down, slowly when they only sit differently now */
    if (f.on) { const k = share(pc, s, T.per + 1, 1); if (k) { falls(st, pc, B, lap, sc, floor, f, k); M.solved++; if (d > T.wake) { note(s.ref); f.left = Math.max(f.left, Math.min(T.again, T.start + T.more - f.did)); f.calm = 0; } if (f.left <= 0) home(s); }
      if (f.did >= 24 && (f.on || !k)) { find(pc, B, lap, s.D, s.was); find(pc, B, lap, f.D); const e = s.home ? .09 : T.ease, W = s.was; for (let i = N * 3; i--;) p[i] = W[i] + (p[i] - W[i]) * e; pins(pc, B); carry(pc, B); pc.q.set(p); bind(pc, B, lap, s.D); return; } }
    if (!s.home) { find(pc, B, lap, s.D); pins(pc, B); carry(pc, B); return; }
    /* 2. they sit as they sat when it came to rest: it lies where it came to rest (how 1). When they sit a little differently it is worked out from there, always from there and never from where it lies now, or it would
       creep a little further with every movement until the knees are bare (how 2). An arm that goes far takes the cloth along, so what hangs from the shoulders goes on from where it is until the arm is back (how 3) */
    const far = gone(now9, s.at, n, first), how = far <= T.same ? 1 : low || far <= T.close ? 2 : 3; if (aim.length < N * 3) aim = new Float32Array(N * 3); let done = false, e = T.back;
    if (how === 1) { if (s.how !== 1) { s.how = 1; s.G.set(s.H); s.there = false; note(s.ref); } }
    else if (how === 2 && (s.how !== 2 || d > T.wake)) { const k = share(pc, s, 2, 2); if (k) { if (s.asleep) M.woke++; e = s.how === 3 ? T.back : cl(T.ease + d * 12, T.ease, 1);
      find(pc, B, lap, s.H); pins(pc, B); carry(pc, B); aim.set(p); pc.sideK.set(s.K); pc.sideA.set(s.A); pc.sideT.set(s.S); s.left = k; s.calm = 0; s.sag = T.sagLow; rounds(st, pc, B, lap, sc, floor, s, k, aim); bind(pc, B, lap, s.G); s.how = 2; s.there = false; note(s.ref); done = true; } }
    if (how < 3) {
      if (s.there) { find(pc, B, lap, s.D); pins(pc, B); carry(pc, B); s.asleep = true; M.slept++; if (far > T.anew) { if (++s.odd > 24) { s.odd = 0; again(pc, s, n, first, low); } } else s.odd = 0; return; }
      /* what a picture changes is let in little by little, more of it when the body goes fast */
      find(pc, B, lap, s.D, s.was); if (!done) find(pc, B, lap, s.G); const W = s.was; let most = 0; for (let i = N * 3; i--;) { const q = p[i] - W[i]; if (q > most) most = q; else if (-q > most) most = -q; p[i] = W[i] + q * e; }
      if (most < .0015) { s.there = true; s.D.set(s.G); find(pc, B, lap, s.D); } else { pc.q.set(p); bind(pc, B, lap, s.D); } pins(pc, B); carry(pc, B); if (done) { M.solved++; s.asleep = false; } else { M.slept++; s.asleep = true; } return;
    }
    find(pc, B, lap, s.D); pins(pc, B); carry(pc, B); if (s.how !== 3) { s.how = 3; s.there = s.asleep = false; s.left = T.again; s.calm = 0; note(s.ref); }
    if (s.asleep) { if (d <= T.wake) { M.slept++; if (far > T.anew) { if (++s.odd > 24) { s.odd = 0; again(pc, s, n, first, low); } } else s.odd = 0; return; } s.asleep = false; s.left = T.again; s.calm = 0; note(s.ref); M.woke++; }
    else if (d > T.wake) { s.left = Math.max(s.left, T.again); note(s.ref); }
    const k = share(pc, s, T.per, 1); if (!k) return; for (let i = 0; i < N; i++) if (pc.sideT[i]) pc.sideT[i]--;
    find(pc, B, lap, s.H, aim); const W = s.was; W.set(p); rounds(st, pc, B, lap, sc, floor, s, k, aim); carry(pc, B); e = cl(T.ease + d * 12, T.ease, 1); if (e < 1) for (let i = N * 3; i--;) p[i] = W[i] + (p[i] - W[i]) * e; pc.q.set(p);
    bind(pc, B, lap, s.D); M.solved++; if (s.left <= 0) { s.asleep = true; note(s.ref); }
  }
  /* they have sat differently for a second: where it lay when they last sat like this, or a new resting place */
  function again(pc, s, n, first, low) { const h = known(s, n, first); if (h) { settle(s, h); M.known++; } else if (low) drop(s.f, T.start + T.more); else slide(pc, s); }

  /* ---------- 4. what lies over a skirt: every place on it keeps to the place on the skirt that was under it when both were cut ---------- */
  function lay(pc, sk) {
    let L = pc.lay16; const C = sk.C, R = sk.R, p = sk.p, O = pc.p, Q = pc.q;
    if (!L || L.sk !== sk) { const rm = pc.restM, sm = sk.restM; L = pc.lay16 = { sk, at: new Int32Array(pc.N * 2), f: new Float32Array(pc.N * 3) };
      let zc = 0; for (let a = 0; a < C; a++) zc += sm[a * R * 3 + 2]; zc /= C;
      for (let i = 0; i < pc.N; i++) { const o = i * 3, h = Math.atan2(rm[o], rm[o + 2] - zc); let best = -1, bf = 0, bd = 9;   /* between which two of its columns */
          for (let a = 0; a < (sk.closed ? C : C - 1); a++) { const d = ((a + 1) % C), s0 = a * R * 3, s1 = d * R * 3, h0 = Math.atan2(sm[s0], sm[s0 + 2] - zc), h1 = Math.atan2(sm[s1], sm[s1 + 2] - zc); let w = h1 - h0, u = h - h0; w = Math.atan2(Math.sin(w), Math.cos(w)); u = Math.atan2(Math.sin(u), Math.cos(u)); const f = Math.abs(w) > 1e-5 ? u / w : 0, e = f < 0 ? -f : f > 1 ? f - 1 : 0; if (e < bd) { bd = e; best = a; bf = cl(f, 0, 1); } if (!e) break; }
        const A = best * R, E = ((best + 1) % C) * R, yy = r => sm[(A + r) * 3 + 1] * (1 - bf) + sm[(E + r) * 3 + 1] * bf; let r = 0; while (r < R - 2 && yy(r + 1) > rm[o + 1]) r++; const g = cl((yy(r) - rm[o + 1]) / Math.max(1e-4, yy(r) - yy(r + 1)), 0, 1.6);
        L.at[i * 2] = A + r; L.at[i * 2 + 1] = E + r; L.f[o] = bf; L.f[o + 1] = g; const rr = k => { const s = k * 3; return Math.hypot(sm[s], sm[s + 2] - zc); }, under = (rr(A + r) * (1 - g) + rr(A + r + 1) * g) * (1 - bf) + (rr(E + r) * (1 - g) + rr(E + r + 1) * g) * bf; L.f[o + 2] = cl(Math.hypot(rm[o], rm[o + 2] - zc) - under, .006, .028); } }
    const fl = sk.flip, sc = pc.sc16 || 1;
    for (let i = 0; i < pc.N; i++) { if (!pc.inv[i]) continue; const o = i * 3, A = L.at[i * 2] * 3, E = L.at[i * 2 + 1] * 3, f = L.f[o], g = L.f[o + 1], ux = (p[E] - p[A]) * (1 - g) + (p[E + 3] - p[A + 3]) * g, uy = (p[E + 1] - p[A + 1]) * (1 - g) + (p[E + 4] - p[A + 4]) * g, uz = (p[E + 2] - p[A + 2]) * (1 - g) + (p[E + 5] - p[A + 5]) * g, vx = (p[A + 3] - p[A]) * (1 - f) + (p[E + 3] - p[E]) * f, vy = (p[A + 4] - p[A + 1]) * (1 - f) + (p[E + 4] - p[E + 1]) * f, vz = (p[A + 5] - p[A + 2]) * (1 - f) + (p[E + 5] - p[E + 2]) * f;
      const nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux, l = fl * L.f[o + 2] * sc / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      O[o] = Q[o] = p[A] + ux * f + vx * g + nx * l; O[o + 1] = Q[o + 1] = p[A + 1] + (p[E + 1] - p[A + 1]) * f + vy * g + ny * l; O[o + 2] = Q[o + 2] = p[A + 2] + (p[E + 2] - p[A + 2]) * f + vz * g + nz * l; }
    M.laid++;
  }

  /* ---------- 5. a finer piece for as long as somebody sits ---------- */
  function sample(from, to) {
    const p = from.p, q = to.p, C = from.C, R = from.R; for (let a = 0; a < to.C; a++) { const u = from.closed ? a / to.C * C : a / Math.max(1, to.C - 1) * (C - 1), a0 = Math.min(C - 1, Math.floor(u)), f = u - a0, a1 = from.closed ? (a0 + 1) % C : Math.min(C - 1, a0 + 1);
      for (let r = 0; r < to.R; r++) { const v = r / (to.R - 1) * (R - 1), r0 = Math.min(R - 2, Math.floor(v)), g = v - r0, A = (a0 * R + r0) * 3, D = (a1 * R + r0) * 3, o = (a * to.R + r) * 3; for (let k = 0; k < 3; k++) q[o + k] = (p[A + k] * (1 - g) + p[A + 3 + k] * g) * (1 - f) + (p[D + k] * (1 - g) + p[D + 3 + k] * g) * f; } } to.q.set(q);
  }
  function swap(st, from, to) { sample(from, to); to.flip = from.flip; to.fresh = false; to.still16 = null; to.sideT.fill(0); for (const l of [st.pieces, st.sim16]) { const i = l.indexOf(from); if (i >= 0) l[i] = to; } }
  /* made once a piece, near by, and never two in one picture but behind a cut (5 to 9 ms each here, 28 Dec 2026) */
  /* and kept with whoever it was made for: 051 forgets who has not been seen for four seconds, and the lens comes back to them again and again */
  const FINES = new Map(), alive = st => { for (const q of ISW117.st.values()) if (q === st) return true; return false; };
  function twin(st, pc, fresh) {
    const k = nameOf(st, pc); let f = FINES.get(k); if (f && (f.P16 !== st.P || f.st16 !== st && alive(f.st16))) f = null;
    if (!f) { if (!fresh && made === ISW117.frame) return undefined; made = ISW117.frame; f = isw117MakePiece(pc.kind, pc.spec, st.P, { C: 24, R: st.look && st.look.kid ? 7 : 11, layer: pc.layer, fine16: true }); if (!f || !f.leg16 || f.C <= pc.C) return null; if (FINES.size > 16) FINES.delete(FINES.keys().next().value); FINES.set(k, f); M.finer++; }
    f.P16 = st.P; f.st16 = st; f.K16 = pc.K16; f.und16 = pc.und16; f.c16 = f.still16 = null; f.rough16 = pc; return f;
  }
  function fine(st, fresh) {
    if (st.dist > NEAR) return; const all = st.sim16; for (let i = 0; i < all.length; i++) { const pc = all[i]; if (!pc.leg16 || pc.C >= 20 || pc.rough16 || pc.fine16 === null) continue; if (!pc.fine16) { const f = twin(st, pc, fresh); if (f === undefined) return; pc.fine16 = f; if (!f) continue; } swap(st, pc, pc.fine16); }
  }
  /* they stand up, or this is switched off: 032's way again, from where everything lies now */
  M.leave = st => { st.calm16 = false; if (st.sim16) for (const pc of st.sim16.slice()) { pc.still16 = null; if (pc.rough16) swap(st, pc, pc.rough16); } };
  /* everything somebody who sits wears; no hips: what a small child's shift covers is left out. false: not for us (far off and never seen near, or switched off) */
  M.step = (st, B, lap, lod, y, nohips) => {
    if (!M.on) { if (st.calm16) M.leave(st); return false; } if (lod >= 2 && !st.calm16) return false;
    const t0 = performance.now(), sc = Math.hypot(B[0], B[1], B[2]) || 1, floor = y + .022, fresh = !st.init; let sk = null; if (frame !== ISW117.frame) { frame = ISW117.frame; spent = 0; } st.calm16 = true; calls++;
    try { if (!nohips) fine(st, fresh);
      for (const pc of st.sim16) { if (nohips && pc.pinB === 0) continue; pc.sc16 = sc; if (pc.kind === 'over' && sk) { pins(pc, B); if (fresh) isw117Orient(sk, B); lay(pc, sk); continue; } piece(st, pc, B, lap, floor, sc, fresh); if (pc.kind === 'skirt') sk = pc; }
      if (!st.last) st.last = [0, 0, 0]; st.last[0] = B[12]; st.last[1] = B[13]; st.last[2] = B[14];
    } catch (e) { M.err = String(e && e.stack || e).slice(0, 400); M.on = false; M.leave(st); return false; }   /* rather the old way than none */
    M.ms += performance.now() - t0; return true;
  };
  return M;
})();
/* ===================== [STILL CLOTH 16] END ===================== */
