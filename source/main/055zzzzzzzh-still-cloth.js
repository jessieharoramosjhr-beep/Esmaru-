/* =====================================================================================================================
   055zzzzzzzh STILLCLOTH16: the clothes of somebody who sits on the ground lie still. Work sheet 58, docs/CLOTHING.md, docs/PERFORMANCE.md.
   Jessie, 24 Dec 2026: "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of
   interacting with the skin the way real fabric would"; 28 Dec: "Like I want the game to run extremely smoothly."
   Why: at the first supper every place on a skirt, a shawl or a cape jumped 5 to 17 mm from one picture to the next, forwards and back, for
   as long as people sat there, and it cost a fifth of the picture's time. Measured (28 Dec 2026), it had four causes:
     - a push out of the body left most of its own speed in the cloth (032), so what lay on a thigh kept bouncing off it;
     - the pushes on the squares between the points were added up at every corner, up to four times what was needed;
     - an outer layer was kept off the inner one by a ring measured round an upright waist. Round somebody who sits, the ring at the height of
       the lap reaches out to the knees: a plait over a skirt, the edge of a shawl, were thrown out half an arm's length, and pulled back;
     - a place that strayed too far was put back in one go (055zzz7c).
   What, only for people who sit on the ground (SUPPERMAT16.lap):
     1. a push leaves no speed behind, and the squares' pushes are shared, not added (isw117Bodies and isw117Cells ask st.calm16);
     2. what lies over a skirt is laid on it, at the distance it was cut with, and goes where the skirt goes;
     3. the cloth is worked out only while the body moves, and then less and less of each step counts, so it comes to rest where it was going
        on average; then it is not worked out at all: every place on it goes with the bones it lies on, breath included;
     4. it wakes when what is under it has moved by about a centimetre: a hand that reaches, a lean, a turn.
   A real skirt on a lap does not move either. [G]
   Cost: nothing is made in a picture; a sleeping skirt is one pass over its points. Off with ?stillcloth=old. Test: tests/still-cloth.cjs
   ===================================================================================================================== */
const STILLCLOTH16 = { on: true, err: null, solved: 0, slept: 0, laid: 0, woke: 0, moved: 0, ms: 0 };
HH.stillCloth16 = (() => {
  const M = STILLCLOTH16; try { if (/[?&]stillcloth=old/.test(location.search)) M.on = false; } catch (_) {}
  const parts = typeof CLOTH16 !== 'undefined' && CLOTH16.parts; if (!parts) { M.on = false; return M; }
  const { follow, carry, LEG } = parts, one = [null], cl = (v, a, b) => v < a ? a : v > b ? b : v;
  /* the bones a piece minds: what hangs from the hips the hips' neighbours, thighs and shins; what hangs from the shoulders the trunk and both arms */
  const LOWER = [1, 7, 9, 8, 10], UPPER = [0, 11, 13, 3, 5, 4, 6], WAKE = .010, REST = .03, SLOW = .05, FAST = .26, TAU16 = .45, HOLD = .25;
  let keep = new Float32Array(3 * 400);
  /* how a bone lies against the piece's own: where it begins and two of its directions, nine numbers */
  function pose(B, pin, b, o, A) {
    const p = pin * 16, m = b * 16, x = B[m + 12] - B[p + 12], y = B[m + 13] - B[p + 13], z = B[m + 14] - B[p + 14];
    for (let k = 0; k < 3; k++) { const a = B[p + k * 4], c = B[p + k * 4 + 1], d = B[p + k * 4 + 2], s2 = a * a + c * c + d * d || 1; A[o + k] = (a * x + c * y + d * z) / s2; A[o + 3 + k] = (a * B[m + 4] + c * B[m + 5] + d * B[m + 6]) / s2; A[o + 6 + k] = (a * B[m] + c * B[m + 1] + d * B[m + 2]) / s2; }
  }
  /* the farthest anything on those bones has gone since A was written, in metres: a place 25 cm along the limb, 8 cm beside it */
  function gone(now, A, n) { let most = 0; for (let i = 0; i < n; i += 9) { const d = Math.hypot(now[i] - A[i], now[i + 1] - A[i + 1], now[i + 2] - A[i + 2]) + .25 * Math.hypot(now[i + 3] - A[i + 3], now[i + 4] - A[i + 4], now[i + 5] - A[i + 5]) + .08 * Math.hypot(now[i + 6] - A[i + 6], now[i + 7] - A[i + 7], now[i + 8] - A[i + 8]); if (d > most) most = d; } return most; }
  /* where the bones alone would have each place: a skirt between hips, thighs and shins as it was cut, everything else with the bone it hangs from */
  function base(pc, B, lap, i, o) {
    const G = pc.leg16; if (!G) { const m = pc.pinB * 16; o[0] = B[m + 12]; o[1] = B[m + 13]; o[2] = B[m + 14]; return; }
    let x = 0, y = 0, z = 0; const g = i * 24; for (let b = 0; b < 5; b++) { const w = G[g + b * 4]; if (w < .001) continue; const m = LEG[b] * 16, u = G[g + b * 4 + 1], v = G[g + b * 4 + 2], t = G[g + b * 4 + 3]; x += w * (lap[m] * u + lap[m + 4] * v + lap[m + 8] * t + lap[m + 12]); y += w * (lap[m + 1] * u + lap[m + 5] * v + lap[m + 9] * t + lap[m + 13]); z += w * (lap[m + 2] * u + lap[m + 6] * v + lap[m + 10] * t + lap[m + 14]); }
    o[0] = x; o[1] = y; o[2] = z;
  }
  const at = new Float64Array(3);
  /* how far each place lies from there, in the piece's own bone, so it can be found again wherever the body has gone */
  function bind(pc, B, lap, D) { const p = pc.p, m = pc.pinB * 16; for (let i = 0; i < pc.N; i++) { const o = i * 3; base(pc, B, lap, i, at); const x = p[o] - at[0], y = p[o + 1] - at[1], z = p[o + 2] - at[2]; for (let k = 0; k < 3; k++) { const a = B[m + k * 4], c = B[m + k * 4 + 1], d = B[m + k * 4 + 2]; D[o + k] = (a * x + c * y + d * z) / (a * a + c * c + d * d || 1); } } }
  function find(pc, B, lap, D, still) { const p = pc.p, q = pc.q, m = pc.pinB * 16; for (let i = 0; i < pc.N; i++) { const o = i * 3; base(pc, B, lap, i, at); const x = D[o], y = D[o + 1], z = D[o + 2]; for (let k = 0; k < 3; k++) { const v = still ? 0 : p[o + k] - q[o + k], n = at[k] + B[m + k] * x + B[m + 4 + k] * y + B[m + 8 + k] * z; p[o + k] = n; q[o + k] = n - v; } } }
  /* ---------- what lies over a skirt: every place on it keeps to the place on the skirt that was under it when both were cut ---------- */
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
  function pins(pc, B) { const m = pc.pinB * 16, p = pc.p, q = pc.q, L = pc.pinL; for (let a = 0; a < pc.C; a++) { const o = pc.pinIdx[a] * 3, x = L[a * 3], y = L[a * 3 + 1], z = L[a * 3 + 2]; for (let k = 0; k < 3; k++) p[o + k] = q[o + k] = B[m + k] * x + B[m + 4 + k] * y + B[m + 8 + k] * z + B[m + 12 + k]; } }
  const now9 = new Float32Array(9 * 8);
  /* one piece, one picture. true: it was worked out */
  function piece(st, pc, B, lap, dt, lod, floor, sc, fresh, x, z) {
    let s = pc.still16; const minds = pc.pinB === 0 ? LOWER : UPPER, n = minds.length * 9; for (let i = 0; i < minds.length; i++) pose(B, pc.pinB, minds[i], i * 9, now9);
    if (!s || s.N !== pc.N) { s = pc.still16 = { N: pc.N, D: new Float32Array(pc.N * 3), ref: new Float32Array(72), last: new Float32Array(72), w: 1, hold: HOLD, asleep: false, bound: false }; s.ref.set(now9); s.last.set(now9); }
    const v = fresh ? 0 : gone(now9, s.last, n) / Math.max(dt, 1 / 240); s.last.set(now9);
    if (fresh) { s.w = 1; s.hold = HOLD; s.asleep = false; s.bound = false; s.ref.set(now9); }
    else if (s.asleep) { const d = gone(now9, s.ref, n); if (d > WAKE) { s.asleep = false; s.w = cl(d / REST, .3, 1); s.hold = .1; s.ref.set(now9); M.woke++; if (d > .3) { s.w = 1; s.hold = HOLD; } } else { find(pc, B, lap, s.D, true); pins(pc, B); carry(pc, B); M.slept++; return false; } }
    const go = cl((v - SLOW) / (FAST - SLOW), 0, 1); if (go > s.w) { s.w = go; s.hold = .1; } else if (s.hold > 0) s.hold -= dt; else s.w *= Math.exp(-dt / TAU16);
    if (s.w < .02 && s.bound) { s.asleep = true; s.ref.set(now9); find(pc, B, lap, s.D, true); pins(pc, B); carry(pc, B); M.slept++; return false; }
    if (s.bound && !fresh) find(pc, B, lap, s.D, false); if (keep.length < pc.N * 3) keep = new Float32Array(pc.N * 3); const K = keep, p = pc.p, q = pc.q; for (let i = pc.N * 3; i--;) K[i] = p[i];
    if (st.last) { st.last[0] = B[12]; st.last[1] = B[13]; st.last[2] = B[14]; }
    one[0] = pc; carry(pc, B); isw117Step(st, B, fresh ? dt : Math.min(dt, 1 / 46), lod, null); carry(pc, B); follow(pc, lap, sc, false, floor);
    if (!fresh && s.w < 1) { const w = s.w; for (let i = 0; i < pc.N; i++) { if (!pc.inv[i]) continue; const o = i * 3; for (let k = 0; k < 3; k++) { const e = p[o + k], u = e - q[o + k], a = K[o + k] + (e - K[o + k]) * w; p[o + k] = a; q[o + k] = a - u * w; } } }
    bind(pc, B, lap, s.D); s.bound = true; M.solved++; return true;
  }
  /* everything somebody who sits wears. false: not for us (far off and never seen near, or switched off) */
  M.step = (st, dn, B, lap, dt, lod, y, x, z, wet, off) => {
    if (!M.on) { st.calm16 = false; return false; } const all = st.pieces; if (lod >= 2 && !st.calm16) return false;
    const t0 = performance.now(), sc = Math.hypot(B[0], B[1], B[2]) || 1, floor = y + .022, fresh = !st.init; let sk = null, asked = false; st.calm16 = true;
    try { st.pieces = one;
      for (const pc of st.sim16) { if (off && pc.pinB === 0) continue; pc.sc16 = sc; if (pc.dp16) pc.damp = Math.min(.93, pc.dp16 * (1 - .035 * wet)); if (pc.kind === 'over' && sk) { pins(pc, B); if (fresh) isw117Orient(sk, B); lay(pc, sk); continue; }
        if (!asked) { asked = true; isw118Gather(st, Number(dn.uid), x, z); } piece(st, pc, B, lap, dt, Math.min(lod, 1), floor, sc, fresh, x, z); if (pc.kind === 'skirt') sk = pc; }
    } finally { st.pieces = all; one[0] = null; }
    M.ms += performance.now() - t0; return true;
  };
  return M;
})();
/* ===================== [STILL CLOTH 16] END ===================== */
