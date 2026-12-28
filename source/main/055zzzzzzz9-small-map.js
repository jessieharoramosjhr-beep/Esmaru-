/* =====================================================================================================================
   055zzzzzzz9 SMALLMAP16: the corner map is painted when it can be seen and something on it has moved, not thirty times a
   second whatever happens. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "Can you make sure that the performance on iPhone 13 and 14 and Chromebook and like everything is like
   really good? Like I want the game to run extremely smoothly."
   Why: with a controller or a keyboard (so on every Chromebook) the map took 2.1 of the 21.7 thousandths of a second of an ordinary
   picture at the birthday supper, where a scene hides it altogether (031: body.cm117), and where nobody moves a step. Besides, the name
   under it asked for the harbour twice a second, and where there is none yet the whole shore was searched again each time:
   about fifteen thousandths of a second in one picture, twice a second.
   What:
     1. hidden by the page's own style: not painted, only watched for its return;
     2. nobody moved and nothing turned: four times a second is enough for the people who walk about on it (a third of a metre is
        less than one point of the map); while you walk or turn it follows at the pace it had, on phones and Chromebooks at twenty
        a second;
     3. a harbour that was not found is looked for again after fifteen seconds, or when it is about to be built.
   Frame rules: nothing is allocated here in a picture. Off with ?smallmap=old. Test: tests/small-map.cjs
   ===================================================================================================================== */
HH.smallMap16 = (() => {
  const api = { on: !/[?&]smallmap=old/.test(location.search), painted: 0, rested: 0, hidden: 0, searches: 0, err: null };
  if (typeof mmDraw111 !== 'function' || typeof MM111 === 'undefined') { api.on = false; return api; }
  let seen = true, asked = -1e9, px = 1e9, pz = 0, yaw = 0, at = -1e9;
  const visible = now => { if (now - asked < 300) return seen; asked = now; const c = getComputedStyle(MM111.el); return seen = c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05; };
  const paint = mmDraw111; mmDraw111 = function () {
    if (!api.on || !MM111.el || !MM111.shown) { at = -1e9; return paint.apply(this, arguments); }
    const now = performance.now();
    if (!visible(now)) {   /* the look whether it stands in the way of something else goes on, or it would never come back from there (028) */
      api.hidden++; at = -1e9; if (now - MM111.yieldT > 400) { MM111.yieldT = now; const y = mmYieldCheck111(); if (y !== MM111.yield) { MM111.yield = y; MM111.el.classList.toggle('yield', y); asked = -1e9; } } return;
    }
    const turn = Math.abs(P.yaw - yaw), moved = Math.abs(P.x - px) + Math.abs(P.z - pz) > .1 || turn > .005;
    if (now - at < (moved ? S.phone1202 === true ? 50 : 33 : 250)) { api.rested++; return; }
    at = now; px = P.x; pz = P.z; yaw = P.yaw; api.painted++; return paint.apply(this, arguments);
  };
  if (typeof dock72 === 'function') {
    const find = dock72; let none = -1e9, where = ''; dock72 = function () {
      const D = society72(); if (!api.on || !D || D.dock72) return find.apply(this, arguments); const h = town.hall, k = h ? h.cx * 4096 + h.cz : -1, now = performance.now(); if (k === where && now - none < 15000) return null;
      api.searches++; const r = find.apply(this, arguments); where = r ? '' : k; none = now; return r;
    };
    if (typeof buildDock72 === 'function') { const b = buildDock72; buildDock72 = function () { none = -1e9; return b.apply(this, arguments); }; }
  }
  return api;
})();
