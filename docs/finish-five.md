# Five gameplay handoffs

[Tracker](unfinished-work.md) · [Integration branch](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/finish-five)

## 03 · Story start

Isolated LANDING16, the 052 search fallback, stale heir selection cleanup and the node and controller tests from the movement branch. The normal ninety candidates stay first. If none of them works, the search widens before the camp rules are relaxed, and a last start that cannot fail still wakes Lisuna.

26 Dec · On this landing branch, from current `main`, `python3 build.py --release 1.14.12` and `node --check game/hollow-hearth.js` passed. `node tests/don-alvaro-retopo.cjs` and `node tests/pet-rigs.cjs` passed. `node tests/every-landing.cjs` passed all 17 scenarios in 70 s. Serial `node tests/story-start.cjs` kept Lisuna after B on the film, after Continue, and after a phone tap on seed 292410118. `node tests/smoke.cjs` opened The Story and Empty Sandbox; the title hides The Dark Path, The Heir’s Time and A Life on the Island. Pictures: `qa/story-start/`. Tasks 07, 08 and 01 stay on the integration branch.

27 Dec · Integrated [PR 13](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/13) over the new burial and tide changes. The local controller run on the earlier combined build timed out after Continue. Both the isolated landing branch and the second integration run recorded a pass, including phone seed 292410118. [Controller](../qa/story-start/2-b-skips-the-film.jpg) · [Continue](../qa/story-start/3-continue.jpg) · [Phone](../qa/story-start/4-touch.jpg). The updated 1.14.12 build passed syntax, retopology, pet rigs and all 17 landing scenarios.

## 07 · Mateo’s body, linen and body hair

Isolated from `gameplay/finish-five` onto current `main`. Kept main’s `055zzz7-lisuna-body.js`. Left eyes-and-mouths checks and the mourning haircut on the integration branch. The coat’s outer cap now rides the upper arm when the arms go straight up, and the shaded underside of that cap is reckoned in front of the doublet.

27 Dec · On this landing branch, `node tests/mateo-body.cjs` passed, including washing with the wrists 1.8 to 2.5 cm off the skin. `node tests/body-hair.cjs` passed: roots sit on the skin as he is, fat and starved (0.0 mm). `node tests/mateo-linen.cjs` passed in the lab and at the river. `ROWS=8 node tests/mateo-model.cjs lab` found 0.00 % red through the side of the coat. `node tests/dragon-tree.cjs` passed; three screenshots timed out in software drawing. Close-ups with the arms straight up: `qa/mateo/coat-up-side.jpg`, `qa/mateo/coat-up-under.jpg`, `qa/mateo/coat-up-front.jpg`. `python3 build.py --release 1.14.13` and `node --check game/hollow-hearth.js` passed. `node tests/don-alvaro-retopo.cjs` and `node tests/pet-rigs.cjs` passed. `node tests/smoke.cjs` opened The Story and Empty Sandbox. `tools/play/smoke.cjs` is not in the repository. Tasks 08 and 01 stay unfinished.

## 04 · Gil’s skeleton

[S] The [measurements handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/quirky-shannon-679xsr/handoff/2026-12-26/crew/REPORT-measures.md) traces the mismatch to a race in tools/people/dump.cjs. Gil was exported before the supplied body loaded. His clothes and mesh agree with each other. The live skeleton was longer in the leg.

[G] The original mesh sets the target. Only Gil gets the corrected build in game/story/cast.json and the embedded copy in 029. OWNSIZE16 migrates the measurements in existing saves once. The exporter now waits for both models. Other crew models stay separate.

26 Dec · The integrated build passed tests/own-measures.cjs. Leg, trunk and thigh match at 0.9601, 0.4146 and 0.4255 m. The old-save round trip passed and all 28 controls stayed unchanged. [Front and side](../qa/own-measures/gil.jpg). The isolated release passed build, syntax and ONLY=files node tests/gil.cjs. Full encounter replay is a separate check.
