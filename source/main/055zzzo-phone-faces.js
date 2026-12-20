/* PHONEFACE16 · close faces on phones (Jessie, 20 Dec: "fix the scary iPhone faces").
   What was wrong: phone mode (051, S.phone1202) builds every person at crowd detail .48. At that detail the head uses
   the lowest face mesh (lod 3 in 010's head build), which drops the eye and mouth shapes. Up close, at Lisuna's supper,
   the guests then showed white slits and dots for eyes. Desktop builds people within 7 m at 1.3 (011 huPick, tier 0).
   What this does: on phones, the nearest few people inside tier 0 (closer than 7 m, at most CLOSE_MAX a frame) are
   built at 1.3 like desktop, through 051's own HU.singleActorDetail hatch. Everyone further away keeps the .48 crowd
   mesh. While a close body is being built (one build a frame, HU.builds), the crowd mesh stands in, so nobody blinks
   out. 051's mesh budget (36 meshes, 40 MB) still trims the cache, so memory stays bounded.
   Frame rules: no allocations per frame (a counter reset in flushHumans), no new shaders, no change off the phone. */
(function () {
  'use strict';
  const CLOSE = 1.3, CLOSE_MAX = 6;
  const on = () => S.phone1202 === true;
  let n = 0;
  const pick0 = huPick;
  huPick = function (dn, age, ok, eff, tier) {
    if (!on() || tier !== 0 || HU.singleActorDetail > 0 || n >= CLOSE_MAX) return pick0.apply(this, arguments);
    n++;
    const base = HU.res; HU.res = CLOSE; let ready;
    try { ready = HU.cache.has(huKey(dn, age, ok, eff)); } finally { HU.res = base; }
    if (ready || HU.builds < 1) { if (!ready) HU.builds++; HU.skipE = false; return CLOSE; }
    return pick0.apply(this, arguments);
  };
  const mesh0 = meshFor;
  meshFor = function () {
    if (!on() || HU.res !== CLOSE || HU.singleActorDetail > 0) return mesh0.apply(this, arguments);
    HU.singleActorDetail = CLOSE;
    try { return mesh0.apply(this, arguments); } finally { HU.singleActorDetail = 0; }
  };
  const flush0 = flushHumans;
  flushHumans = function () { try { return flush0.apply(this, arguments); } finally { n = 0; } };
  HH.phoneFaces16 = { CLOSE, CLOSE_MAX, closeKeys: () => [...HU.cache.keys()].filter(k => k.includes(':' + CLOSE + ':')).length };
})();
