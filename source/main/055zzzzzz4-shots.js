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
   - View (or T, or the small button on a touch screen) tapped is one press between the shots and her own eyes, remembered.
   Rules kept [docs/CINEMATIC-PLAY.md section 5]: 5 s or more a shot, no cut in a turn, during a line or in the last metres
   before a meeting, same side of the path unless Behind or Ahead comes between, no bars, no zoom while she walks.
   Runs from two hooks in 055zzzb: steer() in follow(), stage() after her body is placed. Her act never runs tick:filter.
   Cost: typed arrays filled once per walk; nothing is allocated per frame except inside the game's own collision test,
   which is asked about ten times a second. */
HH.shots16 = (() => {
  const TAU = Math.PI * 2, RAD = Math.PI / 180, { abs, sin, cos, atan2, hypot, min, max, floor, exp, tan, sqrt, PI } = Math;
  const wrap = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; }, clip = (v, a, b) => v < a ? a : v > b ? b : v;
  const dead = v => abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84;
  const M = { err: null, live: false, eyes: 'start', cuts: [], nCuts: 0, nMoves: 0, ms: 0, msMax: 0, frames: 0, tests: 0 };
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
    woods: { chase: 1, cues: [[0, EYES, 0, 1], [.1, BEHIND, 0, 1], [.4, THROUGH, HELD, 0, { both: 1 }], [.6, BEHIND, 0, 1]] },
    lamp: { cues: [[0, BEHIND, 0, 1], [.35, AHEAD, HELD, 0, { back: 1 }], [.6, FAR, HELD, 0, { back: 1 }], [.8, BEHIND, 0, 1]] },
    home: { cues: [[0, BEHIND, 0, 0], [.35, HELD, THROUGH, 0], [.6, FAR, HELD, 1], [.85, BEHIND, 0, 1]] },
    weaver: { cues: [[0, HELD, THROUGH, 0], [.45, BEHIND, 0, 1]] },
    ridge: { loop: 1, end: 28, close: 1, cues: [[0, BEHIND, 0, 1], [0, BESIDE, 0, 0, { back: 1 }], [0, THROUGH, HELD, 0], [0, FAR, HELD, 1], [0, AHEAD, 0, 0]] },
    search: { cues: [[0, BEHIND, 0, 1, { prints: 1 }], [.3, HELD, 0, 0, { prints: 1 }], [.52, FAR, 0, 1, { up: 1, long: 8 }], [.75, BEHIND, 0, 1]] },
    dara: { cues: [[0, BEHIND, 0, 0], [.35, AHEAD, 0, 1], [.88, BESIDE, 0, 0]] },
    escort: { with: 'Asha Wren', walk: 'asha', cues: [[0, BESIDE, 0, 1], [.2, AHEAD, 0, 1], [.5, BEHIND, 0, 0], [.75, AHEAD, 0, 0]] },
    longway: { with: 'Asha Wren', walk: 'asha', cues: [[0, BESIDE, 0, 1], [.2, AHEAD, 0, 1], [.55, FAR, HELD, 0], [.8, BEHIND, 0, 1]] },
    rockhome: { one: 1, stay: 1, cues: [[0, BEHIND, 0, 1]] },   /* the last of the walk home from her rock (HH.walkHome16): the film goes on, so past a tree the lens comes in close and out again instead of going into her eyes */
    doors16: { one: 1, stay: 1, cues: [[0, BEHIND, 0, 1]] },   /* past the four doors (055zzzzzzzq): behind her like the end of the film; the pictures at the doors are that scene's own */
    rescue: { one: 1, cues: [[0, BEHIND, 0, 1]] },
    treeline: { one: 1, cues: [[0, BEHIND, 0, 1]] },
    homeward: { cues: [[0, AHEAD, 0, 1], [.35, FAR, HELD, 0], [.7, BESIDE, 0, 1]] },
    escape: { cues: [[0, EYES, 0, 1]] }
  };
  for (const k in PLANS) { const p = PLANS[k]; p.rigs = p.cues.some(c => c[1] === BESIDE || c[1] === AHEAD || c[2] === BESIDE || c[2] === AHEAD); }
  // On by default. A test that steers by the way she faces keeps her eyes unless it asks for the shots (S.shots16 = 'on').
  const wanted = () => typeof S !== 'undefined' && (S.shots16 ? S.shots16 !== 'off' : !window.__HH_TEST);
  const calm = () => !!S.reduce;

  // ---------- springs: value and speed in one typed array, exact for any frame length ----------
  const Z = new Float64Array(40);
  const FX = 0, FY = 2, FZ = 4, PATH = 6, ORB = 8, DIST = 10, HIGH = 12, FOV = 14, YAW = 16, PIT = 18, BOOM = 20, LX = 22, LY = 24, VX = 26, VZ = 28, AIM = 30, LEAD = 32, TURN = 34;
  function spring(i, to, w, dt) { const x = Z[i] - to, e = exp(-w * dt), q = (Z[i + 1] + w * x) * dt; Z[i + 1] = (Z[i + 1] - w * q) * e; Z[i] = to + (x + q) * e; return Z[i]; }
  const turnTo = (i, to, w, dt) => spring(i, Z[i] + wrap(to - Z[i]), w, dt);
  // The same, but never faster than `rate` radians a second: a lens swung round a bend, not thrown.
  const swing = (i, to, w, rate, dt) => { const e = 2 * rate / w; return spring(i, Z[i] + clip(wrap(to - Z[i]), -e, e), w, dt); };
  const set = (i, v, dv) => { Z[i] = v; Z[i + 1] = dv || 0; };

  // ---------- the walk, baked once: a smoothed line every half metre ----------
  const N = 1600, RT = { src: null, end: 0, leg: '', n: 0, ds: .5, len: 0, x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), yaw: new Float32Array(N), cam: new Float32Array(N), bend: new Float32Array(N), t: new Float32Array(N) };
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
    // The way the lens looks at the walk: bends taken in one slow swing, not turn by turn.
    for (let k = 0; k < n; k++) RT.cam[k] = RT.yaw[k]; box(RT.cam, n, 7); box(RT.cam, n, 5);
    for (let k = 0; k < n; k++) RT.bend[k] = abs(RT.yaw[min(n - 1, k + 6)] - RT.yaw[k]);
    grow(); RAY.fill(0); RS.m = RS.f = RS.m2 = 0; RS.f2 = 9; for (const T of TRK) { T.n = 0; T.t = -9; }
  }
  const lerpAt = (a, s) => { const q = clip(s / RT.ds, 0, RT.n - 1.001), i = floor(q); return a[i] + (a[i + 1] - a[i]) * (q - i); };

  // ---------- what stands near the walk: trees, plants, rocks and fallen trunks as they are drawn, in 5 m cells ----------
  // lisunaLensRoom asks every tree and plant on the island, and takes each for a round pillar. This keeps only those near the
  // walk, in the shape of the drawn mesh: how far it reaches at twelve heights (finer near the ground, where the lens is)
  // in twelve directions, turned the way it is turned on the island. A juniper bent by the wind is open on one side.
  const NC = 1400, BANDS = 12, SECT = 12, MESHES = 170, PCELL = BANDS * SECT;
  const G = { n: 0, x: new Float32Array(NC), z: new Float32Array(NC), y: new Float32Array(NC), h: new Float32Array(NC), w: new Float32Array(NC), c: new Float32Array(NC), s: new Float32Array(NC), m: new Int16Array(NC), next: new Int16Array(NC), head: new Int16Array(4096), prof: new Float32Array(PCELL * MESHES), names: new Map() };
  G.head.fill(-1);   // empty until a walk is laid: a list of zeros points at itself, and asking for room then never ended
  const PTOP = new Float32Array(MESHES), PMAX = new Float32Array(MESHES);
  const cell = (x, z) => ((floor(x / 5) & 63) << 6) | (floor(z / 5) & 63), bandOf = v => { const b = floor(sqrt(max(0, v)) * BANDS); return b >= BANDS ? BANDS - 1 : b; };
  const sector = (x, z) => { const a = floor((atan2(z, x) + PI) / TAU * SECT); return a >= SECT ? SECT - 1 : a; };
  function profile(name) {
    let m = G.names.get(name); if (m !== undefined) return m; m = -1;
    try {
      if (name && IB82.M[name] && G.names.size < MESHES - 4) {
        const { P: V, k: unit } = ib82Mesh(name); let top = 0; for (let i = 1; i < V.length; i += 3) if (V[i] > top) top = V[i];
        if (top > 0) {
          m = G.names.size; const BINS = 32, R = 8, cnt = new Uint32Array(PCELL * BINS), all = new Uint32Array(PCELL);
          for (let i = 0; i < V.length; i += 3) { const q = bandOf(V[i + 1] / top) * SECT + sector(V[i], V[i + 2]); cnt[q * BINS + min(BINS - 1, floor(hypot(V[i], V[i + 2]) * unit / R * BINS))]++; all[q]++; }
          // A few stray leaves are not a wall: 15 of 100 corners, or six, may stand outside.
          for (let q = 0; q < PCELL; q++) { let out = 0, k = BINS; const may = max(6, all[q] * .15); while (k > 0 && out + cnt[q * BINS + k - 1] <= may) out += cnt[q * BINS + --k]; const r = k / BINS * R; G.prof[m * PCELL + q] = r; if (r > PMAX[m]) PMAX[m] = r; }
          PTOP[m] = top * unit;
        }
      }
    } catch (_) { m = -1; }
    G.names.set(name, m); return m;
  }
  function round(name, f) { let m = G.names.get(name); if (m !== undefined) return m; m = G.names.size; G.names.set(name, m); PTOP[m] = 1; for (let b = 0; b < BANDS; b++) for (let a = 0; a < SECT; a++) { const r = G.prof[m * PCELL + b * SECT + a] = f(((b + .5) / BANDS) ** 2); if (r > PMAX[m]) PMAX[m] = r; } return m; }
  function put(x, y, z, h, w, m, yaw) { if (G.n >= NC || m < 0) return; const i = G.n++, c = cell(x, z); G.x[i] = x; G.y[i] = y; G.z[i] = z; G.h[i] = h; G.w[i] = w; G.c[i] = cos(yaw); G.s[i] = sin(yaw); G.m[i] = m; G.next[i] = G.head[c]; G.head[c] = i; }
  // The way 012 turns a drawn plant: by where it stands, unless its mesh keeps its own direction.
  const drawnYaw = (mesh, x, z, own) => IB82.M[mesh]?.yaw ? hash81(floor(x * 4), floor(z * 4), 77) * 6.2832 : own || 0;
  function nearWalk(x, z, r) { for (let k = 0; k < RT.n; k += 12) { const a = RT.x[k] - x, b = RT.z[k] - z; if (a * a + b * b < r * r) return true; } return false; }
  function grow() {
    G.n = 0; G.head.fill(-1); LOGS.length = 0;
    try {
      for (const t of treeCanopies) {
        if (t.felled || t._phase === 'gone' || !nearWalk(t.x, t.z, 34)) continue; const p = typeof t._lk === 'string' ? t._lk.split(':') : null;
        if (p && p[0].startsWith('fall11')) { trunk(t, +p[1], +p[2]); continue; }
        const m = p ? profile(p[0]) : -1; if (m >= 0) put(t.x, t.y + 1, t.z, PTOP[m] * p[2], max(+p[1], +p[3]), m, drawnYaw(p[0], t.x, t.z)); else put(t.x, t.y + 1, t.z, (t.h || 5) + 1, 1, round('#tree', v => v < .3 ? .5 : 2.6), 0);
      }
    } catch (e) { M.err = 'trees ' + e.message; }
    try { for (const f of lisunaPlants()) if (nearWalk(f.x, f.z, 30)) { const D = plFloraDress(f); if (D?.hide) continue; const n = D?.mesh || (typeof plantMesh119 === 'function' ? plantMesh119(f) : ''), m = profile(n); if (m >= 0) put(f.x, f.y, f.z, PTOP[m] * (D?.sy || f.s || 1), D ? max(D.sx, D.sz) : f.s || 1, m, drawnYaw(n, f.x, f.z, f.rot)); } } catch (e) { M.err = 'plants ' + e.message; }
    try { for (const it of SC82.items) if ((it.k === 'rock' || it.k === 'shrub' || it.k === 'broom' || it.k === 'fern') && nearWalk(it.x, it.z, 26)) { const m = profile(it.m); if (m >= 0) put(it.x, it.y, it.z, PTOP[m] * it.sy, it.s, m, it.yaw || 0); } } catch (_) {}
    try { if (typeof bushes16 === 'function') for (const b of bushes16()) if (nearWalk(b.x, b.z, 26)) { const m = profile(b.m); if (m >= 0) put(b.x, b.y, b.z, PTOP[m] * b.s, b.s, m, b.a || 0); } } catch (_) {}
  }
  // Fallen trunks (mesh fall11, laid to rest by 055zzzzf when first drawn): posts along the length, as thick as it is there.
  // The walk was laid between living trees; a tree that fell since can lie right across it, and she would walk through the
  // wood. Such a trunk is turned to the nearest direction where it lies clear of the walk, or shortened until it does.
  const LOGS = []; let logAt = 0;
  function trunk(t, sx, sy) { if (LOGS.length < 60) LOGS.push({ t, sy, yaw: 9e9, sx: 0, was: 0, at: -1, key: Math.round(t.x * 4) * 16384 + Math.round(t.z * 4) }); }
  function tend(all) {   // one trunk a frame; all of them when a walk begins
    for (let n = all ? LOGS.length : min(1, LOGS.length); n > 0; n--) {
      const L = LOGS[logAt = (logAt + 1) % LOGS.length], E = typeof FALLEN16 !== 'undefined' && FALLEN16.M.get(L.key); if (!E || E.yaw === L.yaw && E.sx === L.sx) continue;
      if (E.yaw === L.was && L.at >= 0) { E.yaw = L.yaw; E.sx = L.sx; continue; }   // the ground changed and it was laid again
      L.was = E.yaw; aside(L.t, E); L.yaw = E.yaw; L.sx = E.sx; if (L.at < 0) { L.at = G.n; const m = round('#post', () => 1), c = cos(E.yaw), z = sin(E.yaw), e = 5.5 * E.sx;
        for (let d = 0; d <= e + .01; d += .8) { const u = d / E.sx, r = (u < 3.2 ? .34 - .14 * u / 3.2 : .2 - .12 * min(1, (u - 3.2) / 2.3)) * E.sy0, y = (u < 3.2 ? .28 - .04 * u / 3.2 : .24 - .06 * min(1, (u - 3.2) / 2.3)) * E.sy0; put(L.t.x + c * d, E.y0, L.t.z - z * d, y + r, r, m, 0); } }
    }
  }
  function clearOf(t, E, yaw) {   // metres of it that stay off the walk and near the ground
    const c = cos(yaw), z = sin(yaw), L = 5.5 * E.sx; let d = 0;
    for (; d <= L; d += .5) {
      const X = t.x + c * d, Zz = t.z - z * d, u = d / E.sx, r = (u < 3.2 ? .34 - .14 * u / 3.2 : .2) * E.sy0 + .6; if (d > 1 && abs(c117Gy(X, Zz) - E.y0) > .9) break;
      let hit = false; for (let k = 0; k < RT.n && !hit; k += 2) { const a = RT.x[k] - X, b = RT.z[k] - Zz; if (a * a + b * b < r * r) hit = true; } if (hit) break;
    }
    return min(d, L);
  }
  function aside(t, E) {
    const L = 5.5 * E.sx; let best = clearOf(t, E, E.yaw), by = E.yaw, hit = false; if (best >= L - .3) return;
    for (let d = best; d <= L && !hit; d += .5) { const X = t.x + cos(E.yaw) * d, Zz = t.z - sin(E.yaw) * d; for (let k = 0; k < RT.n && !hit; k += 2) { const a = RT.x[k] - X, b = RT.z[k] - Zz; hit = a * a + b * b < 1.6; } }
    if (!hit) return;   // it only lies uneven; it doesn't cross the walk
    for (let i = 1; i < 24 && best < L - .3; i++) { const y = E.yaw + (i & 1 ? 1 : -1) * ((i + 1) >> 1) * PI / 12, m = clearOf(t, E, y); if (m > best + .4) { best = m; by = y; } }
    E.yaw = by; E.sx = max(.05, min(E.sx, best / 5.5)); M.aside = (M.aside || 0) + 1;
  }
  // Metres of clear air round a point (negative: inside a plant), up to 3.
  function room(x, y, z) {
    let r = 3;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let i = G.head[cell(x + a * 5, z + b * 5)]; i >= 0; i = G.next[i]) {
      const v = (y - G.y[i]) / G.h[i]; if (v < -.02 || v > 1.05) continue;
      const dx = x - G.x[i], dz = z - G.z[i], d = hypot(dx, dz), m = G.m[i], w = G.w[i]; if (d - PMAX[m] * w >= r) continue;
      const q = d - G.prof[m * PCELL + bandOf(v) * SECT + sector(dx * G.c[i] - dz * G.s[i], dx * G.s[i] + dz * G.c[i])] * w; if (q < r) r = q;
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
  const W = { i: 0, s: 0, off: 0, far: 0, stray: false, v: 0, pace: 1.6, run: false, runT: 0, still: 0, turn: 9, yaw: 0, fwd: 0 };
  function walker(dt, fresh) {
    let from = fresh ? 0 : max(0, W.i - 10), to = fresh ? RT.n - 1 : min(RT.n - 1, W.i + 16), b = 1e9, k = W.i;
    for (let i = from; i <= to; i++) { const a = RT.x[i] - P.x, c = RT.z[i] - P.z, d = a * a + c * c; if (d < b) { b = d; k = i; } if (fresh && i > 60 && b < 4) break; }
    if (!fresh && b > 49) { for (let i = 0; i < RT.n; i++) { const a = RT.x[i] - P.x, c = RT.z[i] - P.z, d = a * a + c * c; if (d < b - 4) { b = d; k = i; } } }
    W.far = sqrt(b); if (W.far > 9) W.stray = true; else if (W.far < 5) W.stray = false;   // off the walk altogether: she looks for it with her own eyes
    W.i = k; const y = RT.yaw[k], fx = -sin(y), fz = -cos(y), ax = P.x - RT.x[k], az = P.z - RT.z[k];
    const v = hypot(P.vx, P.vz), s1 = clip(k * RT.ds + clip(ax * fx + az * fz, -RT.ds, RT.ds), 0, RT.len), run = (v * 1.7 + .5) * dt; W.off = ax * cos(y) - az * sin(y);
    W.s = fresh || abs(s1 - W.s) > 14 ? s1 : W.s + clip(s1 - W.s, -run, run);   // in a hairpin the nearest point leaps ahead; the lens must not
    W.v = fresh ? v : W.v + (v - W.v) * min(1, dt * 3);
    // The pace the director counts on: what she has been doing, not the second she stood at a stump.
    if (v > .7) W.pace += (v - W.pace) * min(1, dt * .9);
    W.runT = v > 3.4 ? min(1.2, W.runT + dt) : max(0, W.runT - dt); if (W.runT > .9) W.run = true; else if (!W.runT) W.run = false;
    W.still = v < .25 ? W.still + dt : 0;
    if (dt > 0) { const r = abs(wrap(P.yaw - W.yaw)) / dt; W.turn = r > 1.3 ? 0 : W.turn + dt; } W.yaw = P.yaw;
  }
  // The way the walk runs round her; when she has strayed, the way back to it.
  function pathYaw() {
    if (PLANS[D.leg] && PLANS[D.leg].stay) { const a = min(RT.len, W.s + 1.7), dx = lerpAt(RT.x, a) - P.x, dz = lerpAt(RT.z, a) - P.z; if (dx * dx + dz * dz > .5) return atan2(-dx, -dz); }   /* her last steps home: held forward, the stick brings her back onto the middle of the path (29 Dec: beside it she ran into the old dragon tree at the door) */
    const y = lerpAt(RT.cam, W.s + .8), o = abs(W.off); if (o < 3) return y;
    const a = min(RT.len, W.s + 6), h = atan2(-(lerpAt(RT.x, a) - P.x), -(lerpAt(RT.z, a) - P.z)); return y + wrap(h - y) * clip((o - 3) / 5, 0, .85);
  }

  // ---------- a shot ----------
  const shot = () => ({ kind: 0, side: 1, orb: 0, d: 3, h: 1, fov: 45, x: 0, y: 0, z: 0, score: -1, at: 0, s: 0, end: 0, cue: 0, ok: false });
  const copy = (a, b) => { a.kind = b.kind; a.side = b.side; a.orb = b.orb; a.d = b.d; a.h = b.h; a.fov = b.fov; a.x = b.x; a.y = b.y; a.z = b.z; a.score = b.score; a.at = b.at; a.s = b.s; a.end = b.end; a.cue = b.cue; a.ok = b.ok; };
  const CUR = shot(), NXT = shot(), TRY = shot();
  const D = { leg: '', t: 0, cue: 0, n: 0, step: 0, miss: 0, good: 0, from: 0, asked: '', side: 1, lost: 0, seen: true, sweep: 0, orb: 0, k: 1, now: 0, held: 0, eyesT: 0, lay: 0, tight: 0, away: 0, up: 0, why: '', bNow: 9 };
  const rig = k => k >= BEHIND && k <= CLOSE, placed = k => k >= HELD;
  const SHOT = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 45 };

  // ---------- the dolly track: where a travelling lens can stand, measured ahead of her ----------
  // A crew lays its track before the actor walks. For every metre of the coming 40 the boom is tried in 27 directions round
  // her; then the smoothest way through is chosen, for Behind and for Beside and Ahead on either side. So the lens is
  // already on its way round a trunk when she gets there, and the director knows how long each shot will hold.
  const WIN = 40, NF = 36, KM = 900, SMALL = 1 / 32, LIFT = .72;
  const FAN = Float32Array.from([-40, -30, -20, -10, 0, 10, 20, 30, 40, -112, -102, -92, -82, -72, 72, 82, 92, 102, 112, -172, -164, -156, -148, 148, 156, 164, 172, -40, -30, -20, -10, 0, 10, 20, 30, 40], a => a * RAD);   // the last nine: behind her again, with the lens lifted over rocks and low plants
  const GROUP = [{ kind: BEHIND, side: 0, a: 0, b: 9, min: 1.5, up: 27 }, { kind: BESIDE, side: -1, a: 9, b: 14, min: 2.4 }, { kind: BESIDE, side: 1, a: 14, b: 19, min: 2.4 }, { kind: AHEAD, side: -1, a: 19, b: 23, min: 2.1 }, { kind: AHEAD, side: 1, a: 23, b: 27, min: 2.1 }];
  const RAY = new Uint8Array(KM * NF), RS = { m: 0, f: 0, m2: 0, f2: 9 };
  const TRK = GROUP.map(() => ({ m0: 0, n: 0, all: false, o: new Float32Array(WIN + 1), r: new Float32Array(WIN + 1), h: new Float32Array(WIN + 1), t: -9 })), VAL = new Float32Array((WIN + 2) * 18), WAY = new Int8Array((WIN + 1) * 18), SMO = new Float32Array(WIN + 1);
  const groupOf = (kind, side) => kind === BEHIND ? 0 : kind === BESIDE ? (side < 0 ? 1 : 2) : kind === AHEAD ? (side < 0 ? 3 : 4) : -1;
  // What is in the lens's way, for a box. The top block of natural soil is not: what is seen there is the smooth ground, up to a block lower, and the lens keeps clear of that by its height (29 Dec 2026: on
  // a path along a slope the unseen corners of the blocks were a wall behind her, and the lens crept up over her head for two seconds).
  function wall(x, y, z, hw, h) {
    if (!coll(x, y, z, hw, h)) return false; const y1 = floor(y + h), x1 = floor(x + hw), z1 = floor(z + hw);
    for (let q = floor(z - hw); q <= z1; q++) for (let p = floor(x - hw); p <= x1; p++) { const top = terrainPatch111(p, q) ? terrainHeights[p + q * SX] : -9; for (let v = floor(y); v <= y1; v++) if (v !== top && solidAt(p, v, q)) return true; }
    return false;
  }
  // Clear metres from her chest out to the lens. Walls, rock and ground stop it anywhere. Leaves stop it where the lens would
  // stand in them; with `leaf` (planning) also anywhere between: she runs through ferns, the picture shouldn't.
  function boom(x0, y0, z0, o, d, h, leaf) {
    const ux = sin(o), uz = cos(o), at = q => { const x = x0 + ux * q, z = z0 + uz * q; return max(y0 + .95 + (h - .95) * q / d, c117Gy(x, z) + .42); }; let r = .4;
    for (let q = .75; ; q += .4) {
      if (q > d) q = d; const x = x0 + ux * q, z = z0 + uz * q, y = at(q);
      if (y > y0 + 2.4 || wall(x, y - .2, z, .2, .4) || leaf && room(x, y, z) < leaf) break; r = q; if (q >= d) break;
    }
    if (!leaf) while (r > .75 && room(x0 + ux * r, at(r), z0 + uz * r) < .05) r -= .3;
    return r > .7 ? r : .4;
  }
  function survey(n) {   // a few directions a frame, nearest first; Behind before the rest
    const m0 = floor(W.s), hi = min(floor(RT.len), m0 + WIN, KM - 1), more = PLANS[RT.leg].rigs || W.run;
    if (RS.m < m0 || !RAY[m0 * NF]) { RS.m = m0; RS.f = 0; } if (RS.m2 < m0 || more && !RAY[m0 * NF + 9]) { RS.m2 = m0; RS.f2 = 9; }
    while (n-- > 0) {
      let m, f; if (RS.m <= hi) { m = RS.m; f = RS.f < 9 ? RS.f : RS.f + 18; if (++RS.f >= 18) { RS.f = 0; RS.m++; } } else if (more && RS.m2 <= hi) { m = RS.m2; f = RS.f2; if (++RS.f2 >= 27) { RS.f2 = 9; RS.m2++; } } else return;
      if (RAY[m * NF + f]) { n++; continue; } const R = RIG[f < 9 || f > 26 ? BEHIND : f < 19 ? BESIDE : AHEAD];
      const x = lerpAt(RT.x, m), y = lerpAt(RT.y, m), z = lerpAt(RT.z, m), o = lerpAt(RT.cam, m + .8) + FAN[f], h = R.h + (f > 26 ? LIFT : 0), g = GROUP[f < 9 || f > 26 ? 0 : f < 14 ? 1 : f < 19 ? 2 : f < 23 ? 3 : 4]; let r = boom(x, y, z, o, R.run + .15, h, .26), leafy = 0;
      if (r < R.d) { const q = boom(x, y, z, o, R.run + .15, h); if (q > r + .3 && q >= g.min && sees(x + sin(o) * q, max(y + h, c117Gy(x + sin(o) * q, z + cos(o) * q) + .42), z + cos(o) * q, x, y + 1.2, z)) { r = q; leafy = 128; } }   // leaves between, but her head and chest show over them
      RAY[m * NF + f] = (1 + min(126, Math.round(r / SMALL))) | leafy;
    }
  }
  // choose the way through for one group: direction and, behind her, height, one step a metre; from: where the lens is now, or NaN
  // mate: which side somebody walks on, right beside her (+1 her right): the lens keeps to the other one (055zzzzzzz4)
  const mate4 = () => { const f = PLANS[RT.leg]?.mate; return f ? f() : 0; };
  function lay(gi, from) {
    const ms = gi ? 0 : mate4(), g = GROUP[gi], T = TRK[gi], w = g.b - g.a, W2 = g.up ? w * 2 : w, R = RIG[g.kind], d = W.run ? R.run : R.d, m0 = floor(W.s), top = min(floor(RT.len), KM - 1), last = g.up ? g.up + w - 1 : g.b - 1; let n = 0;
    while (n <= WIN && m0 + n <= top && RAY[(m0 + n) * NF + last]) n++;
    T.m0 = m0; T.n = n; T.all = m0 + n > top; T.t = D.now; if (!n) return;
    for (let i = 0; i < W2; i++) VAL[n * 18 + i] = 0;
    for (let k = n - 1; k >= 0; k--) for (let i = 0; i < W2; i++) {
      const c = i % w, hi = i >= w, f = (hi ? g.up : g.a) + c, v = RAY[(m0 + k) * NF + f], r = ((v & 127) - 1) * SMALL, off = (abs(FAN[g.a + c]) - R.orb * RAD) / (25 * RAD), gap = max(0, d - r) / d, N = (k + 1) * 18,
        near = max(0, d - min(c > 0 ? ((RAY[(m0 + k) * NF + f - 1] & 127) - 1) * SMALL : d, c < w - 1 ? ((RAY[(m0 + k) * NF + f + 1] & 127) - 1) * SMALL : d)) / d;   // room to either side of it as well: the middle of the gap, not its edge
      let b = VAL[N + i], bj = i, t;
      if (c > 0 && (t = VAL[N + i - 1] + .2) < b) { b = t; bj = i - 1; } if (c < w - 1 && (t = VAL[N + i + 1] + .2) < b) { b = t; bj = i + 1; }
      if (g.up && (t = VAL[N + (hi ? i - w : i + w)] + .5) < b) { b = t; bj = hi ? i - w : i + w; }
      VAL[k * 18 + i] = b + off * off * .5 + gap * gap * 5 + near * near * 1.6 + (v > 127 ? .45 : 0) + (hi ? .06 : 0) + (r < g.min ? 25 : 0) + (ms && FAN[g.a + c] * ms > -8 * RAD ? .5 + FAN[g.a + c] * ms : 0); WAY[k * 18 + i] = bj;
    }
    let i = 0, b = 1e9; for (let j = 0; j < W2; j++) { const a = from === from ? (FAN[g.a + j % w] - from) / (10 * RAD) : 0, u = from === from && g.up ? (j >= w ? 1 : 0) - D.up : 0, t = VAL[j] + a * a * .3 + u * u * .6; if (t < b) { b = t; i = j; } }
    for (let k = 0; k < n; k++) { const c = i % w, hi = i >= w; T.o[k] = FAN[g.a + c]; T.h[k] = hi ? 1 : 0; SMO[k] = ((RAY[(m0 + k) * NF + (hi ? g.up : g.a) + c] & 127) - 1) * SMALL; i = WAY[k * 18 + i]; }
    for (let k = 0; k < n; k++) T.r[k] = min(SMO[k], SMO[max(0, k - 1)], SMO[min(n - 1, k + 1)]);
    for (let q = 0; q < 2; q++) { even(T.o, n); if (g.up) even(T.h, n); }
  }
  function even(a, n) { for (let k = 0; k < n; k++) { let s = 0, c = 0; for (let j = max(0, k - 2); j <= min(n - 1, k + 2); j++) { s += a[j]; c++; } SMO[k] = s / c; } for (let k = 0; k < n; k++) a[k] = SMO[k]; }
  const along = (a, T, s) => { const q = clip(s - T.m0, 0, T.n - 1.001), i = max(0, floor(q)), j = min(T.n - 1, i + 1); return a[i] + (a[j] - a[i]) * max(0, q - i); };
  // Metres from s for which this travelling shot holds; a walk's end counts as forever.
  function holds(gi, s) { if (gi && GROUP[gi].kind === BESIDE && mate4() === GROUP[gi].side) return 0; const T = TRK[gi], m = GROUP[gi].min; if (!T.n) return 0; let k = max(0, floor(s - T.m0)); const k0 = k; while (k < T.n && T.r[k] >= m) k++; return k >= T.n && T.all ? 99 : max(0, k - k0 - (s - T.m0 - k0)); }
  function fresh4(gi, live) { if (D.now - TRK[gi].t > .5 || TRK[gi].m0 > W.s + 1) lay(gi, live ? Z[ORB] : NaN); }

  // ---------- looking for a placed shot, a little every frame ----------
  function offer(kind, n, opt, s0) {   // the n-th idea for a lens that waits for her from s0 on; false when it can't be stood there
    const T = TRY, v = W.pace; T.kind = kind; T.ok = false; T.from = s0;
    if (kind === FAR) {
      const a = n * 2.39996, r = 13 + (n * 7 % 14), up = 1.6 + (n * 5 % 5) * 1.6, s = min(RT.len, s0 + max(5, v * 3.2)), x = lerpAt(RT.x, s) + cos(a) * r, z = lerpAt(RT.z, s) + sin(a) * r;
      if (x < 4 || z < 4 || x > SX - 4 || z > SZ - 4) return false;
      const y = max(c117Gy(x, z) + 1.1, lerpAt(RT.y, s) + up); if (y - lerpAt(RT.y, s) > 9.5) return false;
      T.x = x; T.y = y; T.z = z; T.s = s; T.fov = clip(2 * atan2(1.36 / .15 / 2, r) / RAD, 27, 40);
    } else {
      const ahead = min(13, 3.4 + v * 1.7 + (n * 3 % 5) * .9), sd = n & 1 ? -D.side : D.side, off = 2.1 + v * .28 + (n * 5 % 6) * .5, hh = opt?.prints ? .62 : [1, .72, 1.35, 1.75, .5, 2.1][(n >> 1) % 6], s = s0 + ahead;
      if (s > RT.len - .5) return false; const p = lerpAt(RT.yaw, s), x = lerpAt(RT.x, s) + cos(p) * off * sd, z = lerpAt(RT.z, s) - sin(p) * off * sd;
      T.side = sd; T.x = x; T.z = z; T.y = c117Gy(x, z) + hh; T.s = s; T.fov = kind === THROUGH ? 46 : 42 + n % 3 * 3;
      if (T.y - lerpAt(RT.y, s) > 3.2 || lerpAt(RT.y, s) - T.y > 1.2) return false;
    }
    if (!standRoom(T.x, T.y, T.z, .3, kind === THROUGH ? .12 : .45)) return false;
    if (kind === THROUGH && room(T.x, T.y, T.z) > .9) return false;
    const p = lerpAt(RT.yaw, T.s); T.side = (T.x - lerpAt(RT.x, T.s)) * cos(p) - (T.z - lerpAt(RT.z, T.s)) * sin(p) >= 0 ? 1 : -1;
    return !cameraBlocked104(T.x, T.y, T.z, .3);
  }
  const STEPS = 11, stride = () => max(1.05, W.pace * .54);   // eleven places she will be on in the first six seconds
  function sample(j) {
    const T = TRY, s = min(RT.len, T.from + j * stride()), x = lerpAt(RT.x, s), y = lerpAt(RT.y, s), z = lerpAt(RT.z, s), d = hypot(x - T.x, z - T.z);
    if (d < 1.6 || T.kind !== FAR && s > T.s && d > 9.5 || T.kind === FAR && d > 32) return false;
    if (y + max(0, P.y - lerpAt(RT.y, W.s)) * .5 + .75 - T.y > d * .36) return false;   // twenty degrees up at most: any steeper and the picture is sky and the soles of her feet
    return sees(T.x, T.y, T.z, x, y + 1.15, z) && (j & 1 || sees(T.x, T.y, T.z, x, y + .55, z));
  }
  function judge(opt) {   // the whole offer: how good is it
    const T = TRY, s = min(RT.len, T.from + 3), x = lerpAt(RT.x, s), y = lerpAt(RT.y, s) + .8, z = lerpAt(RT.z, s), b = backdrop(T.x, T.y, T.z, x, y, z); let q = D.good / STEPS * 2 + b * (opt?.back ? 1.6 : 1.1);
    if (opt?.back && b < .55 || opt?.up && T.y < y + 2) return -1;
    if (T.side === D.side) q += .35; else if (placed(CUR.kind) || CUR.kind === BESIDE || CUR.kind === CLOSE) return -1;   // the side of the walk is kept
    if (T.kind === FAR) q -= abs(hypot(T.x - x, T.z - z) - 18) * .03;
    return differs(x, z, T.x, T.z, T.fov) ? q : -1;
  }
  // Thirty degrees away from the picture it follows, or clearly another size [docs/CINEMATIC-PLAY.md section 3].
  function differs(x, z, lx, lz, fov) {
    if (!M.live) return true; const a = abs(wrap(atan2(-(x - lx), -(z - lz)) - SHOT.yaw)) / RAD, z0 = hypot(P.x - SHOT.x, P.z - SHOT.z) * tan(SHOT.fov * RAD / 2), z1 = hypot(x - lx, z - lz) * tan(fov * RAD / 2);
    return a >= 30 || max(z0, z1) / max(.1, min(z0, z1)) >= 1.7;
  }
  function look4(want, s0, opt) {   // a bounded amount of looking per frame for one kind of placed shot, from s0 on
    const key = want * 100 + D.cue; if (D.asked !== key || abs(s0 - D.from) > 4) { D.asked = key; D.from = s0; D.n = 0; D.step = 0; NXT.ok = false; }
    if (NXT.ok && W.s > NXT.from + 3.5) NXT.ok = false;
    for (let left = 3; left > 0; left--) {
      if (!D.step) { const kind = want === THROUGH && D.n % 24 > 13 ? HELD : want; D.n++; D.good = 0; D.miss = 0; if (!offer(kind, D.n, opt, s0)) continue; D.step = 1; }
      // One tree may pass between them. Two, or one in the first three seconds, and it is not a shot.
      if (sample(D.step - 1)) D.good++; else if (D.step < 6 || ++D.miss > 1) { D.step = 0; continue; }
      if (D.step++ >= STEPS) { D.step = 0; const q = judge(opt); if (q > 0 && (!NXT.ok || q > NXT.score)) { TRY.score = q; TRY.at = D.now; TRY.ok = true; TRY.end = TRY.from + D.good * stride(); copy(NXT, TRY); NXT.from = TRY.from; } }
    }
  }

  // ---------- cutting ----------
  let talkEl = null;
  function speaking() { try { if (!talkEl?.isConnected) talkEl = document.getElementById('lisunaTalk'); return !!talkEl && talkEl.classList.contains('on'); } catch (_) { return false; } }
  const left = () => RT.len - W.s;
  function quiet() { return W.turn > 1 && RT.bend[W.i] < .7 && !speaking(); }
  function cutTo(N, why) {
    const was = CUR.kind, from = was === EYES && N.kind === BEHIND, into = was === BEHIND && N.kind === EYES, move = !calm() && (into && M.live && MIX.k > .98 || from && MIX.seen);
    if (move) { MIX.dir = from ? 1 : -1; MIX.t = 0; MIX.len = from ? (why === 'start' ? 1.9 : 1.25) : why === 'busy' ? .5 : .8; MIX.side = Z[ORB] >= 0 ? 1 : -1; if (into) { MIX.x = SHOT.x - P.x; MIX.y = SHOT.y - P.y; MIX.z = SHOT.z - P.z; MIX.yaw = SHOT.yaw; MIX.pitch = SHOT.pitch; MIX.fov = SHOT.fov; } } else MIX.dir = 0;
    copy(CUR, N); CUR.at = D.now; D.lost = 0; D.seen = true; D.sweep = 0; D.k = 1; D.tight = 0; D.away = 0; D.up = CUR.kind === BEHIND ? clip((CUR.h - RIG[BEHIND].h) / LIFT, 0, 1) : 0; D.eyesT = 0; NXT.ok = false; D.step = 0; D.asked = '';
    if (CUR.kind && CUR.side) D.side = CUR.side;
    if (rig(CUR.kind)) { const R = RIG[CUR.kind]; set(PATH, pathYaw()); set(ORB, CUR.orb); set(DIST, W.run ? R.run : R.d); set(HIGH, CUR.h || R.h); set(FOV, R.fov); set(BOOM, clip(CUR.d / Z[DIST], .3, 1)); set(AIM, R.aim); D.orb = CUR.orb; D.k = Z[BOOM]; feet(0, true); if (move) MIX.side = Z[ORB] >= 0 ? 1 : -1; }
    else if (CUR.kind) { set(FOV, CUR.fov); feet(0, true); }
    if (CUR.kind) aim(0, true); stick.cut();
    if (M.cuts.length > 80) M.cuts.shift(); if (move) M.nMoves++; else M.nCuts++;
    M.cuts.push({ t: +D.now.toFixed(2), leg: RT.leg, from: NAME[was], to: NAME[CUR.kind], why, move, s: +W.s.toFixed(1), of: +RT.len.toFixed(1), side: CUR.side, score: +CUR.score.toFixed(2), turn: +W.turn.toFixed(2), bend: +RT.bend[W.i].toFixed(2), speaking: speaking(), lasted: +D.t.toFixed(2) }); D.t = 0;
  }
  // Between her shoulder and her eyes the lens moves, it does not cut: past the side of her head into her own view, and out
  // again the same way. Minimum jerk (Flash & Hogan 1985), measured from where she is, so it starts and ends at her pace.
  const MIX = { dir: 0, t: 0, len: 1, k: 1, side: 1, seen: false, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 45, eye: 1.1 };
  function blend(dt, L, a) {   // L: what her eyes see this frame. true while the lens is on its way
    if (!MIX.dir) { MIX.k = CUR.kind ? 1 : 0; return false; }
    MIX.t += dt; const u = min(1, MIX.t / MIX.len), e = u * u * u * (10 + u * (6 * u - 15)), k = MIX.k = MIX.dir > 0 ? e : 1 - e; if (u >= 1) { MIX.dir = 0; if (!CUR.kind) return false; }
    if (MIX.dir < 0 || !CUR.kind) { SHOT.x = P.x + MIX.x; SHOT.y = P.y + MIX.y; SHOT.z = P.z + MIX.z; SHOT.yaw = MIX.yaw; SHOT.pitch = MIX.pitch; SHOT.fov = MIX.fov; }
    const c = cos(L.yaw), s = sin(L.yaw), cx = L.x + c * .52 * MIX.side - s * .16, cz = L.z - s * .52 * MIX.side - c * .16, cy = L.y + .04, q = 1 - k, A = k * k, B = q * q, C = 2 * k * q;
    SHOT.x = A * SHOT.x + B * L.x + C * cx; SHOT.y = A * SHOT.y + B * L.y + C * cy; SHOT.z = A * SHOT.z + B * L.z + C * cz;
    SHOT.yaw = L.yaw + wrap(SHOT.yaw - L.yaw) * k; SHOT.pitch = L.pitch + (SHOT.pitch - L.pitch) * k; SHOT.fov = MIX.eye / RAD + (SHOT.fov - MIX.eye / RAD) * k;
    // Her head stays in the picture until it has left it at the side; from there on it is her own view, without it.
    const hx = L.x + s * .09 - SHOT.x, hz = L.z + c * .09 - SHOT.z, f = -(hx * sin(SHOT.yaw) + hz * cos(SHOT.yaw)), r = abs(hx * cos(SHOT.yaw) - hz * sin(SHOT.yaw)); if (a) a.eyes16 = f < .02 || r - .2 > f * (PIC.th || .8) || hypot(f, r) < .26; return true;
  }
  const RIDE = shot(), LOOK = shot();
  // A travelling shot of this kind from here: the side that holds longest, or null when it would hold under `need` seconds.
  function ride(kind, need) {
    const R = RIG[kind]; let best = -1, g = -1;
    for (let i = 0; i < GROUP.length; i++) {
      if (GROUP[i].kind !== kind) continue; if (kind === BESIDE && GROUP[i].side !== D.side && (placed(CUR.kind) || CUR.kind === BESIDE)) continue;
      fresh4(i, false); const h = min(14, holds(i, W.s) / W.pace) + (GROUP[i].side === D.side ? 1.5 : 0); if (h > best) { best = h; g = i; }
    }
    if (g < 0 || holds(g, W.s) / W.pace < need) return null; const T = TRK[g], N = RIDE; N.kind = kind; N.orb = along(T.o, T, W.s + .4); N.side = N.orb >= 0 ? 1 : -1; N.d = min(W.run ? R.run : R.d, along(T.r, T, W.s)); N.h = R.h; N.fov = R.fov; N.score = best; N.s = W.s; N.ok = true;
    const o = pathYaw() + N.orb; if (kind === BEHIND) N.h += LIFT * along(T.h, T, W.s); if (need > 0) { const b = min(boom(P.x, P.y, P.z, o, N.d, N.h), boom(P.x + P.vx * .6, P.y, P.z + P.vz * .6, o, N.d, N.h)); if (b < (kind === BEHIND ? 1.7 : N.d * .85)) return null; N.d = b;
      if (kind !== BEHIND) { const ax = P.x - lerpAt(RT.x, W.s), az = P.z - lerpAt(RT.z, W.s); for (let t = 1.2; t < 4; t += 1.2) { const s = min(RT.len, W.s + W.pace * t); if (boom(lerpAt(RT.x, s) + ax, lerpAt(RT.y, s), lerpAt(RT.z, s) + az, lerpAt(RT.cam, s) + along(T.o, T, s), N.d, N.h) < 1.9) return null; } } }
    /* the track was measured on the path; she walks beside it */ N.x = P.x + sin(o) * N.d; N.z = P.z + cos(o) * N.d; N.y = P.y + R.h; return N;
  }
  function behind() { const N = ride(BEHIND, 0); if (N) return N; const R = RIG[BEHIND]; RIDE.kind = BEHIND; RIDE.side = D.side; RIDE.orb = R.orb * D.side * RAD; RIDE.d = R.d; RIDE.h = R.h; RIDE.fov = R.fov; RIDE.score = 0; RIDE.ok = true; return RIDE; }
  function eyes() { LOOK.kind = EYES; LOOK.side = D.side; LOOK.score = 0; return LOOK; }
  /* a tight place that opens again within a second and a half of her pace: the lens behind her rides it out close over her shoulder (28 Dec) */
  function opensAhead() { const R = RIG[BEHIND], d = W.run ? R.run : R.d, ax = P.x - lerpAt(RT.x, W.s), az = P.z - lerpAt(RT.z, W.s);
    for (let t = .75; t < 1.6; t += .75) { const s = min(RT.len, W.s + W.pace * t); if (boom(lerpAt(RT.x, s) + ax, lerpAt(RT.y, s), lerpAt(RT.z, s) + az, lerpAt(RT.cam, s) + Z[ORB], d, Z[HIGH]) < 1.6) return false; } return true; }
  function check(N) { return hypot(P.x - N.x, P.z - N.z) > 2.2 && sees(N.x, N.y, N.z, P.x, P.y + 1.15, P.z) && sees(N.x, N.y, N.z, P.x, P.y + .55, P.z); }
  // Out of a placed shot: well past it and small, or too close to it.
  function out() { const d = hypot(P.x - CUR.x, P.z - CUR.z); if (CUR.kind === FAR) return d > 34; return d < 1.15 || P.y + .75 - CUR.y > max(1.2, d) * .5 || W.s > CUR.s + 2 && d > 10; }
  // Which cue comes next. One she would run through in under five seconds is left out, unless it is one the story needs.
  function following(u) {
    const plan = PLANS[RT.leg], q = plan.cues, n = q.length, sec = RT.len / W.pace;
    if (plan.loop) { if (left() <= (plan.end || 0)) return CUR.kind === BEHIND ? -1 : 0; return (D.cue + 1) % n; }
    for (let j = D.cue + 1; j < n; j++) { const a = max(u, q[j][0]), b = j + 1 < n ? q[j + 1][0] : 1; if (b <= u && !q[j][3]) continue; if (q[j][3] || (b - a) * sec >= 5) return j; }
    return -1;
  }
  function direct(dt) {
    const plan = PLANS[RT.leg], cues = plan.cues, u = RT.len ? W.s / RT.len : 1; D.t += dt;
    const g = groupOf(CUR.kind, CUR.side); if (g >= 0) { if (D.now - TRK[g].t > .45) lay(g, Z[ORB]); } else if (D.now - TRK[0].t > .45) lay(0, NaN);
    const next = following(u), c = next >= 0 ? cues[next] : null, due = !!c && (plan.loop ? D.t > (W.run ? 7 : 10) || left() <= (plan.end || 0) : u >= c[0]);
    // How many seconds the shot that runs has left in it.
    const hold = g >= 0 ? holds(g, W.s) / max(.8, W.v) : CUR.kind === EYES ? 99 : 99;
    // Looking ahead: for the next cue a few seconds before it comes, or for a way over a tight place.
    let want = 0, s0 = 0, opt = null;
    if (!plan.one) {
      if (g >= 0 && hold < 8 && !plan.tightEyes) { want = plan.bridge || HELD; s0 = W.s + max(0, hold - .9) * W.pace; opt = null; }
      else if (c && (placed(c[1]) || placed(c[2]))) { const at = plan.loop ? W.s + max(.4, (W.run ? 7 : 10) - D.t) * W.pace : max(W.s + .4 * W.pace, c[0] * RT.len); if (at - W.s < W.pace * 4.5) { want = placed(c[1]) && !(c[2] && D.n > 60) ? c[1] : c[2] || c[1]; s0 = at; opt = c[4]; } }
      else if (CUR.kind === EYES && D.t > .4 && plan.cues[D.cue][1] !== EYES) { want = HELD; s0 = W.s + W.pace * .8; }
      else if (g >= 0 && D.t > 10 && !W.run) { want = HELD; s0 = W.s + W.pace * 1.4; }   // over her shoulder for ten seconds: time to see where she is
    }
    if (want) look4(want, s0, opt);
    const ready = NXT.ok && W.s >= NXT.from - 1.2 && W.s <= NXT.from + 3.5;
    // A placed shot she has walked out of, or one that lost her: over her shoulder, or the next shot if it is ready.
    if (placed(CUR.kind)) {
      if ((D.lost > .7 || out()) && D.t > 1) {
        if (due && ready && NXT.kind !== CUR.kind && check(NXT)) { D.cue = next; cutTo(NXT, 'left'); return; }
        const R = due && rig(c[1]) && ride(c[1], 4) || ride(BEHIND, 2.5) || ride(AHEAD, 4); if (R) { if (due) D.cue = next; cutTo(R, 'left'); } else if (D.lost > .7 || out()) cutTo(eyes(), 'left'); return;
      }
    } else if (CUR.kind === EYES) {
      if (cues[D.cue][1] === EYES && !due) return; D.eyesT += dt; if (D.eyesT < 3.2 || speaking() && D.eyesT < 4) return;
      if (ready && check(NXT) && W.turn > .6) { cutTo(NXT, 'open'); return; }
      const R = due && rig(c[1]) && ride(c[1], 5) || ride(BEHIND, min(MIX.k ? 5 : 3, left() / W.pace - .3)); if (R) { if (due) D.cue = next; cutTo(R, 'open'); } return;
    } else if (hold < .55 && (CUR.kind !== BEHIND || D.tight > .05)) {   // the track ends here
      if (ready && check(NXT) && D.t > 3) { if (due) D.cue = next; cutTo(NXT, 'over'); return; }
      if (CUR.kind !== BEHIND) { const R = ride(BEHIND, 2.5); if (R) { cutTo(R, 'over'); return; } }
    }
    if (!due && g >= 0 && D.t > 12 && !W.run && ready && quiet() && left() > 14 && NXT.kind === HELD && check(NXT)) { cutTo(NXT, 'breath'); return; }
    /* at a run, her side too (Jessie's sheet, 27 Dec: at a run only the shot behind her was used): after five seconds behind her, a side shot that
       holds two and a half seconds at her pace; at the end of its track back behind her (above). Not the front: at 4 to 6 m/s she ran into that lens in
       two seconds and her face filled the picture (home, 28 Dec). Not on the chase: Aulinai stays in the picture */
    if (W.run && CUR.kind === BEHIND && D.t > 5 && !plan.one && !plan.chase && left() / W.pace > 5 && quiet()) { const R = ride(BESIDE, 2.5); if (R && differs(P.x, P.z, R.x, R.z, R.fov)) { cutTo(R, 'run'); return; } }
    if (!due || D.t < 5 || !quiet() || left() < 10 && !(plan.loop && CUR.kind !== BEHIND)) return;
    if (c[1] === EYES) { D.cue = next; cutTo(eyes(), 'cue'); return; }
    if (c[1] === CUR.kind && rig(CUR.kind)) { D.cue = next; return; }
    if (rig(c[1])) { const R = ride(c[1], c[1] === BEHIND ? 3 : 5); if (R && (c[1] === BEHIND || differs(P.x, P.z, R.x, R.z, R.fov))) { D.cue = next; cutTo(R, 'cue'); return; } }
    if (ready && check(NXT)) { D.cue = next; cutTo(NXT, 'cue'); return; }
    if (plan.loop && D.t > 16 || !plan.loop && next + 1 < cues.length && u > (c[0] + cues[next + 1][0]) / 2) D.cue = next;   // no such place on this stretch: on to the next idea
  }

  // ---------- the operator ----------
  // Her feet, followed a little late; the lens leans into her pace, so it starts after her and settles after she stops.
  // Up and down it keeps to the ground of the walk, so steps and stones are not in the picture but a hill is.
  function feet(dt, snap) {
    const g = lerpAt(RT.y, W.s);
    if (snap) { set(VX, P.vx); set(VZ, P.vz); set(FX, P.x - P.vx * .05, P.vx); set(FZ, P.z - P.vz * .05, P.vz); set(FY, P.y - g); return; }
    spring(VX, P.vx, 4, dt); spring(VZ, P.vz, 4, dt); spring(FX, P.x + Z[VX] * .16, 9, dt); spring(FZ, P.z + Z[VZ] * .16, 9, dt); spring(FY, P.y - g, 4, dt);
  }
  const floorY = () => lerpAt(RT.y, W.s) + Z[FY];
  const O = { x: 0, y: 0, z: 0 };
  function lensAt() {   // the unshaken place of the lens
    if (!rig(CUR.kind)) { O.x = CUR.x; O.y = CUR.y; O.z = CUR.z; return; }
    const p = Z[PATH] + Z[ORB], d = Z[DIST] * Z[BOOM]; O.x = Z[FX] + sin(p) * d; O.z = Z[FZ] + cos(p) * d; O.y = max(floorY() + Z[HIGH], c117Gy(O.x, O.z) + .42);
  }
  const PIC = { tv: 0, th: 0 };
  function aim(dt, snap) {   // turn the lens: hold her where she belongs in the picture, with slack before it follows
    lensAt(); const asp = cv.width / max(1, cv.height), f = lensFov(asp), tv = PIC.tv = tan(f / 2), th = PIC.th = tv * asp;
    const x = Z[FX], z = Z[FZ], d = max(.3, hypot(x - O.x, z - O.z)), b = atan2(-(x - O.x), -(z - O.z)); let u, du, base, h;
    if (rig(CUR.kind)) { const R = RIG[CUR.kind], sd = clip(Z[ORB] / (12 * RAD), -1, 1); base = Z[PATH] + (CUR.kind === CLOSE ? Z[ORB] : R.pan * RAD * (Z[ORB] >= 0 ? 1 : -1)); u = -R.u * (CUR.kind === BEHIND ? sd : sd >= 0 ? 1 : -1); du = R.du; h = Z[AIM]; }
    else { // she keeps room in front of her
      const v = -(P.vx * cos(b) - P.vz * sin(b)); if (snap) set(LEAD, clip(v / 1.4, -1, 1)); else spring(LEAD, clip(v / 1.4, -1, 1), 1.6, dt); u = Z[LEAD] * .2; du = CUR.kind === FAR ? .2 : .13; base = Z[YAW]; h = CUR.kind === FAR ? 1 : .86; }
    const lo = b + Math.atan((u - du) * th), hi = b + Math.atan((u + du) * th), want = snap && !rig(CUR.kind) ? b + Math.atan(u * th) : b + clip(wrap(base - b), lo - b, hi - b);
    // Height: look at her middle; the ground rising or falling ahead tips it a little.
    const Y = floorY(); let e = atan2(Y + h - O.y, d); if (CUR.kind === BEHIND) e = e * .55 + .45 * atan2(lerpAt(RT.y, min(RT.len, W.s + 5)) + .95 - O.y, d + 5);
    // Her head and her feet stay in it, by where she really is; the closer she is to leaving, the firmer the hand.
    const dr = max(.3, hypot(P.x - O.x, P.z - O.z)), top = atan2(P.y + 1.42 - O.y, dr) - Math.atan(.86 * tv), near = clip((2.7 - dr) / 1, 0, 1), foot = min(atan2(P.y - .02 + .55 * near - O.y, dr) + Math.atan(.95 * tv), atan2(P.y + 1.36 - O.y, dr) - Math.atan((.12 + .2 * near) * tv)); if (foot > top) e = clip(e, top, foot); else e = top;   // close to her she is cut at the thigh and her head stays in the upper half: a lens that looks at her back has lost her
    if (snap) { set(YAW, want); set(PIT, e); return; }
    const bx = atan2(-(P.x - O.x), -(P.z - O.z)), off = abs(wrap(bx - Z[YAW])) / Math.atan(th), hot = clip((off - .55) / .4, 0, 1), up = max(0, Z[PIT] - foot, top - Z[PIT]);
    turnTo(YAW, want + wrap(b + clip(wrap(bx - b), -.5, .5) - b) * hot, (placed(CUR.kind) ? 4.2 : 6) + 12 * hot * hot, dt); spring(PIT, e, 3.6 + min(12, up * 50), dt);
    { const v = Z[PIT], w = v > foot + .05 ? foot + .05 : v < top - .05 ? top - .05 : v; if (foot > top && w !== v) Z[PIT] = w + (v - w) * Math.exp(-dt * 14); }   // she drops off a step faster than a hand follows: here it has to
  }
  function lensFov(asp) { return (Z[FOV] + (asp < 1 ? 13 : 0)) * RAD; }
  // The plan was made for the walk; she may stand beside it. Then the operator steps aside or lifts the camera: the nearest
  // place round her with room, tried where she is and where she will be in a moment.
  function aroundHer(R, d, now, g) {
    const q = .3, x = P.x + P.vx * q, z = P.z + P.vz * q, p = Z[PATH]; let best = (d - now) / d * 4 - .35, bi = -1;
    const i0 = g > 0 ? GROUP[g].a : 0, i1 = g > 0 ? GROUP[g].b : 18;   // from the side and from in front it keeps to its own side of her
    for (let i = i0; i < i1; i++) {
      const up = !(g > 0) && i > 8, a = FAN[up ? i % 9 : i], c = abs(a - Z[ORB]) / (40 * RAD) + (up ? .25 : 0); if (c >= best) continue; const h = R.h + (up ? LIFT : 0), r = min(boom(P.x, P.y, P.z, p + a, d, h), boom(x, P.y, z, p + a, d, h)), t = c + (d - r) / d * 4;
      if (t < best) { best = t; bi = i; }
    }
    if (bi >= 0) { D.away = 1.4; const up = !(g > 0) && bi > 8; D.orb = FAN[up ? bi % 9 : bi]; D.up = up ? 1 : 0; }
  }
  function sweep() {   // ten times a second: is the track right where she really is, and is she still in sight
    const g = groupOf(CUR.kind, CUR.side), R = RIG[CUR.kind];
    if (R) {
      const d = W.run ? R.run : R.d, o = Z[PATH] + Z[ORB], h = Z[HIGH], near = CUR.kind === BEHIND || CUR.kind === CLOSE, q = near ? .35 : .7, now = boom(P.x, P.y, P.z, o, d, h), soon = boom(P.x + P.vx * q, P.y, P.z + P.vz * q, o, d, h), m = min(now, soon);
      D.bNow = now; D.k = max(near ? min(1.05, now) : 0, m) / d; if (now < d - .05 && now * 1.02 < Z[DIST] * Z[BOOM]) D.k = min(D.k, (now - .06) / d);
      if (CUR.kind !== CLOSE && m < d * .78 && D.away < .9) aroundHer(R, d, m, g);
      const is = near && D.t > 1 ? min(now, Z[DIST] * Z[BOOM] + .12) : now; D.tight = near ? is < 1 ? D.tight + (now < 1 ? .3 : .06) : now < 1.25 ? D.tight + .1 : 0 : m < (D.t < 5 ? 1.55 : 2) ? D.tight + .06 : max(0, D.tight - .06);   // from the side or from in front it may come a step nearer; crowded for good, it leaves (a shot of under a second was a flash)
      if (now > 1.5 && Z[DIST] * Z[BOOM] > 1.3 && (wall(SHOT.x, SHOT.y - .16, SHOT.z, .16, .32) || typeof camSolid106 === 'function' && camSolid106(SHOT.x, SHOT.y, SHOT.z, .16))) D.k = min(D.k, Z[BOOM] * .86);   // walls, rock, turf: a whole crown is no wall, room() knows its leaves (under a tree the lens crept into her back)
    }
    lensAt(); D.seen = sees(O.x, O.y, O.z, P.x, P.y + 1.15, P.z) || sees(O.x, O.y, O.z, P.x, P.y + .6, P.z); D.lost = D.seen ? 0 : D.lost + .1;
  }
  function operate(dt) {
    feet(dt); const R = RIG[CUR.kind], g = groupOf(CUR.kind, CUR.side), t = D.now;
    if (R) {
      const T = g >= 0 ? TRK[g] : null, near = CUR.kind === CLOSE && !calm() ? min(1, D.t / 9) : 0, d = (W.run ? R.run : R.d) - .35 * near * near * (3 - 2 * near), on = T && T.n > 1 && abs(W.off) < 2.5; D.away = max(0, D.away - dt); if (on && !D.away) { const s = W.s + .3 + W.v * .62; D.orb = along(T.o, T, s); D.up = GROUP[g].up ? along(T.h, T, s) : 0; }
      const k = min(D.k, on && !D.away ? along(T.r, T, W.s + W.v * .5) / d : 1, 1);
      swing(PATH, pathYaw(), 3.4, 1.15, dt); spring(ORB, D.orb, D.away ? 3.8 : 3, dt); spring(DIST, d, 1.4, dt); spring(BOOM, k, k < Z[BOOM] ? 6 : 1.5 + 1.6 * clip(1.6 - Z[DIST] * Z[BOOM], 0, 1), dt);
      spring(HIGH, CUR.kind === BEHIND ? (CB.crouch ? .66 : R.h) + LIFT * D.up : R.h, D.away ? 3.8 : 3, dt); spring(AIM, CB.crouch ? R.aim - .34 : R.aim, 2.4, dt);
    }
    aim(dt);
    // A person holding a heavy camera: two slow, unequal waves for each axis whose size also wanders, never a shake.
    const k = calm() ? 0 : ((placed(CUR.kind) ? .35 : .55) + min(1, W.v / 4) * .6) * (1 + .35 * sin(t * .43 + 2) * sin(t * .19)), sx = k * (.0042 * sin(t * 2.1) + .0026 * sin(t * 3.7 + 1.3)), sy = k * (.0034 * sin(t * 1.7 + .6) + .0024 * sin(t * 4.3 + 2.1));
    SHOT.x = O.x; SHOT.y = O.y + k * .006 * sin(t * 2.9); SHOT.z = O.z; SHOT.yaw = Z[YAW] + sx + Z[LX]; SHOT.pitch = clip(Z[PIT] + sy + Z[LY], -1.3, 1.2); SHOT.fov = lensFov(cv.width / max(1, cv.height)) / RAD;
  }

  // ---------- the stick in the picture ----------
  const HAND = { yaw: 0, pitch: 0, k: 0 };
  // ref: which way "up" on the stick sends her. It turns with a travelling shot and stands still with a placed one. In her
  // own eyes "up" is where she looks, as always; but a stick held through a cut keeps what it meant before it.
  const upOf = () => rig(CUR.kind) ? Z[PATH] + (CUR.kind === CLOSE ? Z[ORB] : RIG[CUR.kind].pan * RAD * (Z[ORB] >= 0 ? 1 : -1)) : CUR.kind ? Z[YAW] : P.yaw;
  let path0 = 0;
  const stick = {
    on: false, live: true, ref: 0, off: 0, kept: false, a0: 0, view: true, viewAt: -1e9, last: 0, a: 0, face: NaN, way: 0,
    take() { this.kept = false; this.live = rig(CUR.kind); if (this.live) this.off = upOf() - Z[PATH]; else this.ref = upOf(); },
    now() { return this.live ? Z[PATH] + this.off : this.ref; },
    cut() { if (this.on) { if (!this.kept) this.a0 = this.a; this.kept = true; } }
  };
  function flip() { S.shots16 = wanted() ? 'off' : 'on'; try { saveSettings(); } catch (_) {} D.leg = ''; }
  function steer(ax, held, b, drag, dt, trail, leg) {
    try {
      const now = performance.now(), press = !!(b[8] && !b[10]) || held.has('KeyT'), plan = PLANS[trail ? leg : 'woods']; if (now - stick.last > 400) { stick.view = true; stick.viewAt = -1e9; stick.on = false; }
      stick.last = now; if (press && !stick.view) stick.viewAt = now; else if (!press && stick.view && plan && now - stick.viewAt < 450) flip(); stick.view = press;   /* a tap: held, View is the clean view (055zzz1), and once it did both */ const live = M.live && !!CUR.kind && wanted();
      const mx = dead(ax[0] || 0) + (held.has('KeyD') ? 1 : 0) - (held.has('KeyA') ? 1 : 0), mz = (held.has('KeyW') || held.has('ArrowUp') || b[12] || drag ? 1 : -dead(ax[1] || 0)) - (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0);
      const lx = dead(ax[2] || 0) + (drag ? clip(drag.dx / 100, -1, 1) : 0) + (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0), ly = dead(ax[3] || 0) + (drag ? clip(drag.dy / 120, -1, 1) : 0);
      const k = trail?.freeze || trail?.busy ? 0 : min(1, hypot(mx, mz)), a = atan2(mx, mz), film = wanted() && plan && (live || D.leg === (trail ? leg : 'woods') && M.eyes !== 'start');
      if (k < .02 || live || stick.kept || abs(a) < 1.6) stick.face = NaN;
      if (k < .02) stick.on = false;
      else {
        if (!stick.on) { stick.on = true; stick.a = a; stick.take(); }
        else if (stick.kept) { const m = abs(wrap(a - stick.a0)); if (m > 50 * RAD || m > 12 * RAD && abs(wrap(upOf() - a - P.yaw)) < abs(wrap(stick.now() - a - P.yaw)) || !live && lx) stick.take(); }
        stick.a = a;
      }
      const bend = wrap(Z[PATH] - path0); path0 = Z[PATH]; if (!film) return null;   // not a filmed walk, or she looks with her own eyes by choice: the old way of walking
      HAND.k = 0; HAND.yaw = P.yaw; let rate = 0, slow = 1;
      if (live) {
        spring(LX, -clip(lx, -1, 1) * 25 * RAD, lx ? 5 : 2.6, dt); spring(LY, -clip(ly, -1, 1) * 12 * RAD, ly ? 5 : 2.6, dt);
        HAND.pitch = P.pitch + (-.19 - P.pitch) * min(1, dt * 3);
      } else { rate = -lx * 2.5; HAND.pitch = clip(P.pitch - ly * dt * 1.8, -1.38, 1.14); }   // a shot through her eyes: the right stick is her head, as ever
      if (stick.on) {
        // She turns like a person: quick to start, never in one frame, and slower on her feet through a sharp turn.
        // Through her eyes, with nothing kept from the shot before: pushing aside turns her, and "up" takes the bends of the walk.
        let diff = stick.now() - a - P.yaw; if (live || stick.kept) { diff = wrap(diff); rate += clip(diff * 9, -6.4, 6.4); slow = abs(diff) > 1.9 ? .35 : abs(diff) > 1 ? .7 : 1; }
        else if (abs(a) > 1.9 || stick.face === stick.face) {
          // Pulled back, she turns round on her feet, the way she faced then plus where the stick points, and walks on. (It was only turned by how far aside the stick was: pulled straight back she walked slowly forward, for ever against a door. 73)
          if (stick.face !== stick.face) { stick.face = P.yaw; stick.way = 0; } diff = wrap(stick.face - a - P.yaw); if (abs(diff) > 2.6) diff = abs(diff) * (stick.way || (stick.way = diff < 0 ? -1 : 1));
          rate += clip(diff * 7, -3.4, 3.4); slow = abs(diff) > 1 ? .25 : 1;
        }
        else { rate += -sin(a) * k * 2.5 + (dt ? clip(bend / dt, -1.2, 1.2) * cos(a) : 0); slow = 1; }
        HAND.k = k * slow;
      }
      spring(TURN, rate, 22, dt); HAND.yaw = P.yaw + Z[TURN] * dt; return HAND;
    } catch (e) { M.err = 'steer ' + (e.stack || e); return null; }
  }

  // ---------- every frame, after her body is placed ----------
  let last = 0;
  function mine() { const c = C117.cast; for (let i = 0; i < c.length; i++) if (c[i].who === 'Lisuna') return c[i]; return null; }
  // The pole has no body pose of its own (055zzzzzn), so a leap stays in her eyes; a vault and a climb are posed below.
  function busy(a, trail) { return PK119.a && (PK119.a.kind === 'polecross' || PK119.a.kind === 'poledrop') || P.inWater || a && a.pinEye16 > .05 || trail?.wood || typeof CLIFF16 !== 'undefined' && CLIFF16.a?.on; }
  let px = 0, pz = 0;
  function rest() { if (M.live) { M.live = false; M.eyes = 'scene'; } if (CUR.kind) CUR.kind = EYES; MIX.dir = 0; MIX.seen = false; D.back = true; stick.on = false; }   // a scene, or the walk without its picture
  function stage(act, trail, leg, route, end, progress, runner) {
    const t0 = performance.now();
    try {
      const plan = PLANS[leg], now = t0 / 1000, dt = last ? clip(now - last, 0, .1) : 0, gap = now - last; last = now; D.now = now; const L = act.camera, a = mine();
      if (!plan || end < 2) { if (CUR.kind) { CUR.kind = EYES; MIX.dir = 0; } M.live = false; MIX.seen = true; M.eyes = plan ? 'short' : 'off'; return; }
      if (failing()) { rest(); M.eyes = 'moment'; return; }
      if (!wanted()) {   // her own eyes by choice: the lens goes in to them, and the walk is hers as it always was
        if (CUR.kind) cutTo(eyes(), 'off'); if (blend(dt, L, a)) { act.camera = SHOT; M.live = true; return; } M.live = false; MIX.seen = true; M.eyes = 'off'; D.leg = ''; return;
      }
      const jump = hypot(P.x - px, P.z - pz) > 3, fresh = RT.src !== route || RT.end !== end || RT.leg !== leg || D.leg !== leg || D.back || jump; px = P.x; pz = P.z;
      if (RT.src !== route || RT.end !== end || RT.leg !== leg) { bake(route, end, leg); tend(true); } else tend(false);
      walker(dt, fresh); survey(fresh ? 150 : 9);
      if (fresh) {   // a new walk, or back on it after a scene or a second try: open on the shot that belongs to this part of it
        MIX.seen = MIX.seen && !D.back && !jump && gap < .3 && !CUR.kind; D.leg = leg; D.back = false; D.t = 0; D.asked = ''; NXT.ok = false; const u = W.s / max(1, RT.len); let i = 0; if (!plan.loop) while (i + 1 < plan.cues.length && plan.cues[i + 1][0] <= u) i++; D.cue = i;
        set(PATH, pathYaw()); set(LX, 0); set(LY, 0); for (let g = 0; g < TRK.length; g++) lay(g, NaN); const k = plan.cues[i][1]; cutTo(k === EYES ? eyes() : rig(k) && ride(k, k === BEHIND ? 0 : 5) || behind(), 'start');
      }
      if (CUR.kind && (W.stray || busy(a, trail))) cutTo(eyes(), W.stray ? 'stray' : 'busy');
      const held = W.stray || busy(a, trail);
      if (!held) {
        if (!rig(CUR.kind)) swing(PATH, pathYaw(), 3.4, 1.15, dt);
        if (MIX.dir >= 0 && !still(plan, dt)) direct(dt);
        D.sweep += dt; if (D.sweep >= .1) { D.sweep = 0; if (CUR.kind) sweep(); }
        if (CUR.kind && D.tight > (plan.stay && D.bNow >= .5 ? 2.5 : plan.one || left() < 10 || D.away > .5 ? .35 : .15) && !(CUR.kind === BEHIND && D.tight < 1.5 && D.bNow >= .75 && opensAhead())) cutTo(CUR.kind !== BEHIND && ride(BEHIND, 1.5) || eyes(), 'tight');
      }
      if (CUR.kind) operate(dt);
      if (blend(dt, L, a)) { act.camera = SHOT; M.live = true; M.eyes = ''; MIX.seen = true; return; }
      if (!CUR.kind) { M.live = false; MIX.seen = true; M.eyes = held ? W.stray ? 'stray' : 'busy' : 'shot'; return; }
      if (FROM.on) { FROM.t += dt; const u = min(1, FROM.t / FROM.len), e = 1 - u * u * u * (10 + u * (6 * u - 15)); if (u >= 1) FROM.on = false; SHOT.x += (P.x + FROM.x - SHOT.x) * e; SHOT.y += (P.y + FROM.y - SHOT.y) * e; SHOT.z += (P.z + FROM.z - SHOT.z) * e; SHOT.yaw += wrap(FROM.yaw - SHOT.yaw) * e; SHOT.pitch += (FROM.pitch - SHOT.pitch) * e; SHOT.fov += (FROM.fov - SHOT.fov) * e; }
      act.camera = SHOT; if (a) a.eyes16 = false; M.live = true; M.eyes = ''; MIX.seen = false;
    } catch (e) { M.err = 'stage ' + (e.stack || e); M.live = false; }
    finally { const ms = performance.now() - t0; M.ms += ms; M.frames++; if (ms > M.msMax) M.msMax = ms; }
  }
  /* A picture of a scene's own ends and the walk is the player's: this lens starts exactly where that one stood, against her, and goes to its own place in len seconds (055zzzzzzzo). e: {x, y, z from her, yaw, pitch, fov in degrees}. With "reduce motion" too (it is on unless somebody turns it off): a slow turn is gentler than a jump of 25 degrees */
  const FROM = { on: false, t: 0, len: 2.4, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: 45 };
  function takeOver(e, len) { FROM.on = !!e; if (!e) return; FROM.t = 0; FROM.len = len || 2.4; FROM.x = e.x; FROM.y = e.y; FROM.z = e.z; FROM.yaw = e.yaw; FROM.pitch = e.pitch; FROM.fov = e.fov; }
  // She has stopped. After four seconds the lens comes to her face, side on, and drifts nearer while she stands [S: Until Dawn].
  function still(plan, dt) {
    if (CUR.kind === CLOSE) {
      D.t += dt; if (W.v > .55 && D.t > 1.2) { const R = ride(BEHIND, 0) || behind(); cutTo(R, 'walks'); return false; }
      return true;
    }
    if (!plan.close || W.still < 4 || D.t < 5 || left() < (plan.end || 0) + 2 || speaking()) return false;
    const R = RIG[CLOSE];
    for (let i = 0; i < 2; i++) { const sd = i ? -D.side : D.side, o = Z[PATH] + wrap(P.yaw - Z[PATH]) + R.orb * sd * RAD; if (boom(P.x, P.y, P.z, o, 1.7, R.h) < 1.6) continue;
      LOOK.kind = CLOSE; LOOK.side = sd; LOOK.orb = wrap(o - Z[PATH]); LOOK.d = R.d; LOOK.h = R.h; LOOK.fov = R.fov; LOOK.score = 0; cutTo(LOOK, 'still'); return true; }
    return false;
  }
  function shows(q) { return !!(q && M.live && SHOT && inPicture(q.x, q.y + .8, q.z) && sees(SHOT.x, SHOT.y, SHOT.z, q.x, q.y + 1, q.z)); }
  function inPicture(x, y, z) { const dx = x - SHOT.x, dz = z - SHOT.z, f = -(dx * sin(SHOT.yaw) + dz * cos(SHOT.yaw)), r = dx * cos(SHOT.yaw) - dz * sin(SHOT.yaw); return f > .5 && abs(r / f) < PIC.th; }

  // ---------- the lens and everything that follows the view ----------
  // A shot is on the screen: the act runs, the walk owns the picture, and the slow close-up of a failure (MOMENT16) doesn't.
  const failing = () => typeof MOMENT16 !== 'undefined' && !!MOMENT16.live && !!MOMENT16.live.aim;
  const on = () => M.live && !!HH.islandNight?.active && !failing();
  { const old = camFovY; camFovY = function (asp) { const f = old.apply(this, arguments); MIX.eye = f * (C117.stage?.lens16 || 1); return on() ? SHOT.fov * RAD / (C117.stage?.lens16 || 1) : f; }; }
  // A film's night is lit: the moon is a lamp behind the trees. On her walks the ground light is raised a little after dark, in
  // her eyes and outside them alike, so that a woman twelve metres off is a woman and not a stain.
  const MOON = { k: .38 };
  const moon = lvl => HH.islandNight?.active && D.leg && M.eyes !== 'off' && wanted() ? MOON.k * clip((.75 - lvl) * 3, 0, 1) : 0;
  // The compass and the diamond read the way the picture looks, not the way her body faces.
  { const old = guideTick837; guideTick837 = function () { if (!on()) return old.apply(this, arguments); const y = P.yaw; P.yaw = SHOT.yaw; try { return old.apply(this, arguments); } finally { P.yaw = y; } }; }
  // Sound: how loud a thing is depends on how far it is from HER ears; left and right are the picture's.
  { const old = islandPan16; islandPan16 = function (out, dx, dy, dz, rx, rz, range) { return on() ? old.call(this, out, dx + camEx - P.x, dy + camEy - P.y - 1.27, dz + camEz - P.z, rx, rz, range) : old.apply(this, arguments); }; }
  // The shadow map is laid where the lens looks.
  const MID = [0, 0, 0];
  HH.on('light116:center', function (c) { if (!on() || C117.stage?.centre) return c; const r = L116.R * .42; MID[0] = SHOT.x - sin(SHOT.yaw) * r; MID[2] = SHOT.z - cos(SHOT.yaw) * r; MID[1] = c117Gy(MID[0], MID[2]) + 2; return MID; }, { id: 'light116:center@shots16', owner: 'lead', order: 60 });
  // A firefly right at the lens is a green square on the picture: those within reach of it go up out of sight.
  { const old = drawAmbient; drawAmbient = function () { const F = on() && WX.fly; if (F) for (let o = 0; o < F.length; o += 4) { const a = F[o] - SHOT.x, b = F[o + 1] - SHOT.y, c = F[o + 2] - SHOT.z; if (a * a + b * b + c * c < 5) F[o + 1] += 60; } return old.apply(this, arguments); }; }
  // Night on film is lit. People in a shot get a moon: more of the sky's light, a little less blue, and an edge of light from
  // behind them, so they stand out from a dark wood. By day, and in her own eyes, nothing changes.
  const NL = {}, NS = {}, PALE = [0, 0, 0]; let night = 0;
  { const old = c117DrawActors; c117DrawActors = function (L) {
    night = 0; if (!on()) return old.apply(this, arguments);
    const sk = (L && L.sk) || HU.frame?.sk || skyState(); night = clip(1 - skyDay() * 1.6, 0, 1); if (!night) return old.apply(this, arguments);
    const c = sk.sc, g = c[0] * .3 + c[1] * .59 + c[2] * .11, k = .72 * night; PALE[0] = c[0] + (g * .93 - c[0]) * k; PALE[1] = c[1] + (g * 1.01 - c[1]) * k; PALE[2] = c[2] + (g * 1.13 - c[2]) * k;
    for (const q in sk) NS[q] = sk[q]; NS.sc = PALE; NS.lvl = sk.lvl * (1 + .62 * night); if (L) for (const q in L) NL[q] = L[q]; NL.sk = NS; try { return old.call(this, NL); } finally { night = 0; }
  }; }
  // Dark hair has no colour of its own at night, and the game's last colour step turns dark greys blue: it gets a plainer light.
  const HL = {}, GREY = [0, 0, 0];
  if (typeof STRAND16 !== 'undefined' && STRAND16.draw) { const old = STRAND16.draw; STRAND16.draw = function (e, R, B, O, y, L, o) {
    if (!night || !L || !L.sc) return old.apply(this, arguments);
    const c = L.sc, g = c[0] * .3 + c[1] * .59 + c[2] * .11; GREY[0] = c[0] + (g * 1.12 - c[0]) * night; GREY[1] = c[1] + (g * .96 - c[1]) * night; GREY[2] = c[2] + (g * .84 - c[2]) * night; for (const q in L) HL[q] = L[q]; HL.sc = GREY; HL.lvl = L.lvl * (1 - .22 * night); return old.call(this, e, R, B, O, y, HL, o);
  }; }
  { const old = light106; light106 = function (pr, x, z) {
    const r = old.apply(this, arguments); if (night && pr && pr.u && pr.u.uRim && x != null) { let a = x - SHOT.x, b = z - SHOT.z; const l = hypot(a, b) || 1; a /= l; b /= l; const n = hypot(1, .7); gl.uniform4f(pr.u.uRim, a / n, .7 / n, b / n, .18 + .3 * night); } return r;
  }; }
  // A step up, a vault, a climb and a landing are played by the player's own body in the open game (040). Here she is an
  // actor in her scene, and until she was seen from outside nothing posed her: her legs walked in the air.
  HH.on('poseBones:pose', function (A, D, dn, o) {
    try { if (o && o.chase16 && !o.eyes16 && M.live && !o._an119 && pk119Pose(A, D, dn, o)) { o._an119 = true; o.ol119 = 1; } } catch (e) { M.err = 'pose ' + e.message; }
  }, { id: 'poseBones:pose@shots16', owner: 'lead', order: 1192 });
  function trace() { return { on: wanted(), live: M.live, eyes: M.eyes, err: M.err, leg: RT.leg, len: +RT.len.toFixed(1), s: +W.s.toFixed(1), off: +W.off.toFixed(2), kind: NAME[CUR.kind], side: CUR.side, cue: D.cue, t: +D.t.toFixed(2), next: NXT.ok ? NAME[NXT.kind] : '', tried: D.n, seen: D.seen, k: +Z[BOOM].toFixed(2), orb: Math.round(Z[ORB] / RAD), tight: +D.tight.toFixed(2), mix: +MIX.k.toFixed(2), nCuts: M.nCuts, nMoves: M.nMoves, clutter: G.n, x: SHOT.x, y: SHOT.y, z: SHOT.z, yaw: SHOT.yaw, pitch: SHOT.pitch, fov: SHOT.fov, ms: M.frames ? +(M.ms / M.frames).toFixed(3) : 0, msMax: +M.msMax.toFixed(2), tests: M.tests, frames: M.frames, cuts: M.cuts }; }
  /* after a picture of a scene's own: a stick still held forward means along the way again, as this lens sees it (what it meant before the cut was the scene's, 055zzzzzzzq) */
  function anew() { stick.on = stick.kept = false; }
  return { M, steer, stage, rest, anew, takeOver, shows, trace, PLANS, RIG, SHOT, lab: { MOON, FROM, offer, sample, judge, TRY, STEPS, stride, lay, GROUP, survey, RT, W, D, CUR, NXT, G, Z, TRK, RAY, RS, FAN, boom, room, cover, hill, sees, standRoom, backdrop, lerpAt, pathYaw, holds, bake, wall }, get live() { return on(); }, wanted, flip, moon };
})();
/* ===================== [SHOTS 16] END ===================== */
