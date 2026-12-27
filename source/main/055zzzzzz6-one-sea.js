/* ===================== [ONE SEA 16] BEGIN · owner claudeA · HH.oneSea16 =====================
   The swimmer floats on the sea you see (27 Dec 2026). Jessie: "a big one, improve the swimming. I feel like the swimming is
   like the where it's lacking the most", and "Improve the water physics as well."

   What was wrong: 001 draws every sheet of water at the height of the tide (055j), up to 42 cm above and 70 cm below the
   height the water is built at. The swimmer (038, SW119) went by the built height. At high water the body lay wholly under
   the picture of the sea, at low water it hung over it, and splashes, rings and the breath went by the wrong surface with it.
   What this does: whoever asks where the water's surface is gets the height it is drawn at.
   Research: docs/research/movement/swimming-unfinished.md. [S] A person with full lungs floats with about a twentieth of the body
   out of the water, and hardly at all when the lungs are empty (98 men measured, 1977), so a surface that is half a metre off
   is seen at once.
   Lisuna's landing (055zzzzz) is laid out for the built height: the boat, the men, where she can crawl, wade and swim. Boats land near
   high water, so while that scene plays the sea stands at that height, drawn and swum alike.
   Cost: one addition for each question. HH.oneSea16.on = false gives the built height again. */
HH.oneSea16 = (() => {
  const M = { on: true, err: null }, old = sw119Surface;
  sw119Surface = function (x, y, z) {
    const s = old.apply(this, arguments); if (s == null || !M.on) return s;
    try { const t = tideOff1125(); return t === t ? s + t : s; } catch (e) { M.err = e.message; return s; }
  };
  { const was = tideSurf1125, st = HH.landingCrawl16?.state; if (st) tideSurf1125 = function () { return M.on && st.phase && st.phase !== 'done' && HH.islandNight?.active ? SEA + .88 : was.apply(this, arguments); }; }
  return M;
})();
/* ===================== [ONE SEA 16] END ===================== */
