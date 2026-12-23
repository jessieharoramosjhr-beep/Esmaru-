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

## 2. The birthday supper (055zzzk): ALL IN, 22 Dec
Jessie recorded the whole table in Keilan: Lisuna 20, Ralena 13, Asha 10, Ivo 7, Dara 7. The script, the sheet that matches
each take to its line, and the notes for hooking them up are in `docs/scripts/lisuna/day-01/a-place-at-supper/`. Not wired.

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
**Received 23 Dec 2026 and in the game** (two takes: `14-ralena-hearth-hum.mp3` and `14-ralena-hearth-hum-b.mp3`,
played one after the other at the hearth in 055zzzzv). Nothing more is needed here.

| File | Text to paste |
|---|---|
| `game/audio/voice/ralena-ptsd/14-ralena-hearth-hum.mp3` | [a tired woman of fifty, humming softly to herself late at night by a fire, lips closed, the same slow tune, no words] mm-mm-mmm… mm-mm… mmm… |

## 7. The chase after Aulinai, and the ravine (055zzzb chase, 055zzz6 friend() and recognition())
Jessie asked, 23 Dec, for lines Lisuna says while she chases Aulinai. During the chase she says nothing yet; at the
ravine she has two spoken lines, one for each way of calling her. The Keilan is the voice-over set in
`tests/keilan-check.cjs`, and all three lines are RIGHT in the sentence checker (`tools/keilan/check.cjs --sentences`).
Spelled out the way the earlier takes were (a = ah, e = eh, i = ee, o = oh, u = oo; ai = eye; au = ow; th as in thin).
Eleven v3, Lisuna's voice, one line per generation.

| File | English | Keilan | Text to paste |
|---|---|---|---|
| `game/audio/voice/lisuna/lisuna_ravine_whisper_01.mp3` | (Whisper her name.) Aulinai… | Aulinai… | [an eighteen-year-old girl whispering in the dark woods, out of breath, careful, calling a friend who might run] Ow-lee-nye… |
| `game/audio/voice/lisuna/lisuna_ravine_remember_01.mp3` | You remember. (after Aulinai answers her two taps) | Si orilitha. | [breathless, barely above a whisper, relief and grief breaking through] See oh-ree-lee-thah. |
| `game/audio/voice/lisuna/lisuna_ravine_wait_01.mp3` | Aulinai, wait. I'm not afraid of you. | Aulinai, tavu! Ne si ma tohutha. | [out of breath, urgent but gentle, trying not to scare her away] Ow-lee-nye, tah-voo! Neh see mah toh-hoo-thah. |
| `game/audio/voice/lisuna/lisuna_chase_breath_01.mp3` | (running after her, no words) |  | [a teenage girl running hard barefoot through dark woods at night, ragged frightened breathing through the mouth, no words] hah… hah… hh-hah… hah… hh… hah-hah… hah… |

**Received 23 Dec and in the game:** `lisuna_ravine_remember_01` and `lisuna_ravine_wait_01` (055zzzzy). Still wanted:
the whisper and the running breath. The two ravine lines open their pages (`“You remember.”`, `“Aulinai, wait. …”`), so they can join
055zzzzy's after-the-table lines; the whisper goes with the choice "Whisper her name."; the breath loops under the chase.

## 6. Two Steps Out, the night Hesa dies (055zzzzq, docs/scripts/lisuna/later/two-steps-out/)
Everything in this mission is a caption for now. The Castilian lines below can be recorded once a native speaker has read
them. The Keilan lines (all of Hesa's, and most of Lisuna's and Tavi's) wait for approved Keilan, so they aren't listed.

| File | Text to paste |
|---|---|
| `tavi_steps_01` | [whispering, frightened] ¿Quién más viene? |
| `tavi_steps_02` | [low and quick, pointing at stones] Ésa. Ésa no. Ésa. |
| `tavi_steps_03` | [trying to sound calm, three different lies] No pasa nada. No pasa nada. No pasa nada. |
| `tavi_steps_04` | [shouting for help, straining] ¡Ayúdame! |
| `tavi_steps_05` | [fast, planning, not looking at her] Cuando vengan hablo yo. Digo que he sido yo. Que te he obligado. |
| `tavi_steps_06` | [small, stubborn] Siempre digo que he sido yo. |
| `tavi_steps_07` | [just waking, dizzy, slurred] Bájame. |
| `tavi_steps_08` | [hearing her sister, begging] Bájame. Bájame, que está cantando. |
| `tavi_steps_09` | [far away, flat, not moving] No. |
| `gil_steps_01` | [a long way off, pleasant] Anda, que hace frío. Suéltala. |
| `gil_steps_02` | [mild] Ya lo veo. |
| `gil_steps_03` | [thinking about it, quiet] La pequeña sabe una cosa que no tiene que saber. |
| `arkaitz_steps_01` | [a Basque accent, unwilling] Ésta no sale de ahí, Gil. Está cogida. |
| `arkaitz_steps_02` | [next day, not looking up] Le dejé la luz. |

**The song needs a singer, not a text-to-speech line.** Hesa alone, outdoors, tired, loud, moving away, one breath to a
phrase, not beautiful. The tune is in 3/4, about 97 beats a minute: D E D F, E D, D E G F, E D. Cut the last one off after
E D. Then Tavi humming the same tune with her mouth closed. No words until the Keilan is approved. Until then the game's own
instrument voices carry it.
