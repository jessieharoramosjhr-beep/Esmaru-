/* =====================================================================================================================
   055zzu1 CAVESND16: what the lava tubes sound like.

   Why: once inside the new tubes (CAVES16), the soundscape still played the daylight outside (birds, insects, wind in
   the trees, surf), because nothing told it he had gone under the rock. The soundscape (source/soundtrack/
   hearth-soundscape.js) already has a cave voice: with zone 'cave' it lays in the recorded drips (amb/drips-well.mp3,
   CC0) and treats the place as inside. So this module does not build a parallel sound system; it tells the soundscape
   where he is.

   What:
   - Under the rock of a lava tube (his cell is one of CAVES16's open cells and rock is overhead):
     - the soundscape is told inside + zone 'cave';
     - no shore, forest or wind bed;
     - the rain is muffled to a fifth;
     - the drips come in.
     Near a mouth or skylight it is still a cave, but the outside carries in faintly: the daylight beds stay at a quarter.
   - Falling stones: now and then (about every 1.5–4 minutes underground) a stone drops from the roof somewhere 6–20
     blocks away, out of sight. The recorded stone impact plays there and ALVARO_LIFE16.heard() is called, so he may
     say he heard something.
     - Basis: loose blocks fall from lava-tube roofs (the breakdown piles on the tube floors in docs/CAVES.md). [G]
       Gap: no source found yet for how often; the rate is a game choice. [G]

   Cost: one Set lookup and a 16-block column check, 4 times a second. The update wrapper only edits the object the
   soundscape is already sent.
   ===================================================================================================================== */
const CAVESND16 = (() => {
  const api = { under: false, mouth: 0, stones: 0, nextStone: 0, ST: { wraps: 0, sent: 0 } };
  let acc = 0, gt = 0;
  function check() {
    api.under = false; api.mouth = 0;
    if (typeof CAVES16 === 'undefined' || !CAVES16.openAll || !CAVES16.openAll.size || !running) return;
    const x = Math.floor(P.x), z = Math.floor(P.z), y = Math.max(1, Math.min(SY - 2, Math.floor(P.y + .5))), i = IDX(x, y, z);
    if (!CAVES16.openAll.has(i) && !CAVES16.openAll.has(i + SX * SZ)) return;
    let rock = 0; for (let k = 2; k < 18 && y + k < SY; k++) { const b = world[IDX(x, y + k, z)]; if (b !== AIR && b !== WATER) { rock++; if (rock >= 2) break; } }
    if (rock < 2) return;                                    /* under the open sky of a mouth or skylight */
    api.under = true;
    /* how near the daylight: the nearest mouth */
    let md = 1e9; for (const m of CAVES16.mouths) { const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < md) md = d; }
    api.mouth = md < 14 ? 1 - md / 14 : 0;
  }
  function edit(next) {
    if (!api.under || !next) return next;
    const out = api.mouth;   /* 0 deep inside, toward 1 at a mouth */
    next.inside = true; next.zone = 'cave'; next.cave = true; next.shore = false; next.sea = false; next.forest = false;
    next.rain = (+next.rain || 0) * (.2 + .5 * out);
    if (next.natureLevel != null) next.natureLevel *= .25 + .75 * out;
    api.ST.sent++; return next;
  }
  function wrapEngine(eng) { if (!eng || eng.__cave16) return eng; const up = eng.update; if (typeof up !== 'function') return eng; eng.update = function (next) { return up.call(this, edit(next)); }; eng.__cave16 = true; api.ST.wraps++; return eng; }
  function wrapFactory() { const H = window.HearthSoundscape; if (!H || H.__cave16) return !!H; const c = H.create; H.create = function () { return wrapEngine(c.apply(this, arguments)); }; H.__cave16 = true; return true; }
  wrapFactory();
  /* falling stones: out of sight, never on top of him */
  function stone() {   /* up to eight looks for a floor in the tubes 6-20 blocks away: a tube is narrow, one look mostly hits rock */
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * 6.283, r = 6 + Math.random() * 14, x = Math.floor(P.x + Math.cos(a) * r), z = Math.floor(P.z + Math.sin(a) * r);
      if (x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) continue; const y0 = Math.floor(P.y + .5);
      for (let dy = -4; dy <= 4; dy++) { const y = y0 + dy, i = IDX(x, y, z); if (!CAVES16.openAll.has(i)) continue; const below = world[i - SX * SZ]; if (below === AIR || below === WATER) continue;
        try { effect112('hitStone', { x: x + .5, y, z: z + .5, volume: .7 }, { x: x + .5, y, z: z + .5 }); } catch (_) {}
        try { if (typeof ALVARO_LIFE16 !== 'undefined' && ALVARO_LIFE16.heard) ALVARO_LIFE16.heard(x + .5, y, z + .5, 'a stone falling'); } catch (_) {}
        api.stones++; return true; }
    }
    return false;
  }
  HH.on('tick:after', function (dt) {
    const d = Math.min(.25, +dt || .016); acc += d; if (acc < .25) return; const step = acc; acc = 0;
    if (!window.HearthSoundscape || !window.HearthSoundscape.__cave16) wrapFactory();
    check(); if (!api.under || paused) return;
    gt += step; if (!api.nextStone) api.nextStone = gt + 90 + Math.random() * 150;
    if (gt >= api.nextStone) { stone(); api.nextStone = gt + 90 + Math.random() * 150; }
  }, { id: 'claude1/cavesnd16', owner: 'claude1', order: 160260 });
  Object.assign(api, { check, edit, stone, wrapEngine });
  return api;
})();
window.CAVESND16 = CAVESND16;
