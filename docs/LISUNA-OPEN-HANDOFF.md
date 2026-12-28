# Lisuna · live implementation handoff

**Next agent** — Start at [Resume here](#resume-here) below. The queued frame checks from 1acc19c all passed on 21 Dec (see "Queued checks · 21 Dec"). Oren's round-up (§3.5, 055zzzv), the whistle with its chase and fight (§3.4, 055zzzw) and her body's exertion and meals (055zzzx) are built and tested. The earlier notes are chronological.

Work on `gameplay/first-light-landing`. Local worktree /workspace/lisuna-days, local branch lisuna/open-days, upstream origin/gameplay/first-light-landing. Do not overwrite the older dirty checkout at /workspace/Esmaru-. For each completed step update this file, commit its files and push `git push origin HEAD:gameplay/first-light-landing`. Verify with git ls-remote. Fetch before pushing and preserve concurrent work. No force push.

[S] Jessie asks for Ralena’s memory first, then a verified fast-forward to main, then open days on the side branch. Starting from 6d7292a, which contains the new supper skip, phone faces, Aulinai chase, all delivered recordings and the approved [memory](plans/RALENA-FLASHBACK.md) and [open days](plans/LISUNA-OPEN-DAYS.md) instructions. On docs/repository-organization read the latest docs/briefs/current/GAMEPLAY-BRIEF.md "Sharp tongue" and DECISIONS.md. Keep that library separate.

[S] Avela died before Lisuna was born. A raider cut his throat. He never turned. Only Ralena sees this recollection. See LISUNA.md §1. Preserve the seven original cue offsets and the two separate skip holds (four seconds each since 28 Dec). [G] Let the older sister’s double tap echo the safe signal taught at the table. A sudden release must read as a choice to protect the unborn child. Use the two supplied whispers. The broken edit and additional sound pass are unconfirmed.

## Original work order

Implement the memory in 055zzzl and supper in 055zzzk. Verify run, struggle, release, warmth, whisper and response on both branches. Run node tests/ralena-memory.cjs and the real controller tests in tests/lisuna-cinema-play.cjs with PART=memory, wave, skip, CHROME=/usr/bin/chromium and ISLAND_SEED=905357006. Repeat on DEVICE=iphone one browser at a time. Check captures before release. Build with ESBUILD=/workspace/scratch/fix-audit/build/node_modules/.bin/esbuild python3 build.py then node --check game/hollow-hearth.js. Prior controller work already landed on main in 9c911c5.

After the memory release, start at §6 of the open days plan. Research shore parties, whistling and the pole before implementing them. Supper opens Day 1. Keep the 45-minute default, carry existing save speeds, open Day 2 and Day 3 from breakfast until Mateo. Family changes dialogue only. Keep the latest distinction between detection and fighting after a whistle.

### First memory pass · browser validation pending

055zzzl now keeps the seven takes on their original timeline after a six-second warm shore opening. Use forward on the left stick, W or the touch control. Pressure drives breath, stride, effort and heartbeat. A sustained release after the catch leads to the double tap and hand on belly. 055zzzk stores story.ralena16 (fought, yielded, skipped) and story.supperReply16 (kind, sharp, silent). [G] The skipped route uses the softer take without asserting that Ralena gave in. Right on the D-pad answers sharply. Y is gentle. B or silence leaves her quiet. The existing first-night checkpoint carries the story. 055zzz6 carries the answer to the bread.

Build, syntax and tests/ralena-memory.cjs pass, including both branches, hidden/suspended audio and skip. Browser tests in /workspace/scratch/mem use copies of tests and a symlink to this game. PART=memory RESIST=1 for bitter, DEVICE=iphone PART=memory QUICK=1 for soft, PART=skip for both skips. QUICK omits intermediate shots. Check fought.log and the captures, address problems before main.

### Reply checkpoint

The previous lamp checkpoint was several scenes after supper. Now save the reply on the crisp edge of the bread (supperReply16), retaining the complete first-night story, and restore the same seat and props without replaying the flashback. The film's capture handler owns the W and skip keys. Rebuilt and passed the memory state tests. The first desktop shot run started before this save change. Check the new saved fields on the phone and repeat with RESIST=1 QUICK=1 on desktop before release.

### Shore angles and controller replay

Full desktop RESIST=1 passed through the bitter whisper and sharp reply with no page errors. Raised the lens over the slope and tightened the catch. REVIEW=1 captures those two frames and the soft gesture even on QUICK. The phone replay found that adding three reply buttons made the old test locator ambiguous. Target the direct child button for the main prompt. Recheck soft, hard and skip logs with these changes.

### Test timing

Do not let a software-rendered screenshot of the supper swallow the nine-second reply window. QUICK skips this still, and the full shot list holds the table only while capturing it. Production timing is unchanged. The archive, controller guide and recording notes now point to the live behavior. Local tests/ralena-memory.cjs, don-alvaro-retopo.cjs and pet-rigs.cjs passed.

### Skip verified · research ready

PART=skip passed on the rebuilt bundle with no page errors. Short Y talks to Ralena, holding across the transition cannot skip a second time and the second distinct hold returns to her refusal. Desktop reference frames are in qa/lisuna-cinema. The phone replay now taps Ralena and passes touch drag. Check complete soft and hard logs before releasing. Background reading for the next stage is in [Open days sources](plans/OPEN-DAYS-SOURCES.md). No open-days gameplay belongs in the memory release.

### Phone and touch

DEVICE=iphone QUICK=1 REVIEW=1 PART=memory passed with no page errors. Confirmed the seated tap, question, silence, touch drag, run, first effort, release, soft recording, gentle Y reply and persisted supperReply16. See qa/lisuna-cinema/iphone-memory-{rush,catch,safe}.png. This is Chromium with the phone layout and virtual Xbox input. It does not measure handset performance or certify Safari. The earlier timeout during desktop capture came after "He left us" while waiting for the reply. Rerun without the slow screenshot.

## Memory shipped · clock on side branch

45dbebd is confirmed on main and gameplay/first-light-landing. The final desktop QUICK RESIST=1 run passed bitter, sharp, persisted supperReply16 and no page errors. The game publish job is 50722311543. Continue open days on the side branch only.

[S] Open days §2b. Every new game defaults to 45 minutes. Old snapshots without dayMinutes16 use legacyDay16 or their previous global setting, falling back to ten. Changed speeds save with each world. [G] 001 food and water, 004 energy, 011 wait costs and preview, 002 farm trials, growth, noncreative site work, home upgrades and arrivals preserve the old calendar ratios. Healing, sprint stamina, combat, steering, UI and hazard seconds stay real-time. Managed homes (052), 034 gardens, 055zzd year, body, fire and death already use calendar measures. A 32-day year is now 24 hours of unskipped play. Use Settings for shorter years. Long-campaign economy and hardware pacing still need playtesting.

Build, syntax, tests/day-rates.cjs and tests/lisuna-days.cjs passed. Check ../scratch/mem/progress and individual logs for story, eagle-eye, smooth-frame and dragon-tree. Next integrate a moving clock with 055zzzc free and ending via 055zzzb trail.tod. Keep old spring/dusk checkpoints at the Sisters' hour. Keep first encounter opt-in. See docs/plans/OPEN-DAYS-SOURCES.md before implementing activities.

### Open intervals · initial integration

GitHub Pages release 50722311543 succeeded for 45dbebd. Everything after it stays on gameplay/first-light-landing. 055zzzp uses the sleep conversion functions to advance only Lisuna’s clock. 055zzzc opens spring/dusk at 08:00 after the fold, keeps the Sisters window at 15:00 to 16:30 (a started scene can finish), allows a night walk after Asha and opens hunt16 after breakfast. The approach is the one from 055zzzg. Walk to the meeting and press Y when ready. Down or P opens plans anywhere. Wait near an early meeting with Y. Plans currently support fast travel in time only. Sleep hazards, activities, controller replay and touch affordances are still pending. Position and time save on planning, interaction and every 45 active seconds. Old afternoon saves resume in the Sisters window.

Rebuilt. day-rates, open-days, lisuna-days, ralena-memory and syntax passed. The first story.cjs run timed out waiting for the menu on software WebGL. Investigate rendering cost and repeat with low settings. Regressions run sequentially in ../scratch/mem. Never claim a full hardware playtest.

### Ship watch · verification in progress

055zzzq and 055zzzp. Down / P → Watch the ship from the cliff. Follow the normal marker. B before the exposed edge. Look toward the hull, click both sticks (V) to examine it. Sight, facing and focus gate observations. Day reveals men, steel and boat. Watch changes can be seen at either hour. After dark the hat and lamps locate the berth. The same 055zzzg ravine anchor is used. Day 3 knowledge moves the start along the surveyed approach and gives the player a noise window behind him. A standing silhouette in daylight triggers mission failure. Retry crouched at that point. Skip after three. Tests/open-days.cjs, ship-watch.cjs and lisuna-days.cjs pass. Run tests/lisuna-cinema-play.cjs with PART=open, watch and hunt before promotion. Regressions using continuous software WebGL are timing out on the first-visit loading screen. Try the same render-on-capture setup as the cinema tests in scratch and record how each ran.

### The worn handle · first integration

PART=open passed on desktop. Virtual pad moved Lisuna, opened Plans, waited for the Sisters window, waited for Asha, and activated the meeting with Y. Test setup positions her at the spring for that final interaction. The evening shot caught quiet1199 hiding controller hints. Re-enabled them inside her pursuit and removed a repeated hour. Dragon-tree passed with render on demand and no page errors. Story, eagle-eye and smooth-frame timed out loading with continuous software rendering. Repeat using the same capture setup.

[S] docs/LISUNA.md §2 sources the rotary hand quern. [G] Avela's left-handedness, the worn grip and the breakfast echo are new character details. On Day 2 before dusk, walk home or select Grind grain with Mother in Plans. Press Y and hold it to work. Look with the right stick. Release then Y for the gentle line or D-pad right to be sharp. 055zzzr uses the live actors, rotary meshes, gaze and controller director. Sets family.ralena, flags.ground and a local memory. Both lines leave the death secret intact. Test with PART=family and SHARP=1 for the alternative. Rebuilt and passed open-days and lisuna-days. Review the hand alignment and phone shot before promotion.

### A voluntary start and a two-shot

PART=hunt passed with no page errors. The test placed Lisuna near the actual encounter approach. She remained in free play until Y, then the existing ambush owned control. The capture shows the restored hint. PART=watch reached failure and retry but the test looked up coordinates on the wrong object. Now reads the same saved shore and sea vector as the landing. Retest underway.

055zzzb reuses haltSide to check terrain, trunks and canopy, frames the pair at the midpoint and brings Lisuna down to Aulinai's level. Respects reduced motion. Rebuilt, rates, hours and ship checks pass. Review the two-shot using DEVICE=iphone node tests/aulinai-lead.cjs on seed 905357006 and adjust if needed. The lead test takes several minutes on this host.

### Resumed at 9275238 · clear the mill

The original mill shot passed input but an overhanging house covered both women. Use the same flat yard as the supper and a broadside shot. SHARP=1 PART=family passed after relocation, but an instanced fern crossed the stone. Exclude the local bracken and grass only in the directed mill shot, leaving the actual island unchanged. Rerun PART=family before marking the art complete. Controller run with the corrected shore accessor passed failure, retry, crouch, focus and saved boat intel. Low-distance screenshot showed the fog swallowing the ship, so fix the optics before release.

The scratch controller suite under ../scratch/mem finished before restart. Story and dragon-tree passed on demand. The same rendering override prevents the Eagle Eye HUD and lazy shadows from being drawn during tests/eagle-eye.cjs and tests/smooth-frame.cjs. Retest with the render loop active. The 45-minute day and later work remain on side only.

### Clear yard, low detail watch

PART=family passed after clearing the fern. The attached open-stone shot shows both faces, stone and bowl. The hand turning the peg still uses a pose layer, without a constrained grip. 055zzzq now carries a deck-only fog range from the actual distance through 055zzzb to 031's staged objects and cast. It does not increase the terrain draw distance. Added mild convergence on Eagle Eye and a low-detail projection check in PART=watch. Inspect open-watch and its new screen projection assertion before calling the watch verified.

### Frame review on seed 905357006

Both mill replies passed. The new watch projection check passed with zero page errors. The ship centre is 53.97 m away, beyond low detail's 44 m fog end. The deck fog ends at 88.97 m. The screenshot shows caravel, sails and boat, with Diego and Samuel in the cast. View qa/lisuna-cinema/open-watch.png. Rechecking the general smooth-frame and eagle-eye tests with real rendering enabled during their checks. Continue the open days plan in section 3.

### Keep the two leads separate

The watch now passes the saved founder's DNA and age to the man under the stern lamp just as the ambush does. Eagle Eye spends the focus in prep16.focus, with the founder's core restored synchronously. Rest restores up to 13 focus per hour. Reversed incorrect left and right prompts. tests/ship-watch.cjs now checks three uses and intact founder focus. Rebuilt, syntax and clock tests passed. The night sightline still needs a shot.

### How tall we were · The lamp

055zzzs places two rows of notches near the actual ravine meeting, falling back to the walk for old saves. Nothing points to the first strand. Listen at night for two answering taps, with no identification. The marks echo in Lisuna's own thoughts during the ambush. At the Potter’s door after dark, 033 supplies Elin's line. Stand with Amara or stay away. Only Amara can quiet this call and her true name for Elin stays unheard. After the date gate in 055zzzc the same voice record carries it to the founder’s world. Tests/valley-voices.cjs covers both outcomes, hidden tabs and the acoustic pattern. The build, syntax, open-days and lisuna-days passed. Verify the two shots via PART=valley on the real island. The revised scratch smooth-frame run enabled real rendering after the menus, including lazy shadow draws, and passed without page errors.

### The spring path

PART=valley passed on 905357006 with no page errors. Reviewed open-notches and open-lamp. The marks are visible on the bark, with the two actors together at the yard. No early change to the founder’s timeline.

[G] 055zzzt stages Gil and Battista on the real last stretch of the well path from 08:00 to 11:00 on mornings 2 and 3. ↓ Plans → Shadow the men, B to get low. Listen behind them, then Y at the bundle during a stop. Retry from detection with a 2.5 second head start or leave after three failures. Each morning has one decision. At breakfast the next day Ralena interprets “al alba”. The save carries water[day], items, intel.words and flags.waterSpoiled. The choices still need an encounter payoff in 055zzzg and a late translation for day 3. Rebuilt. node tests/water-party.cjs, open-days, lisuna-days and valley-voices passed. PART=water controller run in progress, staged at the bundle. Check its shot before signing off. Separate scratch Eagle Eye regression reached III but missed the second activation and timed out. Retest with a rendered frame between pad releases.

### At the knot

PART=water heard all three fragments and persisted the knife with no page errors. First image revealed an unsupported 'reach' pose and an obscured jug. Added kit16, a kneeling reach that stops and listens, plus a tied cloth roll, visible jug and lower angle. The camera keys now separate capture from theft. Rebuilt and passed water-party. Run PART=water again on desktop and DEVICE=iphone and review the lowered shot. Verify small screens can still see the bundle above the options. Real fingers have no IK target.

### The jug in the ravine

[G] The water party left a suspended jug along the approach. At Day 3 home, Y asks Ralena to interpret the fragments if she missed them at breakfast. In the ambush, approach the sling behind Mateo, crouch and press Y (E or Jug). A knife cuts close, cord pulls from a few paces, flint hits from further off. The first usable tool in theft order is offered. One attempt per approach. Listen for the impact. A brief head start forgives footsteps behind him but his frontal sight and the final crouch still count. Spoiling the water independently opens intervals when the men go back to refill. Lisuna keeps the bone and Mateo keeps his own blade. Rebuilt. water-party, open-days, encounter-motion, lisuna-days passed. Check the new PART=hunt KIT=knife fixture with Xbox controls on 905357006. All tests/eagle-eye.cjs assertions passed in the scratch browser on retry with two explicit release frames, rendering every sixth frame and on presses. No shipped Eagle Eye change for this.

Next check the two updated water shots, then the ambush. The fight and water fixtures stage their starting positions. They do not verify the uninterrupted walk from supper.

### The smallest shell · work in progress

[G] At Plans during open daylight choose Gather limpets with Ivo. On the wet rock press Y / E once each time the wash draws back. The rhythm is local to the activity. [S] Opening line tg3Limpets is from 041, shore criteria from 038 sea119Build. [G] Ivo saved a little shell that Aulinai used to wear in her hair. Ask him to thread it or blame him for the watch. The trust value is prep16.family.ivo, the reward 9 personal focus and a story change at the third breakfast. It does not touch the founder’s provisions. MORTAL16 hunger and the Oren round-up are still open. Test with PART=pool, SHARP=1 for the second reply. First desktop attempt saw no ambient sea plan in the test browser. Added a fallback using actual shore cells and a wet rock prop, restricted to walkable ground outside 32 m of the unmarked strand. Attempt again before release. Unit tests in tide-pools caught and fixed two lifts within one wash.

PART=hunt KIT=knife passed the translation, distraction, bone and no page error checks, but the first image faced away from Mateo. Now point the camera at him once when the leg starts and enter low after the berth shortcut. Recheck the new projection assertion. Widened the theft framing for short screens after desktop and phone passed. Build and syntax passed, as did tide-pools, water-party, lisuna-days, open-days, valley-voices, ship-watch, day-rates, ralena-memory and encounter-motion.

### Queued checks · 21 Dec (Claude, from 1acc19c)

All five ran one at a time on seed 905357006 and exited 0 with no page errors:
* `SHOTS=S04-tree sisters-wood-play`: PASS.
* `DEVICE=iphone aulinai-lead`: PASS. Aulinai stays ahead (closest 7.22 m, her top 5.85 m/s, Lisuna 4.22 m/s) and the meeting choices appear.
* `PART=hunt KIT=knife`: PASS. In open-distraction.png no cardón fills the frame now; Lisuna stands in the wood with the marker 14 ft east. Mateo himself is hard to make out in the still, though the projection and plant-filter assertions passed.
* `PART=pool SHARP=1 DEVICE=iphone` and `PART=pool`: PASS, both replies saved. Framing nit, not fixed: the `limpets` lens hangs over the water, and dark shore rock fills the left quarter of the frame on the phone (iphone-open-pool.png) and both sides on desktop. The view search in 055zzzc `view()` accepts it because nothing sits between the lens and the subject. A tighter `prefer` angle or a near-occluder check would clean it up.

### Oren's goats · tested (21 Dec, Claude)

[G] In daylight on Day 2, Plans offers "Help Oren bring the goats down". Oren waits at a pen of stacked dark stone, a half ring against a rock face (`find` in 055zzzv: dry ground 18–56 m from home with a rise of 2+ blocks behind it and a walkable slope in front, at least 24 m from the fold, 32 m from the unmarked strand and 10 m from the spring, reachable from home). Y beside him plays "The high goats": he opens with the Keilan call *Keremili, tamoki tole.* (Goats, go home; passes tools/keilan/check.cjs). The fold is out because Oswin is tied in it and the goats smell him; the men on the ship can see the slope. Then four real `goat72` entities graze 9–13 m below the pen.

[S] Grandin's flight zone and point of balance, and the MLA goat factsheet, in docs/plans/OPEN-DAYS-SOURCES.md. [G] Each goat moves away from Lisuna inside 4.6 m (faster the closer she is), regroups with the herd, is drawn towards the gap near the pen, and is pushed off by Oren, who stands at the side of the gap as the wing (pose `herd16`). Sprinting within 8 m makes a goat bolt in a random direction with a bleat (the game's goat-bleat.mp3, spatial through islandMix16). A goat more than 38 m from the pen is left on the cliff. A goat that reaches the pen through the gap settles at its own place. The round-up ends when no goat is free, after 210 s, or at 18:00. The ending scene's lines depend on the count and on whether she ran; then she replies kindly ("You shouldn't have to do this alone.") or sharply ("You let me think it was her on the path."). Saves: `prep16.goats16` (pen site), `prep16.flags.herded`, `prep16.flags.goats` (count), `prep16.family.oren` ±1, all optional. remember68 note `goats16` for Oren. The third morning gains a line: a gourd of milk on the step (kind) or his goats bleating while he walks past the door (sharp).

Engineering: the goats live in module scope, not in the open-day closure, because each scene rebuilds the open day. Nothing is saved mid-round-up: after a reload the route resumes at "Talk to Oren". The world's `updateEnt` skips them (`e.lisuna16`), and they are spliced out of `ents` when it ends or the route is left. The step allocates nothing.

Tests:
* `node tests/round-up.cjs` (synthetic hillside): walking round wide and in behind pens 4/4 in about 45 s with no scatter; sprinting at them scatters them and loses all 4. Both replies, goats removed.
* `PART=goats node tests/lisuna-cinema-play.cjs`: controller run on the real island, stick only, no sprint. 4/4 penned in 70 s; kind reply saved; no page errors.
* `PART=goats SHARP=1`: 4/4 penned in 66 s; sharp reply saved; no page errors.
* Shots: goats-oren, goats-talk, goats-herd, goats-pen.

Known: the pen found on this seed sits at the edge of the village (a well and round houses below it), not on a high cliff, because the scoring prefers a real rock face near home. The pen walls have no collision; goats only enter through the gap. Herding now costs food and Oren gives milk (055zzzx).

### The whistle · §3.4 (21 Dec, Claude)

[S Jessie] Recording supplied 21 Dec: game/audio/voice/lisuna/lisuna_whistle_01.mp3 (credited in CREDITS.md). While Lisuna walks freely, hold D-pad right (keyboard H) for 0.3 s to whistle. This is the same slot as the founder layout (BODYPAD16 D-pad right hold), and nothing else uses it in her island. Cooldown 4 s. Module `055zzzw-whistle.js` (HH.whistle16), sources in OPEN-DAYS-SOURCES.md "The whistle and who hears it".

* **Family.** In daylight Ivo (island.site.ridge) and Asha (L.asha) answer within 160 m with the same recording, pitched down and up, from where they are (islandMix16, spatial). A whistle while the water party is ashore warns them: `prep16.warned16.{ivo,asha}`. The spec said `prep16.family.{ivo,asha}`, but `family.ivo` is already Ivo's trust (tide pools), so warnings have their own field. The third morning gains lines for a warned Ivo, a warned Asha and a heard whistle (`flags.heard16`).
* **The men hear it.** If Gil or Battista is within 45 m while the party is active, the moment is saved (position, tod, the party's walk age, crouch) and they come to the spot. Within 90 m they only look up.
* **The chase.** They follow the game's path search (findPath, re-planned at most every 0.8 s) and step to the standing level nearest their feet, so roofs and canopies don't block them. They see her as in the water party (line of sight, trunks, crouch), out to 26 m once chasing. They run at 4.1 m/s, 3.2 m/s after 24 s, and slow on climbs. They won't drop more than three blocks. She escapes when they lose sight of her for 5 s and then search for 7 s, or when she is more than 34 m away and unseen. A man in reach while she runs grabs her.
* **The fight.** Starts when she strikes, kicks or guards with a man within 2.8 m; breaking 4.5 m away goes back to the chase. Controls: LT guard, LB/RB step (14 stamina), RT strike (14), X kick (20); keyboard Shift, Q/R, F, X. Gil slashes with his knife (0.5 s wind-up): 2 damage, 1 through a guard, and a guard holds while she has 28 stamina. Battista lunges to grab (0.55 s wind-up): a step or distance makes him miss and stumble; otherwise she is grabbed. Hitting a man in his wind-up interrupts him. Her hp is 4, or 3 when focus is under 35. Theirs is 9 and 11. A man knocked down gets up after 5 s with 3. Recorded reactions come from 055zzzj.
* **Mission failed.** Grabbed or killed: "Retry from when they heard me" restores the snapshot and restarts the search; after three failures, "Go back to before I whistled" restores it without the chase.
* **Saves:** `warned16`, `flags.whistles`, `flags.heard16`, `flags.whistleFails`, all optional.
* **Wiring:** 055zzzp runs the whistle before the other open-day ticks and skips them during a chase. 055zzzc hides the water party's own draw during a chase, dispatches `whistleFail` and shows the hint after a whistle. 055zzzt exposes `lead`, `active` and an `age` setter.

Tests:
* `node tests/whistle.cjs` (synthetic): family answer (Ivo and Asha, pitched), no warning without the party; heard at 18 m, saved once, Ivo warned; a chase she escapes by dropping four blocks where they stop at the edge; a fight in which she lands 7 blows and is grabbed; retry restores position, walk age and the search.
* `PART=whistle node tests/lisuna-cinema-play.cjs`, seed 905357006: heard (men at 21 m); she stands and fights with RT and LT and lands 6 blows; Mission failed (grabbed); retry from the moment heard (position within 1.5 m, phase search); then a full-stick run back down the spring path escapes them; `flags.heard16` = 1; no page errors.
* Shots: whistle-heard, whistle-fight, whistle-failed.
* Earlier runs found and fixed: straight-line pursuit stuck at a step (now findPath); ground read as the top of the column, so they could not go under a roof (now the nearest standing level); `lisunaVoice.cue`, not `speak`.

Frame note: on this seed the spring path passes through a round house 22–44 steps above the water, and the test's open-air filter found no clear spot there, so all three frames are indoors. Gil's strike pose (an119 'cross') reads oddly in first person. An outdoor shot and a closer look at the strike are still wanted.

Not built: the shepherd's pole vault, and a heard whistle anywhere other than near the water party. Mateo on Day 3 doesn't react to whistles. After an escape the men return to their walk at once, which can be a visible jump if she is still watching.

### Her body: exertion and meals · §3.4–3.5 (21 Dec, Claude)

Module `055zzzx-open-body.js` (HH.openBody16). Sources and the [G] numbers are in OPEN-DAYS-SOURCES.md, "Exertion and meals".

* **Kept apart from the founder.** Lisuna's energy lives in `prep16.body16 {fuel, ate, day, said, spent}` (optional; an old save starts Day 2 with 400 kcal, after the supper and before any breakfast). It uses HUNGER16's units (kcal, METs on the game clock, 50 kg) but never touches P.hunger or the founder's DNA.
* **Cost.** Each open-day frame picks one MET: rest 1.3, walk 3.5, run 9.8, swim 6, herding 4.8 while Oren's goats are out, fighting 10.3 in the whistle fight. Climbing adds 0.59 kcal a metre. Waiting and sleep in Plans cost 1.3 or 0.95 an hour. The stone adds 40 minutes at 3.7, the limpets 30 at 4.
* **Meals, once a day each:**
  * gofio from Ralena after the stone, 450 kcal;
  * limpets with Ivo, 125;
  * Oren's milk when at least one goat is penned, 275;
  * bread on the third morning, 400, after 8 hours of sleep. After a hungry Day 2 she also eats Mother's piece, and the scene says so.
* **Stages:** fed; hungry below 150; empty below −500; weak below −1,100.
  * Empty: stamina ceiling 80%, refill 75%, focus −2 a game hour.
  * Weak: ceiling 65%, refill 60%, focus −4.
  * The whistle fight starts at that ceiling and refills at that rate. Blows are unchanged: fasting costs wind, not strength [S].
* **Shown:**
  * A thought at each worse stage, via the leg hint for 5 s. From empty on, it names an undone meal: "Mother has barley to grind at the house".
  * A stomach growl (oscillator on `master`) at each stage and every 60–95 s while hungry.
  * A slump layer on her rig (poseBones:pose, order 9150) while empty or weak. It applies only to castId orig.lisuna, only while body class `lisuna16` is on, and never in a fight.
  * In the scenes, when she is hungry:
    * Ralena opens the stone with "Si thusantha, kivo";
    * Ivo asks "Si molilne?";
    * Oren says "Roluu ithe. Si thusantha." (all checked with tools/keilan/check.cjs).
* **Retry.** A whistle retry restores `fuel` with the snapshot.
* **Wiring:**
  * 055zzzp starts it per open day, ticks it after the clock, passes the waited hours and returns `body`.
  * 055zzzc shows its thought when no chase is on, and adds the bread line.
  * 055zzzr, 055zzzu and 055zzzv add the lines and meals.
  * 055zzzw takes the fight's stamina from it and exposes `fighting()`.

Tests:
* `node tests/open-body.cjs`. Costs per real minute: stand 35, walk 93, run 262, walk uphill 115 kcal. A day of walking goes hungry → empty → weak with one thought each. The weak ceiling, the slower refill and the fight wind. Meals once each. The three Keilan lines. The breakfast after a hungry day (still hungry on Day 3). Sleep cost. The slump only on Lisuna and never in a fight.
* `PART=body node tests/lisuna-cinema-play.cjs`, seed 905357006. Day 2 with −1,200 kcal: the weak thought shows; a full-stick sprint stays at 65 stamina; Ralena's Keilan line opens the stone; after grinding, fuel is up by more than 300 and she is "empty"; no page errors. Shot: body-mill.

Regression after this change (seed 905357006, one at a time): PART=goats 4/4 penned in 70 s; PART=pool, three limpets and the reply saved; PART=family, the stone and the reply saved; PART=whistle passed twice. All with no page errors. The first two PART=whistle runs failed at the shared opening check that the clock moves during a 420 ms walk, before any whistle code ran. That check now logs `clock stuck` with the title and the leg trace if it happens again. Cause not found; treat it as a flake to watch.

Not built: no drink or thirst; no other source of food on the island (wild food, stealing from the shore party); the Day 2 evening has no meal (the plan has none); Mateo's time doesn't read `body16`.
Built 23 Dec: the slump and the breath now show in first person (055zzzzr FIRSTBODY16, docs/FIRST-BODY.md).
Built 23 Dec: thirst, the spring, fern root, dates and the sailors' biscuit, all feeding the supper on the third morning (055zzzzu WATER_FOOD16, docs/WATER-FOOD.md). Still not built: Mateo's time doesn't read `body16`.
Built 23 Dec: the second night after the bite breaks with the bite as a dream (KILLMEM16's look), and at home she wakes to Ralena humming at the hearth; away from home there is no hum and it costs more (055zzzzv BITENIGHT16, docs/BITE-NIGHT.md).

## Resume here

Fetch origin/gameplay/first-light-landing and branch from its current tip. Keep the completed work there. Only Ralena’s memory up to 45dbebd was released on main. Never roll main back or overwrite the separate working copies. Read AGENTS.md and CLAUDE.md first, then docs/plans/LISUNA-OPEN-DAYS.md and OPEN-DAYS-SOURCES.md. Update this log in each commit, build game/hollow-hearth.js from source/main with ESBUILD pointing to esbuild 0.25.12 and python3 build.py, check source/main/INDEX.md line counts and node --check game/hollow-hearth.js, then push and verify the remote hash. No Blender.

### What to check first

* Latest phone water-party shot qa/lisuna-cinema/iphone-open-water.jpg passed virtual pad Y → knife including saved items and no page errors. The wider angle keeps the entire bundle above the buttons. This is Chromium emulation, not a phone or physical pad.
* PART=pool passed on desktop after the lazy terrain fallback. The first ledge was dark under an overhang. The latest change uses shore18.oceanMap and looks out to sea, moves lifted limpets into the bowl and updates the count immediately. Rebuilt and passed node tests/tide-pools.cjs. Verify new PART=pool on device, both selection and shot. Check third morning thread and blame variants. Preserve Aulinai’s death as an optional return, never a waypoint.
* PART=hunt KIT=knife reached the correct translation and diversion with the bone intact. After the yaw fix Mateo projected at (520,309) in a 1040×620 viewport, but a cardón filled the frame. The latest 055zzzb and 055zzzg now pass lane16 through the approach stage to the plant visibility filter. No vegetation is deleted. Check open-distraction.png manually. A centred projection alone did not prove visibility. The new assertion checks the filter too. If it still fails inspect C117.stage and drawFlora119/ibAdd in 036. Keep the player’s look free after initial placement.
* In this same Cloud machine only, ../scratch/mem/progress plus sisters-wood-play.log, aulinai-lead.log, hunt.log and pool.log track sequential queued runs. Check timestamps before trusting a past pass. The hunt and pool logs are replaced each run. Results after this checkpoint are unconfirmed. Copy only verified shots to qa/lisuna-cinema. If unavailable use the repo commands below. Run one heavy browser at a time, with Playwright installed and CHROME pointing to Chromium.

```sh
export CHROME=/usr/bin/chromium ISLAND_SEED=905357006 FULL=0
SHOTS=S04-tree node tests/sisters-wood-play.cjs
DEVICE=iphone node tests/aulinai-lead.cjs
PART=hunt KIT=knife node tests/lisuna-cinema-play.cjs
PART=pool SHARP=1 DEVICE=iphone node tests/lisuna-cinema-play.cjs
PART=pool node tests/lisuna-cinema-play.cjs
```

### Remaining design work

Keep playing as Lisuna until the voluntary third-day attempt. Mateo’s backstory comes in fragments later. Preserve the father question → silence → Ralena’s private memory → cutoff. Avela was killed before Lisuna’s birth and never turned. The shore parties and Ivo are playable parts of the approved plan. Still open are the pole vault, changing routines and village memory, the shepherd’s pole evidence decision, night danger and an uninterrupted controller run from supper. Do not call these complete. The queued frame checks and the Oren round-up are done (21 Dec). The whistle (§3.4) is built (21 Dec). Exertion and meals (055zzzx) are built and tested (21 Dec). Her people's routines, the three ways they see her (warmth, trust, respect) and all their lines are designed in docs/plans/ISLAND-PEOPLE.md (research: docs/ISLAND-PEOPLE-1495.md). That design is not built: Jessie asked for the doc first, with hunting to be built next (food she brings is how the household eats; a kill left uneaten opens the waste and rot system). After hunting: build the people doc, night danger, and an uninterrupted controller run from the supper. Existing goat72 and drawFauna72 in 011, fold and spatial bleats in 055zzzc, and 055zzzr/055zzzu provide the hooks. Keep handoffs current as each piece lands.

## Hunting (055zzzy-open-hunt.js) · 21 Dec · WRITTEN, NOT WIRED, NOT TESTED

**Selling a kill, 21 Dec late** [S Jessie: "Both", another hearth and the Castilians; screens from Jessie's design,
docs/reference/trade-ui-codex.png]:
- **Where she can trade.** Carrying a kill (not a lizard), in daylight, Y / E opens a trade screen (`HH.trade16`,
  055zzzzd):
  - **Dara's door** (`L.dara`): "Trade at Dara's hearth". Cord for the bundles; Dara does not haggle.
  - **The Castilians' landing** (`site.land`, within 9 m; not the black sand, where the strand scene would end her
    leg): "Castilian trade" with Diego standing there. Coin (3 maravedís a bundle) or, for two bundles or more, a
    knife. X counters: once he gives a little, then maybe "¡Ladrona!", and a third push gets a refusal. That kill then
    won't sell to him (`k.refused16`).
  - **Home:** "Keilan sharing". A gives it to the hearth; X asks for supplies (flint or cord, `p.horaa16`, a debt to
    the house). Both deliver it.
- **Bundles.** A goat is 4 bundles, a kid 2. Selling some keeps her carrying the rest (`k.soldN`); selling all makes it
  `st:'sold', to:'dara'|'castilian'`. Coins go to `p.coin16`, items to `p.items` (both used by the attempt, 055zzzt).
- **The cost.** UNRAVEL16 counts every sale against her, and the supper tells it.
- **The screens.** Use `<section>`, since `body.lisuna16>div` is hidden. They re-attach if her act rebuilds the page,
  and hide her own thought caption (`#lisunaTalk`) while open.
- **New exports.**
  - `say(t,s)` shows her thought;
  - `debug().kill(e,how)`;
  - `trace().shore`, `.items` and `.coin`.
- **Her aim.** The throw's scatter adds `HH.unravel16.aim()`.
- **Test:** `PART=unravel` in tests/lisuna-cinema-play.cjs, screenshots `qa/lisuna-cinema/trade-*.png`.
- **Script, with branches on The Sisters:** docs/scripts/lisuna/day-02/the-trade/. The landing branches (Tavi and
  Hesa at the watch) are written, not built.

Jessie: "make it so that she has to get food, and that's how they're gonna eat. But if she happens to kill an animal that
she doesn't eat, or she just leaves it there, that's how it introduces that system" (the people system,
docs/plans/ISLAND-PEOPLE.md). The module's header holds the design and the sources. Its research section in
docs/plans/OPEN-DAYS-SOURCES.md ("Hunting and the kill") is still to be written, from the header's [S] list.

The module builds and passes `node --check`, but nothing calls it yet. Paused when Jessie asked for the stalking Eagle Eye.

Exact wiring still to do:
- **055zzzx (body):** in `tick`, replace `if(busy==='herd')…` with `if(MET[busy]&&busy!=='fight')met=Math.max(met,MET[busy])`.
  Pass `'carry'` while `quarry.carrying`. The hunt module adds MET.carry=7 and MET.dress=4 itself.
- **055zzzp (open days):**
  - Add `const quarry=HH.openHunt16?.start(ctx,p,L,id,dry,reachable)` and return it as `quarry`.
  - Add `quarry?.menu(choices,back)` in `menu`.
  - In `tick`, after the whistle-busy check, call
    `if(quarry?.tick(dt,leg,b,held,use,y,whistle?.busy()))return;`.
    It returns true when it used Y, which must come before the begin, mill and pool uses.
- **055zzzc (days):**
  - Add `open?.quarry?.draw()` in `cast(h)`.
  - On the third morning, put `HH.openHunt16?.supper(story.prep16)` before the bread offer.
  - In `remember()`, add `HH.openHunt16?.remember(story.prep16,note)`.
- **Test:** `tests/open-hunt.cjs`, on the pad:
  - throw at a goat, finish it, shoulder it, deliver it, check the supper text;
  - a second run leaves a kill, checks that the third morning says Oren found it, and that `people16.op.oren` respect fell.
