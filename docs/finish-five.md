# Five gameplay handoffs · 26 Dec 2026

Branch `gameplay/finish-five` from `5dbb20a`. [Work sheet](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/docs/agent-workboard/docs/unfinished-work.md). Keep the other work on the movement and character branches separate.

## 03 · Story start
Isolated LANDING16, the 052 search fallback, stale heir selection cleanup and the node and controller tests from the movement branch. The normal ninety candidates stay first. The build and syntax check passed. Four known islands kept their original landing. Formerly failing seeds, damaged islands and controller save and reload checks in progress.

## 04 · Gil
The existing model and clothing were authored on the original skeleton. Use the matching body in both cast lists and update old Gil saves once. The measured shape module and export readiness guard come from 276a005. Only Gil gets a cast change here. The other six heads and outfits remain separate. Check with own-measures and gil.

## Joined checkpoint

- 03 passed all 17 every-landing scenarios, including 8 former failures and a forced exception. Browser setup initially hit a loopback permission error. The first controller run then timed out waiting for the island with phone and desktop rendering together. Retest serially with on-demand rendering.
- 04 passed own-measures including Gil’s joints, the old-save round trip and 28 unaffected characters. [Front and side](../qa/own-measures/gil.jpg) inspected. Full encounter still to check.
- 07 and 08 use the Mateo body, skin and clothing from b22acee with 13a93d0’s eyes and mouths. Shared shader conflicts use the join at 67fbce4. No Oswin, new crew heads or individual hand changes. Body, body hair and linen checks queued.
- 01 uses a447e8a’s hair and hank with both closet and hair hooks preserved. Camera moves toward the braid for the solo cut, turns Lisuna’s chin away and holds the pair in frame in portrait. Warmer rim and softer fill for the menu. Verify night, solo and phone pictures with PART=views and check losses and old saves.

## Rendering checks

Gil’s asset checks pass, including the clothes and body proportions. Mateo’s first lab session exceeded its 200 second readiness limit while drawing the idle scene. The lab tests now pause the loop before awaiting the remaining assets and report any loading error directly. The new face-light test checks controlled lighting and expression inputs. The production briefs use the source branch's original body contact sheet and three hair images. These are references for the review, separate from fresh test results.
