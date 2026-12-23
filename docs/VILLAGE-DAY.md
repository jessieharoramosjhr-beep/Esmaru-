# The village lives through Lisuna's free time (VILLAGE16)

Status: built 22 Dec 2026, branch `gameplay/first-light-landing`. Module `source/main/055zzzzp-village-day.js`
(`HH.village16`), hooked from the open days (055zzzp) and the act's cast (055zzzc). Test:
`PART=afternoon node tests/lisuna-cinema-play.cjs`.

## What Jessie approved
- Idea 1 (earlier, approved): "Wake up the free afternoon on day two. While Lisuna has her free time, everyone in the
  village stands frozen in place. People working, talking and walking around would make the island feel alive."
- Idea 3 (22 Dec, approved): "The free afternoon wakes up: places speak as she passes: her mother grinding, Oren's
  wall, the spring, Dara's knot, Asha's door, the ship seen from the lookout."
- The design is `docs/plans/LISUNA-OPEN-DAYS.md` §4 "A village that changes" (approved): day 1 normal life, day 2 tense
  (fewer people out, talk of the ship), day 3 fear (doors shut, lookouts on the ridges). Every evening people go home
  when it gets dark [S Jessie 21 Dec].

## Why the village was frozen
- [S code] Her act owns the frame: the main `frame()` returns after `lisunaOpening.poll()`, so the main `tick()`
  (updateEnts, townTick) never runs while she plays. 055zzzc says so: "the day is paused around her".
- [S probe, seed 905357006] 17 villagers within 90 m of her door; 0 moved in 5 s.
- [S code] Stepping `updateEnt` alone was not enough: routes are found only while `pathBudget > 0`, and only townTick
  (002) refills it. In her act only the first three routes of the whole act were ever found.

## How it works
- The open days' tick calls `HH.village16.tick(dt, p)` each frame, after the kill-memory recorder. It swaps the global
  clock to her hours (`p.tod`), refills the route budget (3 a frame, as townTick does) and calls `updateEnt` for each
  Keilan villager within 70 m. 055zzc already turns `updateEnt` into a fixed step (1/30 s near, slower far or off
  screen) and blends the drawn position between steps, so the frame rules hold.
- The villagers use their own brain: wants by the hour (002 villagerAI), the Keilan working day (011 isl81: quern, pots,
  hide, mud, smoke, net, stones, rush, carve; 08:00 to 17:00), meals, water, talk, home and sleep. Evenings send them
  home, as the main game does.
- Left alone: the Lisuna twin, the crew, the sisters, the carried and the held. Scenes pause the step (the open days'
  `busy` path returns before it).
- Nothing is saved or left behind: the querns and the post are drawn only in her act (the C117 queue). Every rule here
  is off whenever her act is not stepping the village, so the main game's village is unchanged.

## The places her thoughts name (day two: the spring and dusk legs)
The caption thoughts already exist in 055zzze. Each one now has the thing it describes in front of her.

| Thought (055zzze) | What is there now |
| --- | --- |
| "Mother is grinding. She grinds when she can't sleep, and she hasn't slept." | Ralena (villager Mira Vale) kneels at a rotary quern at the clearing by the house, the same spot the "Grind grain with Mother" scene (055zzzr) uses. The top stone turns with her arms (i_quern pose), and the quern is heard. She keeps at it past 17:00, until 18:30, and stops once they have ground together (`p.flags.ground`). |
| "Not today. If Oren sees me at his wall…" / "Tomorrow, before light…" | Oren (Oren Clay) keeps watch at the fold wall, 3 m out from the ring on the village side, looking in. Not with the herd: herding spawns goats into the world, and on day two the goats are kept close. |
| "Dara's ferry knot is on her post. Same as every day." (kept route) | Dara (Dara Wren) works a cord at her door; a driftwood post by the door carries the ferry knot, two passes and a pull (the canon knot, Oswin's `knot16`). |
| "Dara hasn't tied a new knot today." (told route) | The post is bare, and Dara stands at her door looking up at the fold. |
| "Asha's door. Tonight I walk her the long way round…" | Asha (Asha Wren) grinds at a quern by her door, her isl81 task moved there. |
| "Aulinai used to put her whole face in the spring…" | The spring is heard (the small-stream recording). |
| "The ship is still out there." | Unchanged: the ship from the lookout is 055zzzq's (shipWatch16). |

- Day two is tense: a third of the other Keilan (fixed by name, so it is the same people every time) keep to the house
  in daylight. The evening is the village's own.

## Research
- [S] Rotary querns of volcanic stone were the household mill on pre-European Gran Canaria and stayed in rural use
  into the 20th century: `docs/LISUNA.md` §2, with the Barranco Cardones quern-workshop study
  (journals.ed.ac.uk/lithicstudies, article 1779).
- [S] The quern sound is a field recording of a rotary quern grinding bere (an old barley): "quern1.aif" by neilg,
  freesound.org/people/neilg/sounds/18797, CC BY 4.0, credited in `game/audio/sfx/CREDITS.md` and `MANIFEST.json`. [G]
  A Scottish quern stands in for a Canarian one: both are two flat stones turned by a wooden handle.
- [S] The spring sound is the game's existing "small stream 4" by Joseph Sardin (bigsoundbank, CC0).
- [S] Oren keeps Oswin in the goat fold above the houses and feeds him from his own forearm (`docs/LISUNA-DAYS.md`).
- [S] The ferry knot is "two passes, then a pull" (`docs/LISUNA-BODY-MEMORY.md`, Oswin's `knot16` in 055zzzc).
- [G] Who stays home on day two, Oren at the wall rather than with the herd, and Ralena grinding until the light goes
  are game choices from the sourced story.
- Gap: no source for how many people a Keilan village kept indoors when a ship was off the coast. The third is a game
  number.

## Not built yet (from §4, approved)
- Day two: talk of the ship between villagers (overheard lines); goats moved to the caves; food hidden.
- Day three (hunt16 leg): doors shut, lookouts on the ridges, families ready to run.
- The small optional events (a lost kid on a ledge, a deserter, a turned person at the spring) and word getting around.
