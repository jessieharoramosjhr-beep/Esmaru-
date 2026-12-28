# The Last Line

[Word script](Esmaru_The_Last_Line_Playable_Scene_and_Voice_Lines.docx) · [ElevenLabs lines, laid out for a phone](Esmaru_The_Last_Line_ElevenLabs_for_iPhone.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**In the game to try, all of it**: the beach, taking her home, the wall at Himal, the stones, burying her on the shore, and Asha (28 December, `docs/GOING-HOME.md`). **From 26 December nothing in it is narrated:** Jessie: “You should be able to see it from what they're doing, and then the caption should only be what they're saying.” Jessie, 25 December 2026: “I want when Lisuna finds Aulinai dead to be super emotional, she runs over there screaming and breaks down”.

**Voices:** all recorded by Jessie (62 files, 28 December 2026), and all of them can be heard in the game.

## Status

A draft for Jessie, 25 December 2026: "I want you to work on a script for a side quest, for if you find aluinai dead on the shore", "I want when lisuan finds alunai dead to be super emotional, she runs over there screaming and breaks down".

**In the game to try** (`source/main/055zzzzzze-last-line.js`): the signs that lead down to her in Lisuna's free time (gulls, one line of bare feet, the cord on a rock; the Eagle Eye picks them out, `docs/FOLLOWING-HER.md`), and the mission begins only when she sees her; she sees somebody lying there, runs on a light push of the stick, falls once, and is on her knees with her hands on her; A tapped to scream, louder the faster you tap; who hears (her mother, the boat, or nobody); then everything on the sand, acted and not narrated (`055zzzzzzk-last-line-acted.js`): her mother holding her until she stops, the eyes, the boot prints, the braid lifted into the light, the two taps, the song to its last line, the strip of red wool; covering her face with a stone on every corner, or sitting with her. The older parts stay: the two knots, Ralena moving her name, Mateo finding what she was covered with.

**The second half** (28 December 2026, `source/main/055zzzzzzz3-going-home.js`, `055zzzzzzz4-going-home-played.js`, `docs/GOING-HOME.md`): the lift; carrying her on the stick while the weight sinks in Lisuna's arms; her mother at her head, or at the quern ("Mom."); the wall at Himal and the one who moves; the stones, carried and set by hand; a grave dug in the black sand and what one tide does to it; Asha with the jar at dusk; the third answer on the long way home ("I already did, Asha."); the third morning; and the mound Mateo can walk up to. The song is Two Taps (`docs/GOING-HOME.md`), Jessie's choice of 28 December 2026.

The clue on Gil's sleeve (3 below) is built too (`055zzzzzzz5-red-sleeve.js`). Her voice is gone that evening too (`055zzzzzzzg-no-voice.js`): no computer effect, only the parts of Jessie's own recordings that are breath and no tone. **Seven short lines for it, approved by Jessie on 28 December 2026, are not recorded yet** (`asha_last_05` to `09`, `dara_last_02`, `lisuna_last_37`); until then they are captions. The other 62 recordings are in the game's files. The beach sounds like a beach, and her cries come back off that island's own cliffs (`docs/OPEN-AIR-SOUND.md`).

## What Jessie decided (25 December 2026)

| Question | Answer |
|---|---|
| Who controls the run | You run her |
| What she screams | "to scream her name and then just be like no no no, mom, mom I need help it's alunai, nooooo please wake up don't do this to me" |
| After | "Player chooses to take her home, cover her face and leave, or to bury her there on the shore where she died" |
| How you find her | Signs, no marker |
| Who hears | "tap, depending on how much you tap the bigger the reaction, if you're not loud enough ralena will not come, the crew will hear but they will already be far away" |
| How far | "she's not supposed to be close to her village so she has to yell to be heard" |
| Why Aulinai ran at the men | Never answered |
| Her body | Nothing held back |
| What follows | A clue she keeps |
| If Ralena comes | Holds her, says nothing |
| Her grave, if carried home | They argue, then yes |
| The harvest song | She finishes it |
| What is round her arm (asked separately, same day) | "yes to her wearing the braid"; "She cut her hair in the woods and alunai found it" |
| Whose cape | Her father's |
| If she gives it away | All three ways back to one: somebody gives her theirs, she makes one, or she takes it off Aulinai's face |

## To discuss

1. **The last line.** Settled, 28 December 2026. Jessie: "You pick what you think is best for both, and begin". It stays: "The field's empty. Go home. I'll bring the light." It is what Lisuna then does.
2. **Asha.** Settled the same way. She lets it go, as written and as recorded: "That's who it's for. She isn't coming home."
3. **What is in the hand.** A strip of red wool off Gil's sleeve. The mended sleeve is on his arm from the morning after (28 December).
4. **Nothing in the corner of the screen says it matters how loud you are.** The only hint is the picture of the houses, small and far up. I think that is right, and it means many players will be alone on that beach.
5. **The same dress.** If Lisuna is wearing hers when she finds her, they are dressed alike and nobody says so. Is that right, or should Ralena say something?
6. **At night.** One of the open times is after dark. Should the Pale hear her too? Not in the script.

Made with `python3 tools/scripts/voice_script.py the-last-line`. Change the mission file in `tools/scripts/missions/`, not these pages.
