/* =====================================================================================================================
   055zzzzzp DOSE16 (HH.dose16): Pale flesh put into water or food.

   What: a vessel or a meal can be made to carry Pale flesh — wrung into a water jug, cut fine into a pot, cooked and
   handed over as a gift. Whoever swallows the first of it takes the Pale sickness by med71's own FLESH route, and then
   goes the whole way the sickness goes: a fever over days, death nineteen times in twenty, and a rising six hours after
   they die (PALEBITE16, 055zzzd). It is the same sickness. There is no second infection here.

   Why: Jessie, 24 Dec 2026, asked whether the sickness travels in water: "yes if it's put in water or food it's flesh
   so". That answer is what makes this small: the flesh route already exists in med71, so nothing new has to be
   invented, and a Pale body lying in the river still infects nobody — only swallowing the flesh does.
   And: "only one person ingest it and turns (canon)". So a dosed thing infects exactly ONE person, the first to take
   it, and is spent. That is the cap on the whole mission, and it is why the choice of vessel is the choice of victim.

   Turning is still dying (Jessie, 18 Dec: "When you turn pale, that means that you did die"), so nobody here changes
   while they are alive: they sicken, they die, and then they come home hungry.

   What this module is NOT: it is not the mission. The Hungry Men (docs/scripts/lisuna/open/the-hungry-men/) is the
   scene that calls `mark` and decides which vessel is reachable on which day; this is only the mechanic under it, so
   the mission can be built on top without a parallel system.

   Hooks: med71's people, courses and events (011); PALEBITE16's fever, odds and rising (055zzzd); COOK16's own
   `palemeat16` and the player's dose (055zzm), which is untouched — a player who eats it themselves goes through
   COOK16 exactly as before.
   Frame rules: one 2 s poll shared with nothing, no allocation in it; the marks are a short fixed list.
   Save: dose16 {marks:[...]} through extSave/extLoad (optional; an old save has none and loads).
   Test: tests/pole-and-flesh.cjs.
   ===================================================================================================================== */
const DOSE16 = (() => {
  const MAX = 6;                      /* how many dosed things can be standing in the world at once */
  const ST = { marked: 0, taken: 0, refused: 0, err: '' };
  const api = {};

  /* In the module, carried in the save by the hooks below. `story` is not a global here - every one is a
     function-local - so the old `story.dose16` threw and the catch hid it. Found by playing it on the pad. */
  const REC = { marks: [] };
  const rec = () => REC;
  const err = (x, where) => { ST.err = where + ': ' + String(x && x.message || x); };
  const D = () => { try { return typeof ensureMedical71 === 'function' ? ensureMedical71() : null; } catch (_) { return null; } };

  /* ---------- marking a thing ---------- */
  /* what:  'jug' (the water party's jug on the spring path, 055zzzt), 'pot' (a camp fire's pot at night),
             'bowl' (a cooked portion handed over at the landing, 055zzzzd's trade).
     o.src: the id of the dead Pale One the flesh came from, if it is known (COOK16's cutPale). Optional: the sickness
            does not need a named source to be the sickness, and a feral one in a cave has no record of its own.
     o.cooked: seared or cooked through. Cooked through burns it out and infects nobody — that is COOK16's rule and it
            holds here, so a mission that cooks it properly poisons no one, which is the point of "not fully lol". */
  api.mark = function (what, o) {
    try {
      o = o || {}; if (!what) return false;
      if (o.cooked && !o.seared) { ST.refused++; return false; }       /* cooked through: the fire burned it out */
      const R = rec(); if (R.marks.length >= MAX) R.marks.shift();
      R.marks.push({ what: String(what), src: o.src ?? null, from: o.from || null, x: o.x ?? P.x, z: o.z ?? P.z,
        day: typeof dayCount === 'number' ? dayCount : 0, at: (typeof now71 === 'function' ? now71() : 0),
        dose: o.seared ? .6 : 1, taken: false, by: null });
      ST.marked++;
      try { event71('dose16', { what: String(what), source: o.src ?? 0, where: { x: o.x ?? P.x, z: o.z ?? P.z } }); } catch (_) {}
      return true;
    } catch (x) { err(x, 'mark'); return false; }
  };

  api.marked = function (what) { try { return rec().marks.some(m => m.what === what && !m.taken); } catch (_) { return false; } };
  api.clear = function (what) { try { const R = rec(); R.marks = R.marks.filter(m => m.what !== what); return true; } catch (x) { err(x, 'clear'); return false; } };

  /* ---------- swallowed is faster than bitten ---------- */
  /* Jessie, 24 Dec 2026: "yes ingestion is faster than a bite." A bite puts a trace of it into a wound; a mouthful puts
     the whole of it straight into the gut, so the course runs in hours where a bitten man's runs in days.
     For reference, med71's own numbers for a villager are 24 h of incubation and 72 h of symptoms: four days.

       raw, wrung into a jug      dose 1     4 h + 12 h   \u2248 16 h   dosed at breakfast, dead by dark
       seared, red at the bone    dose 0.6   7 h + 20 h   \u2248 27 h   a day and a bit

     So the door changes the tempo as well as the man: the jug kills fastest, the half-cooked bowl takes a day longer,
     and either way he is up and walking within six hours of dying (rise72). Nothing else changes \u2014 the same stages,
     the same lines, the same nineteen in twenty. It is the same sickness in a hurry.
     The player is left out of this on purpose: their own course is med71's and PALEBITE16's, including Jessie's
     23 Nov story rule, and a player who eats it themselves goes through COOK16 (see playerTaste below). */
  const FAST = Object.freeze({ incubation: 4, symptoms: 12 });
  api.FAST = FAST;
  if (typeof courseTimes72 === 'function') {
    const old = courseTimes72;
    courseTimes72 = function (q) {
      try {
        if (q && q.course && q.course.route === 'flesh' && q.dose16 && q.id !== id71(P)) {
          const d = Math.max(.2, Math.min(1, q.dose16.dose || 1));
          return { incubation: FAST.incubation / d, symptoms: FAST.symptoms / d };
        }
      } catch (x) { err(x, 'times'); }
      return old.apply(this, arguments);
    };
  }

  /* ---------- who actually puts it in their mouth ---------- */
  /* Jessie, 24 Dec 2026, asked whether the intel she gathered should decide whether she gets the man she aimed at:
     "Yes the intel she picks up". So the plan holds or falls apart, which is the same grammar as the Day 3 attempt
     (docs/plans/LISUNA-OPEN-DAYS.md): watching the men is what buys the aim, not the poisoning.

     One piece of intel per door, each earned by the shadowing she already does — who drinks first on the spring path,
     who eats first at the landing, who takes the pot first at the camp. With it, the man she aimed at takes it. Without
     it she is guessing, and the roster decides: Diego hands the bowl to Arkaitz, the wrong man lifts the jug. */
  api.INTEL = { jug: 'drinksFirst', bowl: 'eatsFirst', pot: 'potFirst' };
  api.knows = function (what) {
    /* prep16 is kept on the shore record (055zzzzo writes it there as `story.prep16` on a local that is copied back
       from `shore()?.lisuna`), so that is where it is read from, not from a `story` global that does not exist. */
    try {
      const k = api.INTEL[what]; if (!k) return false;
      const s = HH.shore18 && HH.shore18.state && HH.shore18.state();
      const pr = s && s.lisuna && s.lisuna.prep16;
      return !!(pr && pr.intel && pr.intel[k]);
    } catch (_) { return false; }
  };
  /* roster: everyone who could reach this vessel, in the order the scene would have them reach it.
     aimed: the one she meant. Returns whoever actually takes the first mouthful, or null for an empty roster. */
  api.whoTakes = function (what, roster, aimed) {
    try {
      const L = (roster || []).filter(e => e && !e.dead);
      if (!L.length) return null;
      if (aimed && api.knows(what) && L.indexOf(aimed) >= 0) return aimed;
      const r = (typeof random71 === 'function' ? random71() : Math.random());
      return L[Math.min(L.length - 1, Math.floor(r * L.length))];
    } catch (x) { err(x, 'whoTakes'); return null; }
  };

  /* ---------- somebody swallows it ---------- */
  /* Called by the scene when a named person drinks from the jug or eats from the pot. Returns the mark it spent, or
     null. The first mouthful takes all of it: one person, and the thing is clean afterwards. */
  api.taste = function (e, what) {
    try {
      const R = rec(), i = R.marks.findIndex(m => m.what === what && !m.taken);
      if (i < 0 || !e || e.dead) return null;
      const m = R.marks[i];
      if (!course(e, m)) return null;
      m.taken = true; m.by = (typeof id71 === 'function' ? id71(e) : null); ST.taken++;
      R.marks.splice(i, 1);
      return m;
    } catch (x) { err(x, 'taste'); return null; }
  };

  /* The course itself, by the flesh route. Mirrors PALEBITE16.bite, which is the same sickness arriving another way:
     the immune shrug it off (med71's 30% at landfall), a bearer cannot take it, and someone already ill stays ill. */
  function course(e, m) {
    try {
      const d = D(); if (!d) return false;
      const q = typeof record71 === 'function' ? record71(e) : null;
      if (!q || !q.alive || q.course || q.role === 'immune' || q.role === 'pale' || q.role === 'hybrid') return false;
      if (typeof adult71 === 'function' && !adult71(e)) return false;
      q.course = { stage: 'incubating', elapsed: 0, exposedAt: now71(), lastAt: now71(), careUntil: 0, route: 'flesh',
        source: 'Ate the flesh of a Pale One' };
      q.dose16 = { what: m.what, from: m.from || null, dose: m.dose || 1, day: typeof dayCount === 'number' ? dayCount : 0, at: now71() };
      try { event71('established', { person: q.id, source: m.src ?? 0, route: 'flesh', witnesses: (typeof visibleWitnesses71 === 'function' ? visibleWitnesses71(e) : []) }); } catch (_) {}
      return true;
    } catch (x) { err(x, 'course'); return false; }
  }

  /* ---------- who took it, for the scene and the handoff ---------- */
  api.eaten = function (e) { try { const q = record71(e); return (q && q.dose16) || null; } catch (_) { return null; } };

  /* ---------- the player, if they drink their own work ---------- */
  /* COOK16 already owns what Pale flesh does to the player (`paleDose`, 055zzm). This only sends it there, so there is
     one rule for the player and not two. */
  api.playerTaste = function (what) {
    try {
      const R = rec(), i = R.marks.findIndex(m => m.what === what && !m.taken);
      if (i < 0) return false; const m = R.marks[i];
      R.marks.splice(i, 1); ST.taken++;
      if (typeof SURV63 !== 'undefined' && mode === 'survival' && !SURV63.pending && !SURV63.restoring)
        SURV63.infection = Math.min(100, (SURV63.infection || 0) + (m.dose < 1 ? 12 : 24));
      try { toast('dose16', 'Something cold goes down with it. You knew what was in it.', 5000); } catch (_) {}
      return true;
    } catch (x) { err(x, 'playerTaste'); return false; }
  };

  /* ---------- the marks do not last for ever ---------- */
  /* Water is tipped out, a pot is scoured, meat goes off. Three days and a mark nobody took is gone [G]. */
  let acc = 0;
  HH.on('tick:filter', function (r, dt) {
    try {
      if (!running || paused || inMenu) return r;
      acc += dt || 0; if (acc < 2) return r; acc = 0;
      const R = rec(); if (!R.marks.length) return r;
      const day = typeof dayCount === 'number' ? dayCount : 0;
      for (let i = R.marks.length - 1; i >= 0; i--) if (day - R.marks[i].day > 3) R.marks.splice(i, 1);
    } catch (x) { err(x, 'tick'); }
    return r;
  }, { id: 'lead/dose16:tick', owner: 'lead', order: 99503 });

  /* ---------- save ---------- */
  HH.on('extSave:filter', function (d) { try { const R = rec(); if (R.marks.length) d.dose16 = { marks: R.marks.slice(0, MAX) }; } catch (_) {} return d; }, { id: 'lead/dose16:save', owner: 'lead', order: 99504 });
  HH.on('extLoad:after', function (d) { try { const R = rec(); R.marks = (d && d.dose16 && Array.isArray(d.dose16.marks) ? d.dose16.marks : []).slice(0, MAX); } catch (_) {} }, { id: 'lead/dose16:load', owner: 'lead', order: 99505 });
  HH.on('startGame:before', function () { try { const R = rec(); R.marks = []; } catch (_) {} }, { id: 'lead/dose16:reset', owner: 'lead', order: 99506 });

  api.ST = ST; api.state = () => Object.assign({}, ST, { marks: rec().marks.length });
  return api;
})();
window.DOSE16 = DOSE16;
HH.dose16 = DOSE16;
