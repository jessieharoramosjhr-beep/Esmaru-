# Handoff: the four of the raid, and clothes nothing comes through (work sheet 80)

29 December 2026. Work branch `claude/tender-ramanujan-f7n1rm`; everything here is on `main`.

**Asked for.** Jessie: "Just push them to main as they are now, and then fix it"; "they either have to like fit, be baggy, or be tight, but never going through"; "All the undershirts that the women are wearing, take those off."

**Done**
- 1.14.60: Avela, Ralena's sister, her husband and the raider have their own models in Ralena's memory of the raid (`055zzz7b`, `055zzz6zb`, `055zzz7k`, `055zzzl`).
- 1.14.63: their clothes, and everybody else's of the same make, no longer let the body through; the Keilan women wear no undershirts. What was wrong and how it is held now: [CLOTHING.md](CLOTHING.md), "Clothes that nothing comes through".

- Found by looking at the pictures of that, and mended with it: Avela's and the husband's waistband stood out in front (a trunk outline of half rings, `limbs`); the raider's trousers hung partly on his pelvis (`tools/wear/onlegs.py`); in the memory the old bodies
  stood in for one to three pictures and the raider's was made while he rowed away (`known`, `outline`, `meet`).

- On the way: the shader book was brought up to date (left behind since 1.14.61); `tests/smoke.cjs` and `tests/wild-arrivals.cjs` know the sandbox by its new name; `tests/unseen-bodies.cjs` counts points that differ by more than one step.

**Decisions**
- The chest stays covered in every pose (Jessie, 24 December), so under a shawl worn alone lies a close piece of the shawl's own weave, with gussets at the armpits. Women without a shawl wear a narrow band. Under-18s keep the whole shift.
- Left as they were, for Jessie to say otherwise: Lina's and Aulinai's dresses, Lisuna, women in mixed or mainland dress.
- The leg rule comes before the cloth's own collisions. A version that had the last word after them tore the skirt into strips.

**Files.** `055zzz7c-cloth-look.js` (`limbs`, `roomy`, `outward`, `legsIn`, `clear`), `055zzz7d-dress.js` (`dressed`, `lighter`, `uSink16`, `BROWN`, `gusset`), `055zzzl-ralena-memory.js` (`NUMBER`, `meet`), `055zzzzzzx-unseen-bodies.js` (`outline`), `tools/wear/onlegs.py`.

**Tests.** `tests/clothes-through.cjs` (new), `tests/keilan-clothes.cjs`, `tests/raid-look.cjs` (waistbands, trouser legs), `tests/ralena-memory.cjs`, `tests/made-once.cjs` (own bodies from the first picture on). Switches for comparing: `?shirts=1`, `?legs=0`.

**Not done, not looked at**
- Climbing, swimming, riding, being carried and sleeping.
- A real phone.
- The sewn clothes (Gil, Mateo, Halen, the raider's) are still cut for one person each: work sheet 89. **Next step there:** bring `MADEWEAR16.carry` from `claude/serene-gauss-3elky8` to `main` and measure every set with `tests/clothes-through.cjs`.
