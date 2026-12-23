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
/* the sheet of sea over the low beach: drawn at the water's level, so it only shows where the ground is lower than the tide.
   The ground slopes down to the sea inside the last blocks of land, so there is always some of it to cover. It was only drawn
   at the highest tides, and the rest of the time the sea stopped in a straight line at the edge of a block (fix, 23 Dec) */
const TIDESHEET1125 = { m: null, key: '' };
/* the same light and foam at every corner as open water in the sun */
function plain1125(x, z) { for (let i = 0; i < 4; i++) { const q = seaCorner16(x + (i & 1), SEA, z + (i >> 1)); if (q[0] !== 1 || q[1] !== 0 || q[2] !== 1) return false; } return true; }
function tideSheet1125(drawM) { const H = TIDE1125; if (!H.tidal) return; const m = H.maskNow ? H.maskNow() : null; if (!m) return;
  const key = H.maskVer + ':' + H.maskT; if (TIDESHEET1125.key !== key) { TIDESHEET1125.key = key;
    const y = SEA + .88, uv = tileUV(T.water), u = (uv[0] + uv[2]) / 2, v = (uv[1] + uv[3]) / 2, V = [], I = [];
    for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { if (!m[x + z * SX]) continue; const b = get(x, SEA, z); if (b === WATER) continue; /* open water already has its surface */
      let x1 = x + 1; if (plain1125(x, z)) while (x1 < SX && m[x1 + z * SX] && get(x1, SEA, z) !== WATER && plain1125(x1, z)) x1++; /* one strip per run of open, unshaded water */
      const k = V.length / 8, f = [0, 0, 0, 0]; let c = 0; for (const [px, pz] of [[x, z + 1], [x1, z + 1], [x1, z], [x, z]]) { const q = seaCorner16(px, SEA, pz); V.push(px, y, pz, u, v, q[0], q[1], q[2]); f[c++] = q[2]; }
      if (f[0] !== f[2] && f[1] === f[3]) I.push(k + 1, k + 2, k + 3, k + 1, k + 3, k); else I.push(k, k + 1, k + 2, k, k + 2, k + 3); x = x1 - 1; }
    TIDESHEET1125.m = upload(TIDESHEET1125.m, V, I); }
  if (TIDESHEET1125.m) drawM(TIDESHEET1125.m); }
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
     The walls left standing stay as blocks (they hold you up and keep the plan); since v1.12.13 the wreck is drawn over them
     as a model in the look of the island's ruins (see "the ruin, drawn" below), and what lies about is part of the drawing.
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
  function lookOf(l) { if (typeof CS3_RE === 'undefined' || !CS3_RE.test(l.plan || '') || typeof cs3Plan !== 'function') return null; const p = cs3Plan(l.plan) || {}, K = p.kind, Tt = p.tier || 1;
    const stoneW = p.stone || K === 'hut' || K === 'estate' || K === 'estatetower' || K === 'tower', limed = !stoneW && (p.lime || Tt >= 2 || K === 'urban');
    return { wall: stoneW ? 'stone' : limed ? 'lime' : 'earth', roof: (K === 'hut' || (K === 'rural' && Tt === 1)) && !p.stone ? 'thatch' : 'tile' }; }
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
    const fell = { mason: [], wood: [], slate: [], roof: [] };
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
    /* what lies about is drawn, not built: Jessie, "It should look more like this, similar to how the ruins look". The broken
       stone, the timber, the roof's tiles and straw, the sand and the weed are part of the ruin's model (ruinMesh), so nothing
       loose stands as a hidden block to be walked on in the air. Kept for it: the sea's side, how much fell, and where the
       high-water line runs, for the driftwood and straw the sea leaves along it. */
    const debris = [], wrack = []; try { const R = 26; for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const x = Math.floor(sd.cx + dx), z = Math.floor(sd.cz + dz); if (x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) continue; const i = x + z * SX;
        if (tidal(x, z) || lotAt[i] || roadG[i]) continue; const g = groundY(x, z); if (g !== SEA + 1 || get(x, g + 1, z) || pcell.has(IDX(x, g + 1, z))) continue;
        if (!(tidal(x + 1, z) || tidal(x - 1, z) || tidal(x, z + 1) || tidal(x, z - 1))) continue; wrack.push([x, z, Math.hypot(dx, dz) * (.7 + .6 * h3(x, 4, z))]); } } catch (_) {}
    wrack.sort((a, b) => a[2] - b[2]); const nW = Math.min(12, 3 + Math.round(fell.wood.length * .1)), spots = [];
    for (const [x, z] of wrack) { if (spots.length >= nW) break; if (h3(x, 6, z) < .35 || spots.some(q => Math.abs(q[0] - x) + Math.abs(q[1] - z) < 3)) continue; spots.push([x, z, groundY(x, z) + 1]); }
    const rk = {}; for (const q of fell.roof) { const n = bname(q[3]); rk[n] = (rk[n] || 0) + 1; }
    rec.vis = { sx: +sd.sx.toFixed(3), sz: +sd.sz.toFixed(3), mason: fell.mason.length, wood: fell.wood.length, roof: fell.roof.length, slate: fell.slate.length, rk: Object.keys(rk).sort((a, b) => rk[b] - rk[a])[0] || '', k: ((rec.vis && rec.vis.k) || 0) + 1 };
    /* the storybook draws the town's houses in its own look whatever their blocks (limewash or rammed earth, curved tiles or
       straw): the ruin keeps the look the house had */
    try { const lk = lookOf(l); if (lk) rec.vis.look = lk; } catch (_) {}
    rec.wrack = spots;
    /* what is left is a building site on its plan */
    let bp = null; if (pl) { bp = reuse || makeBP(l.plan, pl.rot, pl.x0, pl.z0, pl.base, { auto: !!l.auto, lot: l.id });
      bp.done = bp.list.map(([x, y, z, b]) => { const c = get(x, y, z); return b === AIR ? (!c || c === WATER ? 1 : 0) : (c === b ? 1 : 0); }); bp._order16 = null;
      if (!reuse) { bps.push(bp); l.bpid = bp.id; try { bpMarkerFor(bp); const mk = propById(bp.mark); if (mk) { mk.lot = l.id; l.props = [mk.id]; } } catch (_) {} } bpVer++; l.state = 'site'; l.t = 0; }
    else { for (const [x, z] of cells) lotAt[x + z * SX] = 0; const i = lots.indexOf(l); if (i >= 0) lots.splice(i, 1); delete SEA_LOTS[l.id]; }
    if (pl) { rec.ruin = 1; rec.day = dayCount; rec.debris = (rec.debris || []).concat(debris).slice(-220); rec.done0 = bp.done.reduce((a, x) => a + x, 0); rec.n = 1; }
    try { if (FAM.home65 === l.id) FAM.home65 = 0; } catch (_) {} try { assignHomes(); } catch (_) {} try { ovDirty = true; town.anaVer = -1; worldVer++; } catch (_) {}
    if (!quiet) { try { toast('tide1125', 'The sea brought down the ' + name + '. What is left can be rebuilt: press Y at its marker to work on it or hire a crew. A house above the high-water line would stand.', 9000); } catch (_) {}
      try { crier('The sea brought down the ' + name + ' on the low beach.'); } catch (_) {} try { sfx.splash && sfx.splash(); } catch (_) {} }
    return { name, fell: { mason: fell.mason.length, wood: fell.wood.length, roof: fell.roof.length, slate: fell.slate.length }, wrack: spots.length, site: !!bp }; }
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
  /* ---------- the ruin, drawn ----------
     Jessie painted over the first picture of a sea ruin, which showed it as bare blocks: "It should look more like this,
     similar to how the ruins look". So the wreck is drawn the way the island's ruins and the storybook houses are, a model
     over the blocks that still stand (hidden, they still hold you up and keep the plan), from her painting:
     - the walls keep the courses the sea left, broken off ragged: limewash over a plinth of stone, the plaster fallen off in
       patches to show the rubble core and stained dark along the line the water stood at; plank walls snapped board by board;
     - the corner posts stand snapped and splintered; rafters lean from the highest wall into the room, beams lie across it;
     - the roof is down inside: a slab of curved tiles slid off the rafters, shards and straw about (thatch falls as heaps);
     - stone and broken plaster lie in heaps inside and spilled landward;
     - the floor is wet sand left by the water, with pools, wrack and weed; driftwood, straw and weed lie along the
       high-water line nearby.
     Once the crew or you have put back a few blocks, the house is drawn as a building site again, filling in as it rises. */
  const RP = { lime: [.77, .75, .73], core: [.55, .47, .36], joint: [.24, .21, .17], tile: [.62, .36, .24], tile2: [.53, .3, .2], slate: [.33, .34, .36],
    timber: [.4, .31, .22], wetwood: [.27, .22, .17], drift: [.55, .5, .43], straw: [.76, .64, .4], straw2: [.6, .49, .3], sand: [.25, .235, .215],
    wet: [.15, .14, .13], pool: [.31, .38, .38], sheen: [.56, .62, .63], weed: [.19, .21, .09], weed2: [.35, .31, .12], board: [.5, .41, .3] };
  const STONES = [[.53, .46, .36], [.48, .44, .37], [.58, .51, .41], [.44, .4, .34], [.55, .48, .38], [.5, .47, .42]];
  const NATR = new Set(['grass', 'dirt', 'sand', 'water', 'leaves', 'bush'].map(n => BID[n]));
  const CS3_E = [.7, .58, .45];
  const matOf = b => { const n = bname(b); return n === 'plaster' ? 'lime' : /^(cobble|brick|stone_brick|stone|slate)$/.test(n) ? 'stone' : /^(log|logx|logz|beam)$/.test(n) ? 'post' : 'board'; };
  const jit = (c, k, a) => { const f = 1 + (hash81(k, 3, 7) - .5) * a, g = (hash81(k, 5, 9) - .5) * a * .25; return [c[0] * f + g, c[1] * f, c[2] * f - g]; };
  function ruinMesh(l, rec) {
    const V = [], s = hsInto82(V), cells = lotCells(l), bx = box(cells), base = l.y + 1, vis = rec.vis || {}, sd = ((vis.k || 1) * 131 + l.id * 17) % 997;
    const look = vis.look || null, wallMat = b => { const m = matOf(b); return look && look.wall ? look.wall : m; };
    const R = (a, b) => hash81(sd + a, b, 911), inLot = new Set(cells.map(([x, z]) => x + ',' + z));
    const old = new Set((rec.debris || []).map(q => IDX(q[0], q[1], q[2])));
    const solidAt = (x, y, z) => { if (!inB(x, y, z)) return false; const b = get(x, y, z); return !!b && !NATR.has(b) && !old.has(IDX(x, y, z)); };
    const colH = (x, z) => { let h = 0; while (h < 12 && solidAt(x, base + h, z)) h++; return h; };
    const sx = vis.sx ?? 0, sz = vis.sz ?? 1, wetY = Math.max(tideHigh1125() + .12, base + .45), fy = base + .035;
    const quad = (a, b, c, d, n, ca, cb, cc, cd) => { for (const [p, q] of [[a, ca], [b, cb], [c, cc], [a, ca], [c, cc], [d, cd]]) s.v(p[0], p[1], p[2], n[0], n[1], n[2], q); };
    const wetten = (c, y) => y < wetY ? mix82(c, scl82(c, .62), Math.min(1, (wetY - y) * 3.5)) : y < wetY + .08 ? mix82(c, [.44, .45, .32], .35) : c;
    /* stone laid in courses, dark joints */
    const stoneTex = (u, y, k, small) => { const ch = small ? .17 : .23, cw = small ? .26 : .37, yy = y - base + 4, row = Math.floor(yy / ch), uu = u + hash81(row, k, 5) * cw, col = Math.floor(uu / cw), fu = uu / cw - col, fv = yy / ch - row;
      let c = scl82(jit(STONES[Math.floor(hash81(row, col, k) * 6)], row * 31 + col * 7 + k, .2), .84 + fbm82(u * 3.1, y * 3.1, k) * .32);
      const j = Math.min(Math.min(fu, 1 - fu) * cw / ch, Math.min(fv, 1 - fv)) * 2; if (j < .16) c = mix82(c, RP.joint, Math.min(1, (.16 - j) * 9) * .8); return c; };
    const wallCol = (mat, u, y, sg, top, k) => { const yy = y - base;
      if (mat === 'stone') return [wetten(stoneTex(u, y, k), y), 0];
      if (mat === 'board') { const bw = .24, b = Math.floor(u / bw + 40), f = u / bw + 40 - b; let c = scl82(jit(RP.board, b * 13 + k, .3), .85 + .25 * vn82(u * 2, y * 9 + b * 3, k));
        c = mix82(c, [.56, .55, .5], .35 * fbm82(u * .7, y * .7, k + 3)); if (f < .09) c = scl82(c, .5); return [wetten(c, y), 0]; }
      if (mat === 'earth') { const lift = ((yy % .8) + .8) % .8; let c = scl82(jit(CS3_E, k, .1), .88 + .2 * fbm82(u * 1.4, y * 1.4, k)); if (lift < .05) c = scl82(c, .78); if (yy < .3) c = stoneTex(u, y, k + 1);
        if (top - y < .14 + .25 * vn82(u * 3.3, sg * 5, k)) c = scl82(c, .82); return [wetten(c, y), 0]; }
      const plinth = yy < .34 + .14 * vn82(u * 1.7, k, sd); if (plinth) return [wetten(stoneTex(u, y, k + 1), y), 0];
      const crumb = top - y < .16 + .3 * vn82(u * 3.3, sg * 5, k), patch = fbm82(u * .75 + sg * 11 + sd, y * .8, k * .13);
      if (crumb || patch > .6) return [wetten(scl82(stoneTex(u, y, k + 2, 1), .92), y), .035]; /* the plaster gone: the core */
      let c = scl82(RP.lime, .93 + .1 * fbm82(u * 1.3, y * 1.3, sg + k)); const g = vn82(u * 5.5 + sd, y * .45, sg * 3 + k);
      if (g > .58) c = mix82(c, [.63, .58, .5], (g - .58) * 1.3); if (patch > .56) c = scl82(c, .86); /* a shadow where the lime breaks */
      return [wetten(c, y), 0]; };
    /* a squared timber from a to b; splinters at b when it snapped */
    const bar = (a, b, w, h, c0, k, snap) => { const D = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(D[0], D[1], D[2]) || 1, d = [D[0] / len, D[1] / len, D[2] / len];
      let sv = cross82(d, [0, 1, 0]); sv = Math.hypot(sv[0], sv[1], sv[2]) < .05 ? [1, 0, 0] : nrm82(sv); const up = nrm82(cross82(sv, d)), rl = (hash81(k, 2, 3) - .5) * .5, cr = Math.cos(rl), sr = Math.sin(rl);
      const S = [sv[0] * cr + up[0] * sr, sv[1] * cr + up[1] * sr, sv[2] * cr + up[2] * sr], U = cross82(S, d), CO = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      const at = (t, i) => { const [p, q] = CO[i]; return [a[0] + D[0] * t + S[0] * p * w / 2 + U[0] * q * h / 2, a[1] + D[1] * t + S[1] * p * w / 2 + U[1] * q * h / 2, a[2] + D[2] * t + S[2] * p * w / 2 + U[2] * q * h / 2]; };
      const col = (p, t, i) => wetten(scl82(c0, .78 + .34 * vn82(t * len * 2.6 + k, i * 7.3, k * .7) - (i === 0 ? .08 : 0)), p[1]), NS = Math.max(1, Math.ceil(len / .45));
      for (let i = 0; i < 4; i++) { const i2 = (i + 1) % 4, n = nrm82([S[0] * (CO[i][0] + CO[i2][0]) + U[0] * (CO[i][1] + CO[i2][1]), S[1] * (CO[i][0] + CO[i2][0]) + U[1] * (CO[i][1] + CO[i2][1]), S[2] * (CO[i][0] + CO[i2][0]) + U[2] * (CO[i][1] + CO[i2][1])]);
        for (let j = 0; j < NS; j++) { const t0 = j / NS, t1 = (j + 1) / NS, p0 = at(t0, i), p1 = at(t1, i), p2 = at(t1, i2), p3 = at(t0, i2); quad(p0, p1, p2, p3, n, col(p0, t0, i), col(p1, t1, i), col(p2, t1, i), col(p3, t0, i)); } }
      for (const [t, sgn] of [[0, -1], [1, 1]]) { const c = scl82(c0, 1.18); quad(at(t, 0), at(t, 1), at(t, 2), at(t, 3), [d[0] * sgn, d[1] * sgn, d[2] * sgn], c, c, c, c); }
      if (snap) for (let i = 0; i < 4; i++) { const q = [b[0] + (hash81(k, i, 4) - .5) * w * .7, b[1] + (hash81(k, i, 5) - .5) * h * .7, b[2] + (hash81(k, i, 6) - .5) * w * .7];
        blade82(s, { p: q, d: nrm82([d[0] + (hash81(k, i, 7) - .5) * .5, d[1] + (hash81(k, i, 8) - .5) * .5, d[2] + (hash81(k, i, 9) - .5) * .5]), len: .1 + hash81(k, i, 1) * .18, w: w * .3, seg: 1, c0: scl82(c0, 1.25), c1: [.66, .56, .42], upN: .3 }); } };
    const stone = (x, y, z, r, k, o) => lump82(s, Object.assign({ x, y, z, rx: r * (.8 + R(k, 1) * .5), ry: r * (.55 + R(k, 2) * .3), rz: r * (.7 + R(k, 3) * .4), yaw: R(k, 4) * 6.3, seg: 5, ring: 3, rough: .32, sq: .62, seed: sd + k, col: stoneCol82(STONES[Math.floor(R(k, 5) * 6)], sd + k, 0) }, o || {}));
    /* ground height outside the lot, for what spilled there; null where it is water or not at the house's level */
    const groundAt = (x, z) => { const X = Math.floor(x), Z = Math.floor(z); if (inLot.has(X + ',' + Z)) return get(X, l.y, Z) === WATER ? null : base;
      if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return null; const g = groundY(X, Z); if (g < 0 || Math.abs(g + 1 - base) > 1 || get(X, g, Z) === WATER || get(X, g + 1, Z)) return null; return g + 1; };
    /* the walls: four runs along the edge of the lot, each column as high as the courses left in it */
    const T = .4, SPC = 3, runs = [];
    for (const [zz, nz] of [[bx.z0, -1], [bx.z1, 1]]) { const c = []; for (let x = bx.x0; x <= bx.x1; x++) c.push([x, zz]); runs.push({ ax: 0, at: zz + .5, n: [0, 0, nz], u0: bx.x0, c, ends: null }); }
    if (bx.z1 - bx.z0 >= 2) for (const [xx, nx] of [[bx.x0, -1], [bx.x1, 1]]) { const c = []; for (let z = bx.z0 + 1; z < bx.z1; z++) c.push([xx, z]); runs.push({ ax: 1, at: xx + .5, n: [nx, 0, 0], u0: bx.z0 + 1, c, ends: [colH(xx, bx.z0), colH(xx, bx.z1)] }); }
    const P3 = (r, u, w, y) => r.ax === 0 ? [u, y, r.at + w] : [r.at + w, y, u], posts = [];
    let back = null, backV = 1e9, ri = 0;
    for (const r of runs) { ri++; const n = r.c.length, H = r.c.map(([x, z]) => colH(x, z)), M = r.c.map(([x, z], i) => H[i] ? wallMat(get(x, base, z)) : ''), out = r.n[0] + r.n[2], k0 = ri * 97;
      r.H = H; const lw = r.n[0] * sx + r.n[2] * sz; if (Math.max(...H) >= 2 && lw < backV) { backV = lw; back = r; }
      for (let i = 0; i < n; i++) if (M[i] === 'post') posts.push([r.c[i][0], r.c[i][1], H[i], k0 + i]);
      const nb = i => i < 0 ? (r.ends ? r.ends[0] : null) : i >= n ? (r.ends ? r.ends[1] : null) : M[i] === 'post' ? null : H[i];
      for (let i0 = 0; i0 < n; i0++) { if (!H[i0] || M[i0] === 'post') continue; let i1 = i0; while (i1 + 1 < n && H[i1 + 1] && M[i1 + 1] !== 'post') i1++;
        const K = (i1 - i0 + 1) * SPC, U = [], TOP = [], MT = [];
        for (let k = 0; k <= K; k++) { const u = r.u0 + i0 + k / SPC, i = Math.min(i1, Math.floor(u - r.u0)), f = u - r.u0 - i, hb = H[i], mat = M[i];
          /* broken along the courses: a ragged top in steps, near-vertical breaks where the next column stands lower */
          const sm = .05 + .34 * fbm82(u * 1.15 + sd, r.at * .7, 3.3), st = Math.floor(sm / .22 + .5) * .22, j = sm * .35 + st * .65 + (vn82(u * 6, sd, 1) - .5) * .06 + (mat === 'board' ? .5 * hash81(Math.floor(u * 4 + .5), k0, 2) : 0);
          let t = base + hb - j; const hl = nb(i - 1), hr = nb(i + 1), wob = (vn82(u * 3.3, r.at, sd) - .5) * .3;
          if (hl != null && hl < hb) t = Math.min(t, base + hl - j + Math.max(0, f + wob) * 7); if (hr != null && hr < hb) t = Math.min(t, base + hr - j + Math.max(0, 1 - f + wob) * 7);
          U.push(u); TOP.push(Math.max(base + .16, t)); MT.push(mat); }
        const yb = base - .04, NV = Math.max(2, Math.ceil((Math.max(...TOP) - yb) / .28));
        for (const sg of [1, -1]) { const G = [];
          for (let k = 0; k <= K; k++) { const row = []; for (let v = 0; v <= NV; v++) { const y = yb + (TOP[k] - yb) * v / NV, [c, rec2] = wallCol(MT[k], U[k], y, sg, TOP[k], k0 + sg);
              const w = sg * out * (T + (fbm82(U[k] * 2.2, y * 2.2, sg * 5 + sd) - .5) * .05 - rec2); row.push([P3(r, U[k], w, y), c]); } G.push(row); }
          const nn = [r.n[0] * sg, 0, r.n[2] * sg];
          for (let k = 0; k < K; k++) for (let v = 0; v < NV; v++) { const a = G[k][v], b = G[k + 1][v], c = G[k + 1][v + 1], d = G[k][v + 1]; quad(a[0], b[0], c[0], d[0], nn, a[1], b[1], c[1], d[1]); }
          /* stones showing through the lime, as on the house before the sea took it; the lifts and putlog holes of rammed earth */
          const len = (i1 - i0 + 1), m0 = MT[0];
          if (m0 === 'lime' || m0 === 'earth') for (let q = 0, nq = Math.round(len * (sg > 0 ? 1.5 : .8)); q < nq; q++) { const kq = k0 * 7 + q * 13 + sg * 5 + i0 * 31, u = r.u0 + i0 + .1 + R(kq, 1) * (len - .5);
              const kk = Math.min(K, Math.max(0, Math.round((u - r.u0 - i0) * SPC))), top = Math.min(TOP[kk], TOP[Math.min(K, kk + 1)]), y = base + .45 + R(kq, 2) * Math.max(0, top - base - .8); if (y + .3 > top) continue;
              const w = m0 === 'earth' ? .09 : .2 + R(kq, 3) * .16, h = m0 === 'earth' ? .09 : .1 + R(kq, 4) * .1, off = sg * out * (T + .022), c = m0 === 'earth' ? [.24, .2, .16] : mix82(jit(STONES[Math.floor(R(kq, 5) * 6)], kq, .2), RP.lime, .22);
              if (m0 === 'earth') { quad(P3(r, u, off, y), P3(r, u + w, off, y), P3(r, u + w, off, y + h), P3(r, u, off, y + h), nn, c, c, c, c); continue; }
              const cu = u + w / 2, cy = y + h / 2, ctr = P3(r, cu, off, cy); let pv = null, p0 = null; for (let e = 0; e <= 6; e++) { const a = e % 6 / 6 * 6.2832 + R(kq, 6), f = .72 + .5 * R(kq + e % 6, 7), q = P3(r, cu + Math.cos(a) * w / 2 * f, off, cy + Math.sin(a) * h / 2 * f);
                if (pv) { s.v(ctr[0], ctr[1], ctr[2], nn[0], nn[1], nn[2], scl82(c, 1.06)); s.v(pv[0], pv[1], pv[2], nn[0], nn[1], nn[2], c); s.v(q[0], q[1], q[2], nn[0], nn[1], nn[2], c); } pv = q; } } }
        /* the broken ends and steps are not cut clean: stones stand out of them */
        for (let k = 0; k <= K; k++) { const d = k < K ? TOP[k] - TOP[k + 1] : 0, end = (k === 0 || k === K) && TOP[k] > base + .45;
          if (Math.abs(d) < .4 && !end) continue; const lo = end ? base + .1 : Math.min(TOP[k], TOP[k + 1]), hi = end ? TOP[k] : Math.max(TOP[k], TOP[k + 1]), uk = end ? U[k] : d > 0 ? U[k + 1] - .08 : U[k] + .08, ns = end ? 1 : Math.min(3, 1 + Math.floor((hi - lo) / .38));
          for (let q = 0; q < ns; q++) { const kq = k0 * 11 + k * 7 + q, p = P3(r, uk + (R(kq, 15) - .5) * .18, (R(kq, 16) - .5) * T * 1.4, end ? hi - .08 : lo + (q + .3 + R(kq, 18) * .4) / ns * (hi - lo) - .05); if (MT[Math.min(k, K - 1)] !== 'board') stone(p[0], p[1], p[2], .14 + R(kq, 17) * .06, kq); } }
        /* the broken top: the core, and stones standing out of it */
        for (let k = 0; k < K; k++) { const a = P3(r, U[k], out * T, TOP[k]), b = P3(r, U[k + 1], out * T, TOP[k + 1]), c = P3(r, U[k + 1], -out * T, TOP[k + 1]), d = P3(r, U[k], -out * T, TOP[k]);
          const cc = MT[k] === 'board' ? scl82(RP.board, .8) : MT[k] === 'earth' ? scl82(CS3_E, .85) : scl82(RP.core, .85 + .3 * vn82(U[k] * 4, sd, 1)); quad(a, b, c, d, [0, 1, 0], cc, cc, cc, cc);
          if (MT[k] !== 'board' && MT[k] !== 'earth' && k % 2 === 0 && R(k0 + k, 11) < .55) { const p = P3(r, U[k] + .12, (R(k0 + k, 12) - .5) * .45, TOP[k] + .03); stone(p[0], p[1], p[2], .16, k0 + k); } }
        for (const k of [0, K]) { const a = P3(r, U[k], out * T, yb), b = P3(r, U[k], out * T, TOP[k]), c = P3(r, U[k], -out * T, TOP[k]), d = P3(r, U[k], -out * T, yb), dn = k ? 1 : -1, cc = MT[k] === 'board' ? RP.board : RP.core;
          quad(a, b, c, d, r.ax === 0 ? [dn, 0, 0] : [0, 0, dn], cc, scl82(cc, 1.1), scl82(cc, 1.1), cc); }
        /* stones at the foot, scoured out of the footing */
        if (MT[0] !== 'board') for (let k = 0; k <= K; k += 2) for (const sg of [1, -1]) { if (R(k0 + k * 3 + sg, 13) > (sg > 0 ? .45 : .2)) continue; const w = sg * out * (T + .06), p = P3(r, U[k] + (R(k, 14) - .5) * .2, w, base + .08); stone(p[0], p[1], p[2], .15, k0 + k * 5 + sg, { flat: .6 }); }
        i0 = i1; } }
    /* the door and window frames: jambs left standing, snapped, at the edges of a gap in a wall */
    let lintel = false; for (const r of runs) { const H = r.H || [], n = H.length; for (let i = 0; i < n; i++) { if (H[i]) continue; let i2 = i; while (i2 + 1 < n && !H[i2 + 1]) i2++;
        if (i > 0 && i2 < n - 1 && i2 - i < 2) { for (const [ub, hh, kk] of [[r.u0 + i - .1, H[i - 1], i], [r.u0 + i2 + 1 + .1, H[i2 + 1], i2 + 50]]) { const k = r.u0 * 13 + kk * 7 + (r.ax ? 500 : 0), top = base + Math.min(hh, 2.2) - .25 - R(k, 24) * .6; if (top < base + .4) continue;
            bar(P3(r, ub, 0, base - .04), P3(r, ub + (R(k, 25) - .5) * .06, (R(k, 26) - .5) * .06, top), .17, .19, RP.timber, k, 1); }
          if (!lintel) { lintel = true; const out = r.n[0] + r.n[2], a = P3(r, r.u0 + i - .2, out * (T + .5), fy + .08), b = P3(r, r.u0 + i2 + 1.4, out * (T + 1.3), fy + .3); bar(a, b, .2, .18, RP.wetwood, 1700 + i, 1); } }
        i = i2; } }
    /* corner posts, snapped */
    for (const [x, z, h, k] of posts) { const lx = (R(k, 21) - .5) * .16 - sx * .06, lz = (R(k, 22) - .5) * .16 - sz * .06, top = base + h - .15 - R(k, 23) * .55;
      bar([x + .5, base - .05, z + .5], [x + .5 + lx, top, z + .5 + lz], .62, .62, RP.timber, k, 1); }
    /* other stubs left standing inside the lot */
    for (const [x, z] of cells) { if (x === bx.x0 || x === bx.x1 || z === bx.z0 || z === bx.z1) continue; const h = colH(x, z); if (!h) continue;
      bar([x + .5, base - .04, z + .5], [x + .5, base + h - .2 - R(x, z) * .4, z + .5], .86, .86, RP.core, x * 7 + z, 0); }
    /* the floor: wet sand over the boards and earth, ripples, pools and dark wrack, a little drifted */
    const sandC = (px, pz) => { const a = fbm82(px * .6 + sd, 1.7, pz * .6), q = fbm82(px * .8, 9.1, pz * .8 + sd), pr = px * sx + pz * sz;
      let c = mix82(RP.sand, RP.wet, .35 + .55 * a); c = scl82(c, 1 + .07 * Math.sin(pr * 9 + a * 5));
      if (q > .64) c = mix82(c, q > .71 ? RP.sheen : RP.pool, Math.min(1, (q - .64) * 10) * .8); if (vn82(px * 9, 3, pz * 9) > .82) c = mix82(c, [.3, .26, .2], .45); return c; };
    const floorY = (px, pz) => fy + .07 * fbm82(px * .9, sd, pz * .9);
    for (const [x, z] of cells) { const edge = x === bx.x0 || x === bx.x1 || z === bx.z0 || z === bx.z1; if (edge && colH(x, z)) continue; if (get(x, l.y, z) === WATER || solidAt(x, base, z)) continue;
      const N = 3; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = (a, b) => { const px = x + a / N, pz = z + b / N; return [px, floorY(px, pz), pz]; }, A = p(i, j), B = p(i + 1, j), C = p(i + 1, j + 1), D = p(i, j + 1);
        quad(A, B, C, D, [0, 1, 0], sandC(A[0], A[2]), sandC(B[0], B[2]), sandC(C[0], C[2]), sandC(D[0], D[2])); } }
    const interior = cells.filter(([x, z]) => x > bx.x0 && x < bx.x1 && z > bx.z0 && z < bx.z1 && get(x, l.y, z) !== WATER);
    const inPt = k => { if (!interior.length) return null; const [x, z] = interior[Math.floor(R(k, 31) * interior.length)]; return [x + .15 + R(k, 32) * .7, z + .15 + R(k, 33) * .7]; };
    /* heaps of stone and broken plaster: inside along the walls that fell, and spilled landward */
    const heap = (px, pz, y, rr, k) => { lump82(s, { x: px, y: y + .01, z: pz, rx: rr, ry: .12, rz: rr * .8, yaw: R(k, 40) * 6.3, seg: 8, ring: 3, rough: .35, flat: .9, seed: sd + k, col: (p, n) => mix82(RP.core, RP.sand, .3 + .4 * vn82(p[0] * 4, p[1] * 4, p[2] * 4)) });
      const nS = 5 + Math.floor(R(k, 41) * 4); for (let i = 0; i < nS; i++) { const a = R(k + i, 42) * 6.3, d = Math.sqrt(R(k + i, 43)) * rr * .85; stone(px + Math.cos(a) * d, y + .06 + (1 - d / rr) * .28, pz + Math.sin(a) * d, .12 + R(k + i, 44) * .1, k * 13 + i); }
      const nL = 2 + Math.floor(R(k, 45) * 3); for (let i = 0; i < nL; i++) { const a = R(k + i, 46) * 6.3, d = Math.sqrt(R(k + i, 47)) * rr; lump82(s, { x: px + Math.cos(a) * d, y: y + .05 + (1 - d / rr) * .22, z: pz + Math.sin(a) * d, rx: .16 + R(k + i, 48) * .12, ry: .035, rz: .11 + R(k + i, 49) * .1, yaw: a, seg: 6, ring: 2, rough: .3, flat: .5, seed: sd + k + i, col: (p, n) => n[1] > .2 ? scl82(RP.lime, .95) : RP.core }); } };
    const nIn = Math.min(6, 2 + Math.floor((vis.mason || 0) / 14));
    for (let c = 0; c < nIn; c++) { const r = runs[Math.floor(R(c, 50) * runs.length)]; if (!r) break; const u = r.u0 + R(c, 51) * r.c.length, out = r.n[0] + r.n[2], p = P3(r, u, -out * (.75 + R(c, 52) * .6), base);
      if (groundAt(p[0], p[2]) == null) continue; heap(p[0], p[2], fy, .45 + R(c, 53) * .35, 100 + c); }
    let nOut = 0; for (const r of runs) { if (r.n[0] * sx + r.n[2] * sz > -.3) continue; for (let c = 0; c < 6 && nOut < 4; c++) { const u = r.u0 + R(c + 9, 54) * r.c.length, out = r.n[0] + r.n[2], p = P3(r, u, out * (.9 + R(c + 9, 55) * 1.2), base);
        const g = groundAt(p[0], p[2]); if (g == null) continue; heap(p[0], p[2], g + .02, .35 + R(c + 9, 56) * .3, 200 + c); nOut++; } }
    for (let i = 0; i < 26; i++) { const r = runs[Math.floor(R(i, 57) * runs.length)]; if (!r) break; const out = r.n[0] + r.n[2], p = P3(r, r.u0 + R(i, 58) * r.c.length, out * (R(i, 59) * 4 - 1.6), base), g = groundAt(p[0], p[2]); if (g == null) continue; stone(p[0], g + .04, p[2], .08 + R(i, 60) * .08, 300 + i); }
    /* the roof down in the room: rafters leaning from the highest wall, a slab of tiles slid off them, beams across the floor */
    const rk = look && look.roof ? look.roof : vis.rk, roofC = rk === 'slate' ? RP.slate : RP.tile, roofC2 = rk === 'slate' ? scl82(RP.slate, .8) : RP.tile2, thatch = rk === 'thatch';
    if (back) { const out = back.n[0] + back.n[2], H = back.H, n = back.c.length; let best = -1, bi = 0; for (let i = 0; i < n; i++) if (H[i] > best) { best = H[i]; bi = i; }
      const uC = back.u0 + bi + .5, inw = Math.min(2.6, ((back.ax === 0 ? bx.z1 - bx.z0 : bx.x1 - bx.x0) - 1) * .8), topY = base + best - .25;
      for (let i = 0; i < 3; i++) { const u = uC + (i - 1) * (1.45 + R(i, 61) * .35); if (u < back.u0 + .3 || u > back.u0 + n - .3) continue; const top = P3(back, u, -out * (T + .1), topY - R(i, 62) * .3), foot = P3(back, u + (R(i, 63) - .5) * .6, -out * (inw - R(i, 64) * .4), fy + .1);
        bar(foot, top, .16, .2, i % 2 ? RP.timber : RP.wetwood, 400 + i, R(i, 65) < .6); }
      if ((vis.roof || 0) > 0 || (vis.slate || 0) > 0) {
        if (!thatch) { const wd = Math.min(n - .6, 2.2 + R(1, 66) * .8), u0 = Math.max(back.u0 + .3, Math.min(back.u0 + n - .3 - wd, uC - wd * .5 + .4)), L = inw * 1.05, NW = Math.round(wd / .26), NL = Math.max(3, Math.round(L / .3));
          const A = (iu, il) => { const t = il / NL, u = u0 + iu / NW * wd, ww = -out * (T + .14 + t * (L - .2)), y = topY - .1 + (fy + .2 - topY + .1) * t, bump = .075 * Math.abs(Math.sin(iu / NW * wd / .26 * Math.PI)); return P3(back, u, ww - out * bump * .3, y + bump); };
          const nrm = nrm82(back.ax === 0 ? [0, 1, -out * (topY - fy) / L * .6] : [-out * (topY - fy) / L * .6, 1, 0]);
          for (let il = 0; il < NL; il++) for (let iu = 0; iu < NW * 2; iu++) { const cu = Math.floor(iu / 2); if (il >= NL - 1 - Math.floor(vn82(cu * .45 + sd, 1.5, 2) * 3.2) || vn82(cu * .7, il * .7, sd) > .74 || ((cu === 0 || cu === NW - 1) && vn82(il * .6, sd, 4) > .55)) continue;
            const a = A(iu / 2, il), b = A((iu + 1) / 2, il), c = A((iu + 1) / 2, il + 1), d = A(iu / 2, il + 1), tc = scl82(jit(cu % 2 ? roofC : roofC2, cu * 17 + il * 5 + sd, .22), il % 2 ? .94 : 1.04);
            const sh = iu % 2 ? .8 : 1; quad(a, b, c, d, nrm, scl82(tc, .66 * sh), scl82(tc, .66 * sh), scl82(tc, 1.06 * sh), scl82(tc, 1.06 * sh)); } }
        const nSh = Math.min(42, 10 + Math.round(((vis.roof || 0) + (vis.slate || 0)) * 1.1));
        for (let i = 0; i < nSh; i++) { const q = i < nSh * .8 ? inPt(500 + i) : (() => { const r = runs[i % runs.length]; const p = P3(r, r.u0 + R(i, 70) * r.c.length, (r.n[0] + r.n[2]) * (.8 + R(i, 71) * 1.5), 0); return [p[0], p[2]]; })(); if (!q) continue; const g = groundAt(q[0], q[1]); if (g == null) continue;
          const c = thatch ? jit(RP.straw2, i, .3) : jit(R(i, 72) < .5 ? roofC : roofC2, i * 11, .3); lump82(s, { x: q[0], y: (g === base ? fy : g) + .03, z: q[1], rx: .07 + R(i, 73) * .07, ry: .02, rz: .05 + R(i, 74) * .05, yaw: R(i, 75) * 6.3, seg: 5, ring: 2, rough: .3, seed: sd + i, col: () => c }); }
        const nH = thatch ? 3 : 1; for (let h = 0; h < nH; h++) { const q = inPt(600 + h); if (!q) break; const rx = .5 + R(h, 76) * .35, rz = .4 + R(h, 77) * .3, hy = .16 + R(h, 78) * .1;
          lump82(s, { x: q[0], y: fy + .02, z: q[1], rx, ry: hy, rz, yaw: R(h, 79) * 6.3, seg: 9, ring: 4, rough: .45, flat: .8, seed: sd + 60 + h, col: (p, nn) => wetten(mix82(RP.straw2, RP.straw, fbm82(p[0] * 3, p[1] * 3, p[2] * 3) * .9 + Math.max(0, nn[1]) * .2), p[1]) });
          for (let i = 0; i < 22; i++) { const a = i * 2.39996 + R(h + i, 80), rr = Math.sqrt(R(h + i, 81)) * .8; blade82(s, { p: [q[0] + Math.cos(a) * rx * rr, fy + .04 + hy * (1 - rr) * .9, q[1] + Math.sin(a) * rz * rr], d: nrm82([Math.cos(a), .15 + R(h + i, 82) * .4, Math.sin(a)]), len: .3 + R(h + i, 83) * .35, w: .018, droop: .5, seg: 2, c0: RP.straw2, c1: RP.straw, upN: .7 }); } } } }
    const nB = Math.min(3, 1 + Math.floor((vis.wood || 0) / 10));
    for (let i = 0; i < nB; i++) { const q = inPt(700 + i); if (!q) break; const a = R(i, 84) * 6.3, L = 1.6 + R(i, 85) * 1.2, e = [q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L];
      const ex = Math.max(bx.x0 + .3, Math.min(bx.x1 + .7, e[0])), ez = Math.max(bx.z0 + .3, Math.min(bx.z1 + .7, e[1])); bar([q[0], fy + .1, q[1]], [ex, fy + .12 + R(i, 86) * .35, ez], .2, .2, i % 2 ? RP.wetwood : RP.timber, 800 + i, 1); }
    /* weed the sea left: wrack inside and along the foot of the sea wall */
    const weed = (px, py, pz, k, n) => { for (let i = 0; i < n; i++) { const a = R(k + i, 90) * 6.3; blade82(s, { p: [px + Math.cos(a) * .05, py, pz + Math.sin(a) * .05], d: nrm82([Math.cos(a), .02 + R(k + i, 91) * .1, Math.sin(a)]), len: .28 + R(k + i, 92) * .45, w: .035 + R(k + i, 93) * .03, shape: 'leaf', droop: .25, seg: 3, c0: RP.weed, c1: RP.weed2, upN: .85 }); }
      for (let i = 0; i < 3; i++) lump82(s, { x: px + (R(k + i, 94) - .5) * .4, y: py + .02, z: pz + (R(k + i, 95) - .5) * .4, rx: .035, ry: .025, rz: .035, seg: 5, ring: 2, col: () => [.25, .24, .1] }); };
    for (let i = 0; i < 5; i++) { const q = inPt(900 + i); if (q) weed(q[0], fy + .05, q[1], 900 + i * 13, 6 + Math.floor(R(i, 96) * 5)); }
    for (const r of runs) { if (r.n[0] * sx + r.n[2] * sz < .3) continue; for (let i = 0; i < 4; i++) { const out = r.n[0] + r.n[2], p = P3(r, r.u0 + R(i, 97) * r.c.length, out * (T + .25 + R(i, 98) * .5), 0), g = groundAt(p[0], p[2]); if (g != null) weed(p[0], g + .04, p[2], 950 + i * 7, 5); } }
    /* along the high-water line: driftwood, straw and weed */
    for (const [x, z, gy] of (rec.wrack || [])) { const g = groundY(x, z) + 1; if (Math.abs(g - gy) > .01 || get(x, g, z)) continue; const k = x * 31 + z * 7, a = hash81(x, z, 3) * 6.3, L = .9 + hash81(x, z, 4) * .9, r0 = .045 + hash81(x, z, 5) * .04, px = x + .5, pz = z + .5;
      tube82(s, [{ p: [px - Math.cos(a) * L / 2, g + r0, pz - Math.sin(a) * L / 2], r: r0 }, { p: [px + Math.sin(a) * .08, g + r0 * .9, pz + Math.cos(a) * .08], r: r0 * .9 }, { p: [px + Math.cos(a) * L / 2, g + r0 * .7, pz + Math.sin(a) * L / 2], r: r0 * .55 }], { seg: 6, cap: true, rf: (an, t) => .8 + .35 * vn82(an * 1.3 + k, t * 5, k), col: (p, dir, t) => scl82(RP.drift, .78 + .3 * vn82(t * 9 + k, dir[1] * 2, k)) });
      if (hash81(x, z, 6) < .5) { const b2 = a + 1.2 + hash81(x, z, 7); tube82(s, [{ p: [px, g + .04, pz], r: .035 }, { p: [px + Math.cos(b2) * .55, g + .03, pz + Math.sin(b2) * .55], r: .02 }], { seg: 5, cap: true, col: () => scl82(RP.drift, .9) }); }
      weed(px + .3, g + .02, pz - .2, k, 5); for (let i = 0; i < 7; i++) { const b = hash81(k, i, 8) * 6.3; blade82(s, { p: [px + (hash81(k, i, 9) - .5) * .8, g + .02, pz + (hash81(k, i, 10) - .5) * .8], d: nrm82([Math.cos(b), .05, Math.sin(b)]), len: .25 + hash81(k, i, 11) * .3, w: .015, seg: 1, c0: RP.straw2, c1: RP.straw, upN: .9 }); } }
    return new Float32Array(V); }
  /* a ruin from before this was drawn kept its rubble and sand as blocks inside the lot: cleared once, the rest is drawn */
  function ruinMigrate(l, rec) { try { const cells = lotCells(l); if (!cells.length) return; const pl = planOf(l), keep = new Set(((pl && pl.list) || []).filter(q => q[3] && q[3] !== AIR).map(q => q[0] + ',' + q[1] + ',' + q[2]));
      for (let k = (rec.debris || []).length - 1; k >= 0; k--) { const [x, y, z, b] = rec.debris[k]; if (!keep.has(x + ',' + y + ',' + z) && get(x, y, z) === b) setBlock(x, y, z, AIR); }
      rec.debris = []; const sd = seaDir(cells); rec.vis = { sx: +sd.sx.toFixed(3), sz: +sd.sz.toFixed(3), mason: 20, wood: 12, roof: 8, slate: 0, rk: '', k: 1 }; try { const lk = lookOf(l); if (lk) rec.vis.look = lk; } catch (_) {} rec.wrack = rec.wrack || [];
      const bp = bps.find(q => q.lot === l.id && q.list); if (bp) { bp.done = bp.list.map(([x, y, z, b]) => { const c = get(x, y, z); return b === AIR ? (!c || c === WATER ? 1 : 0) : (c === b ? 1 : 0); }); bp._order16 = null; rec.done0 = bp.done.reduce((a, x) => a + x, 0); bpVer++; } } catch (_) {} }
  /* a ruin is drawn as one until the rebuilding is under way (a few blocks back), then as a building site */
  function wrecked(l) { const rec = l && SEA_LOTS[l.id]; if (!rec || !rec.ruin || l.state !== 'site') return null; const bp = bps.find(q => q.lot === l.id && q.list && q.done); if (!bp) return null;
    let n = 0; for (const x of bp.done) if (x) n++; return n > (rec.done0 || 0) + 6 ? null : rec; }
  const RUINSIG = new Map();
  HH.on('valeSkins63:filter', function (r) { try { if (!running) return r; let add = null;
      for (const id in SEA_LOTS) { const rec = SEA_LOTS[id]; if (!rec || !rec.ruin) continue; const l = lots.find(o => String(o.id) === id), w = l && wrecked(l); if (!w) continue;
        if (!rec.vis) ruinMigrate(l, rec); const cells = [], base = l.y + 1; let h = 0;
        for (const [x, z] of lotCells(l)) for (let y = base; y <= base + 18; y++) { if (!inB(x, y, z)) continue; const i = IDX(x, y, z), b = world[i]; if (b && b !== WATER) { cells.push(i); h = (Math.imul(h, 31) + i * 7 + b) >>> 0; } }
        const sig = 'searuin:' + l.id + ':' + rec.vis.k + ':' + h; if (!ISLMESH81.has(sig)) { const m = ruinMesh(l, rec); if (ISLMESH81.size > 64) ISLMESH81.clear(); ISLMESH81.set(sig, m); RUINSIG.set(l.id, sig); }
        let x0 = l.x - 3, z0 = l.z - 3, x1 = l.x + l.W + 3, z1 = l.z + l.D + 3; for (const q of rec.wrack || []) { x0 = Math.min(x0, q[0] - 2); z0 = Math.min(z0, q[1] - 2); x1 = Math.max(x1, q[0] + 3); z1 = Math.max(z1, q[1] + 3); }
        (add || (add = [])).push({ sig, lot: { id: 126000 + l.id, x: x0, z: z0, W: x1 - x0, D: z1 - z0, rot: 0, y: l.y, state: 'done', isl81: { r118: 1 }, islSig81: sig }, st: null, d: null, cells }); }
      return add ? (r || []).concat(add) : r; } catch (err) { T.err = 'ruin skin: ' + String(err && err.message || err); return r; } }, { id: 'valeSkins63@tide1125-ruins', owner: 'claudeA', stage: 'valeSkins63#peoples118', order: 1260 });
  T.ruinMesh = ruinMesh; T.wrecked = wrecked;
  /* the storybook skin would draw a ruin as a tidy half-built house: a wrecked lot is drawn by the skin above, and the blue
     plan of the missing blocks shows only in building mode; once rebuilding is under way the site skin takes over */
  let ghostPass = false;
  if (typeof houseSkinned === 'function') { const old = houseSkinned; houseSkinned = function (lot) { if (lot && SEA_LOTS[lot.id] && wrecked(lot)) return ghostPass && !bmOn; return old.apply(this, arguments); }; }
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
