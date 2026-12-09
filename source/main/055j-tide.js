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
  /* the ships' dock (011 buildDock72, at sea level for the arrivals) is a pier on piles: the tide runs under it */
  const onDock = (x, z) => { try { const S = campaignOn70() && society72(), D = S && S.dock72; if (!D) return false; const dx = x - D.x, dz = z - D.z, k = dx * D.dx + dz * D.dz, sd = -dx * D.dz + dz * D.dx; return k >= -1 && k <= D.len + 1 && Math.abs(sd) <= 2; } catch (_) { return false; } };
  const skip = p => !p || !p.t || p.t.cat === 'Hidden' || p.tid === 'body' || p.lot || p.t.fixed || p.tid === 'hall';
  function placedWarn(p) { try { if (!T.ready || skip(p) || !running || demo94IsSandbox()) return; if (p.y > tideHigh1125() + .05 || !tidal(p.cx, p.cz)) return; if (Math.hypot(p.cx - P.x, p.cz - P.z) > 14) return;
      toast('tide1125', 'Below the high-water line. A big tide will reach this ' + label(p).toLowerCase() + ' and the sea will take it.', 5500); } catch (_) {} }
  { const old = addProp; addProp = function () { const p = old.apply(this, arguments); placedWarn(p); return p; }; }
  /* HOUSES ON THE LOW BEACH (v1.12.12). Jessie: "The tide thing was supposed to ruin buildings, beaches are dangerous to build
     on". A house laid on the low beach (ground at the sea's level) floods at the big tides. The first tide that stands in it
     for half an hour spoils what is on its floor; the next big tide brings it down. The game runs this faster than real
     masonry gives way, but the ruin is drawn as the sea leaves one (sources in CHANGES 1.12.12):
       - the sea-facing wall is pushed in at its base and goes to a stub or the floor; the side walls break off lower toward
         the sea and the back wall stands highest, ragged and never whole; the corners stand longest; the roof comes down once
         the walls go, a piece of it inside; nothing is left hanging over a hole;
       - lime and stone laid in mud lose the mud and slump: loose stone and broken plaster lie inside, spilled landward;
       - the sea scours the sand out under the sea-facing corner (a pool is left), salt kills the grass, and overwash sand
         lies on the floor, deepest by the breach; the windows are gone;
       - timber floats: a beam or two lies across the floor, and the rest is dropped along the high-water line with the
         thatch, as wrack.
     The ruin is drawn as its own blocks, not as the storybook house or a tidy site with scaffolding over them.
     What is left stays a building site on its plan. Press Y at its marker to rebuild it yourself or hire a crew (town
     builders rebuild the town's own houses); the sand and rubble are cleared and the furniture put back when it is done.
     Placing a house down there is warned about, and so is the tide coming up to it. The ships' dock is a pier and is left
     alone; the story's own buildings stand above the line. */
  const SEA_LOTS = T.seaLots = T.seaLots || {};
  const lotName = l => String(l.name || (BP_DEF[l.plan] && BP_DEF[l.plan].label) || 'house');
  const tideNo = () => Math.floor((tideDays1125() * 24 - 4) / T.period + .5); /* one number per tide, centred on its high water */
  const bname = b => (b && B[b] && B[b].name) || '';
  const WOOD = /^(planks|log|logx|logz|beam|tfloor|shingle)$/, MASON = /^(plaster|stone_brick|brick|cobble|stone|slate)$/, GLASS = /^(window|glass)$/; const ROOF = /^(thatch|shingle|slate|tile|tiles|roof\w*)$/;
  const h3 = (x, y, z) => ((Math.imul(x | 0, 73856093) ^ Math.imul(z | 0, 19349663) ^ Math.imul((y | 0) + 7, 83492791)) >>> 0) % 1000 / 1000;
  function box(cells) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of cells) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); } return { x0, z0, x1, z1 }; }
  function ring(l) { const a = lotCells(l), b = box(a), out = []; for (let x = b.x0 - 1; x <= b.x1 + 1; x++) out.push([x, b.z0 - 1], [x, b.z1 + 1]); for (let z = b.z0; z <= b.z1; z++) out.push([b.x0 - 1, z], [b.x1 + 1, z]); return a.concat(out); }
  const lowMemo = new Map();
  function lowLot(l) { try { if (!l || typeof l.y !== 'number' || l.y > SEA) return false; mask(); const key = T.maskVer + ':' + T.maskT + ':' + l.y + ':' + l.x + ':' + l.z, m = lowMemo.get(l.id); if (m && m.k === key) return m.v;
      const v = !props.some(p => p.lot === l.id && p.t && (p.t.fixed || p.tid === 'hall')) && ring(l).some(([x, z]) => tidal(x, z)); lowMemo.set(l.id, { k: key, v }); return v; } catch (_) { return false; } }
  function planOf(l) { try { if (!BP_DEF[l.plan]) return null; const b = box(lotCells(l)), rot = (4 - (l.rot || 0)) & 3; return { rot, x0: b.x0, z0: b.z0, base: l.y + 1, list: bpBuildList(l.plan, rot, b.x0, b.z0, l.y + 1) }; } catch (_) { return null; } }
  function floodLot(l) { const floor = l.y + 1, gone = [];
    for (const p of props.filter(p => p.lot === l.id)) { if (!p.t || /^(bpmark|household|door|housedoor)$/.test(p.tid) || p.y > floor + .6) continue; try { removeProp(p, false, 'tide'); gone.push(label(p).toLowerCase()); } catch (_) {} }
    return gone; }
  /* the sea's side of a house: toward the open water nearest it */
  function seaDir(cells) { let cx = 0, cz = 0; for (const [x, z] of cells) { cx += x + .5; cz += z + .5; } cx /= cells.length; cz /= cells.length; let vx = 0, vz = 0;
    for (let dz = -20; dz <= 20; dz += 2) for (let dx = -20; dx <= 20; dx += 2) { const x = Math.floor(cx + dx), z = Math.floor(cz + dz); if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; if (get(x, SEA, z) === WATER) { const d2 = dx * dx + dz * dz || 1; vx += dx / d2; vz += dz / d2; } }
    const n = Math.hypot(vx, vz); return n > 1e-6 ? { cx, cz, sx: vx / n, sz: vz / n } : { cx, cz, sx: 0, sz: 1 }; }
  function ruinLot(l, quiet) { const name = lotName(l), cells = lotCells(l); if (!cells.length) return null;
    const rec = SEA_LOTS[l.id] || (SEA_LOTS[l.id] = { n: 0, t: -1 }), pl = planOf(l), bx = box(cells), base = l.y + 1, inLot = new Set(cells.map(([x, z]) => x + ',' + z));
    const open = bps.find(q => q.lot === l.id && q.list) || null, reuse = open && pl && open.type === l.plan ? open : null;
    if (open && !reuse) { const i = bps.indexOf(open); if (i >= 0) bps.splice(i, 1); try { delete BB113.sites[open.id]; bbWho113(); } catch (_) {} }
    for (const p of props.filter(p => p.lot === l.id)) { if (reuse && p.id === reuse.mark) continue; try { removeProp(p, false, 'tide'); } catch (_) {} }
    const sd = seaDir(cells), proj = (x, z) => (x + .5 - sd.cx) * sd.sx + (z + .5 - sd.cz) * sd.sz; let pmin = 1e9, pmax = -1e9; for (const [x, z] of cells) { const q = proj(x, z); pmin = Math.min(pmin, q); pmax = Math.max(pmax, q); }
    const expo = (x, z) => pmax > pmin ? (proj(x, z) - pmin) / (pmax - pmin) : .5, edge = (x, z) => x === bx.x0 || x === bx.x1 || z === bx.z0 || z === bx.z1, corner = (x, z) => (x === bx.x0 || x === bx.x1) && (z === bx.z0 || z === bx.z1);
    /* what of the building is standing */
    const have = []; if (pl) { for (const q of pl.list) { const [x, y, z, b] = q; if (b && b !== AIR && get(x, y, z) === b) have.push(q); } }
    if (!pl || have.length < 4) { for (const [x, z] of cells) for (let y = base; y <= base + 34 && y < SY; y++) { const b = world[IDX(x, y, z)]; if (b && b !== WATER && !NATURAL.has(b)) have.push([x, y, z, b]); } }
    let H = 1; for (const q of have) H = Math.max(H, q[1] - base);
    /* the walls' height is where the roof starts on the outer walls; nothing at or above it is left standing, so no roof is
       left on a wall with nothing under its other side */
    let Hw = 99; for (const [x, y, z, b] of have) if (edge(x, z) && ROOF.test(bname(b))) Hw = Math.min(Hw, y - base);
    if (Hw === 99 || Hw < 2) Hw = Math.max(2, Math.round(H * .5));
    const maxC = Math.max(1, Math.min(4, Hw - 1));
    /* courses left standing in each column of the outer walls: the sea-facing wall goes to a stub or the floor, the side walls
       break off lower toward the sea, the back wall stands highest but never whole; corners stand a course longer, and a wall
       steps down to its neighbours rather than leaving a lone pillar */
    const raw = new Map();
    for (const [x, z] of cells) { if (!edge(x, z)) continue; const e = expo(x, z), n = h3(x, 1, z);
      let c = e > .72 ? (n < .45 ? 1 : 0) : Math.round(Math.pow(1 - e, 1.2) * maxC * (.55 + .75 * n)); if (corner(x, z) && c > 0) c++; raw.set(x + ',' + z, Math.max(0, Math.min(maxC, c))); }
    const courses = (x, z) => { const k = x + ',' + z; if (!raw.has(k)) return 0; const c = raw.get(k); let nb = -1;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = raw.get((x + dx) + ',' + (z + dz)); if (v !== undefined) nb = Math.max(nb, v); }
      return nb < 0 ? c : Math.min(c, nb + 1); };
    const scour = (x, z) => edge(x, z) && expo(x, z) > .82 && h3(x, 2, z) < .55;
    const fell = { mason: [], wood: [], slate: [], roof: [] }, debris = [], laid = new Set();
    const fall = (x, y, z, b) => { const nm = bname(b); if (GLASS.test(nm)) return; if (nm === 'slate') fell.slate.push([x, y, z, b]); else if (MASON.test(nm)) fell.mason.push([x, y, z, b]); else if (nm === 'thatch' || ROOF.test(nm)) { fell.roof.push([x, y, z, b]); fell.wood.push([x, y, z, b]); } else if (WOOD.test(nm)) fell.wood.push([x, y, z, b]); };
    for (const [x, y, z, b] of have) { const hg = y - base, nm = bname(b);
      const stays = hg < 0 ? !scour(x, z) : hg < courses(x, z) && !GLASS.test(nm) && !(hg === 0 && scour(x, z));
      if (stays) continue; setBlock(x, y, z, AIR); fall(x, y, z, b); }
    /* salt and scour: the grass dies, the sea-facing corner is dug out into a pool */
    for (const [x, z] of ring(l)) { if (x < 0 || z < 0 || x >= SX || z >= SZ) continue; const g = get(x, l.y, z);
      if (inLot.has(x + ',' + z) && scour(x, z) && l.y <= SEA && (g === GRASS || g === SAND || g === DIRT)) { setBlock(x, l.y, z, WATER); const u = get(x, l.y - 1, z); if (u === GRASS || u === DIRT) setBlock(x, l.y - 1, z, SAND); continue; }
      if (g === GRASS) setBlock(x, l.y, z, SAND); }
    /* nothing hangs in the air: a post over the scour, the wall over a window the sea blew in, comes down with what held it */
    for (const [x, z] of cells) {
      for (let y = base; y <= base + H + 2 && y < SY; y++) { const b = get(x, y, z); if (!b || b === WATER || NATURAL.has(b)) continue; const u = get(x, y - 1, z); if (u && u !== WATER) continue; setBlock(x, y, z, AIR); fall(x, y, z, b); } }
    /* the top of what stands in a column; things are laid only on the floor, the ground or on other wreckage, never on a wall */
    const topAt = (x, z) => { for (let y = base + 4; y >= l.y - 1; y--) { const b = get(x, y, z); if (b && b !== WATER) return y; } return -1; };
    const lay = (x, z, b, maxUp) => { if (x < 0 || z < 0 || x >= SX || z >= SZ) return false; if (!inLot.has(x + ',' + z) && tidal(x, z)) return false; /* the sea carries off what lands in it */ const t = topAt(x, z); if (t < l.y || get(x, t + 1, z) || pcell.has(IDX(x, t + 1, z))) return false; if (t + 1 - base > maxUp) return false;
      const under = get(x, t, z); if (under === WATER) return false; if (!(t < base || NATURAL.has(under) || laid.has(IDX(x, t, z)))) return false;
      setBlock(x, t + 1, z, b); laid.add(IDX(x, t + 1, z)); if (inLot.has(x + ',' + z)) debris.push([x, t + 1, z, b]); return true; };
    /* overwash sand on the floor, most of it by the breach */
    for (const [x, z] of cells) { if (scour(x, z)) continue; const e = expo(x, z); if (h3(x, 3, z) < .2 + .65 * e) lay(x, z, SAND, 0); }
    /* the walls' stone and plaster: slumped where they stood and spilled landward, into the house from the sea wall and out
       past the back wall; mostly broken to loose stone, a few lumps of wall; slate breaks on the floor */
    const loose = BID.cobble || BID.stone_brick, nR = Math.min(70, Math.round(fell.mason.length * .35));
    let placed = 0; for (let i = 0; i < fell.mason.length && placed < nR; i++) { const k = (i * 7919) % fell.mason.length, [x, y, z, b] = fell.mason[k], d = 1 + Math.floor(h3(x, y, z) * Math.min(3, y - base + 1)), e = expo(x, z);
      const tx = Math.round(x - sd.sx * d * (e > .3 ? 1 : .5)), tz = Math.round(z - sd.sz * d * (e > .3 ? 1 : .5)), m = h3(x, y + 5, z) < .8 ? loose : b;
      if (lay(tx, tz, m, 1) || lay(x, z, m, 1)) placed++; }
    for (let i = 0; i < Math.min(8, fell.slate.length >> 2); i++) { const [x, , z] = cells[(i * 131 + 17) % cells.length]; lay(x, z, BID.slate, 1); }
    /* a piece of the roof fell in when the walls went: a few of its blocks lie on the floor of the back half */
    const back = cells.filter(([x, z]) => !edge(x, z) && expo(x, z) < .5); let fallen = 0;
    for (let i = 0; i < back.length && fallen < Math.min(4, fell.roof.length >> 3); i++) { const [x, z] = back[(i * 53 + 11) % back.length]; const src = fell.roof[(i * 17) % fell.roof.length]; if (src && lay(x, z, src[3], 1)) fallen++; }
    /* timber floats: a beam or two across the floor, the rest at the high-water line with the thatch */
    const logA = BID.logx || BID.log, logB = BID.logz || BID.log; let beams = 0;
    for (let i = 0; i < cells.length && beams < Math.min(2, fell.wood.length >> 3); i++) { const [x, z] = cells[(i * 37 + 5) % cells.length]; if (edge(x, z)) continue; const alongX = Math.abs(sd.sz) > Math.abs(sd.sx), dx = alongX ? 1 : 0, dz = alongX ? 0 : 1; let ok = 0;
      for (let k = 0; k < 3; k++) if (inLot.has((x + dx * k) + ',' + (z + dz * k)) && lay(x + dx * k, z + dz * k, alongX ? logA : logB, 1)) ok++; if (ok) beams++; }
    const wrack = []; try { const R = 26; for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const x = Math.floor(sd.cx + dx), z = Math.floor(sd.cz + dz); if (x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) continue; const i = x + z * SX;
        if (tidal(x, z) || lotAt[i] || roadG[i]) continue; const g = groundY(x, z); if (g !== SEA + 1 || get(x, g + 1, z) || pcell.has(IDX(x, g + 1, z))) continue;
        if (!(tidal(x + 1, z) || tidal(x - 1, z) || tidal(x, z + 1) || tidal(x, z - 1))) continue; wrack.push([x, z, Math.hypot(dx, dz) * (.7 + .6 * h3(x, 4, z))]); } } catch (_) {}
    wrack.sort((a, b) => a[2] - b[2]); const nW = Math.min(14, 2 + Math.round(fell.wood.length * .12)); let w = 0;
    const timber = fell.wood.filter(q => bname(q[3]) !== 'thatch'), straw = fell.wood.filter(q => bname(q[3]) === 'thatch');
    for (const [x, z] of wrack) { if (w >= nW) break; if (h3(x, 6, z) < .35) continue; const pool = (w % 3 === 2 && straw.length) || !timber.length ? straw : timber, src = pool[(w * 13) % Math.max(1, pool.length)], nm = src ? bname(src[3]) : 'planks';
      const b = nm === 'thatch' ? BID.thatch : /^log|beam/.test(nm) ? (h3(x, 8, z) < .5 ? logA : logB) : (BID[nm] || BID.planks); if (b) { setBlock(x, groundY(x, z) + 1, z, b); w++; } }
    /* what is left is a building site on its plan */
    let bp = null; if (pl) { bp = reuse || makeBP(l.plan, pl.rot, pl.x0, pl.z0, pl.base, { auto: !!l.auto, lot: l.id });
      bp.done = bp.list.map(([x, y, z, b]) => { const c = get(x, y, z); return b === AIR ? (!c || c === WATER ? 1 : 0) : (c === b ? 1 : 0); }); bp._order16 = null;
      if (!reuse) { bps.push(bp); l.bpid = bp.id; try { bpMarkerFor(bp); const mk = propById(bp.mark); if (mk) { mk.lot = l.id; l.props = [mk.id]; } } catch (_) {} } bpVer++; l.state = 'site'; l.t = 0; }
    else { for (const [x, z] of cells) lotAt[x + z * SX] = 0; const i = lots.indexOf(l); if (i >= 0) lots.splice(i, 1); delete SEA_LOTS[l.id]; }
    if (pl) { rec.ruin = 1; rec.day = dayCount; rec.debris = (rec.debris || []).concat(debris).slice(-220); rec.done0 = bp.done.reduce((a, x) => a + x, 0); rec.n = 1; }
    try { if (FAM.home65 === l.id) FAM.home65 = 0; } catch (_) {} try { assignHomes(); } catch (_) {} try { ovDirty = true; town.anaVer = -1; worldVer++; } catch (_) {}
    if (!quiet) { try { toast('tide1125', 'The sea brought down the ' + name + '. What is left can be rebuilt: press Y at its marker to work on it or hire a crew. A house above the high-water line would stand.', 9000); } catch (_) {}
      try { crier('The sea brought down the ' + name + ' on the low beach.'); } catch (_) {} try { sfx.splash && sfx.splash(); } catch (_) {} }
    return { name, fell: { mason: fell.mason.length, wood: fell.wood.length, slate: fell.slate.length }, rubble: placed, wrack: w, beams, debris: debris.length, site: !!bp }; }
  /* a rebuilt ruin: the rubble and sand still inside are cleared, the furniture is put back by the plan's own finish */
  if (typeof bpFinish === 'function') { const old = bpFinish; bpFinish = function (bp) { const rec = bp && bp.lot && SEA_LOTS[bp.lot];
      /* cleared before the finish, which puts the furniture back: the plan does not list the empty air inside, so the crew
         never clears the sand and rubble on the floor, and the hearth and beds found no room */
      try { if (rec && rec.ruin) { const keep = new Set((bp.list || []).filter(q => q[3] && q[3] !== AIR).map(q => q[0] + ',' + q[1] + ',' + q[2]));
          for (let k = (rec.debris || []).length - 1; k >= 0; k--) { const [x, y, z, b] = rec.debris[k]; if (!keep.has(x + ',' + y + ',' + z) && get(x, y, z) === b) setBlock(x, y, z, AIR); } } } catch (_) {}
      const r = old.apply(this, arguments);
      try { if (rec && rec.ruin) { delete SEA_LOTS[bp.lot]; const l = lots.find(o => o.id === bp.lot); if (l) toast('built', lotName(l) + ' is rebuilt.', 4000); } } catch (_) {}
      return r; }; }
  /* the building-site panel says what it is */
  if (typeof cmxRender === 'function') { const old = cmxRender; cmxRender = function (title, fn) { try { if (/ · building site$/.test(String(title || ''))) {
        const bp = bps.filter(q => q.lot && SEA_LOTS[q.lot] && SEA_LOTS[q.lot].ruin).find(q => { const mk = propById(q.mark); return mk && Math.hypot(mk.cx - P.x, mk.cz - P.z) < 9; });
        if (bp) { const a = [...arguments]; a[0] = String(title).replace(/ · building site$/, ' · ruin'); a[1] = function () { return '<p>The sea brought this house down. Rebuilding follows its plan: what the water took is built again, and the sand and rubble are cleared and the furniture put back when it is done. It stands on the low beach, so the big tides will come for it again.</p>' + fn.apply(this, arguments); }; return old.apply(this, a); } } } catch (_) {}
      return old.apply(this, arguments); }; }
  /* the town's houses are drawn as storybook models over hidden blocks, and a site as a tidy frame and scaffold filling in
     with the work: over a ruin that drew a neat half-built house. A ruin shows its own blocks, the wreck as the sea left it, and
     the blue plan of the missing blocks only in building mode; once it is rebuilt the house is drawn as before */
  let ghostPass = false;
  if (typeof houseSkinned === 'function') { const old = houseSkinned; houseSkinned = function (lot) { const r = lot && SEA_LOTS[lot.id]; if (r && r.ruin) return ghostPass && !bmOn; return old.apply(this, arguments); }; }
  if (typeof drawBPOverlay === 'function') { const old = drawBPOverlay; drawBPOverlay = function () { ghostPass = true; try { return old.apply(this, arguments); } finally { ghostPass = false; } }; }
  function lotStep(s, rising, dtH) {
    for (const l of lots.slice()) { if (!lowLot(l)) continue; const k = 'L' + l.id + ':' + tideNo(), floor = l.y + 1, mine = !!(l.manual || l.player), near = Math.hypot(l.x + l.W / 2 - P.x, l.z + l.D / 2 - P.z) < 60;
      if (s > floor + .12) { const w = (T.wet.get(k) || 0) + dtH; T.wet.set(k, w); if (w < .5) continue; T.wet.set(k, -99); const tn = tideNo(), rec = SEA_LOTS[l.id] || (SEA_LOTS[l.id] = { n: 0, t: -1 }); if (rec.t === tn) continue; rec.t = tn;
        if (rec.ruin) { const bp = bps.find(q => q.lot === l.id && q.list), done = bp ? bp.done.reduce((a, x) => a + x, 0) : 0; if (bp && done > (rec.done0 || 0) + 3) { ruinLot(l, true); try { toast('tide1125', 'The sea came back into the ' + lotName(l) + ' and took the new work with it.', 7000); } catch (_) {} } continue; }
        rec.n++; if (rec.n >= 2 && l.state === 'done') { ruinLot(l, false); continue; }
        if (l.state !== 'done') { if (rec.n >= 2) { ruinLot(l, true); try { toast('tide1125', 'The sea came into the ' + lotName(l) + ' site and took the work with it.', 7000); } catch (_) {} } continue; }
        const gone = floodLot(l); try { toast('tide1125', 'The tide came into the ' + lotName(l) + (gone.length ? ' and spoiled the ' + [...new Set(gone)].slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' and $1') : '') + '. The next big tide will bring it down.', 7500); } catch (_) {} try { sfx.splash && sfx.splash(); } catch (_) {} }
      else { if (T.wet.get(k) !== undefined) T.wet.delete(k); if (T.wet.size > 400) T.wet.clear(); if (rising && mine && near && s > floor - .35 && T.mean + tideAmp1125() > floor + .12 && T.warned.get(k) !== dayCount) { T.warned.set(k, dayCount); try { toast('tide1125', 'The tide is coming in. The water will reach the floor of your ' + lotName(l).toLowerCase() + '.', 5500); } catch (_) {} } } } }
  /* the warning when you lay one out there */
  if (typeof placeBP === 'function') { const old = placeBP; placeBP = function (type, rot, cx, cz, opts) { const r = old.apply(this, arguments);
      try { if (r && !(opts && opts.auto) && !demo94IsSandbox()) { const bp = bps[bps.length - 1], l = bp && lots.find(o => o.id === bp.lot); if (l && lowLot(l)) toast('tide1125', 'Below the high-water line. The big tides will come into this ' + lotName(l).toLowerCase() + ', and the second one brings it down.', 7000); } } catch (_) {}
      return r; }; }
  let acc = 0, turnWas = 0;
  function step(dtH) {
    const s = tideSurf1125(), rising = s > (T.last ?? s); T.last = s; const took = [];
    for (const p of props.slice()) { if (skip(p) || p.y > tideHigh1125() + .05 || !tidal(p.cx, p.cz)) continue; const k = 'p' + p.id, under = s > p.y + .12;
      if (under) { const w = (T.wet.get(k) || 0) + dtH; T.wet.set(k, w); if (w >= .5) { T.wet.delete(k); try { removeProp(p, false, 'tide'); took.push(label(p)); } catch (_) {} } }
      else { T.wet.delete(k); if (rising && s > p.y - .35 && Math.hypot(p.cx - P.x, p.cz - P.z) < 60 && T.warned.get(k) !== dayCount) { T.warned.set(k, dayCount); toast('tide1125', 'The tide is coming in. Your ' + label(p).toLowerCase() + ' is below the high-water line.', 5000); } } }
    /* blocks you placed on the tidal ground */
    try { let n = 0; for (const [i, b] of edits) { if (!b || b === WATER || (typeof NATURAL !== 'undefined' && NATURAL.has(b))) continue; const y = Math.floor(i / (SX * SZ)); if (y > SEA + 1) continue; const x = i % SX, z = Math.floor(i / SX) % SZ; if (!tidal(x, z) || get(x, y, z) !== b) continue;
        /* the ships' dock stands on piles and is built to be in the sea. Roads and houses are not: v1.12.11 spared them, and Jessie
           put it back: "The tide thing was supposed to ruin buildings, beaches are dangerous to build on" */
        if (onDock(x, z) || lotAt[x + z * SX]) continue; /* a house is flooded and brought down whole, below */
        const k = 'b' + i; if (s > y + .12) { const w = (T.wet.get(k) || 0) + dtH; T.wet.set(k, w); if (w >= .5 && n < 24) { T.wet.delete(k); setBlock(x, y, z, AIR); n++; } } else T.wet.delete(k); } if (n) took.push(n + ' block' + (n > 1 ? 's' : '')); } catch (_) {}
    try { lotStep(s, rising, dtH); } catch (err) { T.err = String(err && err.message || err); }
    if (took.length) { const near = true; T.took.push({ day: dayCount, what: took.slice(0, 6) }); if (T.took.length > 20) T.took.shift();
      try { toast('tide1125', 'The tide took ' + (took.length > 3 ? took.slice(0, 3).join(', ') + ' and more' : took.join(', ').replace(/, ([^,]*)$/, ' and $1')) + '.', 6500); } catch (_) {} try { sfx.splash && sfx.splash(); } catch (_) {} try { saveGame(false); } catch (_) {} }
    /* the turn of the tide, once, when you are by the sea */
    const turn = rising ? 1 : -1; if (turnWas && turn !== turnWas && Math.abs(s - T.mean) > tideAmp1125() * .8) { try { const near = tidal(P.x + 6, P.z) || tidal(P.x - 6, P.z) || tidal(P.x, P.z + 6) || tidal(P.x, P.z - 6); if (near && !inMenu) toast('tide1125', turn > 0 ? 'The tide has turned. The sea is coming back in.' : 'High water. The tide is starting to go out.', 4200); } catch (_) {} } turnWas = turn;
  }
  let lastDays = null;
  HH.on('tick:after', function () { try { if (!running || demo94IsSandbox()) return; const d = tideDays1125(); if (lastDays === null || d < lastDays || d - lastDays > 2) { lastDays = d; return; } const dtH = (d - lastDays) * 24; acc += dtH; lastDays = d; if (acc < .05) return; const a = acc; acc = 0; step(Math.min(a, 1)); } catch (err) { T.err = String(err && err.message || err); } }, { id: 'tide1125/tick', owner: 'claudeA' });
  HH.on('extSave:filter', d => { if (d) d.tide1125 = { took: T.took.slice(-10), lots: Object.assign({}, SEA_LOTS) }; return d; }, { id: 'tide1125/save', owner: 'claudeA' });
  HH.on('extLoad:after', d => { T.took = (d && d.tide1125 && d.tide1125.took) || []; for (const k of Object.keys(SEA_LOTS)) delete SEA_LOTS[k]; Object.assign(SEA_LOTS, (d && d.tide1125 && d.tide1125.lots) || {}); T.wet.clear(); T.warned.clear(); T.mask = null; T.ready = 0; lastDays = null; setTimeout(() => { T.ready = 1; }, 4000); }, { id: 'tide1125/load', owner: 'claudeA' });
  { const old = extReset; extReset = function () { const r = old.apply(this, arguments); T.took = []; for (const k of Object.keys(SEA_LOTS)) delete SEA_LOTS[k]; T.wet.clear(); T.warned.clear(); T.mask = null; T.ready = 0; lastDays = null; setTimeout(() => { T.ready = 1; }, 4000); return r; }; }
  setTimeout(() => { T.ready = 1; }, 6000);
  HH.tide1125 = { surface: tideSurf1125, off: tideOff1125, amp: tideAmp1125, high: tideHigh1125, tidal, lowLot, ruinLot, floodLot, seaLots: SEA_LOTS, _step: dtH => step(dtH), state: () => ({ surface: tideSurf1125(), amp: tideAmp1125(), took: T.took.slice() }) };
})();
/* ===================== [TIDE v1.12.5] END ===================== */
