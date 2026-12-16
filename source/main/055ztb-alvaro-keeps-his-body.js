/* Álvaro keeps his body (Jessie, 15 Dec 2026: "third person mode shows the old model and not the model that was made for Alvaro").
   The supplied body (055zt) and his hair and face pass (055zs) are drawn only for DNA marked castId 'pc.founder'. Saves made before
   that mark existed (11 Dec) load the founder unmarked, and an older campaign save is never recast (029), so he kept the old
   procedural body in third person, in his shadow and in the feet view. This restores the mark on the founder's own DNA only:
   the story founder (castId112 and his true name), never an heir, a possessed body in Creative, or anyone else. */
const ALVARO_KEEP = (() => {
  const api = { fixed: 0, last: null };
  const no = why => { api.why = why; return false; };
  function founder() {
    if (typeof FAM === 'undefined' || !FAM || FAM.castId112 !== 'pc.founder') return no('not the founder');
    if (isCreative() && !(FAM.dna && FAM.dna.asFounder16)) return no('creative: not chosen');   /* in Creative you are him only by choice */
    const spec = (typeof CAST_SPEC112 !== 'undefined' && CAST_SPEC112['pc.founder']) || {};
    if (!spec.trueName || FAM.trueName112 !== spec.trueName) return no('no true name (an heir)');   /* heirs clear the true name (029, 036) */
    try { if (typeof CMX !== 'undefined' && CMX && (CMX.spirit || CMX.paleBody || (CMX.bodies && FAM.me && CMX.bodies[FAM.me]))) return no('possessing'); } catch (_) {}   /* Creative possession */
    return true;
  }
  function keep(why) {
    try {
      if (!founder()) return false; const d = FAM.dna;
      if (!d || d.castId === 'pc.founder') return no('already marked');
      if (d.castId) return no('another person');   /* someone else's authored DNA: never overwrite */
      d.castId = 'pc.founder'; d._v = (d._v || 1) + 1; api.fixed++; api.last = why;
      return true;
    } catch (e) { return no('error ' + (e && e.message)); }
  }
  /* Jessie, 16 Dec 2026: "Alvaro is showing up in creative, there should be an option to play as him but this shouldn't be
     happening". The founder marks (castId112, trueName112) and his DNA outlived the story into the next new game (famReset
     never cleared them, and a game started from the pad never rolled a fresh body), and keep() then re-marked him.
     A new game now starts as nobody in particular; the story casts him again after the start (newStory112, finishStart). */
  function fresh() { try { FAM.castId112 = null; FAM.trueName112 = null; if (FAM.dna && (FAM.dna.castId || FAM.dna.asFounder16)) FAM.dna = randomDNA(Math.random() < .5 ? 'f' : 'm'); api.reset = (api.reset || 0) + 1; } catch (e) { api.why = 'reset ' + (e && e.message); } }
  HH.on('startGame:before', function (m, cont) { if (m && !cont) fresh(); }, { id: 'alvaroKeep/new-game', owner: 'lead', order: 99002 });
  /* Creative: playing as him is a choice in the body tab; anyone else drops his marks (older Creative saves carry them) */
  function creative() {
    try { if (!isCreative() || typeof FAM === 'undefined' || !FAM.dna) return; const d = FAM.dna, spec = (typeof CAST_SPEC112 !== 'undefined' && CAST_SPEC112['pc.founder']) || {};
      if (d.asFounder16) { if (d.castId !== 'pc.founder') { d.castId = 'pc.founder'; d._v = (d._v || 1) + 1; } if (FAM.castId112 !== 'pc.founder') { FAM.castId112 = 'pc.founder'; FAM.trueName112 = spec.trueName || null; if (spec.name) FAM.me = spec.name; if (spec.age != null) FAM.age = spec.age; api.chosen = (api.chosen || 0) + 1; } return; }
      if (d.castId === 'pc.founder' || FAM.castId112 === 'pc.founder') { if (d.castId === 'pc.founder') { delete d.castId; d._v = (d._v || 1) + 1; } FAM.castId112 = null; FAM.trueName112 = null; api.stripped = (api.stripped || 0) + 1; }
    } catch (e) { api.why = 'creative ' + (e && e.message); } }
  function asHim(d) { const spec = CAST_SPEC112['pc.founder'] || {}, uid = d.uid, src = castDNA112('pc.founder', spec.sex || 'm', null); for (const k of Object.keys(d)) delete d[k]; Object.assign(d, JSON.parse(JSON.stringify(src)), { uid, castId: 'pc.founder', asFounder16: 1, _v: (Number(src._v) || 1) + 1 }); }
  HH.on('casRows:filter', function (Rw, tab) {
    try { if (tab !== 'body' || !isCreative() || typeof CAS === 'undefined' || !CAS.draft || !CAS.holder || CAS.holder.get() !== playerDNA()) return Rw; const d = CAS.draft, rows = Rw.slice();
      rows.unshift(d.asFounder16 ? rB('Your own body (stop playing as Álvaro)', () => { delete d.asFounder16; delete d.castId; d._v = (d._v || 1) + 1; }, 'body') : rB('Play as Álvaro, the founder', () => asHim(d), 'body'));
      return rows; } catch (e) { api.why = 'cas ' + (e && e.message); return Rw; } }, { id: 'alvaroKeep/cas', owner: 'lead', order: 60001, stage: 'casRows#customize1193' });   /* the body tab's host is private (043): name its stage or the row never shows (fix, 16 Dec) */
  api.keep = keep; api.founder = founder; api.fresh = fresh; api.creative = creative; api.asHim = asHim;
  HH.on('extLoad:after', function () { keep('load'); }, { id: 'alvaroKeep/load', owner: 'lead', order: 99000 });
  /* every second, from the game's own frame and from a timer (whichever runs) */
  let last = 0; const watch = why => { const t = performance.now(); if (t - last < 900) return; last = t; api.checks = (api.checks || 0) + 1; creative(); keep(why); };
  HH.on('tick:filter', function (r) { watch('frame'); return r; }, { id: 'alvaroKeep/frame', owner: 'lead', order: 99001 });
  setInterval(() => watch('timer'), 1000);
  window.ALVARO_KEEP = api; return api;
})();
