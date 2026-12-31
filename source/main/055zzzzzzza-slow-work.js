/* =====================================================================================================================
   055zzzzzzza SLOWWORK16: what is worked out for the whole island is worked out a little in every picture, nearest first,
   instead of all at once. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "Can you make sure that the performance on iPhone 13 and 14 and Chromebook and like everything is like
   really good? Like I want the game to run extremely smoothly. [...] it moves so slowly and you can't even move the camera without
   it like taking like 4 seconds like lagging."
   Why: whenever anything in the world changed (a lamp lit, a stool put down, a hole dug), the next picture did all this in one go:
     the ground's height map (031 l116HeightTex: how slopes shade and how much open sky a place sees): 260 to 416 thousandths of a
       second on a fast computer, every 2.5 seconds while things change. Half of that was one line in 055zzzzz9 which wrote down all
       houses and joined them into one text for every one of the 102,400 squares of the island;
     the lie of the fog (039 fog9Map): 120 to 184 thousandths, although it depends on the height of the ground alone.
   And with a road on the island this never stopped: working out the lie of the roads again gave a new road each time, equal to the last.
   What:
     1. how much open sky a place sees asks for the houses once a change, not once a square;
     2. the height map is made in strips of sixteen rows, the strip you stand in first, each sent to the graphics chip as soon as it is
        done; the strips not yet done keep what they had. The very first one is made whole, behind the loading screen;
     3. the fog's map is left alone as long as no ground was raised or dug, and is made row by row when it was;
     4. the lie of the roads that comes out the same as before counts as the same road.
   The numbers are the same to the last bit (tests/slow-work.cjs compares them). One job at a time, a few thousandths of a second at
   most in a picture; nothing is allocated in a picture. Off with ?slowwork=old.
   ===================================================================================================================== */
HH.slow16 = (() => {
  const api = { on: !/[?&]slowwork=old/.test(location.search), err: null, ground: 0, strips: 0, fog: 0, fogSame: 0, roads: 0, roadSame: 0, most: 0, now: '' };
  const N = SX, ROWS = 16, clampN = (v, m) => v < 0 ? 0 : v > m ? m : v;
  const limit = () => S.phone1202 === true ? 1.6 : 3;

  /* 1. the open sky over a place (055zzzzz9): the same table, asked for the houses once a change */
  if (HH.light16 && typeof VLIGHT16 !== 'undefined') { const open0 = HH.light16.open; let ver = NaN, trees = -1, seed = null, A = null;
    HH.light16.open = function (x, z) { if (!api.on || ver !== worldVer || trees !== treeCanopies.length || seed !== SEED || A !== VLIGHT16.open || !A) { const r = open0(x, z); ver = worldVer; trees = treeCanopies.length; seed = SEED; A = VLIGHT16.open; return r; } return A[x + z * SX]; }; }

  /* 2. the ground's height map (031), the same arithmetic row by row */
  let H = null, D = null, sub = null, have = null, order = null, job = 0, strip = -1, row = 0;
  const heights = z => {
    if (have[z] === job) return; have[z] = job; const o = z * (N + 1), Z = Math.min(z, N - .001);
    for (let x = 0; x <= N; x++) { let h = null; try { h = terrainPoint111(Math.min(x, N - .001), Z); } catch (_) {} if (h == null) h = groundY(clampN(x, N - 1), clampN(z, N - 1)) + 1;
      if (typeof RF !== 'undefined' && RF.w && RF.w[x + z * RFW] > 0) h = naturalCornerY(x, z, h);
      H[x + o] = h; } };
  const shade = z => {
    const a = clampN(z - 1, N) * (N + 1), b = clampN(z + 1, N) * (N + 1), c = z * (N + 1), sky = HH.light16;
    for (let x = 0; x < N; x++) { const dx = (H[clampN(x - 1, N) + c] - H[clampN(x + 1, N) + c]) * .5, dz = (H[x + a] - H[x + b]) * .5, l = Math.hypot(dx, 1, dz), o = (x + z * N) * 4;
      D[o] = Math.round((dx / l * .5 + .5) * 255); D[o + 1] = Math.round((dz / l * .5 + .5) * 255); D[o + 2] = Math.round(clamp(H[x + c] / SY, 0, 1) * 255); D[o + 3] = l116DeepAt(x, z) ? 0 : sky ? sky.open(x, z) : 255; } };
  const send = z0 => { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, L116.hnTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, z0, N, ROWS, gl.RGBA, gl.UNSIGNED_BYTE, sub[z0 / ROWS]); gl.activeTexture(gl.TEXTURE0); api.strips++; };
  /* one row; true when the whole map is done */
  const groundStep = () => {
    const z0 = order[strip] * ROWS;
    if (row < ROWS + 2) heights(clampN(z0 - 1 + row, N)); else shade(z0 + row - ROWS - 2);
    if (++row < ROWS * 2 + 2) return false; send(z0); row = 0; if (++strip < order.length) return false; strip = -1; api.ground++; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, L116.hnTex); l116Shore(H); gl.activeTexture(gl.TEXTURE0); /* the shore's half, only where it is another one (055zzzzz2b) */ L116.hnT = performance.now() / 1000; return true; };
  const groundStart = () => {
    if (!H) { H = new Float32Array((N + 1) * (N + 1)); D = new Uint8Array(N * N * 4); have = new Int32Array(N + 1); order = new Uint8Array(N / ROWS); sub = Array.from(order, (_, i) => D.subarray(i * ROWS * N * 4, (i + 1) * ROWS * N * 4)); }
    job++; strip = 0; row = 0; /* the strip you stand in first, then out to both sides */ const me = clampN(Math.floor((+P.z || 0) / ROWS), order.length - 1); let n = 0; for (let d = 0; n < order.length; d++) { if (me - d >= 0) order[n++] = me - d; if (d && me + d < order.length) order[n++] = me + d; } };
  const whole = l116HeightTex; api.whole = whole; let fresh = true;
  l116HeightTex = function () {
    if (!api.on || fresh || !L116.hnTex || N % ROWS) { if (fresh) { L116.hnV = NaN; L116.hnT = -1e9; } fresh = false; strip = -1; return whole.apply(this, arguments); }
    if (strip >= 0) return; const y = typeof RF !== 'undefined' ? RF.y : null, now = performance.now() / 1000; if (L116.hnV === worldVer && L116.hnRF === y || now - L116.hnT < 2.5) return;
    L116.hnV = worldVer; L116.hnRF = y; L116.hnT = now; groundStart(); };

  /* 3. the lie of the fog (039 fog9Map): the same arithmetic row by row, and only when the ground is another one */
  let G = null, F = null, phase = -1, at = 0;
  const hs = [0, 0];
  const blurRow = (A, T, r, z) => { let s = 0, n = 0; const o = z * SX; for (let x = -r; x < SX + r; x++) { if (x + r < SX) { s += A[x + r + o]; n++; } if (x - r - 1 >= 0) { s -= A[x - r - 1 + o]; n--; } if (x >= 0 && x < SX) T[x + o] = s / n; } };
  const blurCol = (T, O, r, x) => { let s = 0, n = 0; for (let z = -r; z < SZ + r; z++) { if (z + r < SZ) { s += T[x + (z + r) * SX]; n++; } if (z - r - 1 >= 0) { s -= T[x + (z - r - 1) * SX]; n--; } if (z >= 0 && z < SZ) O[x + z * SX] = s / n; } };
  const unit = v => Math.max(0, Math.min(1, v));
  const fogRow = z => { const { srf, B5, B3, D: O } = F, I = F.I, q = .7071;
    for (let x = 0; x < SX; x++) { const i = x + z * SX, land = G[i] > SEA, gx = B3[Math.min(SX - 1, x + 2) + z * SX] - B3[Math.max(0, x - 2) + z * SX], gz = B3[x + Math.min(SZ - 1, z + 2) * SX] - B3[x + Math.max(0, z - 2) * SX], g2 = Math.hypot(gx, gz);
      const face = land && g2 > .25 ? (-gx / g2 * q - gz / g2 * -q) * Math.min(1, g2) : 0, side = ((x - I.cx) * q + (z - I.cz) * -q) / I.r, wet = unit(.5 + side * .42 + face * .25 + ((typeof vn82 === 'function' ? vn82(x * .03, 7.7, z * .03) : .5) - .5) * .25);
      O[i * 4] = Math.round(unit((srf[i] - hs[0]) / hs[1]) * 255); O[i * 4 + 1] = Math.round((land ? unit((B5[i] - srf[i]) / 2.5) : 0) * 255); O[i * 4 + 2] = Math.round(wet * 255); O[i * 4 + 3] = land ? 255 : 0; } };
  const fogStep = () => {
    if (phase === 0) { const { srf } = F, e = Math.min(G.length, at + SX * 8); for (let i = at; i < e; i++) { const h = G[i]; srf[i] = h > SEA && h < SY ? h + 1 : SEA + .88; } at = e; if (at >= G.length) { phase = 1; at = 0; } return false; }
    if (phase <= 4) { const { srf, T, B5, B3 } = F; if (phase === 1) blurRow(srf, T, 5, at); else if (phase === 2) blurCol(T, B5, 5, at); else if (phase === 3) blurRow(srf, T, 3, at); else blurCol(T, B3, 3, at); if (++at >= SX) { phase++; at = 0; } return false; }
    fogRow(at); if (++at < SZ) return false;
    gl.bindTexture(gl.TEXTURE_2D, FOG119.htex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SX, SZ, gl.RGBA, gl.UNSIGNED_BYTE, F.D); FOG119.hs = [hs[0], hs[1]]; phase = -1; api.fog++; return true; };
  const same = () => { if (!G || G.length !== terrainHeights.length) return false; for (let i = 0; i < G.length; i++) if (G[i] !== terrainHeights[i]) return false; return true; };
  let fogFresh = true;
  if (typeof fog9Tex === 'function' && typeof fog9Map === 'function') { const fog0 = fog9Tex; let ver = NaN, told = NaN; const tell = () => { if (told !== worldVer) { told = worldVer; FOG119.hkey = SEED + ':' + SX + ':' + worldVer; } };   /* so that 039 leaves it to us */
    fog9Tex = function () {
      if (!api.on || SX !== SZ) return fog0.apply(this, arguments);
      if (fogFresh) { fogFresh = false; FOG119.hkey = ''; FOG119.hT = -1e9; }
      else if (FOG119.htex && G && ver !== worldVer) { const now = performance.now() / 1000; tell();
        if (phase < 0 && now - FOG119.hT > 20) { ver = worldVer; FOG119.hT = now;
          if (same()) api.fogSame++; else { G.set(terrainHeights); if (!F) F = { srf: new Float32Array(SX * SZ), T: new Float32Array(SX * SZ), B5: new Float32Array(SX * SZ), B3: new Float32Array(SX * SZ), D: new Uint8Array(SX * SZ * 4), I: null }; F.I = typeof isl119 === 'function' ? isl119() : { cx: SX / 2, cz: SZ / 2, r: SX / 2 }; hs[0] = SEA - 3; hs[1] = FOG119.hmax + 6; phase = 0; at = 0; } } }
      const t = FOG119.hT, r = fog0.apply(this, arguments);
      if (FOG119.hT !== t) { G = G && G.length === terrainHeights.length ? G : new terrainHeights.constructor(terrainHeights.length); G.set(terrainHeights); ver = told = worldVer; phase = -1; }
      return r; }; }

  /* 4. the lie of the roads (009 rfBuild, 051). It is worked out again after every change of the world, twice, and each time 051 lowers a few corners under the road once more: so two or three pieces of
     ground were built again every time, and everybody who asks "is this still the same road?" (the ground's map above, 001's footing) heard no. The same result is the same road */
  if (typeof rfBuild === 'function' && typeof RF !== 'undefined') { const rf0 = rfBuild, held = [], hold = function (i) { held.push(i); return this; };
    rfBuild = function () { const y = RF.y, w = RF.w; if (!api.on || !y || !w) return rf0.apply(this, arguments);
      let r; held.length = 0; dirtyChunks.add = hold; try { r = rf0.apply(this, arguments); } finally { delete dirtyChunks.add; }
      const Y = RF.y, W = RF.w; let same = Y.length === y.length; for (let i = 0; same && i < y.length; i++) same = W[i] === w[i] && (w[i] <= 0 || Y[i] === y[i]);
      if (same) { RF.y = y; RF.w = w; api.roadSame++; } else { api.roads++; for (const i of held) dirtyChunks.add(i); }
      return r; }; }

  /* a little in every picture */
  api.busy = () => strip >= 0 || phase >= 0;
  api.step = lim => { const t0 = performance.now(), end = t0 + lim; while (performance.now() < end) { if (strip >= 0) { api.now = 'ground'; groundStep(); } else if (phase >= 0) { api.now = 'fog'; fogStep(); } else break; } const d = performance.now() - t0; if (d > api.most) api.most = d; };
  api.finish = () => { for (let i = 0; i < 9999 && api.busy(); i++) if (strip >= 0) groundStep(); else fogStep(); };   /* for the test */
  api.stop = () => { strip = -1; phase = -1; };
  HH.on('render:before', function () { if (api.busy()) try { api.step(limit()); } catch (e) { api.stop(); api.on = false; api.err = String(e && e.stack || e).slice(0, 300); } }, { id: 'slowwork16', owner: 'claudeB', stage: 'render#light116', order: 900 });
  /* another world, or a saved one read back: the first picture of it makes them whole again */
  HH.on('startGame:before', function () { api.stop(); fresh = fogFresh = true; }, { id: 'slowwork16-reset', owner: 'claudeB' });
  return api;
})();
window.SLOWWORK16 = HH.slow16;
/* ===================== [SLOW WORK 16] END ===================== */
