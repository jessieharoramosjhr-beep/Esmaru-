# Whistles heard everywhere (055zzzzs)

Jessie approved this on 22 Dec 2026, in the ideas for the first three days: "Whistles that matter everywhere: anyone in
range hears her whistle, not just near the water party, and Mateo reacts to it on day three."

Module: `source/main/055zzzzs-whistle-heard.js` (`HH.whistleHeard16`). Lisuna's whistle itself is 055zzzw (hold D-pad
right, or H).

## Before
Her whistle reached only:
- Ivo at the ridge and Asha at her door, who answer by day;
- the water party at the spring, who come looking if close enough.

Everyone else ignored it, and in day three's approach to Mateo she could not whistle at all.

## Now
| Who | When | What they do |
| --- | --- | --- |
| Keilan in the open | By day, within 90 m | Look up: their heads turn toward the sound for about 3.6 s, and anyone walking stops for about 2.8 s, turned toward it. Her thought says so: "Down by the houses, people stop and look up." |
| The watch on the ship | By day, on the cliff where she watches it, in view of the deck | The man at the rail looks straight up at her (the watch's exposure jumps to 0.95). Low and still, he looks away again. Standing, he sees her: "Mission failed", the same as being seen on the watch. |
| The watch on the ship | By day, anywhere else within 400 m | He only turns toward the cliffs (her thought says so). |
| Mateo, day three | In the approach (055zzzg), wherever she is | He turns toward where it came from and listens for 6 s: «¿Quién anda ahí?» ("Who's there?"). His alert jumps (more the closer she is). While he listens, he sees her within 12 m if nothing is between them, and hears her move within 10 m. If he finds nothing he turns back: «Nada. El viento.» ("Nothing. The wind."). |

The family's answers and the water party's chase are unchanged.

## Research
- [S] Whistled speech stays intelligible past 1 km, where a shout carries about 200 m (Meyer, in Knowable Magazine, as
  used in 055zzw). A whistle reaches everyone in this valley.
- [S] People turn their heads toward a sudden sound; even newborns do it involuntarily, and most adults move their heads
  toward a sound source. Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC4338612.
- [S] A sound straight ahead is placed to about 1 degree, and much less well to the side (Mills 1958, as cited in
  https://pmc.ncbi.nlm.nih.gov/articles/PMC3677983). So Mateo turns to where she is, not just roughly her way.
- [G] All the numbers: 90 m, 400 m, the look and stop times, Mateo's 6 s, 12 m and 10 m, his alert jump, and his
  lines.
- [G] Mateo's lines are plain Castilian of the period: "¿Quién anda ahí?" and "Nada. El viento."

Gap: no source found for how far a whistle is noticed (not understood) by someone busy at work, so the 90 m village
range is a game choice well inside the 1 km that whistled speech carries.

## Hooks
- 055zzzw `whistle()` calls `HH.whistleHeard16.heard(p, daylight)`, which adds to her thought. 055zzzw also exposes
  `blow(mix, x, y, z)` to play her whistle elsewhere.
- 055zzzzp (the village in her act) skips the step for a villager the whistle holds (`holds(e)`) and turns them toward
  it.
- The head turn uses the gaze layer people already use (`opts.gaze`, 010) on `drawHumanMesh:before`.
- 055zzzq (the ship watch) gains `hear(q, daylight)`.
- 055zzzg's approach gets an `ear`: D-pad right / H whistles. It adds to his alert, turns his body, and shows his line
  in the hint.

## Rules kept
- Hearers go in a fixed pool of 24, filled only when she whistles. Nothing is allocated per frame.
- No new save fields.

## Tests
- `WHISTLE=1 node tests/first-encounter.cjs` (seed 905357006) checks day three on the pad:
  - far off (15 m) and still, Mateo turns about 120 degrees toward her, listens («¿Quién anda ahí?»), then gives up
    («Nada. El viento.») and the approach goes on;
  - close (8 m) and standing in his sight, he sees her ("He saw you.").

  PASS, no page errors. Screenshot: `qa/lisuna/encounter-whistle-seen.png`.
- `PART=heard node tests/lisuna-cinema-play.cjs` checks the village and the ship watch. Results are in
  docs/HANDOFF-LIVE.md.
