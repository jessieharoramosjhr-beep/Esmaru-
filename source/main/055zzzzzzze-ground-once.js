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
     2. the two rounds "to be safe" stay, but wait their turn: one piece every half second, the nearest first, only when no other waits and
        the last picture was quick (on a device that is never quick, one every three seconds). When sixteen in a row have come out as they
        were, the ground had settled and the rest are let go: in every start counted all of them had, 115, 120 and 49 of them made for
        nothing. A scene that opens behind the dark has them all done there, as before (HH.settle16).
   Off with ?groundonce=old. Test: tests/start-and-save.cjs
   ===================================================================================================================== */
HH.ground16 = (() => {
  const ENOUGH = 16, api = { on: !/[?&]groundonce=old/.test(location.search), tidied: 0, ms: 0, fed: 0, spared: 0, calm: 0, let: 0, now: -1, err: null }, later = new Set(); let at = 0, was = 0, fed = -1;
  api.later = { get size() { return later.size; }, add(i) { if (api.on) later.add(i); else dirtyChunks.add(i); } };
  api.flush = () => { for (const i of later) dirtyChunks.add(i); later.clear(); };
  /* what a piece came out as, in one number: how many points it has, and every fifth of what they say (eight things each, so all of them have their turn) */
  { const fb = new Float32Array(1), ib = new Int32Array(fb.buffer), sum = (s, A) => { if (!A) return s; s = Math.imul(s ^ A.length, 16777619); for (let i = 0, n = A.length; i < n; i += 5) { fb[0] = A[i]; s = Math.imul(s ^ ib[0], 16777619); } return s; };
    const old = meshChunk; meshChunk = function (c) { const r = old.apply(this, arguments); if (api.on && c && r) c.sum16 = sum(sum(sum(0x811c9dc5, r.V), r.WV), r.EV); return r; }; }
  { const make = buildChunkNow; buildChunkNow = function (c) {
      if (api.on && !running && !worldTidy && c && c === chunks[0]) { const t = performance.now(); try { later.clear(); fed = -1; api.calm = 0; tidyWorld(); dirtyChunks.clear(); api.tidied++; } catch (e) { api.err = String(e && e.message || e); } api.ms = Math.round(performance.now() - t); }
      const k = c ? c.cx + c.cz * NCX : -1, mine = k >= 0 && k === fed, had = c && c.sum16; if (mine) { fed = -1; api.now = k; }
      let r; try { r = make.apply(this, arguments); } finally { api.now = -1; }
      if (!mine) { if (later.size && later.delete(k)) api.spared++; } else if (had === undefined || had !== c.sum16) api.calm = 0; else if (++api.calm >= ENOUGH && later.size) { api.let += later.size; later.clear(); }
      return r; }; }
  { const now = HH.settle16; if (now) HH.settle16 = () => { const r = now(), n = later.size; if (n) api.flush(); return r || n > 0; }; }
  HH.on('render:before', () => { const t = performance.now(), took = t - was; was = t; if (!later.size || dirtyChunks.size || !running || t - at < 500 || took > 40 && t - at < 3000) return; at = t;
    let i = -1, best = Infinity; for (const k of later) { const dx = (k % NCX + .5) * CH - camEx, dz = (Math.floor(k / NCX) + .5) * CH - camEz, d = dx * dx + dz * dz; if (d < best) { best = d; i = k; } }
    later.delete(i); dirtyChunks.add(i); fed = i; api.fed++; }, { id: 'ground16/later', owner: 'claudeB', order: 902, stage: 'render#light116' });
  return api;
})();
window.GROUNDONCE16 = HH.ground16;
/* ===================== [GROUND ONCE 16] END ===================== */
