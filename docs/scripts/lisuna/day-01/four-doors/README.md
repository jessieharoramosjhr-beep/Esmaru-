# Four Doors

[Word script](Esmaru_Four_Doors_Playable_Scene_and_Voice_Lines.docx) · [ElevenLabs lines, laid out for a phone](Esmaru_Four_Doors_ElevenLabs_for_iPhone.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Written, not built.** It would take the place of the opening film, *The Second Knock*, and lead straight into *A Place at Supper*. Jessie chose the idea and its six steps on 28 December 2026. She has recorded all 21. What is marked [P] is still a proposal.

**Voices:** all recorded by Jessie (21 files, 28 December 2026: 15 lines and 6 sounds). They are in game/audio/voice, and nothing plays them yet.

**Record from:** [Four Doors voice lines](https://claude.ai/artifact/T53Nvg6vBQvqRLM4xsyda9), Jessie's private page; another agent can't open it. It isn't needed: the 21 recordings are in `game/audio/voice/`, listed below.

## The recordings [G]

- Checked 28 December: 21 files, all whole, all open; nobody but Jessie has listened to them. 106 seconds in all, of which 81 belong to the voices and small sounds and 25 to Asha’s hum.
- **Asha’s hum is 24.6 s**, longer than the end of the scene was written for. Let it start before Lisuna is through the door and run under the black, or cut it at a breath. Its last note has to be followed by silence.
- `lisuna_doors_listen` is very quiet (-36 LUFS) and `ralena_doors_01` is the loudest (-16). Level them when they go in.

| File | Folder in `game/audio/voice/` | Length | Loudness |
|---|---|---|---|
| `asha_doors_hum.mp3` | `asha/` | 24.61 s | -24.5 LUFS |
| `asha_doors_laugh.mp3` | `asha/` | 4.44 s | -23.5 LUFS |
| `ivo_doors_01.mp3` | `ivo/` | 4.05 s | -17.5 LUFS |
| `ivo_doors_laugh.mp3` | `ivo/` | 5.41 s | -19.2 LUFS |
| `lisuna_doors_01.mp3` | `lisuna/` | 5.72 s | -22.5 LUFS |
| `lisuna_doors_02.mp3` | `lisuna/` | 2.59 s | -21.6 LUFS |
| `lisuna_doors_03.mp3` | `lisuna/` | 5.56 s | -25.3 LUFS |
| `lisuna_doors_04.mp3` | `lisuna/` | 6.11 s | -25.6 LUFS |
| `lisuna_doors_05.mp3` | `lisuna/` | 3.24 s | -25.3 LUFS |
| `lisuna_doors_06.mp3` | `lisuna/` | 1.15 s | -27.8 LUFS |
| `lisuna_doors_07.mp3` | `lisuna/` | 6.53 s | -24.1 LUFS |
| `lisuna_doors_08.mp3` | `lisuna/` | 3.63 s | -25.7 LUFS |
| `lisuna_doors_09.mp3` | `lisuna/` | 6.69 s | -20.6 LUFS |
| `lisuna_doors_10.mp3` | `lisuna/` | 1.80 s | -22.8 LUFS |
| `lisuna_doors_11.mp3` | `lisuna/` | 3.71 s | -25.4 LUFS |
| `lisuna_doors_12.mp3` | `lisuna/` | 2.51 s | -21.4 LUFS |
| `lisuna_doors_13.mp3` | `lisuna/` | 1.88 s | -17.8 LUFS |
| `lisuna_doors_laugh.mp3` | `lisuna/` | 3.79 s | -24.4 LUFS |
| `lisuna_doors_listen.mp3` | `lisuna/` | 3.79 s | -35.6 LUFS |
| `lisuna_doors_walk.mp3` | `lisuna/` | 7.00 s | -25.8 LUFS |
| `ralena_doors_01.mp3` | `ralena-ptsd/` | 1.49 s | -16.3 LUFS |

## Building it

The Word script is the brief: the scene, every way a player might play it, the states and saved fields, where everything is in the code, the order to build it in, camera and sound, and the list of checks that say it is done. The task is 71 on [the sheet](../../../../unfinished-work.md#planned-work). It includes 72, the two small cups at supper, and its first section, the rock and the walk along the shore, is built by task 73: [the plan](../../../../plans/ROCK-AND-WALK-HOME.md).

## If it replaces the film

- The film's 20 takes stay in `tools/lisuna/voice/`. “Two knocks”, “I still knock when I pass her house” and “I’m eighteen” are close to three of them; they are written again here so that the whole walk is one voice in one model.
- The film is where the player first hears of the raids, the elders' fifty years and the twins. **The twins are settled** (Jessie, 28 December: "Yes sure"): a silent moment at supper, two small cups Ralena fills by habit and puts away, and then the line already recorded for Crawl to the Trees, “They took my brother and sister.” The raids have the first door. The elders' fifty years can come from the elders themselves, in the valley.

Made with `python3 tools/scripts/voice_script.py four-doors`. Change the mission file in `tools/scripts/missions/`, not these pages.
