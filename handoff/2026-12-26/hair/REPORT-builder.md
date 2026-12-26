## done
All four parts of the brief are built, and the docs are written. Nothing is committed, staged, pushed or stashed. The lines, the rules and the save are unchanged.

1. The handful of hair: it hangs from her nape over the left shoulder, is gripped by her left fist, sags to the other person's fist, and the last of it hangs from there. Both fists close on it. Cut alone, it hangs from her own fist. It parts from one side under the blade, cut hairs fall, and when it gives the free part drops. Between two people the slack opens into separate locks.
2. The same hair lies in her lap, in her hand at the stones, beside a body, on the ground and on the branch. The lap camera is closer.
3. "My hair" has its own close camera: head and shoulders, or as far as the style hangs. It turns with the right stick or a finger, and her face stays clear of the words, on upright phones too.
4. The grey: dark hair now reads dark brown at noon, dusk, night and in the cut, for everybody with dark hair on their head. White and grey heads (Ralena, Willa, Soren) and beards keep the old light.

Also mended: the thong at the end of the pinned braid stood off it like wire and now bends with it.
## how
New module source/main/055zzz7u-hank.js (global HANK16). A rope is worked on a fixed step with gravity, length, her skin, the ground and both fists. It is drawn after the actors as 760 thin ribbons (380 on phones) in 19 clumps, using the same hair light as her head. A new hand shape, `hank`, closes the fists, and the arm poses were fitted to her drawn bones.

055zzz7f says when the handful is shown and holds the "My hair" camera (`see`).

The grey had two causes, both in the light and neither in her hair colour. By night the last colour step takes about a third of the colour out of dark things and adds blue. By day dark hair gave back too much uncoloured sun. Both are mended in 055zzz6za, with a guard (`gh`) that leaves white and grey heads on the old sums.

Two liberties are written down in the docs. The handful shows about 84 cm for a 61 cm head, because at the true length the other person's hand would be against her neck. The hair in her lap is at least 44 cm.

Sources: none of the pages behind the physics could be opened (arxiv.org, pmc.ncbi.nlm.nih.gov and others are blocked by the session's network settings). I read only search results, so those claims are tagged [G] in docs/HAIR-AND-LOSS.md.
## measured
Everything was measured with software drawing on a loaded machine.

- Handful size: 2.5 to 3 cm thick free, 1.6 cm in a fist. The slack opens up to about 2.7 cm more in the middle.
- Handful cost: 62,582 corners (about 751 KB) plus 366 KB of index. 2 draws near, 3 with the cord, 1 far. Freed after about 1800 idle frames; nothing is drawn or worked when no cut is on.
- Rope: 90 to 180 steps in one go took 4.9 ms (the cut) and 17 ms (the lap) on first use. A normal frame takes 1 to 3 steps.
- Hair colour at the crown, red to blue, before and after:
  - Lisuna: noon 1.09 to 1.46, sunset 0.61 to 0.95, night 0.65 to 0.90
  - Asha: noon 1.14 to 1.62, night 0.69 to 1.13
  - Dara: night 0.62 to 0.90
  - Ralena (white): noon 1.237 and 1.235
  - Willa (white): noon 1.241 and 1.238
- Final build: node --check is clean, and a rebuild gave an identical file (md5 9585006f638f7f0f4bf3b431a2dab56c).
## tests
[
 "Final build, tests/hair-length.cjs parts who, days, sat, found, twice, grave: PASS (logs tmpjs/reg/final-hair-length-<part>.txt)",
 "Final build, hair-length part yes: FAILED once (Kellan's line had not come after 12 s of real time on a machine drawing under one picture a second). PASS on the next run, 306 s, after I raised that wait to 40 s (tmpjs/reg/last-hair-length-yes.txt)",
 "Final build, hair-length part no: PASS (tmpjs/reg/last-hair-length-no.txt)",
 "Final build, hair-length parts unfound, strand, leaves, others: PASS (tmpjs/reg/rest-hair-length-<part>.txt). Others passed a second time (tmpjs/reg/again-hair-length.txt)",
 "Final build, tests/hair-set.cjs: PASS, 223 s. It failed on an earlier build of this work (.515 against a limit of .40, 'slick-braid moves as she runs'). It can fail by chance: six repeats each gave .16 to .37 with this work and .27 to .43 on untouched main. Limit not loosened",
 "Test file changes, no limits altered: the right-stick check now draws frames while the stick is held (it had measured a turn of 0 because nothing was drawn), the one-braid picture waits for the lens to settle, and near() waits 40 s instead of 12",
 "NOT RUN: hair-length part saves; story, eagle-eye, smooth-frame, dragon-tree"
]
## stillWrong
In this work:
- At the stones the lock hangs almost straight and can pass for a stick from three metres. By night from behind (qa picture 26) it can hardly be seen.
- At dusk and by lamp the handful is dark against dark leaves, so you have to look for it.
- With Ralena holding the end (qa picture 53), the frame cuts the crown of Ralena's head. Before, the head was out of frame altogether.
- Hair on the ground has no shadow under it.
- On an upright phone the end of a long braid runs behind the words, and the help line under the cut wraps to two lines.
- Past 42 m people wear the older mesh hair (055zzz6zb). It was not looked at for the grey and not mended.
- qa picture 23 has a small dark round thing behind her left ear. The lab picture of the same moment has none, so it is not on her. Probably a stone; not identified.

Seen, not caused by this work, not mended:
- Willa's shoulder shows through the cloak; skin patches show through cloth at the collars of Ralena, Asha and Mateo.
- One of Lisuna's knees is in the air when she kneels beside a body on a steep slope.
- The crates and pale cubes in the village look like toys.

Not checked:
- No real phone or graphics chip, so no frame rate on a device.
- Movement was judged from stills, not from film at full speed.
- The physics source pages were never opened.
- hair-length part saves was not run, so loading old saves was not tested here. The save format was not changed.
- The briefs in docs/briefs/ were not updated; the task named only the three docs.

qa picture 40 came out black on one run and right on the next with the same build. The game does not keep its picture between frames, so the likely cause is a missed screenshot. The good one is in place.
## files
[
 "$S/wL/source/main/055zzz7u-hank.js",
 "$S/wL/source/main/055zzz7f-hair-length.js",
 "$S/wL/source/main/055zzz6za-strand-hair.js",
 "$S/wL/source/main/055zzzc-lisuna-days.js",
 "$S/wL/source/main/055zzzf-lisuna-cinema.js",
 "$S/wL/source/main/INDEX.md",
 "$S/wL/docs/HAIR-AND-LOSS.md",
 "$S/wL/docs/HANDOFF-LIVE.md",
 "$S/wL/tests/hair-length.cjs",
 "$S/wL/game/hollow-hearth.js",
 "$S/tmpjs/hairlen/HANK-NOTES.md"
]
## pictures
[
 "$S/tmpjs/hairlen/hank-cut.jpg",
 "$S/tmpjs/hairlen/hank-lap.jpg",
 "$S/tmpjs/hairlen/myhair.jpg",
 "$S/tmpjs/hairlen/grey.jpg",
 "$S/wL/qa/hair-length/05-the-cut.png",
 "$S/wL/qa/hair-length/06-in-her-lap.png",
 "$S/wL/qa/hair-length/22-by-herself.png",
 "$S/wL/qa/hair-length/23-all-of-it.png",
 "$S/wL/qa/hair-length/26-at-himal.png",
 "$S/wL/qa/hair-length/40-mateo-notices.png",
 "$S/wL/qa/hair-length/50-not-found.png",
 "$S/wL/qa/hair-length/53-mother-holds-it.png"
]