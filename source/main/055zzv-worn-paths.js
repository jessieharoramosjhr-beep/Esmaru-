/* ===================== [WORN16] paths are worn earth, not laid strips · lead =====================
   Jessie, 16 Dec: "the paths are intersections all ugly", then four photos, then: "it should look like the fourth
   photo the others just happen to be in modern day" (a bare earth track, fine sandy earth down the middle, coarse gravel
   crowding its edges and crumbling into the ground), and "keep the grass and flowers on the side as a different type
   of path" (asked: a Meadow Path, the same earth edged with long grass and wildflowers, as the trodden path in the
   first photo).
   Why it looked wrong: every footpath and dirt lane was a separate ribbon of square 'path' tiles laid on the ground,
   with a dark strip along each edge. Where two paths crossed or merged, the ribbons and strips lay over one another.
   What a path really is: ground worn bare by feet and hooves. Where two paths meet, the ground is worn by both, so
   there is no seam. This module paints that wear into the terrain itself:
   - a top-down wear map (2 texels a metre) is rasterised from the road network: for each texel, how near it is to a
     path's middle. Every path writes the most worn value, so crossings and merges are one worn patch (a union);
   - the terrain shader (000 ground(), worn16) lays bare earth over that, as in the fourth photo: fine sandy brown earth
     down the middle, darker coarse gravel crowding the edges and crumbling out as loose stones into the grass,
     trampled browner grass beside it, and after rain darker earth with puddles in the low spots (the field wetness
     WEB16 already gives the ground). No ruts and no lines: nothing modern;
   - the old tile ribbons, their edge strips and junction caps are no longer drawn for footpaths and dirt lanes where
     the ground below is natural terrain (054h roads111, 049 roads()). Cobbled streets keep their stones and curbs;
   - the Meadow Path (RT[12]): the same earth, with long grass tufts and wildflower patches planted thick along both
     sides (the meadow's own meshes, 055zc), put into the grass-edge cells each time they are rebuilt (031).
   Soil colour: Tenerife's lowland and mid-slope soils are brown to reddish-brown, from weathered volcanic ash and
   basalt; the path is a sandy brown, after the photo [S/G, see docs/WORN-PATHS.md]. Cost: one 640x640 two-channel
   texture, rebuilt only when the road network changes, and one texture read per ground pixel. Nothing per frame on
   the CPU. */
(function () {
  'use strict';
  /* a laid path's own cells live in roadFoot (008; roadT/roadG hold only its verges): shared for the route search (002 findPath) and the desire lines */
  try { window.__roadFoot16 = roadFoot; } catch (_) {}
  const R = 2, N = SX * R, A = { on: true, tex: null, key: '', builds: 0, ms: 0, cells: 0, data: null, lost: false };
  const dirt = T => !!T && T.blk === 'path' && !T.curb;
  /* how far the earth reaches each side of the centre line. Jessie, 16 Dec, of the Meadow Path at eye height: "Literally
     something like this is all I want", then "A littler wider tho": a footpath's earth is about 1.45 m across, a lane's 2.4 m */
  const half = A.half = T => T.w / 2 * (T.w < 2 ? 1.45 : 1.2);
  // Wear the ground the residents can actually reach. Cache the paths per
  // village, stamp into the existing texture, and leave the door stones bare.
  let village=null,approaches=[];
  function frontPaths16(put) {
    if(typeof VALE63==='undefined'||!VALE63.made||!VALE63.structures?.length)return;
    if(village!==VALE63.structures){
      village=VALE63.structures;approaches=[];
      const well=props.find(p=>p.tid==='well');
      const ex=well?well.cx|0:spawn.cx,ez=well?well.cz|0:spawn.cz,ey=well?well.y|0:spawn.gy+1;
      const goal=nearGoal(ex,ez,ey,3);
      for(const h of village){
        if(!h.style82||h.removed)continue;
        const x=h.x+MID81,z=h.z+MID81+7;
        const ids=findPath(x,h.y+1,z,goal,ex,ey,ez,3200);
        if(ids?.length)approaches.push({h,ids});
      }
    }
    for(const a of approaches){
      if(a.h.removed)continue;
      let ax=a.h.x+MID81+.5,az=a.h.z+MID81+7.5;
      for(const id of a.ids){
        const x=id%SX+.5,z=Math.floor(id/SX)%SZ+.5;
        const w=.81+.10*Math.sin(x*.71-z*.52);
        for(let k=1;k<=2;k++)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
          const u=ax+(x-ax)*k*.5+i*.5,v=az+(z-az)*k*.5+j*.5;
          const amount=1-Math.sqrt(i*i+j*j)*.5/(1.6*w);
          if(amount>0)put(u,v,Math.round(241*amount),false);
        }
        ax=x;az=z;
      }
    }
    A.homePaths=approaches.length;
  }
  /* two trails side by side are one trail. Feet do not keep off a strip of grass a stride wide between them: what lies between two worn sides less than a metre and a half apart is worn as well
     (31 Dec 2026: from the Reed House to the square a strip of grass ran down the middle; Jessie wants no such strip). A fork stays a fork: it opens where the two are farther apart */
  let src = null;
  function joinNear(D) {
    if (!src || src.length !== N * N) src = new Uint8Array(N * N); for (let i = 0; i < src.length; i++) src[i] = D[i * 2]; let n = 0; const G = 3, W1 = 120;
    for (let z = G; z < N - G; z++) for (let x = G, i = z * N + G; x < N - G; x++, i++) { if (src[i] >= W1) continue; let best = 0;
      for (let q = 0; q < 4; q++) { const s = q === 0 ? 1 : q === 1 ? N : q === 2 ? N + 1 : N - 1, far = q < 2 ? 3 : 2; let a = 0, b = 0, da = 0, db = 0; for (let k = 1; k <= far; k++) { if (!da && src[i + s * k] >= W1) { a = src[i + s * k]; da = k; } if (!db && src[i - s * k] >= W1) { b = src[i - s * k]; db = k; } } if (da && db && da + db <= far + 1) best = Math.max(best, Math.min(a, b)); }
      if (best) { D[i * 2] = Math.max(D[i * 2], Math.round(best * .92)); n++; } }
    return n;
  }
  function build() {
    const t0 = performance.now();
    if (!A.data) A.data = new Uint8Array(N * N * 2);
    const D = A.data; D.fill(0); let cells = 0;
    const put = (x, z, v, lane) => { const X = Math.floor(x * R), Z = Math.floor(z * R); if (X < 0 || Z < 0 || X >= N || Z >= N) return; const i = (X + Z * N) * 2; if (v > D[i]) { if (!D[i]) cells++; D[i] = v; } if (lane && v > 0 && D[i + 1] < 255) D[i + 1] = 255; };
    for (const s of net.segs) {
      const T = RT[s.t]; if (!dirt(T)) continue; const S = segSamples(s); if (!S || !S.length) continue;
      const h = half(T), lane = T.w >= 2, reach = h * 1.6;
      for (let k = 0; k < S.length; k++) {
        const a = S[k], b = S[k + 1] || a, L = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]), steps = Math.max(1, Math.ceil(L / .22));
        for (let j = 0; j < (b === a ? 1 : steps); j++) {
          const t = j / steps, px = a.p[0] + (b.p[0] - a.p[0]) * t, pz = a.p[1] + (b.p[1] - a.p[1]) * t, nx = a.nx + (b.nx - a.nx) * t, nz = a.nz + (b.nz - a.nz) * t, nl = Math.hypot(nx, nz) || 1;
          for (let o = -reach; o <= reach + 1e-6; o += .22) { const d = Math.abs(o) / h; put(px + nx / nl * o, pz + nz / nl * o, Math.round(255 * Math.max(0, 1 - d / 1.6)), lane); }
        }
      }
    }
    /* the oldest worlds' paths are 'path' blocks with no network segment: wear each such cell as a footpath patch */
    for (let i = 0; i < roadG.length; i++) {
      if (roadG[i] !== 1 || roadT[i]) continue; const x = i % SX, z = (i / SX) | 0;
      for (let dz = -1; dz <= 2; dz++) for (let dx = -1; dx <= 2; dx++) { const cx = x + .5 + dx * .5 - .25, cz = z + .5 + dz * .5 - .25, d = Math.hypot(cx - x - .5, cz - z - .5) / .5; put(cx, cz, Math.round(255 * Math.max(0, 1 - d / 1.6)), false); }
    }
    frontPaths16(put);
    /* desire lines (055zzy TREAD16): ground worn by feet alone, with no path laid, joins the same map */
    if (A.extra) try { A.extra(put); } catch (e) { A.err = String(e && e.message || e); }
    A.joined = joinNear(D);
    if (!A.tex || A.lost) { A.tex = gl.createTexture(); A.lost = false; }
    const act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, N, N, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, D);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(act);
    A.builds++; A.cells = cells; A.ms = +(performance.now() - t0).toFixed(1);
  }
  /* the network, and (at most every 15 s) the world, for the oldest worlds' path blocks */
  let wvT = 0, wv = 0; const keyNow = () => { const t = performance.now(); if (t - wvT > 15000) { wvT = t; wv = typeof worldVer !== 'undefined' ? worldVer : 0; } return net.ver + ':' + net.segs.length + ':' + wv + ':' + SEED; };
  let lastCheck = 0, lastKey = '';
  const old = setFogU;
  setFogU = function (p) {
    const r = old.apply(this, arguments);
    try {
      if (p === progT && p.u.uPathOn) {
        if (!A.on || !running) { gl.uniform1f(p.u.uPathOn, 0); return r; }
        const now = performance.now();
        if (now - lastCheck > 400 || !A.tex) { lastCheck = now; const k = keyNow(); if (k !== lastKey || !A.tex) { lastKey = k; A.key = k; build(); A.netChanged(); } }
        const act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.activeTexture(act);
        gl.uniform1i(p.u.uPathM, 9); gl.uniform1f(p.u.uPathOn, A.dbg || 1); gl.uniform1f(p.u.uPathW, 1 / SX);
      }
    } catch (e) { A.on = false; A.err = String(e && e.message || e); }
    return r;
  };
  try { gl.canvas.addEventListener('webglcontextlost', () => { A.lost = true; lastKey = ''; }); } catch (_) {}
  /* the road ribbon builder asks this before laying a footpath or dirt lane tile: natural ground below is painted
     worn instead (049 roads()) */
  A.paints = (T, x, z) => A.on && dirt(T) && typeof rfCell === 'function' && rfCell(Math.floor(x), Math.floor(z));
  A.rebuild = () => { lastKey = ''; };
  /* even light on graded path ground. The road grade (009 RF) flattens a path into the slope, so the ground light baked per
     vertex sees the voxel steps beside it as cast shadow (vSun) and the small cut and fill banks as dark slopes (vShade):
     parallel dark strips along every path (Jessie: "without the green stuff on the outside just the path"). Where the
     grade touches a vertex the sun is read above the highest ground within two cells (the voxel steps the grade hides) and the slope shade is kept light. Meshing
     only, nothing per frame */
  const graded = (vx, vz) => A.on && typeof RF !== 'undefined' && RF.w && vx >= 0 && vz >= 0 && vx <= SX && vz <= SZ && RF.w[vx + vz * RFW] > 0;
  if (typeof vSun === 'function') { const o = vSun; vSun = function (vx, vz, fb) { if (vx < 1 || vz < 1 || vx >= SX || vz >= SZ || !graded(vx, vz)) return o.apply(this, arguments);
    let H = 0; for (let dz = -2; dz <= 1; dz++) for (let dx = -2; dx <= 1; dx++) { const X = vx + dx, Z = vz + dz; if (X >= 0 && Z >= 0 && X < SX && Z < SZ) H = Math.max(H, terrainHeights[X + Z * SX]); }
    let s = 0; for (let dz = -1; dz <= 0; dz++) for (let dx = -1; dx <= 0; dx++) { let v = sunFrac(vx + dx, H + 1, vz + dz); if (v === 0 && get(vx + dx, H + 1, vz + dz)) v = fb; s += v; }
    /* a lane cut into a slope still read its own banks as sky lost (.62 / .81 / 1 in metre steps across the bed): on the
       graded bed keep the baked sun near full; real cast shadows come from the shadow map (031 L116) (fix, 16 Dec) */
    return Math.max(s * .25, .92); }; }
  /* the voxel ambient occlusion of a top face also reads the steps the grade hides (up to 10 % darker in 1 m rows, crisp at
     each quad): on graded ground a top corner is unoccluded (fix, 16 Dec) */
  if (typeof aoAt === 'function') { const o = aoAt; aoAt = function (x, y, z, F, c) { if (F && F.n && F.n[1] === 1 && c && graded(x + c[0], z + c[2])) return 3; return o.apply(this, arguments); }; }
  if (typeof vShade === 'function') { const o = vShade; vShade = function (vx, vz) { const v = o.apply(this, arguments); return graded(vx, vz) ? Math.max(v, .95) : v; }; }
  /* ---------- the Meadow Path: worn earth with long grass and wildflowers along both sides ---------- */
  RT[12] = { id: 12, n: 'Meadow Path', w: 1, blk: 'path', cap: 3, cost: 1, tier: 1, lv: 1, noise: 0, spd: 1, verge: .9, meadow: 1, d: 'A trodden earth path with long grass and wildflowers thick along both sides. Quiet and slow, and pleasant to walk.' };
  A.meadow = 0;
  function meadowScatter() {
    if (typeof EDGE116 === 'undefined' || typeof IB82 === 'undefined' || !IB82.M.edgeg116m0) return; A.meadow = 0;
    const q = S.quality ?? 1, step = q >= 2 ? .28 : q >= 1 ? .36 : .5, D = A.data;
    const put = (x, z, m, sc) => { let y = null; try { y = terrainPoint111(x, z); } catch (_) {} if (y == null) y = groundY(Math.floor(x), Math.floor(z)) + 1; const k = (x >> 4) + ',' + (z >> 4);
      let c = EDGE116.cells.get(k); if (!c) { c = { x: (Math.floor(x / 16) + .5) * 16, z: (Math.floor(z / 16) + .5) * 16, y, it: [] }; EDGE116.cells.set(k, c); } c.it.push([m, x, y - .02, z, sc]); EDGE116.n++; A.meadow++; };
    for (const s of net.segs) {
      const T = RT[s.t]; if (!T || !T.meadow) continue; const Sm = segSamples(s); if (!Sm || Sm.length < 2) continue; const h = half(T);
      for (let k = 1; k < Sm.length; k++) { const a = Sm[k - 1], b = Sm[k], L = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]), n = Math.max(1, Math.round(L / step));
        for (let j = 0; j < n; j++) { const t = j / n, px = a.p[0] + (b.p[0] - a.p[0]) * t, pz = a.p[1] + (b.p[1] - a.p[1]) * t, nx = a.nx + (b.nx - a.nx) * t, nz = a.nz + (b.nz - a.nz) * t, nl = Math.hypot(nx, nz) || 1;
          for (const side of [-1, 1]) { const hh = i => hash81(Math.floor(px * 3) * 7 + i + (side > 0 ? 991 : 0), Math.floor(pz * 3) * 5 + i, 1600 + i);
            const o = side * (h + .08 + hh(1) * hh(2) * 1.05), x = px + nx / nl * o, z = pz + nz / nl * o, X = Math.floor(x), Z = Math.floor(z);
            if (X < 2 || Z < 2 || X >= SX - 2 || Z >= SZ - 2) continue; const g = groundY(X, Z); if (g < SEA + 1) continue; const gb = world[IDX(X, g, Z)]; if (gb !== GRASS && gb !== DIRT && gb !== BID.path) continue; if (get(X, g + 1, Z)) continue;
            if (lotAt[X + Z * SX] > 0) continue; if (Math.abs(groundY(X + 1, Z) - g) > 1 || Math.abs(groundY(X, Z + 1) - g) > 1) continue;
            if (D && D[(Math.floor(x * R) + Math.floor(z * R) * N) * 2] > 80) continue; /* on a path's earth (this one's or a crossing path's) */
            const patch = hash81(Math.floor(x / 3), Math.floor(z / 3), 1620), flw = hh(3) < (patch > .55 ? .5 : .14);
            put(x, z, flw ? 'edgef116m' + Math.floor(hh(4) * 3) : 'edgeg116m' + Math.floor(hh(5) * 4), flw ? .85 + .4 * hh(6) : 1.1 + .55 * hh(6));
            if (!flw && hh(7) < .4) put(x + (hh(8) - .5) * .5, z + (hh(9) - .5) * .5, 'edgeg116m' + Math.floor(hh(10) * 4), 1 + .5 * hh(11)); } } } }
  }
  /* Jessie, 16 Dec: "without the green stuff on the outside just the path". The roadside tufts and flowers (031 edge grass,
     055zc meadow grass) are cleared from an ordinary footpath or lane and a metre and a bit beyond its earth; only the
     Meadow Path keeps them, as its own kind of path */
  A.cleared = 0;
  function clearVerges() {
    if (typeof EDGE116 === 'undefined' || !A.on) return; const M = new Uint8Array(N * N); let any = 0;
    for (const s of net.segs) {
      const T = RT[s.t]; if (!dirt(T) || T.meadow) continue; const S = segSamples(s); if (!S || !S.length) continue; const reach = half(T) + 1.3;
      for (let k = 0; k < S.length; k++) { const a = S[k], b = S[k + 1] || a, L = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]), steps = Math.max(1, Math.ceil(L / .4));
        for (let j = 0; j < (b === a ? 1 : steps); j++) { const t = j / steps, px = a.p[0] + (b.p[0] - a.p[0]) * t, pz = a.p[1] + (b.p[1] - a.p[1]) * t;
          if (!A.paints(T, px, pz)) continue;
          for (let dz = -reach; dz <= reach; dz += .4) for (let dx = -reach; dx <= reach; dx += .4) { if (dx * dx + dz * dz > reach * reach) continue; const X = Math.floor((px + dx) * R), Z = Math.floor((pz + dz) * R); if (X >= 0 && Z >= 0 && X < N && Z < N) { M[X + Z * N] = 1; any = 1; } } } } }
    if (A.extraMask) try { if (A.extraMask(M, N, R)) any = 1; } catch (e) { A.err = String(e && e.message || e); }
    if (!any) return;
    for (const c of EDGE116.cells.values()) { const it = c.it; let w = 0; for (let i = 0; i < it.length; i++) { const q = it[i], X = Math.floor(q[1] * R), Z = Math.floor(q[3] * R); if (X >= 0 && Z >= 0 && X < N && Z < N && M[X + Z * N]) { A.cleared++; EDGE116.n--; continue; } it[w++] = q; } it.length = w; }
  }
  /* the old road dressing (009 roadExtras) still laid, along every footpath and lane, two dark mud strips each side (baked
     shade .44 and .62), two wheel-rut strips down a lane and a pale grit line down a footpath: the parallel stripes left in
     the shots once the ribbons were gone (traced 16 Dec: they stay with the 031 light off and at noon, and the terrain
     mesh under them is evenly lit). Jessie: "just the path", no ruts, no lines. The original skips road types marked
     hidden, so the dirt path types are hidden for that one call; the wrappers after it (bridges, tunnels, retaining
     walls) do not read the flag and keep their pieces. Cobbled streets keep their curbs */
  if (typeof roadExtras === 'function') { const old = roadExtras; roadExtras = function (V) {
    if (!A.on) return old.apply(this, arguments); const keep = [];
    try { for (const k in RT) { const T = RT[k]; if (dirt(T) && !T.hidden) { T.hidden = true; keep.push(T); } } } catch (_) {}
    try { return old.apply(this, arguments); } finally { for (const T of keep) T.hidden = false; } }; }
  if (typeof l116EdgeBuild === 'function') { const old = l116EdgeBuild; l116EdgeBuild = function () { const r = old.apply(this, arguments); A.cleared = 0; try { clearVerges(); } catch (e) { A.err = String(e && e.message || e); } try { meadowScatter(); } catch (e) { A.err = String(e && e.message || e); } return r; }; }
  /* a new or changed path rebuilds the grass edge at once (it otherwise waits for the world to change) */
  let netSeen = '';
  A.netChanged = () => { const k = net.ver + ':' + net.segs.length; if (k === netSeen) return; netSeen = k; try { if (typeof EDGE116 !== 'undefined' && net.segs.some(s => dirt(RT[s.t]))) EDGE116.ver = -1; } catch (_) {} };
  HH.worn16 = A; window.WORN16 = A;
})();
/* ===================== [WORN16] END ===================== */
