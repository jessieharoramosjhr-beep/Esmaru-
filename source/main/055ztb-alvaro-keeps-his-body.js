/* Álvaro keeps his body (Jessie, 15 Dec 2026: "third person mode shows the old model and not the model that was made for Alvaro").
   The supplied body (055zt) and his hair and face pass (055zs) are drawn only for DNA marked castId 'pc.founder'. Saves made before
   that mark existed (11 Dec) load the founder unmarked, and an older campaign save is never recast (029), so he kept the old
   procedural body in third person, in his shadow and in the feet view. This restores the mark on the founder's own DNA only:
   the story founder (castId112 and his true name), never an heir, a possessed body in Creative, or anyone else. */
const ALVARO_KEEP = (() => {
  const api = { fixed: 0, last: null };
  function founder() {
    if (typeof FAM === 'undefined' || !FAM || FAM.castId112 !== 'pc.founder') return false;
    const spec = (typeof CAST_SPEC112 !== 'undefined' && CAST_SPEC112['pc.founder']) || {};
    if (!spec.trueName || FAM.trueName112 !== spec.trueName) return false;   /* heirs clear the true name (029, 036) */
    try { if (typeof CMX !== 'undefined' && CMX && (CMX.spirit || CMX.paleBody || (CMX.bodies && FAM.me && CMX.bodies[FAM.me]))) return false; } catch (_) {}   /* Creative possession */
    return true;
  }
  function keep(why) {
    try {
      if (!founder()) return false; const d = FAM.dna;
      if (!d || d.castId === 'pc.founder') return false;
      if (d.castId) return false;   /* someone else's authored DNA: never overwrite */
      d.castId = 'pc.founder'; d._v = (d._v || 1) + 1; api.fixed++; api.last = why;
      return true;
    } catch (_) { return false; }
  }
  api.keep = keep; api.founder = founder;
  HH.on('extLoad:after', function () { keep('load'); }, { id: 'alvaroKeep/load', owner: 'lead', order: 99000 });
  setInterval(() => { if (typeof running !== 'undefined' && running) keep('watch'); }, 1000);
  window.ALVARO_KEEP = api; return api;
})();
