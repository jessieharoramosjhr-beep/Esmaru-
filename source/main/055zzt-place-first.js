/* ===================== [PLACE16] while a blueprint is being placed, Y places it · lead =====================
   Jessie, 16 Dec: "the lay the blueprint button isn't working when I press it, in story mode".

   On a controller the handheld input (048, on by default) runs the world handlers before the placing gate (036 §31:
   Y places, RB rotates, B cancels, X opens the Build Book). In the Story's first days two of those handlers take Y
   for an islander you are looking at (052: "find someone who understands you", the housing talks), with no check
   for a blueprint in hand, so Y spoke to them instead of laying it. The landing canoe's "Y Canoe" bar also stayed
   up beside "Y Place" while placing.

   Now, while placing (gp.on) in the world, Y places and nothing else takes it, and the canoe bar steps aside. */
(function () {
  'use strict';
  const api = { placed: 0, err: null };
  if (HH.direct1203 && HH.direct1203.world) {
    const old = HH.direct1203.world;
    HH.direct1203.world = function (g, B, pr) {
      try { if (gp.on && running && !inMenu && !paused && !IN.on && !bmOn && pr(3)) { api.placed++; gpPlace(); return true; } } catch (err) { api.err = String(err && err.message || err); }
      return old.apply(this, arguments);
    };
  }
  HH.on('render:after', function () { try { const h = document.getElementById('canoe18hud'); if (h && gp.on && h.style.display !== 'none') h.style.display = 'none'; } catch (_) {} }, { id: 'lead/place16:canoe-bar', owner: 'lead', order: 180200 });
  window.PLACE16 = api;
})();
/* ===================== [PLACE16] END ===================== */
