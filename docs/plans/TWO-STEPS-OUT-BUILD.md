# Handoff: who wakes, and Two Steps Out

Work branch: `claude/gallant-lovelace-8ewby0`, also pushed to `gameplay/first-light-landing`. Started 22 December 2026.
Script: `docs/scripts/lisuna/later/two-steps-out/`. Approved by Jessie on 22 December 2026 ("yes love it" to the song;
"Do what you think is best" on the second man, so Arkaitz stays).

## Part 1: who wakes. Built and tested.
Jessie: "I want when the player goes to sleep at night and the times start to skip it all ask you who you want to play as
when you wake up, X for Mateo, B for lisuna. But we have to play as Mateo but a while before you can start to switch back
and forth."

- `source/main/055zzzzo-who-wakes.js` (HH.whoWakes16). Read its header first.
- "A while" is five days after the landing (`AFTER`). That number is a choice of the build, not Jessie's.
- Her day is the leg `later16` in the open days (055zzzc `free`, 055zzzp). No appointment. Plans gains "Wait until evening"
  and, after 18:00, "Go home and sleep". Her kill dreams (055zzzzn) play before the night runs.
- Small openings in older files: `lisunaOpening(..., later)` (055zzz4), `firstNight.play` reads `HH.whoWakes16.saved()`
  (055zzz6), `nightSave` asks `HH.whoWakes16.keep` (052).
- Test: `tests/who-wakes.cjs`, about 2 minutes. Last result: PASS.

## Part 2: the mission. In progress (23 December 2026).
- `source/main/055zzzzq-two-steps-out.js` (HH.twoSteps16) is the whole night: bar16, stone16, choice16, carry16, left16, home16.
  **It does not open in play yet**: `due()` waits for `HH.stepsAfter16`, the days after (055zzzzt, not written yet).
- Played by hand in a browser and looked at: the bar, the walk, the four attempts on the stone, the choice, the blow, the
  carry, putting Tavi down and picking her up. **Not played yet:** the last lines of the walk into the fall, `left16`, `home16`,
  the pad, touch, and going back after a failure. No test in `tests/` yet.
- `travelTo` (055zzzb) takes `o.route`, so a leg can stay on the tidal shelf instead of finding its own way.
- Fixed on the way, for the whole game: the sea reads its reflection from texture unit 5, and skinned bones (023) and cave
  rock (055zzs) borrow that unit in the same frame. Near caves or people the water was painted in coloured bands. The water
  pass in 001 now puts its own texture back first.
- Rule for bodies (Jessie, 22 Dec, CLAUDE.md §4) is still to build in ROT16: a mission's dead are left where they fell.
