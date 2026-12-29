/* =====================================================================================================================
   055zzz6z HAIR16: long hair as strands that swing, trail, bounce, rest on the back and settle.
   What: seven guide strands down Lisuna's back and sides (six points each, scalp to tips), simulated in world space on a
   fixed 60 Hz step. Each guide is fitted once from her own hair mesh. Her hair vertices then follow the two nearest
   guides (055zzz7 vertex shader), so the mesh keeps its waves while the whole fall of hair moves.
   Why: Jessie, 22 Dec: "make sure that her hair is more flowy ... she literally looks like a doll", then "Research how
   actual hair flows and hair physics, and then use that research". Her hair is bound to the head bone alone, so it
   swung as one rigid block; one spring offset (the first fix) still moved it as one piece.
   How, and the research behind each part (docs/research/HAIR-MOTION.md):
   - Hair hardly stretches, so each guide is a chain kept at length by Follow The Leader, in its dynamic form with the
     velocity correction v = (p - x)/dt + s * (-d_next)/dt, s = 0.9 (Müller, Kim and Chentanez 2012) [S].
   - Shape: a pull toward the styled shape on the head (global shape) and toward the bend relative to the point above
     (local shape), strong at the scalp and weak at the tips (AMD TressFX, Tomb Raider 2013) [S].
   - Air: drag against the island's own wind field (wind117), so a gust moves her hair with the cloth; drag on still air
     is what makes long hair trail and settle slowly (Blender hair dynamics "air drag") [S].
   - Friction between hairs: each guide's velocity is mixed 6% toward its neighbours', so the hair moves in clumps and
     falls onto itself instead of each strand on its own (Petrovic, Henne and Anderson 2005; the 0.05 mix used by an
     open GPU implementation) [S].
   - Wavy hair stretches a little like a spring before it resists (super-helices, Bertails et al. 2006) [S]: each segment
     may give 4% short to 5% long, so her waves bounce on each step [G].
   - The styled shape already hangs under its own weight. At load the guides settle once, standing still, and the
     shape they are pulled toward is raised by exactly the sag, so standing she keeps her style and gravity still acts
     in full whenever she moves, bends or jumps [G].
   - Collision: head, nape, three bands across the back and both shoulders, each fitted so the styled hair just clears
     it, moved by the live bones; points are pushed out after the length step.
   Frame rules: typed arrays allocated once per person; nothing new per frame; only simulated within 22 m of the camera
   (the caller decides); a cut, a teleport or a long pause snaps the hair back to its styled shape.
   24 Dec 2026: one solver for every head of hair. A model carries its own guides, points, neighbours and colliders, so
   STRAND16 (055zzz6za) runs Lisuna's, Mateo's and the Keilan's hair on it; state.wet (0 to 1) makes hair heavy and clumped.
   API: HAIR16 = { G, N, build(pos, stride, count, origins), model({G, N, rest, origins, coll, hold, nb, floor}), state(model), step(model, st, bones, now, wx, wy, wz),
   reset(st), AMIN, AMAX, CZ, YR }. step() leaves st.disp (world offsets of every point from the styled shape).
   ===================================================================================================================== */
const HAIR16 = (() => {
  const G = 7, N = 6, H = 1 / 60, MAXSUB = 4, GRAV = 9.81;
  const AMIN = -105 * Math.PI / 180, AMAX = 105 * Math.PI / 180, CZ = .02, YR = 1.47;
  const GSC = [1, .2, .05, .015, .006, .003];     /* pull toward the styled shape on the head, per step, scalp to tips */
  const LSC = [0, .3, .12, .05, .025, .015];        /* keep the bend relative to the point above */
  const DAMP = .9, AIR = .8, RUB = .06, MARGIN = .006;   /* drag: at 5 m/s about 22 degrees back from hanging */
  /* wavy hair gives like a spring: a segment may bunch 5% or stretch 2.5%, and springs a third of the way back each step */
  const SHORT = .95, LONG = 1.025, ELASTIC = .35;
  /* colliders: bone, segment end a, segment end b (bind space, metres; a sphere when a = b), largest radius */
  /* and the guides it is fitted to (bit g): the face locks (0, 6) lie along the neck, so the body under them is left out */
  const COLL = [
    [2, 0, 1.53, .01, 0, 1.53, .01, .105, 127],      /* skull */
    [2, 0, 1.41, .01, 0, 1.41, .01, .075, 127],      /* nape */
    [1, 0, 1.27, .05, 0, 1.27, .05, .16, 28],        /* upper back (the long guides 2 to 4); round, so hair slides off it */
    [1, 0, 1.14, .06, 0, 1.14, .06, .16, 28],        /* middle of the back */
    [1, 0, 1.01, .06, 0, 1.01, .06, .16, 28],        /* small of the back */
    [1, -.14, 1.31, 0, -.14, 1.31, 0, .075, 62],     /* left shoulder (guides 1 to 5) */
    [1, .14, 1.31, 0, .14, 1.31, 0, .075, 62]];      /* right shoulder */
  const NC = COLL.length;

  function segDist(px, py, pz, c, o) {           /* distance from a point to collider c (array at offset o: a xyz, b xyz) */
    const ax = c[o], ay = c[o + 1], az = c[o + 2], bx = c[o + 3] - ax, by = c[o + 4] - ay, bz = c[o + 5] - az;
    const bb = bx * bx + by * by + bz * bz, t = bb > 1e-9 ? Math.max(0, Math.min(1, ((px - ax) * bx + (py - ay) * by + (pz - az) * bz) / bb)) : 0;
    const qx = px - ax - bx * t, qy = py - ay - by * t, qz = pz - az - bz * t;
    return Math.sqrt(qx * qx + qy * qy + qz * qz);
  }

  const chain = n => { const a = new Uint8Array(n * 2); for (let g = 0; g < n; g++) { a[g * 2] = g ? g - 1 : Math.min(1, n - 1); a[g * 2 + 1] = g < n - 1 ? g + 1 : Math.max(0, g - 1); } return a; };

  /* A model from guides that are already known (STRAND16, 055zzz6za: hair grown on any head). o = { G, N, rest (bind space),
     origins, coll: rows like COLL, hold (how well it keeps its style: 1 long and loose, more for short hair), nb (two
     neighbours a guide, for the friction), floor (true: it lies on the ground when she does), most (how far, in metres, its
     tips may be drawn from where they rest) and pace (how fast that may change, metres a second): short, thick hair lies on
     itself and gives a little; without these two it would stand out in one piece after a quick turn of the head } */
  function model(o) {
    const G = o.G, N = o.N, rows = o.coll, NC = rows.length, h = o.hold || 1;
    const M = { G, N, NC, gsc: new Float32Array(N), lsc: new Float32Array(N), nb: o.nb || chain(G), rest: o.rest, len: new Float32Array(G * N), yt: new Float32Array(G), coll: new Float32Array(NC * 6),
      rad: new Float32Array(NC), bone: new Uint8Array(NC), mask: new Uint8Array(G * N * NC), long: new Uint8Array(G), O: new Float32Array(78), comp: new Float32Array(G * N * 3), floor: !!o.floor, most: o.most || 0, pace: o.pace || 9, ok: false };
    for (let j = 0; j < 26 && o.origins[j]; j++) for (let c = 0; c < 3; c++) M.O[j * 3 + c] = o.origins[j][c];
    for (let g = 0; g < G; g++) {
      let L = 0; for (let k = 1; k < N; k++) { const i = (g * N + k) * 3; L += M.len[g * N + k] = Math.hypot(M.rest[i] - M.rest[i - 3], M.rest[i + 1] - M.rest[i - 2], M.rest[i + 2] - M.rest[i - 1]); }
      M.yt[g] = M.rest[(g * N + N - 1) * 3 + 1]; M.long[g] = L > .25 ? 1 : 0;
    }
    for (let k = 0; k < N; k++) { const t = k / (N - 1) * 5, a = Math.min(4, Math.floor(t)), f = t - a, mix = T => T[a] + (T[a + 1] - T[a]) * f; M.gsc[k] = k ? Math.min(.9, mix(GSC) * h) : 1; M.lsc[k] = k ? Math.min(.9, mix(LSC) * h) : 0; }
    clear(M, rows); M.ok = true; if (o.later) M.todo = settling(M, o.quick ? 2 : 4, o.quick ? 100 : 240); else settle(M, o.quick ? 2 : 4, o.quick ? 100 : 240);
    return M;
  }
  /* each collider shrinks until the styled guides clear it; a point that starts inside one rests there and does not collide with it */
  function clear(M, rows) {
    const { G, N, NC } = M;
    for (let c = 0; c < NC; c++) {
      const C = rows[c]; M.bone[c] = C[0]; for (let i = 0; i < 6; i++) M.coll[c * 6 + i] = C[1 + i];
      let r = C[7];
      for (let g = 0; g < G; g++) if ((C[8] ?? -1) >> g & 1) for (let k = 1; k < N; k++) { const o = (g * N + k) * 3; r = Math.min(r, Math.max(C[9] || 0, segDist(M.rest[o], M.rest[o + 1], M.rest[o + 2], M.coll, c * 6) - MARGIN)); }
      M.rad[c] = Math.max(0, r);
      for (let g = 0; g < G; g++) for (let k = 1; k < N; k++) { const o = (g * N + k) * 3; M.mask[(g * N + k) * NC + c] = segDist(M.rest[o], M.rest[o + 1], M.rest[o + 2], M.coll, c * 6) > M.rad[c] ? 1 : 0; }
    }
  }

  /* fit the guides from the hair mesh (bind space): each guide's points are the mean of its sector of hair at evenly
     spaced heights from the scalp line (YR) down to its tips */
  function build(P, stride, count, origins) {
    const M = { G, N, NC, gsc: GSC, lsc: LSC, nb: chain(G), rest: new Float32Array(G * N * 3), len: new Float32Array(G * N), yt: new Float32Array(G), coll: new Float32Array(NC * 6),
      rad: new Float32Array(NC), bone: new Uint8Array(NC), mask: new Uint8Array(G * N * NC), long: new Uint8Array(G), O: new Float32Array(78),
      comp: new Float32Array(G * N * 3), ok: false };
    for (let j = 0; j < 26 && origins && origins[j]; j++) { M.O[j * 3] = origins[j][0]; M.O[j * 3 + 1] = origins[j][1]; M.O[j * 3 + 2] = origins[j][2]; }
    const step = (AMAX - AMIN) / (G - 1), half = step * .75, sum = new Float64Array(4);
    for (let g = 0; g < G; g++) {
      const a0 = AMIN + step * g;
      const ys = [];
      for (let i = 0; i < count; i++) {
        const x = P[i * stride], y = P[i * stride + 1], z = P[i * stride + 2];
        if (y < YR && Math.abs(Math.atan2(x, z - CZ) - a0) < half) ys.push(y);
      }
      if (ys.length < 20) return M;
      ys.sort((p, q) => p - q);
      const yt = Math.min(YR - .08, ys[Math.floor(ys.length * .03)]); M.yt[g] = yt;
      for (let k = 0; k < N; k++) {
        const yk = YR - (YR - yt) * k / (N - 1), o = (g * N + k) * 3;
        sum.fill(0);
        for (let band = .035; sum[3] < 4 && band < .2; band *= 1.6) {
          sum.fill(0);
          for (let i = 0; i < count; i++) {
            const x = P[i * stride], y = P[i * stride + 1], z = P[i * stride + 2];
            if (Math.abs(y - yk) < band && Math.abs(Math.atan2(x, z - CZ) - a0) < half) { sum[0] += x; sum[1] += y; sum[2] += z; sum[3]++; }
          }
        }
        if (!sum[3]) { if (!k) return M; M.rest[o] = M.rest[o - 3]; M.rest[o + 2] = M.rest[o - 1]; } else { M.rest[o] = sum[0] / sum[3]; M.rest[o + 2] = sum[2] / sum[3]; }
        M.rest[o + 1] = yk;
        if (k) { const p = o - 3; M.len[g * N + k] = Math.hypot(M.rest[o] - M.rest[p], M.rest[o + 1] - M.rest[p + 1], M.rest[o + 2] - M.rest[p + 2]); }
      }
    }
    clear(M, COLL);
    for (let g = 0; g < G; g++) M.long[g] = M.yt[g] < YR - .25 ? 1 : 0;
    M.ok = true;
    settle(M);
    return M;
  }
  /* stand her still (bones at bind) until the guides stop, and raise the pulled-toward shape by the sag; four rounds */
  function settle(M, rounds = 4, frames = 240) { const q = settling(M, rounds, frames); while (!q.next().done); }
  /* the same, a little in every picture (28 Dec 2026, docs/PERFORMANCE.md): standing still for sixteen seconds of hair took a tenth of a second in the picture in which somebody was first seen near.
     Until it is done (M.todo) the hair lies as it was combed. All heads together get `left` milliseconds a picture; behind the dark or a loading picture as long as it takes */
  let left = 0, reset16 = 0; const clockH = () => performance.now(), refill = t => { reset16 = t; left = typeof HH !== 'undefined' && HH.warm16 && HH.warm16.busy ? 1e9 : 3; };
  if (typeof HH !== 'undefined' && HH.on) HH.on('render:before', () => refill(clockH()), { id: 'render@hairsteps16', owner: 'claudeA', order: 3, stage: 'render#light116' });
  function more(M) { const q = M.todo, t = clockH(); if (!q) return true; if (t - reset16 > 100) refill(t); /* drawn by something that is no picture of the game (a sheet of heads, a test) */ if (left <= 0) return false; let done = false; do done = q.next().done; while (!done && clockH() - t < left); left -= clockH() - t; if (done) M.todo = null; return done; }
  function* settling(M, rounds, frames) {
    const { G, N } = M;
    const B = new Float32Array(56 * 16);
    for (let j = 0; j < 26; j++) { const m = j * 16; B[m] = B[m + 5] = B[m + 10] = B[m + 15] = 1; B[m + 12] = M.O[j * 3]; B[m + 13] = M.O[j * 3 + 1]; B[m + 14] = M.O[j * 3 + 2]; }
    for (let round = 0; round < rounds; round++) {
      const st = state(M);
      for (let f = 0; f <= frames; f++) { step(M, st, B, f / 60, 0, 0, 0); if ((f & 7) === 7) yield; }
      for (let g = 0; g < G; g++) for (let k = 1; k < N; k++) for (let c = 0; c < 3; c++) { const i = (g * N + k) * 3 + c; M.comp[i] += M.rest[i] - st.x[i]; }
    }
  }

  function state(M) {
    const { NC } = M, n = M.G * M.N * 3;
    return { x: new Float32Array(n), v: new Float32Array(n), p: new Float32Array(n), d: new Float32Array(n), rw: new Float32Array(n), rw0: new Float32Array(n), rr: new Float32Array(n),
      disp: new Float32Array(n), tv: new Float32Array(n), cw: new Float32Array(NC * 6), t: -1, acc: 0, live: false, wet: 0, steps: 0, resets: 0,
      tip: new Float32Array(3), clear: 1, maxDisp: 0, lie: 0, sc: 1, fx: 0, fz: 1 };
  }
  function reset(st) { st.live = false; st.t = -1; st.acc = 0; st.disp.fill(0); st.v.fill(0); st.tip.fill(0); st.maxDisp = 0; }

  /* bind point q on bone j to world: B * (q - O_j) (column-major) */
  function toWorld(B, j, O, qx, qy, qz, out, o) {
    const m = j * 16, x = qx - O[j * 3], y = qy - O[j * 3 + 1], z = qz - O[j * 3 + 2];
    out[o] = B[m] * x + B[m + 4] * y + B[m + 8] * z + B[m + 12];
    out[o + 1] = B[m + 1] * x + B[m + 5] * y + B[m + 9] * z + B[m + 13];
    out[o + 2] = B[m + 2] * x + B[m + 6] * y + B[m + 10] * z + B[m + 14];
  }

  function substep(M, st, a, wx, wy, wz, floor, sc) {
    const { G, N, NC, gsc: GSC, lsc: LSC, nb } = M, DRAG = AIR * (1 - .75 * st.wet), FRICTION = RUB + .2 * st.wet;   /* wet hair is heavy for the air and sticks together */
    const { x, v, p, d, rw, rw0 } = st, len = M.len, cw = st.cw, rad = M.rad, mask = M.mask;
    for (let g = 0; g < G; g++) {
      const base = g * N * 3;
      /* the scalp point rides the head */
      for (let c = 0; c < 3; c++) { const i = base + c; p[i] = rw0[i] + (rw[i] - rw0[i]) * a; d[i] = 0; }
      for (let k = 1; k < N; k++) {
        const i = base + k * 3, q = i - 3;
        /* forces: gravity and drag against the moving air */
        v[i] += H * DRAG * (wx - v[i]);
        v[i + 1] += H * (DRAG * (wy - v[i + 1]) - GRAV);
        v[i + 2] += H * DRAG * (wz - v[i + 2]);
        let px = x[i] + H * v[i], py = x[i + 1] + H * v[i + 1], pz = x[i + 2] + H * v[i + 2];
        /* styled shape on the head: global (toward the styled point) and local (the bend from the point above) */
        const tx = rw0[i] + (rw[i] - rw0[i]) * a, ty = rw0[i + 1] + (rw[i + 1] - rw0[i + 1]) * a, tz = rw0[i + 2] + (rw[i + 2] - rw0[i + 2]) * a;
        const sx = rw0[q] + (rw[q] - rw0[q]) * a, sy = rw0[q + 1] + (rw[q + 1] - rw0[q + 1]) * a, sz = rw0[q + 2] + (rw[q + 2] - rw0[q + 2]) * a;
        px += GSC[k] * (tx - px); py += GSC[k] * (ty - py); pz += GSC[k] * (tz - pz);
        px += LSC[k] * (p[q] + tx - sx - px); py += LSC[k] * (p[q + 1] + ty - sy - py); pz += LSC[k] * (p[q + 2] + tz - sz - pz);
        const ox = px, oy = py, oz = pz;
        /* length: follow the leader, with a little give for the waves */
        let dx = px - p[q], dy = py - p[q + 1], dz = pz - p[q + 2];
        const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, l0 = len[g * N + k] * sc, want = Math.max(l0 * SHORT, Math.min(l0 * LONG, l0 + (L - l0) * (1 - ELASTIC))), f = want / L;
        px = p[q] + dx * f; py = p[q + 1] + dy * f; pz = p[q + 2] + dz * f;
        /* the body: push out of the head, back and shoulders */
        const mo = (g * N + k) * NC;
        /* rounds until nothing pushes (a point caught where two shapes meet, back and shoulder, can take a few) */
        for (let round = 0, pushed = 1; pushed && round < 8; round++) {
          pushed = 0;
          for (let c = 0; c < NC; c++) {
            const r = rad[c] * sc; if (r <= 0 || !mask[mo + c]) continue;
            const o = c * 6, ax = cw[o], ay = cw[o + 1], az = cw[o + 2], bx = cw[o + 3] - ax, by = cw[o + 4] - ay, bz = cw[o + 5] - az;
            const bb = bx * bx + by * by + bz * bz, t = bb > 1e-9 ? Math.max(0, Math.min(1, ((px - ax) * bx + (py - ay) * by + (pz - az) * bz) / bb)) : 0;
            const qx = px - ax - bx * t, qy = py - ay - by * t, qz = pz - az - bz * t, dd = qx * qx + qy * qy + qz * qz;
            if (dd < r * r * .9999) { const dl = Math.sqrt(dd) || 1e-6, push = (r * 1.0005 - dl) / dl; px += qx * push; py += qy * push; pz += qz * push; pushed = 1; }
          }
        }
        if (py < floor) { py = floor; if (M.floor) { px += (x[i] - px) * .7; pz += (x[i + 2] - pz) * .7; } }   /* the ground: it lies there and drags */
        p[i] = px; p[i + 1] = py; p[i + 2] = pz; d[i] = px - ox; d[i + 1] = py - oy; d[i + 2] = pz - oz;
      }
      /* velocities (dynamic follow the leader): the next point's correction, damped, comes back up the strand */
      for (let k = 1; k < N; k++) {
        const i = base + k * 3, nx = k + 1 < N ? i + 3 : -1;
        for (let c = 0; c < 3; c++) v[i + c] = (p[i + c] - x[i + c]) / H - (nx >= 0 ? DAMP * d[nx + c] / H : 0);
      }
      for (let k = 0; k < N * 3; k++) x[base + k] = p[base + k];
      for (let c = 0; c < 3; c++) v[base + c] = 0;
    }
    /* friction between neighbouring guides: their velocities drift together, so the hair moves in clumps */
    const tv = st.tv; tv.set(v);
    for (let g = 0; g < G; g++) {
      const l = nb[g * 2], r = nb[g * 2 + 1];
      for (let k = 1; k < N; k++) for (let c = 0; c < 3; c++) {
        const i = (g * N + k) * 3 + c;
        v[i] = tv[i] * (1 - FRICTION) + (tv[(l * N + k) * 3 + c] + tv[(r * N + k) * 3 + c]) * .5 * FRICTION;
      }
    }
    st.steps++;
  }

  /* one frame: bones are HU.bones (head bone 2, chest 1); wind in metres per second at her head */
  function step(M, st, B, now, wx, wy, wz, ground) {
    if (!M || !M.ok) return st;
    const { G, N, NC } = M, O = M.O, rw = st.rw, rw0 = st.rw0, rr = st.rr, n = G * N, R = M.rest, Cm = M.comp;
    rw0.set(rw);
    st.sc = Math.sqrt(B[32] * B[32] + B[33] * B[33] + B[34] * B[34]) || 1;   /* the body may be drawn scaled (age, height) */
    for (let i = 0; i < n; i++) {   /* rr: the styled shape on the head now; rw: the shape the strands are pulled toward */
      const o = i * 3; toWorld(B, 2, O, R[o], R[o + 1], R[o + 2], rr, o); toWorld(B, 2, O, R[o] + Cm[o], R[o + 1] + Cm[o + 1], R[o + 2] + Cm[o + 2], rw, o);
    }
    for (let c = 0; c < NC; c++) {
      const o = c * 6; toWorld(B, M.bone[c], O, M.coll[o], M.coll[o + 1], M.coll[o + 2], st.cw, o); toWorld(B, M.bone[c], O, M.coll[o + 3], M.coll[o + 4], M.coll[o + 5], st.cw, o + 3);
    }
    let dt = now - st.t;
    const jump = st.live ? Math.hypot(rw[0] - rw0[0], rw[1] - rw0[1], rw[2] - rw0[2]) : 1;
    /* the head's facing: a turn of more than 40 degrees in one frame is a cut (a new shot, a set facing), not a turn */
    const fx = B[40] / st.sc, fz = B[42] / st.sc, snap = st.live && fx * st.fx + fz * st.fz < .766 * Math.hypot(fx, fz) * Math.hypot(st.fx, st.fz);
    st.fx = fx; st.fz = fz;
    if (!st.live || !(dt >= 0) || dt > 1.5 || jump > .5 || snap) {      /* a cut: the hair starts from its styled shape (a slow frame alone is not one) */
      st.x.set(rr); st.p.set(rr); rw0.set(rw); st.v.fill(0); st.disp.fill(0); st.tip.fill(0);
      st.t = now; st.acc = 0; st.live = true; st.resets++; st.maxDisp = 0; return st;
    }
    st.t = now;
    st.acc = Math.min(st.acc + dt, MAXSUB * H);
    const subs = Math.floor(st.acc / H + 1e-6);
    const floor = ground == null ? -1e9 : ground + .015, sc = st.sc;
    for (let s = 0; s < subs; s++) substep(M, st, (s + 1) / subs, wx || 0, wy || 0, wz || 0, floor, sc);
    st.acc -= subs * H;
    if (subs === 0) return st;
    /* offsets for the shader, and a few numbers for the tests */
    let tx = 0, ty = 0, tz = 0, mx = 0, clear = 1, nl = 0;
    const x = st.x, disp = st.disp;
    /* lying down (the head near the ground) the hair is pressed between her and the ground: it keeps its styled shape */
    const lie = ground == null || M.floor ? 0 : Math.max(0, Math.min(1, (.5 - (B[45] - ground)) / .25)); st.lie = lie;
    if (M.most) for (let i = 0; i < n; i++) {   /* no farther from rest than the hair around it allows, and no faster */
      const o = i * 3, k = (i % N) / (N - 1), a = x[o] - rr[o], b = x[o + 1] - rr[o + 1], c = x[o + 2] - rr[o + 2], far = Math.sqrt(a * a + b * b + c * c), top = M.most * k * sc; if (!(far === far)) { reset(st); return st; }
      const f = far > 1e-6 && top ? top * Math.tanh(far / top) / far * (1 - lie) : 0, p = a * f - disp[o], q = b * f - disp[o + 1], r = c * f - disp[o + 2], go = Math.sqrt(p * p + q * q + r * r), u = Math.min(1, M.pace * k * dt / Math.max(go, 1e-6)); disp[o] += p * u; disp[o + 1] += q * u; disp[o + 2] += r * u;
    } else for (let i = 0; i < n * 3; i++) { const v = x[i] - rr[i]; if (!(v === v)) { reset(st); return st; } disp[i] = v * (1 - lie); }
    for (let g = 0; g < G; g++) {
      for (let c = 0; c < 3; c++) disp[g * N * 3 + c] = 0;
      const t = (g * N + N - 1) * 3; if (M.long[g]) { tx += disp[t]; ty += disp[t + 1]; tz += disp[t + 2]; nl++; }
      for (let k = 1; k < N; k++) {
        const i = (g * N + k) * 3; mx = Math.max(mx, Math.sqrt(disp[i] * disp[i] + disp[i + 1] * disp[i + 1] + disp[i + 2] * disp[i + 2]));
        for (let c = 0; c < NC; c++) if (M.rad[c] > 0 && M.mask[(g * N + k) * NC + c]) clear = Math.min(clear, segDist(x[i], x[i + 1], x[i + 2], st.cw, c * 6) - M.rad[c] * st.sc);
      }
    }
    nl = nl || 1; st.tip[0] = tx / nl; st.tip[1] = ty / nl; st.tip[2] = tz / nl; st.maxDisp = mx; st.clear = clear;   /* tips: the long hair at the back */
    return st;
  }
  return { G, N, H, AMIN, AMAX, CZ, YR, COLL, build, model, state, step, reset, more };
})();
if (typeof window !== 'undefined') window.HAIR16 = HAIR16;
