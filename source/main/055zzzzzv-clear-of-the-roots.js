/* 055zzzzzv · Clear of the roots (CLEAR16, HH.clear16). 24 Dec 2026, found while looking at the pictures of Mateo's opening: Fray Tomás asked "what we came for" from
   inside a dragon tree, and the whole shot was bark. A grown dragon tree is drawn with a foot of over a metre and roots that reach half as far again (055zzzzz4), but people
   are placed and walk by the thin trunk the plant record keeps (054, .44 m), so anyone set down beside one could stand in the wood.
   What it does: a person who stands idle inside the drawn foot of a dragon tree steps out of it, to the nearest open ground. Deep in the wood, where nobody can see them, or
   far off, they are simply put there; among the outer roots close by they are eased out. The landing camp keeps a standing place for each of its crew and walks them back to it, so that place moves with them. Only people on their own time: nobody in a scene, a fight, a bed, a chair, a task or somebody's arms is moved, and no tree or trunk
   collision changes. Half a dozen distance checks twice a second, nothing allocated. Test: tests/clear-of-the-roots.cjs */
const CLEAR16 = (() => {
  const B = { on: true, moved: 0, err: null }, near = [], to = [0, 0, 0]; let wait = 0, look = 0;
  /* the drawn foot: the trunk's flare is 2.4 times the record's radius, and the roots run out to about 4 times; the last third of a root is under the shoe */
  const foot = t => (t._rad || 0) * 3.5 + .3;
  const tree = t => t && t.sp === 'dragon' && t._rad > .2 && t._phase === 'live' && !t._fell;
  function open(t, x, z, r) {   // the nearest open standing place just outside the foot, first the way they already lean
    const a0 = Math.atan2(z - t.z, x - t.x);
    for (let i = 0; i < 16; i++) {
      const a = a0 + (i & 1 ? -1 : 1) * ((i + 1) >> 1) * .3927, X = t.x + Math.cos(a) * (r + .15), Z = t.z + Math.sin(a) * (r + .15), y = groundY(Math.floor(X), Math.floor(Z)) + 1;
      if (Math.abs(y - t.y) > 1.6 || !standOK(Math.floor(X), y, Math.floor(Z)) || bodyBlocked111(X, y + .02, Z, .25, 1.7)) continue;
      to[0] = X; to[1] = y + .02; to[2] = Z; return true;
    }
    return false;
  }
  const idle = e => !e.dead && !e.hidden && e.v && !e.v.sleeping && (!e.v.path || e.v.cur === 'shore18') && !e.v.captive && !e.v.job72 && (!e.state || e.state === 'wander' || e.state === 'idle') && !e.brawl && !e._hhFight && !e.flee && !e.carcass72;
  function step(dt) {
    if (!B.on || (wait += dt) < .5 || typeof running !== 'undefined' && !running) return; const d = wait; wait = 0; const now = performance.now();
    if (now > look) { look = now + 4000; near.length = 0; for (const t of treeCanopies) if (tree(t) && Math.abs(t.x - P.x) < 60 && Math.abs(t.z - P.z) < 60) near.push(t); }
    if (!near.length || CINE69.scene || CINE84.on) return;
    for (const e of villagers()) for (let i = 0; i < near.length; i++) {
      const t = near[i], r = foot(t), dx = e.x - t.x, dz = e.z - t.z; if (dx * dx + dz * dz >= r * r || !idle(e) || Math.abs(e.y - t.y) > 2.5) continue;
      if (!open(t, e.x, e.z, r)) break;
      if (e.v.cur === 'shore18' && HH.shore18.place(String(uid68(e)), to[0], to[1], to[2])) { e.v.path = null; e.v.gk = null; }   // the landing camp sends its crew back to their places: this is the place now, before the first step
      const deep = dx * dx + dz * dz < r * r * .64, k = deep || Math.hypot(e.x - P.x, e.z - P.z) > 14 ? 1 : Math.min(1, d * 1.4 / Math.max(.01, Math.hypot(to[0] - e.x, to[2] - e.z)));
      e.x += (to[0] - e.x) * k; e.z += (to[2] - e.z) * k; e.y += (to[1] - e.y) * k; if (k === 1) B.moved++; break;
    }
  }
  try { HH.on('tick:filter', function (r, dt) { try { step(Math.min(.1, dt || 0)); } catch (e) { B.err = e.message; B.on = false; } return r; }, { id: 'clear16/roots', owner: 'claude1', order: 99640 }); } catch (e) { B.err = e.message; }
  Object.assign(B, { foot, tree, idle, step: () => { wait = 1; look = 0; step(.01); } }); HH.clear16 = B; return B;
})();
