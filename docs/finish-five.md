# Five gameplay handoffs · 26 Dec 2026

[Tracker](unfinished-work.md) · Branch `gameplay/finish-five`, merged with `main` at `b67f0578`. Keep the other work on the movement and character branches separate.

## 03 · Story start
Isolated LANDING16, the 052 search fallback, stale heir selection cleanup and the node and controller tests from the movement branch. The normal ninety candidates stay first. After the merge with main, `python3 build.py` and `node --check game/hollow-hearth.js` passed.

26 Dec · `node tests/every-landing.cjs` passed all 17 scenarios in 72 s: four known islands kept their landing, eight formerly failing seeds woke Lisuna, four spoiled islands fell through camp, coast, level and bare, and a forced exception still woke her. `node tests/story-start.cjs` then ran serially with on-demand rendering: B on the film left Lisuna awake, Continue after close and reopen kept her, and a phone tap on seed 292410118 (an island the old rule gave up) woke her as well. Pictures: `qa/story-start/`. Not live on main.

## 07 · Mateo’s body, linen and body hair
Independent review on this branch after the merge. `python3 build.py` joined 306 source files and `node --check game/hollow-hearth.js` passed.

26 Dec · `node tests/mateo-body.cjs` passed: 45,596 triangles close up, 25,500 on a phone, ten shoulder joints, raised arms, washing and the three body states. `node tests/body-hair.cjs` first failed the fat sculpt because the root check measured the nearest skin point, not the skin itself; the check now measures the triangle under the root. The rerun passed: roots sit on the skin as he is, fat and starved (0.0 mm), a phone draws 8,623 hairs where a computer draws 19,144, and the first-person cuff still hides the hair under a sleeve. `node tests/mateo-linen.cjs` passed in the lab and at the river: wet linen lets the thigh through from 68 to 78 % of the picture and nowhere else, and soaked cloth darkens from 107 to 79. `ROWS=8 node tests/mateo-model.cjs lab` found 0.00 % red through the side of the coat with an arm lifted and when reaching. `node tests/dragon-tree.cjs` timed out once on the sisters question, then passed on the rerun: the scan loaded, 43 offering strips stayed in the crown, and there were no page errors. Two of its screenshots timed out in software drawing; the far picture is `qa/dragon-tree/3-far.png`.

Looked at: raised arms to 180°, hanging, climbing and the axe keep the shoulder and armpit closed (`qa/mateo/body.jpg`). Body hair follows fat, hunger, wet skin and the phone count (`qa/mateo/body-hair.jpg`). Linen stays on through squat, sit and swim, and the river wash keeps the breeches (`qa/mateo/linen.jpg`, `qa/mateo/linen-river.jpg`). Night keeps brown skin and dark hair; firelight warms the lit side of skin, linen and the day clothes (`qa/mateo/night-fire.jpg`). The first night sheet was a silhouette because the lab never set the world’s inverse view, so the fire could not find him; the sheet was taken again with that view in place.

Still known, and left for later clothing work: close up, a few dark red flecks of the doublet can sit on the shaded underside of the coat sleeve, and the coat armholes crumple with the arms right up. Not live on main.

## 04 · Gil’s skeleton

[S] The [measurements handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/quirky-shannon-679xsr/handoff/2026-12-26/crew/REPORT-measures.md) traces the mismatch to a race in tools/people/dump.cjs. Gil was exported before the supplied body loaded. His clothes and mesh agree with each other. The live skeleton was longer in the leg.

[G] The original mesh sets the target. Only Gil gets the corrected build in game/story/cast.json and the embedded copy in 029. OWNSIZE16 migrates the measurements in existing saves once. The exporter now waits for both models. Other crew models stay separate.

26 Dec · Live on main. The integrated build passed tests/own-measures.cjs. Leg, trunk and thigh match at 0.9601, 0.4146 and 0.4255 m. The old-save round trip passed and all 28 controls stayed unchanged. [Front and side](../qa/own-measures/gil.jpg). The isolated release passed build, syntax and ONLY=files node tests/gil.cjs. Full encounter replay is a separate check.

## Joined checkpoint

- 03 passed every-landing and the serial story-start run, including phone start, save and reload.
- 04 is live on main. This branch keeps that Gil work after the merge.
- 07 passed the body, body-hair, linen, phone, sleeve and dragon-tree checks, and the night and fire sheet. 08 still needs the eyes and mouths. Shared shader conflicts use the join at 67fbce4. No Oswin, new crew heads or individual hand changes.
- 01 uses a447e8a’s hair and hank with both closet and hair hooks preserved. Camera moves toward the braid for the solo cut, turns Lisuna’s chin away and holds the pair in frame in portrait. Warmer rim and softer fill for the menu. Verify night, solo and phone pictures with PART=views and check losses and old saves.

## Rendering checks

Gil’s asset checks pass, including the clothes and body proportions. Mateo’s first lab session exceeded its 200 second readiness limit while drawing the idle scene. The lab tests now pause the loop before awaiting the remaining assets and report any loading error directly. The new face-light test checks controlled lighting and expression inputs. The production briefs use the source branch's original body contact sheet and three hair images. These are references for the review, separate from fresh test results.
