/* =====================================================================================================================
   055zzzzzzze GROUNDONCE16: the ground is made once, behind the loading screen. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "Like I want the game to run extremely smoothly."
   Why: after every start the whole island was made a second time in front of you. Behind "Building the landscape…" all 400 pieces are
   made; then, in the first picture of play, tidyWorld (006) cleared away what the map still had for trunks that are gone, worked out anew
   how high the light reaches in each of 102,400 columns, and sent all 400 back. The pieces round the great hall (009) and the 121
   nearest you (010) were sent once more, "to be safe". Each takes about an eightieth of a second, one or more in every picture, for the
   first minute. Counted (28 Dec 2026): of 204 made again 157 came out as they were, number for number.
   What:
     1. the world is tidied before the first piece is made, so the pieces are right the first time;
     2. the two rounds "to be safe" stay, but wait their turn: one piece every quarter of a second, only when no other waits and the last
        picture was quick (on a device that is never quick, one every three seconds). A scene that opens behind the dark has them all done there, as before (HH.settle16).
   Off with ?groundonce=old. Test: tests/start-and-save.cjs
   ===================================================================================================================== */
HH.ground16 = (() => {
  const api = { on: !/[?&]groundonce=old/.test(location.search), tidied: 0, ms: 0, fed: 0, spared: 0, err: null }, later = new Set(); let at = 0, was = 0;
  api.later = { get size() { return later.size; }, add(i) { if (api.on) later.add(i); else dirtyChunks.add(i); } };
  api.flush = () => { for (const i of later) dirtyChunks.add(i); later.clear(); };
  { const make = buildChunkNow; buildChunkNow = function (c) {
      if (api.on && !running && !worldTidy && c && c === chunks[0]) { const t = performance.now(); try { later.clear(); tidyWorld(); dirtyChunks.clear(); api.tidied++; } catch (e) { api.err = String(e && e.message || e); } api.ms = Math.round(performance.now() - t); }
      const r = make.apply(this, arguments); if (later.size && c && later.delete(c.cx + c.cz * NCX)) api.spared++; return r; }; }
  { const now = HH.settle16; if (now) HH.settle16 = () => { const r = now(), n = later.size; if (n) api.flush(); return r || n > 0; }; }
  HH.on('render:before', () => { const t = performance.now(), took = t - was; was = t; if (!later.size || dirtyChunks.size || !running || t - at < 250 || took > 40 && t - at < 3000) return; at = t; for (const i of later) { later.delete(i); dirtyChunks.add(i); api.fed++; break; } }, { id: 'ground16/later', owner: 'claudeB', order: 902, stage: 'render#light116' });
  return api;
})();
window.GROUNDONCE16 = HH.ground16;
/* ===================== [GROUND ONCE 16] END ===================== */
