# Esmaru in 1495

[S] Jessie chose the 1490s after European contact in the Caribbean, a fictional island blending the Caribbean and the Canaries, and one art direction across gameplay and cinema. The three supplied boards establish a low forest horizon, blue shadow, warm faces and a clear silhouette at contact.

[G] The campaign opens in 1495, three years after Columbus's first Caribbean voyage. The year is a production choice. Esmaru has its own history of visitors, raids and sickness. Lisuna is at home here before the ship comes into view. No documented expedition visits this island. The Keilan have their own language and history. Do not borrow the identity or ceremonies of a particular Caribbean or Canarian people.

[S] [Virgin Islands National Park, Nature](https://www.nps.gov/viis/learn/nature/index.htm) describes mountainous land falling sharply to beaches, seagrass and reefs, with both dry and moist forest. [The weather research](CANARY-YEAR.md) records the trade winds, cloud belt and winter Atlantic swell. [Island references](island/PHOTO-BRIEF.md) document volcanic rock and steep coastal relief. [The plant record](INVASIVES.md) distinguishes arrival dates from actual establishment.

[G] Retain the peak, ravines and cultivated slopes. **Every beach on the island is black sand** (Jessie, 23 Dec 2026: "Remember it's black sand"). This page used to give low sheltered bays pale shell sand over a light seabed. That is withdrawn, and since 23 December the game draws black sand everywhere ([the village realism pass](VILLAGE-REALISM.md)). Sheltered bays keep their seagrass and quieter wash. The coastal mask, walking resistance and attenuation are invented tuning. Keep imported golden dune sand in the modern time cave. The new date does not populate fields with every crop carried across the Atlantic.

## One light across the island

[G] Start with basalt, umber, chalk and muted leaf green. Reserve clear turquoise for sun over a shallow bed. Warm ochre catches skin, worn cloth and wood. Give leaves a cooler underside. Let the same sky put blue in the shadows of a face, a roof and the forest. As dusk falls, keep enough reflected light to read the hands against the trees. Dread and fog can shorten sightlines. Fire is a local source of warmth. Avoid changing the palette when the camera changes hands.

## Continuity

[G] Preserve the actual date of the Toledo riots. Samuel was a child then. His family fled, and he trained later. Retain historical citations and the original titles of costume plates. Keep existing save identifiers, island seeds, calendar length, family ages and the modern cave distinct from the campaign year.

## Handoff for gameplay/first-light-landing

Start here and read AGENTS.md and CLAUDE.md. The previous voice and controller release is 811a4fa on main. Keep checkpoints on gameplay/first-light-landing. Only fast-forward main after the release checks. Preserve any unrelated remote changes.

1. Use Node 22 or later, esbuild 0.25.12, Python 3, Playwright and Chromium. Run `python3 build.py` and `node --check game/hollow-hearth.js` at the root. Never edit the generated bundle directly. Set ESBUILD to the executable and CHROME to installed Chromium when needed.
2. The date and opening live in 055zz and the earlier menu and story fallbacks. Match Samuel in game/story/cast.json to 029 and his two dialogue sources. Keep the 1449 historical event. 000 shares the light response, 012 handles foliage, 031 objects, 038 terrain, 045 the atlas, 055zzd swell and 055zzzb surf. C.b uses 128 as neutral, lower values for algae, higher for shell. The old three textures are sufficient.
3. The first build passed the syntax check and focused Node checks for lisuna-days, lisuna-vigil, lisuna-route, lisuna-shore, lisuna-warning, first-strand, low-run, wild-voices, lisuna-talk, lisuna-cinema, close-combat, ground-combat, pale-bite and encounter-motion. Run each as `node tests/NAME.cjs`.
4. In Chromium run one at a time. Use `ISLAND_SEED=905357006 PART=strand node tests/lisuna-cinema-play.cjs` then PART=hold and PART=bite. Check both people are in view over the steep shore. Check foliage and the roof in Dara’s daylight shot, the hand at the fold, and run `SHOTS=thought node tests/first-encounter.cjs` through the refuge. Inspect qa/lisuna-cinema and qa/lisuna. A prior Eagle Eye test timed out taking a screenshot on software rendering after markers appeared. Repeat with rendered samples and allow time for capture.
5. The revised production briefs are in docs/briefs. Earlier PDFs and original research remain as historical references. On iPhone 13, check physical input, screen legibility, frame pacing and memory after a long walk. Preserve pixel caps, fixed logic and existing saves.

## First person and the village

[S] Jessie supplied compressed_under19MB.mp4. At 19–27 seconds, close rock and wet ground give way to distant cliffs. At 44–50 seconds, white water breaks around rocks. Keep that feeling of scale in color. Play through the character’s eyes. Directed exchanges can show both people. Use a small compass and a destination without ground arrows.

[S] On iPhone 13 launched from the Home Screen, The Cliff Watch showed houses suspended above the downhill side of the village on the way to Asha. The ground was there. [G] Check all six structure footprints against actual ground and support the outer edges on a slope. Preserve door, prop and pathfinding heights and older saves.

The direction is documented. The gameplay camera, village and steep shore changes are in progress. On seed 905357006, hold and bite passed. The strand script passed but the picture showed a steep bank blocking Aulinai. Do not accept the shot on pitch alone. Changing the global strand selection also moved combat to a blocked lane. Keep the original site and fix the local staging.

### Eye height and the first steps

[G] 012 seats the six homes from the ground under each floor. New villages have three elevations and stone thresholds. On load, an older intact site gets support in place once. Do not move saved homes or doors. 013 keeps the compass and destination. 039, 055zzzb and 055zzzg use the player's eyes, including the pin. 031 passes the eye flag to the supplied bodies. 055zzz7 and 055zt suppress the head and hair of the person holding the view. S.previousView16 retains a prior third-person preference.

Node checks above and tests/vale-footing.cjs passed. In Chromium with the Xbox pad on 905357006 the initial village capture showed floors at 28, 29 and 30, the lens 9.5 cm ahead of Lisuna, and no GL error. See qa/lisuna-cinema/cliff-watch.png and qa/lisuna/encounter-approach.png. Repeat PART=village with the added footprint assertions and walk to Asha. The first strand now shows both people but a wall crowds the shot. The full controller run and iPhone Home Screen check remain open.

[S] Jessie confirmed Mateo for the chapter. The flight stays in first person under stick control at night. Look back at the ship, cross the ravine and see the village fire. Aim for three to five minutes on foot between landing and village, with distinct habitats. Spend time on the birthday before pursuit. Layer moving leaves, wildlife, breath, warm fire and deep blue moonlight. Bring homes and paths into the same materials.

### Coastal road and footing

[G] New landings now prefer 161 m from the target house, favor a blocked view and trace a 295–440 cell walk through a wooded shoulder to the well when possible. Retain the direct reachable route if the bend would double back or isolate the landing. Save the actual track. Distance and speed must be measured on the final island. 055zzv uses the pathfinder to wear the standing homes' approaches into the shared soil map. The ash, earth and small stones respond to water. 055zzzg samples support across the foot and tests the same smoothed surface used by the player. The previous voxel test stranded the attacker.

On 905357006 the virtual pad passed detection, missed grip, LT guard, both sidesteps, manual counter, bare fist and a bone strike closing to 0.82 m. Verify the rest of the journey and the new path texture on the next build. Jessie wants a seated four-minute playable dinner with optional gaze interactions, neighbors leaving, Aulinai's place, and a question about Father. Retain bread and knock choices.

### Supper checkpoint

055zzzk-birthday.js is the table, guests, food, gaze and dialogue timeline. Read LISUNA-FIRST-NIGHT.md. Use PART=birthday with the cinema command. On 905357006 the new landing track measured 324 path cells. At 1.4 m/s that is about 3 min 51 s on level ground. Actual time varies by stick and slope. The controller completed ambush through refuge with seven voiced reactions and the founder restored. The supper controller test passed conversation and eating. The 240 s test passed through the original bread decision. Repeat after the dialogue and memory pass.

### Ralena and Aulinai

[S] The birthday smile reminds Ralena of her husband. “He left us” is grief. Jessie wants her memory acted on the island, using the seven original takes in order on ralena-ptsd at f0cd69e. Preserve the story constraints in LISUNA-HANDOFF.md. The father never turned. Lisuna cannot have seen him. The sister is alive only in the memory.

[G] 055zzzk stages dinner. 055zzz6 owns the choices and passes the same seat to 055zzzb. Two quick waves mean it’s safe. The second comes late. The distant figure and close view are one actor. 055zzzg stages the later flight at night. On 905357006 PART=village passed with six supported footprints at three elevations, no arrows, the controller walk to Asha and zero GL errors. Moved Asha nearer the village afterward. PART=wave found a 0.1 mm vertical correction at handoff and villagers in the close-up. Applied the grounding offset before the shot and biased the location away from houses. Repeat PART=wave, PART=birthday, PART=village and SHOTS=woods node tests/first-encounter.cjs on the new bundle. Verify the phone separately.

[G] Merged f0cd69e as an asset-only checkpoint. The seven MP3s are unchanged. Next connect them at “Where? Show me.”, freeze the supper clock, then return to the same plate and gaze.

### The tide line • current handoff

[S] See LISUNA-FIRST-NIGHT.md, the story constraints in LISUNA-HANDOFF.md, CONTROLLER.md and the asset list under game/audio/voice/ralena-ptsd. Keep the MP3s unchanged. The working English captions are listening-based interpretations of the Keilan recordings. Confirm the name heard as “Avela” before treating it as canon.

[G] The new stage in 055zzzl owns voice timing, camera positions, actors and their pose layers. 055zzzk holds the supper on the ground, 055zzzb gives the active shot a separate look offset, 055zzz6 ducks the score, 052 shares the ocean flood fill and 001 reads a shot-local fog range. Rebuild with python3 build.py. Run PART=memory, PART=wave and PART=birthday as described above. The first run with the seven voices passed through the return and the plate. The coastal pass has verified locked translation with both sticks and seven decoded tracks, with new captures in progress. Check fog density, grip contacts, garment clipping and the final hold at phone size. The rougher checks for story, eagle-eye and dragon-tree had earlier failures (speaker label, timeout and missing near draw). Repeat them before release. Do not release to main from this checkpoint.

[G] The pad moved the view while P and lean stayed fixed. At 1.62 s and 4.04 s the costumes passed inspection by group, but a tree behind the raider merges with his silhouette. Reselect for open water beyond the actors before keeping the final images.

### Current checkpoint • coastal captures and small devices

[G] Work on gameplay/first-light-landing. Main is still the voice release. The call “Avela” and the English performance translations are provisional. A direct recording is the source for each of the seven cues. See qa/lisuna-cinema/memory-*.png and birthday-ralena.png. The new sea selection clears the tree and narrows the lens for recognition. On seed 905357006 PART=memory finished all eight screenshot checks, right stick and stationary player, correct outfit groups, the seven voices and the return at “He left us” with no page errors. This was before the latest performance pass. The 14 focused regressions in the earlier section plus tests/ralena-memory.cjs, tests/vale-footing.cjs and tests/lisuna-reactions.cjs pass on this bundle.

[G] The new performance code runs the normal governor during the playable opening. Pace only the draw, read input every poll. The survey yields between rows, the renderer culls off-camera actors, and the voice queue keeps only the current and following decoded tracks. Keep the regenerated game/hollow-hearth.js with the sources. The eight pictures were captured in desktop Chromium using selective rendering. They establish framing, not hardware frame rates.

Next checks, in order, one Chromium at a time, from repository root. Logs on this runner are /tmp/first-woods, /tmp/device-iphone and /tmp/device-chromebook. The woods run has started. The other two are queued. Repeat any missing log on a fresh runner. Keep future changes and QA on the same branch.

```sh
export CHROME=/usr/bin/chromium ISLAND_SEED=905357006 FULL=0
SHOTS=woods node tests/first-encounter.cjs
DEVICE=iphone PART=wave node tests/lisuna-cinema-play.cjs
DEVICE=chromebook PART=village node tests/lisuna-cinema-play.cjs
PART=memory node tests/lisuna-cinema-play.cjs
PART=birthday node tests/lisuna-cinema-play.cjs
```

[G] The iPhone 13 and 14 share an 844 by 390 landscape viewport at DPR 3. Emulation checks controls and budgets. Actual phone and Chromebook performance remains unverified. Check Home Screen cold launch, resume on interrupted audio, ten minutes of play including the shore and the woods, dropped frames, heat and memory on real devices. No version bump on this branch.

### Briefs and run check

[G] The Bible, Art, Language, Music, Gameplay and Development briefs now open with the new scene. Verified both DOCX containers and all four PDF page counts. The first forest controller run with night lighting reached shelter and started homeward. The left stick test held Lisuna stationary before moving. See qa/lisuna/encounter-woods.png. The route on this seed was 91 cells to shelter. The separate 324-cell coastal road is not a timed three-to-five-minute escape. Measure and extend the woods route if needed. The last two device runs are still queued. Review the active logs listed above.

[G] `node tests/first-light-budget.cjs` passed the simulated frame-time sweeps on iPhone 13, iPhone 14 and CrOS. See IPHONE.md. The touch harness accepts the Home Screen audio wake prompt. The full woods test has entered escape after treatment. Device play remains queued behind the refuge.

### Device checks and the visible hillside

[G] SHOTS=woods passed through refuge and restored the founder. The Chromium iPhone profile passed touch look, the two-track peak through all seven voices and the handoff to walking. The Chromebook profile passed through Asha. The first phone table capture was black behind the captions. Apply resolution changes at the next real render so that a skipped poll cannot clear the canvas. A second phone capture in qa/lisuna-cinema/iphone-table.png shows the family and fire. Aulinai has a specific Keilan shift, shell beads and a worn rush skirt in her two appearances. Repeat the wave check after the costume change. Hardware FPS and Safari remain unverified.

[S] Jessie sees a home floating in the Cliff Watch capture. The solid-cell probe missed the visible gaps. Next close the exposed edge of the turf and the doorway in the actual house mesh, test it from downhill, and keep the passage walkable. Keep the before image qa/lisuna-cinema/chromebook-cliff-watch.png for comparison.

### Terrace repair • current work

[G] The second phone pass showed the dinner with the world behind it, then the memory, touch drag, seven voices with two decoded tracks at peak, wave and first steps without a page error. The clothing change gives Aulinai a consistent Keilan shift, beads, cord and rush skirt. See qa/lisuna-cinema/iphone-*.png.

[G] The first support layer measured five cells from the centre while the turf extends 6.98. 012 now carries soil past the edge, fills shallow hollow columns on an older site, and stitches the actual turf vertices to a continuous basalt footing below the surrounding grade. The door is part of the circuit. The stone courses are baked into the existing mesh. 011 includes world and elevation in its cache key. The old boolean seating stamp upgrades to 2 once. All 14 focused checks plus node tests/vale-footing.cjs passed, including a hollow terrace and 360 radial sections through the rendered triangles. The live inspection is running in /tmp/vale-night. Reproduce from the repo root with the following command. Inspect daylight images before calling this visually complete.

```sh
BANKS=3 DEVICE=iphone PART=village CHROME=/usr/bin/chromium FULL=0 ISLAND_SEED=905357006 node tests/lisuna-cinema-play.cjs
```

### First downhill inspection

[G] The phone profile on seed 905357006 reached Asha by stick with no page errors. See qa/lisuna-cinema/iphone-cliff-watch.png and iphone-bank-{0,2,3}.png. The low sun views show contact under the rim, but the straight lip, brick cubes down the front and gaps between wall stones still read poorly. Keep the solid stair cells and replace their exposed surfaces in the existing house pass. Inspect from the common again after a rebuild.

### Straight walking and the common • gameplay/first-light-landing

[S] The current Gameplay and Controller brief, “Through their eyes”, assigns look to the right stick. The Reference Art brief, “From a footstep to a ridge”, calls for broken edges, dark stone set in earth, warm timber and woven fibre. Use the 1495 briefs and the island art standards for both views. Keep the seven recordings and Lisuna’s ignorance of her father’s death intact.

[G] In 055zzzb the route turned the view and a timer wrote a sine wave into lateral input after 450 ms without cell progress. This included deliberate slow walking. Keep route guidance on the compass, with Y / E recovery only on request. The test player must now steer. Next verify a held heading, the walk to Asha, the ravine and the unfinished downhill surfaces.

[G] Walking checkpoint. Removed route yaw, simulated sidesteps and timed jumps. Actual terrain stepping, deliberate jumping, strafing and normal stick deadzones remain. A drag now turns while moving so touch players can follow bends. tests/xbox-pad.cjs supplies right-stick input only for automation. The route test passed blocked travel, crouch, pursuit, free walking and touch. Rebuilt and syntax checked. DEVICE=iphone PART=village on 905357006 held the chosen heading with 0.06 left-stick noise, under 1 mm cross-track error over 0.49 m, then turned and reached Asha with no page errors. Next run SHOTS=woods node tests/first-encounter.cjs and inspect the downhill views after the house pass. Longer night and conversation runs and physical controllers remain unverified.

[G] 6024561 passed the longer SHOTS=woods virtual Xbox run on 905357006. The player steered through ambush, the fight, the 97-cell flight, the return to Ralena, the failed escape and crouched retry through the refuge. Four inner thoughts appeared, seven reaction clips played, all 30 decoded, the founder returned and no page errors were logged. The forest frame is qa/lisuna/encounter-woods.png. This verifies movement before the terrace art update. The next test is BANKS=3 on the phone profile above.

[G] First surface checkpoint. 012 now masks only matching cpath steps at the entrance, retains the solid cells and builds individual tread surfaces in the cached house mesh. 011 includes the hidden cells in its signature so a changed step invalidates it. Stones follow the tangent of the wall. Each surviving course has backing and the doorway stays open. 18 focused Node checks passed, including tests/vale-footing.cjs and tests/first-light-budget.cjs. The iPhone profile found 14 covered solid cells, zero uncovered treads and no WebGL or page errors, then reached Asha on the sticks. Daylight frames show a flat green skirt and conspicuously regular slabs. Next break the bank into rocky outcrops, stagger the noses and inspect bank-3 and Cliff Watch again.

[G] Second downhill pass. The green skirt is gone. The existing house buffer now carries a shorter turf edge, rough basalt along the exposed rim and broken, staggered stair noses with rubble at their ends. No added pass, texture or per-frame stone work. The synthetic downhill bank uses 11,298 vertices and the nine-tread fixture adds 4,752. On 905357006, BANKS=3 DEVICE=iphone PART=village passed again. All 14 stair cells remained solid and masked, the held line had under 1 mm drift over 0.50 m, the scene reached Asha and the page and GL were clean. Reviewed the three daylight angles and the predawn first-person frame. The surfaces still look stylised. The controller and rendering checks are Chromium emulations. All 18 focused checks passed after the rebuild. Next review the four older regression runs, then verify physical iPhone movement and frame pacing. Do not use a physical device claim for emulation.

### Landing regression • gameplay/first-light-landing

[S] With the sticks idle on 905357006, the old landing put Álvaro at (187.5, 22.02, 29.5). A trace of the first lateral writes showed pk119Slide moving him into the sea. His feet fell to 16.48. The canoe cargo and subsequent dialogue passed because tests/story.cjs moved him before Y. tests/eagle-eye.cjs then spawned wildlife at surfaceY = -1 offshore. The phone shadow test also sampled unrelated renders in wall time.

[G] Reworked Eagle Eye to check both stick clicks, the exact initial duration, dry positions at the real spawn offsets and every point of the lateral tracking run. Measure the canoe HUD before moving inland. CHROME now selects a local browser in tests/wild-arrivals.cjs. Virtual Xbox test on the original cliff confirmed markers, six prints, following XP, save/load and no page errors. Reviewed qa/eagle-eye. The dragon tree and story passed. Next verify the actual landing, canoe exit and adjacent-frame shadow check in progress. Use SEED=905357006 FULL=0 CHROME=/usr/bin/chromium with tests/story.cjs, tests/smooth-frame.cjs and tests/eagle-eye.cjs, one at a time.

[G] Landing correction. The idle trace implicated the automatic cliff slide in 040. pk119Grade now gives it and 052 the same slope measurement. Preserve real downhill slides. Select a low, dry, supported spot within eight metres of the boat, checking the first few route points before changing cove. Use the same checks on exit. Search actual cell centres so a narrow shelf cannot fall between spokes. Keep saved positions intact. The first iteration stopped idle drift but the bank was too high to disembark, so the second enforces the existing disembark height too. The 18 focused tests plus node tests/shore-rest.cjs passed, including an actual slide, 180 stationary ticks, occupied bank, reachable cells and wet support. Bundle rebuilt and syntax checked. tests/story.cjs now checks the real idle position and a reachable bank before interacting. A fresh controller run for the lower bank and Chromebook walk is queued. Inspect landing.log and village.log in /workspace/scratch/reg3 on this runner. A new-game landing can move along the coast. Recheck the first encounter if it does.

[G] tests/smooth-frame.cjs now compares adjacent frame numbers with the same live view and light. The prior eight-second wait could compare two unrelated sun positions under software rendering. The paired check requires a skip even if the old test would have accepted zero calls. Passed one draw and one reuse, the scale and detail steps, animation blend, phone budget, active simulation and zero page errors. The new capture shows the canoe from a dry foreground with the player holding the axe. Re-run with CHROME=/usr/bin/chromium FULL=0 SEED=905357006 node tests/smooth-frame.cjs. This is a functional check with sampled rendering, not a hardware benchmark.

[G] Landing verification on seed 905357006. The final story run measured zero idle displacement and a valid exit 4.71 m from the boat. The Y cargo action, charter dialogue, dark answer and saved route passed. Eagle Eye, dragon tree and paired phone shadow checks passed. The Chromebook village run measured less than 1 mm cross-track movement over a 0.50 m held walk, 14 covered stair cells, no wall gaps and no page or GL errors. See qa/lisuna-cinema/chromebook-terrace.png and qa/eagle-eye. These runs used an emulated Xbox controller in Chromium. Check real controller feel and mobile frame pacing on hardware.

[G] Two follow-ups from visual review and the longer run. A plant covers the speaker on the landing choice even though the projected eyes are inside the frame. Check a tighter camera and inspect qa/story/2-what-we-came-for.png. The woods escape stalled at route index 66 of 183, near (251.5, 108.5). Verify the lookout turn with SHOTS=woods ISLAND_SEED=905357006 FULL=0 CHROME=/usr/bin/chromium node tests/first-encounter.cjs. Keep steering fully manual and preserve Lisuna's thoughts on the way home.

[G] 055zzzb now prefers the later match when two nearby route points score exactly alike. The ship lookout can send Lisuna out and back along the same cells. Previously the marker and cues picked the incoming point even on the way back. No heading or position is written here. node tests/lisuna-route.cjs covers a doubled bend, stationary input and manual backtracking. All 19 focused checks passed. The same virtual controller cleared the stall at 66 and crossed 70 on the 183-cell flight. See qa/lisuna/encounter-woods.png. Check the remainder of this replay through refuge and the 30 voice decodes. For the account of her father keep the loss before Lisuna was born. Ralena owns the memory.

[G] The tighter lens still showed the plant and was discarded. Keep the original camera. The next change tests sightline culling for individual edge clumps in 031 during the choice in 055zz. Check node tests/landing-shot.cjs and visually review the story run before accepting.

[G] Controller follow-up on gameplay/first-light-landing. tests/lisuna-route.cjs now runs the actual 007 axis filter and 011 profile selection with synthetic jitter on both sticks. Heading and lateral input stayed steady for 180 frames per gait at deadzones .08, .16 and .28. Deliberate steering and strafe just beyond each band still registered. No changes to sensitivity or saved device settings. The long run reached the return to Ralena. Next verify the crouched escape and landing shot as above.

### Controller replay • gameplay/first-light-landing

[G] On 905357006 the 183-cell flight now completes. CHROME=/usr/bin/chromium FULL=0 SHOTS=woods ISLAND_SEED=905357006 node tests/first-encounter.cjs passed the early detection retry, missed grip, guard, last step, counter, the knife decision, forest run, Ralena's treatment, detection at the village, a crouched retry and the refuge. The founder returned. Four inner thoughts appeared, seven reactions played, 30 clips decoded and no page errors were reported. This test stages the ambush checkpoint with the boat warning, shielded lamp and cord home. It does not cover every story branch. Use SECRET=1 or LOST=1 for alternate states. Keep the QA screenshots from unrelated runs out of the checkpoint.

### Landing shot and final checks • gameplay/first-light-landing

[G] Keep the original establishing and over-the-shoulder shots. 055zz caches the speaker's eye height when the charter scene opens. 031 skips individual decorative edge clumps across that sightline while it plays. This leaves the rest of the bank and the physical plants, collision and stealth systems alone. No extra render pass. The previous angle-only experiment still had grass over the eyes and is absent from this build. Compare qa/story/2-what-we-came-for.png to the earlier obstructed view described above. The speaker's face is now clear. Jagged terrain and some peripheral foliage are still visible.

[G] Rebuilt game/hollow-hearth.js and checked syntax. node tests/landing-shot.cjs passed movement, height, peripheral cover and restoration. All 20 focused scripts passed, including the new deadzone cases. The final FULL=0 CHROME=/usr/bin/chromium SEED=905357006 node tests/story.cjs run in Chromium with a virtual Xbox pad and sampled software rendering passed idle position, reachable bank, cargo, answer on Y, saved Dark Path, one title entry and zero page errors. The fixture moves to the crew for the question. See the separate village and encounter runs for actual stick travel. For the next hardware pass repeat the slow uphill and crouched walk with both sticks released and held forward in turn. Test a physical controller, actual mobile frame pacing and both other charter answers. The virtual pad does not measure stick wear or device latency.

### Supper controller report • gameplay/first-light-landing

[S] Jessie sees the interaction prompts while seated in a new world but pressing A appears to do nothing and the flashback does not start. The Gameplay and Controller brief asks for A at a face, four minutes of playable supper and Ralena's seven takes interrupting at 223.82 seconds. Keep the father’s death before Lisuna was born. See LISUNA-FIRST-NIGHT.md for the dialogue and camera order.

[G] On the uninstrumented build in software Chromium a frame-based A press eventually produced the right line. Ralena's same 4.7-second reply was still locked almost 50 real seconds later. The previous 180 ms cap discarded time on slow frames and an entire tap between frames could be missed. This is evidence of the slow-frame failure, not a measurement on Jessie's hardware.

[G] 055zzz4 and 055zzz6 share button history with an input-only fallback at supper. Check after 32 ms if the visual poll is late, without requesting an extra render. Count visible elapsed time, reset on visibility changes and stop the timer before the bread choice or on exit. 055zzzk selects the displayed target, confirms the listener by name and a brief vibration, and permits turning directly to another guest. The clock holds at 223.82. In 055zzzl an interrupted audio device leaves the visible memory and captions moving. When audio resumes, rejoin at the current offset.

[G] Build and syntax passed. All 20 focused scripts passed including tests/ralena-memory.cjs with simulated suspension. The new controller test registered an entire 110 ms A press with visual polling deliberately withheld. In progress, CHROME=/usr/bin/chromium FULL=0 PART=birthday ISLAND_SEED=905357006 node tests/lisuna-cinema-play.cjs. This starts a fresh Story. No advanceTo on this path. Check all four replies, food, automatic memory entry, seven voices and the return to the bread choice. Use one heavy browser at a time. Keep unrelated QA files out of the checkpoint.

[G] The browser has now answered A for Ralena, Asha, Dara and Ivo and accepted a bite. node tests/supper-controller.cjs independently drives the actual modal, table and input fallback with a simulated clock. Simultaneous right-stick and A used the displayed face, holding did not trigger the next guest, five hidden minutes did not count, a 4 Hz update still reached 223.82, the timer never painted and ended before the bread decision. This test substitutes a short memory to exercise the handoff. Keep the full-duration browser and audio checks as the proof for the recording and shot sequence.

[G] Full-duration new-world replay passed on 905357006. The Xbox tap between visual polls selected Ralena. Asha, Dara and Ivo answered in turn. Food worked, the father conversation played, and the memory began automatically at 223.82 seconds. The recording clock ended at 82.05, seven tracks started (mask 127), two decoded at peak. Ralena said “He left us.” and the supper ended at 240.033 seconds of table time with the original two bread choices. No page errors. Screenshots in qa/lisuna-cinema/birthday-*.png are sampled on the software renderer, so text can already have advanced when captured. The final frame shows the bread decision. No physical controller or phone was connected.

[G] The separate PART=memory test used to pause the whole flashback by suspending the audio device during screenshots. That would now leave its captions advancing. Only that test holds the requested shot explicitly for slow screen capture. Inspect the eight frames and actor checks in the separate pass. The full-duration path above never freezes the recording or jumps the clock.

### The question about her father • gameplay/first-light-landing

[S] Jessie confirmed Lisuna asks, Ralena goes quiet, the flashback plays, then Ralena cuts her off. This supersedes the earlier “Where? Show me.” cue. See LISUNA-FIRST-NIGHT.md. Her father was killed before she was born.

[G] 055zzzk now protects the question and 4.57 seconds of wordless reaction from a late frame or a held A. Ralena lifts her hand, holds it across the cut, then drops it during the refusal. 055zzz6 fades the supper score as the pause begins. The memory remains automatic and keeps its seven original takes. No save changes.

[G] The 21 focused scripts and reproducible build passed. tests/supper-controller.cjs includes a simulated 14-second stall, held input, matched hand and spoken refusal. CHROME=/usr/bin/chromium FULL=0 PART=memory ISLAND_SEED=905357006 node tests/lisuna-cinema-play.cjs passed the exact sequence, eight rendered shots, locked movement, right-stick look, seven takes and return with no page errors. This pass advances only the early meal to 217. The earlier full-duration run and the film, story, Eagle Eye, smooth frame and dragon tree regressions passed before the dialogue revision. Run PART=birthday for another uninterrupted playthrough. Physical device feel and audio interruptions on hardware remain to check.
