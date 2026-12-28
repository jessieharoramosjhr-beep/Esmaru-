/* =====================================================================================================================
   055zzzzzzz6 SAMEBODY16: an islander's body is made once, not again for every change of clothes that changes nothing (HH.sameBody16).
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly." Work sheet 58, docs/PERFORMANCE.md.
   Why: a body is filed under who, which clothes (everyday, work, cold, sleep) and how finely. Whoever wears the island's own hide and rush
   (012, originalWearPerson) wears the same thing for all four: 012 puts it on whatever is asked for. So when night fell over the birthday
   supper everybody near went from "everyday" to "cold" and was made again, a stop of up to a tenth of a second each, for a body that is the same to the
   last number. [M] 15 islanders, four kinds of clothes: not one number differs. Settlers' bodies do differ and are left alone.
   What: for these people whatever is asked for is filed as everyday. What hangs on them, how they stand and what they do still knows the difference.
   Frame rules: one comparison a call, the question who it is only when it is not everyday. HH.sameBody16.on = false: as before.
   ===================================================================================================================== */
HH.sameBody16 = (() => {
  const api = { on: true }, plain = dn => { try { return api.on && !!dn && originalWearPerson(dn) && !dressContext83(dn); } catch (_) { return false; } };
  const mesh0 = meshFor; meshFor = function (dn, age, ok, eff) { return (ok !== 'everyday' || eff) && plain(dn) ? mesh0.call(this, dn, age, 'everyday', null) : mesh0.apply(this, arguments); };
  const pick0 = huPick; huPick = function (dn, age, ok, eff, tier) { return (ok !== 'everyday' || eff) && plain(dn) ? pick0.call(this, dn, age, 'everyday', null, tier) : pick0.apply(this, arguments); };
  const key0 = huKey; huKey = function (dn, age, ok, eff) { return (ok !== 'everyday' || eff) && plain(dn) ? key0.call(this, dn, age, 'everyday', null) : key0.apply(this, arguments); };
  return api;
})();
