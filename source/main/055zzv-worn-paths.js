/* ===================== [WORN16] paths are worn earth, not laid strips · lead =====================
   Jessie, 16 Dec: "the paths are intersections all ugly", then four photos of what a path should be: a footpath
   trodden through long grass, a red-earth cart track with grass closing in at its edges, a two-rut track with a green
   strip down the middle, and a dirt track whose edges crumble into pebbles.
   Why it looked wrong: every footpath and dirt lane was a separate ribbon of square 'path' tiles laid on the ground,
   with a dark strip along each edge. Where two paths crossed or merged, the ribbons and strips lay over one another.
   What a path really is: ground worn bare by feet, hooves and wheels. Where two paths meet, the ground is worn by both,
   so there is no seam. This module paints that wear into the terrain itself:
   - a top-down wear map (2 texels a metre) is rasterised from the road network: for each texel, how near it is to a
     path's middle. Every path writes the most worn value, so crossings and merges are one worn patch (a union);
   - the terrain shader (000 ground(), worn16) lays bare red-brown earth over that, with a ragged edge where grass
     tufts creep in, packed darker ruts (two on a cart lane, one trodden line on a footpath), the green strip
     between a lane's ruts, scattered pebbles, trampled browner grass along the edges, and puddles in the ruts after
     rain (the field wetness WEB16 already gives the ground);
   - the old tile ribbons, their edge strips and junction caps are no longer drawn for footpaths and dirt lanes where
     the ground below is natural terrain (049 roads()). Cobbled streets keep their stones and curbs.
   Soil colour: Tenerife's lowland and mid-slope soils are brown to reddish-brown, from weathered volcanic ash and
   basalt [S/G, see docs/WORN-PATHS.md]. Cost: one 640x640 two-channel texture, rebuilt only when the road network
   changes, and one texture read per ground pixel. Nothing per frame on the CPU. */
(function () {
  'use strict';
  const R = 2, N = SX * R, A = { on: true, tex: null, key: '', builds: 0, ms: 0, cells: 0, data: null, lost: false };
  const dirt = T => !!T && T.blk === 'path' && !T.curb;
  function build() {
    const t0 = performance.now();
    if (!A.data) A.data = new Uint8Array(N * N * 2);
    const D = A.data; D.fill(0); let cells = 0;
    const put = (x, z, v, lane) => { const X = Math.floor(x * R), Z = Math.floor(z * R); if (X < 0 || Z < 0 || X >= N || Z >= N) return; const i = (X + Z * N) * 2; if (v > D[i]) { if (!D[i]) cells++; D[i] = v; } if (lane && v > 0 && D[i + 1] < 255) D[i + 1] = 255; };
    for (const s of net.segs) {
      const T = RT[s.t]; if (!dirt(T)) continue; const S = segSamples(s); if (!S || !S.length) continue;
      const h = T.w / 2, lane = T.w >= 2, reach = h * 1.6;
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
        if (now - lastCheck > 400 || !A.tex) { lastCheck = now; const k = keyNow(); if (k !== lastKey || !A.tex) { lastKey = k; A.key = k; build(); } }
        const act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.activeTexture(act);
        gl.uniform1i(p.u.uPathM, 9); gl.uniform1f(p.u.uPathOn, 1); gl.uniform1f(p.u.uPathW, 1 / SX);
      }
    } catch (e) { A.on = false; A.err = String(e && e.message || e); }
    return r;
  };
  try { gl.canvas.addEventListener('webglcontextlost', () => { A.lost = true; lastKey = ''; }); } catch (_) {}
  /* the road ribbon builder asks this before laying a footpath or dirt lane tile: natural ground below is painted
     worn instead (049 roads()) */
  A.paints = (T, x, z) => A.on && dirt(T) && typeof rfCell === 'function' && rfCell(Math.floor(x), Math.floor(z));
  A.rebuild = () => { lastKey = ''; };
  HH.worn16 = A; window.WORN16 = A;
})();
/* ===================== [WORN16] END ===================== */
