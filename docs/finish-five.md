# Five gameplay handoffs · 26 Dec 2026

[Tracker](unfinished-work.md) · Branch `gameplay/finish-five`, merged with `main` at `28edfbed`. Keep the other work on the movement and character branches separate.

## 03 · Story start
Isolated LANDING16, the 052 search fallback, stale heir selection cleanup and the node and controller tests from the movement branch. The normal ninety candidates stay first. The build and syntax check passed. Four known islands kept their original landing. Formerly failing seeds, damaged islands and controller save and reload checks in progress.

## 04 · Gil’s skeleton

[S] The [measurements handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/quirky-shannon-679xsr/handoff/2026-12-26/crew/REPORT-measures.md) traces the mismatch to a race in tools/people/dump.cjs. Gil was exported before the supplied body loaded. His clothes and mesh agree with each other. The live skeleton was longer in the leg.

[G] The original mesh sets the target. Only Gil gets the corrected build in game/story/cast.json and the embedded copy in 029. OWNSIZE16 migrates the measurements in existing saves once. The exporter now waits for both models. Other crew models stay separate.

26 Dec · Live on main. The integrated build passed tests/own-measures.cjs. Leg, trunk and thigh match at 0.9601, 0.4146 and 0.4255 m. The old-save round trip passed and all 28 controls stayed unchanged. [Front and side](../qa/own-measures/gil.jpg). The isolated release passed build, syntax and ONLY=files node tests/gil.cjs. Full encounter replay is a separate check.

## Joined checkpoint

- 03 passed all 17 every-landing scenarios, including 8 former failures and a forced exception. Browser setup initially hit a loopback permission error. The first controller run then timed out waiting for the island with phone and desktop rendering together. Retest serially with on-demand rendering.
- 04 is live on main. This branch keeps that Gil work after the merge.
- 07 and 08 use the Mateo body, skin and clothing from b22acee with 13a93d0’s eyes and mouths. Shared shader conflicts use the join at 67fbce4. No Oswin, new crew heads or individual hand changes. Body, body hair and linen checks queued.
- 01 uses a447e8a’s hair and hank with both closet and hair hooks preserved. Camera moves toward the braid for the solo cut, turns Lisuna’s chin away and holds the pair in frame in portrait. Warmer rim and softer fill for the menu. Verify night, solo and phone pictures with PART=views and check losses and old saves.

## Rendering checks

Gil’s asset checks pass, including the clothes and body proportions. Mateo’s first lab session exceeded its 200 second readiness limit while drawing the idle scene. The lab tests now pause the loop before awaiting the remaining assets and report any loading error directly. The new face-light test checks controlled lighting and expression inputs. The production briefs use the source branch's original body contact sheet and three hair images. These are references for the review, separate from fresh test results.
