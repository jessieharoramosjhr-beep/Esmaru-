/* ===================== CAVEROCK16: the lava tubes' rock, drawn as rock and not as blocks (owner claude1) =====================
   Jessie (16 Dec): "Try to get as close as you can to the photos I provided, the blocky caves is unacceptable". The art brief's
   never list says the same ("Not blocky, voxel, Minecraft"). The tubes carved by CAVES16 (055zzr) stay blocks underneath,
   for walking, digging and saves. What is drawn is a rock shell fitted over the inside of the carved space.
   What the photos show (Jessie's twelve lava-tube photos, docs/CAVES.md; Cueva del Viento):
     - round and oval tubes, walls that flow, horizontal flow lines and ledges where the lava stood at a level for a while;
     - roofs crusted with small lava drips ("shark teeth"), dark rock with a grey-white mineral crust on the tips;
     - floors rough and ropy, golden-brown; patches of rust-orange and ochre where the rock oxidised;
     - glazed walls that shine in a lamp's light, and a black that swallows everything past the light.
   How it is drawn (cheap illusions, CLAUDE.md §5):
     - Shape: the solid/open blocks are blurred and pushed by smooth noise, then a surface is fitted at half-block spacing
       (surface nets). Built once per 16×16 chunk when the player comes within reach, a little in every picture (below), and
       rebuilt only when that chunk's blocks change. Static buffers; nothing is allocated per frame.
     - Drips: small cones baked into the same buffer under the roof.
     - Detail: the fragment shader adds the knobbly crust, the ropy floor and the crevice darkness from the position alone
       (no textures), and lights it with the shared lights (L116: torches, fires, lamps) at full strength underground, a
       cold grey-blue from the nearest mouth or skylight by day, and black fog beyond the light.
     - The block faces that look into the carved space are left out of the chunk meshes (meshChunk is wrapped), so no
       block edge shows through. Faces of anything placed later, and of rock dug out of the walls, are still drawn.
   Research: docs/CAVES.md (Jessie's photos, Cueva del Viento), docs/CAVES-PLAN.md (the art brief's standards). */
const CAVEROCK16 = (() => {
  const api = { on: false, gen: -1, keys: new Map(), list: [], built: 0, tris: 0, ms: 0, dropped: 0, quads: 0, err: '', open: null, near: null, sky: null, prog: null, lights: 0 };
  const err = (w, e) => { api.err = w + ': ' + (e && e.message || e); try { logErr('caverock16 ' + api.err, 'caverock16'); } catch (_) {} };
  const sm = t => t * t * (3 - 2 * t), clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, ss = (a, b, v) => sm(clamp01((v - a) / (b - a)));
  const hi = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683) ^ Math.imul((SEED | 0) ^ 0x6ca7e, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function vn(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = sm(x - X), fy = sm(y - Y), fz = sm(z - Z);
    const a = hi(X, Y, Z), b = hi(X + 1, Y, Z), c = hi(X, Y + 1, Z), d = hi(X + 1, Y + 1, Z), e = hi(X, Y, Z + 1), f = hi(X + 1, Y, Z + 1), g = hi(X, Y + 1, Z + 1), h = hi(X + 1, Y + 1, Z + 1);
    const x1 = a + (b - a) * fx, x2 = c + (d - c) * fx, x3 = e + (f - e) * fx, x4 = g + (h - g) * fx, y1 = x1 + (x2 - x1) * fy, y2 = x3 + (x4 - x3) * fy; return y1 + (y2 - y1) * fz; }
  const bit = (B, i) => (B[i >> 3] >> (i & 7)) & 1, setBit = (B, i) => { B[i >> 3] |= 1 << (i & 7); };
  const isOpenB = b => b === AIR || b === WATER;
  /* rock as the island made it: unchanged since generation (054i's snapshot, which the carve also writes into), so every
     kind of natural block counts and anything placed later is still drawn */
  const natural = i => { const b = world[i]; if (!b || b === WATER) return false; try { const S = typeof TC112 !== 'undefined' && TC112.snap; if (S && S.w) { if (S.w[i] === b) return true; if (!NATB.has(b) || !api.open || bit(api.open, i)) return false; const y = (i / (SX * SZ)) | 0; return y < terrainHeights[i - y * SX * SZ] - 2; } } catch (_) {} return NATB.has(b); };   /* a pocket beside the tube that was filled with rock after the snapshot is rock too: two of its faces stood in the hall as a pale square (1 Jan 2027). What somebody sets down in the cave itself is still drawn as a block */

  /* ---------- the cave's open cells, the cells beside them, and how far daylight reaches in ---------- */
  function prep() {
    const C = typeof CAVES16 !== 'undefined' ? CAVES16 : null;
    const OS = C && (C.openAll || C.open); if (!C || !C.on || !OS || !OS.size) { if (api.on) drop(); return false; }
    if (api.gen === C.gen) return true;
    drop(); const N = SX * SY * SZ, open = new Uint8Array((N + 7) >> 3), near = new Uint8Array((N + 7) >> 3), keys = new Map();
    for (const i of OS) setBit(open, i);
    for (const i of OS) { const y = (i / (SX * SZ)) | 0, r = i - y * SX * SZ, z = (r / SX) | 0, x = r - z * SX;
      for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy, c = z + dz; if (!inB(a, b, c)) continue; setBit(near, IDX(a, b, c));
        const k = Math.floor(a / CH) + Math.floor(c / CH) * NCX; let K = keys.get(k); if (!K) { K = { k, cx: Math.floor(a / CH), cz: Math.floor(c / CH), y0: b, y1: b, buf: null, n: 0, dirty: true, idx32: false }; keys.set(k, K); } if (b < K.y0) K.y0 = b; if (b > K.y1) K.y1 = b; } }
    /* daylight: from every open cell that touches the outside air (a mouth, a skylight), walked through the open cells */
    const sky = new Map(), q = [];
    for (const i of OS) { const y = (i / (SX * SZ)) | 0, r = i - y * SX * SZ, z = (r / SX) | 0, x = r - z * SX;
      for (const [dx, dy, dz] of D6) { const a = x + dx, b = y + dy, c = z + dz; if (!inB(a, b, c)) continue; const j = IDX(a, b, c); if (!bit(open, j) && isOpenB(world[j]) && b >= terrainHeights[a + c * SX]) { sky.set(i, 0); q.push(i); break; } } }
    for (let h = 0; h < q.length; h++) { const i = q[h], d = sky.get(i); if (d >= 24) continue; const y = (i / (SX * SZ)) | 0, r = i - y * SX * SZ, z = (r / SX) | 0, x = r - z * SX;
      for (const [dx, dy, dz] of D6) { const a = x + dx, b = y + dy, c = z + dz; if (!inB(a, b, c)) continue; const j = IDX(a, b, c); if (!bit(open, j) || sky.has(j)) continue; sky.set(j, d + 1); q.push(j); } }
    api.open = open; api.near = near; api.sky = sky; api.keys = keys; api.list = [...keys.values()]; api.gen = C.gen; api.on = true; if (!running && !api.tex) try { rockTex(); pictures(); for (const m of C.mouths) api.inward(m.x + .5, m.f + 1, m.z + .5); } catch (_) {} return true;   /* behind the loading screen nobody waits for the texture */
  }
  const D6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  function drop() { api.stop?.(); for (const K of api.list) if (K.buf) { try { gl.deleteBuffer(K.buf.vb); gl.deleteBuffer(K.buf.ib); if (K.wb) { gl.deleteBuffer(K.wb.vb); gl.deleteBuffer(K.wb.ib); } } catch (_) {} } api.keys = new Map(); api.list = []; api.open = api.near = api.sky = null; api.on = false; api.gen = -1; api.built = 0; api.tris = 0; }

  /* ---------- the colour of the rock where it is (baked into the vertices) ---------- */
  /* since 1 Jan 2027 the rock's own colour lies in a picture (tools/caves/lining.py); this only leans it, metre by metre: grey, violet-grey glaze, ochre, rust, and the brown silt of a floor */
  function colAt(x, y, z, nx, ny, nz, skyK, out, o) {
    const r1 = vn(x * .13, y * .16, z * .13), r2 = vn(x * .41 + 11, y * .45, z * .41 + 5), r3 = vn(x * .21 + 31, y * .5, z * .21 + 17), band = Math.sin(y * 2.2 + r1 * 5);
    let r = .92, g = .90, b = .88;
    const mix = (cr, cg, cb, t) => { r += (cr - r) * t; g += (cg - g) * t; b += (cb - b) * t; };
    mix(.80, .74, .84, ss(.45, .8, r3) * .8);                                            /* violet-grey glaze */
    mix(1.45, 1.18, .80, ss(.52, .82, r2) * .75);                                         /* ochre */
    mix(1.40, .80, .55, ss(.62, .85, r1) * .7);                                           /* rust */
    const wallK = 1 - Math.abs(ny), floorK = ss(.4, .8, ny), roofK = ss(.3, .7, -ny);
    if (band > 0) mix(1.30, 1.12, .90, wallK * ss(.6, .95, band) * .35); else mix(.62, .54, .52, wallK * ss(.6, .95, -band) * .45);   /* the levels the lava stood at */
    mix(.86, .74, .62, floorK * (.45 + .4 * r2)); mix(.70, .66, .68, roofK * .5);
    mix(1.5, 1.55, 1.45, skyK * .3);                                                      /* pale lichen where light reaches */
    out[o] = r * .5; out[o + 1] = g * .5; out[o + 2] = b * .5;
  }

  /* the spring's shaft is two blocks wide: the blur would close it, so its throat is kept open */
  const throat = (px, py, pz) => { const s = CAVES16.spring; let t = 0; if (s && py >= s.y0 + 2) { const dx = px - s.x, dz = pz - s.z, d = dx * dx + dz * dz; if (d <= 3.2) t = .17 * (1 - d / 3.2); }
    /* the hole in the hall's roof: two skins meet there, this lining below and the island's own rock above (055zzzzzk). A metre and a half under the rim this one starts to draw back into the rock and the other comes forward, so they cross all round and nothing gapes between them. Not deeper: what the island draws below the level of the sea is tinted like the sea */
    const H = CAVES16.hall && CAVES16.hall.hole; if (H && py > H.y - 1.8) { const dx = px - H.x, dz = pz - H.z, d = Math.sqrt(dx * dx + dz * dz); if (d < 4) t += .5 * ss(H.y - 1.8, H.y - .7, py) * (1 - ss(2.6, 4, d)); } return t; };
  /* At a mouth there are two skins: the cliff's own (055zzzzzk) and this one. They lay in the same place and cut through each other in rags, and this one hung out over the lip like a collar (1 Jan 2027). Now this one draws back into
     the rock outside the lip, the cliff's draws back behind it inside, and they meet along one line a good metre in.
     How far in a place is (inward): steps through the open blocks from where the sky stands over one, smoothed; 0 outside, .5 at the lip. Measured along the way in, as at first, it was wrong wherever the cliff steps back over the mouth: both
     skins had drawn back there, and between them stood the black back of this one, cut off at the blocks' edges. null: no mouth near */
  let inG = null, inK = null; const IW = 23, IH = 20;
  function inGrid(m) {
    const X0 = m.x - 11, Y0 = m.f - 5, Z0 = m.z - 11, n = IW * IW * IH, D = new Float32Array(n).fill(99), op = new Uint8Array(n), q = (x, y, z) => x + IW * (z + IW * y);
    for (let z = 0; z < IW; z++) for (let x = 0; x < IW; x++) { const X = X0 + x, Z = Z0 + z; if (!inB(X, 1, Z)) { for (let y = 0; y < IH; y++) D[q(x, y, z)] = 0, op[q(x, y, z)] = 1; continue; } let sky = true; for (let Y = SY - 1; Y >= Y0 && Y > 0; Y--) { const b = world[IDX(X, Y, Z)], o = isOpenB(b); if (!o && (typeof TC_GROUND112 === 'undefined' || TC_GROUND112.has(b))) sky = false; /* a crown over the mouth is no roof */ const y = Y - Y0; if (y < IH && o) { const i = q(x, y, z); op[i] = 1; if (sky) D[i] = 0; } } }
    for (let more = true, t = 0; more && t < 12; t++) { more = false; for (let e = 0; e < n; e++) { const i = t & 1 ? n - 1 - e : e; if (!op[i]) continue; const y = Math.floor(i / (IW * IW)), z = Math.floor(i / IW) % IW, x = i % IW; let b = D[i]; if (!b) continue; for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { const a = x + dx, c = y + dy, d = z + dz; if (a < 0 || c < 0 || d < 0 || a >= IW || c >= IH || d >= IW) continue; const v = D[q(a, c, d)] + Math.sqrt(dx * dx + dy * dy + dz * dz); if (v < b - 1e-4) b = v; } if (b < D[i]) { D[i] = b; more = true; } } }
    for (let i = 0; i < n; i++) if (D[i] > 9) D[i] = op[i] ? 9 : -1;   /* the rock takes the measure of the air beside it */
    for (let t = 0; t < 6; t++) { const E = D.slice(); for (let y = 0; y < IH; y++) for (let z = 0; z < IW; z++) for (let x = 0; x < IW; x++) { const i = q(x, y, z); if (D[i] >= 0) continue; let s = 0, k = 0; for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { const a = x + dx, c = y + dy, d = z + dz; if (a < 0 || c < 0 || d < 0 || a >= IW || c >= IH || d >= IW) continue; const v = D[q(a, c, d)]; if (v < 0) continue; const w = [0, 4, 2, 1][Math.abs(dx) + Math.abs(dy) + Math.abs(dz)]; s += v * w; k += w; } if (k) E[i] = s / k; } D.set(E); }
    for (let i = 0; i < n; i++) if (D[i] < 0) D[i] = 9;
    for (let a = 0, T = new Float32Array(n); a < 3; a++) { const st = [1, IW, IW * IW][a], N = [IW, IW, IH][a]; for (let i = 0; i < n; i++) { const c = Math.floor(i / st) % N; T[i] = (D[c ? i - st : i] + 2 * D[i] + D[c < N - 1 ? i + st : i]) * .25; } D.set(T); }
    return { X0, Y0, Z0, D };
  }
  api.inward = (px, py, pz) => { const L = CAVES16.mouths; if (inK !== CAVES16.gen) { inK = CAVES16.gen; inG = []; } for (let i = 0; i < L.length; i++) { const m = L[i], x = px - m.x - .5, z = pz - m.z - .5; if (x * x + z * z > 100) continue; const inn = -(x * m.dx + z * m.dz); if (inn > 9) continue; const G = inG[i] || (inG[i] = inGrid(m)), u = Math.max(0, Math.min(IW - 1.001, px - .5 - G.X0)), v = Math.max(0, Math.min(IH - 1.001, py - .5 - G.Y0)), w = Math.max(0, Math.min(IW - 1.001, pz - .5 - G.Z0)), X = u | 0, Y = v | 0, Z = w | 0, a = u - X, b = v - Y, c = w - Z, D = G.D, o = X + IW * (Z + IW * Y), P = IW * IW;
      const g = (D[o] * (1 - a) + D[o + 1] * a) * (1 - c) + (D[o + IW] * (1 - a) + D[o + IW + 1] * a) * c, h = (D[o + P] * (1 - a) + D[o + P + 1] * a) * (1 - c) + (D[o + P + IW] * (1 - a) + D[o + P + IW + 1] * a) * c; return Math.max(g + (h - g) * b, inn - 3.2); } return null; };   /* (a hole in the roof further in is no mouth) */
  const rim = (px, py, pz) => { const d = api.inward(px, py, pz); if (d === null || d > 1.9) return 0; const t = (1.9 - d) / 1.2; return t >= 1 ? .46 : .46 * t * t * (3 - 2 * t); };
  /* what the rock adds to the blocks: slow bulges, lumps of an arm's length, smaller ones, and on the walls the shelves the lava left where it stood a while (they stand out a hand or two, soft below, sharper above) */
  function shape(px, py, pz) { const t = py * .86 + 1.9 * vn(px * .09, 3, pz * .09), u = t - Math.floor(t), shelf = u < .72 ? u / .72 : (1 - u) / .28;
    return .15 * (vn(px * .33, py * .33, pz * .33) - .5) + .17 * (vn(px * .9 + 7, py * .9, pz * .9) - .5) + .10 * (vn(px * 1.55 + 3, py * 1.7, pz * 1.55 + 9) - .5) + .085 * (shelf * shelf - .33) * (.35 + .9 * vn(px * .17 + 40, py * .3, pz * .17)); }
  /* the same rock asked for at one point, while the game runs: 0 open, 1 solid, .5 its skin. Eight corners of the blurred blocks; nothing is made anew */
  const KW = [1, 2, 1]; const solidAt = (X, Y, Z) => { let s = 0; for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) { const a = X + x, b = Y + y, c = Z + z; if (!inB(a, b, c) || !isOpenB(world[IDX(a, b, c)])) s += KW[x + 1] * KW[y + 1] * KW[z + 1]; } return s / 64; };
  api.field = (px, py, pz) => { const u = px - .5, v = py - .5, w = pz - .5, X = Math.floor(u), Y = Math.floor(v), Z = Math.floor(w), fx = u - X, fy = v - Y, fz = w - Z; let s = 0; for (let i = 0; i < 8; i++) { const k = (i & 1 ? fx : 1 - fx) * (i & 2 ? fy : 1 - fy) * (i & 4 ? fz : 1 - fz); if (k > .001) s += k * solidAt(X + (i & 1), Y + (i >> 1 & 1), Z + (i >> 2)); } return s < .03 || s > .97 ? s : s + shape(px, py, pz) - throat(px, py, pz) - rim(px, py, pz); };
  /* how high the skin of the floor lies under a point, looked for within an arm's length of y; null: no floor there */
  /* how much of the day reaches a place in a cave, 0 to 1: the rock has it baked in (skyAt below), and whatever stands on it asks here. What the plain count of open blocks overhead says is nought two steps from a hole */
  api.dayAt = (x, y, z) => { if (!api.on || !api.sky) return 0; const d = api.sky.get(IDX(Math.floor(x), Math.floor(y), Math.floor(z))); return d === undefined ? 0 : Math.exp(-d / 4.5); };
  api.floorAt = (x, y, z) => { let a = y + .5, fa = api.field(x, a, z); if (fa > .5) return null; for (let b = a - .2; b > y - 1; b -= .2) { const fb = api.field(x, b, z); if (fb > .5) return b + .2 * (fb - .5) / (fb - fa || 1); fa = fb; } return null; };

  /* ---------- one chunk's rock: blur the blocks, fit a surface, bake the drips ---------- */
  /* 28 Dec 2026, Jessie: "I want the game to run extremely smoothly". A chunk took 60 to 100 thousandths of a second in one picture, the first one 189 with its texture. The arithmetic is the same, line for line, but
     it can be left and taken up again (function*, yield): run to the end it is what it always was (build), and work() runs it a few thousandths of a second in each picture, the texture behind the loading screen.
     docs/PERFORMANCE.md; tests/slow-work.cjs compares the two */
  function build(K) { const t0 = performance.now(), g = steps(K); while (!g.next().done); api.ms = Math.max(api.ms, performance.now() - t0); }
  function* steps(K) {
    const touch = K.touch | 0, x0 = K.cx * CH, z0 = K.cz * CH, y0 = Math.max(1, K.y0 - 2), y1 = Math.min(SY - 2, K.y1 + 2);
    /* blocks with a margin of 3 */
    const M = 3, bx0 = x0 - M, bz0 = z0 - M, by0 = Math.max(0, y0 - M), bnx = CH + 2 * M, bnz = CH + 2 * M, bny = Math.min(SY, y1 + M + 1) - by0;
    const S = new Float32Array(bnx * bny * bnz), T = new Float32Array(S.length), bi = (x, y, z) => x + bnx * (z + bnz * y);
    for (let y = 0; y < bny; y++) for (let z = 0; z < bnz; z++) for (let x = 0; x < bnx; x++) { const X = bx0 + x, Y = by0 + y, Z = bz0 + z; S[bi(x, y, z)] = inB(X, Y, Z) ? (isOpenB(world[IDX(X, Y, Z)]) ? 0 : 1) : 1; }   /* (the blocks are read in one go, so that a hole dug meanwhile is wholly in or wholly out) */
    /* a [1 2 1] blur along each axis: corners round off, the tube comes out oval */
    const blur = function* (A, Bo, ax) { for (let y = 0; y < bny; y++) { yield; for (let z = 0; z < bnz; z++) for (let x = 0; x < bnx; x++) { const i = bi(x, y, z);
      const lo = ax === 0 ? (x > 0 ? i - 1 : i) : ax === 1 ? (y > 0 ? i - bnx * bnz : i) : (z > 0 ? i - bnx : i), hi2 = ax === 0 ? (x < bnx - 1 ? i + 1 : i) : ax === 1 ? (y < bny - 1 ? i + bnx * bnz : i) : (z < bnz - 1 ? i + bnx : i);
      Bo[i] = (A[lo] + 2 * A[i] + A[hi2]) * .25; } } };
    yield; yield* blur(S, T, 0); yield* blur(T, S, 2); yield* blur(S, T, 1); const Sb = T;
    const sbAt = (px, py, pz) => { let u = px - bx0 - .5, v = py - by0 - .5, w = pz - bz0 - .5; u = u < 0 ? 0 : u > bnx - 1.001 ? bnx - 1.001 : u; v = v < 0 ? 0 : v > bny - 1.001 ? bny - 1.001 : v; w = w < 0 ? 0 : w > bnz - 1.001 ? bnz - 1.001 : w;
      const X = u | 0, Y = v | 0, Z = w | 0, fx = u - X, fy = v - Y, fz = w - Z, i = bi(X, Y, Z), sx = 1, sy = bnx * bnz, sz = bnx;
      const a = Sb[i] + (Sb[i + sx] - Sb[i]) * fx, b = Sb[i + sz] + (Sb[i + sz + sx] - Sb[i + sz]) * fx, c = Sb[i + sy] + (Sb[i + sy + sx] - Sb[i + sy]) * fx, d = Sb[i + sy + sz] + (Sb[i + sy + sz + sx] - Sb[i + sy + sz]) * fx;
      const e = a + (b - a) * fz, f = c + (d - c) * fz; return e + (f - e) * fy; };
    /* the rock's own shape: slow bulges, smaller lumps, and the flow lines on the walls */
    const F = (px, py, pz) => { const s = sbAt(px, py, pz); return s < .03 || s > .97 ? s : s + shape(px, py, pz) - throat(px, py, pz) - rim(px, py, pz); };
    /* samples every half block over the chunk and one block round it */
    const h = .5, sx0 = x0 - 1, sz0 = z0 - 1, sy0 = y0, nx = (CH + 2) * 2 + 1, nz = nx, ny = (y1 - y0) * 2 + 1, si = (i, j, k) => i + nx * (k + nz * j);
    const Fv = new Float32Array(nx * ny * nz); for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { yield; for (let i = 0; i < nx; i++) Fv[si(i, j, k)] = F(sx0 + i * h, sy0 + j * h, sz0 + k * h); }
    /* surface nets: one vertex per cell the surface crosses */
    const cid = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), ci = (i, j, k) => i + (nx - 1) * (k + (nz - 1) * j);
    const P = [], NRM = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], CO = [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1]], cv = new Float32Array(8);
    for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) { yield; for (let i = 0; i < nx - 1; i++) { let m = 0;
      for (let c = 0; c < 8; c++) { const v = Fv[si(i + CO[c][0], j + CO[c][1], k + CO[c][2])]; cv[c] = v; if (v > .5) m |= 1 << c; } if (m === 0 || m === 255) continue;
      let ax = 0, ay = 0, az = 0, n = 0; for (const [a, b] of E) { const va = cv[a], vb = cv[b]; if ((va > .5) === (vb > .5)) continue; const t = (.5 - va) / (vb - va); ax += CO[a][0] + (CO[b][0] - CO[a][0]) * t; ay += CO[a][1] + (CO[b][1] - CO[a][1]) * t; az += CO[a][2] + (CO[b][2] - CO[a][2]) * t; n++; }
      const px = sx0 + (i + ax / n) * h, py = sy0 + (j + ay / n) * h, pz = sz0 + (k + az / n) * h; cid[ci(i, j, k)] = P.length / 3; P.push(px, py, pz);
      const e = .25, gx = F(px + e, py, pz) - F(px - e, py, pz), gy = F(px, py + e, pz) - F(px, py - e, pz), gz = F(px, py, pz + e) - F(px, py, pz - e), gl2 = Math.hypot(gx, gy, gz) || 1; NRM.push(-gx / gl2, -gy / gl2, -gz / gl2); } }
    /* quads across every edge where the surface crosses, if the open side is the cave's; each chunk owns its own edges */
    const I = [], used = new Uint8Array(P.length / 3); let quads = 0;
    const own = (i, k) => { const x = sx0 + i * h, z = sz0 + k * h; return x >= x0 && x < x0 + CH && z >= z0 && z < z0 + CH; };
    const tri = (a, b, c, dx, dy, dz) => { const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
      const nx2 = uy * vz - uz * vy, ny2 = uz * vx - ux * vz, nz2 = ux * vy - uy * vx; if (nx2 * dx + ny2 * dy + nz2 * dz >= 0) I.push(a, b, c); else I.push(a, c, b); };
    for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) { if (!(k & 7)) yield; for (let i = 1; i < nx - 1; i++) { if (!own(i, k)) continue; const v0 = Fv[si(i, j, k)], s0 = v0 > .5;
      for (let a = 0; a < 3; a++) { const i1 = i + (a === 0), j1 = j + (a === 1), k1 = k + (a === 2); if (i1 >= nx || j1 >= ny || k1 >= nz) continue; const s1 = Fv[si(i1, j1, k1)] > .5; if (s0 === s1) continue;
        /* the open end must be in or beside the cave */
        const oi = s0 ? i1 : i, oj = s0 ? j1 : j, ok = s0 ? k1 : k, OX = Math.floor(sx0 + oi * h), OY = Math.floor(sy0 + oj * h), OZ = Math.floor(sz0 + ok * h); if (!inB(OX, OY, OZ)) continue; { const io = IDX(OX, OY, OZ); if (!bit(api.open, io) && !bit(api.near, io)) continue; }   /* a mouth's lip outside the hill too, so the rock and the hillside meet in rock, not at a block edge */
        let c0, c1, c2, c3; if (a === 0) { c0 = cid[ci(i, j - 1, k - 1)]; c1 = cid[ci(i, j, k - 1)]; c2 = cid[ci(i, j, k)]; c3 = cid[ci(i, j - 1, k)]; }
        else if (a === 1) { c0 = cid[ci(i - 1, j, k - 1)]; c1 = cid[ci(i, j, k - 1)]; c2 = cid[ci(i, j, k)]; c3 = cid[ci(i - 1, j, k)]; }
        else { c0 = cid[ci(i - 1, j - 1, k)]; c1 = cid[ci(i, j - 1, k)]; c2 = cid[ci(i, j, k)]; c3 = cid[ci(i - 1, j, k)]; }
        if (c0 < 0 || c1 < 0 || c2 < 0 || c3 < 0) continue; const d = s0 ? 1 : -1, dx = a === 0 ? d : 0, dy = a === 1 ? d : 0, dz = a === 2 ? d : 0;   /* toward the open side */
        tri(c0, c1, c2, dx, dy, dz); tri(c0, c2, c3, dx, dy, dz); used[c0] = used[c1] = used[c2] = used[c3] = 1; quads++; } } }
    /* vertices: position, normal, lean of colour, daylight, kind (0 rock, 1 drip), shade, how deep under the stream (negative: above it) */
    const nv = P.length / 3, out = []; const tmp = [0, 0, 0], D16 = HH.deep16 && HH.deep16.water ? HH.deep16 : null; if (D16) { yield; D16.water(K, x0, z0, y0, y1); yield; }
    const lvl = (x, z) => { const l = D16 ? D16.levelBy(K, x0, z0, x, z) : -99; return l > -90 ? l : D16 && D16.levelNear ? D16.levelNear(x, z) : l; };   /* beside the water, and, where the bank is wide, what the stream stands at there */
    const aoAt = (px, py, pz, nx2, ny2, nz2) => 1 - .55 * clamp01(sbAt(px + nx2 * .8, py + ny2 * .8, pz + nz2 * .8) * 1.5) - .3 * clamp01(sbAt(px + nx2 * 1.7, py + ny2 * 1.7, pz + nz2 * 1.7) * 1.4);
    const skyAt = (px, py, pz, nx2, ny2, nz2) => { const X = Math.floor(px + nx2 * .6), Y = Math.floor(py + ny2 * .6), Z = Math.floor(pz + nz2 * .6); if (!inB(X, Y, Z)) return 0; const d = api.sky.get(IDX(X, Y, Z)); return d == null ? 0 : Math.exp(-d / 4.5); };
    for (let v = 0; v < nv; v++) { if (!(v & 31)) yield; const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], nx2 = NRM[v * 3], ny2 = NRM[v * 3 + 1], nz2 = NRM[v * 3 + 2], sk = used[v] ? skyAt(px, py, pz, nx2, ny2, nz2) : 0;
      colAt(px, py, pz, nx2, ny2, nz2, sk, tmp, 0); out.push(px, py, pz, nx2, ny2, nz2, tmp[0], tmp[1], tmp[2], sk, 0, used[v] ? aoAt(px, py, pz, nx2, ny2, nz2) : 1, used[v] ? Math.max(-9, lvl(px, pz) - py) : -9); }
    /* the drips: small cones under the roof, thickest where the roof is flattest */
    let nvv = nv; for (let v = 0; v < nv; v++) { if (!(v & 127)) yield; if (!used[v]) continue; const ny2 = NRM[v * 3 + 1]; if (ny2 > -.72) continue; const px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], hq = hi(px * 4, py * 4, pz * 4); if (hq > .34) continue;
      const L = .07 + .3 * hi(px * 7, py, pz * 7) ** 2, r = .03 + .05 * hi(px, py * 5, pz * 3), ox = (hi(px * 9, 1, pz) - .5) * .2, oz = (hi(px, 2, pz * 9) - .5) * .2, cx = px + ox, cz = pz + oz, top = py + .05;
      colAt(cx, py, cz, 0, -1, 0, 0, tmp, 0); const cr = tmp[0], cg = tmp[1], cb = tmp[2], base = nvv;
      for (let s = 0; s < 5; s++) { const an = s / 5 * 6.2832 + hq * 9, ca = Math.cos(an), sa = Math.sin(an); out.push(cx + ca * r, top, cz + sa * r, ca * .9, -.3, sa * .9, cr, cg, cb, 0, 1, .8, -9); }
      out.push(cx, py - L, cz, 0, -1, 0, cr * .9, cg * .9, cb * .9, 0, 1, 1, -9); nvv += 6; for (let s = 0; s < 5; s++) I.push(base + s, base + 5, base + (s + 1) % 5); }
    /* upload */
    yield; const idx32 = nvv > 65000; if (idx32 && !u32) { K.n = 0; K.dirty = false; return; }
    const m = K.buf || { vb: gl.createBuffer(), ib: gl.createBuffer() }; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx32 ? new Uint32Array(I) : new Uint16Array(I), gl.STATIC_DRAW);
    api.tris += I.length / 3 - (K.n || 0) / 3; K.buf = m; K.n = I.length; K.idx32 = idx32; K.dirty = (K.touch | 0) !== touch; K.cxw = x0 + CH / 2; K.czw = z0 + CH / 2; K.cyw = (y0 + y1) / 2; api.built++; api.quads += quads;
  }

  /* ---------- the block faces that look into the cave are not drawn ---------- */
  { const old = meshChunk; meshChunk = function (c) { const r = old.apply(this, arguments);
      try { if (prep() && api.keys.has(c.cx + c.cz * NCX) && r && r.V && r.I && r.I.length) { const V = r.V, I = r.I, keep = [];
          /* quads six indices at a time, their four corners from the lowest index (the pattern of the sea caves, 054k), so
             what other modules add to the chunk does not throw the count off */
          for (let q = 0; q + 5 < I.length; q += 6) { let lo = Infinity; for (let t = 0; t < 6; t++) if (I[q + t] < lo) lo = I[q + t]; const o = lo * 8;
            if (o + 31 >= V.length) { for (let k = 0; k < 6; k++) keep.push(I[q + k]); continue; }
            const ax = V[o], ay = V[o + 1], az = V[o + 2], bx = V[o + 8], by = V[o + 9], bz = V[o + 10], dx = V[o + 24], dy = V[o + 25], dz = V[o + 26];
            const cx = (ax + V[o + 16]) * .5, cy = (ay + V[o + 17]) * .5, cz = (az + V[o + 18]) * .5, ux = bx - ax, uy = by - ay, uz = bz - az, wx = dx - ax, wy = dy - ay, wz = dz - az;
            let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
            let dropQ = false;
            for (let sgn = -1; sgn <= 1 && !dropQ; sgn += 2) { const oX = Math.floor(cx + nx * .5 * sgn), oY = Math.floor(cy + ny * .5 * sgn), oZ = Math.floor(cz + nz * .5 * sgn), sX = Math.floor(cx - nx * .5 * sgn), sY = Math.floor(cy - ny * .5 * sgn), sZ = Math.floor(cz - nz * .5 * sgn);
              if (!inB(oX, oY, oZ) || !inB(sX, sY, sZ)) continue; const io = IDX(oX, oY, oZ), is = IDX(sX, sY, sZ);
              if ((bit(api.open, io) || bit(api.near, io)) && isOpenB(world[io]) && natural(is)) dropQ = true; }   /* the same cells the shell is built over */
            if (dropQ) { api.dropped++; continue; } for (let k = 0; k < 6; k++) keep.push(I[q + k]); }
          r.I = keep; } } catch (e) { err('mesh', e); }
      return r; }; }
  { const old = buildChunkNow; buildChunkNow = function (c) { const r = old.apply(this, arguments); try { if (api.on) { const K = api.keys.get(c.cx + c.cz * NCX); if (K) { K.dirty = true; K.touch = (K.touch | 0) + 1; } } } catch (_) {} return r; }; }

  /* ---------- a little in every picture: the texture first, then the nearest chunk that needs it ---------- */
  let run = null, at = null;
  api.build = build; api.stop = () => { run = at = null; }; api.busy = () => !!run || !!texRun;
  api.work = (near, far) => {   /* near: the nearest chunk that wants building, far: metres to its middle */
    if (far < 16 && !near.buf) { if (at === near) run = at = null; rockTex(); build(near); return; }   /* you stand in it already (a saved game read back in a cave): at once, as before */
    const t0 = performance.now(), end = t0 + (far < 34 ? 8 : S.phone1202 === true ? 2 : 3);
    if (!api.tex) { texRun = texRun || texSteps(); do if (texRun.next().done) { texRun = null; break; } while (performance.now() < end); }
    if (api.tex) { if (!run || near !== at && near.d + 16 < at.d) { at = near; run = steps(near); }
      do if (run.next().done) { run = at = null; break; } while (performance.now() < end); }
    api.ms = Math.max(api.ms, performance.now() - t0); };   /* ms: the longest piece of it in one picture */

  /* ---------- drawing: near chunks only ---------- */
  api.OC = new Float32Array(32); api.nOc = 0;   /* what shades the rock round it: 055zzzzzzzzu fills it */
  const PL = api.PL = new Float32Array(32), PC = api.PC = new Float32Array(32);
  function lightsNow() { let n = 0; const L = typeof L116 !== 'undefined' ? L116 : null;
    let on = false; try { on = !!(L && L.np > 0 && typeof l116Enabled === 'function' && l116Enabled()); } catch (_) {}
    if (on) { let nk = 1; try { nk = 1 - smooth(.1, .45, L.st.s) * .75; } catch (_) {} const g = 1 / Math.max(.2, nk);   /* the lights are dimmed by day outdoors; under the rock they burn full */
      const D = HH.deep16 && HH.deep16.raw, own = D && D.on, lp = own ? D.pl : L.pl, lc = own ? D.pc : L.pc;   /* in the deep the lamps are turned up for everything that is not rock (055zzzzzzzzu) */
      for (let i = 0; i < Math.min(8, L.np); i++) { for (let k = 0; k < 4; k++) PL[n * 4 + k] = lp[i * 4 + k]; PC[n * 4] = lc[i * 4] * g; PC[n * 4 + 1] = lc[i * 4 + 1] * g; PC[n * 4 + 2] = lc[i * 4 + 2] * g; PC[n * 4 + 3] = 1; n++; } }
    else { try { const hd = typeof held === 'function' ? held() : null; if (hd && /torch|lantern/.test(hd.id || '') && !(typeof TORCH16 !== 'undefined' && TORCH16.dark())) { const t = performance.now() / 1000, fl = .82 + .12 * Math.sin(t * 9.3) * Math.sin(t * 5.1) + .06 * Math.sin(t * 23);
        PL[0] = P.x - Math.sin(P.yaw) * .4; PL[1] = P.y + 1.45; PL[2] = P.z - Math.cos(P.yaw) * .4; PL[3] = 7.5; PC[0] = 1.25 * fl; PC[1] = .69 * fl; PC[2] = .3 * fl; PC[3] = 1; n = 1; } } catch (_) {} }
    api.lights = n; return n; }
  /* the rock's small detail, baked once into a 256 texture that tiles: R knobs (the drip crust, as cells round a jittered
     grid), G slow patches (value noise in octaves), B ridges (the ropy floor). Sampled from three sides in the shader */
  let texRun = null;
  function rockTex() { if (api.tex) return api.tex; const g = texRun || texSteps(); texRun = null; while (!g.next().done); return api.tex; }
  function* texSteps() { const N = 256, D = new Uint8Array(N * N * 4);
    const cellH = (u, v, n, seed) => { const gx = u * n, gy = v * n, ix = Math.floor(gx), iy = Math.floor(gy); let d1 = 9, d2 = 9;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const cx = ix + dx, cy = iy + dy, wx = ((cx % n) + n) % n, wy = ((cy % n) + n) % n; const px = cx + .15 + .7 * hi(wx, wy, seed), py = cy + .15 + .7 * hi(wy, wx, seed + 1), d = Math.hypot(gx - px, gy - py); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      return { d1, d2 }; };
    const tv = (u, v, n, seed) => { const gx = u * n, gy = v * n, ix = Math.floor(gx), iy = Math.floor(gy), fx = sm(gx - ix), fy = sm(gy - iy), w = a => ((a % n) + n) % n;
      const a = hi(w(ix), w(iy), seed), b = hi(w(ix + 1), w(iy), seed), c = hi(w(ix), w(iy + 1), seed), d = hi(w(ix + 1), w(iy + 1), seed); return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (!(x & 63)) yield; const u = x / N, v = y / N, o = (x + y * N) * 4;
      const c1 = cellH(u, v, 16, 71), c2 = cellH(u, v, 34, 73), knob = Math.pow(clamp01(1 - c1.d1 / .62), 1.3) * .72 + Math.pow(clamp01(1 - c2.d1 / .6), 1.4) * .38, edge = clamp01((c1.d2 - c1.d1) * 3);
      const g = tv(u, v, 4, 81) * .45 + tv(u, v, 8, 82) * .28 + tv(u, v, 16, 83) * .17 + tv(u, v, 32, 84) * .1;
      const rr = Math.sin((v * 12 + tv(u, v, 4, 85) * 2.2) * 6.2832); const rope = 1 - Math.abs(rr) * .8 + tv(u, v, 32, 86) * .25;
      D[o] = Math.round(clamp01(knob * (.75 + .25 * edge)) * 255); D[o + 1] = Math.round(clamp01(g) * 255); D[o + 2] = Math.round(clamp01(rope * .85) * 255); D[o + 3] = 255; }
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0); api.tex = t; }
  /* the rock from a hand's breadth: two pictures baked by tools/caves/lining.py, asked for while the game loads; a plain grey stands in until they are there */
  const PIC = { rel: null, col: null, ok: 0 };
  function picture(n, dull) { const t = gl.createTexture(), put = (im, big) => { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); if (big) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(dull));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, big ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (big) { gl.generateMipmap(gl.TEXTURE_2D); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); } gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); };
    put(null, false); const im = new Image(); im.onload = () => { try { put(typeof texFit1411 === 'function' ? texFit1411(im) : im, true); PIC.ok++; } catch (e) { err('picture ' + n, e); } }; im.onerror = () => err('picture ' + n, 'did not come'); im.src = 'images/cave/' + n + '.jpg'; return t; }
  function pictures() { if (!PIC.rel) { PIC.rel = picture('lining', [128, 128, 128]); PIC.col = picture('lining-c', [118, 108, 100]); } return PIC; } api.pictures = pictures; api.pic = PIC;
  function program() { if (api.prog) return api.prog;
    api.prog = mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;attribute vec3 aSK;attribute float aW;uniform mat4 uVP;varying highp vec3 vP;varying vec3 vN;varying vec3 vC;varying vec4 vSK;
void main(){vP=aPos;vN=aNor;vC=aCol;vSK=vec4(aSK,aW);gl_Position=uVP*vec4(aPos,1.);}`,
`precision highp float;/* nolight116: the cave rock is lit here, by the lights under the rock only */
uniform sampler2D uRock,uRel,uCol;uniform vec3 uCam;uniform vec4 uPL[8];uniform vec4 uPC[8];uniform float uNL,uAmb,uClip,uT;uniform vec3 uDay,uFog;uniform vec2 uFogR;uniform vec4 uHo,uHy;uniform vec3 uHd,uHc;uniform highp vec4 uOc[8];uniform float uNO;varying highp vec3 vP;varying vec3 vN;varying vec3 vC;varying vec4 vSK;
void main(){if(vP.y<uClip)discard;vec3 p=vP;vec3 N=normalize(vN);float roof=clamp(-N.y*1.6-.3,0.,1.),fl=clamp(N.y*1.6-.4,0.,1.);
vec3 w=abs(N);w*=w;w*=w;w/=w.x+w.y+w.z;const float s=.4167;vec2 ux=p.zy*s,uy=p.xz*s+vec2(.37,.11),uz=p.xy*s+vec2(.71,.53);
/* near: the skin of the lava, a tile of 2.4 m; far: the same shapes nine metres wide, so that no two walls repeat */
vec3 ax=texture2D(uRel,ux).rgb,ay=texture2D(uRel,uy).rgb,az=texture2D(uRel,uz).rgb;w*=.35+vec3(ax.b,ay.b,az.b);w/=w.x+w.y+w.z;
vec3 bx=texture2D(uRel,ux.yx*.27+.2).rgb,by=texture2D(uRel,uy.yx*.27+.6).rgb,bz=texture2D(uRel,uz.yx*.27+.4).rgb;
float h=ax.b*w.x+ay.b*w.y+az.b*w.z,H=bx.b*w.x+by.b*w.y+bz.b*w.z;vec2 a=ax.rg*2.-1.,b=ay.rg*2.-1.,c0=az.rg*2.-1.,d0=bx.rg*2.-1.,e=by.rg*2.-1.,f=bz.rg*2.-1.;
vec3 tilt=(w.x*vec3(0.,a.r,a.g)+w.y*vec3(b.g,0.,b.r)+w.z*vec3(c0.g,c0.r,0.))*(1.-.35*fl)+(w.x*vec3(0.,d0.g,d0.r)+w.y*vec3(e.r,0.,e.g)+w.z*vec3(f.r,f.g,0.))*.42;
/* closer than an arm: grains of a millimetre */
float close=smoothstep(2.6,.7,length(uCam-p));if(close>.0){vec3 g1=texture2D(uRel,ux*4.3+.1).rgb*w.x+texture2D(uRel,uy*4.3+.3).rgb*w.y+texture2D(uRel,uz*4.3+.7).rgb*w.z;tilt+=(w.x*vec3(0.,g1.r,g1.g)+w.y*vec3(g1.g,0.,g1.r)+w.z*vec3(g1.g,g1.r,0.)-.5*(1.-w))*1.2*close;h=mix(h,g1.b,.35*close);}
float dist=length(uCam-p);vec3 n=normalize(N+tilt*mix(1.15,.8,vSK.y));
vec3 c=texture2D(uCol,ux).rgb*w.x+texture2D(uCol,uy).rgb*w.y+texture2D(uCol,uz).rgb*w.z;c*=c;c*=vC*1.62;c=mix(vec3(dot(c,vec3(.33))),c,.92);
vec3 q=texture2D(uRock,ux*.31).rgb*w.x+texture2D(uRock,uy*.31).rgb*w.y+texture2D(uRock,uz*.31).rgb*w.z;c*=.72+.56*q.g;c*=.55+.75*H;
/* what the water does: black and slick where it splashes, a pale line of lime where it once stood, the flame's light lost in it below */
float dw=vSK.w+(q.g-.5)*.14+(h-.5)*.05,wet=smoothstep(-.34,-.04,dw),under=smoothstep(-.01,.03,dw);float ring=smoothstep(-.62,-.47,dw)*(1.-smoothstep(-.42,-.33,dw))*smoothstep(.35,.62,h*.5+q.r*.6);
c=mix(c,vec3(.46,.43,.37),ring*.55*(1.-fl));c*=1.-.52*wet;c=mix(c,vec3(.085,.070,.050)*(.6+.8*h),under*fl*.55);
/* what the stream let fall: brown silt and black sand with small stones in it, wherever the ground is flat on its bed and a forearm above it. It fills the low places first, and stones show in patches (1 Jan 2027) */
vec2 bn=vec2(texture2D(uRock,p.xz*.13+.1).r,texture2D(uRock,vec2(p.z*.8-p.x*.6,p.x*.8+p.z*.6)*.43).g)-.5;float si=smoothstep(.55,.86,N.y+bn.y*.3)*smoothstep(-1.0,-.40,vSK.w+bn.x*1.5+bn.y*.9);si=smoothstep(.34,.66,si*1.38+(.5-h)*.75+(q.r-.5)*.55+(H-.5)*.35-.06)*step(.02,si);
if(si>.01){float gr=smoothstep(.44,.60,texture2D(uRock,p.xz*.17+.3).g+(q.r-.5)*.3)*.75+.10,pf=smoothstep(8.,3.5,dist);vec2 g=p.xz*15.,gi=floor(g),gf=g-gi;vec3 pn=vec3(0.),pc=vec3(.1);float top=0.,sh=1.;
if(pf>.01)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),id=mod(gi+o,61.);vec3 r=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9))))*4375.85);if(fract(r.x*7.3+r.z*3.1)>gr)continue;vec2 d=gf-o-.2-.6*r.xy+(vec2(h,q.r)-.5)*.16;float an=r.z*6.3,ca=cos(an),sa=sin(an),R=.10+.38*r.z*r.z*r.z*(.5+r.x);/* broken on five sides, the corners worn: [S] what a stream carries over a lava floor has come a few hundred metres, not down from a mountain */vec2 e1=vec2(ca,sa)*(.72+.5*r.y),e2=vec2(-sa,ca)*(1.0+.8*r.x),e3=vec2(.71,.71)*(.8+.5*r.x),e4=vec2(.64,-.77)*(.85+.5*r.y),ed=e1;float l=dot(d,e1),l2=-dot(d,e1)*(1.+.5*r.x);if(l2>l){l=l2;ed=-e1;}l2=abs(dot(d,e2));if(l2>l){l=l2;ed=e2*sign(dot(d,e2));}l2=abs(dot(d,e3));if(l2>l){l=l2;ed=e3*sign(dot(d,e3));}l2=abs(dot(d,e4));if(l2>l){l=l2;ed=e4*sign(dot(d,e4));}l=mix(l,length(d),.58)/R;sh=min(sh,smoothstep(.7,1.6,l));
if(l<1.){float z=sqrt(1.-l*l)*R;if(z>top){top=z;vec2 dd=mix(ed*R*.55,d,.5)*smoothstep(.30,.85,l);pn=vec3(dd.x,R*.8*(1.-.35*l),dd.y)+(vec3(r.y,1.,r.x)-vec3(.5,1.,.5))*R*.5;float k=fract(r.y*5.7+r.x);pc=k<.55?vec3(.046,.042,.039):k<.86?vec3(.083,.073,.062):k<.96?vec3(.098,.058,.040):vec3(.150,.130,.104);pc*=(.7+.5*r.x)*(.7+.6*q.g);}}}
vec3 sc=mix(vec3(.060,.047,.035),vec3(.112,.090,.066),smoothstep(.3,.7,q.g*.6+H*.4))*(.78+.44*q.r);vec2 gu=vec2(p.x*.83-p.z*.56,p.x*.56+p.z*.83);vec3 gt=(texture2D(uRock,gu*1.13).rgb+texture2D(uRock,gu.yx*3.71+.3).brg)*.5;/* two sheets turned against each other: one alone showed its pattern like the skin of a lizard */sc*=.78+.44*gt.r;sc=mix(sc,vec3(.040,.036,.033),smoothstep(.60,.72,gt.g)*.6*pf);vec3 sn=normalize(N+tilt*.06+vec3(gt.r-.5,0.,gt.g-.5)*.55*pf+vec3(q.r-.5+bn.x,0.,q.b-.5+bn.y)*.35);sc*=mix(1.,.45+.55*sh,pf);if(top>0.){sc=mix(sc,pc*(.8+.4*h),pf);sn=normalize(mix(sn,normalize(normalize(pn)+tilt*.35),pf*.9));}
sc*=1.-.50*wet;c=mix(c,sc,si);n=normalize(mix(n,sn,si));}
/* the living film of the dark: colonies of a pinhead that grow together into mats, yellow, white and seldom red, on walls and roof that stay damp (Cueva del Viento) */
float reg=texture2D(uRock,p.xz*.021+p.y*.013+.13).g,zone=smoothstep(.56,.72,reg)*(1.-fl)*(1.-vSK.x)*(1.-smoothstep(-.5,-.2,dw));float dots=q.r*.55+h*.30+q.g*.25;float mat=zone*smoothstep(.72-.42*zone*smoothstep(.55,.75,q.g+.12*h),.80,dots);
float kind=texture2D(uRock,p.xz*.013+.61).g;vec3 mc=kind>.56?vec3(.50,.50,.45):kind<.36?vec3(.36,.13,.07):vec3(.50,.39,.10);c=mix(c,mc*(.55+.6*h),mat*.86);
float crust=roof*smoothstep(.62,.9,h)*smoothstep(.5,.75,q.g);c=mix(c,vec3(.42,.40,.36),crust*.55*(1.-vSK.y));
/* as far in as the day and the rain reach, the rock is weathered like the cliff outside: greyer, darker, its thin crusts long gone. Or one sees where the tube was put into the hill (1 Jan 2027) */
float we=smoothstep(.45,.95,vSK.x)*(1.-si);if(we>.01){float gy=dot(c,vec3(.33));c=mix(c,mix(vec3(gy),vec3(.082,.078,.074),.45)*(.66+.62*q.g)*vec3(.97,1.,1.02),we*.85);c=mix(c,vec3(.19,.185,.10)*(.6+.8*h),we*smoothstep(.62,.80,q.r*.6+H*.4)*smoothstep(-.3,.5,N.y)*.45);n=normalize(mix(n,N,we*.30));}
float ao=vSK.z*(.35+.65*smoothstep(.05,.6,h));vec3 V=(uCam-p)/dist;float smo=mix(smoothstep(.42,.8,h)*.55+.18,1.,max(wet*(1.-under),vSK.y*.7))*(1.-.8*mat)*(1.-.7*si);
/* what stands on the rock: upright round bodies, a jar or somebody's legs and trunk. Right beside them less of everything comes in (oc), and the two nearest flames throw their shadow (sh). w holds both measures: whole part = height between its two round ends in 64ths, rest = half its width */
float oc=1.;if(uNO>.5)for(int j=0;j<8;j++){if(float(j)>=uNO)break;highp vec4 o=uOc[j];float le=floor(o.w),R=o.w-le;vec3 d=o.xyz-p;d.y+=clamp(-d.y,0.,le/64.);float r2=dot(d,d);if(r2<R*R*22.)oc*=1.-.88*clamp(dot(N,d)/sqrt(r2)*.8+.3,0.,1.)*min(1.,R*R/r2);}ao*=oc;
vec3 L=vec3(0.),sp=vec3(0.),bo=vec3(0.);vec3 ex=under*max(dw,0.)*vec3(.70,.42,.50);
for(int i=0;i<8;i++){if(float(i)>=uNL)break;vec3 d=uPL[i].xyz-p;float r=length(d);vec3 l=d/max(r,.01),lc=uPC[i].rgb;if(uPL[i].w<0.)/* the hole in the roof: the sky itself right under it, beside it only the lit wall of its shaft (055zzzzzzzzu) */lc*=(.34+.66*smoothstep(.80,.97,l.y))*smoothstep(-.04,.30,l.y)*62./(26.+r*r);else{float k=clamp(1.-r/(uPL[i].w*2.6),0.,1.);if(k<=0.)continue;lc*=k*2.5/(1.+.15*r*r);
if(uNO>.5&&i<2){float sh=1.;for(int j=0;j<8;j++){if(float(j)>=uNO)break;highp vec4 o=uOc[j];float le=floor(o.w),R=o.w-le;vec3 d=o.xyz-p;float t=dot(d.xz,l.xz)/max(dot(l.xz,l.xz),.02);t=clamp(t,0.,r);if(t<.03)continue;vec3 e=d-l*t;e.y+=clamp(-e.y,0.,le/64.);float b=length(e),pe=R*.10+.045*t;sh*=smoothstep(R-pe,R+pe*1.3,b);}lc*=.10+.90*sh;}}
float g=dot(N,l),lam=max(dot(n,l),0.)*smoothstep(-.12,.42,g+(h-.5)*.75+(H-.5)*.35);L+=lc*lam;bo+=lc*(.16+.10*g);vec3 hv=normalize(l+V);float nh=max(dot(n,hv),0.);sp+=lc*lam*(pow(nh,18.)*.10*smo+pow(nh,140.)*1.6*wet*(1.-under)*(1.-.65*si)+pow(nh,60.)*mat*step(.74,q.r)*2.2*vec3(1.,.86,.52));}
/* the sun straight down the shaft: lit is what sees it through both ends of it, with a ragged edge */
if(uHo.w>0.){vec2 e=(vec2(q.g,q.r)-.5)*.34,a=p.xz+uHd.xz*((uHy.x-p.y)/uHd.y)-uHo.xy+e,b=p.xz+uHd.xz*((uHy.y-p.y)/uHd.y)-uHo.xy+e;float m=smoothstep(uHo.z,uHo.z-.22,length(b))*(p.y>uHy.x?1.:smoothstep(uHo.z,uHo.z-.22,length(a)))*step(p.y,uHy.y);L+=uHc*(uHo.w*m*max(dot(n,uHd),0.));}
if(under>.01){float ca=texture2D(uRock,p.xz*.33+uT*.021).g+texture2D(uRock,p.zx*.41-uT*.017).g;L*=.75+1.5*pow(clamp(1.-abs(ca-1.02)*3.4,0.,1.),3.);}
L*=exp(-ex);bo*=exp(-ex);vec3 sky=uDay*vSK.x*(.35+.65*clamp(n.y*.5+.5,0.,1.))*ao;vec3 col=c*(L+bo*ao+sky*(2.2-1.56*uHy.z)*mix(1.,.80,vSK.x)+vec3(uAmb*(1.-.6*uHy.z))*ao)+sp;
/* a film's answer to so little light: it opens up, and what is near the flame does not burn out */
col*=1.-smoothstep(uFogR.x,uFogR.y,dist);col=col/(col+vec3(.80))*1.55;col*=col*.35+.72;col=pow(max(col,0.),vec3(.4545));col=max(col-.018,0.)+uFog;gl_FragColor=vec4(col,1.);}`);
    return api.prog; }
  /* eyes used to the day see a cave's mouth dark, and only a few metres in, and a moment later, does the rock come up out of it (1 Jan 2027: the rock was lit as for an eye inside, whoever looked; from the shore the mouths
     glowed pale in a cliff that lay in the shade). 1 for an eye in the open, falling as it goes in where the daylight does; about a second to get used to either */
  api.eye = 1; let eyeT = 0;
  function used() { const now = performance.now(), dt = Math.min(.2, (now - eyeT) / 1000); eyeT = now; const d = api.sky ? api.sky.get(IDX(Math.floor(camEx), Math.floor(camEy), Math.floor(camEz))) : undefined, want = d === undefined ? HH.deep16 && HH.deep16.inCave && HH.deep16.inCave(camEx, camEy, camEz) >= 0 ? 0 : 1 : Math.exp(-d / 4.5); api.eye += Math.max(-dt * 1.1, Math.min(dt * 1.1, want - api.eye)); }
  /* the pieces of rock within reach, seen through any camera: the eye's own, or the stream's mirror (055zzzzzzzzu) */
  function pieces(vp, far, clip, camY, sk) { const pr = program(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aSK, pr.a.aW); const pi = pictures();
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, rockTex()); gl.uniform1i(pr.u.uRock, 5); gl.activeTexture(gl.TEXTURE6); const six = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, pi.rel); gl.uniform1i(pr.u.uRel, 6); gl.activeTexture(gl.TEXTURE7); const seven = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, pi.col); gl.uniform1i(pr.u.uCol, 7); gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(pr.u.uVP, false, vp); gl.uniform3f(pr.u.uCam, camEx, camY, camEz); gl.uniform4fv(pr.u['uPL[0]'], PL); gl.uniform4fv(pr.u['uPC[0]'], PC); gl.uniform1f(pr.u.uNL, api.lights); gl.uniform1f(pr.u.uNO, api.nOc); if (api.nOc) gl.uniform4fv(pr.u['uOc[0]'], api.OC); gl.uniform1f(pr.u.uClip, clip); gl.uniform1f(pr.u.uT, performance.now() / 1000 % 600);
    const DP = HH.deep16, HD = DP && DP.day, day = DP && DP.k > 0 && HD ? HD.lvl : sk && sk.lvl != null ? Math.max(0, Math.min(1, sk.lvl)) : .5,   /* the light in a shaft does not go out because somebody stands in the dark below */ sc = sk && sk.sc ? sk.sc : [.6, .7, .85], wet = P.headWater === true; gl.uniform3f(pr.u.uDay, sc[0] * day * .9 + .05 * day, sc[1] * day * .95 + .05 * day, sc[2] * day + .06 * day);
    if (wet) { gl.uniform3f(pr.u.uFog, .0035, .0085, .0075); gl.uniform2f(pr.u.uFogR, .4, 8); } else { gl.uniform3f(pr.u.uFog, .004, .0035, .0035); gl.uniform2f(pr.u.uFogR, 9, 36); } gl.uniform1f(pr.u.uAmb, .008 + .014 * (sk && sk.lvl != null ? Math.max(0, Math.min(1, sk.lvl)) : .5)); { const s = HD && HD.on ? HD.sun : 0, c = s ? HD.patch / Math.max(.2, HD.C[0]) : 0; gl.uniform4f(pr.u.uHo, HD ? HD.x : 0, HD ? HD.z : 0, HD ? HD.r : 1, s > 0 ? Math.min(1, HD.C[0] * 1.5) : 0); gl.uniform4f(pr.u.uHy, HD ? HD.y0 : 0, HD ? HD.y1 : 1, api.eye, 0); gl.uniform3f(pr.u.uHd, s ? HD.D[0] : 0, s ? HD.D[1] : 1, s ? HD.D[2] : 0); gl.uniform3f(pr.u.uHc, s ? HD.C[0] * c : 0, s ? HD.C[1] * c : 0, s ? HD.C[2] * c : 0); } gl.disable(gl.CULL_FACE); let n = 0;
    for (const K of api.list) { if (!K.buf || !K.n || K.d > far || !frusBox(K.cx * CH - 1, K.y0 - 2, K.cz * CH - 1, K.cx * CH + CH + 1, K.y1 + 2, K.cz * CH + CH + 1) && clip < 0) continue; n++; gl.bindBuffer(gl.ARRAY_BUFFER, K.buf.vb); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 52, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 52, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 52, 24); gl.vertexAttribPointer(pr.a.aSK, 3, gl.FLOAT, false, 52, 36); gl.vertexAttribPointer(pr.a.aW, 1, gl.FLOAT, false, 52, 48);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, K.buf.ib); gl.drawElements(gl.TRIANGLES, K.n, K.idx32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); }
    gl.enable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, six); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, seven); gl.activeTexture(gl.TEXTURE0); api.seen = n; }
  { const old = drawHouses; drawHouses = function (sk) { const r = old.apply(this, arguments);
      try { if (prep() && api.list.length) { let near = null, nd = 1e9, any = false;
          for (const K of api.list) { const d = Math.hypot(K.cx * CH + CH / 2 - camEx, K.cz * CH + CH / 2 - camEz); K.d = d; if (d < 88 && (K.dirty || !K.buf) && d < nd) { nd = d; near = K; } if (d < 72 && K.buf && K.n) any = true; }
          if (near) { api.work(near, nd); if (near.buf && near.n) any = true; }
          if (any && (api.tex || nd < 30)) { lightsNow(); used(); if (HH.deep16 && HH.deep16.shades) HH.deep16.shades(); if (HH.deep16 && HH.deep16.reflect) HH.deep16.reflect((vp, l) => pieces(vp, 40, l, 2 * l - camEy, sk)); pieces(mVP, 72, -1e3, camEy, sk); } } } catch (e) { err('draw', e); }
      return r; }; }
  window.__caverock16 = () => ({ on: api.on, chunks: api.list.length, built: api.built, tris: Math.round(api.tris), quads: api.quads, dropped: api.dropped, ms: +api.ms.toFixed(1), lights: api.lights, err: api.err });
  return api;
})();
