# Controller and camera follow-up

The first encounter, the Pale and held Y work reached main at aa09897. The previous branch positions and unfinished work in LISUNA-HANDOFF.md are historical. Continue from gameplay/first-light-landing and only fast-forward main. Keep the documentation branch separate.

## Held Y

[S] The original controller fixture on island 905357006 aimed at nothing and opened an unrelated list. Willa moved 0.325 m. The registered callback had no stage. In 000, only public hosts run callbacks without a stage. In 034 the villager host is private. In 001 the travel integrator preserves momentum after a stop.

[G] Latch the selected villager on the physical Y press. Release on button up or menu entry and give up if the person becomes unavailable, hostile or obstructed. Use the actual AI stage after route steering. Stop grounded horizontal drift without destroying the route. The updated fixture aims until it actually selects the walking person and fails if it misses.

Rebuilt the bundle. The virtual Xbox held-Y test passed on 905357006. Willa stopped for 15 frames with zero measured drift, turned to within 0.003 radians, then walked again after B. No page errors. Used installed Chromium with world rendering disabled on this software runner for the interaction checks. No visual claim from those frames.

## Second treatment

[S] The previous fixture erased the first bite and could call actions directly when Y missed. On this runner the walking bearer left before the hold. Separately, the game treated the old scripted bite as permanent, so a healed player could never receive another through the same function.

[G] Keep the fold reminder one-shot for the villagers. A fresh bite is allowed for a healed player. Clear a pending turn and residual exposure on recovery. Recheck bowl age on use, and the presence, distance and identity of a body on taking. Prevent repeat collection even when the medical record has multiple lines for one person.

The updated pale-bite-play fixture tracks a moving target in place of the old 600 ms pause. No direct treatment fallback. All 20 checks passed on virtual Xbox, including all six pad selections, two consecutive cures and the death choice. No page errors. Same software test settings as above. The Node cases cover repeated bite, one-time fold, stale actions and spoilage.

## Lisuna's recordings

[S] Jessie identified Lisuna as the speaker and requested gameplay and scene playback. Merged claude/lisuna-keilan-voice-lines through 27d01f7. The 30 supplied files all match the credits. Decoded each to completion with FFmpeg and confirmed 44.1 kHz mono. See LISUNA-VOICE-LINES-HANDOFF.md for routing.

[G] In 055zzzj, resolve the resident through LISUNA_HOME.entity(), as the island language system does. Use chapter cues for the scripted grip, fall, knife, decision, recovery, water and the earlier rescue. Cancel a queued or playing clip on exit. In 055zzzg, the four thoughts have Keilan and English on separate lines. See the Language Brief for wording and interpretation.

The rebuild, syntax check, 14 focused story, animation, bite and combat suites, tests/lisuna-reactions.cjs and tests/keilan-check.cjs passed. Observed the bilingual night frame on island 905357006. Rechecking the virtual controller route and the earlier strand and bite frames. Use SHOTS=thought node tests/first-encounter.cjs and PART=strand or PART=bite with tests/lisuna-cinema-play.cjs. The software renderer samples frames. Confirm volume, timing and vibration on actual devices separately.

Voice release 811a4fa reached both branches. The virtual controller run passed the ambush through the refuge on 905357006. Seven cues played, all 30 files decoded, all four bilingual thoughts appeared, and the founder returned with no page errors. Story and dragon tree checks passed with sampled rendering. See ISLAND-1495.md for the following art and setting work.
