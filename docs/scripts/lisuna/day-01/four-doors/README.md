# Four Doors

[Word script](Esmaru_Four_Doors_Playable_Scene_and_Voice_Lines.docx) · [ElevenLabs lines, laid out for a phone](Esmaru_Four_Doors_ElevenLabs_for_iPhone.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Written, not built.** It would take the place of the opening film, *The Second Knock*, and lead straight into *A Place at Supper*. Jessie chose the idea and its six steps on 28 December 2026. She has recorded all 21. What is marked [P] is still a proposal.

**Voices:** all recorded by Jessie (21 files, 28 December 2026: 15 lines and 6 sounds). They are on her page, not in the game yet.

**Record from:** [Four Doors voice lines](https://claude.ai/artifact/T53Nvg6vBQvqRLM4xsyda9), Jessie's private page, with the 15 lines as exact sounds and 6 little sounds. All 21 are there.

## The recordings [G]

- Checked 28 December: 21 files, all whole, all open; nobody but Jessie has listened to them. 106 seconds in all, of which 81 belong to the voices and small sounds and 25 to Asha’s hum.
- **Asha’s hum is 24.6 s**, longer than the end of the scene was written for. Let it start before Lisuna is through the door and run under the black, or cut it at a breath. Its last note has to be followed by silence.
- `lisuna_doors_listen` is very quiet (-36 LUFS) and `ralena_doors_01` is the loudest (-16). Level them when they go in.

## What it needs to be built [G]

- **Three houses dressed for it** on the way to the Reed House: one with its roof in, one tied shut, and one for Aulinai, which has to be chosen. Nothing in the game marks her house yet.
- **The walk** on the real island with the player in control, which no part of the opening does today. The film also hides loading: the supper's recordings load while it plays (docs/HANDOFF-LIVE.md), so the walk has to cover that.
- **The knock** on a button, one press for one knock, with the sound the supper uses.
- **Captions** that bring the last words up late and in the ochre of her cord.

## If it replaces the film

- The film's 20 takes stay in `tools/lisuna/voice/`. “Two knocks”, “I still knock when I pass her house” and “I’m eighteen” are close to three of them; they are written again here so that the whole walk is one voice in one model.
- The film is where the player first hears of the raids, the elders' fifty years and the twins. **The twins are settled** (Jessie, 28 December: "Yes sure"): a silent moment at supper, two small cups Ralena fills by habit and puts away, and then the line already recorded for Crawl to the Trees, “They took my brother and sister.” The raids have the first door. The elders' fifty years can come from the elders themselves, in the valley.

Made with `python3 tools/scripts/voice_script.py four-doors`. Change the mission file in `tools/scripts/missions/`, not these pages.
