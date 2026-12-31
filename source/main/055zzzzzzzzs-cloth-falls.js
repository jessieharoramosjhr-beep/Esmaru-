/* ===================== [CLOTH FALLS 16] BEGIN · owner claude2 · HH.clothFalls16 =====================
   What: a cape or a shawl whose lower edge has come to stand above its own fold falls over, backwards, and lies where it lands.
   Why: whoever sat down or crouched in a cape had it standing up behind them like a board, for as long as they sat (Kellan carving, seen in Lisuna's village on 31 Dec 2026). The neck goes down
   faster than the hem, so the cape turns over at the seat; and a net of points bent round a back stands on its edge the way a bent sheet of card does. A hide does not.
   How: after each step of the cloth (032 isw117Step) every strip from the neck to the hem is looked at. Where the part under its lowest point goes steeply up, that part is turned about that point,
   towards the back, faster and faster like anything that topples. Points and where they were a moment ago turn together, so nothing is thrown. From level on, weight does the rest, and the ground
   and the body hold it as they always did (032 isw117Bodies).
   Research: [S] cloth lies by its own weight against its stiffness in bending: the length that a strip can hold out from an edge is a few centimetres to about ten (Peirce 1930, the cantilever test,
   today ISO 9073-7 / ASTM D1388). [G] soft-tanned goat hide is somewhat stiffer than wool cloth, but nowhere near half a metre standing on edge.
   Frame rules: nothing is made in a frame; only for people whose cloth is worked out at all (near ones); some two hundred points a cape, and nothing further when no strip stands. Off with ?clothfalls=off. */
HH.clothFalls16 = (() => {
  'use strict';
  const M = { on: !/[?&]clothfalls=off/.test(location.search), STEEP: .35, fell: 0, err: null }, was = isw117Step;
  /* one piece: true while a strip of it is falling */
  function fall(pc, B, dt) {
    const b = pc.pinB * 16; let ux = B[b + 8], uz = B[b + 10]; const l = Math.hypot(ux, uz), sc = Math.hypot(B[0], B[1], B[2]) || 1; if (l < .3 * sc) return false;   /* lying down: there is no back to fall towards */
    ux /= l; uz /= l; const p = pc.p, q = pc.q, R = pc.R, T = pc.fall16 || 0, w = dt * Math.min(5.5, .8 + 9 * T), c = Math.cos(w), s = Math.sin(w); let any = false;
    for (let a = 0; a < pc.C; a++) {
      const o0 = a * R * 3; let f = 0, fy = p[o0 + 1]; for (let r = 1; r < R; r++) if (p[o0 + r * 3 + 1] < fy) { fy = p[o0 + r * 3 + 1]; f = r; }
      if (f > R - 3) continue; const e = o0 + (R - 1) * 3, k = o0 + f * 3; let len = 0; for (let r = f + 1; r < R; r++) { const o = o0 + r * 3; len += Math.hypot(p[o] - p[o - 3], p[o + 1] - p[o - 2], p[o + 2] - p[o - 1]); }
      if (p[e + 1] - fy < M.STEEP * len) continue; any = true; if (T > 3) continue;   /* held up by something behind: leave it */
      const kx = p[k], ky = p[k + 1], kz = p[k + 2];
      for (let r = f + 1; r < R; r++) { const o = o0 + r * 3; if (!pc.inv[a * R + r]) continue; for (let h = 0; h < 2; h++) { const v = h ? q : p, dx = v[o] - kx, dy = v[o + 1] - ky, dz = v[o + 2] - kz, u = dx * ux + dz * uz, d = u * c + dy * s - u; v[o] += ux * d; v[o + 1] += dy * c - u * s - dy; v[o + 2] += uz * d; } }
    }
    if (any && !T) M.fell++; pc.fall16 = any ? T + dt : 0; return any;
  }
  isw117Step = function (st, B, dt, lod) {
    const r = was.apply(this, arguments); if (!M.on || lod >= 2 || !(dt > 0) || !st || !st.pieces) return r;
    try { for (let i = 0; i < st.pieces.length; i++) { const pc = st.pieces[i]; if (pc.kind === 'cape' || pc.kind === 'shawl') fall(pc, B, Math.min(dt, .05)); } } catch (err) { M.err = String(err && err.message || err); M.on = false; }
    return r;
  };
  return M;
})();
/* ===================== [CLOTH FALLS 16] END ===================== */
