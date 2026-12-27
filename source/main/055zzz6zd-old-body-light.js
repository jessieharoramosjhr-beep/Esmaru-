/* ===================== [OLD BODY LIGHT 16] BEGIN · owner claudeA · HH.oldBody16 =====================
   Who has no model of their own yet (the Pale, most settlers) is drawn on the old body, and in a night scene that body
   was lit by nothing but the scene's fill light, set high (1.24) long ago so that anybody could be seen at all. Everyone
   with a model has taken the sky and the lamps since 24 Dec, so Oswin sat among them as white as if he were a lamp
   himself (pictures of the peg at night, 26 Dec 2026).
   Here the old body takes the same sum as the others, once for the whole person: the sky it stands under, squared, and
   every lamp near with the fall 055zzz7a uses, then back to what this old shader multiplies by. It mixes half of a skin's
   colour out of the light, so the colour goes in half as strong again.
   It sits inside the models' own drawing (they are later files), so it only ever sees who is really on the old body.
   Only in a scene that sets its own fill, and only by night. [G]: a rule for the picture, no source. */
HH.oldBody16 = (() => {
  const api = { on: true, err: null, sky: .55, lamp: .75, floor: .15, tint: 1.55 }, T = {}, SC = [1, 1, 1], was = drawHumanMesh;
  drawHumanMesh = function (d, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    const st = C117.stage; if (!api.on || !L || !L.sc || L.lab || !st || st.amb == null || L.amb !== st.amb || !(L.lvl < .72)) return was.apply(this, arguments);
    try {
      let r = (L.sc[0] * L.lvl) ** 2 * api.sky, g = (L.sc[1] * L.lvl) ** 2 * api.sky, b = (L.sc[2] * L.lvl) ** 2 * api.sky; const P = C117.lights;
      if (P) for (let i = 0; i < P.length; i++) { const l = P[i], dx = l.x - x, dy = l.y - y - .9, dz = l.z - z, r2 = dx * dx + dy * dy + dz * dz, R2 = l.r * l.r; if (!(r2 < R2) || !l.c) continue; const f = 1 - r2 / R2, k = f * f * 3.4 / (1.75 + Math.sqrt(r2)) * .5 * l.i * api.lamp; r += l.c[0] * k; g += l.c[1] * k; b += l.c[2] * k; }
      r = Math.sqrt(r); g = Math.sqrt(g); b = Math.sqrt(b); const m = r * .3 + g * .59 + b * .11, q = api.tint;
      Object.assign(T, L); SC[0] = Math.max(0, m + (r - m) * q); SC[1] = Math.max(0, m + (g - m) * q); SC[2] = Math.max(0, m + (b - m) * q); T.sc = SC; T.lvl = 1; T.amb = api.floor;
      return was.call(this, d, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, T);
    } catch (e) { api.err = String(e && e.message || e); api.on = false; return was.apply(this, arguments); }
  };
  return api;
})();
/* ===================== [OLD BODY LIGHT 16] END ===================== */
