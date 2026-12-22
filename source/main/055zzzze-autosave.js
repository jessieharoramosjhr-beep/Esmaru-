/* Autosave that survives the game closing (HH.autosave16).
   Jessie, 22 Dec: "add checkpoints that autosave because the game will kind of close a lot and I'll lose progress.
   It kind of already does that, but make it better."

   What was there:
   - The founder's world saves quietly every 25 s and the moment the game is hidden or the page goes away (bgSave, 007).
   - Lisuna's act saves at each story checkpoint, and her open days every 45 s and at plans (055zzzp).

   What this adds:
   - Lisuna's act saves the moment the game is hidden, frozen or closed, through her own checkpoint (the island swaps
     the founder back in, so the save never holds her temporary body).
   - While her act runs, a plain world save (bgSave on hide) goes to that checkpoint instead. Before, it wrote her body
     and position where the founder's belong, and the night state as it was at the last checkpoint.
   - Her open days also save soon after a kill, a delivery, a sale, a refused trade and a stage card (055zzzy, 055zzzzc),
     not only every 45 s.
   - Chrome's freeze event saves too: Chromebooks freeze, then discard, background tabs when memory is short.

   Sources: [S] Chrome's Page Lifecycle API (https://developer.chrome.com/docs/web-platform/page-lifecycle-api): a tab
   may be frozen and then discarded with no further events; `freeze` and `visibilitychange` (hidden) are the last
   reliable moments, and `pagehide` replaces unload. [S] MDN, "Document: visibilitychange event"
   (https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event): on mobile it is the last event
   a page can reliably observe, since the browser may end a hidden page without unload. docs/IPHONE.md has the iPhone
   Home Screen notes. Gap: Apple documents no fixed time a hidden Home Screen app is kept. [G] A save mid-action can hitch a phone (the world is
   serialised whole), so event saves wait 1.5 s and run once however many events fall in that window.
   Frame rules: nothing runs per frame except the open days handing over their save function (one assignment). */
HH.autosave16 = (() => {
  const STATS = { now: 0, leg: 0, routed: 0, soon: 0, hidden: 0, frozen: 0, last: '', err: '' };
  let inNight = false, leg = null, legAt = 0, lastAt = 0, soonT = 0;
  const actRunning = () => !!HH.islandNight?.active && document.body.classList.contains('lisuna16');
  // The open days hand over their own save (position, then the checkpoint) on every frame they run.
  function legSave(fn) { leg = fn; legAt = performance.now(); }
  // Save her act now, if a live leg can. Otherwise the last checkpoint on disk stands.
  function now(why) {
    if (!actRunning()) return false;
    const t = performance.now();
    if (t - lastAt < 800) return true;           // hide, pagehide and the routed world save arrive together
    if (!leg || t - legAt > 3000) return false;
    try { leg(); lastAt = t; STATS.now++; STATS.last = why || ''; return true; }
    catch (err) { STATS.err = String(err && err.message || err); return false; }
  }
  // After something worth keeping: once, 1.5 s later.
  function soon(why) {
    if (!actRunning()) return;
    STATS.soon++; clearTimeout(soonT);
    soonT = setTimeout(() => { try { now(why) } catch (_) {} }, 1500);
  }
  // The island's checkpoint saves through nightSave; mark it so the guard below lets it through.
  if (HH.shore18?.nightSave) {
    const n0 = HH.shore18.nightSave;
    HH.shore18.nightSave = function () { inNight = true; try { STATS.leg++; return n0.apply(this, arguments); } finally { inNight = false; } };
  }
  // During her act, a plain world save would write Lisuna as the founder. Send it to her checkpoint instead.
  { const s0 = saveGame; saveGame = function (msg) {
    if (!inNight && actRunning()) { STATS.routed++; return now('world save') || false; }
    return s0.apply(this, arguments);
  }; }
  const away = why => () => {
    try {
      if (actRunning()) { if (why === 'freeze') STATS.frozen++; else STATS.hidden++; now(why); }
      else if (why === 'freeze' && typeof bgSave === 'function') { STATS.frozen++; bgSave(); }   // hide and pagehide: bgSave (007) already listens
    } catch (err) { STATS.err = String(err && err.message || err); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) away('hidden')(); });
  addEventListener('pagehide', away('pagehide'));
  document.addEventListener('freeze', away('freeze'));
  return { legSave, now, soon, active: actRunning, stats: () => ({ ...STATS, legAge: leg ? Math.round(performance.now() - legAt) : -1 }) };
})();
