/* ===================== [RED SLEEVE 16] BEGIN · owner claudeA · HH.redSleeve16 =====================
   Jessie, 28 Dec 2026: "You pick what you think is best for both, and begin": the last piece of The Last Line's script (tools/scripts/missions/the-last-line.py):
   "When Lisuna follows the Castilians on the third day, one of them has a red sleeve mended with the wrong thread. The camera does not go to it. It is only there,
   and her hand goes to her belt."

   What it does
     the sleeve     Gil's left sleeve, from the elbow down, is red wool, with a strip gone out of it as long as a finger and the hole pulled shut with pale, uneven
                    stitches. It is the strip in Aulinai's shut hand (lastWool16, 055zzzzzzd): the same red, the same thread. He wears it wherever he comes ashore in Lisuna's
                    open days, whether she ever found Aulinai or not.
     her hand       if she has the strip in her belt and can see him from close by, her left hand goes to it, and stays there for a breath or two. Once a morning.
   Nobody says anything about it, no lens turns to it, and nothing on the screen points at it.

   Research (docs/GOING-HOME.md): [S] by the end of the 1400s a man's sleeves could be a piece of their own, that came off the doublet. [G] That a sailor of this ship has a red one,
   and that he sewed it up himself. No source was found for what these crews wore.
   Cost: one small mesh, only when he is drawn. Saves: nothing new is kept. */
(() => {
  const T = 6.28318, H = (a, b, c) => hash81(a, b, c), mix = (a, b, k) => a + (b - a) * k, G = HH.redSleeve16 = { on: true, seen: 0, k: 0, hand: null };
  /* a worn wool sleeve round a forearm: y runs down from the elbow, z- is the outside of the arm */
  const SEAM = 4.4, LEN = .262, pull = (a, v) => { let d = Math.abs(a - SEAM); if (d > Math.PI) d = T - d; return Math.exp(-Math.pow(d / .30, 2)) * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (v - .18) / .60)))); };
  const at = (u, v, o) => { const a = u * T, p = pull(a, v), r = mix(.0600, .0470, Math.pow(v, .8)) + .0021 * Math.sin(v * 19 + Math.sin(a + 1) * 2.1 + .8 * Math.sin(a * 3)) * (.35 + .65 * v) + .0016 * Math.sin(a * 5 + v * 21) - .0075 * p + .0038 * p * Math.sin(v * 92) + (v > .955 ? .0022 : 0) + (o || 0); return [Math.cos(a) * r, -(.012 - .030) - v * LEN, Math.sin(a) * r * .94]; };
  C117_BUILD.redSleeve16 = d => {
    const wool = (u, v, i, j) => { const a = u * T, w = ((i + j) % 2 ? .74 : 1.08) * (.82 + .36 * H(i, j, 9)) * (.93 + .08 * Math.sin(v * 19 + Math.sin(a + 1) * 2.1 + .8 * Math.sin(a * 3))) * (1 - .24 * pull(a, v)) * (1 - .20 * v * v), f = .5 + .5 * vn82(a * 2.1, v * 6, 4); return [mix(.33, .39, f) * w, mix(.058, .096, f) * w, mix(.048, .076, f) * w]; };
    mbGrid(d, 56, 60, (u, v) => at(u, v), wool); mbGrid(d, 28, 4, (u, v) => { const p = at(u, 1 - v * .1, -.0025); return p; }, () => [.13, .02, .018], true);
    /* the wrong thread: pale linen, too thick for it, every stitch its own length and slant, one of them already loose */
    for (let i = 0; i < 13; i++) { const v = .20 + i * .046, s = .115 + .075 * H(i, 1, 5), t = (H(i, 2, 5) - .5) * .030, a = at((SEAM - s) / T, v - t, .0016), m = at(SEAM / T, v, .0034), b = at((SEAM + s) / T, v + t, .0016), c = [.68, .60, .45]; mbCyl(d, a, m, .00125, .00130, 5, c, true); mbCyl(d, m, b, .00130, .00120, 5, c, true); }
    const e = at((SEAM + .13) / T, .80, .002); mbCyl(d, e, [e[0] - .004, e[1] - .017, e[2] - .008], .0011, .0008, 4, [.68, .60, .45]);
  };
  /* her hand: to the strip in her belt, when she has it and he is there in front of her */
  const A16 = { day: null, t: -1, last: 0, chk: 0 };
  function near() { for (const a of C117.cast) if (a.who === 'Gil') { const dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz); if (d > 1.5 && d < 11 && (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / d > .62 && lawLOS(P.x, P.y + 1.2, P.z, a.x, a.y + 1, a.z)) return true; } return false; }
  const TOUCH = { roll: .9, out: .5, wrist: -.3 };
  /* the palm is put there by REACH16 (055zzzzzzj): just left of the knot of her belt, a hand's breadth in front of her */
  function hand(me) {
    const l = days(), s = l && l.story; if (!s || !s.strandCloth || me.pose) return; const now = performance.now() * .001, dt = Math.min(.1, now - A16.last); A16.last = now;
    if (A16.t < 0) { if (A16.day === s.prep16 || now - A16.chk < .5) return; A16.chk = now; if (!near()) return; A16.t = 0; A16.day = s.prep16; G.seen++; }
    A16.t += dt; const u = Math.min(1, A16.t / .9), v = Math.max(0, Math.min(1, (A16.t - 4.6) / 1.2)), k = u * u * (3 - 2 * u) * (1 - v * v * (3 - 2 * v)); G.k = k; if (v >= 1) { A16.t = -1; return; }
    const c = Math.cos(me.yaw), n = Math.sin(me.yaw), R = HH.reach16; R.hand(me.dna, 0, me.x - n * .20 - c * .07, me.y + (me.hh || 1.6) * .635, me.z - c * .20 + n * .07, k, TOUCH); R.fingers(me.dna, 0, 'open', 'half', k);
  }
  const SLEEVE = { m: 'redSleeve16', bone: 18 }, WITH = [null, SLEEVE], ONLY = [SLEEVE];
  const days = () => { try { return HH.lisunaDays?.live?.() || null; } catch (_) { return null; } };
  G.hand = A16;
  const draw = c117DrawActors; c117DrawActors = function () {
    if (G.on && C117.cast.length && days()) for (const a of C117.cast) if (a.who === 'Lisuna') hand(a); else if (a.who === 'Gil' && a.held !== WITH && a.held !== ONLY) { if (Array.isArray(a.held)) { if (!a.held.includes(SLEEVE)) a.held.push(SLEEVE); } else if (a.held) { WITH[0] = a.held; a.held = WITH; } else a.held = ONLY; }
    return draw.apply(this, arguments);
  };
})();
window.RED_SLEEVE16 = HH.redSleeve16;
/* ===================== [RED SLEEVE 16] END ===================== */
