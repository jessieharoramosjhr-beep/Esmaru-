/* ===================== [SHOTS 16] BEGIN =====================
   Lisuna's mission walks filmed in shots, while the player walks (HH.shots16, 24 Dec 2026).
   Jessie: "Can you research how Until Dawn made their gameplay feel so cinematic? Like, the way that the camera moved, I
   want different shots as you walk through the world. Or, obviously the first person." and "for now, only apply it to,
   like, the scenes on the missions".
   Research and design: docs/CINEMATIC-PLAY.md. [S] Until Dawn, Heavy Rain and the PS2 Silent Hills cut between placed
   and travelling cameras while the player keeps walking; the usual complaint is that "up" changes meaning at a cut.
   What it does:
   - PLANS says which walks are filmed and in which order (a whitelist). Everything else keeps her own eyes: the crawl,
     the flight, Two Steps Out, the free stretches, fights, Mateo's game.
   - Moving shots (Behind, Beside, Ahead, Close) travel with her along the walk's own smoothed line. Placed shots (Held,
     Through, Far) stand still and turn with her. The next shot is looked for a little at a time while the current one
     runs, so the frame that cuts searches nothing.
   - In a shot the left stick pushes her the way she should go in the picture. Across a cut the stick keeps its old
     meaning until it is let go or clearly moved.
   - View (or T, or the small button on a touch screen) is one press between the shots and her own eyes, remembered.
   Rules kept [docs/CINEMATIC-PLAY.md section 5]: 5 s or more a shot, no cut in a turn, during a line or in the last metres
   before a meeting, same side of the path unless Behind or Ahead comes between, no bars, no zoom while she walks.
   Runs from two hooks in 055zzzb: steer() in follow(), stage() after her body is placed. Her act never runs tick:filter.
   Cost: typed arrays filled once per walk; nothing is allocated per frame except inside the game's own collision test,
   which is asked about ten times a second. */
HH.shots16 = (() => {
  const TAU = Math.PI * 2, RAD = Math.PI / 180, { abs, sin, cos, atan2, hypot, min, max, floor, exp, tan, PI } = Math;
  const wrap = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; }, clip = (v, a, b) => v < a ? a : v > b ? b : v;
  const dead = v => abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84;
  const M = { err: null, live: false, eyes: 'start', cuts: [], ms: 0, msMax: 0, frames: 0, tests: 0 };
  const EYES = 0, BEHIND = 1, BESIDE = 2, AHEAD = 3, CLOSE = 4, HELD = 5, THROUGH = 6, FAR = 7;
  const NAME = ['Eyes', 'Behind', 'Beside', 'Ahead', 'Close', 'Held', 'Through', 'Far'];
  /* Moving shots. orb: degrees round from straight behind her (0 behind, 90 her side, 180 her face). d, run: metres away at
     a walk and at a run. h: lens above her feet. aim: height it looks at. fov: vertical degrees. pan: where the lens points
     against the walk's line (the picture's "up" for the stick). u: how far off the middle she stands (share of half the
     picture, on the side away from where she is going). Her eyes are 1.27 m up; she is 1.36 m tall. */
  const RIG = [null,
    { orb: 13, d: 2.75, run: 3.2, h: 1.06, aim: .98, fov: 47, pan: 0, u: .27, du: .13 },
    { orb: 97, d: 3.3, run: 3.6, h: .92, aim: .82, fov: 38, pan: 90, u: .2, du: .1 },
    { orb: 165, d: 3.1, run: 3.6, h: 1.12, aim: .92, fov: 36, pan: 180, u: .16, du: .1 },
    { orb: 123, d: 1.5, run: 1.6, h: 1.2, aim: 1.16, fov: 30, pan: 123, u: .14, du: .06 }];
  /* The walks and their order [docs/CINEMATIC-PLAY.md, from the story]. [not before this share of the walk, shot, second choice,
     star, options]. star 1: kept when she runs. */
  const PLANS = {
    woods: { cues: [[0, EYES, 0, 1], [.1, BEHIND, 0, 1], [.4, THROUGH, HELD, 0, { both: 1 }], [.6, BEHIND, 0, 1]] },
    lamp: { cues: [[0, BEHIND, 0, 1], [.35, AHEAD, 0, 0], [.6, FAR, HELD, 0, { back: 1 }], [.8, BEHIND, 0, 1]] },
    home: { cues: [[0, BEHIND, 0, 0], [.35, HELD, THROUGH, 0], [.6, FAR, HELD, 1], [.85, BEHIND, 0, 1]] },
    weaver: { cues: [[0, HELD, THROUGH, 0], [.45, BEHIND, 0, 1]] },
    ridge: { loop: 1, end: 28, close: 1, cues: [[0, BEHIND, 0, 1], [0, BESIDE, 0, 0, { back: 1 }], [0, THROUGH, HELD, 0], [0, FAR, HELD, 1], [0, AHEAD, 0, 0]] },
    search: { cues: [[0, BEHIND, 0, 1, { prints: 1 }], [.3, HELD, 0, 0, { prints: 1 }], [.52, FAR, 0, 1, { up: 1, long: 8 }], [.75, BEHIND, 0, 1]] },
    dara: { cues: [[0, BEHIND, 0, 0], [.35, AHEAD, 0, 1], [.88, BESIDE, 0, 0]] },
    escort: { with: 'Asha Wren', walk: 'asha', cues: [[0, BESIDE, 0, 1], [.2, AHEAD, 0, 1], [.5, BEHIND, 0, 0], [.75, AHEAD, 0, 0]] },
    longway: { with: 'Asha Wren', walk: 'asha', cues: [[0, BESIDE, 0, 1], [.2, AHEAD, 0, 1], [.55, FAR, HELD, 0], [.8, BEHIND, 0, 1]] },
    rescue: { one: 1, cues: [[0, BEHIND, 0, 1]] },
    treeline: { one: 1, cues: [[0, BEHIND, 0, 1]] },
    homeward: { cues: [[0, AHEAD, 0, 1], [.35, FAR, HELD, 0], [.7, BESIDE, 0, 1]] },
    escape: { cues: [[0, EYES, 0, 1]] }
  };
  // On by default. A test that steers by the way she faces keeps her eyes unless it asks for the shots (S.shots16 = 'on').
  const wanted = () => typeof S !== 'undefined' && (S.shots16 ? S.shots16 !== 'off' : !window.__HH_TEST);
  const calm = () => !!S.reduce;

  // ---------- springs: value and speed in one typed array, exact for any frame length ----------
  const Z = new Float64Array(40);
  const FX = 0, FY = 2, FZ = 4, PATH = 6, ORB = 8, DIST = 10, HIGH = 12, FOV = 14, YAW = 16, PIT = 18, BOOM = 20, LX = 22, LY = 24, CX = 26, CY = 28, CZ = 30, AIM = 32, LEAD = 34;
  function spring(i, to, w, dt) { const x = Z[i] - to, e = exp(-w * dt), q = (Z[i + 1] + w * x) * dt; Z[i + 1] = (Z[i + 1] - w * q) * e; Z[i] = to + (x + q) * e; return Z[i]; }
  const turnTo = (i, to, w, dt) => spring(i, Z[i] + wrap(to - Z[i]), w, dt);
  const set = (i, v, dv) => { Z[i] = v; Z[i + 1] = dv || 0; };

  // ---------- the walk, baked once: a smoothed line every half metre ----------
  const N = 1600, RT = { src: null, end: 0, leg: '', n: 0, ds: .5, len: 0, x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), yaw: new Float32Array(N), bend: new Float32Array(N), t: new Float32Array(N) };
  function box(a, n, r) {   // a running mean, in place through RT.t
    for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = max(0, i - r); j <= min(n - 1, i + r); j++) { s += a[j]; c++; } RT.t[i] = s / c; }
    for (let i = 0; i < n; i++) a[i] = RT.t[i];
  }
  function bake(route, end, leg) {
    RT.src = route; RT.end = end; RT.leg = leg;
    let L = 0; for (let i = 1; i <= end; i++) L += hypot(route[i].x - route[i - 1].x, route[i].z - route[i - 1].z);
    const ds = RT.ds = max(.5, L / (N - 2)), n = RT.n = max(2, floor(L / ds) + 1); RT.len = L;
    let i = 0, s0 = 0, sl = 0;
    for (let k = 0; k < n; k++) {
      const s = k * ds; while (i < end - 1) { sl = hypot(route[i + 1].x - route[i].x, route[i + 1].z - route[i].z); if (s0 + sl >= s) break; s0 += sl; i++; }
      sl = hypot(route[i + 1].x - route[i].x, route[i + 1].z - route[i].z); const u = sl ? clip((s - s0) / sl, 0, 1) : 0;
      RT.x[k] = route[i].x + (route[i + 1].x - route[i].x) * u; RT.z[k] = route[i].z + (route[i + 1].z - route[i].z) * u;
    }
    box(RT.x, n, 3); box(RT.z, n, 3); box(RT.x, n, 2); box(RT.z, n, 2);
    for (let k = 0; k < n; k++) RT.y[k] = c117Gy(RT.x[k], RT.z[k]);
    box(RT.y, n, 3);
    let prev = 0;
    for (let k = 0; k < n; k++) { const a = max(0, k - 3), b = min(n - 1, k + 3), y = atan2(-(RT.x[b] - RT.x[a]), -(RT.z[b] - RT.z[a])); prev = k ? prev + wrap(y - prev) : y; RT.yaw[k] = prev; }
    box(RT.yaw, n, 4);
    for (let k = 0; k < n; k++) RT.bend[k] = abs(RT.yaw[min(n - 1, k + 6)] - RT.yaw[k]);
    grow();
  }
  const lerpAt = (a, s) => { const q = clip(s / RT.ds, 0, RT.n - 1.001), i = floor(q); return a[i] + (a[i + 1] - a[i]) * (q - i); };

  // ---------- what stands near the walk: trees, plants and rocks as they are drawn, in 5 m cells ----------
  // lisunaLensRoom asks every tree and plant on the island (0.2 to 0.4 ms a line). This keeps only those near the walk.
  const NC = 1400, BANDS = 8, G = { n: 0, x: new Float32Array(NC), z: new Float32Array(NC), y: new Float32Array(NC), h: new Float32Array(NC), w: new Float32Array(NC), m: new Int16Array(NC), next: new Int16Array(NC), head: new Int16Array(4096), prof: new Float32Array(BANDS * 160), names: new Map() };
  const cell = (x, z) => ((floor(x / 5) & 63) << 6) | (floor(z / 5) & 63);
  // The reach of a drawn mesh at eight heights: how far out 85 of 100 of its corners lie.
  function profile(name) {
    let m = G.names.get(name); if (m !== undefined) return m; m = -1;
    try {
      if (name && IB82.M[name] && G.names.size < 158) {
        const V = ib82Mesh(name).V; let top = 0; for (let i = 1; i < V.length; i += 9) if (V[i] > top) top = V[i];
        if (top > 0) {
          m = G.names.size; const cnt = new Uint32Array(BANDS * 24), all = new Uint32Array(BANDS), R = 6;
          for (let i = 0; i < V.length; i += 9) { const b = clip(floor(V[i + 1] / top * BANDS), 0, BANDS - 1); cnt[b * 24 + min(23, floor(hypot(V[i], V[i + 2]) / R * 24))]++; all[b]++; }
          for (let b = 0; b < BANDS; b++) { let c = 0, k = 0; while (k < 24 && all[b] && c < all[b] * .85) c += cnt[b * 24 + k++]; G.prof[m * BANDS + b] = k / 24 * R; }
          G.prof[159 * BANDS] = 0; PTOP[m] = top;
        }
      }
    } catch (_) { m = -1; }
    G.names.set(name, m); return m;
  }
  const PTOP = new Float32Array(160);
  function put(x, y, z, h, w, m) { if (G.n >= NC || m < 0) return; const i = G.n++, c = cell(x, z); G.x[i] = x; G.y[i] = y; G.z[i] = z; G.h[i] = h; G.w[i] = w; G.m[i] = m; G.next[i] = G.head[c]; G.head[c] = i; }
  function nearWalk(x, z, r) { for (let k = 0; k < RT.n; k += 12) { const a = RT.x[k] - x, b = RT.z[k] - z; if (a * a + b * b < r * r) return true; } return false; }
  function grow() {
    G.n = 0; G.head.fill(-1);
    try { for (const t of treeCanopies) if (!t.felled && t._phase !== 'gone' && nearWalk(t.x, t.z, 34)) { const p = typeof t._lk === 'string' ? t._lk.split(':') : null, m = p ? profile(p[0]) : -1; if (m >= 0) put(t.x, t.y + 1, t.z, PTOP[m] * p[2], max(+p[1], +p[3]), m); else solidTree(t); } } catch (e) { M.err = 'trees ' + e.message; }
    try { for (const f of lisunaPlants()) if (nearWalk(f.x, f.z, 30)) { const D = plFloraDress(f); if (D?.hide) continue; const m = profile(D?.mesh || (typeof plantMesh119 === 'function' ? plantMesh119(f) : '')); if (m >= 0) put(f.x, f.y, f.z, PTOP[m] * (D?.sy || f.s || 1), D ? max(D.sx, D.sz) : f.s || 1, m); } } catch (e) { M.err = 'plants ' + e.message; }
    try { for (const it of SC82.items) if ((it.k === 'rock' || it.k === 'shrub' || it.k === 'broom' || it.k === 'fern') && nearWalk(it.x, it.z, 26)) { const m = profile(it.m); if (m >= 0) put(it.x, it.y, it.z, PTOP[m] * it.sy, it.s, m); } } catch (_) {}
    try { if (typeof bushes16 === 'function') for (const b of bushes16()) if (nearWalk(b.x, b.z, 26)) { const m = profile(b.m); if (m >= 0) put(b.x, b.y, b.z, PTOP[m] * b.s, b.s, m); } } catch (_) {}
  }
  function solidTree(t) { let m = G.names.get('#tree'); if (m === undefined) { m = G.names.size; G.names.set('#tree', m); PTOP[m] = 1; for (let b = 0; b < BANDS; b++) G.prof[m * BANDS + b] = b < 3 ? .5 : 2.6; } put(t.x, t.y + 1, t.z, (t.h || 5) + 1, 1, m); }
  // Metres of clear air round a point (negative: inside a plant), up to 3.
  function room(x, y, z) {
    let r = 3;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let i = G.head[cell(x + a * 5, z + b * 5)]; i >= 0; i = G.next[i]) {
      const v = (y - G.y[i]) / G.h[i]; if (v < -.02 || v > 1.05) continue;
      const d = hypot(G.x[i] - x, G.z[i] - z); if (d > 9) continue;
      const q = d - G.prof[G.m[i] * BANDS + clip(floor(v * BANDS), 0, BANDS - 1)] * G.w[i]; if (q < r) r = q;
    }
    return r;
  }
  // How much leaf and wood lies on a line, in metres, without the last bit round her. Half a metre hides a face.
  function cover(x0, y0, z0, x1, y1, z1) {
    const d = hypot(x1 - x0, y1 - y0, z1 - z0), n = max(1, floor(d / .4)), e = d > 1 ? (d - .45) / d : .6; let c = 0;
    for (let i = 0; i <= n; i++) { const u = i / n * e; if (room(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u) < -.05) c += .4; }
    return c;
  }
  function hill(x0, y0, z0, x1, y1, z1) {   // drawn ground above the line
    const d = hypot(x1 - x0, z1 - z0), n = max(2, floor(d / .9)); for (let i = 1; i < n; i++) { const u = i / n; if (c117Gy(x0 + (x1 - x0) * u, z0 + (z1 - z0) * u) > y0 + (y1 - y0) * u - .04) return true; } return false;
  }
  // Can the lens at (x,y,z) see a point? Ground, houses, trunks and thick leaves are in the way.
  function sees(x, y, z, tx, ty, tz) { M.tests++; return lawLOS(x, y, z, tx, ty, tz) && !hill(x, y, z, tx, ty, tz) && cover(x, y, z, tx, ty, tz) < .5; }
  function standRoom(x, y, z, r, leaf) { return !coll(x, y - r, z, r, r * 2) && y - c117Gy(x, z) > r && room(x, y, z) > leaf; }
  // What is behind her in the picture: 0 dark land close behind, up to 1 for open sea or sky.
  function backdrop(x, y, z, tx, ty, tz) {
    const d = hypot(tx - x, tz - z) || 1, ux = (tx - x) / d, uz = (tz - z) / d, up = (ty - y) / d;
    for (let q = 2.5; q < 90; q *= 1.28) { const X = tx + ux * q, Zz = tz + uz * q, Y = ty + up * q; if (X < 2 || Zz < 2 || X > SX - 2 || Zz > SZ - 2) return 1; const g = c117Gy(X, Zz); if (Y < SEA + .4 && g <= SEA + 1.05) return .85; if (g > Y - .1) return min(.7, q / 60); }
    return 1;
  }

  // ---------- where she is on the walk ----------
  const W = { i: 0, s: 0, off: 0, v: 0, run: false, runT: 0, still: 0, turn: 9, yaw: 0, x: 0, z: 0, fwd: 0 };
  function walker(dt, fresh) {
    let from = fresh ? 0 : max(0, W.i - 10), to = fresh ? RT.n - 1 : min(RT.n - 1, W.i + 16), b = 1e9, k = W.i;
    for (let i = from; i <= to; i++) { const a = RT.x[i] - P.x, c = RT.z[i] - P.z, d = a * a + c * c; if (d < b) { b = d; k = i; } if (fresh && i > 60 && b < 4) break; }
    if (!fresh && b > 49) { for (let i = 0; i < RT.n; i++) { const a = RT.x[i] - P.x, c = RT.z[i] - P.z, d = a * a + c * c; if (d < b - 4) { b = d; k = i; } } }
    W.i = k; const y = RT.yaw[k], fx = -sin(y), fz = -cos(y), ax = P.x - RT.x[k], az = P.z - RT.z[k];
    W.s = clip(k * RT.ds + ax * fx + az * fz, 0, RT.len); W.off = ax * cos(y) - az * sin(y);
    const v = hypot(P.vx, P.vz); W.v = fresh ? v : W.v + (v - W.v) * min(1, dt * 3);
    W.runT = v > 3.7 ? min(1.2, W.runT + dt) : max(0, W.runT - dt); if (W.runT > 1) W.run = true; else if (!W.runT) W.run = false;
    W.still = v < .25 ? W.still + dt : 0;
    if (dt > 0) { const r = abs(wrap(P.yaw - W.yaw)) / dt; W.turn = r > 1.3 ? 0 : W.turn + dt; } W.yaw = P.yaw;
  }
  // The way the walk runs just ahead of her; when she has strayed, the way back to it.
  function pathYaw() {
    const s = W.s + 1.2, y = lerpAt(RT.yaw, s), o = abs(W.off); if (o < 3) return y;
    const a = min(RT.len, W.s + 6), h = atan2(-(lerpAt(RT.x, a) - P.x), -(lerpAt(RT.z, a) - P.z)); return y + wrap(h - y) * clip((o - 3) / 5, 0, .85);
  }

  // ---------- a shot ----------
  const shot = () => ({ kind: 0, side: 1, orb: 0, d: 3, h: 1, fov: 45, x: 0, y: 0, z: 0, score: -1, at: 0, s: 0, cue: 0, ok: false });
  const copy = (a, b) => { a.kind = b.kind; a.side = b.side; a.orb = b.orb; a.d = b.d; a.h = b.h; a.fov = b.fov; a.x = b.x; a.y = b.y; a.z = b.z; a.score = b.score; a.at = b.at; a.s = b.s; a.cue = b.cue; a.ok = b.ok; };
  const CUR = shot(), NXT = shot(), TRY = shot();
  const D = { leg: '', walk: '', t: 0, cue: 0, n: 0, step: 0, good: 0, need: 0, bad: 0, tight: 0, open: 0, asked: -1, last: '', side: 1, lost: 0, seen: true, sweep: 0, k: 1, orb: 0, now: 0, ready: false, alt: 0, held: 0 };
  const rig = k => k >= BEHIND && k <= CLOSE, placed = k => k >= HELD;
  const SHOT = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 45 };

  // Where a moving shot's lens stands for a place on the walk.
  const Q = { x: 0, y: 0, z: 0 };
  function rigAt(s, orb, d, h) { const x = lerpAt(RT.x, s), z = lerpAt(RT.z, s), p = lerpAt(RT.yaw, s + 1.2), a = cos(orb) * d, b = sin(orb) * d; Q.x = x + sin(p) * a + cos(p) * b; Q.z = z + cos(p) * a - sin(p) * b; Q.y = max(lerpAt(RT.y, s) + h, c117Gy(Q.x, Q.z) + .5); }

  // ---------- looking for the next shot, a little every frame ----------
  function offer(kind, n, opt) {   // the n-th idea for this kind of shot; false when it can't be stood there
    const T = TRY; T.kind = kind; T.ok = false; T.cue = D.asked;
    if (rig(kind)) {
      const R = RIG[kind], sd = n & 1 ? -D.side : D.side, wob = ((n >> 1) % 3 - 1) * (kind === BEHIND ? 6 : 9);
      T.side = sd; T.orb = (R.orb + wob) * sd * RAD; T.d = W.run ? R.run : R.d; T.h = R.h; T.fov = R.fov; D.need = 6; return true;
    }
    if (kind === FAR) {
      const a = n * 2.39996, r = 14 + (n * 7 % 13), up = 2.4 + (n * 5 % 4) * 1.7, s = min(RT.len, W.s + 4 + W.v * 1.5), x = lerpAt(RT.x, s) + cos(a) * r, z = lerpAt(RT.z, s) + sin(a) * r;
      if (x < 4 || z < 4 || x > SX - 4 || z > SZ - 4) return false;
      const g = c117Gy(x, z), y = max(g + 1.1, lerpAt(RT.y, s) + up); if (y - lerpAt(RT.y, s) > 9.5) return false;
      T.x = x; T.y = y; T.z = z; T.s = s; T.fov = clip(2 * atan2(1.36 / .125 / 2, r) / RAD, 28, 40); D.need = 7;
    } else {
      const ahead = 5.2 + (n * 3 % 5) * 1.1 + W.v * 1.1, sd = n & 1 ? -D.side : D.side, off = 2.4 + (n * 5 % 6) * .5, hh = opt?.prints ? .62 : [1, .72, 1.35, .5][(n >> 1) % 4], s = W.s + ahead;
      if (s > RT.len - 1) return false; const p = lerpAt(RT.yaw, s), x = lerpAt(RT.x, s) + cos(p) * off * sd, z = lerpAt(RT.z, s) - sin(p) * off * sd;
      T.side = sd; T.x = x; T.z = z; T.y = c117Gy(x, z) + hh; T.s = s; T.fov = kind === THROUGH ? 46 : 44 + n % 3 * 2; D.need = 7;
      if (T.y - lerpAt(RT.y, s) > 2.4 || lerpAt(RT.y, s) - T.y > 1.4) return false;
    }
    if (!standRoom(T.x, T.y, T.z, .3, kind === THROUGH ? .12 : .4)) return false;
    if (kind === THROUGH && room(T.x, T.y, T.z) > .9) return false;
    const p = lerpAt(RT.yaw, T.s); T.side = (T.x - lerpAt(RT.x, T.s)) * cos(p) - (T.z - lerpAt(RT.z, T.s)) * sin(p) >= 0 ? 1 : -1;
    return !cameraBlocked104(T.x, T.y, T.z, .3);
  }
  // One place she will be on, seen from the offered lens.
  function sample(j) {
    const T = TRY;
    if (rig(T.kind)) { const s = min(RT.len, W.s + j * 2); rigAt(s, T.orb, T.d, T.h); const x = lerpAt(RT.x, s), y = lerpAt(RT.y, s), z = lerpAt(RT.z, s); return standRoom(Q.x, Q.y, Q.z, .25, .22) && sees(Q.x, Q.y, Q.z, x, y + 1.15, z) && !cameraBlocked104(Q.x, Q.y, Q.z, .22); }
    const s = min(RT.len, W.s + j * (T.kind === FAR ? 2.4 : 1.6)), x = lerpAt(RT.x, s), y = lerpAt(RT.y, s), z = lerpAt(RT.z, s), d = hypot(x - T.x, z - T.z);
    if (d < 1.5) return false; return sees(T.x, T.y, T.z, x, y + 1.18, z) && (j & 1 || sees(T.x, T.y, T.z, x, y + .6, z));
  }
  function judge(opt) {   // the whole offer: how good is it
    const T = TRY; let q = D.good / D.need * 2; const s = min(RT.len, W.s + 3), x = lerpAt(RT.x, s), y = lerpAt(RT.y, s) + .8, z = lerpAt(RT.z, s);
    if (rig(T.kind)) { rigAt(s, T.orb, T.d, T.h); T.x = Q.x; T.y = Q.y; T.z = Q.z; T.s = W.s; }
    const b = backdrop(T.x, T.y, T.z, x, y, z); q += b * (placed(T.kind) || opt?.back ? 1.1 : .5); if (opt?.back && b < .55) return -1;
    if (opt?.up && T.y < y + 2) return -1;
    if (T.side === D.side) q += .35; else if (placed(CUR.kind) || CUR.kind === BESIDE || CUR.kind === CLOSE) return -1;   // the side of the walk is kept
    if (T.kind === FAR) q -= abs(hypot(T.x - x, T.z - z) - 19) * .03;
    // Thirty degrees away from the picture it follows, or clearly another size.
    const a = abs(wrap(atan2(-(x - T.x), -(z - T.z)) - SHOT.yaw)) / RAD, z0 = CUR.kind ? hypot(P.x - SHOT.x, P.z - SHOT.z) * tan(SHOT.fov * RAD / 2) : 1, z1 = hypot(x - T.x, z - T.z) * tan(T.fov * RAD / 2);
    if (M.live && a < 30 && max(z0, z1) / max(.1, min(z0, z1)) < 1.7) return -1;
    return q;
  }
  function look4(cue) {   // a bounded amount of looking per frame
    const plan = PLANS[RT.leg], c = plan.cues[cue], opt = c[4]; if (D.asked !== cue) { D.asked = cue; D.n = 0; D.step = 0; NXT.ok = false; D.alt = 0; }
    if (NXT.ok && D.now - NXT.at > 2.6) NXT.ok = false;
    for (let left = 5; left > 0; left--) {
      if (!D.step) { const kind = c[2] && (D.n >> 3) % 3 === 2 ? c[2] : c[1]; D.n++; D.good = 0; if (!offer(kind, D.n, opt)) continue; D.step = 1; }
      const ok = sample(D.step - 1); if (ok) D.good++;
      if (!ok && (D.step < 3 || D.step - D.good > (rig(TRY.kind) ? 1 : 2))) { D.step = 0; continue; }
      if (D.step++ >= D.need) { D.step = 0; const q = judge(opt); if (q > 0 && (!NXT.ok || q > NXT.score)) { TRY.score = q; TRY.at = D.now; TRY.ok = true; TRY.cue = cue; copy(NXT, TRY); } }
    }
  }

  // ---------- cutting ----------
  let talkEl = null;
  function speaking() { try { if (!talkEl?.isConnected) talkEl = document.getElementById('lisunaTalk'); return !!talkEl && talkEl.classList.contains('on'); } catch (_) { return false; } }
  const left = () => RT.len - W.s;
  function quiet() { return W.turn > 1 && RT.bend[W.i] < .7 && !speaking(); }
  function cutTo(N, why) {
    const was = CUR.kind; copy(CUR, N); CUR.at = D.now; D.t = 0; D.lost = 0; D.seen = true; D.sweep = 0; D.k = 1; NXT.ok = false; D.step = 0; D.asked = -1;
    if (CUR.kind && CUR.side) D.side = CUR.side;
    if (rig(CUR.kind)) { const R = RIG[CUR.kind]; set(PATH, pathYaw()); set(ORB, CUR.orb); set(DIST, W.run ? R.run : R.d); set(HIGH, R.h); set(FOV, R.fov); set(BOOM, 1); set(AIM, R.aim); D.orb = CUR.orb; feet(0, true); }
    else if (CUR.kind) { set(FOV, CUR.fov); feet(0, true); }
    aim(0, true); stick.cut();
    if (M.cuts.length > 60) M.cuts.shift();
    M.cuts.push({ t: +D.now.toFixed(2), leg: RT.leg, from: NAME[was], to: NAME[CUR.kind], why, s: +W.s.toFixed(1), of: +RT.len.toFixed(1), side: CUR.side, score: +CUR.score.toFixed(2), turn: +W.turn.toFixed(2), speaking: speaking(), lasted: +D.held.toFixed(2) }); D.held = 0;
  }
  const FALL = shot();
  function behind() { FALL.kind = BEHIND; FALL.side = D.side; FALL.orb = RIG[BEHIND].orb * D.side * RAD; FALL.d = RIG[BEHIND].d; FALL.h = RIG[BEHIND].h; FALL.fov = RIG[BEHIND].fov; FALL.score = 0; FALL.ok = true; return FALL; }
  function eyes() { FALL.kind = EYES; FALL.side = D.side; FALL.score = 0; return FALL; }
  function direct(dt) {
    const plan = PLANS[RT.leg], cues = plan.cues, u = RT.len ? W.s / RT.len : 1; D.t += dt; D.held += dt;
    // The next cue: the first one after this that has come due (when she runs, only the starred ones).
    let next = -1;
    if (plan.loop) { if (left() > (plan.end || 0)) { for (let k = 1; k <= cues.length; k++) { const j = (D.cue + k) % cues.length; if (!W.run || cues[j][3]) { next = j; break; } } if (next === D.cue) next = -1; } else if (CUR.kind !== BEHIND) next = 0; }
    else for (let j = D.cue + 1; j < cues.length; j++) if (cues[j][0] <= u + .06 && (!W.run || cues[j][3])) next = j;
    const due = next >= 0 && (plan.loop ? D.t > (W.run ? 6 : 9) || left() <= (plan.end || 0) : cues[next][0] <= u);
    if (next >= 0 && cues[next][1] && D.t > 2) look4(next);
    // A placed shot she has walked out of, or one that lost her: the next shot if it is ready, or over her shoulder.
    const gone = placed(CUR.kind) && (D.lost > .8 || out());
    if (gone && D.t > 1.2) { if (NXT.ok && NXT.cue === next && check(NXT)) { D.cue = next; cutTo(NXT, 'left'); } else { D.cue = nextBehind(D.cue, u); cutTo(behind(), 'back'); } return; }
    if (!due || D.t < 5 || !quiet() || left() < 10 && !(plan.loop && CUR.kind !== BEHIND)) return;
    if (cues[next][1] === EYES) { D.cue = next; cutTo(eyes(), 'cue'); return; }
    if (cues[next][1] === CUR.kind && rig(CUR.kind) && !plan.loop) { D.cue = next; return; }
    if (NXT.ok && NXT.cue === next && check(NXT)) { D.cue = next; cutTo(NXT, 'cue'); }
    else if (cues[next][1] === BEHIND && D.n > 24) { D.cue = next; cutTo(behind(), 'cue'); }
  }
  const nextBehind = (c, u) => { const q = PLANS[RT.leg].cues; let r = c; for (let j = c + 1; j < q.length; j++) if (q[j][0] <= u && q[j][1] === BEHIND) r = j; return r; };
  // Out of a placed shot: well past it and small, or too close to it.
  function out() { const d = hypot(P.x - CUR.x, P.z - CUR.z); if (CUR.kind === FAR) return d > 34; return d < 1.15 || W.s > CUR.s + 2 && d > 8.5; }
  function check(N) { if (rig(N.kind)) { rigAt(W.s, N.orb, N.d, N.h); return standRoom(Q.x, Q.y, Q.z, .25, .15) && sees(Q.x, Q.y, Q.z, P.x, P.y + 1.15, P.z); } return hypot(P.x - N.x, P.z - N.z) > 2.6 && sees(N.x, N.y, N.z, P.x, P.y + 1.15, P.z) && sees(N.x, N.y, N.z, P.x, P.y + .6, P.z); }

  // ---------- the operator ----------
  // Her feet, followed a little late, the ground's bumps taken out of the height.
  function feet(dt, snap) {
    if (snap) { set(FX, P.x - P.vx * .2, P.vx); set(FZ, P.z - P.vz * .2, P.vz); set(FY, P.y, 0); return; }
    spring(FX, P.x, 10, dt); spring(FZ, P.z, 10, dt); spring(FY, P.y, 3.6, dt);
  }
  const O = { x: 0, y: 0, z: 0 };
  function lensAt() {   // the unshaken place of the lens
    if (!rig(CUR.kind)) { O.x = CUR.x; O.y = CUR.y; O.z = CUR.z; return; }
    const p = Z[PATH], d = Z[DIST] * Z[BOOM], a = cos(Z[ORB]) * d, b = sin(Z[ORB]) * d; O.x = Z[FX] + sin(p) * a + cos(p) * b; O.z = Z[FZ] + cos(p) * a - sin(p) * b;
    const g = c117Gy(O.x, O.z); O.y = max(Z[FY] + Z[HIGH], g + .42);
  }
  const PIC = { tv: 0, th: 0 };
  function aim(dt, snap) {   // turn the lens: hold her where she belongs in the picture, with slack before it follows
    lensAt(); const asp = cv.width / max(1, cv.height), f = lensFov(asp), tv = PIC.tv = tan(f / 2), th = PIC.th = tv * asp;
    const x = Z[FX], z = Z[FZ], d = max(.3, hypot(x - O.x, z - O.z)), b = atan2(-(x - O.x), -(z - O.z)); let u, du, base, h;
    if (rig(CUR.kind)) { const R = RIG[CUR.kind], sd = Z[ORB] >= 0 ? 1 : -1; base = Z[PATH] + (CUR.kind === CLOSE ? Z[ORB] : R.pan * RAD * sd); u = -R.u * sd; du = R.du; h = Z[AIM]; }
    else { // she keeps room in front of her
      const v = -(P.vx * cos(b) - P.vz * sin(b)); spring(LEAD, clip(v / 1.4, -1, 1), 1.6, dt); if (snap) set(LEAD, clip(v / 1.4, -1, 1)); u = Z[LEAD] * .2; du = CUR.kind === FAR ? .2 : .13; base = Z[YAW]; h = CUR.kind === FAR ? 1 : .86; }
    const lo = b + Math.atan((u - du) * th), hi = b + Math.atan((u + du) * th); let want = snap && !rig(CUR.kind) ? b + Math.atan(u * th) : b + clip(wrap(base - b), lo - b, hi - b);
    // Height: look at her middle; the ground rising or falling ahead tips it a little.
    let e = atan2(Z[FY] + h - O.y, d); if (CUR.kind === BEHIND) { const s = min(RT.len, W.s + 5); e = e * .55 + .45 * atan2(lerpAt(RT.y, s) + .95 - O.y, d + 5); }
    const top = atan2(Z[FY] + 1.42 - O.y, d), foot = atan2(Z[FY] - O.y, d); e = max(e, top - Math.atan(.86 * tv)); if (d > 2) e = min(max(e, top - Math.atan(.86 * tv)), foot + Math.atan(.97 * tv) > top - Math.atan(.86 * tv) ? foot + Math.atan(.97 * tv) : 9);
    if (snap) { set(YAW, want); set(PIT, e); } else { turnTo(YAW, want, placed(CUR.kind) ? 4.2 : 6.5, dt); spring(PIT, e, 4, dt); }
  }
  function lensFov(asp) { return (Z[FOV] + (asp < 1 ? 13 : 0)) * RAD; }
  function sweep() {   // ten times a second: how far out can the lens stand, and is she still in sight
    const R = RIG[CUR.kind];
    if (R) {
      const d = W.run ? R.run : R.d; let best = -1, bo = D.orb, bk = 0;
      for (let j = 0; j < 5; j++) { const o = CUR.orb + [0, -10, 10, -20, 20][j] * RAD * (CUR.side || 1), k = reach(o, d, R.h) / d, q = k - abs(wrap(o - D.orb)) * .22 - j * .012; if (q > best) { best = q; bo = o; bk = k; } if (!j && k > .97) break; }
      D.orb = bo; D.k = bk;
      D.tight = bk * d < 1 ? D.tight + .1 : 0;
    }
    lensAt(); const ok = sees(O.x, O.y, O.z, P.x, P.y + 1.15, P.z) || sees(O.x, O.y, O.z, P.x, P.y + .6, P.z); D.seen = ok; D.lost = ok ? 0 : D.lost + .1;
  }
  function reach(o, d, h) {   // clear metres along the boom from her chest to the lens
    const p = Z[PATH], a = cos(o), b = sin(o), ux = sin(p) * a + cos(p) * b, uz = cos(p) * a - sin(p) * b; let r = .5;
    for (let q = .7; q <= d + .01; q = q + .35 > d && q < d ? d : q + .35) { const x = P.x + ux * q, z = P.z + uz * q, y = max(P.y + .95 + (h - .95) * q / d, c117Gy(x, z) + .4); if (coll(x, y - .22, z, .22, .44) || room(x, y, z) < .2 || y > P.y + 2.2) break; if (q > d - .4 && cameraBlocked104(x, y, z, .22)) break; r = q; }
    return r;
  }
  function operate(dt) {
    feet(dt); const R = RIG[CUR.kind];
    if (R) {
      turnTo(PATH, pathYaw(), W.run ? 2.9 : 2.2, dt); spring(ORB, D.orb, 2.4, dt); spring(DIST, W.run ? R.run : R.d, 1.6, dt); spring(BOOM, D.k, D.k < Z[BOOM] ? 9 : 1.8, dt);
      spring(HIGH, CUR.kind === BEHIND && CB.crouch ? .66 : R.h, 2.4, dt); spring(AIM, CB.crouch ? R.aim - .34 : R.aim, 2.4, dt);
    }
    aim(dt); const t = D.now, k = calm() ? 0 : (placed(CUR.kind) ? .35 : .55) + min(1, W.v / 4) * .6;
    // Two slow, unequal waves for each axis: a person holding a heavy camera, never a shake.
    const sx = k * (.0042 * sin(t * 2.1) + .0026 * sin(t * 3.7 + 1.3)), sy = k * (.0034 * sin(t * 1.7 + .6) + .0024 * sin(t * 4.3 + 2.1));
    SHOT.x = O.x; SHOT.y = O.y + k * .006 * sin(t * 2.9); SHOT.z = O.z; SHOT.yaw = Z[YAW] + sx + Z[LX]; SHOT.pitch = clip(Z[PIT] + sy + Z[LY], -1.3, 1.2); SHOT.fov = lensFov(cv.width / max(1, cv.height));
  }

  // ---------- the stick in the picture ----------
  const HAND = { yaw: 0, pitch: 0, k: 0 };
  const stick = {
    on: false, live: true, ref: 0, off: 0, kept: false, a0: 0, view: true, last: 0, mx: 0, mz: 0,
    take() { this.kept = false; this.live = rig(CUR.kind); if (this.live) { const R = RIG[CUR.kind], sd = Z[ORB] >= 0 ? 1 : -1; this.off = CUR.kind === CLOSE ? Z[ORB] : R.pan * RAD * sd; } else this.ref = Z[YAW]; },
    now() { return this.live ? Z[PATH] + this.off : this.ref; },
    cut() { if (this.on) { if (!this.kept) this.a0 = atan2(this.mx, this.mz); this.kept = true; } else this.take(); }
  };
  function other() { return rig(CUR.kind) ? Z[PATH] + (CUR.kind === CLOSE ? Z[ORB] : RIG[CUR.kind].pan * RAD * (Z[ORB] >= 0 ? 1 : -1)) : Z[YAW]; }
  function flip() { S.shots16 = wanted() ? 'off' : 'on'; try { saveSettings(); } catch (_) {} D.leg = ''; }
  function steer(ax, held, b, drag, dt, trail, leg) {
    try {
      const now = performance.now(), press = !!(b[8] && !b[10]) || held.has('KeyT'); if (now - stick.last > 400) { stick.view = true; stick.on = false; }
      stick.last = now; if (press && !stick.view && PLANS[trail ? leg : 'woods']) flip(); stick.view = press;
      if (!M.live || !wanted()) { stick.on = false; return null; }
      const mx = dead(ax[0] || 0) + (held.has('KeyD') ? 1 : 0) - (held.has('KeyA') ? 1 : 0), mz = (held.has('KeyW') || held.has('ArrowUp') || b[12] || drag ? 1 : -dead(ax[1] || 0)) - (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0);
      const lx = dead(ax[2] || 0) + (drag ? clip(drag.dx / 100, -1, 1) : 0) + (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0), ly = dead(ax[3] || 0) + (drag ? clip(drag.dy / 120, -1, 1) : 0);
      spring(LX, -clip(lx, -1, 1) * 25 * RAD, lx ? 5 : 2.6, dt); spring(LY, -clip(ly, -1, 1) * 12 * RAD, ly ? 5 : 2.6, dt);
      const k = trail?.freeze || trail?.busy ? 0 : min(1, hypot(mx, mz)); HAND.pitch = P.pitch + (-.19 - P.pitch) * min(1, dt * 3); HAND.yaw = P.yaw; HAND.k = 0;
      if (k < .02) { stick.on = false; return HAND; }
      const a = atan2(mx, mz); if (!stick.on) { stick.on = true; stick.take(); }
      else if (stick.kept) { const m = abs(wrap(a - stick.a0)); if (m > 50 * RAD || m > 12 * RAD && abs(wrap(other() - a - P.yaw)) < abs(wrap(stick.now() - a - P.yaw))) stick.take(); }
      stick.mx = mx; stick.mz = mz; const go = stick.now() - a, diff = wrap(go - P.yaw); HAND.yaw = P.yaw + clip(diff * (1 - exp(-dt * 11)), -7.2 * dt, 7.2 * dt); HAND.k = k * (abs(diff) > 1.9 ? .35 : abs(diff) > 1 ? .7 : 1);
      return HAND;
    } catch (e) { M.err = 'steer ' + (e.stack || e); return null; }
  }

  // ---------- every frame, after her body is placed ----------
  let last = 0;
  function mine() { const c = C117.cast; for (let i = 0; i < c.length; i++) if (c[i].who === 'Lisuna') return c[i]; return null; }
  function busy(a, trail) { return PK119.a || P.inWater || a && a.pinEye16 > .05 || trail?.wood || typeof CLIFF16 !== 'undefined' && CLIFF16.a?.on; }
  function stage(act, trail, leg, route, end, progress, runner) {
    const t0 = performance.now();
    try {
      const plan = wanted() && PLANS[leg]; if (!plan || end < 2) { M.live = false; M.eyes = plan ? 'short' : 'off'; return; }
      const now = t0 / 1000, dt = last ? clip(now - last, 0, .1) : 0; last = now; D.now = now;
      const fresh = RT.src !== route || RT.end !== end || RT.leg !== leg || D.leg !== leg;
      if (RT.src !== route || RT.end !== end || RT.leg !== leg) bake(route, end, leg);
      walker(dt, fresh); const a = mine();
      if (fresh) { D.leg = leg; D.cue = 0; D.t = 0; D.asked = -1; NXT.ok = false; D.side = D.side || 1; set(PATH, pathYaw()); set(LX, 0); set(LY, 0); const k = plan.cues[0][1]; if (k === EYES) cutTo(eyes(), 'start'); else cutTo(rigged(k), 'start'); }
      if (busy(a, trail)) { if (CUR.kind) cutTo(eyes(), 'busy'); D.tight = 0; D.open = 0; M.live = false; M.eyes = 'busy'; return; }
      turnPath(dt); direct(dt); D.sweep += dt; const swept = D.sweep >= .1; if (swept) { D.sweep = 0; if (CUR.kind) sweep(); else openAir(); }
      if (CUR.kind && D.tight > .15) { cutTo(eyes(), 'tight'); D.open = 0; }
      if (!CUR.kind) { M.live = false; M.eyes = 'shot'; return; }
      operate(dt); act.camera = SHOT; if (a) a.eyes16 = false; M.live = true; M.eyes = '';
    } catch (e) { M.err = 'stage ' + (e.stack || e); M.live = false; }
    finally { const ms = performance.now() - t0; M.ms += ms; M.frames++; if (ms > M.msMax) M.msMax = ms; }
  }
  function rigged(k) { if (!rig(k)) return behind(); const R = RIG[k]; FALL.kind = k; FALL.side = D.side; FALL.orb = R.orb * D.side * RAD; FALL.d = R.d; FALL.h = R.h; FALL.fov = R.fov; FALL.score = 0; return FALL; }
  function turnPath(dt) { if (!rig(CUR.kind)) turnTo(PATH, pathYaw(), 2.2, dt); }
  // In her eyes because the woods were too tight: back over her shoulder once there has been room for .6 s.
  function openAir() { if (PLANS[RT.leg].cues[D.cue][1] === EYES) return; const R = RIG[BEHIND]; D.open = reach(R.orb * D.side * RAD, R.d, R.h) > 1.6 ? D.open + .1 : 0; if (D.open > .6 && !speaking()) cutTo(behind(), 'open'); }
  function shows(q) { return !!(q && M.live && SHOT && inPicture(q.x, q.y + .8, q.z) && sees(SHOT.x, SHOT.y, SHOT.z, q.x, q.y + 1, q.z)); }
  function inPicture(x, y, z) { const dx = x - SHOT.x, dz = z - SHOT.z, f = -(dx * sin(SHOT.yaw) + dz * cos(SHOT.yaw)), r = dx * cos(SHOT.yaw) - dz * sin(SHOT.yaw); return f > .5 && abs(r / f) < PIC.th; }

  // ---------- the lens and everything that follows the view ----------
  { const old = camFovY; camFovY = function (asp) { const f = old.apply(this, arguments); return M.live && HH.islandNight?.active ? lensFov(asp) / (C117.stage?.lens16 || 1) : f; }; }
  function trace() { return { on: wanted(), live: M.live, eyes: M.eyes, err: M.err, leg: RT.leg, len: +RT.len.toFixed(1), s: +W.s.toFixed(1), off: +W.off.toFixed(2), kind: NAME[CUR.kind], side: CUR.side, cue: D.cue, t: +D.t.toFixed(2), next: NXT.ok ? NAME[NXT.kind] : '', tried: D.n, seen: D.seen, k: +Z[BOOM].toFixed(2), clutter: G.n, x: SHOT.x, y: SHOT.y, z: SHOT.z, yaw: SHOT.yaw, pitch: SHOT.pitch, ms: M.frames ? +(M.ms / M.frames).toFixed(3) : 0, msMax: +M.msMax.toFixed(2), tests: M.tests, frames: M.frames, cuts: M.cuts }; }
  return { M, steer, stage, shows, trace, PLANS, RIG, get live() { return M.live; }, wanted, flip };
})();
/* ===================== [SHOTS 16] END ===================== */
