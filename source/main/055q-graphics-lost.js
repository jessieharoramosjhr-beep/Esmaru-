/* ===================== [GRAPHICS LOST v1.12.9] BEGIN ===================== */
/* On an iPhone short of memory, Safari can take the 3D canvas's graphics away (WebGL "context lost"). Nothing in the
   game rebuilt them: the world vanished, only the canvas's sky-blue backing colour (#9cc7e8) and the HUD stayed, and
   the next heavy step (opening the Build Book) crashed the page back to the title. Jessie saw exactly that after a
   killing on 9 Dec 2026.

   Rebuilding every shader, texture and mesh in place is not safe in a game this size, so instead the world is saved
   and reopened at once through the same reload-and-continue path the island resize uses (sessionStorage hh_auto).
   Each time it happens on a phone the graphics quality steps down one notch, so it should not keep happening.

   Also here: the Keilan round houses and the other cached house meshes (ISLMESH81) were kept as plain number lists,
   about 70 MB on the First Light island. They are now kept as Float32Array, half the size; every reader only uses
   .length and TypedArray.set, which take either. */
(function () {
  'use strict';
  const KEY = 'hh_glLost1126';
  const L = { at: 0 };
  const note = (kind, data) => { try { if (window.EsmaruBugs) window.EsmaruBugs.log(kind, data); } catch (_) {} };

  function stepQualityDown() {
    try { if (!iosGpu131) return ''; const q = +S.quality; if (!(q > 0)) return ''; S.quality = q - 1; saveSettings(); return q - 1 === 0 ? 'low' : 'medium'; } catch (_) { return ''; }
  }
  function bringBack(why) {
    if (L.at) return; L.at = Date.now();
    let live = false, sandbox = false;
    try { live = !!running; } catch (_) {}
    try { sandbox = typeof demo94IsSandbox === 'function' && demo94IsSandbox(); } catch (_) {}
    const q = stepQualityDown();
    note('graphics-lost', { why, live, sandbox, quality: q || 'unchanged', hidden: document.hidden });
    try { if (window.EsmaruBugs && window.EsmaruBugs.markRecovered) window.EsmaruBugs.markRecovered('graphics lost (' + why + ')'); } catch (_) {}
    try { paused = true; } catch (_) {}
    if (live && !sandbox) try { saveGame(false); } catch (e) { note('error', { where: 'graphics-lost save', message: String(e && e.message || e) }); }
    try {
      const prev = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      const n = prev && Date.now() - prev.t < 180000 ? prev.n + 1 : 1;
      sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), n, q, live }));
      if (live && !sandbox && n <= 3) sessionStorage.setItem('hh_auto', JSON.stringify({ cont: true, mode: null, slot: curSlot }));
    } catch (_) {}
    try { loadingScreen('Your phone ran short of graphics memory. Saving and reopening your island…', 3); } catch (_) {}
    const go = () => { try { location.reload(); } catch (_) {} };
    const flush = () => { const st = window.EsmaruStore; if (st && st.flush) st.flush(4000).then(go, go); else setTimeout(go, 500); };
    if (document.hidden) { const vis = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', vis); flush(); }; document.addEventListener('visibilitychange', vis); }
    else flush();
  }
  try {
    cv.addEventListener('webglcontextlost', e => { try { e.preventDefault(); } catch (_) {} bringBack('event'); }, false);
    cv.addEventListener('webglcontextrestored', () => { note('graphics-restored', {}); bringBack('restored'); }, false);
  } catch (_) {}
  /* some iOS versions drop the context without the event reaching the page; look every two seconds */
  setInterval(() => { try { if (!L.at && gl && gl.isContextLost && gl.isContextLost()) bringBack('poll'); } catch (_) {} }, 2000);

  /* after the reopen: say what happened, once */
  setTimeout(() => {
    let r = null; try { r = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (_) {}
    if (!r || r.told || Date.now() - r.t > 120000) return;
    r.told = 1; try { sessionStorage.setItem(KEY, JSON.stringify(r)); } catch (_) {}
    const say = () => { try { if (!running) return setTimeout(say, 1500); toast('glLost1126', 'Your phone ran short of graphics memory, so the island was saved and reopened.' + (r.q ? ' Graphics are now ' + r.q + '.' : '') + (r.n > 3 ? ' It happened several times, so it stopped at the title: lower the graphics in Settings.' : '') + ' To send us what happened: pause, then Report a bug.', 8000); } catch (_) {} };
    say();
  }, 1200);

  /* the house mesh cache as Float32Array */
  try {
    if (typeof ISLMESH81 !== 'undefined' && ISLMESH81 && !ISLMESH81.f32_1126) {
      const set0 = ISLMESH81.set.bind(ISLMESH81);
      ISLMESH81.set = function (k, v) { try { if (Array.isArray(v) && v.length > 64 && typeof v[0] === 'number') v = Float32Array.from(v); } catch (_) {} return set0(k, v); };
      ISLMESH81.f32_1126 = true;
      for (const [k, v] of [...ISLMESH81.entries()]) if (Array.isArray(v) && v.length > 64 && typeof v[0] === 'number') set0(k, Float32Array.from(v));
    }
  } catch (_) {}

  HH.glLost1126 = { bringBack, state: () => ({ ...L }) };
})();
/* ===================== [GRAPHICS LOST v1.12.9] END ===================== */
