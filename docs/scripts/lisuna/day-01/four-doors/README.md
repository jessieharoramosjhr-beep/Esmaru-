# Four Doors

[Word script](Esmaru_Four_Doors_Playable_Scene_and_Voice_Lines.docx) · [ElevenLabs lines, laid out for a phone](Esmaru_Four_Doors_ElevenLabs_for_iPhone.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Written, not built.** It would take the place of the opening film, *The Second Knock*, and lead straight into *A Place at Supper*. Jessie chose the idea and its six steps on 28 December 2026. The exact words, the Keilan and everything marked [P] are proposed and wait for her read.

**Voices:** 15 to record.

**Record from:** [Four Doors voice lines](https://claude.ai/artifact/T53Nvg6vBQvqRLM4xsyda9), Jessie's private page, with the 15 lines as exact sounds and 6 little sounds. Recordings can be added there, as on The Long Way.

## What it needs to be built [G]

- **Three houses dressed for it** on the way to the Reed House: one with its roof in, one tied shut, and one for Aulinai, which has to be chosen. Nothing in the game marks her house yet.
- **The walk** on the real island with the player in control, which no part of the opening does today. The film also hides loading: the supper's recordings load while it plays (docs/HANDOFF-LIVE.md), so the walk has to cover that.
- **The knock** on a button, one press for one knock, with the sound the supper uses.
- **Captions** that bring the last words up late and in the ochre of her cord.

## If it replaces the film

- The film's 20 takes stay in `tools/lisuna/voice/`. “Two knocks”, “I still knock when I pass her house” and “I’m eighteen” are close to three of them; they are written again here so that the whole walk is one voice in one model.
- The film is where the player first hears of the raids, the elders' fifty years and the twins. With the film gone, the twins and the elders need a line somewhere later. **To settle.**

Made with `python3 tools/scripts/voice_script.py four-doors`. Change the mission file in `tools/scripts/missions/`, not these pages.
