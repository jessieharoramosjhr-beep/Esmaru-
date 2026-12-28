/* ===================== [OLD BODY LIGHT 16] BEGIN · owner claudeA · HH.oldBody16 =====================
   Who has no model of their own yet (the Pale, most settlers) is drawn on the old body, and in a night scene that body
   was lit by nothing but the scene's fill light, set high (1.24) long ago so that anybody could be seen at all. Everyone
   with a model has taken the sky and the lamps since 24 Dec, so Oswin sat among them as white as if he were a lamp
   himself (pictures of the peg at night, 26 Dec 2026).
   Here the old body takes the same sum as the others, once for the whole person: the sky it stands under, squared, and
   every lamp near with the fall 055zzz7a uses, then back to what this old shader multiplies by. It mixes half of a skin's
   colour out of the light, so the colour goes in half as strong again.
   How much of the sky a scene lets in (sunF) counts for the sky's share alone, as it does for the models. Until 28 Dec the
   shader multiplied the whole sum by it once more, lamps too: in a scene that lets in 7 % (Ralena's memory, the rooms by
   candle, bite night) every bit of skin without a model was black as ink beside clothes that glowed.
   It sits inside the models' own drawing (they are later files), so it only ever sees who is really on the old body.
   That sum: only in a scene that sets its own fill, and only by night. [G]: a rule for the picture, no source.

   Brown by night. An eye gets used to the colour of the night, so under a blue moon brown skin still looks brown beside
   everything else: the models' skin has kept its own colour by night since 24 Dec (055zzz7a, lsSkin and lsOut), the old
   body did not, and Ralena's sister and her husband stood mauve beside a brown Ralena (Jessie: "none of these people look
   white"). The same rule for skin on the old body, in play too: where the light is bluer than white, nine tenths of the way
   back to the skin's own colour, and what the night's colour step (post, 000) is about to take out goes in before it. The
   less so the more of the light is a flame. Pale and dead skin (hardly redder than blue) has none of it. And with no sun that
   shader draws everything at half to three quarters: skin gets that share back (gain), hair and cloth do not.
   Set by measuring, 28 Dec 2026: Ralena's model and her sister's old body on one spot, in one pose and light, mean colour of
   the 3,039 points that are skin on both: Ralena 63, 40, 35 of 255; her sister 31, 28, 41 before and 60, 37, 38 now. [G]. */
HH.oldBody16 = (() => {
  const api = { on: true, err: null, sky: .55, lamp: .75, floor: .1501, tint: 1.55, gain: 2.1 }, T = {}, SC = [1, 1, 1], was = drawHumanMesh;
  /* how light somebody's skin is (in light, not on the screen), asked once a look */
  const LY = new Map(), light = d => { let q = LY.get(d.uid); if (!q || q.v !== d._v) { const c = skinCol(d); if (LY.size > 300) LY.clear(); LY.set(d.uid, q = { v: d._v, y: .3 * c[0] * c[0] + .59 * c[1] * c[1] + .11 * c[2] * c[2] }); } return q.y; };
  drawHumanMesh = function (d, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    const st = C117.stage; if (!api.on || !L || !L.sc || L.lab || !st || st.amb == null || L.amb !== st.amb || !(L.lvl < .72)) return was.apply(this, arguments);
    try {
      const k0 = L.lvl * (L.sunF ?? 1); let r = (L.sc[0] * k0) ** 2 * api.sky, g = (L.sc[1] * k0) ** 2 * api.sky, b = (L.sc[2] * k0) ** 2 * api.sky; const P = C117.lights;
      if (P) for (let i = 0; i < P.length; i++) { const l = P[i], dx = l.x - x, dy = l.y - y - .9, dz = l.z - z, r2 = dx * dx + dy * dy + dz * dz, R2 = l.r * l.r; if (!(r2 < R2) || !l.c) continue; const f = 1 - r2 / R2, k = f * f * 3.4 / (1.75 + Math.sqrt(r2)) * .5 * l.i * api.lamp; r += l.c[0] * k; g += l.c[1] * k; b += l.c[2] * k; }
      /* brown skin stays brown beside a lamp: past a point more light adds much less, by the same two bends the models' skin has (055zzz7a lsSkin) */
      const E = (r * .3 + g * .59 + b * .11) * api.gain; let k = E > 1.15 ? (1.15 + (E - 1.15) * .22) / E : 1; const Y = E * k * light(d); if (Y > .135) k *= (.135 + (Y - .135) * .42) / Y; r *= k; g *= k; b *= k;
      r = Math.sqrt(r); g = Math.sqrt(g); b = Math.sqrt(b); const m = r * .3 + g * .59 + b * .11, q = api.tint;
      Object.assign(T, L); SC[0] = Math.max(0, m + (r - m) * q); SC[1] = Math.max(0, m + (g - m) * q); SC[2] = Math.max(0, m + (b - m) * q); T.sc = SC; T.lvl = 1; T.sunF = 1; T.amb = api.floor;
      return was.call(this, d, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, T);
    } catch (e) { api.err = String(e && e.message || e); api.on = false; return was.apply(this, arguments); }
  };
  /* a few lines before the last colour step of the old body's own shader, for skin alone. First the share that shader keeps back by night: with no sun it draws everything at half to three quarters, and skin came out a third
     darker than Ralena's on the same spot (.1501: the sign that the light was summed here; hair and eyes stay as they are, or black hair goes grey). Then brown by night, without the bright line this shader draws round every edge */
  api.brown = `if(skin>.5){if(abs(uAmb-${api.floor})<4e-5)col*=${Math.sqrt(api.gain).toFixed(3)};if(uLk.x>.01&&uLk.z<.5){float br=uLk.x*smoothstep(1.37,1.744,vC.r/max(vC.b,1e-3));if(br>0.){const vec3 K=vec3(.3,.59,.11);vec3 l0=max(uSkyCol*uSkyLevel*uSunF,vec3(.80,.88,1.)*uAmb)+vec3(1.,.74,.44)*uBL;float rb=l0.r/max(l0.b,1e-3);
 col*=mix(1.,s/(s+rim),br);col=mix(col,cc*(dot(col,K)/max(dot(cc,K),1e-3)),.9*br*smoothstep(0.,.6,1.-rb*rb));br*=1.-.75*smoothstep(1.,1.3,rb);float y=dot(col,K);col=max(vec3(y)+(col-y)*(1.+.5*br),vec3(0.))*mix(vec3(1.),vec3(1.16,1.,.62),br);}}}
`;
  const END = 'gl_FragColor=vec4(post(col,vD),uA);}', prog0 = huProg;
  huProg = function () { if (HU.prog) return HU.prog; const mk = mkProg; mkProg = function (v, f) { return mk.call(this, v, api.on && f.includes(END) ? f.replace(END, api.brown + END) : f); }; try { return prog0.apply(this, arguments); } finally { mkProg = mk; } }; HU.prog = null;
  return api;
})();
/* ===================== [OLD BODY LIGHT 16] END ===================== */
