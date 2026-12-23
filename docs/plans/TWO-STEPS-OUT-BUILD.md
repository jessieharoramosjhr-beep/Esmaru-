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

## Part 2: the night. Built (23 December 2026).
- `source/main/055zzzzq-two-steps-out.js` (HH.twoSteps16) is the whole night: bar16, stone16, choice16, carry16, left16, home16.
  It opens by itself: enslaved route, both sisters held, the sleep choice open, `HH.twoSteps16.due()`. Wake as Lisuna.
- `travelTo` (055zzzb) takes `o.route`, so a leg can stay on the tidal shelf instead of finding its own way.
- Wading up a bank out of the water no longer needs a jump (whole game).
- Fixed for the whole game: the sea reads its reflection from texture unit 5, and skinned bones (023) and cave rock (055zzs)
  borrow that unit in the same frame. Near caves or people the water was painted in coloured bands. The water pass in 001 now
  puts its own texture back first.
- The old night in 055l, when the family brought both sisters home without the player, is removed. Nobody saves Hesa.

## Part 3: the days after. Built (23 December 2026).
- `source/main/055zzzzt-the-days-after.js` (HH.stepsAfter16). One record, `CAMP70.twoSteps16`. Read the header first.
  (It was 055zzzzr for a few hours; another session took that number the same night.)
- What each choice leads to:

| That night | After |
|---|---|
| Carried Tavi, tried to free Hesa, told the truth or said nothing | Next low water: five of them, poles, a rope, and Lisuna. Tavi says “I saw your hands.”, later “She asked you to.” |
| Carried Tavi, did not try, told the truth | Tavi says it in front of everyone at Soren's door and moves to the last house |
| Carried Tavi, tried, lied | Tavi keeps it: “I remember. I've told nobody.” |
| Carried Tavi, did not try, lied | It comes out at supper. Lisuna can tell it first |
| Left both | Two bodies on the ledge. Soren waits with two bowls until he's told, or until Ivo reads the ground |

- Tavi forgives her on about day 40, by not stopping her humming when Lisuna sits down.
- Hesa, and Tavi if she was left, rot where they fell, go through every stage and are eaten, unless Lisuna buries them alone
  at night, the family fetches them, or the sea takes them.
- Mateo's side: Gil's bed empty in the morning; Arkaitz answers one question; the camp's dog comes in with a shoe; a blade
  wound anyone can read on the bodies; Tavi goes indoors if he speaks to her. Every older talk, supper and lesson with her is
  closed after that night (055l, 055m, 055n, 055o).
- The rule for bodies (Jessie, 22 Dec, CLAUDE.md §4) is in ROT16 (`055zzf`), for every mission: `mission16`.
- Fixed for the whole game: a saved game rebuilt every body from its name and place only, so each reload made it fresh again
  and forgot whose claim it was. ROT16 now saves and restores decay, drying, eating, claim, payment and the mission mark.

## Lines and numbers that are the build's, not Jessie's
Waiting for a yes, a change or a cut:
- Mateo's morning: “His own bed. Gil isn't talking this morning.” and “Gil's bed is empty. His boots are by the fire, wet to
  the ankle.”
- Mateo speaking to Tavi: “She knows the voice before she sees who it is. She gets up and goes in.”
- Battista to the dog that brings the shoe: «¡Quita, chucho!» (The dog and the shoe are in the script; the words are the build's.)
- Ivo at the door when both were left: “And before them, one barefoot woman went away by herself. Walking. Not running.” When
  Tavi was carried and Lisuna lied: “You said she fell.”
- When the lantern reaches the rock with Lisuna still on it: “I was still on the rock when the light came down onto it.” The hint
  before it: “The light is nearly at the rock. Keep going.”
- Soren: the single bowl when he knows; the turned bowl; the stone on each cloth. Nessa: “What's died down there?”
- Narration at supper, at Soren's door, at low water and at the burial, and Tavi's quiet days in the shade.
- Tavi is in island dress after two days. Ivo reads the ground on day 5 if the bodies are eaten, day 9 at the latest. The tune
  starts on day 20; she lets Lisuna hear it from day 40. Five days on the island before the sleep question.

## Tests and results
TESTS_HERE

## Not done
- Recordings: every line is a caption. The song is played by the game's own instrument voices, not sung.
- Keilan and Castilian lines need approval by a speaker.
- If the sisters are freed later in the game after answering “Yes”, Hesa's fate is not written.

## Next
1. Jessie reads the list of lines above and plays it.
2. *What You Paid For* needs its enslaved-route version: here Tavi is home because Lisuna carried her.
3. Hesa's bargain (freed route) is still to write.
