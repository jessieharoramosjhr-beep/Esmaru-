# Esmaru · Unfinished work

[Gameplay fixes](#gameplay-fixes) · [Work in progress](#work-in-progress) · [Planned work](#planned-work) · [Other follow-ups](#other-follow-ups) · [Decisions](#decisions) · [Update this page](#update-this-page)

**Looking for the lighting task?** It is **LIGHT**, below, and its instructions are in [LIGHT-IN-SHADE.md](LIGHT-IN-SHADE.md).

**Start here when taking over.** Check the [active claims](#active-claims) and the linked handoff before editing. The numbers match the December takeover list. They identify tasks, not a release order.

**Last full review** · 26 Dec 2026 · [main at 5dbb20a](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/5dbb20a368c9d21e37f4060330031e73fd45cc48). Status and test results below come from the agents’ notes and branch comparisons. Recheck against current main before relying on them. A branch that builds can still contain unfinished work.

## Active claims

| ID | Owner | Work branch or PR | Updated UTC | Last checkpoint and next action |
|---|---|---|---|---|
| 55 | Claude, voices for The Last Line | main | 2026-12-28 05:18 | Jessie, 28 Dec: "the voice page is filled in". All 46 missing recordings came in, so 62 of 62 are here. Wiring the other people’s voices and the acted lines, then `tests/last-line.cjs`, then main. |
| LIGHT | Lighting | [gameplay/light-53](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/light-53) | 2026-12-28 04:23 | [Handoff](LIGHT-IN-SHADE.md) · [e2ed9f0](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/e2ed9f0) · Claimed from 1.14.23. No tests yet. Capture baseline portraits and isolate sky, bounce and exposure. |
| 08, 01 | Gameplay integration | [PR 12](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/12) | 2026-12-27 01:23 | [Test log](finish-five.md) · 03 and 07 released; that work was paused for Codex to take over. Remaining on this claim: 08, then 01. |
| 50, 02, 05, 26 | Claude, movement and mission camera | [claude/kind-turing-ar6khu](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) | 2026-12-28 05:18 | **50 landed in 1.14.24** (with 02's heel fix and 05's side-only run shot). Punches aimed at the face (every straight and haymaker measured on the face, man and woman), an upright guard of their time (hips near standing; the old Red Dead boxer's crouch under it held everyone 15 cm low), no bounce, the struck step back foot-behind-first, the dodge leans away, no pointed foot after a haymaker. `tests/straight-fists.cjs` (man passes all; one run's woman would not fight, now passed over). Deploy checks passed. Next: Jessie to play a fight and say if anything still reads as dancing; the islanders' own wrestling/grappling is proposed, not built |
| 18 | Claude, movement and mission camera | [claude/kind-turing-ar6khu](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) | 2026-12-27 14:08 | **Live in 1.14.14:** strokes, treading, diving, wading, swimmer and tide agree · left: floating bodies, loose wet cloth, spoken lines |
| 19 | Claude, movement and mission camera | [claude/kind-turing-ar6khu](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) | 2026-12-27 14:08 | **Live in 1.14.15:** punches, kicks, the knife, kneeling for remains and the cure, the Pale Ones' walk and body. **In 1.14.17:** everybody uses the fight animations, not only the player, and a blow sends a person back one step (`docs/MOVEMENT-HANDOFF.md` 7d to 7f, `tests/blows.cjs`) Jessie's Pale takes play as smooth curves · **In 1.14.18:** a slip of 1.14.14 put right: the sewn clothes of Gil and of Mateo stopped being drawn after one picture and the old ones came back (`055zzz7k`, a name used twice; `tests/gil.cjs` passes) · left: a calf shows through a long dress in a lunge · next: keep the calf inside the skirt (`055zzzzzz2`) |
| 40, 49 | Claude, movement and mission camera | [claude/kind-turing-ar6khu](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) | 2026-12-27 23:36 | 49: every language has its dictionary and checker, done on main; waits for Jessie's yes on the new words. 40: Ndambi's and Yusuf's clothes for the landing, fine versions hanging now, then their head cloths |
| 49, second pass | Claude, languages | [claude/practical-turing-mayare](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/practical-turing-mayare) | 2026-12-28 00:16 | **Finished, claim released.** 1.14.20: 198 words the game already used are in the dictionaries, 48 new meanings approved (Jessie: "You can make the call"), four words that sounded real replaced, spoken lines mended, two briefs and the guide ([LANGUAGE-CHECKERS.md](LANGUAGE-CHECKERS.md)). PASS: `tongues-check`, `keilan-check`, `keilan-sentences`, `tongues-book`, `dragon-tree`, `smooth-frame`, `eagle-eye`, `story`. Nothing running. **Left, unclaimed:** 11 Keilan begging lines that do not say how the speaker knows |
| 17, 41–45 | Claude, Story list and the night | [claude/story-replay-17](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/story-replay-17) · [claude/night-look-41](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/night-look-41) | 2026-12-27 23:55 | **17 ready for Jessie:** `story-mateo`, `story-steps` (Two Steps Out, new), `story-replay` and `story` PASS on the pad. Fixed: a kept mission started from the title was silently thrown away (the title world drops writes), a save by hand in a replay, the replay buttons hidden in More. Regressions `eagle-eye`, `dragon-tree`, `smooth-frame` ALL PASS. **41:** `night-look` and `smooth-frame` PASS; `night-eyes` stalls after the caught scene in the software browser, on main too and with the look off. **43:** done on main by the movement session's Pale body module. Next: 42 (crawl knees on a steep bank) |
| 15 | Claude, movement and mission camera | [claude/kind-turing-ar6khu](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) | 2026-12-27 19:23 | **Jessie, 27 Dec: Claude takes this over from Codex.** Not live yet (`HEIRFACE16.live=false`); Originals and Castilians only for now. Live only when everything looks right, photos to Jessie first. **Works:** seven new Castilian models' features in the tiles, the looks table (055zzz7w), names for everybody made, with the seven clans (`docs/NAMES.md`, `tests/names-made.cjs` passes on the pad), the pad reaches every button (048 kept D-pad down/right, View and Menu). No clothes page (Jessie). Layers of the sewn clothes stay in order and move together (`tools/wear/layers.py`); cloth shows standing. **Being fixed:** white slivers of linen just under the neckline (055zzz7x) · **next:** the men's photos, then photos of five Castilian models for Jessie |

**Take over one piece at a time.** The [character branch][cast] combines unfinished features and conflicts with newer house and closet work. Never merge it wholesale. The [movement branch][move] also predates newer models. Compare both against main, rebuild the game from source and preserve other agents’ work.

## Gameplay fixes

| ID | Task and handoff | State | Next action |
|---|---|---|---|
| 01 | [Lisuna’s mourning haircut][cast] §1 | Visual fixes | Show the blade and cut, light the hair menu at night and frame both heads on portrait phones. Rerun all hair-length parts after the camera edits. [Old-save timeout and camera results](finish-five.md). |
| 02 | [Walk, run and idle][move] §§2–3 | Live in 1.14.14, leftovers | Lina Fen stands too low (not reproduced 28 Dec, asked of Jessie). The old man's tunic shelf and the boot heel through a long dress are fixed on the branch (28 Dec), not yet on main. |
| 05 | [Mission camera][move] §4 | Live in 1.14.16, leftovers | Film the second half of `escape` and `escort`; more than one kind of shot at a run; fewer moves into her eyes in tight woods. The [earlier shots prototype][early] uses the same name (`HH.shots16`) for still pages: rename it before joining. |
| 06 | [Character hands][cast] §4 | Failing check | Fix the stray skin point tied to Diego’s missing finger. Preserve [his appearance](DIEGOS-HAND.md). Check forearm streaks and finish `own-hands` and `hands`. |

## Work in progress

| ID | Task and handoff | State | Next action |
|---|---|---|---|
| 08 | [Eyes and mouths][cast] §3 | Ready for review | Check Mateo’s eyes in reflection, smiling lids, mouth interiors, firelight and darkness. Run Gil’s test. |
| 09 | [Hesa and Tavi][cast] §6 | Separate bundle | Recover `sisters.bundle` from the handoff. Coordinate with 07 on cloth shaders. Inspect hems, seated poses, hands and Mateo’s coat. Recheck both baseline test failures. See D1 for the story. |
| 10 | [Six crew members][cast] §5 | Heads and measures built | See D4. Rebuild bodies with 07’s tools, then dress Diego, Inés, Battista, Fray Tomás, Samuel and Arkaitz. Check distant models before enabling them. |
| 11 | [Oswin Reed][cast] · 25 Dec | Integration needed | Restore Oswin’s model selection without duplicating Aulinai’s Pale shader. Check neck movement and run `people-look` with Oswin included. |
| 12 | [Lina Fen][cast] · 25 Dec | Review | Inspect the final curls and face in the lab, then check the cast entry and appearance notes. Keep private reference material out of the repo. |
| 13 | [Oren’s stone fold][cast] · 25 Dec | Offline preview only | Inspect the wall, capstones and bandage in game. Check the shared bowl in each scene listed in the handoff. |
| 14 | [Wounds on bare skin][cast] · 25 Dec | Partial tests | Run `wounds-models` for Toma, Oren, Ralena and Lisuna with time held still. Verify washing, joints, night, the Pale and the dead. |
| 15 | [Heir creator][cast] · 25 Dec | Partial | The founder identity fix is live. Resume the remaining creator sections, resolve the duplicate module number and test children, old saves and a full controller playthrough. |
| 17 | [Mission replay][replay] · [branch](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/story-replay-17) | Side branch, passing | All 37 missions listed. Mateo's 15 steps and Two Steps Out replay from a kept copy and pass on the pad (`story-mateo`, `story-steps`); `story-replay` and `story` pass. Gap: steps reached before the copy existed have none; the world still isn't photographed in the Two Steps Out replay (the software browser runs out of memory drawing it; the game itself stays at about 3 GB). |
| 35 | [The Hungry Men, and the shepherd’s pole at Lisuna’s house](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/epic-ritchie-1iyrqa/docs/HUNGRY-MEN-HANDOFF.md) · [branch](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/epic-ritchie-1iyrqa) | Paused, unclaimed | Never merge the branch wholesale. From a new branch off main, bring over the pole and her house first (both controller parts passed before main moved on; regression tests not rerun). Then fix the listed mission faults before playing it: the caves have never been run and one fault infects the wrong person. |
| 41 | Night look: grade, fog and the heartbeat at the edges build with her fear · [branch](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/night-look-41) | Side branch, passing | `tests/night-look.cjs` and `smooth-frame` PASS. `night-eyes` stalls after the caught scene in this software browser, on main as well and with the look off, so not this module; the test now follows main's retry. Next: Jessie looks at `qa/night-look/`. |
| 42 | [Crawl rig][crawl] on a steep bank | Not fixed | Her knees sink into the sand on a slope across the crawl; the hip roll (`HROLL`) is still off in `055zzzzz2`. Probe on seeds 114137314 and 905357006, fix the leg solve, turn the roll on, rerun `landing-crawl`. Nothing pushed. |
| 43 | Aulinai's Pale movement | Done on main | Covered by the movement session's `055zzzzzzd-pale-body.js`: her night and days poses carry `pale`, and get the tremor, the late-caught lurch and the start at sudden things. Nothing rebuilt. |
| 44 | Trade up close (Days 6) | Not started | The over-the-shoulder camera at a trade, and people who see a sale and remember it (`event71`). Build on `055zzzzd-trade.js`. |
| 46 | Goats seen from near | Not started | The game's goats are simple shapes on four legs (`012` `goat72`) and only hold up from about six metres. They stand in Lisuna's quiet morning (`055zzzzk`), Oren's fold and the hunt. A real body, coat and head, then bring the lens in again. |
| 47 | Voices for the lines added with 23 and 24 | Waits for Jessie | New spoken lines in the closet, at the blood and at the cape, and the thoughts on the ship watch and the hunt, have text and no recording. Lists: [Clothing](CLOTHING.md), [Lisuna's days](LISUNA-DAYS.md) §15. Jessie decides which stay. Also: cut the three recorded thoughts that only describe the picture (`lisuna_watch_thought_01`, `02`, `04`)? |
| 48 | Proposal: a ring of sitting stones before each door | Waits for Jessie | Espinosa (1594) says everybody on Tenerife had one, larger or smaller by rank, where they sat in the sun and talked ([source and page](VILLAGE-REALISM.md)). In the game: where people sit and speak by day, and whose ring is larger says who counts. Nothing built. |
| 49 | [A dictionary and a checker for every language](LANGUAGE-CHECKERS.md) | Done, in 1.14.20 | Jessie, 27 Dec, on the new words, the ones that sound real and the doubles: "You can make the call". 48 new meanings approved and in the game's book (`055zzzzzzv-words.js`); *taange, fuuye, nan, gbè* replaced; one word for "to play". **Leftovers:** 11 Keilan begging lines do not say how the speaker knows; Abla and Meisvaana have no word list. Claude, `claude/practical-turing-mayare`. |
| 50 | Punches: straight, and of their time | Live in 1.14.24 | Jessie, 28 Dec: "Fix the punching, my punches tend to be crooked lol ..." and "Why do they step back like that they look they are dancing sensually lmao". Done: fists aimed at the face, upright guard, no bounce, feet for the struck, the dodge as a lean away (`055zzzzzz9`, `tests/straight-fists.cjs`, `docs/research/movement/fists-of-their-time.md`). Open: Jessie's eye on it in play; the islanders' wrestling (lucha canaria's ancestor), sticks and stones as their own way to fight, not built. |
| 51 | [Skin, hair and outlines by daylight: instructions](DAYLIGHT-51.md) · [branch](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/daylight-51) | Paused 28 Dec, unclaimed | The grass is live (1.14.23). Skin, hair bends, hair ends and hair shine are built on the branch and look right; edge smoothing for computers and phones is built. `tests/edges.cjs`: 12 pass, 2 fail, regression tests not run. Next: settle the two failing checks, run the regressions, try the phone pass on a real phone, then main. Light in the shade is LIGHT. |
| **LIGHT** | **[Light in the shade and at night: instructions](LIGHT-IN-SHADE.md)** | Claimed on gameplay/light-53 | Jessie, 28 Dec: "whenever it's nighttime or say the characters in shaded areas, the realism kind of goes away. So I want that to be its own task. And not just part of something else." Everything needed is in [LIGHT-IN-SHADE.md](LIGHT-IN-SHADE.md): what was found, where the code is, the order to work in, and when it is done. Claim it in the table at the top first. (For an hour this was called 53.) |
| 54 | Two misplaced plants on some islands | Fix written, not tested, unclaimed | `tests/rooted-plants.cjs` on a random island, 28 Dec, main at 1.14.23: 2 checks fail. One pine of 1,530 stands 17 cm off a steep bank, and one tuft of 35,110 stands at the water. The fix is two lines in `055zzzzzs-rooted-plants.js` on [the branch of 51](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/daylight-51). Next: let the test take and print a seed, then run it on several islands. |
| 55 | The Last Line: the rest of Jessie’s recordings | Waits for files, unclaimed | 16 of 62 are in. 15 are wired and play; `lisuna_last_01` ("My knot.") waits for the moment she finds the knotted cord on a rock, not built yet. New files come in the chat or through the [page](https://claude.ai/artifact/H6Z95iHhrdKHUEyEJtZSeC) (Add recording). Bring them in with `tools/scripts/take_in.py`, then `voice_table.py`, build, run `tests/last-line.cjs`. Nobody has listened to them in the game yet. `lisuna_last_19` waits for D2. |

## Planned work

| ID | Task and handoff | Next action |
|---|---|---|
| 18 | [Swimming and water][move] §7 | Live in 1.14.14, leftovers | Floating bodies, loose wet cloth, spoken lines in the water. |
| 19 | [Pale and combat movement][move] §7 | Live in 1.14.17, leftovers | A calf shows through a long dress in a lunge. |
| 20 | [Caves, terrain, sea and sky][live] | Start with sea-cave light and seams, then the time-cave transition and [approved story cuts](THE-CALLING.md). Check terrain defects on seed 905357006, glare, fog, foam and sky: black sand still turns reddish and patterned under a low sun. Then the mission shots, lit for the hour. Unclaimed; the ordered list is in the live notes under “Still to do, in the order planned”. |
| 21 | [Mateo’s outfits][cast] §2 | After 07, recut his everyday clothes from the outfit sheet. The lord’s outfit is still planned. |
| 22 | [Village and beach props][cast] | Replace oversized crates and the pale cube near the well. Check scale against the new models. |
| 25 | [Remaining villagers][cast] | Plan Amara, Kellan, Bram, Nessa and Tobin individually. Check Willa and Soren’s pending face reviews and remaining fitted clothing. |
| 45 | The watch at the landing (Days 7): Tavi and Hesa, branches C1–C6 | Waits for Jessie to read the trade script before building. |
| 56 | [Movie mode: watch Lisuna’s act as a film](MOVIE-MODE.md) | **Concept only, do not build yet.** Jessie, 28 Dec: "I just want you to start planning the concept, I don't want you necessarily to start working on it yet", "but do put it on the tracker just in case." The research on The Quarry and the plan are written. Decided 28 Dec: "I want it to be so that the player can watch it fully without having to touch anything" (section 7). Next: nothing until Jessie says to build; then list every choice in the act. Building waits for Jessie’s word, and is planned after LIGHT and the fights. |

## Other follow-ups

| ID | Area | Next action |
|---|---|---|
| 26 | [Black hands report][move] §5 | Likely cause closed in 1.14.16: a blank hand picture. Forced and tested, never seen on the reporting device. Confirm with Jessie before closing. |
| 27 | [Grooming][live] | Review beard lengths by area, crew and settler hair growth, barber interactions and missing recordings. |
| 28 | [Named Pale Ones][live] | Check recognition in the open, keeping distance and leaving gifts. Preserve the rule that a name is no cure. |
| 29 | [Hair and loss](HAIR-AND-LOSS.md) | Track Ralena’s cut if Lisuna disappears. Keep the “You cut it” close-up as a note until requested. |
| 37 | [Clothes are got by playing](CLOTHES-BY-PLAY.md) | Jessie, 27 Dec: taken, made, learned or bought, never picked in the creator; taken clothes keep the owner’s size, tight or loose on you. Claude, `claude/kind-turing-ar6khu`. Written down 19:16 UTC, nothing built yet. Next: a table of which skin the sewn patterns rest on for Mateo and Lisuna, then the fit in `MADEWEAR16.carry`. |
| 38 | [Who comes on the settlers’ ships](SETTLER-SHIPS.md) | Families, children, freed prisoners; standing shows in the cloth. Claude, `claude/kind-turing-ar6khu`. `WHOCAME17`: `tests/who-came.cjs` and `tests/who-lands.cjs` pass (names, families, pasts, in the save). The three standings were looked at, women and men. Next: a new child’s body and clothes. |
| 39 | [A second ship, right behind Mateo’s](SECOND-SHIP.md) | Jessie’s idea, 27 Dec: it sailed right behind, got lost, and arrives in the end, with the first settlers and about four enslaved people who are characters. Briefs read, plan written. Ndambi and Yusuf are on it: their models are task 40. Needs Jessie on the Tálowe and the Hirombe. |
| 36 | [Settlers, enslaved people and other peoples in the creator](ARRIVALS-NOTES.md) | For later: Jessie wants the Originals and the Castilians first. Notes only, nothing built. Needs story, models, hair and clothes; ask Jessie before starting. |
| 30 | [Phone and browser QA][live] | Measure on a real phone and GPU. Check browser memory in smoke, canoe-bail, supplied-bodies and boardwalk-ruins. |
| 31 | [Older unfinished work][older] | Compare hunger, hands, swimming exits and later days against [live work][live]. Two Steps Out and the water exit fixes already landed. Preserve newer voices. |
| 32 | [Earlier clothing and lighting][early] | Compare skirt guides and body lighting with current clothing and true light. Identify any missing pieces before porting. Coordinate shots with 05. |
| 33 | [Voice recording](VOICE-LINES-WANTED.md) | Reconcile requested lines with delivered takes and the [live handoff][live]. Separate missing recordings from recorded lines still awaiting integration. |
| 34 | [Other skeletons][cast] | Check Ivo, Toma, Willa, young Ralena, Aulinai and Oswin for mismatches individually. |

## Decisions

Leave these open until the decision is recorded. Link the answer here and update any dependent task.

| ID | Review | What is waiting |
|---|---|---|
| D1 | [What She Said](scripts/mateo/ash-vale/what-she-said/README.md) | Jessie approved three ideas. The full script still needs review before implementation. Follow [The Sisters](THE-SISTERS.md) mission order. |
| D2 | [The Last Line](scripts/lisuna/open/the-last-line/README.md) | The scene is live and played on the pad. Jessie on its pictures, 26 Dec: "It's looking really good", and captions only for what is said. Still open for Jessie: the song's last line, whether Asha is angry that the song gets finished, Gil's mended red sleeve from day 3, and whether anybody remarks on the matching dress. Also asked 28 Dec: may Aulinai’s scene end on "The field’s empty. Go home. I’ll bring the light."? |
| D3 | [Feet to the Sea](scripts/open/feet-to-the-sea/README.md) | The mechanics (16) are live with the draft's words. Review the script itself: what is said over whom, whose voices, and whether to sit out the first night. Also asked: should the burial lines get shorter and change each time? |
| D4 | [Crew and character choices][cast] | Check the six faces, period accessories, remaining villager details and who asks Lisuna about her hair. See “Waiting for Jessie”. |
| D5 | [Camera defaults][move] §10 | Confirm ordinary play perspective and whether mission walks default to shots or first person. |
| D6 | [The Hungry Men](scripts/lisuna/open/the-hungry-men/README.md) | Decided: Jessie asked for it to be built on 24 Dec, then paused it unfinished on 26 Dec. See 35. Still waiting: her read of the Keilan lines and a native read of the Castilian. |
| D7 | [Pale children](PALE-CHILDREN.md) | Story proposal only. Wait for Jessie’s decision on the settlers and crew before implementation. |
| D8 | [Names and the seven clans](NAMES.md) | Jessie, 27 Dec: the Originals are the survivors of seven clans who had to come together; an Original's name is the mother's name, the clan, then the true name, which outsiders are never told; in use is a word of clan and true name; a naming tradition that not everybody follows. By now they are as good as one clan; the seven live on in names and stories only. Proposed, not read yet: the seven names and where each lived. Open for Jessie: which clan the written families belong to, what brought the seven together and how long ago, who gives a name, whether a dead person's name may be given again, whether a name can change. |
| D9 | Goal card | The goal card at the top left still has its gold frame. Jessie wants only text on scenes: should this be plain text too? |

## Update this page

1. **Claim** an ID in the table at the top. Record a short owner name, branch or PR, UTC date and next action. Check the latest shared copy and open PRs first. Push the claim so other agents can see it.
2. **Checkpoint** after each meaningful step, test run, failure or blocker. Push progress as you work, even when unfinished. Follow the [shared sheet instructions](../AGENTS.md#keep-the-unfinished-work-sheet-current). Update that task’s row and link its detailed handoff with commit, tests, screenshots, remaining failures and any decision needed. Keep other claims intact. Follow [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md).
3. **Hand off** by setting the row to Paused, Blocked or Review and leaving a specific next action. Remove your claim when you stop. Give new tasks the next unused number and preserve existing IDs.
4. **Close** only after checking the result on the intended branch. For game work, distinguish tested on a side branch from live on main. Move completed rows to the log with evidence. This tracker does not authorize a release.

Copy this line into the claims table and replace the fields.

```text
| ID | Owner | [Branch or PR](URL) | YYYY-MM-DD HH:MM | [Checkpoint](URL) · tests run · next action or blocker |
```

## Completion log

| ID | Completed UTC | Result and evidence |
|---|---|---|
| 52 | 2026-12-28 02:45 | Live on main in 1.14.21 · **The cardón made again:** a stand of 16 to 104 life-size stems from one foot, four hollow faces, dead ones among the living, real spine pairs · `PART=cardon` and `PART=look`, `tests/plant-feel.cjs`, `smooth-frame`, `story`, all pass on the virtual pad, seed 905357006 · pictures in `qa/plant-feel/` · [What it copies, and the gaps](PLANTS.md) · not tried on a real phone |
| — | 2026-12-28 02:25 | **Voice lines for a phone:** [The Last Line](https://claude.ai/artifact/H6Z95iHhrdKHUEyEJtZSeC) as a private page for Jessie, one tap to copy a line, made by `tools/scripts/copy_page.py`; all 50 lines rewritten to ElevenLabs' own v4 guide; five of the cries you tap have a take for each loudness (whisper, her own voice, shout, scream), and the game now goes by how fast you tap; everything after the yelling has one recording (62 in all) ([rules](scripts/README.md#writing-for-elevenlabs)). The page also takes the finished recordings (Add recording, Choose recordings) and keeps them where Claude can fetch them ([how](scripts/README.md)). Copying, ticking, sending and listening tried on an emulated iPhone 13, not a real one. **Sixteen of the 62 are in the game** (1.14.23, `055zzzzzzx-last-voice.js`): 01 to 04, and 05, 06, 07 at every loudness; 01 waits for the cord on the rock, which isn't built. Nobody has listened to them inside the game yet. **Next:** fetch new ones from the page, `take_in.py`, `voice_table.py`, build, `PART=speeds` and `PART=loud`. The Main Script has a new chapter 13 for her clothes, the blood and the cape. |
| 23 | 2026-12-27 23:05 | Live on main in 1.14.19 · **Seen, not told:** the narrated pages of Lisuna's act are acted; captions are speech and her small thoughts · `tests/acted-pages.cjs`, seven legs on the virtual pad, seed 905357006 · pictures in `qa/acted/` · [How it works](LISUNA-DAYS.md) · For Jessie: three recorded thoughts on the watch still describe the picture (cut or record again?) · not tried on a real phone |
| 24 | 2026-12-27 23:05 | Live on main in 1.14.19 · **The closet, second wave:** blood kept on each garment, washing, six people who ask, Ralena finding it, three ways back to a cape · `tests/closet.cjs`, six parts on the virtual pad · pictures in `qa/closet/` · [Clothing](CLOTHING.md) · the new spoken lines have no recorded voice yet · not tried on a real phone |
| 37 | 2026-12-27 21:27 | [Live on main](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/33b4635aec10c38bf6a771daf9045cae3dfe5a1f) · **The Main Script**, every script in one book: [Word, PDF and handoff](scripts/main-script/) · 79 chapters, 11 unfinished scripts, 15 concepts, 429 pages · page numbers, links and completeness checked; not opened in Microsoft Word. Waiting on Jessie: the clashes listed under Still to Settle |
| 07 | 2026-12-27 01:58 | [Live on main](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/eb54241a0a30abcbaef4a0ecaee1f978a741fbfe) · Mateo’s model, linen, body hair and [model sheets](finish-five.md) · [60 controller checks](finish-five.md#controller-regression-results--27-dec) |
| 03 | 2026-12-27 01:28 | [Live on main](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/fcf130425fa0accad3ceaf99fad18129d6e12878) · Lisuna wakes on fallback islands · [PR 13](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/13) · [Checks](finish-five.md) |
| 04 | 2026-12-26 19:27 | [Live on main](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/231c696a56fafe5923b5b6b793466c03ba9f5c92) · Gil’s skeleton, clothing fit and old saves · [Checks](finish-five.md) |
| 16 | 2026-12-26 23:50 | Live on main · lift, carry, lay down (Y) or throw (B), three stones in the arms, build, the words, the morning after · all six parts of `tests/bury.cjs` pass on the virtual pad, seed 905357006, pictures in `qa/bury/` · [How it works](BURIAL.md) · not tried on a real phone |

## Source handoffs

- [Character takeover, 26 and 25 Dec][cast] · `claude/quirky-shannon-679xsr` · [working folders](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/quirky-shannon-679xsr/handoff)
- [Movement takeover][move] · `claude/kind-turing-ar6khu`
- [Live game notes][live] · [branch map](production/BRANCHES.md) · [production library](production/README.md)
- [Burial][burial] · [replay][replay] · [older gameplay][older] · [earlier visual work][early]

[cast]: https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/quirky-shannon-679xsr/docs/HANDOFF-UNFINISHED.md
[move]: https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/kind-turing-ar6khu/docs/MOVEMENT-HANDOFF.md
[live]: HANDOFF-LIVE.md
[burial]: https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/bury-by-hand/docs/BURIAL.md
[replay]: https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/story-replay-17/docs/STORY-REPLAY.md
[older]: https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/two-steps-out-wip
[early]: https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/intelligent-planck-7e918e
[crawl]: LANDING-CRAWL.md
