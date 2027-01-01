/* ===================== [DEEP DARK 16] BEGIN · owner claude1 · HH.deep16 =====================
   Jessie, 31 Dec 2026: "I want you to work on the caves under the village. Research what would be there [...] and then give it the realism that you gave the village."

   What was wrong under the rock: the sky, the sun and the sea were drawn behind it, so every gap in the rock (its far end, 72 m off; a wall one stood too close to) showed blue sky and the village
   from below; people and things were lit by a sun that is not there; the stream was a sheet of the sea, blue and bright in a place without light, blue under water too, and it ended in teeth.

   What this does
     the dark     where no daylight reaches the eye and no mouth can be seen, there is no sky, no sun and no moon: only what a flame lights. It comes and goes over half a second, as eyes do;
     the stream   is its own water: clear, black where nothing is lit, the bed seen through it near a flame, the lit rock standing on its head in it, running with the tube. It goes in under the rock
                  on both sides, so the waterline is where water and rock really meet. Where the floor drops it falls. The spring's shaft is a rope of falling water and no longer a blue post;
     below it     one sees as far as the flame's light goes in clear water, green-black, and nothing when it is out.
   Research: docs/research/RIVER-TUBE.md. Saves: nothing. Off: ?deep=off. Test: tests/river-tube.cjs
   Performance: the water is made with the rock, chunk by chunk (055zzs calls HH.deep16.water); the mirror is one small picture of the near rock, only while water is near and seen from above; the sea's
   own mirror is not drawn meanwhile. Nothing new per picture. */
HH.deep16 = (() => {
  const M = { on: !/[?&]deep=off/.test(location.search), k: 0, want: 0, err: null, mirror: 0, drawn: 0, level: null, rise: 0, sees: false }; if (!M.on) return M;
  const bad = (w, e) => { if (!M.err) M.err = w + ' ' + String(e && e.stack || e).slice(0, 300); }, R = () => CAVEROCK16, floor = Math.floor;
  const bit = (B, i) => (B[i >> 3] >> (i & 7)) & 1, clear = b => b === AIR || b === WATER;

  /* ---------- how dark: is the eye in the cave, does daylight reach it, does it see a mouth ---------- */
  const inCave = (x, y, z) => { const C = R(), X = floor(x), Y = floor(y), Z = floor(z); if (!C.on || !C.open || !inB(X, Y, Z)) return -1; const i = IDX(X, Y, Z); return bit(C.open, i) || bit(C.near, i) && clear(world[i]) ? i : -1; };
  function mouthSeen(x, y, z) { for (const L of [CAVES16.mouths, CAVES16.skies]) for (const m of L) { if (m.x === undefined) continue; const tx = m.x + .5, ty = (m.f || y) + 1.6, tz = m.z + .5, d = Math.hypot(tx - x, ty - y, tz - z); if (d > 74) continue; let t = 1; for (; t < d; t += .7) { const k = t / d, X = floor(x + (tx - x) * k), Y = floor(y + (ty - y) * k), Z = floor(z + (tz - z) * k); if (!inB(X, Y, Z) || !clear(world[IDX(X, Y, Z)])) break; } if (t >= d) return true; } return false; }
  let last = 0, t0 = 0;
  function look() { const now = performance.now(), dt = Math.min(.1, (now - t0) / 1000); t0 = now; if (now - last > 160) { last = now; let w = 0; try { if (running && !IN.on && !bmOn && !(typeof CAS !== 'undefined' && CAS.on) && typeof CAVES16 !== 'undefined' && CAVES16.on) { let p = inCave(P.x, P.y + 1, P.z); if (p < 0) p = inCave(P.x, P.y + .2, P.z); if (p >= 0 && P.y + 4 < terrainHeights[floor(P.x) + floor(P.z) * SX]) { const d = R().sky.get(p); M.sees = mouthSeen(P.x, P.y + 1.5, P.z); w = M.sees ? d === undefined ? .55 : Math.min(.55, d / 24) : d === undefined ? 1 : Math.min(1, .3 + d / 12); } } } catch (e) { bad('look', e); } M.want = w; }
    M.k += Math.max(-dt * 2.2, Math.min(dt * 2.2, M.want - M.k)); if (M.k < .002) M.k = 0; return M.k; }
  M.look = look; M.inCave = inCave;
  const dim = (a, k) => { if (a) for (let i = 0; i < a.length; i++) a[i] *= k; return a; };
  { const was = skyState; skyState = function () { const s = was.apply(this, arguments), k = M.k; if (k > 0 && s) { const g = 1 - k; dim(s.top, g); dim(s.hor, g); s.lvl *= 1 - .985 * k; s.day += ((P.headWater ? -.4286 : 0) - s.day) * k; if (s.warm) s.warm *= g; } return s; }; }
  { const was = l116State; l116State = function () { const s = was.apply(this, arguments), k = M.k; if (k > 0 && s) { const g = 1 - k; dim(s.C, g); dim(s.F, 1 - .985 * k); dim(s.G, 1 - .985 * k); dim(s.glowC, g); dim(s.fogS, g); s.moonI *= g; s.s += (-1 - s.s) * k; } return s; }; }
  { const was = l116WaterNear; l116WaterNear = function () { return M.k > .6 ? false : was.apply(this, arguments); }; }
  const UW = [.0035, .0085, .0075]; { const was = setFogU; setFogU = function (p, n, f, c) { if (M.k > .5) return P.headWater ? was.call(this, p, .3, 7.5, UW) : was.call(this, p, 7, 34, BLACK); return was.apply(this, arguments); }; } const BLACK = [.004, .0035, .0035];
  /* fires and lamps of the village above do not shine through sixteen metres of rock */
  HH.on('light116:lights', list => { if (M.k > .5 && list && list.length) { let n = 0; for (let i = 0; i < list.length; i++) { const l = list[i], X = floor(l.x), Z = floor(l.z); if (inB(X, 1, Z) && l.y < terrainHeights[X + Z * SX] - 1) list[n++] = l; } list.length = n; } return list; }, { id: 'claude1/deep16-lights', owner: 'claude1', order: 99490 });
  const RAW = M.raw = { on: false, pl: new Float32Array(32), pc: new Float32Array(32) }, TUNE = M.tune = [1.42, 1.72, 2.45, 3];
  /* the eye gets used to a flame: after a minute in the dark it no longer looks orange. For everything at once, so that hands, bones and rock stand in one light */
  { const was = l116Lights; l116Lights = function () { const r = was.apply(this, arguments), k = M.k * .36; if (k > .01) { const C = L116.pc, n = L116.np; for (let i = 0; i < n; i++) { const o = i * 4, g = C[o] * .35 + C[o + 1] * .5 + C[o + 2] * .15; C[o] += (g - C[o]) * k; C[o + 1] += (g - C[o + 1]) * k; C[o + 2] += (g - C[o + 2]) * k; }
      /* the rock has its own way with a light (055zzs, far and with a film's shoulder) and is given this one (RAW). Whatever else stands in the dark, stones, hides, jars, bones, hands, people, is lit by the light of the day's world, which is for open ground: there a torch is yellower and dies sooner. TUNE brings the two
         together, by eye, a wall of stones against the rock behind it: [red, green, blue, how far]. One place for everything: a correction in the colour of each thing made the surface forget what it is made of (055zzzzzzzzf goes by the hue) */
      RAW.pl.set(L116.pl.subarray(0, 32)); RAW.pc.set(C.subarray(0, 32)); const q = M.k; for (let i = 0; i < n; i++) { const o = i * 4; for (let j = 0; j < 3; j++) C[o + j] *= 1 + (TUNE[j] - 1) * q; L116.pl[o + 3] *= 1 + (TUNE[3] - 1) * q; } RAW.on = true; } else RAW.on = false; return r; }; }
  { let was = -1; HH.on('tick:after', () => { const w = M.k > .5 ? 1 : 0; if (w !== was) { was = w; const u = document.getElementById('under'); if (u) u.style.opacity = w ? '0' : ''; } }, { id: 'claude1/deep16-veil', owner: 'claude1', order: 160930 }); }
  { const was = render; render = function () { if (!(typeof L116 !== 'undefined' && L116.refl)) look(); return was.apply(this, arguments); }; }

  /* ---------- a body stops where the rock is seen, not where its blocks end, and the feet stand on what is seen ---------- */
  M.foot = 0; M.duck = 0; M.pushed = 0;
  /* where the roof comes down she bows her head: looked for from the eye downward, a hand at a time */
  let lx = 0, ly = 0, lz = 0, lv = 0; function low() { if (M.k < .3 || P.flying || P.dead) return 0; const d = (P.x - lx) ** 2 + (P.y - ly) ** 2 + (P.z - lz) ** 2; if (d < .0025) return lv; lx = P.x; ly = P.y; lz = P.z; const C = R(), e = P.y + M.foot + (P.eye || 1.62) + .12; for (lv = 0; lv < .95; lv += .11) if (C.field(P.x, e - lv, P.z) < .40) break; return lv; }
  let fx = 0, fz = 0, fwant = 0, fn = 0;
  function press(C, y, rim) { const s = C.field(P.x, y, P.z); if (s < rim) return; const e = .2, gx = C.field(P.x + e, y, P.z) - C.field(P.x - e, y, P.z), gz = C.field(P.x, y, P.z + e) - C.field(P.x, y, P.z - e), g = Math.hypot(gx, gz) / (2 * e); if (g < .08) return; const m = Math.min(.16, (s - rim) / g), l = Math.hypot(gx, gz), nx = P.x - gx / l * m, nz = P.z - gz / l * m;
    if (bodyBlocked111(nx, P.y + .05, nz, .16, 1.5) && !bodyBlocked111(P.x, P.y + .05, P.z, .16, 1.5)) return; P.x = nx; P.z = nz; const v = (P.vx * gx + P.vz * gz) / l; if (v > 0) { P.vx -= gx / l * v; P.vz -= gz / l * v; } M.pushed++; }
  { const was = updatePlayer; updatePlayer = function (dt) { const r = was.apply(this, arguments); try { if (M.k > .3 && !P.flying && !P.dead) { const C = R(); if (inCave(P.x, P.y + 1, P.z) >= 0) { press(C, P.y + .75, .36); press(C, P.y + 1.55, .34); }
          if (P.onGround && ((P.x - fx) ** 2 + (P.z - fz) ** 2 > .004 || ++fn > 20)) { fx = P.x; fz = P.z; fn = 0; const h = C.floorAt(P.x, P.y, P.z); fwant = h == null ? 0 : Math.max(-.42, Math.min(.3, h - P.y)); } else if (!P.onGround) fwant = 0; } else fwant = 0; M.foot += (fwant - M.foot) * Math.min(1, (dt || .016) * 11); M.duck += (low() - M.duck) * Math.min(1, (dt || .016) * 9); } catch (e) { bad('body', e); } return r; }; }
  { const was = feetVis; feetVis = function () { return was.apply(this, arguments) + (M.k > .3 ? M.foot - M.duck : 0); }; }

  /* ---------- the swimmer and the breath go by the stream's own surface: no tide reaches it ---------- */
  M.top = (X, Z, y) => { if (!inB(X, 1, Z)) return null; let Y = Math.min(SY - 2, floor(y)); for (let n = 0; n < 6 && Y > 0; n++, Y--) if (world[IDX(X, Y, Z)] === WATER) { while (Y < SY - 1 && world[IDX(X, Y + 1, Z)] === WATER) Y++; return Y; } return null; };
  { const was = sw119Surface; sw119Surface = function (x, y, z) { const s = was.apply(this, arguments); if (s == null) return s; try { const i = inCave(x, Math.min(y, s - .3), z); if (i >= 0 && HH.oneSea16 && HH.oneSea16.on) { const t = tideOff1125(); if (t === t) return s - t; } } catch (e) { bad('surface', e); } return s; }; }

  /* ---------- the sea's sheet is left off the cave's water ---------- */
  { const was = meshChunk; meshChunk = function () { const r = was.apply(this, arguments); try { const C = R(), V = r && r.WV; if (V && r.WI && r.WI.length && C.on && C.open && typeof CAVES16 !== 'undefined' && CAVES16.on) { const I = r.WI, keep = []; for (let q = 0; q + 5 < I.length; q += 6) { const o = I[q] * 8, cx = (V[o] + V[o + 16]) / 2, cy = (V[o + 1] + V[o + 17]) / 2, cz = (V[o + 2] + V[o + 18]) / 2; let mine = false;
            for (let s = 0; s < 6 && !mine; s++) { const X = floor(cx + D6[s][0] * .3), Y = floor(cy + D6[s][1] * .3), Z = floor(cz + D6[s][2] * .3); if (inB(X, Y, Z)) { const i = IDX(X, Y, Z); if (bit(C.open, i) && world[i] === WATER) mine = true; } } if (!mine) for (let k = 0; k < 6; k++) keep.push(I[q + k]); }
          r.WI = keep; } } catch (e) { bad('sheet', e); } return r; }; }
  const D6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

  /* the spring's shaft is water from top to bottom, as it was carved: earth that a later step let fall into it is taken out again */
  M.clean = () => { const Q = CAVES16.spring, W = typeof TC112 !== 'undefined' && TC112.snap && TC112.snap.w; if (!Q || !W) return 0; let n = 0; for (let y = Q.y0; y < SEA; y++) for (let a = Q.x - 1; a <= Q.x; a++) for (let c = Q.z - 1; c <= Q.z; c++) { const i = IDX(a, y, c); if (W[i] === WATER && world[i] !== WATER && world[i] !== AIR) { setBlock(a, y, c, WATER, false); n++; } } return n; };
  let cleaned = -1;
  /* ---------- the stream, made with each piece of rock (055zzs) ---------- */
  const flow = (x, z, o) => { const L = CAVES16.river && CAVES16.river.path; o[0] = 0; o[1] = 0; if (!L) return o; let b = 1e9; for (let i = 0; i + 1 < L.length; i++) { const ax = L[i][0] + .5, az = L[i][1] + .5, dx = L[i + 1][0] + .5 - ax, dz = L[i + 1][1] + .5 - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), d = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2; if (d < b) { b = d; const l = Math.sqrt(l2); o[0] = dx / l; o[1] = dz / l; } } return o; };
  M.water = function (K, x0, z0, y0, y1) {   /* x, y, z, which way it runs (2), how far from the bank (0..1), how much it falls (0 still, 1 falling), a length along the fall */
    if (cleaned !== CAVES16.gen && running) { cleaned = CAVES16.gen; try { M.cleaned = M.clean(); } catch (e) { bad('shaft', e); } }
    const C = R(), W = CH + 4, T = new Int16Array(W * W).fill(-1), at = (x, z) => T[x - x0 + 2 + (z - z0 + 2) * W], out = [], I = [], f = [0, 0]; let any = false;
    for (let z = z0 - 2; z < z0 + CH + 2; z++) for (let x = x0 - 2; x < x0 + CH + 2; x++) { if (!inB(x, 1, z)) continue; for (let y = Math.min(SY - 2, y1); y >= Math.max(1, y0 - 1); y--) { const i = IDX(x, y, z); if (world[i] === WATER && bit(C.open, i) && world[i + SX * SZ] === AIR) { let n = 0; for (let q = y; q > 0 && world[IDX(x, q, z)] === WATER; q--) n++; if (n > 5) continue; /* the spring's shaft */ T[x - x0 + 2 + (z - z0 + 2) * W] = y; any = true; break; } } }
    K.wl = T; if (any) {
      const lev = (x, z) => { let m = at(x, z); if (m >= 0) return m; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (x + dx < x0 - 2 || z + dz < z0 - 2 || x + dx >= x0 + CH + 2 || z + dz >= z0 + CH + 2) continue; const q = at(x + dx, z + dz); if (q > m) m = q; } return m; };
      for (let z = z0; z < z0 + CH; z++) for (let x = x0; x < x0 + CH; x++) { const l = lev(x, z); if (l < 0) continue; if (at(x, z) < 0 && clear(world[IDX(x, l, z)]) && at(x, z) !== l && world[IDX(x, l, z)] === AIR && world[IDX(x, l - 1, z)] === AIR) continue; const b = out.length / 8;
        for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { let n = 0; for (let e = -1; e <= 0; e++) for (let g = -1; g <= 0; g++) if (at(x + a + e, z + c + g) === l) n++; flow(x + a, z + c, f); out.push(x + a, l + .88, z + c, f[0], f[1], n / 4, 0, 0); } I.push(b, b + 1, b + 2, b, b + 2, b + 3);
        /* where the next water lies lower, it runs over the edge and falls */
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = x + dx < x0 - 2 || x + dx >= x0 + CH + 2 || z + dz < z0 - 2 || z + dz >= z0 + CH + 2 ? -1 : at(x + dx, z + dz); if (m < 0 || m >= l || at(x, z) < 0) continue; const H = l - m, ex = x + .5 + dx * .5, ez = z + .5 + dz * .5, sx = -dz * .5, sz = dx * .5, N = 6, b2 = out.length / 8;
          for (let k = 0; k <= N; k++) { const t = k / N, o = .62 * Math.sqrt(H) * t, y = l + .88 - H * t * t; for (const s of [-1, 1]) out.push(ex + dx * o + sx * s, y + .012, ez + dz * o + sz * s, dx, dz, 1, Math.min(1, t * 1.6 + .15), t * H); } for (let k = 0; k < N; k++) { const a = b2 + k * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } } } }
    { const Q = CAVES16.spring; if (Q && Q.x >= x0 && Q.x < x0 + CH && Q.z >= z0 && Q.z < z0 + CH) {   /* the spring's shaft: a rope of water that twists and frays as it falls */
        let foot = Q.y0; { const l = at(Q.x + 2, Q.z) >= 0 ? at(Q.x + 2, Q.z) : at(Q.x, Q.z + 2) >= 0 ? at(Q.x, Q.z + 2) : at(Q.x - 2, Q.z); if (l >= 0) foot = l; } const S = 14, N = 12, top = Q.y1, H = top - foot, b = out.length / 8;
        for (let k = 0; k <= N; k++) { const t = k / N, y = top + .3 - H * t; for (let s = 0; s <= S; s++) { const a = s / S * 6.2832, r = (.34 + .20 * t + .10 * Math.sin(a * 2 + t * 5) + .06 * Math.sin(a * 5 - t * 9)); out.push(Q.x + Math.cos(a) * r, y, Q.z + Math.sin(a) * r, Math.cos(a), Math.sin(a), 1, 1, t * H); } } for (let k = 0; k < N; k++) for (let s = 0; s < S; s++) { const a = b + k * (S + 1) + s; I.push(a, a + 1, a + S + 2, a, a + S + 2, a + S + 1); } } }
    if (!I.length) { K.wn = 0; return; } const m = K.wb || (K.wb = { vb: gl.createBuffer(), ib: gl.createBuffer() }); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); K.wn = I.length; };
  /* how high the water stands beside a point of rock (or -99): the rock is dark and slick there, and pale where the water stood */
  M.levelNear = (x, z) => { const L = CAVES16.river && CAVES16.river.path; if (!L) return -99; let b = 256, f = -99; for (let i = 0; i < L.length; i++) { const d = (L[i][0] - x) ** 2 + (L[i][1] - z) ** 2; if (d < b) { b = d; f = L[i][2] + .88; } } return f; };   /* farther off: the nearest stretch of the stream, within sixteen metres */
  M.levelBy = (K, x0, z0, x, z) => { const T = K.wl; if (!T) return -99; const W = CH + 4, X = floor(x) - x0 + 2, Z = floor(z) - z0 + 2; let m = -1; for (let d = -2; d <= 2; d++) for (let e = -2; e <= 2; e++) { const a = X + e, b = Z + d; if (a < 0 || b < 0 || a >= W || b >= W) continue; const v = T[a + b * W]; if (v > m) m = v; } return m < 0 ? -99 : m + .88; };

  /* ---------- the mirror: the near rock once more, on its head, in a small picture ---------- */
  let fb = null, tex = null, rb = null, FW = 0, FH = 0, has = false; const RV = new Float32Array(16);
  function near() { const C = R(); let b = null, bd = 34; for (const K of C.list) if (K.wn && K.d !== undefined && K.d < bd && frusBox(K.cx * CH, K.y0 - 2, K.cz * CH, K.cx * CH + CH, K.y1 + 2, K.cz * CH + CH)) { bd = K.d; b = K; } return b; }
  function levelHere(K) { const T = K.wl, W = CH + 4, x0 = K.cx * CH, z0 = K.cz * CH; let best = -1, bd = 1e9; for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { const v = T[x + z * W]; if (v < 0) continue; const d = (x + x0 - 1.5 - camEx) ** 2 + (z + z0 - 1.5 - camEz) ** 2 + (v > camEy ? 400 : 0); if (d < bd) { bd = d; best = v; } } return best < 0 ? null : best + .88; }
  M.reflect = function (draw) { has = false; try { if (!M.on || (S.quality ?? 1) === 0 || typeof L116 !== 'undefined' && L116.refl || P.headWater) return; const K = near(); if (!K) return; const l = levelHere(K); if (l == null || camEy < l + .05) return; M.level = l; const w = Math.max(64, cv.width >> 1), h = Math.max(64, cv.height >> 1), was = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT);
      if (!fb) { fb = gl.createFramebuffer(); tex = gl.createTexture(); rb = gl.createRenderbuffer(); } gl.activeTexture(gl.TEXTURE5); if (FW !== w || FH !== h) { FW = w; FH = h; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); }
      gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      RV.set(mVP); for (let i = 0; i < 4; i++) { RV[12 + i] += 2 * l * mVP[4 + i]; RV[4 + i] = -mVP[4 + i]; } try { draw(RV, l); if (M.also) M.also(RV, l); has = true; M.mirror++; } finally { gl.bindFramebuffer(gl.FRAMEBUFFER, was); gl.viewport(vp[0], vp[1], vp[2], vp[3]); } } catch (e) { bad('mirror', e); } };

  /* ---------- drawing it, after everything solid ---------- */
  M.pr = null; const prog = () => M.pr || (M.pr = mkProg(`attribute vec3 aPos;attribute vec4 aFl;attribute float aAl;uniform mat4 uVP;varying highp vec3 vP;varying vec4 vF;varying float vA;varying highp vec4 vQ;void main(){vP=aPos;vF=aFl;vA=aAl;vQ=uVP*vec4(aPos,1.);gl_Position=vQ;}`,
`precision highp float;/* nolight116: the cave's water is lit here */
uniform sampler2D uRock,uMir;uniform vec3 uCam,uDay;uniform vec4 uPL[8],uPC[8];uniform vec4 uRg[6];uniform float uNL,uT,uHas,uLv,uUnd;varying highp vec3 vP;varying vec4 vF;varying float vA;varying highp vec4 vQ;
vec2 sl(vec2 p,float k){float e=1./256.;vec2 u=p*k;float a=texture2D(uRock,u).g;return vec2(texture2D(uRock,u+vec2(e*2.,0.)).g-a,texture2D(uRock,u+vec2(0.,e*2.)).g-a);}
void main(){vec3 V=uCam-vP;float D=length(V);V/=D;vec2 f=vF.xy;float fall=vF.w;vec3 L=vec3(0.);
if(fall>.01){/* falling: white where it is torn, clear where it is whole */
float side=dot(vP.xz,vec2(-f.y,f.x));float a=texture2D(uRock,vec2(side*.9+vP.x*.2,vA*.10-uT*.62)).g,b=texture2D(uRock,vec2(side*2.3+.3,vA*.22-uT*1.35)).g,c=texture2D(uRock,vec2(side*.5,vA*.05-uT*.9)).b;float torn=smoothstep(.42,.80,a*.55+b*.45+.22*c*fall);
for(int i=0;i<8;i++){if(float(i)>=uNL)break;vec3 d=uPL[i].xyz-vP;float r=length(d),q=clamp(1.-r/(uPL[i].w*2.6),0.,1.);L+=uPC[i].rgb*q*2.1/(1.+.28*r*r);}
float al=fall*(.01+.55*torn*torn);vec3 col=sqrt(L*.34+uDay*.1)*(.30+.90*torn);float fo=smoothstep(34.,12.,D);gl_FragColor=vec4(col*al*fo,al*fo);return;}
vec2 run=vP.xz-f*uT*.34;vec2 n=sl(run,.13)*.9+sl(run*mat2(.8,.6,-.6,.8)-f*uT*.21,.41)*.55+sl(vP.xz*mat2(.6,-.8,.8,.6)+uT*.05,.95)*.22;n*=mix(1.7,1.,vF.z);
for(int i=0;i<6;i++){vec2 d=vP.xz-uRg[i].xy;float r=length(d),t=uRg[i].z,w=uRg[i].w;if(w>.0){float x=(r-t*.55)*17.;n+=d/max(r,.03)*sin(x)*exp(-x*x*.05)*w*.10/(1.+r*1.5);}}
vec3 N=normalize(vec3(-n.x*1.15,1.,-n.y*1.15));float under=uUnd;if(under>.5)N=-N;float nv=max(dot(N,V),.02);float F=.025+.975*pow(1.-nv,4.4);
vec2 sc=vQ.xy/vQ.w*.5+.5+vec2(n.x,n.y)*(.05+.16/(1.+D*.4));vec3 re=uHas>.5&&abs(vP.y-uLv)<.1?texture2D(uMir,clamp(sc,.002,.998)).rgb:vec3(-1.);
vec3 sp=vec3(0.),near=vec3(0.);for(int i=0;i<8;i++){if(float(i)>=uNL)break;vec3 d=uPL[i].xyz-vP;float r=length(d),q=clamp(1.-r/(uPL[i].w*2.6),0.,1.);vec3 l=d/r,c=uPC[i].rgb*q*2.1/(1.+.10*r*r);sp+=c*pow(max(dot(N,normalize(l+V)),0.),380.)*7.;near+=c*max(l.y,0.);}
/* all of this is laid over a picture that is already a film's (055zzs): a share of light counts there as its root */
float thick=mix(.10,1.,vF.z),pass=exp(-thick*.55/nv);vec3 body=sqrt(vec3(.0030,.0050,.0042)*(near+uDay));sp=sqrt(sp*.5);
if(under>.5){float al=mix(.25,.96,smoothstep(.45,.75,1.-nv));gl_FragColor=vec4(body*.6*al+sp*.2,al);return;}
if(re.r<0.)re=sqrt(vec3(.055,.045,.036)*near);float Fr=sqrt(F);float keep=sqrt((1.-F)*pass);vec3 col=re*Fr*.94+sp*.6+body*(1.-keep)+uDay*F*.5;float al=1.-keep*(1.-.45*Fr);float fo=smoothstep(34.,14.,D);gl_FragColor=vec4(col*fo,mix(1.,al,fo));}`));
  const RG = new Float32Array(24); let rn = 0, nextDrop = 0;
  M.ring = (x, z, w = 1) => { const o = (rn++ % 6) * 4; RG[o] = x; RG[o + 1] = z; RG[o + 2] = 0; RG[o + 3] = w; };
  function rings(now, dt) { for (let i = 0; i < 6; i++) if (RG[i * 4 + 3] > 0) { RG[i * 4 + 2] += dt; RG[i * 4 + 3] = Math.max(0, RG[i * 4 + 3] - dt * .55); } }
  let was = 0;
  { const old = drawBPOverlay; drawBPOverlay = function () { try { if (!bmOn && !(typeof L116 !== 'undefined' && L116.refl)) paint(); } catch (e) { bad('water', e); } return old.apply(this, arguments); }; }
  function paint() { const C = R(); M.drawn = 0; if (!C.on || !C.tex) return; let any = false; for (const K of C.list) if (K.wn && K.d < 46) { any = true; break; } if (!any) return; const p = prog(), now = performance.now(), dt = Math.min(.1, (now - was) / 1000); was = now; rings(now, dt); gl.useProgram(p.p); enableAttrs(p.a.aPos, p.a.aFl, p.a.aAl); gl.uniformMatrix4fv(p.u.uVP, false, mVP); gl.uniform3f(p.u.uCam, camEx, camEy, camEz);
    gl.uniform4fv(p.u['uPL[0]'], C.PL); gl.uniform4fv(p.u['uPC[0]'], C.PC); gl.uniform4fv(p.u['uRg[0]'], RG); gl.uniform1f(p.u.uNL, C.lights); gl.uniform1f(p.u.uT, now / 1000 % 600); gl.uniform1f(p.u.uHas, has ? 1 : 0); gl.uniform1f(p.u.uLv, M.level == null ? -9 : M.level); gl.uniform1f(p.u.uUnd, P.headWater ? 1 : 0); const d = 0; gl.uniform3f(p.u.uDay, d, d, d);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, C.tex); gl.uniform1i(p.u.uRock, 5); gl.activeTexture(gl.TEXTURE6); const six = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, has ? tex : C.tex); gl.uniform1i(p.u.uMir, 6); gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    for (const K of C.list) { if (!K.wn || K.d > 46) continue; gl.bindBuffer(gl.ARRAY_BUFFER, K.wb.vb); gl.vertexAttribPointer(p.a.aPos, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(p.a.aFl, 4, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(p.a.aAl, 1, gl.FLOAT, false, 32, 28); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, K.wb.ib); gl.drawElements(gl.TRIANGLES, K.wn, gl.UNSIGNED_SHORT, 0); M.drawn++; }
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, six); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
  return M;
})();
/* ===================== [DEEP DARK 16] END ===================== */
