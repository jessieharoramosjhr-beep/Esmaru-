/* =====================================================================================================================
   055zzzzzzzc MAPROWS16: the painted map of the island is painted again a little in every picture, and only when something
   on it is really another. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "Like I want the game to run extremely smoothly."
   Why: the corner map shows a painting of the whole island (045 map8Terrain). Whenever anything in the world had changed, and with plants
   that grow and die something always has, it was painted anew in one go, every fifteen seconds: 102,400 squares, the coast, the tracks and
   three circles for each of 1,500 trees: 40 to 67 thousandths of a second on a fast computer, one picture that comes late every time.
   What:
     1. the colours of the squares are worked out a few rows a picture and laid beside those of last time; the trees, the tracks and
        the square of the town are laid beside those of last time too. Nothing new: nothing is painted;
     2. something new: the squares, the coast, the tracks and forty trees at a time are painted over several pictures, and the corner
        map gets the painting when it is complete;
     3. whoever needs the map now (the big map, the district painter) gets it now, whole, as before.
   The same arithmetic and the same strokes in the same order: tests/quiet-screen.cjs compares every point with 045's own painting.
   Nothing is allocated in a picture. Off with ?maprows=old.
   ===================================================================================================================== */
HH.mapRows16 = (() => {
  const api = { on: !/[?&]maprows=old/.test(location.search), err: null, made: 0, same: 0, whole: 0, most: 0, pics: 0 };
  if (typeof map8Terrain !== 'function' || typeof mmBuildTerrain111 !== 'function') { api.on = false; return api; }
  const R = MAP8.R, N = SX * SZ, KIND = new Uint8Array(256), COL = new Float32Array(256 * 3), HAS = new Uint8Array(256);
  let im = null, D = null, line = null, sea = null, tmp = null, g = null, cv = null, coast = null, blocks = -1;
  let nT = 0, TX = null, TZ = null, TR = null, TC = null, dT = [], routes = null, plaza = '';
  let phase = 0, row = 0, moved = true, ver = NaN, asked = false, had = null;
  const limit = () => S.phone1202 === true ? 1 : 2;

  /* what a block looks like from above, by its number instead of by its name */
  const names = () => { blocks = B.length; HAS.fill(0); KIND.fill(0); for (let i = 0; i < blocks && i < 256; i++) { const nm = B[i] && B[i].name, c = MAP8_COL[nm]; if (c) { HAS[i] = 1; COL[i * 3] = c[0]; COL[i * 3 + 1] = c[1]; COL[i * 3 + 2] = c[2]; } KIND[i] = nm === 'grass' ? 1 : nm === 'stone' ? 2 : nm === 'sand' ? 3 : 0; } };
  const h8 = (x, z) => terrainHeights[(x < 0 ? 0 : x >= SX ? SX - 1 : x) + (z < 0 ? 0 : z >= SZ ? SZ - 1 : z) * SX];
  /* one row of squares: 045's arithmetic, step by step, without a handful of small lists for each of them */
  const paintRow = z => {
    const A = typeof G119 !== 'undefined' ? G119.A : null, K = A ? G119.B : null, planks = MAP8_COL.planks, grass = MAP8_COL.grass; let other = false;
    for (let x = 0; x < SX; x++) { const i = x + z * SX, h = terrainHeights[i], o = i * 4, q = x * 4, n = (map8Hash(x, z) - .5) * 10, wet = h < SEA; let a, b, c, sand8 = 0;
      if (wet) { const d = Math.min(1, (SEA - h) / 7); a = 62 - d * 30; b = 112 - d * 46; c = 126 - d * 40; if (d < .2) { a += 12; b += 14; c += 13; } }
      else { const top = topOpq[i] >= h ? topOpq[i] : h, id = world[IDX(x, top, z)], up = top > h, alt = Math.min(1, (h - SEA) / 30), kind = KIND[id];
        if (HAS[id]) { a = COL[id * 3]; b = COL[id * 3 + 1]; c = COL[id * 3 + 2]; } else { const f = up ? planks : grass; a = f[0]; b = f[1]; c = f[2]; }
        if (kind === 1) { a += alt * 30; b += alt * 6 - (alt > .7 ? 20 : 0); c += alt * 8; } if (kind === 2 && alt > .6) { a -= 18; b -= 18; c -= 14; }
        if (top === h) { if (A) { const rock = K[o] / 255, bk = Math.max(A[o] / 255, A[o + 1] / 255) * (1 - rock * .7), pb = K[o + 2] / 255 * (1 - rock * .7);
            a = a + (76 - a) * bk; b = b + (72 - b) * bk; c = c + (68 - c) * bk; a = a + (108 - a) * pb * .8; b = b + (104 - b) * pb * .8; c = c + (98 - c) * pb * .8; sand8 = Math.max(bk, pb); } else if (kind === 3) sand8 = 1; }
        if (up) { a = a * 1.06; b = b * 1.06; c = c * 1.06; } const sh = (h8(x - 1, z - 1) - h8(x + 1, z + 1)) * 7 + (up ? 10 : 0); a += sh; b += sh; c += sh * .8;
        if (h8(x - 1, z) < SEA || h8(x + 1, z) < SEA || h8(x, z - 1) < SEA || h8(x, z + 1) < SEA) { if (sand8 > .3) { a = a * .84 + 214 * .16; b = b * .84 + 218 * .16; c = c * .84 + 214 * .16; } else { a = a * .8; b = b * .8; c = c * .8; } } }
      line[q] = a + n; line[q + 1] = b + n; line[q + 2] = c + n * .6;
      if (line[q] !== D[o] || line[q + 1] !== D[o + 1] || line[q + 2] !== D[o + 2] || D[o + 3] !== 255) { other = true; D[o] = line[q]; D[o + 1] = line[q + 1]; D[o + 2] = line[q + 2]; D[o + 3] = 255; }
      if (sea[i] !== (wet ? 1 : 2)) { sea[i] = wet ? 1 : 2; coast = null; other = true; } }
    if (other) moved = true; };
  /* the trees as they stand now, beside those that are painted */
  const SPEC = Object.keys(MAP8_TREE), INK = SPEC.map(k => 'rgb(' + MAP8_TREE[k] + ')'), LAUREL = SPEC.indexOf('laurel');
  const lookAtTrees = () => { const L = treeCanopies; if (!TX || TX.length < L.length) { const m = L.length + 256; TX = new Float64Array(m); TZ = new Float64Array(m); TR = new Float64Array(m); TC = new Uint8Array(m); moved = true; nT = 0; }
    let n = 0; for (let k = 0; k < L.length; k++) { const t = L[k]; if (!t || !isFinite(t.x)) continue; const sp = t.isl119 || t.sp || (t.pine ? 'pine' : 'laurel'); let c = SPEC.indexOf(sp); if (c < 0) c = LAUREL;
      const x = t.x * R, y = t.z * R, r = (t.pine ? 1.3 : 1.9) * R * (t.h ? Math.min(1.4, .7 + t.h / 10) : 1);
      if (n >= nT || TX[n] !== x || TZ[n] !== y || TC[n] !== c || Math.abs(TR[n] - r) > api.grow) { moved = true; TX[n] = x; TZ[n] = y; TR[n] = r; TC[n] = c; } n++; }
    if (n !== nT) { nT = n; moved = true; } };
  api.grow = .25;   /* a tree is painted again when it has grown by a quarter of a point */
  const lookAtTowns = () => { const r = map8Routes(); let q = ''; try { const V = vl8V(); if (V) q = V.x + ',' + V.z; } catch (_) {} if (r !== routes || q !== plaza) { routes = r; plaza = q; moved = true; } };

  const start = () => {
    if (!im) { im = new ImageData(SX, SZ); D = im.data; line = new Uint8ClampedArray(SX * 4); sea = new Uint8Array(N); tmp = document.createElement('canvas'); tmp.width = SX; tmp.height = SZ; }
    if (blocks !== B.length) names(); if (MAP8.terr !== cv || !cv || MAP8.key !== SEED + ':' + SX) moved = true; had = MAP8.terr; ver = worldVer; row = 0; phase = 1; };
  /* one small piece of the work; true when all of it is done */
  const step = () => {
    if (had && !MAP8.terr) { had = null; moved = true; ver = worldVer; row = 0; phase = 1; }   /* somebody threw the painting away meanwhile: from the beginning */
    if (phase === 1) { paintRow(row); if (++row < SZ) return false; phase = 2; return false; }
    if (phase === 2) { lookAtTowns(); lookAtTrees(); if (!moved) { api.same++; return finish(); } phase = 3; return false; }
    if (phase === 3) { cv = MAP8.terr || document.createElement('canvas'); if (cv.width !== SX * R || cv.height !== SZ * R) { cv.width = SX * R; cv.height = SZ * R; } g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.clearRect(0, 0, cv.width, cv.height);
      tmp.getContext('2d').putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, 0, SX * R, SZ * R); phase = coast ? 5 : 4; row = 1; if (!coast) coast = new Path2D(); return false; }
    if (phase === 4) { const z = row, w = coast; for (let x = 1; x < SX - 1; x++) { if (sea[x + z * SX] === 1) continue; if (h8(x + 1, z) < SEA) { w.moveTo((x + 1) * R, z * R); w.lineTo((x + 1) * R, (z + 1) * R); } if (h8(x - 1, z) < SEA) { w.moveTo(x * R, z * R); w.lineTo(x * R, (z + 1) * R); } if (h8(x, z + 1) < SEA) { w.moveTo(x * R, (z + 1) * R); w.lineTo((x + 1) * R, (z + 1) * R); } if (h8(x, z - 1) < SEA) { w.moveTo(x * R, z * R); w.lineTo((x + 1) * R, z * R); } }
      if (++row < SZ - 1) return false; phase = 5; return false; }
    if (phase === 5) { g.strokeStyle = 'rgba(58,42,20,.55)'; g.lineWidth = 1; g.stroke(coast); phase = 6; row = 0; return false; }
    if (phase === 6) { const r = routes[row]; if (r) { const p = r.pts; if (p && p.length >= 2) for (let k = 0; k < 2; k++) { g.strokeStyle = k ? r.lane ? 'rgba(198,182,140,.95)' : 'rgba(206,184,134,.95)' : 'rgba(92,70,44,.55)'; g.lineWidth = (k ? r.w > 1 ? 1.8 : r.lane ? 1 : 1.3 : r.w > 1 ? 2.6 : r.lane ? 1.6 : 2) * R; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0][0] * R, p[0][1] * R); for (const q of p) g.lineTo(q[0] * R, q[1] * R); g.stroke(); } }
      if (++row < routes.length) return false; try { const V = vl8V(); if (V) { g.fillStyle = 'rgba(160,154,140,.9)'; g.beginPath(); g.arc((V.x + 2) * R, (V.z + 4) * R, 7.5 * R, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(80,70,56,.6)'; g.lineWidth = 1; g.stroke(); } } catch (_) {} phase = 7; row = 0; return false; }
    if (phase === 7) { for (const e = Math.min(nT, row + 8); row < e; row++) { const x = TX[row], y = TZ[row], r = TR[row]; g.fillStyle = 'rgba(20,28,12,.35)'; g.beginPath(); g.arc(x + r * .35, y + r * .35, r, 0, 6.283); g.fill(); g.fillStyle = INK[TC[row]]; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.fillStyle = 'rgba(255,255,220,.18)'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .5, 0, 6.283); g.fill(); }
      if (row < nT) return false; moved = false; api.made++; MAP8.terr = cv; map8Hit('terrain'); return finish(); }
    return true; };
  /* done: the corner map gets the painting, and both remember which state of the world it shows */
  const finish = () => { phase = 0; const now = performance.now(), key = SEED + ':' + SX; MAP8.key = key; MAP8.ver = ver; MAP8.t = now; if (asked) { asked = false; corner(); } return true; };
  let shown = -1; const corner = () => { const now = performance.now(); let out = MM111.terr; if (!out || out.width !== SX * 2 || out.height !== SZ * 2) { out = document.createElement('canvas'); out.width = SX * 2; out.height = SZ * 2; shown = -1; } if (shown !== api.made) { const c = out.getContext('2d'); c.clearRect(0, 0, SX * 2, SZ * 2); c.drawImage(MAP8.terr, 0, 0, SX * 2, SZ * 2); shown = api.made; } MM111.terr = out; MM111.terrKey = SEED + ':' + SX; MM111.terrVer = MAP8.ver; MM111.terrT = now; };

  /* whoever needs it now gets it now */
  const whole0 = map8Terrain, build0 = mmBuildTerrain111; api.whole0 = whole0;
  const usable = () => typeof topOpq !== 'undefined' && SX * R <= 4096;
  map8Terrain = function () { if (!api.on || !usable()) return whole0.apply(this, arguments);
    const key = SEED + ':' + SX; if (!phase && MAP8.terr && MAP8.key === key && (MAP8.ver === worldVer || performance.now() - MAP8.t < 15000)) return MAP8.terr;
    try { if (!phase) start(); api.whole++; for (let i = 0; i < 99999 && !step(); i++); return MAP8.terr; } catch (e) { api.fail(e); return whole0.apply(this, arguments); } };
  /* the corner map: there is a painting already, only an older one: the new one is made meanwhile. Else as before */
  mmBuildTerrain111 = function () { if (!api.on || !usable() || !MM111.terr || !MAP8.terr || MM111.terrKey !== SEED + ':' + SX || MAP8.key !== SEED + ':' + SX) { const r = build0.apply(this, arguments); shown = api.on ? api.made : -1; return r; }
    MM111.terrT = performance.now(); if (!phase) { asked = true; start(); } else asked = true; };
  api.fail = e => { phase = 0; asked = false; moved = true; cv = null; api.on = false; api.err = String(e && e.stack || e).slice(0, 300); };
  api.busy = () => phase > 0;
  HH.on('render:before', function () { if (!phase || HH.slow16 && HH.slow16.busy && HH.slow16.busy()) return; const t0 = performance.now(), end = t0 + limit(); try { api.pics++; while (performance.now() < end && !step()); } catch (e) { api.fail(e); } const d = performance.now() - t0; if (d > api.most) api.most = d; }, { id: 'maprows16', owner: 'claudeB', stage: 'render#light116', order: 901 });
  /* another world: all of it anew */
  HH.on('startGame:before', function () { phase = 0; asked = false; moved = true; cv = null; coast = null; routes = null; if (sea) sea.fill(0); }, { id: 'maprows16-reset', owner: 'claudeB' });
  return api;
})();
window.MAPROWS16 = HH.mapRows16;
/* ===================== [MAP IN ROWS 16] END ===================== */
