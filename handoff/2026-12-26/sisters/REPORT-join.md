## done
The two halves are joined, built (290 files, node --check ok) and played on the virtual pad. Hesa and Tavi wear their new bodies, hair and gowns everywhere they appear in the code. Nothing is committed or pushed. The tree $S/wSis is still on 9ba75c8; origin/main is f9081ef.

FACES: switched as asked. Hesa has the oval face, lighter brown skin, waves with side braids, blue gown with tow apron and girdle, and is taller. Tavi has the round face, deep brown skin, low bun, red gown without apron, and is slighter.

SCENES PLAYED: ashore, the letter, talks, standing about, work, cold, with their grandfather, supper, bound (front and behind), asleep, the wood with Gil, two steps out (caught foot, Tavi refusing to go, Tavi carried), left dead on the third day, and the days after. There is no scene aboard a boat in the game's code; they come ashore. The pictures are compiled in qa/sisters-look/play.jpg (20 pictures) and qa/sisters-look/lab.jpg.

MENDED ON THE WAY:
- Everyday arms and tied hands go forward, not backward.
- Lap, seat and ground positions, and skirts pooling on the ground.
- Wet, bloody and dirty cloth, and cloth when lying down.
- Sleeping pose in bed.
- No old hood under new clothes.
- Tavi's stick and flake held in her hands.
- Seated people filmed at head height.
- A carried person turns as one with the carrier; before, Tavi's head swept through Lisuna's eyes.
- Tavi's wrists sit in Lisuna's fists when carried.
- By day, sheen mirrors only the real sky, so dark skin no longer looks ashen.

SHARED FILES CHANGED, FOR THE MERGE (source/main):
- 005: title says "Continue".
- 023: carried person and carrier turn rigidly.
- 031: wet16.
- 055k: looks switched.
- 055zzz6za and 055zzz7a: lsReal, the daytime sheen.
- 055zzz6zb: hair list, no hood over new clothes.
- 055zzz7b: people list, arms, lap, seat, shoes.
- 055zzz7k: gowns, pooled skirt, stains, wet, lying down.
- 055zzzm line 68 and 055zzzn line 5: small fixes for the new bodies.
- 055zzzzq: soaked state, carry poses.
- 055zzzzt: stick and scrape pose.
- 055zzzzw: scrape16 row.
- INDEX.md.
- New: 055zzzzzy-asleep.js (sleeping pose), 055zzzzzy2-arms-forward.js (arms forward, tied hands, seated framing).
Tools changed: tools/people (person, pack, skin, lids, README), tools/hair (groom, people, two styles), tools/wear (blocks, cut, pack, bake, under, solids, check, README, two sets), tools/leads/export.py line 59.

MERGE CHECK against f9081ef (git merge-file):
- Conflicts: docs/CLOTHING.md 1, docs/HANDOFF-LIVE.md 1, docs/research/CASTILIAN-DRESS.md 1, source/main/INDEX.md 2, tools/wear/pack.py 2, tools/wear/under.py 2.
- All other text files changed on both sides merge cleanly.
- Merge game/characters/wear/sets.json at JSON level and rebuild game/hollow-hearth.js.
- I put qa/story, qa/keilan-look, qa/people-look and qa/mateo back to their committed state so they do not collide.

FOR THE LEAD: after merging, run tools/briefs/lead_page.py with tools/briefs/update-2026-12-26c-sisters.json. I did not run it.
## files
[
 "$S/wSis/qa/sisters-look/play.jpg",
 "$S/wSis/qa/sisters-look/lab.jpg",
 "$S/wSis/qa/sisters-look/home",
 "$S/wSis/game/hollow-hearth.js",
 "$S/wSis/game/characters/wear/sets.json",
 "$S/wSis/source/main/005-making-a-living-skills-jobs-minigames-errands-st.js",
 "$S/wSis/source/main/023-visuals-v94.js",
 "$S/wSis/source/main/031-narrative-v116.js",
 "$S/wSis/source/main/055k-peoples-looks.js",
 "$S/wSis/source/main/055zzz6za-strand-hair.js",
 "$S/wSis/source/main/055zzz6zb-people-hair.js",
 "$S/wSis/source/main/055zzz7a-lead-skin.js",
 "$S/wSis/source/main/055zzz7b-people.js",
 "$S/wSis/source/main/055zzz7k-wear.js",
 "$S/wSis/source/main/055zzzm-sisters-wood.js",
 "$S/wSis/source/main/055zzzn-wood-performance.js",
 "$S/wSis/source/main/055zzzzq-two-steps-out.js",
 "$S/wSis/source/main/055zzzzt-the-days-after.js",
 "$S/wSis/source/main/055zzzzw-hand-motion.js",
 "$S/wSis/source/main/055zzzzzy-asleep.js",
 "$S/wSis/source/main/055zzzzzy2-arms-forward.js",
 "$S/wSis/source/main/INDEX.md",
 "$S/wSis/tests/sisters-look.cjs",
 "$S/wSis/tests/sisters-home-play.cjs",
 "$S/wSis/tests/sisters-wood-play.cjs",
 "$S/wSis/tests/two-steps-out.cjs",
 "$S/wSis/tests/gil.cjs",
 "$S/wSis/docs/HANDOFF-LIVE.md",
 "$S/wSis/docs/THE-SISTERS.md",
 "$S/wSis/docs/CLOTHING.md",
 "$S/wSis/docs/research/two-sisters.md",
 "$S/wSis/docs/research/PEOPLE-LOOK.md",
 "$S/wSis/docs/research/HAIR-LOOK.md",
 "$S/wSis/docs/research/CASTILIAN-DRESS.md",
 "$S/wSis/tools/briefs/update-2026-12-26c-sisters.json",
 "$S/wSis/tools/people/cast/hesa.py",
 "$S/wSis/tools/people/cast/tavi.py",
 "$S/wSis/tools/wear/sets/hesa-day.py",
 "$S/wSis/tools/wear/sets/tavi-day.py",
 "$S/wSis/tools/wear/pack.py",
 "$S/wSis/tools/wear/bake.py",
 "$S/wSis/tools/wear/under.py",
 "$S/sis/join.md"
]
## pictures
[
 "$S/wSis/qa/sisters-look/play.jpg",
 "$S/wSis/qa/sisters-look/lab.jpg",
 "$S/wSis/qa/people-look/lab.jpg",
 "$S/sis/join/out/last.jpg",
 "$S/sis/join/out/lookC.jpg",
 "$S/sis/join/out/gm.jpg",
 "$S/sis/join/out/woodN.jpg",
 "$S/sis/join/out/tsE.jpg",
 "$S/sis/join/out/tsD.jpg",
 "$S/sis/join/out/hair14.png",
 "$S/sis/join/out/homeN1.jpg",
 "$S/sis/join/out/homeN2.jpg",
 "$S/sis/join/out/homeN3.jpg",
 "$S/sis/join/out/carry5.jpg",
 "$S/sis/join/out/dead2.jpg"
]
## tests
LAST BUILD (after the final one-line change: whoever carries turns at once):
- two-steps-out PART=night PASS, 471 s.
- sisters-home-play ALL PASS, 799 s, 0 FAIL lines.

ONE BUILD EARLIER (same code except that one line; not rerun since):
- sisters-look (full) ALL PASS, 514 s.
- gil ALL PASS, 328 s.
- people-look lab ALL PASS, 74 s.
- mateo-model lab ALL PASS, 109 s.
- sisters-wood-play exit 0, 142 s.
- story with SEED=905357006 ALL PASS, 290 s.
- smooth-frame ALL PASS, 311 s.
- eagle-eye ALL PASS, 386 s.
- dragon-tree ALL PASS, 484 s.
- hands lab PASS, 89 s.
- holding-house ALL PASS, 596 s.
- two-steps-out PART=night PASS 516 s and again 516 s; PART=tavi PASS 230 s.

OLDER BUILDS, not rerun since:
- two-steps-out PART=left PASS, 366 s.
- sisters-ask ALL PASS 249 s; sisters-wood PASS; sisters-performances PASS; sisters-music PASS; open-days PASS.
- two-steps-out PART=tavi on a trial copy merged with origin/main PASS, 212 s.

FAILS, THE SAME ON THE UNTOUCHED BASE 9ba75c8 (not run on origin/main f9081ef):
- sisters-story: FAIL at 187 s and 166 s here, 175 s on the base. Same place: the "listen" choice stays hidden, 30 s timeout.
- controller-carry-bath-clothing: FAIL at 124 s here, 125 s on the base. Same line 10: it waits 120 s for "First Light" on the title screen and never gets into the game, so it checked nothing about the new models.

FAILS ON THE WAY:
- story without SEED: FAIL, 1079 s. A random island had no landing beach; the docs already ask for the seed.
- two-steps-out PART=left failed several times and PART=tavi once (test timing, or my own probe) before the test was mended; both passed after.
- two-steps-out PART=night failed once early ('later16'), never reproduced; every later run passed.
- sisters-wood-play failed twice early: once at NAMES (the models maker reports the same without this work) and once from a wrong wait of mine; it passed every time after.
- sisters-home-play failed several times while sleep was being mended, then passed.
- gil hit its old 420 s limit once; I raised the limit to 900 s.
## open
[
 "Not run after the merge: the finished tree has only been tested on 9ba75c8. An earlier merged trial passed two-steps PART=tavi only. After merging, rebuild and rerun at least sisters-look, two-steps-out and gil.",
 "Lisuna's own hands are flat orange at night in first person (two-steps picture 06, clearly visible in play.jpg). Main's true-light change should cure it; I have not checked that.",
 "On staged island days (amb 1.24 in 055zzzb) Tavi's gown comes out salmon-bright and her dark hair slightly grey. I left the light alone because lowering it also darkens Lisuna's approved look.",
 "Small cloth faults close up: linen shards at a bent elbow or armhole when the arms are tied behind; a small black hole at the back of the waist when Tavi sits; an apron or linen corner and a strip of linen at Hesa's back waist; a jagged apron edge on the ground; tiny white slits on Tavi's wet bodice; small holes in Gil's soaked tunic.",
 "Small body faults: dark thin hair ends over linen sleeves; spread fingers beside the knees when sitting on the ground; a very wide open mouth shows an edge; Tavi's right palm is turned up when carried; Tavi sits a little in front of the trunk she is said to lean on.",
 "In two-steps 02 the camera may come very close to Tavi's head.",
 "Ana's talk says 'She stands where Hesa can see her' while the test had her sitting.",
 "Next to a sleeping Hesa the game offers 'Hogtie Hesa' and 'A Hogtie (needs rope)'. The prompts are existing game actions I did not touch, but the lead may want to decide whether they belong there.",
 "Old props still look like toys beside them: bowls and cup, crates, faceted stones in two-steps, trestle tables.",
 "two-steps 10 shows 'Lisuna' as a fair-haired stranger after a reload; not caused by this work as far as I can tell, and not mended.",
 "055zzz7d-dress (Lisuna's own clothes) still uses the old blood grid.",
 "No real phone or iOS device was tried; all runs are software-rendered desktop Chromium.",
 "lead_page.py was not run, so the briefs have no new page yet.",
 "tests/who-wakes.cjs line 47 presses 'Continue' by a loose match; I did not run it after changing the title's button text in 005."
]