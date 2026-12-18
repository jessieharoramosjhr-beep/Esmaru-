# Bigger island: the plan

**Maintenance — [World Research Brief](../briefs/current/WORLD-RESEARCH-BRIEF.md), [Development Brief](../briefs/current/DEVELOPMENT-BRIEF.md).** Record plan milestone, source refs, branch and actual validation; do not silently remove landmarks. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](../INDEX.md).

Reference board: `plan-board.png` (mood and order of work; the pictures are not to scale).
Before any change: `map-before-expansion-seed424242.png`.

## Now
- World 256 × 256 m, 48 m tall, sea level 17 m.
- Island about 237 × 226 m, 34,000 m² of land, highest point 16 m above the sea (most land 0–12 m up).
- About 67–77 MB of JavaScript heap after garbage collection while playing (desktop Chromium). An earlier "370 MB" figure here was wrong: it was measured before collection.

## Steps (in order; each is tested on the iPhone before the next)
1. Measure: memory, generation time, frame rate on a slowed CPU; set the budget for iPhone 13/14.
2. Taller: world height 48 → about 80 m; a peak about 50–60 m above the sea, two or three barrancos, high sea cliffs. Re-place and re-test the time caves.
3. Wider: 256 → about 320 m (about 56% more area), if step 1 allows.
4. More islands: one or two islets reached by canoe, and several basalt sea stacks.
5. Building in water by era: before modern times quays, jetties and breakwaters in 2–3 m of water, and terraces walled in dark stone; filling open sea only in the modern era.
6. Saves: old saves keep the 256 × 48 island; new games get the new one.

## Scale, honestly
At about 320 m across the island has room for one peak, two or three ravines 10–20 m deep, one stretch of high cliff and a few terrace steps: a steep volcanic islet, not a La Gomera.

## Step 1 measurements (seed 424242, desktop Chromium, headless)
| World | Heap after GC | Block arrays | Mesh build (all chunks) | Mesh data | Generate |
|---|---|---|---|---|---|
| 256 × 48 (now) | 67–77 MB | 3.0 MB world, 9.1 MB core | 875–914 ms (256 chunks) | 26.7 MB | 424–501 ms |
| 256 × 80 | 88 MB | 5.0 / 15.1 MB | 911 ms | — | 503 ms |
| 320 × 48 | 97–137 MB (noisy) | 4.7 / 14.3 MB | 1355 ms (400 chunks) | 41.9 MB | 618 ms |
| 320 × 80 | 97 MB | 7.8 / 23.6 MB | 1240 ms | 41.9 MB | 586 ms |

- The block arrays grow exactly as predicted: 320 × 80 holds 2.6 times the cells of 256 × 48.
- Mesh data grows about 57% with width. Height adds almost nothing until the terrain uses it.
- Frame rate cannot be measured here: the headless browser draws in software at 1–9 fps whatever the size. The iPhone 13/14 test decides it.
- The current generator, given 320 m, makes about 54,000 m² of land but still only 17 m high. Steps 2 and 3 change the shape, not just the size.

## Steps 2, 3 and 6: done in 1.13.0 (source/main/055za-island-relief-v1-13.js)
- New games are 320 × 320 m and 80 m tall (terrain version 4). Saves keep the size and terrain version they were made with, and the game reloads at that size (checked with a 256 × 48 save).
- One massif on the side of the island away from the river, summit 46–48 m above the sea on seed 424242, rising gently from the edge of Ash Vale (a buildable saddle) and steeply near the top.
- Three barrancos (one forks) from below the summit to the sea; high sea cliffs where the massif meets the coast, slopes elsewhere.
- Ash Vale's middle and the river side keep their old shape, so the hall, the quarters, the landing and Camino del Puerto still find their places.
- No face is steeper than the ground mesh can draw: land is lowered until it stands at most 3 m above each neighbour (about 70°). Steeper steps were drawn as flat stone walls that stacked into staircases.
- Steep faces are bare rock; rock is dark basalt with ochre weathering (ART-STANDARDS palette).
- Still to do: islets and stacks (step 4) and building in water by era (step 5).
