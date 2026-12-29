/* =====================================================================================================================
   055zzzzzzzi WARMISLE16: when the island itself is entered, everything round you is built behind the loading picture (HH.warmIsland16).
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly." Work sheet 58, docs/PERFORMANCE.md.
   Why: the loading picture went away as soon as the land had its shape. What stands on it was made in the first picture of play (five
   seconds in one picture on the test computer: houses, trees, rock, the hand, the corner map, thirty shaders), and in the ten seconds
   after it sixteen more pictures took over a tenth of a second each: the ground once more, trees that were due to fall, whoever came near.
   What: the loading picture stays until WARM16 (055zzzzzzz) has done here what it does behind the dark of a scene: shaders, ground, clothes,
   the view all the way round, whoever lives near. After that the first pictures of play are played behind it as well, until two in a row
   come quickly (six at most: a tenth of a second of the island's time), because the first step of play makes a good deal too.
   The island's time stands still meanwhile, nobody moves, and what the game had to say in these moments (its short notices) is said when the
   picture has gone.
   A scene that opens by itself (her story, a film) is not held up: it has a dark of its own, and the hold ends at once.
   At most sixteen seconds; then play begins with whatever is there.
   Frame rules: nothing in play. Off with ?warm=0. HH.warmIsland16.last says what the last one did.
   ===================================================================================================================== */
HH.warmIsland16 = (() => {
  const api = { on: !!HH.warm16 && HH.warm16.on, holding: false, last: null, err: null }, MOST = 16000, PLAY = 6;
  let sheet = null, t0 = 0, built = false, played = 0, calm = 0, W = null, kept = null;
  /* the painted loading picture (index.html), as long as it covers the game */
  const cover = () => { const c = document.getElementById('boot110'); return c && !c.classList.contains('done') ? c : null; };
  const scene = () => !running ? 'stopped' : lisunaOpening.poll || CINE69.scene || CINE84.on || document.getElementById('arriving16') || document.getElementById('secondKnock') ? 'a scene' : null;
  /* index.html asks both: may the picture go, and is somebody still at work behind it (its own time limits wait for that) */
  { const old = window.__bootHold16; window.__bootHold16 = function () { return api.holding || !!old && old.apply(this, arguments); }; }
  window.__bootBusy16 = () => api.holding && performance.now() - t0 < MOST + 4000;
  function begin() {
    if (!api.on || api.holding || !(sheet = cover()) || scene() || typeof demo94IsSandbox === 'function' && demo94IsSandbox()) return false;
    api.holding = true; t0 = performance.now(); built = false; played = calm = 0; W = { at: Math.round(t0) };
    const m = sheet.querySelector('p'); if (m && !m.classList.contains('long')) m.textContent = 'Lighting the hearths'; return true;
  }
  function end(why) {
    if (!built) HH.warm16.stop(); api.holding = false; W.why = why; W.built = HH.warm16.last; W.played = played; W.ms = Math.round(performance.now() - t0); W.end = Math.round(performance.now()); api.last = W; sheet = null; HH.warm16.fresh(); say();
  }
  /* the notices of the first moments, kept for when they can be read */
  function say() { const k = kept; kept = null; if (k) for (const a of k) try { toast.apply(null, a); } catch (_) {} }
  { const old = toast; toast = function () { if (kept) { kept.push(arguments); return; } return old.apply(this, arguments); }; }
  { const old = finishStart; finishStart = function () {
      kept = kept || []; let held = false;
      try { const r = old.apply(this, arguments); try { held = begin(); } catch (e) { api.err = String(e && e.message || e); api.holding = false; } return r; } finally { if (!held) say(); } }; }
  { const old = frame; frame = function (ts) {
      if (!api.holding) return old.apply(this, arguments);
      const why = cover() !== sheet ? 'uncovered' : scene() || (performance.now() - t0 > MOST ? 'time' : null); if (why) { end(why); last = ts; return old.apply(this, arguments); }
      if (built) {   /* the first pictures of play */
        const n = WAKE16.frames, a = performance.now(); last = ts - 16; old.apply(this, arguments); if (WAKE16.frames === n) return; const ms = performance.now() - a; played++; calm = ms < 60 ? calm + 1 : 0; W.first = W.first || Math.round(ms); if (calm > 1 || played >= PLAY) end('built'); return; }
      requestAnimationFrame(frame); last = ts;
      try { built = HH.warm16.step(sheet, false, true); } catch (e) { api.err = String(e && e.message || e); built = true; }
    }; }
  return api;
})();
