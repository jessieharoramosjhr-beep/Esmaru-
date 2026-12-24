# First encounter • live handoff

Work branch gameplay/first-light-landing, starting at 6a9ae6d. Scope is the scene in the existing campaign. The encounter is in main. See CONTROLLER-FOLLOWUP.md for later fixes and LISUNA-VOICE-LINES-HANDOFF.md for the reaction and subtitle work.

## Current status

The required path runs from Three nights through Follow the Castilian from the first landing, the first encounter and the refuge, then returns to the campaign rewind. Continue from this branch. Build with python3 build.py and check the tracked bundle with node --check game/hollow-hearth.js. Run node tests/close-combat.cjs and node tests/first-encounter.cjs. Use CHROME to override the Chromium path.

The through run at 92c8f5a passed from the pending ambush through the refuge and founder restoration with no page errors. Use seed 905357006. The full run includes a failed grip, a heavy miss, emergency step, LT guard, LB and RB, manual RT counter, 82 ms virtual pulse, unarmed contact, retry, one armed heavy, the return to Lisuna, treatment, stealth retry and single tap. The final camera and step adjustment is isolated to the fight. See ENCOUNTER-MOTION.md for the source map. Physical devices, the preceding days in one continuous run, checkpoint reloads and other seeds remain open.

## Sources and decisions

- [S] Jessie’s Esmaru First Encounter & Aftermath v11, sections 01–11 and the three supplied nine-frame boards. Follow the side-on line of action from the low launch through the throw and loss of the bone. The third person enters from in front of Mateo. The story switches back on victory. No name or backstory is given to this Pale One.
- [S] docs/briefs/Esmaru-v1.10-Game-Bible.docx, 18 December update, and CINEMATIC-EMOTION.md on listening and reaction holds. Preserve the quiet after the fight. Castilian is provisional. Use the script's English performance text for private speech and silent thought pending the Language Brief review. No recordings accompanied v11.
- [S] Reference Art Brief, The Pale Ones, and LISUNA.md. Use the game's turned look, Lisuna's native rig and the founder, and the same mother entity as supper. See LISUNA-DAYS.md for the existing strand discovery. Preserve what the player knows.
- [S] Gameplay and Controller Brief and the more recent body controls in 055zzz1. Physical A jumps, RT strikes, Y reaches, B crouches, LT guards and shoulders evade.
- [G] The mandatory encounter starts at the three-night junction before the rewind. Preserve the earlier inventory. The refuge is a proposal on the island. Defeat does not declare a death in the earlier timeline.
- [G] Combine the stunt boards with the existing filmed performances. See ENCOUNTER-MOTION.md. The code uses the existing rig, travel, story checkpoint, cinema lighting and camera. See also https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#geometry for the face morph convention used by the Lisuna rig.

## Checkpoint history

The entries below record each build. Use the current status above for the latest results.

## Playable checkpoint

[S] Jessie chose the deliberate push followed by fear of what it reveals, a fight after a watchful pause, Ralena stopping short of the father's history and all three refuge beats. The two taps are established in LISUNA-DAYS.md. [G] The daughter steps toward safety before returning to push. The mother leaves a sentence hanging. Lisuna sets down the blade and gives one tap. No second tap or invented answer.

- 055zzzg-first-encounter, the 055zzz6 director hook, 055zzzb travel and stage, 055zzzc junction and 055zzz7 facial shading. Follow the Castilian at Three nights. Pending legs are ambush, paleFight, flight, homeward and escape. A advances spoken captions. English thoughts never set talk. No audio dialogue track or timing data was supplied.
- ESBUILD=/tmp/buildtools/node_modules/.bin/esbuild python3 build.py and node --check game/hollow-hearth.js passed. Node checks passed for lisuna-days, lisuna-vigil, lisuna-route, lisuna-shore, lisuna-warning, first-strand, low-run, wild-voices, lisuna-talk and lisuna-cinema.
- First controller run on seed 905357006 passed the opening through Mateo's bone pickup, combat and Lisuna's return. Inspected three captures. Found a hidden contextual prompt and weak sunset lighting. A second build adjusts those and includes the new story directions. Run node tests/first-encounter.cjs for the longer test through the final signal, still in progress.
- Open checks include additional seeds, hardware, touch, continued saves and the general regressions. Preview animation is hand posed. The brief does not fix map coordinates.

## Controller pass and continuity

At a55aa00 the full Xbox fixture passed with no page errors. It drove the stick to the Castilian, jumped and struck, caught the grip, advanced the scene, picked up the bone, defeated the stranger, ran to shelter, walked home, evaded Ralena and reached the refuge. It checked the founder was restored. The six qa/lisuna/encounter-* images are sampled renders on 905357006. Run one software browser at a time. This is a fixture from the ambush save, not a test of the entire preceding campaign.

The captures exposed an outfit swap while Lisuna is active, the ground solver pulling her down during the leap, the turn lag after a cut, and a low subject at the refuge. This checkpoint corrects those issues with a founder check in 055zy, the airborne and belt flags in 031 and shot positioning in 055zzzg. Build and syntax passed. Recapture after the changes. The coat asset includes a decorative dagger. Only the separate usable prop changes hands.

Next wave requested by Jessie: grounded combat throughout the game with late shoulder sidesteps and counters. Test the extra pad inputs, refresh the relevant briefs and document the findings here. Side branch only.

## Combat work in progress

[S] Jessie requests weight, late sidesteps and counters throughout Esmaru. The physical mapping is in 055zzz1. The existing guard, contact and riposte rules live in 007, the martial timing window in 008 and the Original opponents' special moves in 027. For controller feedback see the W3C Gamepad Extensions draft at https://w3c.github.io/gamepad/extensions.html and the game's existing rumble and Haptics checks in 055zzzf.
[G] The following is game tuning, not a historical claim. A lateral step just before contact lets the attacker commit past the player. A retreat, an early step and a second enemy do not inherit the opening. The previous perfect block stays intact. Use the same timing check for Mateo's tutorial and normal melee.

## Required route and counter checkpoint

[S] Jessie's follow-up makes the encounter mandatory before the rewind. No earlier landing mission interrupts the return to Lisuna. The Pale must attack. Use Jessie's body data as documented in PALE-PERFORMANCE.md, IMG_2510 watch, IMG_2511 stalk and IMG_2512 left/right rake. Use a short manual RT counter window with a sharp pulse and a costly way out of a heavy miss.
[G] 055zzzh wraps the ordinary combat functions. A last 190 ms lateral step offers 720 ms to counter. The encounter also teaches the existing perfect LT guard. A missed heavy adds 230 ms and leaves the weapon side open. A step out costs 26 instead of 14 stamina and the guard stays down. The encounter uses a separate temporary stamina pool so the founder's earlier state survives the rewind.

The Xbox run before adding the capture selection and costly miss passed detection, missed grip, LT guard, LB and RB, RT counter, unarmed damage, death, retry and pickup. The ordinary combat Node test and updated day-three test passed. Recheck the new version with node tests/first-encounter.cjs. It shares tests/encounter-pad.cjs with tests/lisuna-night.cjs. Verify haptic hardware separately.

At 367632c the new test read the prop state on the final line and found the knife still held when the renderer skipped the placement frame. The next checkpoint moves placement to the start of the look beat. It also requests the haptic pulse when the chapter sees a pad before the normal HUD sets PAD.on. The virtual actuator now checks for the 82 ms request. Build, syntax and tests/close-combat.cjs pass. Full pad rerun pending.

## Briefs

The current directions now lead the game bible, reference art, gameplay and controller, language, music and development documents under docs/briefs. Earlier pages remain available. Read the new sections first. The historical Mainland Peoples material did not change. Both Word archives passed ZIP checks and reopened with the new heading. All four updated PDFs reopened with one additional page. The controller page was rendered and inspected. The playtest contact sheet and log will follow the latest controller run.

## Side branch integration • 19 December

Fast-forwarded gameplay/first-light-landing through a63417f (infection) to fceb6ff from claude/kind-lamport-ep47pd (held Y and camera work). The 197-file build matches its bundle and passes syntax and the Pale infection Node test. The separate documentation library and main remain unchanged. Check the new browser run before declaring the branch tested. The latest watch capture exposes an incomplete upper body. Investigate rig and camera before including this image in the playtest brief.

[S] Jessie's 18.28 second combat reference, 1a28b6984392-master_playlist.mp4. At 0.75 s the forward run turns into a reach. By 0.95 s the shoulder has caught the other body. The feet go out behind the pair as they land around 1.55 s. A hand plants, the knee comes under the body and the attacker rises between 2.15 and 3.03 s. The camera follows the fall and keeps the ground in view through the next actions.
[G] Preserve momentum, shoulder contact, the change of level and the time needed to stand. Use the existing actors, stamina, hit response and controller rules. No footage is bundled with the game.

## Running tackle • island combat

[S] Jessie wants the running tackle, the fall, grounded punches, kicks, a choice to disengage and an expensive brief pin against a Pale One. See 039's existing brawl clips and ragdoll response in 040.
[G] Keep the native run and RT entry. Require 32 stamina for a hostile Pale and 16 for an adult human. The fall takes 560 ms. RT throws one punch per press. X rises into a kick. B or a fresh stick push releases. A Pale drains 22 stamina per second and breaks the pin at 1.65 s. The hand costs 10 and the foot 14. No passive stamina recovery in the tackle or ground action. LOS, height and range are checked through contact. Native brawl, witness and knockout rules remain. The camera follows the landing.

The Node ground-combat and close-combat checks, build and syntax passed. Supplied the missing gait phase on the cinematic Pale. It previously passed an undefined phase into the torso calculation. Recheck the watch render. The held-Y regression reached the three-minute software-renderer limit without a verdict. The ravine uses temporary actors and needs the same tackle controls in the next checkpoint.

## Takedown variations and rapid input

[S] Jessie was tapping punch and kick rapidly in the clip and wants multiple takedowns, punches, kicks and reactions. Prioritize the first three.
[G] The fast sequence follows the player's taps. Running RT drives through the shoulder. Running X turns the hip and reaps the leg. One fresh input can wait through a landing or recovery. No automatic sequence. The first punch lasts 550 ms, then a 380 ms alternating hook or straight. An initial 690 ms stomp can feed a 490 ms instep kick. B drops the queue. Stamina still limits the string. The Node test checks five extra inputs only buffer one punch and a separate X pair reaches the faster second kick. Builds on 86af79a.

## Press timing correction and the ravine

[S] Jessie clarified the hits match the individual button presses. Run and press hit to tackle. No extra input. This replaces the single follow-up limit in the previous checkpoint.
[G] 055zzz1 now dispatches a valid sprint tackle on the physical press, before a release or heavy threshold. 039 and 055zzzg share the cost, timing and motion clips. StrikeTaps16 records individual RT and X presses in order up to the cost the player can afford. A second press advances the recovery after contact. Holding a button never pays for more strikes. B cancels the remaining inputs, as does the pin expiring. Targets can move out of reach. The pin stays in the ravine and uses the island camera, the same pair of actors and the ground under them. The Pale resumes its captured movements when free.

Run PIN=1 node tests/first-encounter.cjs for the fight checkpoint, then run without PIN to check the through route. The first pad run caught the shoulder, took two strikes and backed off, then missed the second run-up while A was still jumping on restart. Updated the test to wait for grounded movement after retry and check three presses. The updated ground-combat Node check passes. Build and syntax passed. Browser check underway.

## Confirmed controller results at 4e1dd06

PIN=1 node tests/first-encounter.cjs passed on 905357006 with no page errors. Running RT entered the drive. Three separate presses landed three punches, B released and stamina fell. Running X entered the reap and two presses landed two kicks. A third pin expired without an uncommanded hit. Inspected qa/lisuna/encounter-pin.png. The bodies and the ground are visible under the prompt. The direct physical mapping check also passed in tests/ground-combat.cjs. It drives the 055zzz1 press and release code against 039 and checks a hold never repeats.

## Standing combinations

[G] Match the same individual presses while standing. A connected light attack can give up part of its recovery for a punch or kick. A weapon, block, miss, dodge or different target breaks the string. In the ravine Mateo uses the game's jab, cross, hook, haymaker and returning kick poses. The ordinary melee path checks the target again before each impact. Heavy misses keep their full penalty. The new standing sequence and target-change cases passed in node tests/close-combat.cjs. Rebuilt, checked syntax and ran git diff --check.

## Retimed tool performance

[S] Jessie supplied IMG_2533, IMG_2532 and IMG_2530 and asked for a stronger performance. [G] Use the filmed apex, fast drop, delayed chin and weighted withdrawal. Keep the live actor's balance, shorten only the approach for a fast counter and maintain one contact per armed hit in the ravine. See 055zzzi for the measured channels and the wrist trace. The jump, standing kick and watch use the existing island performances. Build, syntax and the 14 focused Node checks passed. Fixed an initially missing hook owner found during boot. The new browser fixture checks the foe loses three points on exactly one heavy thrust. The separate heed-play, story, eagle-eye, smooth-frame and dragon-tree tests reached their 180 s software limits without a verdict.

## Briefs after 92c8f5a

Updated the Game Bible and Reference Art inserts, Gameplay and Controller, Development Notes, the body layout plan and controller research. The two new PDF pages were rendered and reviewed. Verified the saved Word files and their inserted text. Language and Music retain this branch’s earlier first encounter changes. Keep the capture PDF and playtest log together with the next controller results.

## Contact and visibility

[G] In the first complete capture after the retime Mateo obscured the strike and could reach across a gap. Ease the view off his shoulder as the other actor closes, with a smaller offset in reduced motion. Check a short forward step for terrain, collision and line of sight, then measure reach again at the hit. STRIKE=1 node tests/first-encounter.cjs starts at the fight and checks the single heavy, separation and return to Lisuna. PIN=1 STRIKE=1 runs both checks in the same session. The normal route uses this same armed check after losing the barehanded fight.

PIN=1 STRIKE=1 passed on the revised camera build on 905357006. Both running entries, three punches, B release, two kicks, pin expiry without a free hit, one heavy with 0.82 m root separation, surviving the fight and the change back to Lisuna passed with no page errors. Rendered and inspected the contact from the offset camera and the two new playtest PDF pages. The other story captures are from the 92c8f5a route. Rebuilt the bundle and passed syntax, diff and the 14 focused checks. No new hardware or full campaign result is claimed.

## Level ground for the ambush, 24 December 2026
[G] The line of the ambush (her run-up, the middle, the Pale) was checked for steps and trunks along itself only. On island 847347741 that line lay on a strip a stride wide: one metre to one side the ground was 2.7 m lower, to the other 1.6 m higher, so Lisuna slid off it before she was in reach. The place now needs level ground .6 m (within .62 m) and 1.1 m (within 1.01 m) to each side from five metres behind the middle to eight in front. Search: every third point of the ravine and twelve directions, then every point and twenty-four, and only then the old rule.
