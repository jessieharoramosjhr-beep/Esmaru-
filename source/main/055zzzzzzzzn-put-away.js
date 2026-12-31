/* =====================================================================================================================
   055zzzzzzzzn PUTAWAY16: what was made for one occasion is put away when it is over (HH.putAway16). Work sheet 73, docs/PERFORMANCE.md.
   Jessie, 30 Dec 2026, on an iPhone 13: "When it kicks me out, it usually just takes me to the main title screen again."
   Why: Safari closes a page that holds too much and opens it anew, and that is the title. A look into another time in one of the caves (054i) makes the whole island a second time, as it was, without its houses; for
   2026 a city with its streets and cars as well: 2,100 pieces, 90 MB and more on the graphics chip. After those six seconds nobody sees it again, and it stayed until the game was closed. [M] tools/perf/long-play.cjs
   What: six seconds after a look is over, when nobody is in another one, the second island goes, the city, its streets and its cars, 600 pieces at a time so that no picture is held up. Whoever looks again gets
   it made anew in the white flash, as the first time.
   Off: ?putaway=0. Test: tests/long-memory.cjs
   ===================================================================================================================== */
HH.putAway16 = (() => {
  const A = { on: !/[?&]putaway=0/.test(location.search), looks: 0, gone: 0, err: null, get left() { return L.length; } }; let L = [];
  const mesh = m => { if (m && m.vb) { L.push(m.vb); if (m.ib) L.push(m.ib); } }, alone = (o, k) => { if (o && o[k]) { L.push(o[k]); o[k] = null; } };
  function gather() {
    const I = TC112.alt; if (I) { TC112.alt = null; for (const c of I.ch) { mesh(c.op); mesh(c.wt); mesh(c.vg); mesh(c.deco); mesh(c.lod); c.rocks.forEach(mesh); c.flowers.forEach(mesh); } I.ch.length = 0; }
    TC112.city = TC112.dyn = null; for (const k of ['cbuf', 'pbuf', 'sbuf']) alone(TC112, k);
    if (typeof ST112 !== 'undefined' && ST112.buf) { alone(ST112, 'buf'); ST112.n = 0; }
    if (typeof CC112 !== 'undefined' && CC112.K) for (const k in CC112.K) { mesh(CC112.K[k].mesh); delete CC112.K[k]; }
    if (typeof BC112 !== 'undefined' && BC112.mesh) { mesh(BC112.mesh); BC112.mesh = null; }
  }
  const some = () => { for (let n = 0; n < 600 && L.length; n++) { const b = L.pop(); if (!b.dead16) { gl.deleteBuffer(b); A.gone++; } } if (L.length) setTimeout(some, 40); };
  A.now = () => { try { if (TC112.vis) return false; gather(); some(); A.looks++; return true; } catch (e) { A.err = String(e && e.stack || e).slice(0, 400); return false; } };
  if (typeof tcStop112 === 'function') { const was = tcStop112; tcStop112 = function () { const v = TC112.vis, r = was.apply(this, arguments); if (v && A.on) setTimeout(A.now, 6000); return r; }; }
  return A;
})();
/* ===================== [PUTAWAY16] END ===================== */
