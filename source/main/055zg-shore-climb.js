/* ===================== [SHORE CLIMB v1.13.4] BEGIN =====================
   Jessie, iPhone 14: the boardwalk cannot be climbed or walked from the water, and the ruins cannot be climbed.
   Measured on a First Light island (seed 777):
   - A road over the water is drawn as planks on piles (extrasP9) and walked as a city deck (HH.city1205.deck).
     A swimmer's feet sit about 1.1 m under the surface, so the deck (here 1.8 m above the water) is more than the
     0.65 m the deck allows a body to stand on, and the climb probe looks only chest-high, through the air under the
     planks. The swimmer went straight under it. y stayed 16.5 while the deck was at 19.7. No haul-out started.
   - The stone quay, which is real ground, was hauled out of and walked. Piers of blocks are the same once the face
     reaches the probe.
   - A ruin face 1.2 m above the feet stopped a walk. Auto mantle ends at 1.08 m, and the probe used for that only
     looks 1.12 m up, so a taller course never even reports a top. Pressing jump did mantle the 1.2 m face.
   This file does not move saved blocks. A high bridge (more than 2.55 m above the water) still lets you swim under it. */
const SHORE113 = { err: '', deck: 0, pier: 0, stone: 0, set: null, sig: '' };
function shoreErr113(e) { SHORE113.err = String(e && e.message || e); }
function shoreSurf113() {
  if (typeof SW119 !== 'undefined' && SW119.surf != null) return SW119.surf;
  try { if (typeof tideSurf1125 === 'function') return tideSurf1125(); } catch (_) {}
  return SEA + .88;
}
function shoreDeckAt113(x, z) { try { return HH.city1205 && HH.city1205.deck(x, z, .16); } catch (_) { return null; } }
/* a plank crossing: the deck stands over water, within a haul of the surface, and clear of a high bridge */
function shoreBoard113(y, surf) { return y != null && y - surf >= .45 && y - surf <= 2.55; }
function shoreWet113(x, z) {
  const X = Math.floor(x), Z = Math.floor(z);
  if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return false;
  if (get(X, SEA, Z) === WATER || terrainHeights[X + Z * SX] <= SEA) return true;
  try { if (typeof rfWet === 'function' && rfWet([x, z])) return true; } catch (_) {}
  return false;
}
/* the plank mesh and the blocks under a ferry road do not share one height: stand on whichever is higher, in the air above both */
function shoreFloor113(x, z, deckY) {
  const X = Math.floor(x), Z = Math.floor(z);
  let y = Math.floor(deckY + .15), top = deckY;
  for (let i = 0; i < 4; i++) {
    if (X < 0 || Z < 0 || X >= SX || Z >= SZ || y < 0 || y >= SY || !solidAt(X, y, Z)) break;
    y++; top = y;
  }
  return top;
}
function shoreStand113(x, y, z) {
  const hw = P.hw || .27, h = P.h || 1.5, X0 = Math.floor(x - hw), X1 = Math.floor(x + hw), Z0 = Math.floor(z - hw), Z1 = Math.floor(z + hw);
  for (let iz = Z0; iz <= Z1; iz++) for (let ix = X0; ix <= X1; ix++) for (let iy = Math.floor(y + .1); iy <= Math.floor(y + h); iy++) {
    if (iy < 0 || iy >= SY) continue;
    try { if (solidAt(ix, iy, iz)) return false; } catch (_) { return false; }
  }
  return true;
}
/* where a haul from the water should finish: on the planks, a short step in from the edge */
function shoreDeckLedge113(fx, fz, surf) {
  const hw = P.hw || .27;
  let edge = null, top = null; SHORE113.why = 'none';
  const wetHere = shoreWet113(P.x, P.z) || (typeof SW119 !== 'undefined' && (SW119.swim || SW119.wade));
  for (let s = .2; s <= 2.4; s += .12) {
    const x = P.x + fx * s, z = P.z + fz * s, y = shoreDeckAt113(x, z);
    if (!shoreBoard113(y, surf)) continue;
    if (!shoreWet113(x, z) && !wetHere) continue;
    edge = s; top = y; break;
  }
  const here = shoreDeckAt113(P.x, P.z);
  if (edge == null && shoreBoard113(here, surf) && (shoreWet113(P.x, P.z) || wetHere)) { edge = hw + .25; top = here; }
  if (edge == null) { SHORE113.why = 'nodeck'; return null; }
  /* the drawn rail sits on the outer edge; land a pace inside it or the rail collision pins you.
     The swim column must not count as that rail, or the only standing room is rejected. */
  const landS = edge + 1.05, lx = P.x + fx * landS, lz = P.z + fz * landS, rx = fz, rz = -fx;
  const clear = (x, y, z) => {
    if (!shoreStand113(x, y, z)) return false;
    const swim = SW119.swim, wade = SW119.wade; SW119.swim = SW119.wade = false;
    let blocked = false; try { blocked = pk119Blocked(x, y + .05, z, P.hw || .27, (P.h || 1.5) * .9); } catch (_) {}
    SW119.swim = swim; SW119.wade = wade; return !blocked;
  };
  let land = shoreFloor113(lx, lz, shoreBoard113(shoreDeckAt113(lx, lz), surf) ? shoreDeckAt113(lx, lz) : top);
  let x = lx, z = lz, spot = clear(x, land, z);
  if (!spot) {
    for (const o of [.5, -.5, 1, -1]) {
      const X = lx + rx * o, Z = lz + rz * o, Y = shoreDeckAt113(X, Z);
      if (shoreBoard113(Y, surf) && clear(X, Y, Z)) { x = X; z = Z; land = Y; spot = true; break; }
    }
  }
  if (!spot && shoreBoard113(here, surf) && shoreStand113(P.x + fx * .35, here, P.z + fz * .35)) { x = P.x + fx * .35; z = P.z + fz * .35; land = here; spot = true; }
  if (!spot) { SHORE113.why = 'stand'; return null; }
  if (land - P.y < .35) return null;
  /* wmantle ends one pace (d + 0.42) ahead of where it started */
  const d = Math.max(.2, Math.hypot(x - P.x, z - P.z) - .42);
  return { d, top: land, H: land - P.y, stand: true, head: true, th: null, far: null, landY: land, fx, fz, x: P.x, y: P.y, z: P.z };
}
/* a block pier, jetty or landing whose top is above a swimmer's chest, so the chest-high probe never meets it */
function shorePierLedge113(fx, fz, surf) {
  const hw = P.hw || .27;
  for (let s = hw + .04; s <= hw + 1.2; s += .1) {
    const x = P.x + fx * s, z = P.z + fz * s;
    let hit = null;
    for (let y = surf - .1; y <= surf + 2.55; y += .12) { if (pk119Blocked(x, y, z, .07, .08)) { hit = y; break; } }
    if (hit == null) continue;
    let top = null;
    for (let y = hit; y <= surf + 2.7; y += .05) { if (!pk119Blocked(x, y, z, .07, .05)) { top = y; break; } }
    if (top == null || top - surf < .4 || top - surf > 2.55 || top - P.y < .35) continue;
    const lx = P.x + fx * (s + .4), lz = P.z + fz * (s + .4);
    /* the solid under a boardwalk is the piles or the water; the walk is the plank deck above it */
    const deck = shoreDeckAt113(lx, lz) ?? shoreDeckAt113(x, z);
    const land = shoreBoard113(deck, surf) && deck >= top - .3 ? deck : top;
    if (!shoreStand113(lx, land, lz)) continue;
    return { d: s, top: land, H: land - P.y, stand: true, head: true, th: null, far: null, landY: land, fx, fz, x: P.x, y: P.y, z: P.z };
  }
  return null;
}
{ const old = pk119WaterOut;
  pk119WaterOut = function (pressed) {
    try {
      if (!(typeof SW119 !== 'undefined' && (SW119.swim || SW119.wade)) || !running || inMenu || P.flying || S.parkour119 === false) return false;
      const f = pk119Stick(); if (f[2] < .3 && !pressed) return false;
      const surf = shoreSurf113();
      const deck = shoreDeckLedge113(f[0], f[1], surf);
      if (deck) { SHORE113.deck++; return shoreBegin113('wmantle', deck); }
      /* wading onto an ordinary beach stays a walk; a jump still hauls onto rock */
      if (!pressed && SW119.wade && !SW119.swim) {
        const pier = shorePierLedge113(f[0], f[1], surf);
        if (pier) { SHORE113.pier++; return shoreBegin113('wmantle', pier); }
        return false;
      }
      const r = old.apply(this, arguments); if (r) return r;
      const pier = shorePierLedge113(f[0], f[1], surf);
      if (pier) { SHORE113.pier++; return shoreBegin113('wmantle', pier); }
      return false;
    } catch (e) { shoreErr113(e); return old.apply(this, arguments); }
  };
}
/* the plank deck is solid to a swimmer, from just under the surface up to the planks, so you meet the edge
   instead of swimming through the picture. The check is the full body only: the climb probe uses a short box
   and must still see the real blocks. Standing on the planks (feet at the deck) is not blocked here. */
{ const old = bodyBlocked111;
  bodyBlocked111 = function (x, y, z, hw, h, smooth) {
    const r = old.apply(this, arguments); if (r) return true;
    try {
      /* inWater stays true on a deck over the sea (the water is under the planks). Only a swimmer or a wader
         meets this column; someone standing on the planks has to be able to walk. */
      if (!(h >= 1.35) || typeof SW119 === 'undefined' || (!SW119.swim && !SW119.wade)) return false;
      const surf = shoreSurf113(); let top = shoreDeckAt113(x, z);
      if (!shoreBoard113(top, surf)) return false;
      if (!shoreWet113(x, z) && !SW119.swim && !SW119.wade) return false;
      top = shoreFloor113(x, z, top);
      if (y >= top - .08) return false;
      if (y + h > surf + .05 && y < top - .08) return true;
    } catch (e) { shoreErr113(e); }
    return false;
  };
  if (typeof HH !== 'undefined' && HH.traversal) HH.traversal.blocked = (x, y, z, hw, h) => bodyBlocked111(x, y, z, hw, h, true);
}
/* generated ruins, dry-stone walls and terraces: walking into them climbs the courses, up to a wall about 3 m.
   Anything else keeps the old knee-high step and the one-block mantle. */
function shoreStoneSet113() {
  const sig = (typeof worldVer !== 'undefined' ? worldVer : 0) + ':' + (STW111.feats ? STW111.feats.length : 0) + ':' + (STW111.cellSet ? STW111.cellSet.size : 0);
  if (SHORE113.set && SHORE113.sig === sig) return SHORE113.set;
  const set = new Set();
  try {
    for (const F of STW111.feats || []) {
      if (F.kind !== 'ruin' && F.kind !== 'wall' && F.kind !== 'terrace') continue;
      for (const i of (F.live && F.live.length ? F.live : F.cells) || []) set.add(i);
    }
  } catch (e) { shoreErr113(e); }
  SHORE113.set = set; SHORE113.sig = sig; return set;
}
function shoreStone113(p) {
  if (!p || typeof STW111 === 'undefined' || !STW111.feats) return false;
  const set = shoreStoneSet113(); if (!set.size) return false;
  const x0 = p.x + p.fx * Math.max(0, p.d - .05), z0 = p.z + p.fz * Math.max(0, p.d - .05);
  for (let s = 0; s <= .95; s += .32) for (let k = 0; k < 5; k++) {
    const x = Math.floor(x0 + p.fx * s), y = Math.floor(p.y + .2 + k * .62), z = Math.floor(z0 + p.fz * s);
    if (x < 0 || z < 0 || x >= SX || z >= SZ || y < 0 || y >= SY) continue;
    if (set.has(IDX(x, y, z))) return true;
  }
  return false;
}
/* Once you are swimming, deep water under a deck kept you swimming after your feet were on the planks,
   so the walk never took the deck. Feet at the surface, or on a deck, means you are out. */
{ const old = sw119Classify;
  sw119Classify = function () {
    old.apply(this, arguments);
    try {
      const surf = SW119.surf, deck = shoreDeckAt113(P.x, P.z);
      const onDeck = deck != null && P.y >= deck - .55;
      const feetUp = surf != null && P.y >= surf - .02;
      if (onDeck || feetUp) {
        SW119.swim = false;
        SW119.wade = !onDeck && surf != null && surf - P.y > .25 && surf - P.y < P.eye;
      }
    } catch (e) { shoreErr113(e); }
  };
}
{ const old = pk119AutoStep;
  pk119AutoStep = function (dt) {
    const r = old.apply(this, arguments);
    if (r || PK119.a) return r;
    try {
      if (!pk119Free() || !P.onGround || P.inWater || !(P.hitX || P.hitZ)) return false;
      const f = pk119Stick(); if (f[2] < .35) return false;
      const p = pk119Probe(f[0], f[1], P.y, 3.8);
      if (!p || !p.stand || !p.head || p.H < .72 || p.H > 3.6 || !shoreStone113(p)) return false;
      SHORE113.stone++;
      return shoreBegin113(p.H <= 1.35 ? 'mantle' : 'climb', p);
    } catch (e) { shoreErr113(e); return false; }
  };
}
/* the haul can finish a frame before the swim classifier, and deep water under the planks used to keep the
   swim flag set, so the next step swam you off the road. Feet out of the water, or on the deck, are a walk.
   The scripted haul owns the body until it lands, and during it the classifier does not run, so the flag
   has to drop as soon as the feet clear the surface — not only on the frame the move ends. */
function shoreDry113() {
  if (typeof SW119 === 'undefined') return;
  const surf = SW119.surf, deck = shoreDeckAt113(P.x, P.z);
  if ((surf != null && P.y >= surf + .05) || (deck != null && P.y >= deck - .45)) {
    SW119.swim = false; SW119.wade = false; P.inWater = false; P.headWater = false; SHORE113.dry = (SHORE113.dry || 0) + 1;
  }
}
function shoreBegin113(kind, p) { const r = pk119Start(kind, p); if (r && PK119.a) PK119.a.shore = true; return r; }
function shoreLand113(p) {
  P.x = p.x + p.fx * (p.d + .42); P.z = p.z + p.fz * (p.d + .42); P.y = p.y + p.H;
  P.vx = P.vy = P.vz = 0; P.onGround = true; P.inWater = false; P.headWater = false; PK119.a = null;
  shoreDry113();
}
{ const old = pk119Tick; pk119Tick = function (dt) {
  const A = PK119.a, kind = A && A.kind;
  const r = old.apply(this, arguments);
  try {
    if (!A || !A.shore && kind !== 'wmantle') return r;
    SHORE113.ticks = (SHORE113.ticks || 0) + 1;
    if (kind === 'wmantle') shoreDry113();
    const B = PK119.a;
    if (!B) return r;
    /* a move whose clock has stopped still owes the landing; once the feet are on the top, stand there */
    if (SHORE113.holdT === B.t) SHORE113.holdN = (SHORE113.holdN || 0) + 1; else { SHORE113.holdT = B.t; SHORE113.holdN = 0; }
    const feetOn = B.p && P.y >= B.p.y + B.p.H - .12;
    if (B.t >= B.dur - 1e-4 || feetOn || SHORE113.holdN > 6) shoreLand113(B.p);
  } catch (e) { shoreErr113(e); }
  return r;
}; }
HH.on('tick:after', function () {
  try { if (PK119.a && PK119.a.kind === 'wmantle') return; shoreDry113(); } catch (e) { shoreErr113(e); }
}, { id: 'tick@shore113', owner: 'claudeA', order: 40 });
try { if (typeof window !== 'undefined' && (window.__HH_TEST || /[?&]qa\b/.test(location.search))) window.__shore113 = { err: () => SHORE113.err, n: () => ({ deck: SHORE113.deck, pier: SHORE113.pier, stone: SHORE113.stone, dry: SHORE113.dry || 0, why: SHORE113.why || '' }), try: () => { const f = pk119Stick(); const surf = shoreSurf113(); const deck = shoreDeckLedge113(f[0] || -Math.sin(P.yaw), f[1] || -Math.cos(P.yaw), surf); return { surf, f, deck: deck && { d: +deck.d.toFixed(2), H: +deck.H.toFixed(2), top: +deck.top.toFixed(2) }, why: SHORE113.why, here: shoreDeckAt113(P.x, P.z), wet: shoreWet113(P.x, P.z) }; } }; } catch (_) {}
/* ===================== [SHORE CLIMB v1.13.4] END ===================== */
