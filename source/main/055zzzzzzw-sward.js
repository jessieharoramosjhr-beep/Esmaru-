/* ===================== [SWARD 16] BEGIN · owner claudeA · HH.sward16 =====================
   Jessie, 28 Dec 2026, of the scenes by day still looking like a game: "fix the photorealism". The first thing that gave them away was the ground: a flat
   picture of grass with a tuft here and there. A field is standing blades all the way, with earth and straw between them.

   What: a carpet of short living and dead grass round the lens, 9 m each way (5.5 m on a phone), sinking into the ground picture at its edge so no ring shows.
   Taller where it is wet, thin and strawy where it is dry, gone where feet, sand, rock, fields and floors are. It bends under feet and in the wind, is wet by
   rain and dew, and is lit, shaded and backlit as every other plant, because it IS drawn as one: the leaf sheet of 055zzzzz3 and the leaf light of 055zzzzz5.
   How cheap: places stay fixed to the world in one buffer that wraps round (a new row is worked out only when you step into it), one instanced call for each
   of three shapes, about 53 000 triangles near you (12 000 on a phone), no object made per frame. The ground's own noise is worked out here too, so a blade takes the colour of the ground it stands on.
   Research (docs/VILLAGE-REALISM.md, "Grass"): [S] grassland seen from low down shows its tips, from above its litter and soil. [G] how tall, how thick.
   Saves: nothing is stored. */
const SWARD16 = { on: true, err: null, n: 0, N: 0, C: .36, R: 9, ups: 0, V: null, buf: null, h: 1.25, w: .78, t: 1.12 };   /* h, w, t: how tall, how wide, how light */
HH.sward16 = (() => {
  const W = SWARD16, NAMES = ['sward160', 'sward161', 'sward162'], K = NAMES.length;
  /* one clump: short cards of the leaf sheet's own blades, crossed, leaning out */
  function clump(s, v) { const R = rng16(v * 7.3 + 3.1), g = [['grass2', 'grass2', 'grass'], ['grass2', 'grass', 'grass2'], ['grass2', 'seed', 'grass2']][v];
    for (let i = 0; i < 3; i++) { const a = i * 2.0944 + R() * .9, q = .16 + .34 * R(), up = nrm82([Math.cos(a) * q, 1, Math.sin(a) * q]), f = a + 1.5708 + (R() - .5) * .7, d = Math.cos(f) * up[0] + Math.sin(f) * up[2], sv = nrm82([Math.cos(f) - up[0] * d, -up[1] * d, Math.sin(f) - up[2] * d]);
      /* pinch: a clump grows from one point. With a foot as wide as its top each card stood on the ground in a straight line, and where grass is thin, on a slope or seen from above, one saw nothing but combs (31 Dec 2026) */
      card16(s, g[i], [Math.cos(a) * .045, -.02, Math.sin(a) * .045], up, sv, .30 * (.86 + .28 * R()), { pinch: .16, n: [Math.cos(a) * q * .5, 1, Math.sin(a) * q * .5], nk: .95, s0: .58, s1: 1, w0: 0, w1: 1, ph: R(), dr: R() * .92, seg: 1 }); } }
  for (let v = 0; v < K; v++) ib82Def(NAMES[v], s => { if (!leaf16Bake()) return; clump(s, v); leaf16Sort(IB82.M[NAMES[v]], s); }, { sway: .12, H: .3, yaw: true, push: [.10, .45, .24, .35], leaf16: { key: 'grass', base: NAMES[v], lv: 0, rec: null } });

  /* the ground shader's own noise (038 g9h, g9n), so blades and ground agree */
  const fr = x => x - Math.floor(x);
  function gh(x, y) { x = fr(x * .1031); y = fr(y * .1030); const d = x * (y + 33.33) + y * (x + 33.33); x += d; y += d; return fr((x + y) * x); }
  function gn(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = gh(i, j), b = gh(i + 1, j), c = gh(i, j + 1), d = gh(i + 1, j + 1); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }
  const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  /* the ground map as the shader reads it, smoothly from one metre to the next: read by the square, every bare patch ended in straight lines (31 Dec 2026) */
  function even(M, x, z, k) { const X = Math.floor(x - .5), Z = Math.floor(z - .5), u = x - .5 - X, v = z - .5 - Z, i = (X + Z * SX) * 4 + k; return ((M[i] * (1 - u) + M[i + 4] * u) * (1 - v) + (M[i + SX * 4] * (1 - u) + M[i + SX * 4 + 4] * u) * v) / 255; }
  const lean = d => Math.max(0, Math.min(63, Math.round(d / .3 * 24) + 32));
  /* one place in the grid, written into slot o. A place where no grass stands gets no size */
  function put(cx, cz, o) {
    const V = W.V, r0 = hash81(cx, cz, 1601), r1 = hash81(cx, cz, 1602), r2 = hash81(cx, cz, 1603), x = (cx + .06 + .88 * r0) * W.C, z = (cz + .06 + .88 * r1) * W.C, X = Math.floor(x), Z = Math.floor(z); V[o + 4] = V[o + 5] = V[o + 6] = 0; V[o] = x; V[o + 2] = z;
    const w0 = IB82.swept; if (w0 && w0.on && (x - w0.x) * (x - w0.x) + (z - w0.z) * (z - w0.z) < w0.r2) return;   /* ground people have cleared to sit on: at the birthday supper it stood up through the mat and hid the food (28 Dec) */
    if (flat.on) { const a = x - flat.x, c = z - flat.z, l = a * flat.dx + c * flat.dz, q = a * flat.dz - c * flat.dx; if (l * l < flat.l * flat.l && q * q < flat.w * flat.w) return; }   /* a hide spread out on it */
    if (X < 2 || Z < 2 || X > SX - 3 || Z > SZ - 3) return; const g = groundY(X, Z); if (g < SEA + 1) return; const b = world[IDX(X, g, Z)], sod = HH.yard16 && HH.yard16.on && HH.yard16.turf(x, z);   /* the bank against a house is turf, whatever block lies in it */ { const up = get(X, g + 1, Z); if (!sod && (b !== GRASS || up && up !== LEAVES)) return; }   /* a crown's leaf block is never drawn: where one hung low over a slope the grass under it was missing, a bare dark oval (31 Dec 2026) */
    const A = G119.A, B = G119.B; let wet = .5; if (A && B) { const i = (X + Z * SX) * 4; if (A[i] > 90 || A[i + 1] > 90 || A[i + 2] > 110 || A[i + 3] > 110 || B[i] > 110 || B[i + 1] > 120 /* needles lie there (055zzzzzzzzk3) */ || B[i + 2] > 110 || G119.C && G119.C[i + 1] > 60) return; wet = even(B, x, z, 3); }
    if (typeof roadG !== 'undefined' && roadG[X + Z * SX]) return;
    const D = HH.worn16 && HH.worn16.data, worn = typeof worn82 === 'function' ? worn82(x, z) / 255 : 0; const T = HH.rooted16, y = T.at(x, z); if (y !== y) return -1; if (!T.foot('edgeg1160', x, y, z, 1)) return;   /* the ground as it is drawn (055zzzzzs); -1: not drawn yet, ask again */
    const y1 = T.at(x + .3, z), y2 = T.at(x, z + .3); if (y1 !== y1 || y2 !== y2) return; const st = Math.hypot(y1 - y, y2 - y) / .3; if (st > 1.7 || !sod && st > .95 && hash81(cx, cz, 1604) < .8 * ss(.95, 1.7, st)) return;   /* it thins out on a steep face; at one steepness for all it stopped, and every facet of a bank was a bald triangle (31 Dec 2026) */
    const pv = gn(x * .13, z * .13) * .6 + gn(x * .37 + 8, z * .37 + 8) * .4, ny = 1 / Math.sqrt(1 + st * st), rk = B ? even(B, x, z, 0) : 0, sp16 = Math.max(1 - ss(.66, .92, ny), ss(.36, .56, rk)), salt = 1 - ss(3, 15, y - SEA), dry = Math.max(.08, Math.min(.88, ss(.62, .3, wet) * .7 + (G119.dry ?? .3) * (.35 + .7 * (1 - wet)) + .04 + (pv - .5) * .85 + .2 * sp16 + .1 * salt));
    /* bare earth where the shader has it, and where people walk */
    const th = .60 - .20 * sp16 - .06 * salt * (1 - sp16) - .05 * (dry - .35), bare = ss(th, th + .13, gn(x * .61 + 21, z * .61 + 21) * .26 + gn(x * 1.83 + z * .4 + 5, z * 1.83 + x * .4 + 5) * .26 + gn(x * 4.7 + 13, z * 4.7 + 2) * .20 + .14), full = (1 - .9 * bare) * (1 - ss(.10, .42, worn)); if (r2 > full * 1.15) return;
    const grow = .42 + 1.0 * gn(x * .45 + 3, z * .45 + 9), sp = HH.flowers16 && HH.flowers16.short ? HH.flowers16.short(x, z) : 1 /* the little flowers grow where the turf is short (055zzzzzzzzk) */, h = W.h * sp * (.72 + .56 * r1) * grow * (1.12 - .4 * dry) * (.5 + .5 * full) * (1 - .2 * Math.min(1, st)), w = Math.min(1, .15 + .95 * h) /* a low clump is a small one */ * W.w * (.8 + .4 * r0) * (.85 + .15 * full) * (.12 + .88 * sp) /* a short tuft is a small one: only lowered, its cards lay about like combs */, t = W.t * (.82 + .34 * pv), dd = Math.max(0, dry - .25);
    V[o + 1] = y - .014; V[o + 3] = r2 * 97; V[o + 4] = w; V[o + 5] = h; V[o + 6] = w; V[o + 7] = lean(y1 - y) * 64 + lean(y2 - y);   /* how the ground slopes, so the whole foot of a clump lies on it */ V[o + 8] = t * (1 + .34 * dd); V[o + 9] = t * (1 + .14 * dd); V[o + 10] = t * (1 - .06 * dd); V[o + 11] = 0;
  }
  /* a skinned animal's hide spread on the ground lies on the grass, which goes flat under it: where, which way it lies, half its length and half its width.
     Only the places under it are worked out again, a couple of hundred. The grass stands up when the hide has been gone for a while (30 Dec 2026, work sheet 92) */
  const flat = { on: false, x: 0, z: 0, dx: 0, dz: 1, l: 0, w: 0, t: 0 };
  function redo() { if (!W.key || !(W.N > 0)) return; const r = Math.hypot(flat.l, flat.w) + .3, C = W.C, k = W.key, N = W.N; for (let j = Math.floor((flat.z - r) / C); j <= (flat.z + r) / C; j++) for (let i = Math.floor((flat.x - r) / C); i <= (flat.x + r) / C; i++) { const s = mod(i, N) + mod(j, N) * N; if (k[s * 2] === i && k[s * 2 + 1] === j) { put(i, j, s * 12); dirty = true; } } }
  /* the places round x, z are worked out again, if the carpet lies there now */
  W.again = (x, z, r) => { if (!W.key || !(W.N > 0)) return; const C = W.C, k = W.key, N = W.N; for (let j = Math.floor((z - r) / C); j <= (z + r) / C; j++) for (let i = Math.floor((x - r) / C); i <= (x + r) / C; i++) { const s = mod(i, N) + mod(j, N) * N; if (k[s * 2] === i && k[s * 2 + 1] === j) { put(i, j, s * 12); dirty = true; } } };
  function press(x, z, dx, dz, l, w) { const q = Math.hypot(dx, dz) || 1, now = performance.now(), same = flat.on && Math.abs(x - flat.x) + Math.abs(z - flat.z) < .1 && Math.abs(l - flat.l) + Math.abs(w - flat.w) < .12; flat.t = now; if (same) return; if (flat.on) { flat.on = false; redo(); } flat.x = x; flat.z = z; flat.dx = dx / q; flat.dz = dz / q; flat.l = l; flat.w = w; flat.on = true; redo(); }
  function size() { const q = window.EsmaruPerf131?.enabled() ? 0 : S.quality ?? 1, small = q === 0 || typeof iosGpu131 !== 'undefined' && iosGpu131; W.R = q === 0 ? 4.5 : small ? 5.5 : q >= 2 ? 11 : 9; W.C = small ? .27 : .2; const N = Math.ceil(W.R * 2 / W.C) + 4; if (N === W.N) return; W.N = N; W.V = new Float32Array(N * N * 12); W.key = new Int32Array(N * N * 2).fill(1e9); W.full = true; }
  const mod = (a, n) => ((a % n) + n) % n; let ox = 1e9, oz = 1e9, turn = 0, seen = '', dirty = false, swX = 0, swZ = 0;
  /* step the carpet after the lens: only what is new is worked out, a few hundred places a frame at most, and 24 old ones are looked at again so new paths and floors show */
  function follow(x, z) {
    size(); { const w = IB82.swept, sx = w && w.on ? w.x : 0, sz = w && w.on ? w.z : 0; if (sx !== swX || sz !== swZ) { swX = sx; swZ = sz; W.key.fill(1e9); ox = 1e9; W.full = true; } }
    const N = W.N, C = W.C, a = Math.floor(x / C / 3) * 3 + 1 - (N >> 1), b = Math.floor(z / C / 3) * 3 + 1 - (N >> 1), k = W.key, ver = (typeof worldVer !== 'undefined' ? worldVer : 0) + ':' + (HH.worn16 ? HH.worn16.builds : 0); if (ver !== seen) { seen = ver; turn = 0; }
    let left = W.full ? N * N : 700; W.full = false;
    if (a !== ox || b !== oz || W.more) { ox = a; oz = b; W.more = false; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const cx = a + i, cz = b + j, s = mod(cx, N) + mod(cz, N) * N; if (k[s * 2] === cx && k[s * 2 + 1] === cz) continue; if (left-- <= 0) { W.more = true; W.V[s * 12 + 5] = 0; continue; } k[s * 2] = cx; k[s * 2 + 1] = cz; if (put(cx, cz, s * 12) === -1) { k[s * 2 + 1] = 1e9; W.more = true; } dirty = true; } }
    if (flat.on && performance.now() - flat.t > 90000) { flat.on = false; redo(); }
    for (let n = 0; n < 24; n++) { const s = turn = (turn + 1) % (N * N); if (k[s * 2] > 1e8) continue; if (k[s * 2 + 1] > 1e8) continue; const o = s * 12, h = W.V[o + 5], y = W.V[o + 1]; put(k[s * 2], k[s * 2 + 1], o); if (h !== W.V[o + 5] || y !== W.V[o + 1]) dirty = true; }
  }
  const ready = () => W.on && !W.err && LW16.ready && LEAF16.ok && G119.on && !IN.on && !bmOn && (S.quality ?? 1) >= 0;
  /* drawn at the end of the leaf pass, with its program, sheet and light still in hand */
  { const old = leaf16Pass; leaf16Pass = function (pr, leaf) {
    const r = old.apply(this, arguments); if (!leaf || !ready()) return r;
    try {
      follow(camEx, camEz); const u = pr.u, A = pr.a, ext = IB.ext, n = W.N * W.N; if (!W.buf) { W.buf = gl.createBuffer(); dirty = true; }
      gl.bindBuffer(gl.ARRAY_BUFFER, W.buf); if (W.sz !== n) { gl.bufferData(gl.ARRAY_BUFFER, W.V, gl.DYNAMIC_DRAW); W.sz = n; dirty = false; } else if (dirty) { gl.bufferSubData(gl.ARRAY_BUFFER, 0, W.V); W.ups++; dirty = false; }
      W.n = 0; enableAttrs(A.aPos, A.aNor, A.aCol, A.iA, A.iB, A.iC); for (const a of [A.iA, A.iB, A.iC]) ext.vertexAttribDivisorANGLE(a, 1);
      const per = Math.floor(n / K); for (let v = 0; v < K; v++) { const M = ib82Mesh(NAMES[v]); if (!M.leaf16 || M.n0 === undefined) continue; const c = M.n - M.n0; if (c <= 0) continue; leaf16Set(u, true, M, leaf16Rec(NAMES[v], M)); gl.uniform4f(u.uPk9, M.push[0], M.push[1], M.push[2], W.R);
        gl.bindBuffer(gl.ARRAY_BUFFER, M.buf); gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, 36, 0); if (A.aNor !== undefined) gl.vertexAttribPointer(A.aNor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(A.aCol, 3, gl.FLOAT, false, 36, 24);
        const o = v * 48, st = 48 * K; gl.bindBuffer(gl.ARRAY_BUFFER, W.buf); gl.vertexAttribPointer(A.iA, 4, gl.FLOAT, false, st, o); gl.vertexAttribPointer(A.iB, 4, gl.FLOAT, false, st, o + 16); gl.vertexAttribPointer(A.iC, 4, gl.FLOAT, false, st, o + 32);
        ext.drawArraysInstancedANGLE(gl.TRIANGLES, M.n0, c, per); LW16.st.tris += c / 3 * per; W.n += per; }
      for (const a of [A.iA, A.iB, A.iC]) ext.vertexAttribDivisorANGLE(a, 0);
    } catch (e) { W.err = String(e && e.stack || e).slice(0, 500); logErr?.(W.err, 'sward'); }
    return r; }; }
  HH.on('extLoad:after', () => { W.full = true; if (W.key) W.key.fill(1e9); ox = 1e9; }, { id: 'sward16/load', owner: 'claudeA', order: 191200 });
  return { state: W, put, follow, press, flat };
})();
window.SWARD16 = SWARD16;
/* ===================== [SWARD 16] END ===================== */
