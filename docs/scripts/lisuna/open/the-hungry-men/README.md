# The Hungry Men

[Word script](Esmaru_The_Hungry_Men_Playable_Scene_and_Voice_Lines.docx) · [ElevenLabs lines, laid out for a phone](Esmaru_The_Hungry_Men_ElevenLabs_for_iPhone.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Not built. Approved in outline by Jessie on 24 December 2026; the script is for her read before anything is made.** The mechanics it needs are built and tested (the shepherd’s pole, her bone knife, and Pale flesh in water or food). In Settings → Story it would be “The hungry men”.

**Voices:** 57 to record, 7 optional.

## Status

Not built. The script is for Jessie's read. What is built and tested underneath it, on 24 December:

- `source/main/055zzzzz7-shepherds-pole.js` — POLE16, the lanza: crossing a barranco, riding a drop down the shaft, and the longest reach in the game with a point that kills.
- `source/main/055zzzzz8-bone-blade.js` — BONE16, her carved bone knife, a dagger-type blade so COOK16's `cutPale` takes it.
- `source/main/055zzzzz9-dosed-food.js` — DOSE16, Pale flesh in water or food: one mouthful, one person, by med71's flesh route.
- `node tests/pole-and-flesh.cjs` — 17 checks, passing. The controller run on the virtual pad is still to do.

## The three rules this script may not break [S Jessie, 24 Dec 2026]

1. **"Only one person ingest it and turns (canon)."** One mouthful, one man.
2. **"If it's put in water or food it's flesh so."** It travels by med71's existing flesh route, which is why a Pale body in the river still infects nobody.
3. **"Depending on where she chooses will decide on which crew member gets infected."** The door is the victim.

## Open, for Jessie

1. **Answered on 24 December: "Yes the intel she picks up."** The intel she has gathered decides whether the man she aimed at is the one who swallows it — one piece per door, and intel for one door buys nothing at another. Built into `DOSE16.whoTakes`; a thin plan kills somebody she did not choose.
2. Killing Gil closes the sisters' branch, *What You Paid For*, and the heir's-time reveal of Mateo's real name. Jessie said yes to this on 24 December; the list is in docs/plans/LISUNA-POISON.md so she can see what it costs before it is built.
3. The Four Men variant where Mateo cannot own up.
4. Every Keilan line, and a native read of the Castilian.

Made with `python3 tools/scripts/voice_script.py the-hungry-men`. Change the mission file in `tools/scripts/missions/`, not these pages.

Made with `python3 tools/scripts/voice_script.py the-hungry-men`. Change the mission file in `tools/scripts/missions/`, not these pages.
