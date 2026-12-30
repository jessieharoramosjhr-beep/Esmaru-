/* ===================== [PLAIN ANIMALS: WHOLE BODIES, TRUE COLOURS, 30 Dec 2026] HH.plainAnimals16 =====================
   Wolves, hares, boars, birds and the others that are still built from simple pieces (011, HMESH) looked white and hollow.
   Two causes, both older than this file:
     - their pieces were made without a rule for which way round their corners go, and the island is drawn with the far sides cut away (CULL_FACE): what lay the wrong way round was a hole.
       Their shader turns the light to whoever looks (n = -n), so they were always meant to be drawn from both sides;
     - their colours were chosen by eye for the drawn picture of 2025 and go into the light as they are. Since the light of 1.14.x grey .51 comes out as cream. The eye's grey .51 gives back about a fifth of the light: that is what they get now, by how bright a colour is and not channel by channel, which would turn brown into red.
   Every animal that is made again in full (goat, horse, bull) leaves this behind by itself: it draws with a program of its own.
   Nothing new is made in a picture: one small array, filled again for each piece. */
HH.plainAnimals16 = (() => {
  'use strict';
  const M = { on: true, err: null, n: 0 }, C = [0, 0, 0]; let inside = 0;
  { const was = hm; hm = function (par, T, mesh, c, sheen) { if (!inside || !M.on || !c) return was(par, T, mesh, c, sheen); const l = c[0] * .3 + c[1] * .59 + c[2] * .11, k = .36 + .2 * l; for (let i = 0; i < 3; i++) C[i] = (c[i] * .86 + l * .14) * k; return was(par, T, mesh, C, (sheen || 0) * .35); }; }
  { const was = drawFauna72; drawFauna72 = function (e, mvf, fade) { const cull = gl.isEnabled(gl.CULL_FACE); if (cull && M.on) gl.disable(gl.CULL_FACE); inside++; M.n++; try { return was(e, mvf, fade); } finally { inside--; if (cull) gl.enable(gl.CULL_FACE); } }; }
  /* three that were painted like toys: a lynx is sand and grey-brown, a tortoise horn and earth, a reed hen a dull dark blue */
  if (typeof FCOAT72 !== 'undefined') { FCOAT72.lynx72 = [[.56, .45, .32], [.30, .23, .16]]; FCOAT72.tortoise72 = [[.38, .33, .22], [.30, .29, .20]]; FCOAT72.reedhen72 = [[.17, .22, .36], [.58, .20, .14]]; }
  return M;
})();
/* ===================== [PLAIN ANIMALS] END ===================== */
