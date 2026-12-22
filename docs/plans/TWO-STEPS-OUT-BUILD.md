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

## Part 2: the mission. In progress.
See the next sections of this file as they are filled in.
