/* ===================== [TRUE LIGHT 16] BEGIN · owner claudeA · HH.trueLight16 =====================
   Jessie, 25 Dec 2026: "Level up the lighting system in the game in general so we can get that hyper/photo realism", "It should feel like looking at recorded footage",
   "Make sure the lighting hits all the objects extremly well to capture the realism, the rocks, plants, homes, skin", "Make sure the fog also gets that lighting update as
   well" and "Also the water, make sure the lighting looks extremely photo realistic on the water".

   What was wrong: 1. shadows stopped 44 m from the eye, so every far slope, wood and house was evenly lit. 2. a fire lit straight through people, trunks and stones, and
   almost as much at 4 m as at 1. 3. haze faded things into one colour and nothing glowed in it. 4. nights were painted blue. 5. the eye saw deep shade and noon alike.

   What this does (the sums are in 031's light, so ground, rock, plants, homes, people, clothes and water all get them)
     1. FAR SHADE    one small picture of the whole island: how high the sun's or the moon's shadow stands over each metre, for the hills alone and with houses and trees.
                     One sweep away from the sun, a few rows a frame. Beyond the sharp shadow map it is the shadow; inside it, it is the shade of the far hills.
     2. OPEN SKY     how much of the sky the slopes leave open at each place: the foot of a cliff and the floor of a ravine are darker than the ridge.
     3. FIRE SHADOWS a turning table for the four nearest fires: at each angle, how far off somebody or something stands, and how high. Shadows of people, trunks, stones and
                     posts lie away from the fire, long and soft, and move as the flame does.
     4. AIR          haze takes a little of a thing's own colour and gives back the sky's, blue away from the sun and bright toward it. Fires and lamps glow in damp air and mist.
     5. NIGHT        less blue: in moonlight the eye loses colour, it does not turn blue.
     6. THE EYE      a film camera opens a little in deep shade and closes in full sun; so does this one, over about a second.

   Research (docs/LIGHT.md): sun to open shade about 5 or 6 to 1; light falls with the square of distance; the light a lamp gives along a line of sight through mist has a
   closed form (Sun and others 2005); haze coloured by the sun's direction (Quilez). [G] every strength here, judged by eye.
   Cheap illusion: two texture reads a pixel, no second shadow map, no pass over the screen. Phones on Performance: two fires with shadows. Old shadow picture (009) is not
   rebuilt any more while this light is on, which gives the time back. */
const TLIGHT16 = (() => {
  const X = SX, Z = SZ, ROWS = 8, H = Z + ROWS, FAR = new Uint8Array(X * Z * 4), FIRE = new Uint8Array(X * 4 * ROWS), B = X - 2;
  const M = { on: true, err: null, tex: null, ex: 1, haze: .0016, dim: 0, glow: 0, fires: 0, ms: 0, sweeps: 0, made: 0, up: 0, rows: 0, FAR, FIRE };
  /* heights: bare ground, and with what stands on it. View of the sky: baked when the world changes */
  let G = new Float32Array(X * Z), O = new Float32Array(X * Z), CV = new Float32Array(X * Z); const Sg = new Float32Array(X * Z), So = new Float32Array(X * Z);
  let verG = -1, tG = -99, rowV = 1e9, sweep = null, dirKey = '', dirty = false;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  /* 28 Dec 2026, Jessie: "I want the game to run extremely smoothly". Every six seconds while anything in the world changes (and plants always grow) these three tables were made in one picture, 8 to 18 thousandths
     of a second, and then the open sky of the whole island again, 24 rows a picture. The sums are the same, but they are written into three other tables, a little in every picture; then the two are laid side by
     side, and only what is another counts: the open sky is looked at again within 24 metres of ground that rose or fell, and a new sweep begins only if something stands higher or lower. docs/PERFORMANCE.md, tests/slow-work.cjs */
  let G2 = new Float32Array(X * Z), O2 = new Float32Array(X * Z), C2 = new Float32Array(X * Z), making = null; const need = new Uint8Array(Z), limit = () => S.phone1202 === true ? 1 : 1.6;
  function ground() { const g = remake(); while (!g.next().done); making = null; take(true); }
  function take(all) { let up = all, any = all; if (all) need.fill(1);   /* (rows still waiting from the last time go on waiting) */
    if (!all) for (let z = 0; z < Z; z++) { let g = false, c = false; for (let i = z * X, e = i + X; i < e; i++) { if (G[i] !== G2[i]) { g = true; break; } if (O[i] !== O2[i]) up = true; if (CV[i] !== C2[i]) c = true; } if (g) { up = true; for (let q = Math.max(0, z - 24); q <= Math.min(Z - 1, z + 24); q++) need[q] = 1; } if (c) need[z] = 1; any = any || g || c; }
    let t = G; G = G2; G2 = t; t = O; O = O2; O2 = t; t = CV; CV = C2; C2 = t; if (up) { sweep = null; dirKey = ''; } M.made++; if (up) M.up++; if (any) rowV = 0; }
  function* remake() { const G = G2, O = O2, CV = C2; let n = 0;
    for (let i = 0; i < X * Z; i++) { if (!(i & 16383)) yield; const h = terrainHeights[i]; O[i] = G[i] = h > SEA && h < SY ? h + 1 : SEA + .88; }
    const disc = (x0, z0, r, h) => { for (let z = Math.max(0, Math.floor(z0 - r)); z <= Math.min(Z - 1, z0 + r); z++) for (let x = Math.max(0, Math.floor(x0 - r)); x <= Math.min(X - 1, x0 + r); x++) { const d = Math.hypot(x + .5 - x0, z + .5 - z0); if (d > r) continue; const y = h - 1.4 * (d / r) * (d / r), i = x + z * X; if (y > O[i]) O[i] = y; } };
    yield; try { for (const h of HH.light16.homes()) disc(h.x, h.z, 5.1, h.g + (h.open ? 3.2 : 5.9)); } catch (_) {}
    yield; try { for (const l of lots) if (l.state === 'done') { const W = l.rot & 1 ? l.D : l.W, D = l.rot & 1 ? l.W : l.D; for (let z = Math.max(0, l.z); z < Math.min(Z, l.z + D); z++) for (let x = Math.max(0, l.x); x < Math.min(X, l.x + W); x++) O[x + z * X] = Math.max(O[x + z * X], l.y + 6); } } catch (_) {}
    for (const t of treeCanopies) { if (!(++n & 31)) yield; if (t.felled || t._fell) continue; const h = treeTall(t); if (h > 1) disc(t.x, t.z, t.pine ? 1.9 : 2.4, t.y + h + .6); }
    /* what grows keeps the sky off the ground under it: most under a crown, some beside a bush. No plant stands on evenly lit ground */
    yield; CV.fill(0); const veil = (x0, z0, r, k) => { for (let z = Math.max(0, Math.floor(z0 - r)); z <= Math.min(Z - 1, z0 + r); z++) for (let x = Math.max(0, Math.floor(x0 - r)); x <= Math.min(X - 1, x0 + r); x++) { const d = Math.hypot(x + .5 - x0, z + .5 - z0) / r; if (d < 1) { const i = x + z * X; CV[i] = 1 - (1 - CV[i]) * (1 - k * (1 - d * d)); } } };
    for (const t of treeCanopies) { if (!(++n & 31)) yield; if (!t.felled && !t._fell && treeTall(t) > 1) veil(t.x, t.z, t.pine ? 2.6 : 3.4, .42); }
    try { for (const f of F119.plan || []) { if (!(++n & 63)) yield; const k = VEIL[f.kind]; if (k) veil(f.x, f.z, k[0] * (f.s || 1) + .55, k[1]); } } catch (_) {}
    try { const D = HH.dryCoast16; if (D && D.each) { yield; D.each((x, y, z, r) => veil(x, z, r + .5, .36)); } } catch (_) {}   /* the bushes of the dry coast (055zzzzzzzzk7) */
  }
  const VEIL = { bracken: [.9, .34], cardon: [1.2, .5], tabaiba: [.8, .38], rushb: [.6, .34], rush: [.6, .34], sabina: [1.4, .45], heath: [1, .4], shrub: [.7, .34], tajinaste: [.6, .3], mocan: [.8, .4], vine: [.8, .3], palm: [1.2, .3] };
  /* open sky: the height of the skyline in eight directions, at 2, 5, 11 and 24 m */
  const DIR = [[1, 0], [.707, .707], [0, 1], [-.707, .707], [-1, 0], [-.707, -.707], [0, -1], [.707, -.707]], RAD = [2, 5, 11, 24];
  function views(rows) { let z = rowV; const end = performance.now() + (rows < Z ? limit() : 1e9);
    for (; z < Z && rows > 0; z++) { if (!need[z]) continue; if (performance.now() > end) break; rows--; need[z] = 0; M.rows++; for (let x = 0; x < X; x++) { const i = x + z * X, y = G[i] + .4; let s = 0;
      for (let k = 0; k < 8; k++) { let t = 0; for (let j = 0; j < 4; j++) { const r = RAD[j], a = Math.round(x + DIR[k][0] * r), b = Math.round(z + DIR[k][1] * r); if (a < 0 || b < 0 || a >= X || b >= Z) break; const q = (G[a + b * X] - y) / r; if (q > t) t = q; } s += 1 / (1 + t * t); }
      const o = i * 4; FAR[o + 2] = Math.round(255 * (.30 + .70 * s / 8) * (1 - CV[i])); FAR[o + 3] = Math.round(cl(G[i] / SY, 0, 1) * 255); } }
    rowV = z; if (rowV >= Z) dirty = true; }
  /* one sweep of the light over the island, starting on the side it comes from. S: how high the shadow stands here, thrown by everything upstream */
  function startSweep(D) { const m = Math.max(Math.abs(D[0]), Math.abs(D[2])) || 1, xM = Math.abs(D[0]) >= Math.abs(D[2]), dx = D[0] / m, dz = D[2] / m;
    sweep = { xM, dx, dz, drop: Math.max(.045, D[1] / Math.hypot(D[0], D[2])) * Math.hypot(dx, dz), i: 0, n: xM ? X : Z }; }
  function runSweep(lines) { const s = sweep, N = s.n, end = Math.min(N, s.i + lines), W = s.xM ? Z : X, sg = (s.xM ? s.dx : s.dz) > 0 ? 1 : -1, off = s.xM ? s.dz : s.dx;
    for (; s.i < end; s.i++) { const a = sg > 0 ? N - 1 - s.i : s.i, p = a + sg;
      for (let b = 0; b < W; b++) { const i = s.xM ? a + b * X : b + a * X; let g = 0, o = 0;
        if (p >= 0 && p < N) { const q = b + off, q0 = Math.floor(q), f = q - q0, u = cl(q0, 0, W - 1), v = cl(q0 + 1, 0, W - 1), A = s.xM ? p + u * X : u + p * X, C = s.xM ? p + v * X : v + p * X;
          g = (Math.max(G[A], Sg[A]) * (1 - f) + Math.max(G[C], Sg[C]) * f) - s.drop; o = (Math.max(O[A], So[A]) * (1 - f) + Math.max(O[C], So[C]) * f) - s.drop; }
        Sg[i] = g; So[i] = o; FAR[i * 4] = Math.round(cl(g / SY, 0, 1) * 255); FAR[i * 4 + 1] = Math.round(cl(o / SY, 0, 1) * 255); } }
    if (s.i >= N) { sweep = null; dirty = true; M.sweeps++; } }
  /* The table has a slot of its own, the fifteenth. It lay in slot 1 at first, and there every skin, eye, sewn garment and leaf puts its own relief picture while it is drawn: they read the bumps of
     their own skin as the shade of the hills, stood in shade at noon in the open, and came out flat and orange (Mateo and Gil by the water, 26 Dec). Taken by others: 0 to 8, paths 9, ground 10 to 12, sea mist 13 and 14 */
  const SLOT = 15;
  function upload() { if (M.tex && !dirty && !M.fires) return; const act = gl.TEXTURE0 + SLOT; gl.activeTexture(act); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (!M.tex) { M.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, M.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, X, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
    else gl.bindTexture(gl.TEXTURE_2D, M.tex);
    if (dirty) { dirty = false; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, X, Z, gl.RGBA, gl.UNSIGNED_BYTE, FAR); }
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, Z, X, ROWS, gl.RGBA, gl.UNSIGNED_BYTE, FIRE); gl.activeTexture(gl.TEXTURE0); }
  /* ---- what stands round the fires ---- */
  const S16 = new Float32Array(6 * 160); let nS = 0; const add = (x, z, r, y0, y1, a) => { if (nS >= 160) return; const o = nS++ * 6; S16[o] = x; S16[o + 1] = z; S16[o + 2] = r; S16[o + 3] = y0; S16[o + 4] = y1; S16[o + 5] = a; };
  const LOW = /supper|sit|kneel|crouch|squat|weave|grieve/, DOWN = /lie|dead|sleep|fallen/;
  /* within reach of any of the fires that throw shadows. (It was one circle round the middle of them all, no wider than 34 m: with fires burning far apart, nobody beside the nearest one had a shadow) */
  let nP = null, nN = 0; const near = (x, z) => { for (let i = 0; i < nN; i++) { const a = x - nP[i * 4], b = z - nP[i * 4 + 2], r = Math.min(11, nP[i * 4 + 3]); if (a * a + b * b < r * r) return true; } return false; };
  /* a scene puts some of the living out of sight (C117.hid): no shadow from them. The player is as tall as their eyes are high, whether they stand, crouch, kneel or sit at a meal */
  const tall = () => Math.hypot(camEx - P.x, camEz - P.z) < .7 && !bmOn ? cl(camEy - P.y + .1, .3, 1.72) : P.crouch ? 1.05 : 1.64;
  function gather(PL, n) { nS = 0; nP = PL; nN = n;
    try { for (const c of C117.cast) { if (!near(c.x, c.z)) continue; const p = String(c.pose || ''), k = c.age < 13 ? .7 : 1; if (DOWN.test(p)) add(c.x, c.z, .5, c.y, c.y + .3, .9); else if (LOW.test(p)) { const up = c.k < 0 ? Math.min(1, -c.k) : 0; add(c.x, c.z, .30 - .08 * up, c.y, c.y + (.86 + .8 * up) * k, 1); } else add(c.x, c.z, .22, c.y, c.y + 1.66 * k, 1); } } catch (_) {}
    /* depth is 1 in every frame that is drawn, scene or not: only an acted shot or a mission's stage has its own cast in place of the living (asking for depth left everybody without a shadow by a fire) */
    if (!C117.stage && !CM117.on) { for (const e of ents) { if (e.dead || e.hidden || !near(e.x, e.z) || C117.hid.indexOf(e) >= 0) continue; const man = e.type === 'villager' || e.type === 'reeve' || e.type === 'husk' || e.v; add(e.x, e.z, man ? .22 : .3, e.y, e.y + (man ? 1.66 : (e.def && e.def.h) || .5), 1); }
      if (!P.dead && near(P.x, P.z)) add(P.x, P.z, .2, P.y, P.y + tall(), .92); }
    for (const t of treeCanopies) if (!t.felled && near(t.x, t.z)) add(t.x, t.z, .34, t.y, t.y + Math.max(1.4, treeTall(t) || 0), 1);
    for (const p of props) { if (!p.t || !p.t.hc || p.t.hc < .5 || !near(p.cx, p.cz)) continue; if (/fire|torch|lamp|hearth|brazier/.test(p.tid || p.t.id || '')) continue; add(p.cx, p.cz, Math.min(p.W, p.D) * .45, p.y, p.y + p.t.hc * .9, .95); } }
  /* one row a fire: FIRE rows 2i and 2i+1 hold the same thing, so reading between them is exact */
  const D0 = new Float32Array(X), T0 = new Float32Array(X), B0 = new Float32Array(X), A0 = new Float32Array(X), A1 = new Float32Array(X);
  const bin = (x, z) => { const m = Math.abs(x) + Math.abs(z) || 1e-6, da = x / m; return (z >= 0 ? .25 - .25 * da : .75 + .25 * da) * B; };
  function tables(PL, n) {
    const NF = Math.min(n, L116.NL > 4 ? 4 : 2); M.fires = NF; if (!NF) return; gather(PL, NF);
    for (let i = 0; i < NF; i++) { const lx = PL[i * 4], ly = PL[i * 4 + 1], lz = PL[i * 4 + 2], R = PL[i * 4 + 3]; D0.fill(1e9); A0.fill(0);
      for (let k = 0; k < nS; k++) { const o = k * 6, x = S16[o] - lx, z = S16[o + 1] - lz, d = Math.hypot(x, z), r = S16[o + 2]; if (d > R || d < r + .16) continue;
        /* the arc it covers: bins are not even in angle, so its two edges are looked up, and the way between them is the short one */
        const nx = -z / d * r, nz = x / d * r; let a = bin(x + nx, z + nz), b = bin(x - nx, z - nz), c = b - a; if (c > B / 2) c -= B; if (c < -B / 2) c += B; if (c < 0) { a = b; c = -c; }
        const top = (S16[o + 4] - ly) / d, foot = (S16[o + 3] - ly) / d - .1; for (let q = Math.floor(a); q <= a + c; q++) { const j = ((q % B) + B) % B; if (d < D0[j]) { D0[j] = d + r * .5; T0[j] = top; B0[j] = foot; A0[j] = S16[o + 5]; } } }
      /* a flame is as wide as a hand or two: the edges are soft, softer the farther the shadow has to go. Two passes of a small blur, and the empty bins beside take the numbers of their neighbour */
      for (let p = 0; p < 2; p++) { for (let j = 0; j < B; j++) if (D0[j] > 1e8) { const l = (j + B - 1) % B, r = (j + 1) % B, s = D0[l] < 1e8 ? l : D0[r] < 1e8 ? r : -1; if (s >= 0) { T0[j] = T0[s]; B0[j] = B0[s]; D0[j] = D0[s] + 1e-4; } }
        for (let j = 0; j < B; j++) A1[j] = (A0[(j + B - 1) % B] + 2 * A0[j] + A0[(j + 1) % B]) * .25; A0.set(A1); }
      for (let c = 0; c < X; c++) { const j = (c + B - 1) % B, o = (c + i * 2 * X) * 4; FIRE[o] = Math.round(cl(D0[j] / R, 0, 1) * 255); FIRE[o + 1] = Math.round(cl((T0[j] + 1) / 3, 0, 1) * 255); FIRE[o + 2] = Math.round(cl((B0[j] + 1) / 3, 0, 1) * 255); FIRE[o + 3] = Math.round(A0[j] * 255); }
      FIRE.copyWithin((i * 2 + 1) * X * 4, i * 2 * X * 4, (i * 2 + 1) * X * 4); } }
  /* ---- once a frame, before anything is drawn ---- */
  let last = 0; const RX = [0, 2, -2, 0, 0, 4, -4, 3, -3], RZ = [0, 0, 0, 2, -2, 3, -3, -4, 4];
  function frame(st) {
    if (!M.on) return; const t0 = performance.now(), now = t0 / 1000, dt = Math.min(.1, last ? now - last : .1), first = !last; last = now;
    if (verG < 0) { verG = worldVer; tG = now; ground(); } else if (!making && verG !== worldVer && now - tG > 6) { verG = worldVer; tG = now; making = remake(); }
    if (making) { const end = t0 + limit(); do if (making.next().done) { making = null; take(false); break; } while (performance.now() < end); }
    const D = st.D, key = Math.round(D[0] * 90) + ':' + Math.round(D[1] * 90) + ':' + Math.round(D[2] * 90); if (!sweep && key !== dirKey) { dirKey = key; startSweep(D); }
    if (rowV < Z) { if (first) views(Z); else if (!making) views(24); } if (sweep) runSweep(first ? 1e9 : 40); tables(L116.pl, L116.np); upload();
    /* the eye: how much sun and sky reach the place it stands in */
    const x = cl(Math.floor(camEx), 0, X - 1), z = cl(Math.floor(camEz), 0, Z - 1), i = x + z * X; let open = 1; try { open = HH.light16.open(x, z) / 255; } catch (_) {}
    const shade = cl((So[i] - camEy) * .8, 0, 1), day = cl(st.s * 4 + .2, 0, 1), sun = (1 - shade) * day * (1 - (st.wet || 0) * .8), dark = 1 - day;
    let want = 1.05 + .24 * day + .20 * shade * day * (1.2 - .5 * open) - .04 * sun;
    /* under a roof of rock or in a house there is no sky at all: the lens opens well there, and the day outside the mouth burns bright, as it does on film */
    let roof = 0; for (let k = 0; k < 9; k++) { const u = cl(x + RX[k], 0, X - 1), v = cl(z + RZ[k], 0, Z - 1); if (topOpq[u + v * SX] > camEy + .6) roof += k ? .075 : .4; } want += .62 * roof * day; M.roof = roof;
    /* looking into the sun the lens closes: land and people go dark against it, and the sky keeps its colour */
    const T = st.sunT, mu = T ? -(mView[2] * T[0] + mView[6] * T[1] + mView[10] * T[2]) : 0, k = cl((mu - .55) / .42, 0, 1); want *= 1 - .26 * k * k * (3 - 2 * k) * sun * cl(1.3 - st.s, 0, 1);
    M.ex += (want - M.ex) * (first ? 1 : 1 - Math.exp(-dt / .9)); if (!(M.ex > 0 && M.ex < 9)) M.ex = 1.05;   /* one picture taken from nowhere (a camera that is not a number) must not leave the island black for good: 30 Dec 2026 */
    const wet = st.wet || 0, fog = WX.fog || 0, still = cl(1 - Math.abs(st.s) * 3.2, 0, 1); M.haze = .0013 + .0012 * still + .003 * wet + .012 * fog; M.dim = cl(-st.s * 3.4 + .1, 0, 1) * .94; M.glow = (.004 + .008 * still * (1 - wet) + .035 * fog + .012 * wet) * cl(1.15 - st.s * 3, 0, 1);
    M.ms += (performance.now() - t0 - M.ms) * .1;
  }
  const Q = new Float32Array(4), U = new Float32Array(4), PS = new Float32Array([B / X, 1.5 / X, (Z + 1) / H, 2 / H]);
  function send(u) { gl.uniform1i(u.uL116X, SLOT); const off = !M.on || !M.tex || stageOff(); Q[0] = 1 / X; Q[1] = 1 / H; Q[2] = off ? 0 : SY; Q[3] = off ? 0 : M.fires; gl.uniform4fv(u.uL116XS, Q); if (u.uL116PS) gl.uniform4fv(u.uL116PS, PS); U[0] = M.on ? M.ex : 1; U[1] = M.on ? M.haze : 0; U[2] = M.on ? M.dim : 0; U[3] = M.on ? M.glow : 0; if (u.uL116E) gl.uniform4fv(u.uL116E, U); }
  const stageOff = () => P.headWater || (C117.depth && C117.stage && C117.stage.off16) || false;
  const GL = new Float32Array(8), GC = new Float32Array(8), ML = new Float32Array(12), MC = new Float32Array(12);
  /* the three nearest fires, for the mist of the screen pass (014): by day they are lost in it */
  function mist(u) { const k = M.on && L116.st && !P.headWater ? cl(1.1 - (L116.st.s || 0) * 4, 0, 1) : 0; for (let i = 0; i < 3; i++) { const o = i * 4, on = k > 0 && i < L116.np && L116.pl[o + 3] > 0; ML[o] = L116.pl[o] - camEx; ML[o + 1] = L116.pl[o + 1] - camEy; ML[o + 2] = L116.pl[o + 2] - camEz; ML[o + 3] = Math.max(3, L116.pl[o + 3] * .6); MC[o] = L116.pc[o]; MC[o + 1] = L116.pc[o + 1]; MC[o + 2] = L116.pc[o + 2]; MC[o + 3] = on ? k : 0; }
    const a = u['uGl[0]'] || u.uGl, b = u['uGc[0]'] || u.uGc; if (a) gl.uniform4fv(a, ML); if (b) gl.uniform4fv(b, MC); }
  /* for the test: all of it in one go as it was, or to the end of what has begun */
  const whole = () => { ground(); views(Z); finish(); }, finish = () => { if (making) { while (!making.next().done); making = null; take(false); } if (rowV < Z) views(Z); if (!sweep && L116.st) { dirKey = ''; startSweep(L116.st.D); } if (sweep) runSweep(1e9); };
  const api = { M, SLOT, tops: () => O/* how high everything stands, metre by metre: rain asks (055zzzzzzzzq) */, whole, finish, begin: () => { making = remake(); }, fresh: () => { verG = -1; last = 0; making = null; }, frame, tables, mist, row: i => ({ n: nS, on: [...S16.subarray(0, Math.min(nS, 12) * 6)].map(v => +v.toFixed(2)), a: Array.from({ length: X }, (_, c) => FIRE[(c + i * 2 * X) * 4 + 3]).filter(v => v > 0).length }), send(u) { send(u); }, sky(u) { if (!u.uL116E) return; U[0] = M.on ? M.ex : 1; U[1] = 0; U[2] = M.on ? M.dim : 0; U[3] = M.on ? M.glow : 0; gl.uniform4fv(u.uL116E, U); for (let i = 0; i < 2; i++) { const o = i * 4, on = L116.pl[o + 3] > 0; GL[o] = L116.pl[o] - camEx; GL[o + 1] = L116.pl[o + 1] - camEy; GL[o + 2] = L116.pl[o + 2] - camEz; GL[o + 3] = L116.pl[o + 3] * .6; GC[o] = L116.pc[o]; GC[o + 1] = L116.pc[o + 1]; GC[o + 2] = L116.pc[o + 2]; GC[o + 3] = on ? 1 : 0; } const a = u['uGl[0]'] || u.uGl, b = u['uGc[0]'] || u.uGc; if (a) gl.uniform4fv(a, GL); if (b) gl.uniform4fv(b, GC); } };
  return api;
})();
HH.on('startGame:before', () => TLIGHT16.fresh(), { id: 'truelight16-another-world', owner: 'claudeA' });   /* another world: its first picture makes all of it at once */
/* the lights are known: make the tables. The old top-down shadow picture (009) is drawn by nobody while this light is on */
{ const old = l116Lights; l116Lights = function (st) { const r = old.apply(this, arguments); try { TLIGHT16.frame(st); } catch (e) { TLIGHT16.M.err = String(e && e.stack || e); } return r; }; }
{ const old = shBuild; shBuild = function () { if (L116.active) return; return old.apply(this, arguments); }; }
{ const old = shBind; shBind = function () { const r = old.apply(this, arguments); if (L116.active && TLIGHT16.M.tex) { gl.activeTexture(gl.TEXTURE0 + TLIGHT16.SLOT); gl.bindTexture(gl.TEXTURE_2D, TLIGHT16.M.tex); gl.activeTexture(gl.TEXTURE0); } return r; }; }
/* 6. The land faded into haze between about 50 and 165 m, and everything standing on it between 40 and 78: homes, walls, boulders and trees stood as white cut-outs before a clear
   hill. Now they fade with the ground they stand on. Trees stop being drawn sooner than that, so over the last few metres they thin out a grain at a time (055zzzzz5) */
{ const old = setFogU; setFogU = function (p, near, far) { const r = old.apply(this, arguments), M = TLIGHT16.M; if (!p || !p.u || p === progT) return r;
  const d = FARS[S.dist] || 66, leaf = p.u.uLeaf16 || p.u.uBark16, own = !M.on || bmOn || IN.on || P.headWater || (WX.fog || 0) > .25 || far > d * 1.25 || far < d * .85 || (C117.depth && C117.stage && C117.stage.marine16) || (typeof TC112 !== 'undefined' && TC112.rk > .01) || (typeof FL16 !== 'undefined' && FL16.O && FL16.O.haze > .05);
  if (leaf && typeof PLANTFEEL16 !== 'undefined') PLANTFEEL16.end = own ? 1e5 : Math.min(170, d * (typeof PQ !== 'undefined' ? PQ.tree : 2.2)) * (typeof FOG119 !== 'undefined' && FOG119.on ? FOG119.fac || 1 : 1);
  if (own) return r; const den = typeof FOG119 !== 'undefined' && FOG119.on ? Math.min(1, FOG119.dens || 0) : 0; gl.uniform1f(p.u.uFogNear, d * .75 * (1 - .24 * den)); gl.uniform1f(p.u.uFogFar, Math.max(165, d * 1.7)); return r; }; }
HH.trueLight16 = TLIGHT16; window.TLIGHT16 = TLIGHT16;
/* ===================== [TRUE LIGHT 16] END ===================== */
