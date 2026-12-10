/* ===================== [CAVE HOUSE v1.12] =====================
   A home built across a time cave's mouth (or on the cliff over its tunnel) becomes the cave's way in. It is the same house,
   outside and in; only the room behind the front door is different:
   - in front of the mouth, the back wall of the room has a door in it, cut through to the rock: rough black stone round a
     low opening onto the dark, a plank door that stands open against the wall. Over the tunnel, it is a trapdoor in the floor.
   - Go out the back door (or down through the trapdoor): you are in the cave, a few steps in from the mouth, facing in. The
     cave is the cave: it may show you another time. Inside the cave, by the door, you can go back up into the house.
   - Carrying someone (alive, bound, hogtied, or dead), you can take them in through the front door, and from the room throw
     them out through the back door into the dark: the cave's offering (054n), with no one outside to see it. The cave's
     rules hold: not a child, and once a day.
   - With a controller: Y (use) on the house door while carrying offers "Carry them inside"; in the room the left stick walks
     you to the back wall and X uses the door.
   Nothing new is saved: which home is the cave's way in follows from where it stands. */
const CH112 = { key: '', zone: null, over: null, err: '' };
function chErr112(w, e) { CH112.err = w + ': ' + (e && e.message || e); try { logErr(CH112.err, 'cavehouse112'); } catch (_) {} }
/* the ground in front of each mouth (from five metres out to the first roofed cell, three either side) and the tunnel's own columns */
function chZones112() { if (typeof TC112 === 'undefined' || !TC112.caves) return; const k = SEED + ':' + TC112.caves.map(c => c.closed ? 0 : c.id).join('.');
  if (CH112.key === k && CH112.zone) return; CH112.key = k; CH112.zone = new Map(); CH112.over = new Map();
  for (const c of TC112.caves) { if (c.closed) continue; const kF = c.kF || 1;
    for (let kk = -5; kk <= kF; kk++) for (let ss = -3; ss <= 3; ss++) { const [X, Z] = tcCell112(c.x, c.z, c.d, kk, ss); if (X >= 0 && Z >= 0 && X < SX && Z < SZ) CH112.zone.set(X + Z * SX, c); }
    for (let kk = kF + 1; kk <= (c.len || 8); kk++) for (let ss = -2; ss <= 2; ss++) { const [X, Z] = tcCell112(c.x, c.z, c.d, kk, ss), j = X + Z * SX; if (TC112.cells.has(j)) CH112.over.set(j, c); } } }
/* is this lot the cave's way in: { c, how: 'back' | 'trap' } */
function chOf112(lot) { try { if (!lot || lot.state !== 'done') return null; chZones112(); if (!CH112.zone) return null; let back = null, trap = null;
    for (const [x, z] of lotCells(lot)) { const j = x + z * SX; if (!back && CH112.zone.has(j)) back = CH112.zone.get(j); if (!trap && CH112.over.has(j)) trap = CH112.over.get(j); }
    return back ? { c: back, how: 'back' } : trap ? { c: trap, how: 'trap' } : null; } catch (e) { chErr112('of', e); return null; } }
const chHome112 = lot => !!lot && (lot.player || (typeof isHome === 'function' && isHome(lot)));
function chScene112() { const sc = typeof IN !== 'undefined' && IN.on ? IN.sc : null; if (!sc || !sc.lot || !chHome112(sc.lot)) return null; const q = chOf112(sc.lot); return q ? Object.assign({ sc }, q) : null; }
/* where the door is in the room: the middle of the back wall, or a trapdoor in the floor towards the back */
const chDoorAt112 = (sc, how) => how === 'trap' ? { x: sc.W / 2, z: Math.max(1.2, sc.D * .32) } : { x: sc.W / 2, z: .25 };
/* outside the front door of a lot: by its door prop, a step out from the house */
function chFront112(lot) { try { const cells = lotCells(lot); let cx = 0, cz = 0; for (const [x, z] of cells) { cx += x + .5; cz += z + .5; } cx /= cells.length; cz /= cells.length;
    const mine = props.filter(p => p.lot === lot.id), d = mine.find(p => p.tid === 'housedoor' || p.tid === 'door') || mine.find(p => enterTarget(p) && Math.hypot(p.cx - cx, p.cz - cz) > .8); if (!d) return null; let ox = d.cx - cx, oz = d.cz - cz; const l = Math.hypot(ox, oz) || 1; ox /= l; oz /= l;
    const x = d.cx + ox * 1.4, z = d.cz + oz * 1.4; return { x, y: groundY(Math.floor(x), Math.floor(z)) + 1.02, z, yaw: Math.atan2(ox, oz) }; } catch (_) { return null; } }
/* a few steps into the tunnel from the mouth, facing in */
function chInCave112(c) { const k = (c.kF || 1) + 1.2, x = c.mx + c.dx * k, z = c.mz + c.dz * k; return { x, y: c.g + 1.02, z, yaw: Math.atan2(-c.dx, -c.dz) }; }
function chName112() { const d = BODY63.carry; return d && d.victim || 'them'; }

/* ---------- the room: the door in the back wall, or the trapdoor ---------- */
function chDrawDoor112(sc, how) { const { x, z } = chDoorAt112(sc, how), rock = [.15, .14, .13], dk = [.012, .012, .016], wood = [.29, .2, .12], h3 = (a, b) => hash3(Math.round(a * 10), Math.round(b * 10), 41, 7);
  if (how === 'trap') { /* a square hole through the boards, framed, its lid up on its hinge */
    inBox(x, .005, z, 1.05, .02, 1.05, dk); for (const [dx, dz, w, d] of [[-.6, 0, .14, 1.3], [.6, 0, .14, 1.3], [0, -.6, 1.3, .14], [0, .6, 1.3, .14]]) inBox(x + dx, .03, z + dz, w, .06, d, [.22, .15, .09]);
    inBox(x, .55, z - .66, 1.05, 1.05, .07, wood); for (const dy of [.25, .85]) inBox(x, dy, z - .7, 1.05, .08, .04, [.2, .14, .08]);
    for (let i = 0; i < 3; i++) inBox(x - .3 + i * .3, -.02, z + .1 * (i - 1), .22, .02, .18, rock); return; }
  /* the back wall is cut away round the door to the rock behind: an irregular frame of black stone */
  inBox(x, 1.02, .015, 1.0, 2.05, .05, dk);
  for (let i = 0; i < 7; i++) { const y = .15 + i * .33, wl = .26 + h3(i, 1) * .2, wr = .24 + h3(i, 2) * .22, hl = .28 + h3(i, 3) * .1;
    inBox(x - .5 - wl / 2 + .04, y, .04, wl, hl, .12 + h3(i, 4) * .06, [rock[0] * (.85 + h3(i, 5) * .3), rock[1] * (.85 + h3(i, 5) * .3), rock[2] * (.85 + h3(i, 5) * .3)]);
    inBox(x + .5 + wr / 2 - .04, y, .04, wr, hl, .12 + h3(i, 6) * .06, [rock[0] * (.85 + h3(i, 7) * .3), rock[1] * (.85 + h3(i, 7) * .3), rock[2] * (.85 + h3(i, 7) * .3)]); }
  for (let i = 0; i < 5; i++) { const w = .3 + h3(i, 8) * .18; inBox(x - .62 + i * .31, 2.16 + h3(i, 9) * .12, .05, w, .3 + h3(i, 10) * .12, .14, [rock[0] * .95, rock[1] * .95, rock[2]]); }
  inBox(x, .02, .32, 1.1, .05, .45, [.18, .17, .16]);   /* a worn sill stone */
  /* the plank door, open back against the wall, with its two ledges and a rope for a latch */
  inBox(x + .62, 1.0, .5, .06, 1.95, .9, wood); for (const dy of [.45, 1.55]) inBox(x + .58, dy, .5, .03, .12, .86, [.22, .15, .09]); inBox(x + .56, 1.05, .88, .02, .25, .02, [.55, .48, .32]); }
{ const old = homeShell65; homeShell65 = function (sc) { const r = old.apply(this, arguments); try { if (IN.sc === sc) { const q = chScene112(); if (q) chDrawDoor112(sc, q.how); } } catch (e) { chErr112('draw', e); } return r; }; }

/* ---------- the room's door: an act that reads what you are doing ---------- */
function chThrow112(q) { const w = ofWho112(); if (!w) return;
  if (w.age < 18) { toast('cavehouse', 'Not a child. The dark behind the door does not stir.', 3200); return; }
  if (OF112.fed[ofCaveKey112(q.c)] === dayCount) { toast('cavehouse', 'The air from the door is still. The cave has had its due today.', 3200); return; }
  const name = chName112(), A = { c: q.c, t: 0, w, name, x: P.x, z: P.z, inside: true }; releaseHeldInput();
  const f = document.getElementById('fade'); try { tcHum112(1, .1); } catch (_) {}
  if (f) { f.style.transition = 'opacity .35s'; f.style.opacity = '.85'; }
  setTimeout(() => { try { ofTaken112(A); } catch (e) { chErr112('throw', e); } if (f) { f.style.opacity = '0'; setTimeout(() => { f.style.transition = ''; }, 400); }
    try { toast('cavehouse', q.how === 'trap' ? 'You lift the trapdoor and let ' + name + ' drop into the dark. Nothing lands.' : 'You haul ' + name + ' to the back door and heave them out into the dark. The door swings shut on its own.', 5200); } catch (_) {} }, 700); }
function chOut112(q) { const s = chInCave112(q.c); IN.back = { x: s.x, y: s.y, z: s.z, yaw: s.yaw }; CH112.via = { lot: q.sc.lot.id, c: q.c.id, t: performance.now() };
  try { q.c.armed = true; } catch (_) {} exitInterior(); }
function chAct112(sc) { if (!sc || !sc.lot) return; sc.acts = (sc.acts || []).filter(a => !a.ch112); const q0 = chOf112(sc.lot); if (!q0 || !chHome112(sc.lot)) return; const at = chDoorAt112(sc, q0.how);
  const a = { ch112: true, x: at.x, z: at.z + (q0.how === 'trap' ? 0 : .35), fn: () => { const q = chScene112(); if (!q) return; if (BODY63.carry) chThrow112(q); else chOut112(q); } };
  Object.defineProperty(a, 'label', { get: () => BODY63.carry ? (q0.how === 'trap' ? 'Drop ' + chName112() + ' through the trapdoor' : 'Throw ' + chName112() + ' out the back door') : (q0.how === 'trap' ? 'Go down through the trapdoor' : 'Go out the back door'), enumerable: true });
  sc.acts.push(a); }
{ const old = sceneOf; sceneOf = function (T) { const sc = old.apply(this, arguments); try { chAct112(sc); } catch (e) { chErr112('scene', e); } return sc; }; }

/* ---------- in the cave, by the door: back up into the house ---------- */
function chNearDoor112() { try { if (IN.on || bmOn) return null; for (const lot of lots) { if (!chHome112(lot)) continue; const q = chOf112(lot); if (!q) continue; const c = q.c, r = tcRel112(c, P.x, P.z);
      if (Math.abs(P.y - c.g - 1) < 1.6 && r.t > (c.kF || 1) - .6 && r.t < (c.kF || 1) + 3.2 && Math.abs(r.s) < 1.8) return { lot, c, how: q.how }; } } catch (_) {} return null; }
function chBackIn112(q) { const fr = chFront112(q.lot); enterInterior({ lot: q.lot }); if (fr) IN.back = { x: fr.x, y: fr.y, z: fr.z, yaw: fr.yaw };
  setTimeout(() => { try { if (IN.on && IN.sc && IN.sc.lot === q.lot) { const at = chDoorAt112(IN.sc, q.how); IN.px = at.x; IN.pz = at.z + .9; IN.yaw = Math.PI; } } catch (_) {} }, 260); }
/* carrying someone to a home's door: take them in (the island's carry menu has no Enter) */
function chCarryIn112() { try { if (!BODY63.carry || BODY63.phase || IN.on || bmOn) return null; const T = nearEnterable(); return T && T.lot && chHome112(T.lot) ? T : null; } catch (_) { return null; } }
{ const old = actionsFor; actionsFor = function () { const o = old.apply(this, arguments) || []; try {
      const q = chNearDoor112(); if (q) o.unshift({ n: q.how === 'trap' ? 'Climb back up into the house' : 'Back through the door into the house', ic: '', fn: () => chBackIn112(q) });
      const T = chCarryIn112(); if (T) o.unshift({ n: 'Carry ' + chName112() + ' inside', ic: '', fn: () => enterInterior(T) }); } catch (e) { chErr112('acts', e); } return o; }; }
if (typeof st116CarryActs === 'function') { const old = st116CarryActs; st116CarryActs = function () { const o = old.apply(this, arguments) || []; try { const T = chCarryIn112(); if (T && !o.some(a => /^Carry .* inside$/.test(a.n || ''))) o.unshift({ n: 'Carry ' + chName112() + ' inside', ic: '', fn: () => enterInterior(T) }); } catch (e) { chErr112('carryActs', e); } return o; }; }
if (typeof st116Label === 'function') { const old = st116Label; st116Label = function () { try { if (chCarryIn112()) return 'Carry them inside'; } catch (_) {} return old.apply(this, arguments); }; }
try { if (window.__HH_TEST || /[?&]qa\b/.test(location.search)) window.__ch112 = { st: () => ({ err: CH112.err, via: CH112.via || null }), of: chOf112, near: chNearDoor112, scene: chScene112 }; } catch (_) {}
/* [CAVE HOUSE v1.12] END */
