# Voice lines still wanted (ElevenLabs)

Jessie, 22 Dec: "Tell me what voice lines you need so I can fetch them from ElevenLabs." This is the one list of takes the
game is waiting for. Jessie sends the files in chat; the agent names them, places them and wires them. Words in square
brackets are ElevenLabs v3 audio tags; if a voice ignores them, delete them. Strike a line through here once it is in.

## 1. Lisuna wakes from a kill memory (055zzzzn, docs/KILL-MEMORY.md)
The dream's waking sound at the first stage (Kosvu). From Silvu on she wakes without a sound, by design. It stands in
with `lisuna_hurt_severe_01` until this exists.

| File | Text to paste |
|---|---|
| `game/audio/voice/lisuna/lisuna_wake_dream_01.mp3` | [waking from a nightmare, a sharp gasp] Hhh—! [shaky, frightened breathing, a small whimper] hhh… hhh… mm… |

No words: the waking thoughts are still Claude's placeholders, captions only, until Jessie approves or replaces them.

## 2. Ralena at the birthday supper (055zzzk), asked 22 Dec
Her supper lines are captions only, so her mouth there uses a generic wobble. With these, it follows her voice
(`HH.ralenaMemory.mouth`), as in her memory. Her "Veiso si. Because of you." whisper is already recorded.

| File | Text to paste | When |
|---|---|---|
| `ralena_supper_01` | [warm, mildly scolding] Ivo, let the girl eat. | Ivo teases over the bread |
| `ralena_supper_02` | [fond, protective] It's her birthday. I gave them to her. | Lisuna has both ends |
| `ralena_supper_03` | [dry, not looking up] Put it back, Ivo. | Ivo reaches behind her |
| `ralena_supper_04` | [tired, kind] Go on home, Asha. I'll keep the fire in. | the guests leave |
| `ralena_supper_05` | [soft, caught off guard] There. You do that just like him. | Lisuna smiles |
| `ralena_supper_06` | [quiet, far away] Your father. You smile on one side first. | after "Like who?" |
| `ralena_supper_07` | [flat, closing the subject] He left us. | the last of it |
| `ralena_supper_08` | [sharp, then her voice shakes] Enough, Lisuna. I'm not speaking about this. | if Lisuna presses |
| `ralena_breath_after_01` | [a shaky breath, trying not to cry] hhh… hhh… | back at the table after the memory |

Folder: `game/audio/voice/ralena-ptsd/`.

## 3. Eaten alive, the short set (EAT16, docs/EAT16-VOICE-LINES.md)
Six Keilan agony lines written from the Language Brief canon; prompts, meanings and sources are in that doc under "The
short set". Three takes are in so far (`eat_m_scream_01`, `eat_m_scream_02`, `eat_f_scream_01`).

| File | Text to paste |
|---|---|
| `eat_m_kei_agony_01` | [screaming in agonizing pain, being eaten alive] AAAAAHHH! NUVETAN! NUVETAAAN! |
| `eat_m_kei_agony_02` | [shrieking in agony, gasping between screams] Nunuli! NUNULI! AAAHHH! |
| `eat_m_kei_agony_03` | [choking, weeping in unbearable pain, voice breaking] Ne ma molo… aaahh… ne ma molo… hhh… |
| `eat_f_kei_agony_01` | [screaming in agonizing pain, being eaten alive] AAAAAHHH! MANA! MANAAA! |
| `eat_f_kei_agony_02` | [shrieking through sobs, in agony, cursing] Si tamoki ma nuveon! AAAHHH! |
| `eat_f_kei_agony_03` | [weeping, gasping, in unbearable pain, fading] Nunuli… keilasa aiko… aaahh… |

A Castilian woman has captions only until a Castilian take exists; the Castilian man's set is in the EAT16 doc (skip the
lines with children or a mother, as that doc says).

## 4. Lisuna out of breath, in first person (055zzzzr, docs/FIRST-BODY.md)
The view already rises and falls with her breath after a run, and you hear a breath with each one. For now the breaths
come from a free recording of a woman breathing hard (`audio/sfx/breath_blown.mp3`). A take of Lisuna's own voice
would replace it.

| File | Text to paste |
|---|---|
| `game/audio/voice/lisuna/lisuna_breath_blown_01.mp3` | [out of breath after a hard run, a teenage girl, panting hard through the mouth, slowly calming] hhh-hah… hhh-hah… hhh… hah… hhh… |
| `game/audio/voice/lisuna/lisuna_breath_dizzy_01.mp3` | [standing up too fast, light-headed and hungry, a weak unsteady breath] mm… hhh… |

## 5. Ralena humming at the hearth, at 50 (055zzzzv, docs/BITE-NIGHT.md)
On the second night after the bite, Lisuna wakes to her mother humming at the hearth. For now it is young Ralena's take
from her memory (`08-ralena-hum`, about 32). A take of Ralena at 50, the same tune, would replace it (and could serve at
the supper too, the `14-ralena-supper-hum` the folder's README lists).

| File | Text to paste |
|---|---|
| `game/audio/voice/ralena-ptsd/14-ralena-hearth-hum.mp3` | [a tired woman of fifty, humming softly to herself late at night by a fire, lips closed, the same slow tune, no words] mm-mm-mmm… mm-mm… mmm… |
