# Four Doors

[Word script](Esmaru_Four_Doors_Playable_Scene_and_Voice_Lines.docx) · [ElevenLabs lines, laid out for a phone](Esmaru_Four_Doors_ElevenLabs_for_iPhone.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Written, not built.** It would take the place of the opening film, *The Second Knock*, and lead straight into *A Place at Supper*. Jessie chose the idea and its six steps on 28 December 2026. She has recorded all 21. What is marked [P] is still a proposal.

**Voices:** all recorded by Jessie (21 files, 28 December 2026: 15 lines and 6 sounds). They are in game/audio/voice, and nothing plays them yet.

**Record from:** [Four Doors voice lines](https://claude.ai/artifact/T53Nvg6vBQvqRLM4xsyda9), Jessie's private page; another agent can't open it. It isn't needed: the 21 recordings are in `game/audio/voice/`, listed below.

## The recordings [G]

- Checked 28 December: 21 files, all whole, all open; nobody but Jessie has listened to them. 106 seconds in all, of which 81 belong to the voices and small sounds and 25 to Asha’s hum.
- **Asha’s hum is 24.6 s**, longer than the end of the scene was written for. Let it start before Lisuna is through the door and run under the black, or cut it at a breath. Its last note has to be followed by silence.
- `lisuna_doors_listen` is very quiet (-36 LUFS) and `ralena_doors_01` is the loudest (-16). Level them when they go in.

**Folders** in `game/audio/voice/`: Lisuna `lisuna/`, Ivo `ivo/`, Ralena `ralena-ptsd/`, Asha `asha/`. The file is the name below with `.mp3`.

### The 15 lines and their captions

Show the caption when the recording starts. The caption is the English; the Keilan is what is heard. Where there are late words, hold them back and bring them up at that time in the recording, in the ochre of her cord: it is where her voice stops and puts the ending on.

| Recording | Caption | Late words | When it plays | Heard in Keilan |
|---|---|---|---|---|
| `lisuna_doors_01` | In my language you can’t just say a thing. You have to say how you know it. |  | On the path, after about six steps | Si nen vaanasa molu lenu kei, si leve lenuruu: ne kaivo tensitha. |
| `lisuna_doors_02` | The sun’s going home. I saw it. | “I saw it.” at 2.04 s | She looks back at the sun | Taaren tamoki nuvetha. |
| `lisuna_doors_03` | There were children in this house. A ship came. I was told. | “I was told.” at 4.80 s | Passing the first door, roof fallen in | Te tamosa kivoli aailsen. Venatamo aikilsen. |
| `lisuna_doors_04` | The people in this one came home hungry. We don’t open the door. The dead told us. | “The dead told us.” at 5.37 s | Passing the second door, tied shut | Te tamon taloli thusan nuvilsen. Nera veesa ma kaalaruu. |
| `lisuna_doors_05` | Two knocks. It means I’m here. |  | Aulinai’s door, after the two knocks | Tavi. Te: Ne tesa aatha. |
| `lisuna_doors_06` | Aulinai? |  | Then a wait, then this | Aulinai? |
| `lisuna_doors_07` | It’s my birthday today. You’re missing it. |  | Forehead on the boards | Tekaavi nen vikakaavi aatha. Si tesa ma aatha. |
| `lisuna_doors_08` | She isn’t coming back. I worked it out. | “I worked it out.” at 2.98 s | Turned away from the door. Always said | Ta ma nuvonka. |
| `ivo_doors_01` | Ralena! Your bread is burning! |  | About 65 feet (20 m) from home, as the lit door comes into view, from inside | Ralena! Sin mavi volsetha! |
| `ralena_doors_01` | It is not! I’m looking right at it! |  | Straight after Ivo, from inside | Ma volsetha! |
| `lisuna_doors_09` | I’m eighteen today. My mother is burning the bread. I saw it. | “I saw it.” at 6.08 s | Just short of the light | Tekaavi nen husuha meisilma meis aatha. Nen inu mavi volsetha. |
| `lisuna_doors_10` | No. Don’t open that one. |  | Only if the player tries the tied door | Mana. Ko ma kaala. |
| `lisuna_doors_11` | I still knock when I pass her house. |  | Only if the player walks past Aulinai’s door | Ne tan tamo eval kei, tavi nokutha. |
| `lisuna_doors_12` | Two. Never three. |  | Only on a third knock | Tavi. Eto meis. |
| `lisuna_doors_13` | My mother’s waiting. |  | Only if the player wanders off or stands still 25 s | Nen inu tavutha. |

### The 6 sounds, no caption

| Recording | When it plays | Length |
|---|---|---|
| `lisuna_doors_walk` | Under her first steps on the path | 7.00 s |
| `lisuna_doors_listen` | Aulinai’s door, between “Two knocks” and “Aulinai?” | 3.79 s |
| `ivo_doors_laugh` | After Ralena’s line, from inside | 5.41 s |
| `asha_doors_laugh` | Over the top of Ivo’s laugh | 4.44 s |
| `lisuna_doors_laugh` | Right after theirs, outside, close | 3.79 s |
| `asha_doors_hum` | Begins while Lisuna is still outside, ends over black. She stops before the last line of the song | 24.61 s |

### Rows for the voice table

In the form `TAKES` has in `055zzzzy-supper-voices.js`: folder, file, speaker, length, where the voice ends, loudness, caption. “Aulinai?” is a caption in The Last Line too, and takes are found by their caption, so give this one its own key.

```js
['lisuna','lisuna_doors_01',4,5.72,5.38,-22.5,'In my language you can’t just say a thing. You have to say how you know it.'],
['lisuna','lisuna_doors_02',4,2.59,2.38,-21.6,'The sun’s going home. I saw it.'],
['lisuna','lisuna_doors_03',4,5.56,5.15,-25.3,'There were children in this house. A ship came. I was told.'],
['lisuna','lisuna_doors_04',4,6.11,5.83,-25.6,'The people in this one came home hungry. We don’t open the door. The dead told us.'],
['lisuna','lisuna_doors_05',4,3.24,2.99,-25.3,'Two knocks. It means I’m here.'],
['lisuna','lisuna_doors_06',4,1.15,0.91,-27.8,'Aulinai?'],
['lisuna','lisuna_doors_07',4,6.53,6.27,-24.1,'It’s my birthday today. You’re missing it.'],
['lisuna','lisuna_doors_08',4,3.63,3.31,-25.7,'She isn’t coming back. I worked it out.'],
['ivo','ivo_doors_01',2,4.05,3.77,-17.5,'Ralena! Your bread is burning!'],
['ralena-ptsd','ralena_doors_01',0,1.49,1.18,-16.3,'It is not! I’m looking right at it!'],
['lisuna','lisuna_doors_09',4,6.69,6.45,-20.6,'I’m eighteen today. My mother is burning the bread. I saw it.'],
['lisuna','lisuna_doors_10',4,1.80,1.57,-22.8,'No. Don’t open that one.'],
['lisuna','lisuna_doors_11',4,3.71,3.48,-25.4,'I still knock when I pass her house.'],
['lisuna','lisuna_doors_12',4,2.51,2.25,-21.4,'Two. Never three.'],
['lisuna','lisuna_doors_13',4,1.88,1.67,-17.8,'My mother’s waiting.'],
```

## Building it

The Word script is the brief: the scene, every way a player might play it, the states and saved fields, where everything is in the code, the order to build it in, camera and sound, and the list of checks that say it is done. The task is 71 on [the sheet](../../../../unfinished-work.md#planned-work). It includes 72, the two small cups at supper, and its first section, the rock and the walk along the shore, is built by task 73: [the plan](../../../../plans/ROCK-AND-WALK-HOME.md).

## If it replaces the film

- The film's 20 takes stay in `tools/lisuna/voice/`. “Two knocks”, “I still knock when I pass her house” and “I’m eighteen” are close to three of them; they are written again here so that the whole walk is one voice in one model.
- The film is where the player first hears of the raids, the elders' fifty years and the twins. **The twins are settled** (Jessie, 28 December: "Yes sure"): a silent moment at supper, two small cups Ralena fills by habit and puts away, and then the line already recorded for Crawl to the Trees, “They took my brother and sister.” The raids have the first door. The elders' fifty years can come from the elders themselves, in the valley.

Made with `python3 tools/scripts/voice_script.py four-doors`. Change the mission file in `tools/scripts/missions/`, not these pages.
