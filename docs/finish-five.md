# Five gameplay handoffs

[Tracker](unfinished-work.md) · [Original integration branch](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/finish-five)

## 03 · Story start

Isolated LANDING16, the 052 search fallback, stale heir selection cleanup and the node and controller tests from the movement branch. The normal ninety candidates stay first. If none of them works, the search widens before the camp rules are relaxed, and a last start that cannot fail still wakes Lisuna.

26 Dec · On this landing branch, from current `main`, `python3 build.py --release 1.14.12` and `node --check game/hollow-hearth.js` passed. `node tests/don-alvaro-retopo.cjs` and `node tests/pet-rigs.cjs` passed. `node tests/every-landing.cjs` passed all 17 scenarios in 70 s. Serial `node tests/story-start.cjs` kept Lisuna after B on the film, after Continue, and after a phone tap on seed 292410118. `node tests/smoke.cjs` opened The Story and Empty Sandbox; the title hides The Dark Path, The Heir’s Time and A Life on the Island. Pictures: `qa/story-start/`.

27 Dec · Integrated [PR 13](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/13) over the new burial and tide changes. The local controller run on the earlier combined build timed out after Continue. Both the isolated landing branch and the second integration run recorded a pass, including phone seed 292410118. [Controller](../qa/story-start/2-b-skips-the-film.jpg) · [Continue](../qa/story-start/3-continue.jpg) · [Phone](../qa/story-start/4-touch.jpg). The updated 1.14.12 build passed syntax, retopology, pet rigs and all 17 landing scenarios.

## 07 · Mateo’s body, linen and body hair

Isolated from `gameplay/finish-five` onto current `main`. Kept main’s `055zzz7-lisuna-body.js`. Left eyes-and-mouths checks and the mourning haircut on the integration branch. The coat’s outer cap now rides the upper arm when the arms go straight up, and the shaded underside of that cap is reckoned in front of the doublet.

27 Dec · On this landing branch, `node tests/mateo-body.cjs` passed, including washing with the wrists 1.8 to 2.5 cm off the skin. `node tests/body-hair.cjs` passed: roots sit on the skin as he is, fat and starved (0.0 mm). `node tests/mateo-linen.cjs` passed in the lab and at the river. `ROWS=8 node tests/mateo-model.cjs lab` found 0.00 % red through the side of the coat. `node tests/dragon-tree.cjs` passed; three screenshots timed out in software drawing. Close-ups with the arms straight up: `qa/mateo/coat-up-side.jpg`, `qa/mateo/coat-up-under.jpg`, `qa/mateo/coat-up-front.jpg`. `python3 build.py --release 1.14.13` and `node --check game/hollow-hearth.js` passed. `node tests/don-alvaro-retopo.cjs` and `node tests/pet-rigs.cjs` passed. `node tests/smoke.cjs` opened The Story and Empty Sandbox. `tools/play/smoke.cjs` is not in the repository. Tasks 08 and 01 stay unfinished.

## 04 · Gil’s skeleton

[S] The [measurements handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/quirky-shannon-679xsr/handoff/2026-12-26/crew/REPORT-measures.md) traces the mismatch to a race in tools/people/dump.cjs. Gil was exported before the supplied body loaded. His clothes and mesh agree with each other. The live skeleton was longer in the leg.

[G] The original mesh sets the target. Only Gil gets the corrected build in game/story/cast.json and the embedded copy in 029. OWNSIZE16 migrates the measurements in existing saves once. The exporter now waits for both models. Other crew models stay separate.

26 Dec · The integrated build passed tests/own-measures.cjs. Leg, trunk and thigh match at 0.9601, 0.4146 and 0.4255 m. The old-save round trip passed and all 28 controls stayed unchanged. [Front and side](../qa/own-measures/gil.jpg). The isolated release passed build, syntax and ONLY=files node tests/gil.cjs. Full encounter replay is a separate check.

## 07 · Mateo’s body, linen and body hair

27 Dec · [Live on main](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/eb54241a0a30abcbaef4a0ecaee1f978a741fbfe) · [Codex handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/caf1876f/docs/unfinished-work.md). This release isolates the body work in `b22acee` and the lab and wardrobe test fixes from `b5c2b5fd`. The newer burial, lift and tide code remains in place, including Lisuna’s first-person arms. Work on eyes, mouths and haircuts stays on [PR 12](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/12).

[G] Compare the [body concept](concepts/mateo/body-sheet.png) with the new in-game [Mateo](../qa/model-sheets/Mateo-model-sheet.png) and [Lisuna](../qa/model-sheets/Lisuna-model-sheet.png) sheets. The plates use the runtime meshes, textures and neutral idle animations. [Capture instructions](production/characters.md). The shoulders remain joined at full reach. With the arms straight up the coat’s outer cap rides the upper arm, and the shaded underside of that cap stays in front of the doublet (`qa/mateo/coat-up-side.jpg`, `qa/mateo/coat-up-under.jpg`).

- **Earlier integration checks** passed Mateo’s body, hair roots against the skin triangles, wet linen, the river, the sleeve and the dragon tree. [Body](../qa/mateo/body.jpg) · [Body hair](../qa/mateo/body-hair.jpg) · [Sleeves](../qa/mateo/lab-8.jpg) · [Linen](../qa/mateo/linen.jpg) · [River](../qa/mateo/linen-river.jpg) · [Lighting](../qa/mateo/night-fire.jpg).
- **Isolated 1.14.13** passed the build, syntax, founder fit and pet rig checks. The mesh and both clothing buffers have valid ranges. The body has 45,596 triangles close up and 25,500 on a phone. The studio run captured eight images of each lead, confirmed Mateo’s linen and reported no drawing or page errors. Phone counts describe geometry and do not measure speed on a physical phone.
- **Controller check**. The shared arrival test now waits for the first matching choice on the sisters panel, then chooses the answer by label. The three buttons used to make the panel wait ambiguous. The first replay reached the island, passed the near and far geometry and shadow checks, then hit two screenshot timeouts. A timeout string reached the strip count. The retry used `TREE_SHOTS=1 node tests/dragon-tree.cjs` with seed 905357006. All ten checks passed, including 43 offering strips inside the crown and no page errors. [Vale](../qa/dragon-tree/1-from-the-vale.png) · [Crown](../qa/dragon-tree/2-under-the-crown.png) · [Distant view](../qa/dragon-tree/3-far.png). Trees in the foreground obscure the last view. The test verifies that the lower-detail model loaded and cast the shadow.

### Controller regression results · 27 Dec

On release `eb54241a`, Chromium with software graphics, virtual Xbox pad and island seed `905357006`, all four final runs reported no page errors. These checks used on-demand frames locally and do not measure device performance.

| Check | Passed | What was verified |
|---|---:|---|
| Story | 18 | Canoe supplies, route choice, saved answer and title. The final title screenshot timed out after its assertion passed. |
| Smooth frame | 13 | Resolution scaling, simulation steps, interpolation and phone settings. The initial shadow counters were invalid before rendering. After drawing the first live frame, the phone probe drew one shadow and skipped the next. |
| Eagle Eye | 19 | Enemy and animal markers, distances, arrows, plants, trail, experience and save data. The initial run skipped the camera updates. The retry explicitly drew a frame after each test camera move before checking screen positions. |
| Dragon tree | 10 | Near and far geometry, shadow, crown, offering positions and drawing. |

For ordinary hardware run the standard tests in `tests/` one at a time. The software runs used the same assertions with rendering requested before each screenshot. For the tree, `TREE_SHOTS=1` enables this mode in the repository. The other three used local test instrumentation.

## Notes for the remaining PR 12 work

On the earlier joined build, the camera checks passed through the last stroke in portrait. The hair save test restored the cut, preserved the length through a round trip and handled the old styles. After removing all four new save fields, the last Continue timed out waiting for Lisuna. Check the world picker and the old-save load in `tests/hair-length.cjs` before closing 01. The lighting lab needs the inverse view matrix set on the lead shaders before checking 08.
