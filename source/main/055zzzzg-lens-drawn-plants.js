/* The story lens keeps out of plants as they are drawn now (LENSPLANT16, 22 Dec).
   What: wraps lisunaLensRoom (055zzzb), which tells a story shot how far its lens stands outside the nearest crown or
   stem. That check sizes every plant from LENS_KIND16, a full-grown shape per kind scaled by the plan's own size. Plant
   life (054) draws each wild plant and tree at its age instead (plFloraDress, tr._lk: a stage mesh such as palmS2 and
   its scale). This wrapper also measures the drawn mesh itself: the widest reach of its fronds or branches from the
   stem, the lowest point of that reach, its top and its stem, read once per mesh from the mesh's own vertices
   (ib82Mesh V) and scaled by the plant's current size. The smaller room of the two is kept.
   Why: in Lisuna's "Before first light" shot (qa/lisuna/days-dawn.png, seed 501758608) the lens stood 2.78 m from a
   young Canary palm, 1.96 m above the ground. The old check took it for a grown palm with its crown from 6.7 m up and
   tested only its stem (room 2.12 m); the young palm's fronds hang at head height, and they swayed across the middle
   of the shot and hid Oren and the fold.
   [G] A 0.4 m margin for the sway of fronds and leaves. Felled trunks (fall11) lie flat and are left to the terrain test.
   Cost: only while a shot is being chosen (055zzzc view, a few dozen candidate lenses), never per frame. */
const LENSPLANT16 = { on: true, shapes: new Map() };
{
  const MARGIN = .4;
  /* the drawn mesh's own reach, from its corners (012: m.P times m.k) */
  const shapeOf = name => {
    let S = LENSPLANT16.shapes.get(name); if (S !== undefined) return S;
    S = null;
    try {
      if (typeof IB82 !== 'undefined' && IB82.M[name]) {
        const { P: V, k } = ib82Mesh(name); let R = 0, top = 0;
        for (let i = 0; i < V.length; i += 3) { const r = Math.hypot(V[i], V[i + 2]); if (r > R) R = r; if (V[i + 1] > top) top = V[i + 1]; }
        // the crown: whatever reaches beyond a third of the widest reach; the stem: the widest part below it
        let lo = top, stem = 0;
        for (let i = 0; i < V.length; i += 3) if (Math.hypot(V[i], V[i + 2]) > R / 3 && V[i + 1] < lo) lo = V[i + 1];
        for (let i = 0; i < V.length; i += 3) if (V[i + 1] < lo) stem = Math.max(stem, Math.hypot(V[i], V[i + 2]));
        if (R > 0 && top > 0) S = { R: R * k, lo: lo * k, top: top * k, stem: stem * k };
      }
    } catch (_) { S = null; }
    LENSPLANT16.shapes.set(name, S); return S;
  };
  const roomOf = (x, y, z, S, fx, fy, fz, sx, sy, sz, room) => {
    const w = Math.max(sx, sz), d = Math.hypot(fx - x, fz - z), R = S.R * w; if (d - R - MARGIN >= room) return room;
    if (y < fy - .3 || y > fy + S.top * sy + MARGIN) return room;
    return Math.min(room, d - (y >= fy + S.lo * sy - MARGIN ? R : S.stem * w) - MARGIN);
  };
  if (typeof lisunaLensRoom === 'function') { const old = lisunaLensRoom; lisunaLensRoom = function (x, y, z) {
    let room = old.apply(this, arguments);
    if (!LENSPLANT16.on) return room;
    try {
      const near = lisunaNear16(x, z);   // what grows round here, gathered once (055zzzb)
      if (typeof plFloraDress === 'function') for (const f of near.plants) {
        if (Math.abs(f.x - x) > 9 || Math.abs(f.z - z) > 9) continue;
        const D = plFloraDress(f); if (!D || D.hide || !D.mesh || D.mesh.startsWith('fall11')) continue;
        const S = shapeOf(D.mesh); if (S) room = roomOf(x, y, z, S, f.x, f.y, f.z, D.sx, D.sy, D.sz, room);
      }
      for (const tr of near.trees) {
        if (tr.felled || typeof tr._lk !== 'string' || Math.abs(tr.x - x) > 9 || Math.abs(tr.z - z) > 9) continue;
        const p = tr._lk.split(':'); if (p.length < 4 || p[0].startsWith('fall11')) continue;
        const S = shapeOf(p[0]); if (S) room = roomOf(x, y, z, S, tr.x, tr.y + 1, tr.z, +p[1], +p[2], +p[3], room);
      }
    } catch (_) {}
    return room;
  }; }
}
