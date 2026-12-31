/* ===================== [SOLIDS 16] BEGIN · owner claudeA · HH.solid16 =====================
   What stops a body, put there by hand.

   Jessie, 30 Dec 2026: "If you could manually add collision in the Phototech tool", "I want collision that'd be able to go around like body parts, objects, stuff like that, ground", "Not just walls."
   The island is made of blocks, and what is drawn on it (a rock, a mill, a fallen trunk, somebody lying down) is finer than a block: one walked through it, or was stopped by air. In the studio (source/studio/14-solid.js) a shape is
   laid round the thing itself. Here is what the game does with the shapes that were kept.

   A shape: k 'ball' (s: [radius]), 'rod' (a round bar with round ends, s: [radius, length]), 'box' (s: [width, height, depth]), 'floor' (a piece of ground: step, n, m, h: heights); p its middle, r: [turn, lean, roll] in degrees.
     open   nothing is solid in here: the way to take away what the blocks have too much
     seed   the island it stands on (a shape at a place belongs to one island), or on: what it is fixed to and moves with, on every island:
            { prop: 'mill16' } every piece of that kind    { who, uid, cast, bone } a part of somebody's body
   Kept shapes come from game/studio/solids.json (built into the game by build.py) and, on the device they were made on, from its own store.

   How: the one question every step asks, bodyBlocked111 (001), and the height one stands at, terrainSupport111, know the shapes too; the ways islanders find (standOK) go round them. A shape no higher than half a metre is stepped up on.
   Cost: with no shape on this island one comparison. Else the shapes lie in a net of 4 m squares and only those of the square are asked. Nothing is made while playing (docs/PERFORMANCE-MISTAKES.md). */
HH.solid16 = (() => {
  const KEPT = /*SOLIDS16*/[]/*END*/;
  const M = { err: null, any: false, n: 0, kept: KEPT.slice(), here: [], shot: [], more: [] /* shapes other modules lay round what they built: f(list, make, frame) when the pieces on the island change */ }, { sin, cos, min, max, abs, hypot, sqrt, floor, PI } = Math, RAD = PI / 180, CELL = 4, STEP = .5, SKIN = .0001, NONE = -1e9; let L = [], LIVE = [], NET = new Map(), opens = 0, pn = -1, sd = null;
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 300); try { logErr(M.err, 'solid16'); } catch (_) {} } }, cl = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ---------- a shape in the world ---------- */
  /* F: the frame it is fixed in, 16 numbers (its axes may be stretched, as bones are: only the place is stretched with them, the shape keeps its metres), or null for the world itself */
  function make(s, F, out) {
    const o = out || { A: new Float64Array(9) }, A = o.A, r = s.r || [0, 0, 0], y = r[0] * RAD, x = r[1] * RAD, z = r[2] * RAD, cy = cos(y), sy = sin(y), cx = cos(x), sx = sin(x), cz = cos(z), sz = sin(z); o.of = s; o.k = s.k; o.open = !!s.open;
    /* turn about the upright, then lean, then roll: columns are its own axes */
    A[0] = cy * cz + sy * sx * sz; A[1] = cx * sz; A[2] = -sy * cz + cy * sx * sz; A[3] = -cy * sz + sy * sx * cz; A[4] = cx * cz; A[5] = sy * sz + cy * sx * cz; A[6] = sy * cx; A[7] = -sx; A[8] = cy * cx;
    let px = s.p[0], py = s.p[1], pz = s.p[2]; if (F) { const X = F[0] * px + F[4] * py + F[8] * pz + F[12], Y = F[1] * px + F[5] * py + F[9] * pz + F[13], Z = F[2] * px + F[6] * py + F[10] * pz + F[14]; px = X; py = Y; pz = Z; const a = 1 / (hypot(F[0], F[1], F[2]) || 1), b = 1 / (hypot(F[4], F[5], F[6]) || 1), c = 1 / (hypot(F[8], F[9], F[10]) || 1); for (let i = 0; i < 9; i += 3) { const u = A[i] * a, v = A[i + 1] * b, w = A[i + 2] * c; A[i] = F[0] * u + F[4] * v + F[8] * w; A[i + 1] = F[1] * u + F[5] * v + F[9] * w; A[i + 2] = F[2] * u + F[6] * v + F[10] * w; } }
    o.x = px; o.y = py; o.z = pz; const S0 = s.s || [.2];
    if (s.k === 'box') { o.a = S0[0] / 2; o.b = S0[1] / 2; o.c = S0[2] / 2; o.r = 0; o.R = hypot(o.a, o.b, o.c); } else if (s.k === 'rod') { o.r = S0[0]; o.b = max(0, S0[1] / 2 - o.r); o.R = o.b + o.r; } else if (s.k === 'floor') { o.step = s.step; o.n = s.n; o.m = s.m; o.h = s.h; o.a = s.n * s.step / 2; o.c = s.m * s.step / 2; o.r = 0; o.R = hypot(o.a, o.c); } else { o.r = S0[0]; o.R = o.r; }
    return o;
  }
  /* how far a point is from its skin (minus: inside); N: which way is out */
  const N = [0, 1, 0]; M.N = N;
  function far(o, x, y, z) {
    const dx = x - o.x, dy = y - o.y, dz = z - o.z, A = o.A;
    if (o.k === 'floor') { const t = top(o, x, z); N[0] = N[2] = 0; N[1] = 1; return t === NONE ? 9 : y - t; }
    if (o.k !== 'box') { let ex = dx, ey = dy, ez = dz; if (o.k === 'rod') { const t = cl(dx * A[3] + dy * A[4] + dz * A[5], -o.b, o.b); ex -= A[3] * t; ey -= A[4] * t; ez -= A[5] * t; } const l = hypot(ex, ey, ez); if (l > 1e-6) { N[0] = ex / l; N[1] = ey / l; N[2] = ez / l; } else { N[0] = A[0]; N[1] = A[1]; N[2] = A[2]; } return l - o.r; }
    const u = dx * A[0] + dy * A[1] + dz * A[2], v = dx * A[3] + dy * A[4] + dz * A[5], w = dx * A[6] + dy * A[7] + dz * A[8], a = abs(u) - o.a, b = abs(v) - o.b, c = abs(w) - o.c; let nu = 0, nv = 0, nw = 0, d;
    if (a <= 0 && b <= 0 && c <= 0) { if (a >= b && a >= c) { nu = u < 0 ? -1 : 1; d = a; } else if (b >= c) { nv = v < 0 ? -1 : 1; d = b; } else { nw = w < 0 ? -1 : 1; d = c; } } else { nu = max(0, a) * (u < 0 ? -1 : 1); nv = max(0, b) * (v < 0 ? -1 : 1); nw = max(0, c) * (w < 0 ? -1 : 1); d = hypot(nu, nv, nw); nu /= d; nv /= d; nw /= d; }
    N[0] = A[0] * nu + A[3] * nv + A[6] * nw; N[1] = A[1] * nu + A[4] * nv + A[7] * nw; N[2] = A[2] * nu + A[5] * nv + A[8] * nw; return d;
  }
  /* the height of its top over (x, z), or NONE */
  function top(o, x, z) {
    const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz > o.R * o.R) return NONE; const A = o.A;
    if (o.k === 'ball') { const q = o.r * o.r - dx * dx - dz * dz; return q > 0 ? o.y + sqrt(q) : NONE; }
    if (o.k === 'rod') { let b = NONE; const n = o.b > .01 ? 12 : 0; for (let i = 0; i <= n; i++) { const t = n ? (i / n * 2 - 1) * o.b : 0, ex = dx - A[3] * t, ez = dz - A[5] * t, q = o.r * o.r - ex * ex - ez * ez; if (q > 0) b = max(b, o.y + A[4] * t + sqrt(q)); } return b; }
    if (o.k === 'floor') { const u = (dx + o.a) / o.step - .5, w = (dz + o.c) / o.step - .5, i = floor(u), j = floor(w), H = o.h, n = o.n; if (i < 0 || j < 0 || i >= n - 1 || j >= o.m - 1) return NONE; const a = H[j * n + i], b = H[j * n + i + 1], c = H[j * n + n + i], d = H[j * n + n + i + 1]; if (a == null || b == null || c == null || d == null) return NONE; const f = u - i, g = w - j; return o.y + (a * (1 - f) + b * f) * (1 - g) + (c * (1 - f) + d * f) * g; }
    /* a line straight down through the box */
    let t0 = -1e9, t1 = 1e9; for (let i = 0; i < 3; i++) { const k = i * 3, p = dx * A[k] + dz * A[k + 2], q = A[k + 1], e = i === 0 ? o.a : i === 1 ? o.b : o.c; if (abs(q) < 1e-6) { if (abs(p) > e) return NONE; continue; } let a = (-e - p) / q, b = (e - p) / q; if (a > b) { const c = a; a = b; b = c; } t0 = max(t0, a); t1 = min(t1, b); } return t0 <= t1 ? o.y + t1 : NONE;
  }
  /* does somebody who stands at (x, y, z), hw wide and h tall, touch it? */
  function touches(o, x, y, z, hw, h) {
    const w = o.R + hw, dx = x - o.x, dz = z - o.z; if (o.k === 'floor' || dx * dx + dz * dz > w * w || y > o.y + o.R || y + h < o.y - o.R) return false; const e = min(hw, h / 2), y0 = y + e + .07 /* what lies under the feet carries them, it does not hold them back */, y1 = max(y0, y + h - e);
    if (o.k === 'ball') { const dy = o.y - cl(o.y, y0, y1), r = o.r + hw - .008; return dx * dx + dy * dy + dz * dz < r * r; }
    const n = o.k === 'rod' ? min(14, 2 + ((y1 - y0) / max(.06, o.r * .7) | 0)) : min(12, 2 + ((y1 - y0) / .16 | 0)); for (let i = 0; i < n; i++) if (far(o, x, y0 + (y1 - y0) * i / (n - 1), z) < hw - .008) return true; return false;
  }
  Object.assign(M, { make, far, top, touches, NONE });

  /* ---------- which of them are on this island ---------- */
  /* the frame of a piece of furniture or a work: what a shape round it is measured in */
  const FP = new Float64Array(16); M.frame = (p, o) => { const m = o || FP, y = p.visualYaw1 != null ? p.visualYaw1 : (p.rot || 0) * PI / 2, c = cos(y), s = sin(y); m.fill(0); m[0] = c; m[2] = -s; m[5] = 1; m[8] = s; m[10] = c; m[12] = p.cx; m[13] = p.y; m[14] = p.cz; m[15] = 1; return m; };
  const put = o => { const a = floor((o.x - o.R - .6) / CELL), b = floor((o.x + o.R + .6) / CELL), c = floor((o.z - o.R - .6) / CELL), d = floor((o.z + o.R + .6) / CELL); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const k = i + j * 4096; let q = NET.get(k); if (!q) NET.set(k, q = []); q.push(o); } };
  function gather() {
    M.stale = false; pn = props.length; sd = SEED; L = []; LIVE = []; NET = new Map(); opens = 0; const all = M.kept.concat(M.here); let byProp = null;
    for (const s of all) try { if (s.on && s.on.who) LIVE.push({ s, o: make(s, null), t: -1e9 }); else if (s.on && s.on.prop) (byProp || (byProp = [])).push(s); else if (s.seed == null || s.seed === SEED) L.push(make(s, null)); } catch (e) { bad('shape', e); }
    if (byProp) for (const p of props) for (const s of byProp) if (p.tid === s.on.prop) L.push(make(s, M.frame(p))); for (const s of M.shot) L.push(s); for (const f of M.more) try { f(L, make, M.frame); } catch (e) { bad('more', e); } for (const o of L) { put(o); if (o.open) opens++; } M.n = L.length; M.any = !!(L.length || LIVE.length);
  }
  /* a new island: the shapes of the old one go with it. standOK asks without looking which island they are from, and a story begun after another found no room for its beds, or no way for the parcel, and broke off at the landing (30 Dec 2026, tests/story-after-story.cjs) */
  M.clear = () => { L = []; LIVE = []; NET = new Map(); opens = 0; M.n = 0; M.any = false; M.stale = true; };
  if (typeof generate === 'function') { const was = generate; generate = function () { M.clear(); return was.apply(this, arguments); }; }
  M.gather = gather; const fresh = () => { if (M.stale || pn !== props.length || sd !== SEED) gather(); };
  const cellOf = (x, z) => NET.get(floor(x / CELL) + floor(z / CELL) * 4096), clockNow = () => performance.now();
  /* the parts of somebody's body move with them: where they were drawn last. Only asked while there is such a shape */
  HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o, Q) { if (!LIVE.length || !dn || Q && Q.vp === mCAS || o && (o.viewmodel63 || o.armsOnly63 || o.eyes16)) return; for (const q of LIVE) { const w = q.s.on; if (w.cast ? dn.castId === w.cast : dn.uid === w.uid) { const m = HM.w[w.bone | 0]; if (m) { make(q.s, m, q.o); q.t = clockNow(); } } } }, { id: 'claudeA/solid16:bodies', owner: 'claudeA', order: 240001 });

  /* ---------- the questions a step asks ---------- */
  let who = null, askY = null; const inside = () => typeof IN !== 'undefined' && IN.on;
  /* a body that stands in a shape already (a game saved before the thing was solid) was held there for good, every way was a hit. The shapes it stands in do not hold it as long as it goes out of them (31 Dec 2026) */
  const FREE = []; let out = false;
  function leave(e, x, z, dx, dz, hw, h) { FREE.length = 0; const c = cellOf(x, z); if (!c) return false; let nx = 0, nz = 0; for (let i = 0; i < c.length; i++) if (!c[i].open && touches(c[i], x, e.y, z, hw, h)) { FREE.push(c[i]); far(c[i], x, cl(c[i].y, e.y + .3, e.y + h - .3), z); nx += N[0]; nz += N[2]; } return FREE.length > 0 && dx * nx + dz * nz > 0; }
  function hit(x, y, z, hw, h) { const c = cellOf(x, z); if (c) for (let i = 0; i < c.length; i++) if (!c[i].open && !(out && FREE.includes(c[i])) && touches(c[i], x, y, z, hw, h)) return c[i]; if (LIVE.length && who === P) { const t = clockNow(); for (let i = 0; i < LIVE.length; i++) if (t - LIVE[i].t < 400 && touches(LIVE[i].o, x, y, z, hw, h)) return LIVE[i].o; } return null; }
  function opened(x, y, z, hw, h) { if (!opens) return false; const c = cellOf(x, z); if (c) for (let i = 0; i < c.length; i++) if (c[i].open && far(c[i], x, cl(c[i].y, y + .05, y + h), z) < 0) return true; return false; }
  /* the highest top that feet at height y can stand on: not over their heads. A floor is ground: up a slope of it as up any other */
  const RING = [[1, 0], [.7, .7], [0, 1], [-.7, .7], [-1, 0], [-.7, -.7], [0, -1], [.7, -.7], [0, 0]];
  function stand(x, z, hw, y) { const c = cellOf(x, z); let b = NONE; if (!c) return b; const e = hw * .97; for (let i = 0; i < c.length; i++) { const o = c[i], w = o.R + hw; if (o.open || (o.x - x) ** 2 + (o.z - z) ** 2 > w * w) continue; for (let k = o.k === 'floor' ? 8 : 0; k < 9; k++) { const t = top(o, x + RING[k][0] * e, z + RING[k][1] * e); if (t > b && t <= y + (o.k === 'floor' ? STEP : .06)) b = t; } } return b; }
  Object.assign(M, { hit, opened, stand });
  { const was = terrainSupport111; terrainSupport111 = function (x, z, hw) { const r = was.apply(this, arguments); if (!M.any || inside()) return r; const y = askY != null ? askY : who ? who.y : r; if (y === null) return r; const t = stand(x, z, hw, y); return t !== NONE && (r === null || t > r) ? t : r; }; }
  { const was = bodyBlocked111; bodyBlocked111 = function (x, y, z, hw, h, smooth) { if (!M.any || inside()) return was.apply(this, arguments); const a0 = askY; askY = y; try { if (opens && opened(x, y, z, hw, h)) { const t = terrainSupport111(x, z, hw); return t !== null && y < t - .00001 || !!hit(x, y, z, hw, h); } return !!hit(x, y, z, hw, h) || was.apply(this, arguments); } finally { askY = a0; } }; }
  { const was = coll; coll = function (x, y, z, hw, h) { if (!M.any || inside()) return was.apply(this, arguments); return !!hit(x, y, z, hw, h) || !(opens && opened(x, y, z, hw, h)) && was.apply(this, arguments); }; }
  /* a low edge: up on it, if it is low all the way and there is room above it */
  const FAN = [[1, 0], [.77, .64], [.77, -.64], [.17, .98], [.17, -.98]];
  function up(e, o, X, Z, ux, uz, hw, h) { let t = NONE; const r = hw + .03; for (let k = 0; k < 5; k++) { const f = FAN[k][0] * r, s = FAN[k][1] * r; t = max(t, top(o, X + ux * f - uz * s, Z + uz * f + ux * s)); } t = max(t, top(o, X + ux * (hw + .3), Z + uz * (hw + .3))); if (t <= e.y + .001 || t > e.y + STEP || hit(X, t + SKIN, Z, hw, h)) return false; e.x = X; e.z = Z; e.y = t + SKIN; e.onGround = true; e.hitX = e.hitZ = false; return true; }
  /* an edge lower than a hand is not touched by the body (it is what lies under the feet), and the slope of the ground (001) held her back at it: she stood before two fingers of stone (31 Dec 2026, her rock from the land) */
  function low(x, z, hw, y) { const c = cellOf(x, z); if (!c) return null; const e = hw * .97; for (let i = 0; i < c.length; i++) { const o = c[i], w = o.R + hw; if (o.open || (o.x - x) ** 2 + (o.z - z) ** 2 > w * w) continue; for (let k = 0; k < 9; k++) { const t = top(o, x + RING[k][0] * e, z + RING[k][1] * e); if (t > y + .001 && t <= y + .12) return o; } } return null; }
  { const was = moveBody; moveBody = function (e, dx, dy, dz, hw, h) { if (!M.any) { if (M.kept.length + M.here.length + M.more.length) fresh(); if (!M.any) return was.apply(this, arguments); } fresh(); const w0 = who, x0 = e.x, z0 = e.z, g = e.onGround; who = e; try { const r = was.apply(this, arguments);
      if ((e.hitX || e.hitZ) && !e.flying && !inside()) { const X = x0 + dx, Z = z0 + dz, l = hypot(dx, dz), o = l > 1e-5 && (hit(X, e.y, Z, hw, h) || g && low(X, Z, hw, e.y)); if (o && leave(e, x0, z0, dx, dz, hw, h)) { out = true; try { e.x = x0; e.z = z0; was.call(this, e, dx, 0, dz, hw, h); } finally { out = false; } } else if (o && !(g && dy <= 0 && !e.inWater && up(e, o, X, Z, dx / l, dz / l, hw, h))) { /* along its side: what is left of the step, less what goes into it */
        far(o, e.x, cl(o.y, e.y + .3, e.y + h - .3), e.z); const n = hypot(N[0], N[2]); if (n > .2) { const nx = N[0] / n, nz = N[2] / n, rx = X - e.x, rz = Z - e.z, q = rx * nx + rz * nz; if (q < 0) { const sx = rx - nx * q, sz = rz - nz * q; if (sx * sx + sz * sz > 1e-7) { const a = e.hitX, b = e.hitZ, og = e.onGround; was.call(this, e, sx, 0, sz, hw, h); e.hitX = e.hitX || a; e.hitZ = e.hitZ || b; e.onGround = e.onGround || og; } } } } } return r; } finally { who = w0; } }; }
  { const was = standOK; standOK = function (x, y, z) { const r = was.apply(this, arguments); return r && M.any && hit(x + .5, y + .02, z + .5, .25, 1.6) ? false : r; }; }
  /* each foot on the stone itself */
  if (HH.stride16 && HH.stride16.ground) { const was = HH.stride16.ground; HH.stride16.ground = (x, z, fb) => { const g = was(x, z, fb); if (!M.any) return g; const t = stand(x, z, .02, fb + .3); return t > g && abs(t - fb) < .5 ? t : g; }; }

  /* ---------- kept on this device ---------- */
  const KEY = 'hh_solids16'; M.load = () => { try { M.here = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { M.here = []; } gather(); };
  M.save = list => { M.here = list; try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { bad('store', e); } gather(); return list.length; };
  /* the shapes of a shot or a scene, already in the world, for as long as it lasts */
  M.lend = list => { M.shot = list || []; gather(); };
  try { if (localStorage.getItem(KEY)) M.here = JSON.parse(localStorage.getItem(KEY)); } catch (_) { M.here = []; }
  setInterval(() => { try { if (running && (M.kept.length || M.here.length || M.more.length)) fresh(); } catch (_) {} }, 1000);
  return M;
})();
/* ===================== [SOLIDS 16] END ===================== */
