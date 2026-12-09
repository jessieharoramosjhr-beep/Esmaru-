/* ===================== [TIDE v1.12.5] BEGIN ===================== */
/* owner claudeA. Jessie: "Add a tide to the game so if the player builds too close or sets camp up too close, their stuff will
   get destroyed by the water!" Researched against the coast of Anaga and Santa Cruz de Tenerife, the island the game draws on:
   - the tide there is semidiurnal: two highs and two lows a lunar day, about 12 h 25 min apart, so high water comes about
     50 minutes later each day;
   - its range swings with the moon: about 2.1-2.6 m at spring tides (new and full moon), about 1 m at neaps (the half moons);
   - the shores of the north-east were coves of black sand and rounded stones (callao), pounded by surf, with rock pools where
     the Originals prised limpets and stunned fish with tabaiba milk at low water. (Las Teresitas' gold sand is Saharan and
     its breakwater modern: 1968-73.)
   In the game, the whole sea rises and falls on that clock, tied to the same moon that is drawn in the sky. The range is
   scaled to the blocky world (about 1.1 m at springs, 0.5 m at neaps) so the high water floods the low beach (sand one block
   above the water) and the low water bares the first step of the sea bed. What it does:
   - the water's surface, the open sea around the island, the wet band on the shore and the canoe all follow the tide;
   - you wade in it at high water and walk out onto bared ground at low water;
   - the high-water line is the ground the spring tide reaches. Anything you build or set down there is warned about when you
     place it, warned about again as the tide comes up to it, and washed away if the sea stands over it for half an hour
     of game time. The story's own camp sits above it;
   - the limpets, winkles and rock pools can only be worked when the tide is out. */
const TIDE1125 = { mean: SEA + .74, spring: .56, neap: .25, period: 12.42, mask: null, maskVer: -1, maskT: -99, wet: new Map(), warned: new Map(), took: [], seen: new Set(), ready: 0, last: null, lastTurn: 0, err: null };
function tideDays1125() { return (typeof dayCount === 'number' ? dayCount : 1) + ((typeof tod === 'number' ? tod : 0) || 0); }
function tideAmp1125() { const mph = ((((typeof dayCount === 'number' ? dayCount : 1) + 10 + (tod || 0)) % 30) + 30) % 30 / 30; /* the moon the sky draws */
  const k = .5 + .5 * Math.cos(mph * 4 * Math.PI); return TIDE1125.neap + (TIDE1125.spring - TIDE1125.neap) * k; }
function tideSurf1125() { try { if (typeof running !== 'undefined' && !running) return SEA + .88; if (typeof S !== 'undefined' && S.tide1125 === false) return SEA + .88;
    const h = tideDays1125() * 24; return TIDE1125.mean + tideAmp1125() * Math.cos(2 * Math.PI * (h - 4) / TIDE1125.period); } catch (_) { return SEA + .88; } }
function tideOff1125() { return tideSurf1125() - (SEA + .88); }
function tideHigh1125() { return TIDE1125.mean + TIDE1125.spring; }
/* the sheet of sea over the low beach: drawn at the water's level, so it only shows when the tide stands above the sand */
const TIDESHEET1125 = { m: null, key: '' };
function tideSheet1125(drawM) { const H = TIDE1125; if (!H.tidal) return; const m = H.maskNow ? H.maskNow() : null; if (!m) return;
  const key = H.maskVer + ':' + H.maskT; if (TIDESHEET1125.key !== key) { TIDESHEET1125.key = key;
    const y = SEA + .88, uv = tileUV(T.water), u = (uv[0] + uv[2]) / 2, v = (uv[1] + uv[3]) / 2, V = [], I = [];
    for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { if (!m[x + z * SX]) continue; const b = get(x, SEA, z); if (b === WATER) continue; /* open water already has its surface */
      let x1 = x + 1; while (x1 < SX && m[x1 + z * SX] && get(x1, SEA, z) !== WATER) x1++; /* one strip per run */
      const k = V.length / 8; for (const [px, pz] of [[x, z + 1], [x1, z + 1], [x1, z], [x, z]]) V.push(px, y, pz, u, v, 1, 0, 1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); x = x1 - 1; }
    TIDESHEET1125.m = upload(TIDESHEET1125.m, V, I); }
  if (TIDESHEET1125.m && tideSurf1125() > SEA + 1.0) drawM(TIDESHEET1125.m); }
(function () {
  'use strict';
  const T = TIDE1125;
  /* the tidal ground: low land and sea joined to the open water */
  function mask() { const now = performance.now() / 1000; if (T.mask && (T.maskVer === worldVer || now - T.maskT < 8)) return T.mask; T.maskVer = worldVer; T.maskT = now;
    const m = new Uint8Array(SX * SZ), q = []; const low = (x, z) => { const g = groundY(x, z); return g >= 0 && g <= SEA; };
    const add = (x, z) => { if (x < 0 || z < 0 || x >= SX || z >= SZ) return; const i = x + z * SX; if (m[i] || !low(x, z)) return; m[i] = 1; q.push(i); };
    for (let x = 0; x < SX; x++) { add(x, 0); add(x, SZ - 1); } for (let z = 0; z < SZ; z++) { add(0, z); add(SX - 1, z); }
    for (let k = 0; k < q.length; k++) { const i = q[k], x = i % SX, z = (i / SX) | 0; add(x - 1, z); add(x + 1, z); add(x, z - 1); add(x, z + 1); }
    T.mask = m; return m; }
  const tidal = (x, z) => { x = Math.floor(x); z = Math.floor(z); if (x < 0 || z < 0 || x >= SX || z >= SZ) return false; return !!mask()[x + z * SX]; };
  T.tidal = tidal; T.maskNow = mask;
  /* wading and bared ground follow the drawn water */
  { const old = waterAt; waterAt = function (x, y, z) { const r = old(x, y, z); try { const s = tideSurf1125();
      if (r) { if (Math.floor(y) === SEA && y > s) return false; return r; }
      if (y < s && y >= SEA && tidal(x, z)) { const b = get(Math.floor(x), Math.floor(y), Math.floor(z)); if (!b || b === WATER) return true; } } catch (_) {} return r; }; }
  /* the shore's food is under water when the tide is in */
  if (typeof findGather119 === 'function') { const old = findGather119; findGather119 = function () { const g = old.apply(this, arguments); try { if (g && /^sea:/.test(String(g.id || '')) && tideSurf1125() > SEA + .55) { if (!T.toldPools || performance.now() - T.toldPools > 20000) { T.toldPools = performance.now(); toast('tide1125', 'The tide is in. The rocks and pools are under the sea until it goes out again.', 3800); } return null; } } catch (_) {} return g; }; }
  const label = p => (p && p.t && p.t.label) || 'things';
  /* v1.12.11: the ships' dock (011 buildDock72, built for the arrivals at sea level) is the town's, not yours */
  const onDock = (x, z) => { try { const S = campaignOn70() && society72(), D = S && S.dock72; if (!D) return false; const dx = x - D.x, dz = z - D.z, k = dx * D.dx + dz * D.dz, sd = -dx * D.dz + dz * D.dx; return k >= -1 && k <= D.len + 1 && Math.abs(sd) <= 2; } catch (_) { return false; } };
  const skip = p => !p || !p.t || p.t.cat === 'Hidden' || p.tid === 'body' || p.lot || p.t.fixed || p.tid === 'hall';
  function placedWarn(p) { try { if (!T.ready || skip(p) || !running || demo94IsSandbox()) return; if (p.y > tideHigh1125() + .05 || !tidal(p.cx, p.cz)) return; if (Math.hypot(p.cx - P.x, p.cz - P.z) > 14) return;
      toast('tide1125', 'Below the high-water line. A big tide will reach this ' + label(p).toLowerCase() + ' and the sea will take it.', 5500); } catch (_) {} }
  { const old = addProp; addProp = function () { const p = old.apply(this, arguments); placedWarn(p); return p; }; }
  let acc = 0, turnWas = 0;
  function step(dtH) {
    const s = tideSurf1125(), rising = s > (T.last ?? s); T.last = s; const took = [];
    for (const p of props.slice()) { if (skip(p) || p.y > tideHigh1125() + .05 || !tidal(p.cx, p.cz)) continue; const k = 'p' + p.id, under = s > p.y + .12;
      if (under) { const w = (T.wet.get(k) || 0) + dtH; T.wet.set(k, w); if (w >= .5) { T.wet.delete(k); try { removeProp(p, false, 'tide'); took.push(label(p)); } catch (_) {} } }
      else { T.wet.delete(k); if (rising && s > p.y - .35 && Math.hypot(p.cx - P.x, p.cz - P.z) < 60 && T.warned.get(k) !== dayCount) { T.warned.set(k, dayCount); toast('tide1125', 'The tide is coming in. Your ' + label(p).toLowerCase() + ' is below the high-water line.', 5000); } } }
    /* blocks you placed on the tidal ground */
    try { let n = 0; for (const [i, b] of edits) { if (!b || b === WATER || (typeof NATURAL !== 'undefined' && NATURAL.has(b))) continue; const y = Math.floor(i / (SX * SZ)); if (y > SEA + 1) continue; const x = i % SX, z = Math.floor(i / SX) % SZ; if (!tidal(x, z) || get(x, y, z) !== b) continue;
        /* v1.12.11: only what you put down yourself. The tide took the game's own dock ("The tide took 7 blocks" in the heir's first minutes): the ships' dock, roads and buildings on a lot stay */
        if ((typeof roadG !== 'undefined' && roadG[x + z * SX]) || (typeof lotAt !== 'undefined' && lotAt[x + z * SX]) || onDock(x, z)) continue;
        const k = 'b' + i; if (s > y + .12) { const w = (T.wet.get(k) || 0) + dtH; T.wet.set(k, w); if (w >= .5 && n < 24) { T.wet.delete(k); setBlock(x, y, z, AIR); n++; } } else T.wet.delete(k); } if (n) took.push(n + ' block' + (n > 1 ? 's' : '')); } catch (_) {}
    if (took.length) { const near = true; T.took.push({ day: dayCount, what: took.slice(0, 6) }); if (T.took.length > 20) T.took.shift();
      try { toast('tide1125', 'The tide took ' + (took.length > 3 ? took.slice(0, 3).join(', ') + ' and more' : took.join(', ').replace(/, ([^,]*)$/, ' and $1')) + '.', 6500); } catch (_) {} try { sfx.splash && sfx.splash(); } catch (_) {} try { saveGame(false); } catch (_) {} }
    /* the turn of the tide, once, when you are by the sea */
    const turn = rising ? 1 : -1; if (turnWas && turn !== turnWas && Math.abs(s - T.mean) > tideAmp1125() * .8) { try { const near = tidal(P.x + 6, P.z) || tidal(P.x - 6, P.z) || tidal(P.x, P.z + 6) || tidal(P.x, P.z - 6); if (near && !inMenu) toast('tide1125', turn > 0 ? 'The tide has turned. The sea is coming back in.' : 'High water. The tide is starting to go out.', 4200); } catch (_) {} } turnWas = turn;
  }
  let lastDays = null;
  HH.on('tick:after', function () { try { if (!running || demo94IsSandbox()) return; const d = tideDays1125(); if (lastDays === null || d < lastDays || d - lastDays > 2) { lastDays = d; return; } const dtH = (d - lastDays) * 24; acc += dtH; lastDays = d; if (acc < .05) return; const a = acc; acc = 0; step(Math.min(a, 1)); } catch (err) { T.err = String(err && err.message || err); } }, { id: 'tide1125/tick', owner: 'claudeA' });
  HH.on('extSave:filter', d => { if (d) d.tide1125 = { took: T.took.slice(-10) }; return d; }, { id: 'tide1125/save', owner: 'claudeA' });
  HH.on('extLoad:after', d => { T.took = (d && d.tide1125 && d.tide1125.took) || []; T.wet.clear(); T.warned.clear(); T.mask = null; T.ready = 0; lastDays = null; setTimeout(() => { T.ready = 1; }, 4000); }, { id: 'tide1125/load', owner: 'claudeA' });
  { const old = extReset; extReset = function () { const r = old.apply(this, arguments); T.took = []; T.wet.clear(); T.warned.clear(); T.mask = null; T.ready = 0; lastDays = null; setTimeout(() => { T.ready = 1; }, 4000); return r; }; }
  setTimeout(() => { T.ready = 1; }, 6000);
  HH.tide1125 = { surface: tideSurf1125, off: tideOff1125, amp: tideAmp1125, high: tideHigh1125, tidal, state: () => ({ surface: tideSurf1125(), amp: tideAmp1125(), took: T.took.slice() }) };
})();
/* ===================== [TIDE v1.12.5] END ===================== */
