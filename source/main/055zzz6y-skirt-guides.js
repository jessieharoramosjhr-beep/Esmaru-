/* =====================================================================================================================
   055zzz6y SKIRT16: Lisuna's skirt and Mateo's coat hang, swing, catch the wind and ride over their legs.
   What: the hanging part of a supplied outfit follows a ring of 12 guides with 3 moving points each. The guides are cloth:
     they hang by their own weight, can fold but not stretch, are pushed out by the thighs, knees and shins, and take the
     island's wind (wind117) only on the side it blows against. The outfit's own vertices take the movement of the guides
     beside them, so every stitch and fold of the picture is kept.
   Why: Jessie, 24 Dec 2026: "I want you to level up both the clothing physics and the way that it looks, like, really add
     as much realism as you can." Until now one spring pushed the whole hem the same way at once, and in a long step the
     thigh went through the cloth.
   How: build() measures the guides once on the mesh at rest and writes two bytes a vertex (where round the waist, how far
     down) into the shade buffer of 055zzzzzd. step() runs at a fixed 60 steps a second, at most 4 a frame, near people
     only. Each point is a pendulum round the waist, so standing still is exactly the shape the outfit was made in. When a
     thigh comes up (stairs, a crouch, sitting) the cloth over it goes with it; lying down it goes back to plain skinning.
     No hands and no mocap here. Nothing is allocated per frame.
   Research: docs/CLOTHING.md, "How cloth moves".
   API: SKIRT16 = { on, G, N, build(spec), state(m), step(m, st, bones, now, wx, wy, wz, ground, wet), reset(st), VS, decl }
   ===================================================================================================================== */
const SKIRT16 = (() => {
  const G = 12, N = 4, F = N - 1, H = 1 / 60, MAXSUB = 4, GRAV = 9.81, MARGIN = .016, TAU = Math.PI * 2;
  const api = { on: true, G, N, err: null };
  /* capsules: bone and end bone, radius at each end for a person 1.72 m tall */
  const COLL = [[7, 8, .098, .064], [9, 10, .098, .064], [8, 22, .064, .048], [10, 24, .064, .048]], NC = COLL.length;

  /* spec: { n, p(i, out), w(i, J, W), hang(i) 0..1, top, origins, bytes, areal (kg a square metre), size (m) } */
  api.build = function (s) {
    const M = { top: s.top, bot: 9, cx: 0, cz: 0, areal: s.areal || 1.2, rest: new Float32Array(G * N * 3), J: new Uint8Array(G * N * 4), W: new Float32Array(G * N * 4), len: new Float32Array(G * N), ring: new Float32Array(G * N),
      out: new Float32Array(G * 2), side: new Float32Array(G), front: new Float32Array(G), O: new Float32Array(78), rad: new Float32Array(NC * 2), ok: false };
    for (let j = 0; j < 26; j++) for (let k = 0; k < 3; k++) M.O[j * 3 + k] = s.origins[j][k];
    const p = [0, 0, 0], J = [0, 0, 0, 0], W = [0, 0, 0, 0], idx = [], ys = [];
    for (let i = 0; i < s.n; i++) { if (s.hang(i) <= 0) continue; s.p(i, p); if (p[1] > s.top) continue; idx.push(i); ys.push(p[1]); }
    if (idx.length < 200) return M;
    ys.sort((a, b) => a - b); M.bot = ys[Math.floor(ys.length * .02)];
    let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (const i of idx) { s.p(i, p); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); }
    M.cx = (x0 + x1) / 2; M.cz = (z0 + z1) / 2; const L = M.top - M.bot;
    /* where each vertex sits in the ring */
    for (const i of idx) { s.p(i, p); const u = Math.atan2(p[0] - M.cx, p[2] - M.cz) / TAU + .5, h = Math.max(0, Math.min(1, (M.top - p[1]) / L)) * Math.min(1, s.hang(i));
      s.bytes[i * 4 + 1] = Math.floor(u * 256) & 255; s.bytes[i * 4 + 2] = Math.round(h * 255); }
    /* the guides: the middle of the cloth in their sector, and the bones that carry it there */
    const sum = new Float64Array(5), bw = new Float64Array(26);
    for (let g = 0; g < G; g++) { const a0 = (g / G - .5) * TAU; M.out[g * 2] = Math.sin(a0); M.out[g * 2 + 1] = Math.cos(a0);
      for (let k = 0; k < N; k++) { const yk = M.top - L * k / F, o = (g * N + k) * 3; let band = L / F * .4, half = TAU / G * .5;
        for (let tries = 0; tries < 5; tries++, band *= 1.4, half *= 1.3) { sum.fill(0); bw.fill(0);
          for (const i of idx) { s.p(i, p); if (Math.abs(p[1] - yk) > band) continue; let d = Math.atan2(p[0] - M.cx, p[2] - M.cz) - a0; d = Math.abs(d - Math.round(d / TAU) * TAU); if (d > half) continue;
            sum[0] += Math.hypot(p[0] - M.cx, p[2] - M.cz); sum[3]++; s.w(i, J, W); for (let q = 0; q < 4; q++) if (J[q] < 26) bw[J[q]] += W[q]; }
          if (sum[3] >= 6) break; }
        if (!sum[3]) return M;
        const r = sum[0] / sum[3]; M.rest[o] = M.cx + M.out[g * 2] * r; M.rest[o + 1] = yk; M.rest[o + 2] = M.cz + M.out[g * 2 + 1] * r;
        let tot = 0; for (let q = 0; q < 4; q++) { let b = 0; for (let j = 1; j < 26; j++) if (bw[j] > bw[b]) b = j; M.J[(g * N + k) * 4 + q] = b; const v = bw[b] < sum[3] * .02 ? 0 : bw[b]; M.W[(g * N + k) * 4 + q] = v; tot += v; bw[b] = 0; }   /* world places are hundreds of metres: the weights kept have to add up to one */
        for (let q = 0; q < 4; q++) M.W[(g * N + k) * 4 + q] /= tot || 1; }
      M.side[g] = Math.max(0, Math.min(1, .5 - (M.rest[(g * N + 1) * 3] - M.cx) / .16)); M.front[g] = Math.max(0, Math.min(1, .5 - M.out[g * 2 + 1] * 1.2)); }   /* 1: the left leg's cloth; 1: the front (she faces -z) */
    const D = (a, b) => Math.hypot(M.rest[a * 3] - M.rest[b * 3], M.rest[a * 3 + 1] - M.rest[b * 3 + 1], M.rest[a * 3 + 2] - M.rest[b * 3 + 2]);
    for (let g = 0; g < G; g++) for (let k = 0; k < N; k++) { if (k) M.len[g * N + k] = D(g * N + k, g * N + k - 1); M.ring[g * N + k] = D(g * N + k, ((g + 1) % G) * N + k); }
    /* the legs, never thicker than the cloth leaves room for when standing */
    for (let c = 0; c < NC; c++) for (let e = 0; e < 2; e++) M.rad[c * 2 + e] = COLL[c][2 + e] * (s.size || 1.72) / 1.72;
    for (let c = 0; c < NC; c++) { let f = 1; const a = COLL[c][0] * 3, b = COLL[c][1] * 3; for (let i = 0; i < G * N; i++) { if (i % N === 0) continue; const o = i * 3; let bx = M.O[b] - M.O[a], by = M.O[b + 1] - M.O[a + 1], bz = M.O[b + 2] - M.O[a + 2];
      const t = Math.max(0, Math.min(1, ((M.rest[o] - M.O[a]) * bx + (M.rest[o + 1] - M.O[a + 1]) * by + (M.rest[o + 2] - M.O[a + 2]) * bz) / (bx * bx + by * by + bz * bz))), d = Math.hypot(M.rest[o] - M.O[a] - bx * t, M.rest[o + 1] - M.O[a + 1] - by * t, M.rest[o + 2] - M.O[a + 2] - bz * t);
      f = Math.min(f, Math.max(.3, (d - MARGIN) / (M.rad[c * 2] + (M.rad[c * 2 + 1] - M.rad[c * 2]) * t))); } M.rad[c * 2] *= f; M.rad[c * 2 + 1] *= f; }
    M.ok = true; return M;
  };
  api.state = () => { const n = G * N * 3; return { x: new Float32Array(n), q: new Float32Array(n), t0: new Float32Array(n), t1: new Float32Array(n), sk: new Float32Array(n), n: new Float32Array(G * 3), c0: new Float32Array(NC * 6), c1: new Float32Array(NC * 6), cw: new Float32Array(NC * 6), disp: new Float32Array(G * F * 3), u: new Float32Array(3),
    t: -1, acc: 0, live: false, hem: 0, stretch: 1, clear: 1, steps: 0, resets: 0, k: 0, ms: 0 }; };
  api.reset = st => { st.live = false; st.t = -1; st.acc = 0; st.disp.fill(0); st.hem = 0; };
  const tw = (B, j, O, x, y, z, out, o) => { const m = j * 16, a = x - O[j * 3], b = y - O[j * 3 + 1], c = z - O[j * 3 + 2]; out[o] = B[m] * a + B[m + 4] * b + B[m + 8] * c + B[m + 12]; out[o + 1] = B[m + 1] * a + B[m + 5] * b + B[m + 9] * c + B[m + 13]; out[o + 2] = B[m + 2] * a + B[m + 6] * b + B[m + 10] * c + B[m + 14]; };
  const tmp = new Float32Array(9), sm = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

  /* where the cloth would hang if nothing moved: straight down from the waist, or with a thigh that has come up */
  function aim(M, st, B, T) {
    const O = M.O, sc = Math.hypot(B[0], B[1], B[2]) || 1; let fx = -B[8], fz = -B[10]; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;   /* her facing, flat */
    const upx = B[4] / sc, upy = B[5] / sc, upz = B[6] / sc;
    let fL = 0, fR = 0; for (let s = 0; s < 2; s++) { const m = (s ? 9 : 7) * 16, l = Math.hypot(B[m + 4], B[m + 5], B[m + 6]) || 1, c = (B[m + 4] * upx + B[m + 5] * upy + B[m + 6] * upz) / l; if (s) fR = c; else fL = c; }   /* cosine of each thigh against the pelvis */
    const mL = 1 - sm(.35, .88, fL), mR = 1 - sm(.35, .88, fR), both = Math.min(mL, mR); st.k = sm(.3, .7, upy);
    for (let g = 0; g < G; g++) { const b0 = g * N * 3, sL = M.side[g], one = mL * sL + mR * (1 - sL), lift = both + (one - both) * M.front[g];
      for (let k = 0; k < N; k++) { const i = g * N + k, o = i * 3; let sx = 0, sy = 0, sz = 0;
        for (let q = 0; q < 4; q++) { const w = M.W[i * 4 + q]; if (!w) continue; tw(B, M.J[i * 4 + q], O, M.rest[o], M.rest[o + 1], M.rest[o + 2], tmp, 0); sx += tmp[0] * w; sy += tmp[1] * w; sz += tmp[2] * w; }
        st.sk[o] = sx; st.sk[o + 1] = sy; st.sk[o + 2] = sz;
        if (!k) { T[o] = sx; T[o + 1] = sy; T[o + 2] = sz; continue; }
        const dx = (M.rest[o] - M.rest[b0]) * sc, dy = (M.rest[o + 1] - M.rest[b0 + 1]) * sc, dz = (M.rest[o + 2] - M.rest[b0 + 2]) * sc;
        let hx = T[b0] - fz * dx - fx * dz, hy = T[b0 + 1] + dy, hz = T[b0 + 2] + fx * dx - fz * dz;
        if (lift > .002) { tw(B, 7, O, M.rest[o], M.rest[o + 1], M.rest[o + 2], tmp, 0); tw(B, 9, O, M.rest[o], M.rest[o + 1], M.rest[o + 2], tmp, 3); const w = lift * Math.min(1, k * .55);
          for (let c = 0; c < 3; c++) tmp[6 + c] = tmp[c] * sL + tmp[3 + c] * (1 - sL); hx += (tmp[6] - hx) * w; hy += (tmp[7] - hy) * w; hz += (tmp[8] - hz) * w; }
        T[o] = hx; T[o + 1] = hy; T[o + 2] = hz; }
      st.n[g * 3] = -fz * M.out[g * 2] - fx * M.out[g * 2 + 1]; st.n[g * 3 + 1] = 0; st.n[g * 3 + 2] = fx * M.out[g * 2] - fz * M.out[g * 2 + 1]; }
    return sc;
  }
  function legs(M, B, C) { for (let c = 0; c < NC; c++) { const a = COLL[c][0], b = COLL[c][1]; tw(B, a, M.O, M.O[a * 3], M.O[a * 3 + 1], M.O[a * 3 + 2], C, c * 6); tw(B, b, M.O, M.O[b * 3], M.O[b * 3 + 1], M.O[b * 3 + 2], C, c * 6 + 3); } }

  function sub(M, st, a, wx, wy, wz, floor, sc, wet) {
    const { x, q, t0, t1, n, cw, c0, c1 } = st, L = (M.top - M.bot) * sc, area = .6 / (M.areal * (1 + wet * .8));
    for (let i = 0; i < NC * 6; i++) cw[i] = c0[i] + (c1[i] - c0[i]) * a;
    for (let g = 0; g < G; g++) for (let k = 0; k < N; k++) { const o = (g * N + k) * 3, X = t0[o] + (t1[o] - t0[o]) * a, Y = t0[o + 1] + (t1[o + 1] - t0[o + 1]) * a, Z = t0[o + 2] + (t1[o + 2] - t0[o + 2]) * a;
      if (!k) { x[o] = q[o] = X; x[o + 1] = q[o + 1] = Y; x[o + 2] = q[o + 2] = Z; continue; }
      /* a pendulum round the waist, the weave's own stiffness near the band, and the friction of folds */
      const w2 = GRAV / (L * k / F) + (k === 1 ? 160 : k === 2 ? 26 : 8), damp = Math.exp(-(2.6 + wet * 2) * H);
      const vx = (x[o] - q[o]) * damp, vy = (x[o + 1] - q[o + 1]) * damp, vz = (x[o + 2] - q[o + 2]) * damp;
      /* wind presses the near side against the legs and fills the far side; cloth that moves meets still air the same way */
      const nx = n[g * 3], nz = n[g * 3 + 2], rx = wx - vx / H, ry = wy - vy / H, rz = wz - vz / H; let fn = rx * nx + rz * nz; fn = Math.max(-16, Math.min(16, fn * Math.abs(fn) * area * (fn > 0 ? .7 : 1))); const dr = .35 / M.areal;
      q[o] = x[o]; q[o + 1] = x[o + 1]; q[o + 2] = x[o + 2];
      x[o] += vx + ((X - x[o]) * w2 + fn * nx + rx * dr) * H * H; x[o + 1] += vy + ((Y - x[o + 1]) * w2 + ry * dr * .5) * H * H; x[o + 2] += vz + ((Z - x[o + 2]) * w2 + fn * nz + rz * dr) * H * H; }
    let worst = 1, clear = 1;
    for (let it = 0; it < 4; it++) {
      for (let k = 1; k < N; k++) for (let g = 0; g < G; g++) { /* round the hem: cloth folds easily and does not stretch */
        const i = (g * N + k) * 3, j = (((g + 1) % G) * N + k) * 3, dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], d = Math.hypot(dx, dy, dz) || 1e-6, r = M.ring[g * N + k] * sc, want = Math.max(r * .62, Math.min(r * 1.04, d)); if (want === d) continue; const f = (d - want) / d * .5; x[i] += dx * f; x[i + 1] += dy * f; x[i + 2] += dz * f; x[j] -= dx * f; x[j + 1] -= dy * f; x[j + 2] -= dz * f; }
      for (let g = 0; g < G; g++) for (let k = 1; k < N; k++) { const o = (g * N + k) * 3;
        for (let c = 0; c < NC; c++) { const u = c * 6, bx = cw[u + 3] - cw[u], by = cw[u + 4] - cw[u + 1], bz = cw[u + 5] - cw[u + 2], t = Math.max(0, Math.min(1, ((x[o] - cw[u]) * bx + (x[o + 1] - cw[u + 1]) * by + (x[o + 2] - cw[u + 2]) * bz) / (bx * bx + by * by + bz * bz || 1))), R = (M.rad[c * 2] + (M.rad[c * 2 + 1] - M.rad[c * 2]) * t + MARGIN) * sc;
          let ex = x[o] - cw[u] - bx * t, ey = x[o + 1] - cw[u + 1] - by * t, ez = x[o + 2] - cw[u + 2] - bz * t; const d = Math.hypot(ex, ey, ez); if (d >= R) continue;
          /* out of the leg on the cloth's own side, so it never slips through to the other */
          const nx = n[g * 3], nz = n[g * 3 + 2], s = ex * nx + ez * nz; if (s < d * .3) { const add = R * .5 + Math.abs(s); ex += nx * add; ez += nz * add; } const e = Math.hypot(ex, ey, ez) || 1e-6; x[o] = cw[u] + bx * t + ex / e * R; x[o + 1] = cw[u + 1] + by * t + ey / e * R; x[o + 2] = cw[u + 2] + bz * t + ez / e * R; }
        if (x[o + 1] < floor) x[o + 1] = floor;
        const p = o - 3, dx = x[o] - x[p], dy = x[o + 1] - x[p + 1], dz = x[o + 2] - x[p + 2], d = Math.hypot(dx, dy, dz) || 1e-6, l = M.len[g * N + k] * sc, f = Math.max(l * .8, Math.min(l * 1.015, d)) / d; x[o] = x[p] + dx * f; x[o + 1] = x[p + 1] + dy * f; x[o + 2] = x[p + 2] + dz * f; if (it === 3) worst = Math.max(worst, d / l); }
    }
    /* the cloth never strays further from where it hangs than a real hem swings, whatever the frame rate or the pose did to it */
    for (let g = 0; g < G; g++) for (let k = 1; k < N; k++) { const o = (g * N + k) * 3, X = t0[o] + (t1[o] - t0[o]) * a, Y = t0[o + 1] + (t1[o + 1] - t0[o + 1]) * a, Z = t0[o + 2] + (t1[o + 2] - t0[o + 2]) * a, dx = x[o] - X, dy = x[o + 1] - Y, dz = x[o + 2] - Z, d = Math.hypot(dx, dy, dz), m = L * .62 * k / F; if (d > m) { const f = m / d; x[o] = X + dx * f; x[o + 1] = Y + dy * f; x[o + 2] = Z + dz * f; } }
    /* no point leaves faster than cloth can: a step this quick is a missed frame, not a gust */
    for (let i = 0; i < G * N * 3; i += 3) { const dx = x[i] - q[i], dy = x[i + 1] - q[i + 1], dz = x[i + 2] - q[i + 2], d = Math.hypot(dx, dy, dz), m = 9 * H; if (d > m) { const f = 1 - m / d; q[i] += dx * f; q[i + 1] += dy * f; q[i + 2] += dz * f; } }
    st.stretch = worst; st.steps++;
  }
  api.step = function (M, st, B, now, wx, wy, wz, ground, wet) {
    if (!M || !M.ok) return st; const t9 = performance.now(), n = G * N * 3, dt = now - st.t; st.t0.set(st.t1); st.c0.set(st.c1); const sc = aim(M, st, B, st.t1); legs(M, B, st.c1);
    const jump = st.live ? Math.hypot(st.t1[0] - st.t0[0], st.t1[1] - st.t0[1], st.t1[2] - st.t0[2]) : 9, fx = st.n[0], fz = st.n[2], snap = fx * st.u[0] + fz * st.u[2] < .5; st.u[0] = fx; st.u[2] = fz;
    if (!st.live || !(dt >= 0) || dt > .25 || jump > .6 || snap) { st.x.set(st.t1); st.q.set(st.t1); st.t0.set(st.t1); st.c0.set(st.c1); st.acc = 0; st.live = true; st.resets++; }
    st.t = now; st.acc = Math.min(st.acc + Math.max(0, Math.min(dt, .25)) || 0, MAXSUB * H); const S = Math.floor(st.acc / H + 1e-6), floor = ground == null ? -1e9 : ground + .01;
    for (let s = 0; s < S; s++) sub(M, st, (s + 1) / S, wx || 0, wy || 0, wz || 0, floor, sc, wet || 0);
    if (st.stretch > 1.6) { st.torn = (st.torn || 0) + 1; api.reset(st); return st; }   /* the pose broke it: plain skinning for a frame, then it hangs again */
    st.acc -= S * H; if (!S) { st.t1.set(st.t0); st.c1.set(st.c0); }   /* not a whole step yet: the next one starts where this one did */
    let hem = 0, clear = 1; for (let g = 0; g < G; g++) for (let k = 1; k < N; k++) { const o = (g * N + k) * 3, e = (g * F + k - 1) * 3; for (let c = 0; c < 3; c++) { const v = st.x[o + c] - st.sk[o + c]; if (!(v === v)) { api.reset(st); return st; } st.disp[e + c] = v * st.k; }
      if (k === F) hem = Math.max(hem, Math.hypot(st.x[o] - st.t1[o], st.x[o + 1] - st.t1[o + 1], st.x[o + 2] - st.t1[o + 2]));
      for (let c = 0; c < NC; c++) { const u = c * 6, C = st.cw, bx = C[u + 3] - C[u], by = C[u + 4] - C[u + 1], bz = C[u + 5] - C[u + 2], t = Math.max(0, Math.min(1, ((st.x[o] - C[u]) * bx + (st.x[o + 1] - C[u + 1]) * by + (st.x[o + 2] - C[u + 2]) * bz) / (bx * bx + by * by + bz * bz || 1))), d = Math.hypot(st.x[o] - C[u] - bx * t, st.x[o + 1] - C[u + 1] - by * t, st.x[o + 2] - C[u + 2] - bz * t); clear = Math.min(clear, d - (M.rad[c * 2] + (M.rad[c * 2 + 1] - M.rad[c * 2]) * t) * sc); } }
    st.hem = hem; if (S) st.clear = clear; st.ms = performance.now() - t9; return st;
  };
  /* in the vertex shader: aX16.y is where round the waist, aX16.z how far down. Reads p (world) and vN, writes both.
     The marks let 055zzzzzd take the block out again when the program has to be linked without the shade bytes. */
  api.decl = `uniform vec3 uSkD[${G * F}];uniform float uSkOn;`;
  api.VS = `/*SK16>*/if(uSkOn>.5&&aX16.z>.002){float gs=aX16.y*${(255 / 256 * G).toFixed(5)},g0=floor(gs),hw=gs-g0,hs=aX16.z*${F.toFixed(1)},k0=min(floor(hs),${(F - 1).toFixed(1)}),hf=hs-k0;int a0=int(g0+.5)*${F}+int(k0+.5),b0=(g0>${(G - 1.5).toFixed(1)}?0:int(g0+1.5))*${F}+int(k0+.5);
  vec3 d00=k0<.5?vec3(0.):uSkD[a0-1],d10=k0<.5?vec3(0.):uSkD[b0-1],d01=uSkD[a0],d11=uSkD[b0];vec3 hi=mix(d00,d10,hw),lo=mix(d01,d11,hw);p.xyz+=mix(hi,lo,hf);
  /* the surface turns with it: a hem that swings out faces up, a fold turns to its own side */
  float dn=clamp(dot(lo-hi,vN)*uSkL.x,-.8,.8);vec3 sd=normalize(cross(vec3(0.,1.,0.),vN)+vec3(.0001,0.,0.));float ds=clamp(dot(mix(d10-d00,d11-d01,hf),vN)*uSkL.y,-.8,.8);vN=normalize(vN+vec3(0.,dn,0.)-sd*ds);}/*<SK16*/`;
  api.decl += 'uniform vec2 uSkL;';
  api.set = function (gl, u, M, st) { if (!u.uSkOn) return; const on = st && st.live && M && M.ok && api.on ? 1 : 0; gl.uniform1f(u.uSkOn, on); if (!on) return; gl.uniform3fv(u['uSkD[0]'] || u.uSkD, st.disp); gl.uniform2f(u.uSkL, F / (M.top - M.bot), G / (TAU * .22)); };
  return api;
})();
if (typeof window !== 'undefined') window.SKIRT16 = SKIRT16;
/* ===================== [SKIRT 16] END ===================== */
