/* ===================== [SCENE WALK 16] BEGIN · owner claudeA · HH.sceneWalk16 =====================
   Somebody goes from here to there in a scene, on their own two feet.

   Jessie, 31 Dec 2026, of the first film of the scene builder: "it looks like instead of walking, she's like being dragged there like a ghost. [...] So maybe add a tool where like kind of like The Sims where you like press a spot and they
   walk there. Or you could like customize it so they could run or like different stuff."

   What was wrong: a scene asked the game's walk (HH.stride16) for 24 pictures of one stride, all in the same instant. That walk goes on with time; in one instant it gave the same standing body 24 times, and that body was pushed along.

   What happens now, once, before the scene plays:
     route   the way there: straight if nothing is in it, else round what stands in it (the same question every step in the game asks, bodyBlocked111, with the solids laid by hand), round the others of the scene, not into deep water and not up
             a wall of earth; corners are rounded as people round them
     pace    how fast at each place of it: setting off and stopping take about two steps, corners and slopes are taken slower
     walk    the game's own walk is run along that way on a clock of its own, a picture 30 times a second (60 running), and kept: feet planted where they land, heel to toe, the hips over them, a lean up the hill, arms, the turn on the spot, the
             last small step beside the other foot. A scene then only reads it, forwards or backwards, at any second
     steps   where and when each foot comes down: that is when it is heard, and what is left in the sand
   PACES: stroll, walk, hurry, run, sneak. WAYS: as they walk themselves, or slow, tired, proud, careful, with a limp and so on.
   Sources: docs/MOVEMENT.md, "A way through a scene". Test: tests/scene-walk.cjs. Makers only: it is not in the players' Photo mode (build.py). */
HH.sceneWalk16 = (() => {
  'use strict';
  const S = HH.photo16, M = { err: null, ms: 0, baked: 0 }; if (!S || !S.open) return M;
  const { sin, cos, min, max, hypot, atan2, abs, PI, floor, ceil, round, sqrt, exp } = Math, RAD = PI / 180, TAU = PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, wrap = a => atan2(sin(a), cos(a)), QN = S.QN;
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'scenewalk16'); } catch (_) {} } };

  /* metres a second, how fast they get there and stop again (m/s2) */
  M.PACES = { stroll: { n: 'Stroll', v: .8, a: 1.0 }, walk: { n: 'Walk', v: 1.25, a: 1.3 }, hurry: { n: 'Hurry', v: 1.9, a: 1.9 }, run: { n: 'Run', v: 3.5, a: 3.0 }, sneak: { n: 'Sneak', v: .75, a: 1.0, low: 1 } };
  const OLD = { slow: 'stroll' }, paceOf = p => typeof p === 'number' ? { v: p, a: p > 2.2 ? 3 : 1.3 } : M.PACES[OLD[p] || p] || M.PACES.walk;
  /* walk: one of the game's own ways to walk (WALKS). limp: how badly, right leg. nod, bend: degrees the head and the back hang forward */
  M.WAYS = { own: { n: 'Their own way' }, tired: { n: 'Tired', walk: 'slow', v: .8, nod: 14, bend: 7 }, proud: { n: 'Proud', walk: 'confident', nod: -4 }, light: { n: 'Light', walk: 'perky' }, graceful: { n: 'Graceful', walk: 'graceful' }, swagger: { n: 'Swagger', walk: 'swagger' }, wary: { n: 'Wary', walk: 'stalk', v: .8, bend: 5 }, limp: { n: 'With a limp', limp: .8, v: .75 }, hurt: { n: 'Badly hurt', limp: 1, v: .55, nod: 10, bend: 14 } };

  /* ---------- where a body can stand ---------- */
  const HW = .24, TALL = 1.55, CELL = .3; let FREE = new Map(), freeAt = 0, crowd = [];
  /* the height somebody stands at here, or null: a wall, a rock, a tree, a person, deep water */
  function level(x, z) {
    const k = round(x * 20) * 65536 + round(z * 20); let q = FREE.get(k); if (q !== undefined) return q; q = null;
    try { let y = terrainSupport111(x, z, HW * .5); if (y == null) y = c117Gy(x, z); if (y != null && isFinite(y) && W117() - y < .75) { const top = terrainSupport111(x, z, HW), at = max(y, top == null ? y : top) + .004; if (!bodyBlocked111(x, at, z, HW, TALL, true)) q = c117Gy(x, z); } } catch (e) { bad('level', e); q = c117Gy(x, z); }
    if (FREE.size > 60000) FREE.clear(); FREE.set(k, q); return q;
  }
  const people = (x, z, r) => { for (const c of crowd) if (hypot(c[0] - x, c[1] - z) < r) return true; return false; };
  /* can one go straight from a to b? */
  function clear(ax, az, bx, bz) { const D = hypot(bx - ax, bz - az), n = max(1, ceil(D / .12)); let y = level(ax, az); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, q = level(x, z); if (q == null || people(x, z, .46)) return false; if (y != null && abs(q - y) > max(.3, D / n * 1.1)) return false; y = q; } return true; }
  /* the nearest place to stand, from a point somebody tapped on a wall or in a bush */
  function nearest(x, z) { if (level(x, z) != null && !people(x, z, .46)) return [x, z]; for (let r = .15; r < 2.2; r += .15) for (let a = 0; a < 16; a++) { const X = x + cos(a / 8 * PI) * r, Z = z + sin(a / 8 * PI) * r; if (level(X, Z) != null && !people(X, Z, .46)) return [X, Z]; } return null; }
  /* the way from one place to another in the world, or null if there is none. It costs more uphill and close to a wall */
  function find(a, b) {
    if (clear(a[0], a[1], b[0], b[1])) return [a, b]; const R = Math.min(90, hypot(b[0] - a[0], b[1] - a[1]) + 14), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, N = 4096, id = (i, j) => (i + 2048) * N + j + 2048, X = i => a[0] + i * CELL, Z = j => a[1] + j * CELL, gi = (b[0] - a[0]) / CELL, gj = (b[1] - a[1]) / CELL, h = (i, j) => { const u = abs(i - gi), v = abs(j - gj); return (max(u, v) + .414 * min(u, v)) * CELL; };
    const G = new Map([[id(0, 0), 0]]), FROM = new Map(), DONE = new Set(), H = new Heap(); H.push(h(0, 0), id(0, 0)); let n = 0, end = -1; while (H.size && n < 40000) { const [, c] = H.pop(); if (DONE.has(c)) continue; DONE.add(c); n++; const i = floor(c / N) - 2048, j = c % N - 2048, x = X(i), z = Z(j); if (hypot(i - gi, j - gj) < 1.01 || (hypot(i - gi, j - gj) < 5 && clear(x, z, b[0], b[1]))) { end = c; break; } const y = n === 1 ? c117Gy(x, z) : level(x, z), g = G.get(c);
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const I = i + di, J = j + dj, k = id(I, J); if (DONE.has(k)) continue; const nx = X(I), nz = Z(J); if (hypot(nx - cx, nz - cz) > R) continue; const q = level(nx, nz), st = (di && dj ? 1.414 : 1) * CELL; if (q == null || people(nx, nz, .5) || abs(q - y) > .42 || di && dj && (level(X(I), z) == null || level(x, Z(J)) == null)) continue;
        let near = 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (level(nx + u * .45, nz + v * .45) == null) near += .12; const cost = g + st * (1 + near + 2.2 * max(0, abs(q - y) / st - .12)); if (cost < (G.get(k) ?? 1e9)) { G.set(k, cost); FROM.set(k, c); H.push(cost + h(I, J), k); } } }
    if (end < 0) return null; const L = [b]; for (let c = end; c !== undefined; c = FROM.get(c)) L.push([X(floor(c / N) - 2048), Z(c % N - 2048)]); L.push(a); L.reverse();
    /* pulled tight: from each place straight to the furthest one that can be reached */ const O = [L[0]]; for (let i = 0; i < L.length - 1;) { let j = L.length - 1; while (j > i + 1 && !clear(L[i][0], L[i][1], L[j][0], L[j][1])) j--; O.push(L[j]); i = j; } return O;
  }
  /* corners rounded as far as there is room, then a point every ten centimetres: { pts: [[x, z]], S: [metres], D } in the world */
  function round_(L, v) {
    const cut = min(1.6, .35 + .35 * v), P = [L[0]]; for (let i = 1; i < L.length - 1; i++) { const A = L[i - 1], B = L[i], C = L[i + 1], l1 = hypot(B[0] - A[0], B[1] - A[1]) || 1e-6, l2 = hypot(C[0] - B[0], C[1] - B[1]) || 1e-6; let d = min(cut, l1 * .48, l2 * .48); for (let t = 0; t < 4; t++, d /= 2) { const p = [B[0] + (A[0] - B[0]) / l1 * d, B[1] + (A[1] - B[1]) / l1 * d], q = [B[0] + (C[0] - B[0]) / l2 * d, B[1] + (C[1] - B[1]) / l2 * d], C1 = []; let ok = true; for (let k = 0; k <= 8; k++) { const u = k / 8, w = 1 - u, x = w * w * p[0] + 2 * u * w * B[0] + u * u * q[0], z = w * w * p[1] + 2 * u * w * B[1] + u * u * q[1]; if (level(x, z) == null) ok = false; C1.push([x, z]); } if (ok || t === 3) { P.push(...C1); break; } } } P.push(L[L.length - 1]);
    const O = [P[0]], S1 = [0]; let s = 0, left = .1; for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], l = hypot(B[0] - A[0], B[1] - A[1]); let at = 0; while (l - at > left) { at += left; s += left; O.push([A[0] + (B[0] - A[0]) * at / l, A[1] + (B[1] - A[1]) * at / l]); S1.push(s); left = .1; } left -= l - at; s += l - at; } if (s - S1[S1.length - 1] > .004) { O.push(P[P.length - 1]); S1.push(s); } return { pts: O, S: S1, D: s };
  }
  /* a, b: [x, z] in the shot. o: { via: [[x, z]], pace, way, others: [[x, z]], straight } -> the way in the world, and whether there was one */
  M.route = (a, b, o) => {
    o = o || {}; const W = q => [S.wx(q[0], q[q.length - 1]), S.wz(q[0], q[q.length - 1])], P = paceOf(o.pace); if (performance.now() - freeAt > 4000) { FREE.clear(); } freeAt = performance.now(); crowd = (o.others || []).map(W); const L = [a, ...(o.via || []), b].map(W); let ok = true; const out = [L[0]];
    for (let i = 1; i < L.length; i++) { let A = out[out.length - 1], B = L[i], way = null; if (!o.straight) { const q = nearest(B[0], B[1]); if (q) B = q; crowd = crowd.filter(c => hypot(c[0] - A[0], c[1] - A[1]) > .4); way = find(A, B); if (!way) ok = false; } out.push(...(way ? way.slice(1) : [B])); }
    crowd = []; const r = round_(out, P.v); r.ok = ok; return r;
  };

  /* ---------- how fast, where ---------- */
  /* Tobler 1993: people walk fastest on a slope of five per cent down, and slower the steeper it is, up or down */
  const hill = g => cl(exp(-3.5 * abs(g + .05)) / exp(-.175), .45, 1.12);
  function profile(r, P, k) {
    const n = r.pts.length, V = new Float64Array(n), T = new Float64Array(n), y = r.pts.map(p => c117Gy(p[0], p[1])), top = P.v * k, A = P.a * max(1, k); for (let i = 0; i < n; i++) { const a = max(0, i - 4), b = min(n - 1, i + 4), g = b > a ? (y[b] - y[a]) / max(.1, r.S[b] - r.S[a]) : 0, p = r.pts[a], q = r.pts[i], w = r.pts[b]; let v = top * hill(cl(g, -.9, .9)); if (i > a && b > i) { const t = abs(wrap(atan2(w[0] - q[0], w[1] - q[1]) - atan2(q[0] - p[0], q[1] - p[1]))), R = (r.S[b] - r.S[a]) / 2 / max(1e-3, t); v = min(v, max(.55, sqrt(2.1 * max(1, k) * R))); } V[i] = v; }
    V[0] = V[n - 1] = 0; for (let i = 1; i < n; i++) V[i] = min(V[i], sqrt(V[i - 1] ** 2 + 2 * A * (r.S[i] - r.S[i - 1]))); for (let i = n - 2; i >= 0; i--) V[i] = min(V[i], sqrt(V[i + 1] ** 2 + 2 * A * (r.S[i + 1] - r.S[i]))); for (let i = 1; i < n; i++) T[i] = T[i - 1] + 2 * (r.S[i] - r.S[i - 1]) / max(.05, V[i] + V[i - 1]); return { V, T };
  }
  const headOf = (r, s, back) => { const S1 = r.S, n = S1.length; let i = 1; while (i < n - 1 && S1[i] < s) i++; const a = r.pts[max(0, i - 2)], b = r.pts[min(n - 1, i + 1)]; return atan2(-(b[0] - a[0]), -(b[1] - a[1])) + (back ? PI : 0); };
  /* the turn before the first step and the one after the last: what cannot be done while walking is done with small steps on the spot, at about 170 degrees a second */
  const turnT = (d, free) => { const x = abs(wrap(d)) / RAD - free; return x > 0 ? x / 170 + .15 : 0; }, SETTLE = .9, RISE = .1; M.IN = .36; M.OUT = .36; /* s: from how they stood into the walk, and out of it once the last foot stands */
  /* o: { route, pace, way, y0, y1 (their direction before and after, in the shot, radians), most: it must not take longer than this } -> when they are where */
  M.time = (r, o) => {
    const P = Object.assign({}, paceOf(o.pace)), way = M.WAYS[o.way] || {}; P.v *= way.v || 1; if (o.back) P.v = min(P.v, .85); const yo = S.o.yaw, h0 = r.D > .05 ? headOf(r, .3, o.back) : yo + o.y0, h1 = r.D > .05 ? headOf(r, r.D, o.back) : h0, t0 = RISE + turnT(yo + o.y0 - h0, 70), t1 = SETTLE + turnT(yo + (o.y1 ?? o.y0) - h1, 45); let k = 1, f = profile(r, P, k), T = 0; const all = () => t0 + f.T[f.T.length - 1] + t1; T = all(); while (o.most && T > o.most && k < 3.2 && P.v * k < 6.5) { k *= 1.08; f = profile(r, P, k); T = all(); }
    return { r, P, way, k, V: f.V, at: f.T, t0, t1, T, warp: o.most && T > o.most ? T / o.most : 1, y0: yo + o.y0, y1: yo + (o.y1 ?? o.y0), low: P.low || 0, back: !!o.back };
  };
  const sAt = (w, t) => { const T = w.at, n = T.length, S1 = w.r.S; if (t <= 0) return 0; if (t >= T[n - 1]) return S1[n - 1]; let a = 0, b = n - 1; while (b - a > 1) { const m = a + b >> 1; T[m] <= t ? a = m : b = m; } const dt = T[b] - T[a] || 1e-6, u = t - T[a]; return S1[a] + w.V[a] * u + (w.V[b] - w.V[a]) * u * u / dt / 2; };
  const place = (o, r, s) => { const S1 = r.S, n = S1.length; let a = 0, b = n - 1; if (n < 2) { o[0] = r.pts[0][0]; o[1] = r.pts[0][1]; return; } while (b - a > 1) { const m = a + b >> 1; S1[m] <= s ? a = m : b = m; } const f = cl((s - S1[a]) / (S1[b] - S1[a] || 1), 0, 1); o[0] = r.pts[a][0] + (r.pts[b][0] - r.pts[a][0]) * f; o[1] = r.pts[a][1] + (r.pts[b][1] - r.pts[a][1]) * f; };

  /* ---------- the walk itself, run once and kept ---------- */
  const KEPT = new Map(), BASE = new Float32Array(16), ROOT = new Float32Array(16), XZ = [0, 0], T3 = [0, 0, 0];
  /* i: whose, in S.cast. w: from time(). feet: where their feet stand before (07-scene's feetOf), or null */
  M.bake = (i, w, feet) => {
    const a = S.cast[i], ST = HH.stride16; if (!a || !ST || !ST.cfg) return null; const fast = w.P.v * w.k > 2.4, fps = fast ? 60 : 30, D = a.D || (a.D = bodyDims(a.dna, a.age)), s = a.sc || [.7905, .85, .7905], size = a.p.size || 1, sx = s[0] * size, sy = s[1] * size, key = JSON.stringify([a.dna.uid, a.age, size, SEED, S.o.x, S.o.z, w.r.pts.length, w.r.pts[0], w.r.pts[w.r.pts.length >> 1], w.r.pts[w.r.pts.length - 1], w.T.toFixed(3), w.y0.toFixed(3), w.y1.toFixed(3), w.low, w.back, w.way.n, feet && feet.map(f => f.p.map(v => +v.toFixed(3)))]), had = KEPT.get(key); if (had) return had;
    const c0 = performance.now(), n = ceil(w.T * fps) + 1, pre = 14, tr = { fps, n, T: w.T, q: new Float32Array(n * QN), at: new Float32Array(n * 4), ft: new Float32Array(n * 24), steps: [], feet: null, slip: 0 }, C = ST.cfg, was = { near: C.near, prints: C.prints, on: C.on }, down = ST.down, low = ST.lowOf, walk = a.dna.walk, own = Object.getOwnPropertyDescriptor(performance, 'now'), stand = HH.stand16, NF = typeof NAT95 !== 'undefined' && NAT95.face, nat = NF && NF.get(a.dna.uid), act = { anim: 0, onGround: true }; let clock = c0, k = 0, low1 = 0; if (w.way.walk) a.dna.walk = w.way.walk;
    const opt = Object.assign({}, a.opt, { pose117: undefined, k117: undefined, noGround118: undefined, airborne: undefined, walkActor11410: act }); C.near = 1e9; C.prints = 0; C.on = 1; ST.lowOf = () => low1; ST.down = (F, f) => { if (k >= 0 && F.uid === a.dna.uid && w.r.D > .05) tr.steps.push({ t: k / fps, x: f.px, z: f.pz, y: f.py, yaw: f.pyaw, side: f.sd, v: F.v }); };
    try {
      ST.flush(); if (stand && stand.forget) stand.forget(a.dna.uid); if (NF) NF.delete(a.dna.uid); performance.now = () => clock; let yaw = w.y0, vy = 0, ph = 0, ox = 0, oz = 0; const end = w.t0 + w.at[w.at.length - 1];
      for (k = -pre; k < n; k++) {
        const t = k / fps, u = t - w.t0, st = sAt(w, u), v = (sAt(w, u + .5 / fps) - sAt(w, u - .5 / fps)) * fps; place(XZ, w.r, st); clock = c0 - (n - k) * 1000 / fps - 5;
        /* the way they face: ahead of where they are, as the eyes go there first; at the end round to how they are to stand */
        { const to = t < 0 ? w.y0 : u >= w.at[w.at.length - 1] - .22 ? w.y1 : w.r.D > .05 ? headOf(w.r, st + .12 + .22 * v, w.back) : w.y1, sp = v > .3 ? 9 : 7, dt = 1 / fps, e = wrap(to - yaw); vy += (sp * sp * e - 2 * sp * vy) * dt; const m = 3.3 + v; vy = cl(vy, -m, m); yaw = t < 0 ? w.y0 : yaw + vy * dt; if (k > n - fps * .3) { const g = ss(n - fps * .3, n - 1, k); yaw += wrap(w.y1 - yaw) * g; } }
        const x = XZ[0], z = XZ[1], y = c117Gy(x, z), Cy = cos(yaw), Sy = sin(yaw); low1 = w.low * ss(.02, .5, t) * (1 - ss(end - .1, end + .4, t)); BASE.fill(0); BASE[15] = 1; BASE[0] = Cy * sx; BASE[2] = -Sy * sx; BASE[5] = sy; BASE[8] = Sy * sx; BASE[10] = Cy * sx; BASE[12] = x; BASE[13] = y; BASE[14] = z; if (k === -pre) { ox = x; oz = z; } const d = hypot(x - ox, z - oz), F0 = ST.of(a.dna.uid); ox = x; oz = z; act.anim += d * TAU / max(.25, F0 && F0.S > .3 && F0.v > .15 ? F0.S : TAU / gait104StrideK(max(.4, v), D.legLen * sy)); opt.spd = opt.spd104 = v;
        /* a wary or a tired back, a head that hangs */ const nod = (w.way.nod || 0) * ss(0, .5, t) * (1 - ss(w.T - .5, w.T, t)), bend = (w.way.bend || 0) * ss(0, .5, t) * (1 - ss(w.T - .5, w.T, t));
        const F9 = BASE.slice(); /* a fresh sheet of wishes for every picture, as the game gives them: what one picture writes on it (the turn of the arms) must not be there in the next */ const o9 = Object.assign({}, opt); if (w.way.limp) ST.limp(o9, 1, w.way.limp); poseBones(F9, D, a.dna, act.anim, min(1, v), clock / 1000, o9); const L = HM.loc, W = HM.w[0];
        if (k === -1 && feet) { const F = ST.of(a.dna.uid); if (F) for (const [j, f] of [[0, F.L], [1, F.Q]]) { const q = feet[j]; if (!q || q.h > .2 || f.mode !== 0) continue; f.px = S.wx(q.p[0], q.p[2]); f.pz = S.wz(q.p[0], q.p[2]); const X = S.o.c * q.fwd[0] + S.o.s * q.fwd[2], Z = -S.o.s * q.fwd[0] + S.o.c * q.fwd[2]; f.pyaw = atan2(-X, -Z); f.tl = -99; f.ax = f.px; f.az = f.pz; } }
        if (k < 0) continue;
        /* the hips against where the body is said to be: the walk lets them go ahead, sway and dip, and that belongs to the picture */
        for (let c = 0; c < 4; c++) { const j = c * 4, X = W[j] - (c === 3 ? x : 0), Y = W[j + 1] - (c === 3 ? y : 0), Z = W[j + 2] - (c === 3 ? z : 0); ROOT[j] = (Cy * X - Sy * Z) / sx; ROOT[j + 1] = Y / sy; ROOT[j + 2] = (Sy * X + Cy * Z) / sx; } const L0 = L[0]; L[0] = ROOT; try { S.keep(tr.q.subarray(k * QN, (k + 1) * QN), L, D); } finally { L[0] = L0; }
        if (nod || bend) lean(tr.q, k * QN, nod, bend); T3[0] = x; T3[1] = y; T3[2] = z; S.toShot(T3, T3); tr.at[k * 4] = T3[0]; tr.at[k * 4 + 1] = T3[1]; tr.at[k * 4 + 2] = T3[2]; tr.at[k * 4 + 3] = yaw - S.o.yaw;
        /* each foot in the shot, and which way its knee points: while the walk goes over into how they stand, the feet are held to exactly this */
        for (let j = 0; j < 2; j++) { const F = HM.w[j ? 24 : 22], K = HM.w[j ? 10 : 8], U = HM.w[j ? 9 : 7], o = k * 24 + j * 12, A = tr.ft; T3[0] = F[12]; T3[1] = F[13]; T3[2] = F[14]; S.toShot(T3, T3); A[o] = T3[0]; A[o + 1] = T3[1]; A[o + 2] = T3[2]; turned(A, o + 3, -F[8], -F[9], -F[10]); turned(A, o + 6, -F[4], -F[5], -F[6]); { const lx = F[12] - U[12], ly = F[13] - U[13], lz = F[14] - U[14], kx = K[12] - U[12], ky = K[13] - U[13], kz = K[14] - U[14], g = (kx * lx + ky * ly + kz * lz) / (lx * lx + ly * ly + lz * lz || 1); turned(A, o + 9, kx - lx * g - Sy * .03, ky - ly * g, kz - lz * g - Cy * .03); } }
        if (k === n - 1) { tr.feet = [22, 24].map(b => { const m = HM.w[b], p = [m[12], m[13], m[14]], dir = (i, g) => { const l = hypot(m[i], m[i + 1], m[i + 2]) || 1, X = g * m[i] / l, Z = g * m[i + 2] / l; return [S.o.c * X - S.o.s * Z, g * m[i + 1] / l, S.o.s * X + S.o.c * Z]; }; const h = m[13] - y; return { p: S.toShot([0, 0, 0], p), fwd: dir(8, -1), face: dir(4, -1), h }; }); }
      }
    } catch (e) { bad('bake', e); return null; } finally { if (own) Object.defineProperty(performance, 'now', own); else delete performance.now; C.near = was.near; C.prints = was.prints; C.on = was.on; ST.down = down; ST.lowOf = low; a.dna.walk = walk; if (walk === undefined) delete a.dna.walk; ST.flush(); if (stand && stand.forget) stand.forget(a.dna.uid); if (NF) { if (nat) NF.set(a.dna.uid, nat); else NF.delete(a.dna.uid); } }
    M.ms = performance.now() - c0; M.baked++; if (KEPT.size > 24) KEPT.delete(KEPT.keys().next().value); KEPT.set(key, tr); return tr;
  };
  const turned = (o, i, x, y, z) => { const l = hypot(x, y, z) || 1; o[i] = (S.o.c * x - S.o.s * z) / l; o[i + 1] = y / l; o[i + 2] = (S.o.s * x + S.o.c * z) / l; };
  /* the head (2) nods, the back (12, 13, 1) bends: a turn about their own sideways axis, degrees */
  const tilt = (q, o, deg) => { const h = -deg * RAD / 2, s = sin(h), c = cos(h), x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3]; q[o] = x * c + w * s; q[o + 1] = y * c + z * s; q[o + 2] = z * c - y * s; q[o + 3] = w * c - x * s; };
  function lean(q, o, nod, bend) { tilt(q, o + 12 * 4, bend * .4); tilt(q, o + 13 * 4, 0); tilt(q, o + 4, bend * .6); tilt(q, o + 2 * 4, nod - bend * .5); }

  /* ---------- read back ---------- */
  /* the body at dt seconds after they set off: q gets its 56 turns and the hips, at: [x, y, z, direction] in the shot */
  M.read = (tr, dt, q, at) => {
    const f = cl(dt * tr.fps, 0, tr.n - 1), i = min(tr.n - 2, floor(f)), u = f - i, A = tr.q, a = max(0, i) * QN, b = a + QN; for (let k = 0; k < QN - 3; k += 4) { let d = 0; for (let n = 0; n < 4; n++) d += A[a + k + n] * A[b + k + n]; const g = d < 0 ? -1 : 1; let l = 0; for (let n = 0; n < 4; n++) { const v = A[a + k + n] * (1 - u) + g * A[b + k + n] * u; q[k + n] = v; l += v * v; } l = 1 / (sqrt(l) || 1); for (let n = 0; n < 4; n++) q[k + n] *= l; } for (let k = QN - 3; k < QN; k++) q[k] = A[a + k] * (1 - u) + A[b + k] * u;
    const P = tr.at, c = max(0, i) * 4; for (let k = 0; k < 3; k++) at[k] = P[c + k] * (1 - u) + P[c + 4 + k] * u; at[3] = P[c + 3] + wrap(P[c + 7] - P[c + 3]) * u; return q;
  };
  /* where a foot is at dt: { p, fwd, face, pole } for S.cast's hold */
  M.foot = (tr, dt, j, o) => { const f = cl(dt * tr.fps, 0, tr.n - 1), i = max(0, min(tr.n - 2, floor(f))), u = f - i, A = tr.ft, a = i * 24 + j * 12, b = a + 24; for (let k = 0; k < 12; k++) { const v = A[a + k] * (1 - u) + A[b + k] * u, q = k < 3 ? o.p : k < 6 ? o.fwd : k < 9 ? o.face : o.pole; q[k % 3] = v; } return o; };
  /* the steps between two seconds of a playing scene: heard where the foot comes down, and left in the sand */
  const FOOT = { x: 0, y: 0, z: 0 }, HEAR = { level: .4, cooldown: 0 };
  M.steps = (tr, t0, t1, uid) => { for (const s of tr.steps) if (s.t > t0 && s.t <= t1) { try { if (HH.stride16.print) HH.stride16.print(uid, s.x - sin(s.yaw) * .05, s.z - cos(s.yaw) * .05, s.yaw, s.side < 0 ? -1 : 1); if (typeof effect112 === 'function') { FOOT.x = s.x; FOOT.y = c117Gy(s.x, s.z); FOOT.z = s.z; HEAR.level = s.v > 2.3 ? .8 : s.v < .9 ? .26 : .42; effect112(materialSound112(FOOT.x, FOOT.y, FOOT.z, FOOT.y < W117() - .02), HEAR, FOOT); } } catch (e) { bad('steps', e); } } };
  /* ---------- press a spot and they go there ---------- */
  /* id goes to `to` ([x, z] in the shot, or the id of somebody to walk up to) from second t0 of the open scene. o: { pace, way, face: id | degrees | null (as they came), add: the moment made before, to go on from there without stopping }. to null: the same walk again, in another way (add says which)
     Returns the moment at which they are there. */
  M.go = (id, to, o) => {
    const SC = HH.scene16, sc = SC && SC.scene; if (!sc) return null; o = o || {}; SC.write(); const L = sc.moments, m0 = o.add && L.includes(o.add) ? o.add : null, t0 = o.t0 ?? (m0 ? m0.from : SC.t); let i = -1; if (to == null && !m0) return null; L.forEach((q, k) => { if (q !== m0 && q.t <= t0 + .011) i = k; }); const st = SC.stateAt(max(0, i), Object.assign({}, sc, { moments: L.filter(q => q !== m0) })), me = st.people.find(p => p.id === id); if (!me) return null; const a = me.p || [0, null, 0], was = m0 && m0.set.people && m0.set.people[id], via = was ? [...(was.via || []), ...(to == null ? [] : [[was.p[0], was.p[2]]])] : []; let face = o.face, b = to == null ? [was.p[0], was.p[2]] : to;
    if (typeof to === 'string') { const q = st.people.find(p => p.id === to); if (!q || q === me) return null; const c = via.length ? via[via.length - 1] : [a[0], a[2]], dx = c[0] - q.p[0], dz = c[1] - q.p[2], l = hypot(dx, dz) || 1; b = [q.p[0] + dx / l * .95, q.p[2] + dz / l * .95]; if (face == null) face = to; }
    S.shot = st; S.dress(); /* who sits, kneels or lies gets up first */ const k = S.cast.findIndex(c => c.id === id), low = S.bake(k)[QN - 2] < .8; if (low && !o.up) { const e = SC.pose('stands'), g = { t: +(t0 + 1.6).toFixed(2), set: { people: { [id]: { b: e ? e.b : null, pose: null, ch: null, k: null, t: null, torso: null, nod: null, root: null, turn: {}, reach: {} } } } }; L.push(g); L.sort((x, y) => x.t - y.t); SC.edited(); SC.go(L.indexOf(g)); return M.go(id, to, Object.assign({}, o, { t0: g.t + .02, up: true })); }
    const others = st.people.filter(p => p.id !== id && !p.off).map(p => [(p.p || [0])[0], (p.p || [0, 0, 0])[2]]), r = M.route([a[0], a[2]], b, { via, pace: o.pace, others }), e = S.toShot([0, 0, 0], [r.pts[r.pts.length - 1][0], 0, r.pts[r.pts.length - 1][1]]); let yaw = r.D > .05 ? (headOf(r, r.D) - S.o.yaw) / RAD : me.yaw || 0; if (typeof face === 'number') yaw = face; else if (face) { const q = st.people.find(p => p.id === face); if (q) yaw = atan2(-(q.p[0] - e[0]), -(q.p[2] - e[2])) / RAD; } yaw = wrap(yaw * RAD) / RAD;
    const w = M.time(r, { pace: o.pace, way: o.way, y0: (me.yaw || 0) * RAD, y1: yaw * RAD }), f = { p: [+e[0].toFixed(3), null, +e[2].toFixed(3)], yaw: +yaw.toFixed(1), pace: o.pace || 'walk', way: o.way && o.way !== 'own' ? o.way : null, back: null, via: via.length ? via : null }; const m = m0 || { set: {} }; m.from = t0; m.t = +(t0 + w.T + .02).toFixed(2); m.set.people = Object.assign(m.set.people || {}, { [id]: Object.assign(was || {}, f) }); if (!m0) L.push(m); L.sort((x, y) => x.t - y.t); SC.edited(); SC.go(L.indexOf(m)); M.last = { id, m, r, T: w.T, ok: r.ok, steps: null }; return m;
  };
  M.level = level; M.nearest = nearest; return M;
})();
/* ===================== [SCENE WALK 16] END ===================== */
