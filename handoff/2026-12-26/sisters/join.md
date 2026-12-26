Sat Dec 26 03:34:52 UTC 2026
- started (joiner). reading states and diff
- switch.py run; doc strings, ages (Hesa 27/.08, Tavi 24/.14), CASTILIAN-DRESS, CLOTHING updated; person.sh hesa then tavi running (logs sis/m/*.log); old state in sis/before-switch
- 03:40 persons made after the switch, built. lab tool: sis/join/{start,shoot,stop}.sh
- 04:10 lab looks: floor sitting poses broke the skirt (now pool() in WEAR16: cloth over the lap, over the knees, lies on the ground), hands in the skirt in story poses (055zzz7b clear()), skin star at Hesa's elbow (pack SLEEVES .045->.030), black spots on neck band (bake rim floor); both gowns re-baked, packed, built
- 05:00 floor sitting done in shader (pool/top) + arms clear lap (055zzz7b clear/lap/shoes/seated). Next: wet, blood, cast sheet; story scenes
- 06:00 lab looks done: far skin of gowns uses the near body (wrist star gone), blots for blood/dirt instead of a grid (all WEAR16 sets), wet cloth clings less where it hangs and layers keep order (all sets), wet wool not shiny; actors pass wet16 -> o.wet16/hairWet16 (031), two-steps/days-after set it. Next: lab.jpg row in tests/sisters-look.cjs, then story scenes.
- 06:25 lab.jpg made (tests/sisters-look.cjs ROWS=9, ALL PASS 294 s), looked at. Now story: sisters-wood-play
- 07:30 wood-play NAMES failure = test older than the close-up of her face (055zzzzzt): needs one more A; test mended. Dark gown = first frame of a program made in that frame; program now made at load. Cup in Tavi's fingers (055zzzn)
- wood-play PASS (test: MOMENT16.on=false before the defeat)
- two-steps-out PART=night PASS 566 s
- docs written: THE-SISTERS, two-sisters, PEOPLE-LOOK, CLOTHING, HANDOFF-LIVE, INDEX, briefs JSON 26c (lead_page NOT run). Veil fix in 055zzz6zb. Running two-steps PART=left (3rd time; first flake: route null, second: Continue after reload 180 s)
- two-steps PART=left after a reload: title 'Continue' opens 'Your worlds' (test outdated: must press Play). Mending test
- REAL BUG mended: 005 line ~407, title Continue opened 'Your worlds' while the living menu loaded (it holds a free slot). two-steps PART=left running again
- two-steps PART=left PASS 434 s
- two-steps PART=tavi,again PASS 515 s. Next: corpse probe sis/join/bodies.cjs (DAYS=0,1,3,6), cube probe wprobe.cjs
- (joiner, later) 055k: sisters' old clothes match the gowns (corpse stages, far body) - looked at, good. 055zzz7k: lying-down cloth (bd/bed/ly), ONLY people keep their one set at work/cold/asleep, ground plane for the pool. 055zzzzt deadReach16 legs flatter. Next: PART=tavi pictures, night retake, Mateo's side, tests.
- two-steps night retaken: PASS 473 s (one run before it FAILED: 'later16' day came instead of her night; not reproduced; the dump now prints due/sisters). Hesa's hair back. New test tests/sisters-home-play.cjs (Mateo's side) -> qa/sisters-look/home; first run now.
- 09:26 arms: 055zzzzzy2 done (acts, tied hands + laid cord, lap/clear by turned shoulder in 055zzz7b). INDEX rows. sisters-home-play has arm checks + 5b,10b; full run now
- 09:56 build final (290 files), queue q2 running: two-tavi, wood-play, n-story/perf/music, look, gil, people, mateo, two-left, two-night, then story eagle smooth dragon hands etc (q3)
- 10:35 q2: two-tavi PASS 362, wood PASS 250, sisters-story FAIL (choice listen hidden; checking on base copy sis/base), perf/music PASS, look ALL PASS 765, gil TIMEOUT 420 (limit raised, rerun in q3), people lab ALL PASS 148, mateo lab ALL PASS 242. sis/merged = scratch merge with origin/main (builds, 300 files) for a look; q3 next

## 26 Dec, last stretch
- Shared: `023-visuals-v94.js` (an actor with `airborne`/`noGround118` turns with its carrier, no smooth turning), `055zzz7a-lead-skin.js` (`lsReal()`: by day a sheen keeps to the real sky, not to a scene's extra fill; used by skin, cloth `055zzz7k`, hair `055zzz6za`), `055zzzzq` (`back16`, `tote16`: Tavi hangs .16 lower, elbows bent, Lisuna's hands follow).
- Tests: two-steps-out takes 06 looking down a little, and repeats a picture when a sister was drawn in her old body.
- story.cjs needs `SEED=905357006` (a random island may have no landing beach).
- Queue running: `$S/sis/join/q9.txt`, results `q.log`.
- Left: look at 06, 11, 14; `play.py` -> `qa/sisters-look/play.jpg`; home pictures to jpg; delete `$S/sis/base`; report.

## closed (26 Dec)
All queues done, play.jpg and lab.jpg made and looked at, base copy deleted, nothing committed. Last build = `opts.pose117==='tote16'` in 023 turns at once. FAIL also on untouched main: sisters-story, controller-carry-bath-clothing. Lead: merge, rebuild, run lead_page.py with tools/briefs/update-2026-12-26c-sisters.json, check Lisuna's night hands after the merge.
