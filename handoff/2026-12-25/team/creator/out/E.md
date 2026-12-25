# E: the screen and the ring (CREATOR16, `055zzz7h-creator.js`)

## Files
- `source/main/055zzz7h-creator.js` (mine alone; wraps `renderCAS`, `casPad`, `casClose`, `postLvl`, `LEADSKIN16.reach`, edits nobody)
- `tests/creator-pad.cjs`, `tests/creator-touch.cjs`, `tests/creator/kit.cjs` (what both share), `tests/creator/stand-in.js` (a plain clay drawer in place of MADEDRAW16; `REAL=1` uses the real one), `tests/creator/sim.cjs` (`SIM=1`: the same tests in node without a browser, some seconds; `SIMGL=1`: also the picture behind the words on a real GL in node; needs `npm i jsdom gl jpeg-js`, not part of the repo)

## Row for source/main/INDEX.md
| `055zzz7h-creator.js` | 857 | CREATOR16: the screen where an heir gets a face. Opens in a basin of water (This is me / Stir the water / Change something). Eleven parts, each with a row of photos of that feature and, under them, plain sliders ("narrower ... wider"); a ring beside the face pulls the same shapes, front and side meaning different things. No limits, one side, small parts, undo in words, before, kept faces, code, draft. Pad, finger, mouse, keys. `CREATOR16.open({dna, age, lines, recipe, parents, pages, ...}) -> {done, dna, name}`; other pages come in through `CREATOR16.page()` (055zzz7i). Needs MADE16 (7f) and MADEDRAW16 (7g). Behind `S.made16 !== false`; nothing opens it but HEIRFACE16 (7j). `?creatortimes` shows the times on the screen. |

## Text for docs/HEIR-CREATOR.md: "The screen, the ring and the sliders"
What it does: (see the header of the module.)
Controls: PLAN.md section 6, with these differences since Jessie's answers of 25 Dec 01:46 to 01:53 UTC:
- Photos AND sliders are on the Face page at once. A slider shows what less and what more of it is in words and one number; drag anywhere in the row sideways (nothing jumps), tap the left or right half for one step, D-pad or arrows left and right, A puts it back to the photo. The ring moves the same sliders, the sliders move the same points.
- "No limits" lies beside the ring's three verbs and is saved in the recipe (`free:1`). Switched back, what was made stays, and each end only lets it come home.
- A shape that goes forward or back turns the head to the side by itself when you take its slider, unless you turned it yourself in the last four seconds.
- Nothing picked by hand is ever nudged, and nothing is said about likeness.
Sources and choices:
- [S] The Sims 4 (official posts and players' reports, `sims.md` 1): a part is pulled, front and side views mean different things, each part has a row of thumbnails, detail edit is a mode of its own. Players' complaint: another thumbnail throws the shaping away. Here it stays.
- [S] US 10,275,947 B2 (Electronic Arts) claims choosing a part by a cursor on the figure, by zoom, and then dragging the figure. [G] our reading, no lawyer has looked: there is no cursor on the face, a part is chosen by stepping, by name or by its marker, zoom never chooses, small parts is a button, and what is dragged is a ring that stands beside the face.
- [S] Ward, Ward, Fried, Paskhover 2018, "Nasal Distortion in Short-Distance Photographs: The Selfie Effect" (JAMA Facial Plastic Surgery, https://pmc.ncbi.nlm.nih.gov/articles/PMC5876805), a calculated model: from 12 inches the base of a nose looks about 30 % wider, from 5 feet it is hardly changed. So the lens stands 1.4 m away and going nearer narrows it.
- [S] WCAG 2.2, 2.5.8: targets of at least 24 px; [G] 44 px on touch. 2.5.7: everything a drag does can also be done by single presses.
- [G] speeds: the whole range of a shape in 1.6 s at the edge of the stick, speed grows with the square; 30 steps a second while pulling; tries on after 90 ms on a photo; steps on a slider join into one undo until half a second passes.
