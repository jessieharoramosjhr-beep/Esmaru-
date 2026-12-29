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
each take to its line, and the notes for hooking them up are in `docs/scripts/lisuna/day-01/a-place-at-supper/`. Hooked up on 23 Dec.

Also in and hooked up, 23 Dec: The Cliff Watch (11), A Light to Come Home To (13), A Broken Thread (6), Follow the Bare
Prints (13), The Ferry Knot (7). What is still wanted for
each mission is in `docs/scripts/README.md` and that mission's `elevenlabs.md`.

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
| `game/audio/voice/aulinai/aulinai_ravine_cut_01.mp3` | (Aulinai.) You cut it. | Si kesilka. | [a starving nineteen-year-old girl forcing one line out of a throat she hasn't used in months, almost all breath, no crying] See keh-seel-kah. |

**Received 23 Dec and in the game:** `lisuna_ravine_remember_01` and `lisuna_ravine_wait_01` (055zzzzy). Still wanted:
the whisper and the running breath. The two ravine lines open their pages (`“You remember.”`, `“Aulinai, wait. …”`), so they can join
055zzzzy's after-the-table lines; the whisper goes with the choice "Whisper her name."; the breath loops under the chase.

## 8. Crawling away from the landing (055zzzzz, the crawl: RECORDED AND HOOKED UP)
Jessie, 23 Dec: the sneak away is confusing; she should be "literally on the ground, crawling away, scared as hell,
like she's heard the stories", played with the stick, and "scared, but also a little bit mad... she knows that it
exists, but she never thought that it would happen to her". The lines run from fear to anger. Her twin brother and
sister were taken at twelve (docs/LISUNA.md); she says it with *-sen* (I was told), as a story she grew up with, and the
men in front of her take *-tha* (I see it myself): the stories become real in her grammar ([G]; whether she saw them
taken is not written anywhere yet). All the Keilan is RIGHT in the sentence checker (a first draft, "Keroli, ne hene" for
"Ancestors, hide me", was WRONG and was replaced by "Keroli…"). Eleven v3, Lisuna's voice, one line per generation.

| File | English | Keilan | Text to paste |
|---|---|---|---|
| `lisuna_crawl_01.mp3` | Don't look. Don't look. | Ma theke. Ma theke. | [whispering to herself, terrified, voice shaking, lying flat on the sand] Mah theh-keh. Mah theh-keh. |
| `lisuna_crawl_02.mp3` | They're here. | Tale tesa aatha. | [a shocked whisper, the stories were true, fear turning to disbelief] Tah-leh teh-sah aah-thah. |
| `lisuna_crawl_03.mp3` | They took my brother and sister. | Tale nen selenli kuthilsen. | [whispered through clenched teeth, bitter and furious, close to tears] Tah-leh nehn seh-lehn-lee koo-theel-sehn. |
| `lisuna_crawl_04.mp3` | They'll chain me. | Tale ne romonka. | [a terrified whisper, her breath catching] Tah-leh neh roh-mohn-kah. |
| `lisuna_crawl_05.mp3` | They won't take me. | Tale ne ma kuthonka. | [low and furious, a whispered vow, shaking with anger] Tah-leh neh mah koo-thohn-kah. |
| `lisuna_crawl_06.mp3` | Mama… | Inu… | [a tiny frightened whimper, barely a breath] Ee-noo… |
| `lisuna_crawl_07.mp3` | Ancestors… | Keroli… | [a desperate whispered plea] Keh-roh-lee… |
| `lisuna_crawl_08.mp3` | Go. Go. | Tole. Tole. | [an urgent whisper, pushing herself on] Toh-leh. Toh-leh. |
| `lisuna_crawl_breath_01.mp3` | (crawling, no words) |  | [an eighteen-year-old girl crawling on her belly over sand in the dark, terrified, trying to breathe without making a sound, shaky breaths, no words] hh… hhh… hh… hhh… hh… |
| `lisuna_crawl_hold_01.mp3` | (a man's voice turns toward her) |  | [holding her breath in terror, then letting it out in a silent shaky rush, no words] mm… … hhhhh… |
| `lisuna_crawl_rage_01.mp3` | (fear turning to anger) |  | [furious and terrified, a shaking breath out through clenched teeth, swallowing a sob, no words] hhnn… hhh… nnh… |

All in `game/audio/voice/lisuna/`. Jessie's takes arrived on 23 Dec and play in the crawl (055zzzzz,
docs/LANDING-CRAWL.md), all but `lisuna_crawl_rage_01.mp3`: Jessie couldn't capture it, so it is left out and the rage cue
carries that moment. If it is recorded later, add it to `FILES` and `LOUD` in 055zzzzz and play it with "They won't take
me." (`wont`).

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

## 9. The rest of Lisuna's missions, one script each (docs/scripts/README.md)
Jessie, 23 Dec: "separate it so that I can do the voiceovers on separate occasions." From here on the lines live in each
mission's own `elevenlabs.md`, not in this file. The table in `docs/scripts/README.md` says which are still to record.

## 10. When Lisuna fails a mission (055zzzzzt, docs/THE-MOMENT.md)
Jessie, 24 Dec: "It should be a cinematic, dramatic, slow motion reaction, any voice over you need from eleven labs?" Yes, these eight. Each plays
once under a close-up of her face, in slow motion, with only her heart beside it, so every take has to stand on its own.

Lisuna's own voice, Eleven v3, one line per generation, 2 to 4 seconds each. Dry: no echo, no music, nothing behind her (the game adds the space round it).
Until they are in, she uses the nearest cries she already has, slowed a little.

| File | When | English | Keilan | Text to paste |
|---|---|---|---|---|
| `lisuna_fail_spotted_01.mp3` | A light finds her | (no words) |  | [an eighteen-year-old girl hiding in the dark, suddenly seen, one sharp terrified breath in that stops dead, holding it, then a tiny shaking breath out, no words] hhh! … … hh… hhh… |
| `lisuna_fail_spotted_02.mp3` | A man looks straight at her | No… | Mana… | [all the air leaving her, a horrified whisper, she knows they have seen her] hhh… Mah-nah… |
| `lisuna_fail_caught_01.mp3` | A hand in her hair | (no words) |  | [grabbed by the hair from behind, a short cry cut off, then straining and fighting through clenched teeth, no words] Ah! nnngh… hhh… nnGH! |
| `lisuna_fail_caught_02.mp3` | She is being dragged | They won't take me! | Tale ne ma kuthonka! | [screaming in rage and terror while she is dragged away, her voice cracking] Tah-leh neh mah koo-thohn-KAH! |
| `lisuna_fail_struck_01.mp3` | A bolt or a blade | (no words) |  | [the breath knocked out of her, one small shocked gasp, then trying to breathe in and not being able to, quiet, no words] hh! … hh… h… hhh… |
| `lisuna_fail_struck_02.mp3` | On the ground, fading | Mother… | Inu… | [lying on the ground, very weak, slow breaths getting further apart, calling for her mother in a whisper] hhh… … hhh… … Ee-noo… … hhh… |
| `lisuna_fail_water_01.mp3` | Out of the sea | (no words) |  | [coming up out of the sea half drowned, choking, coughing up water, dragging the air in, no words] kh-HAAH! … kh-kh… hhaah… kh… |
| `lisuna_fail_late_01.mp3` | Somebody else was taken | No. No, no… | Mana. Mana, mana… | [watching someone she loves being taken and too far away to stop it, her voice breaking, not loud] Mah-nah. Mah-nah, mah-nah… |

All in `game/audio/voice/lisuna/`. To hook one up: add its name to `TAKES` in 055zzzzzt.

**Two more, if you want them: the men.** A shout, heard slowed and far away under her heartbeat. Any grown Castilian man's voice, not Gil's calm one.

| File | When | English | Text to paste |
|---|---|---|---|
| `man_fail_spotted_01.mp3` | A light finds her | There! | [a grown man shouting across a dark beach, sudden] ¡Allí! ¡Allí! |
| `man_fail_caught_01.mp3` | A hand in her hair | I've got her! | [a grown man shouting, out of breath, close] ¡La tengo! |

## Lisuna loses her footing (055zzzzzzzk, docs/RUNNING.md), 29 Dec 2026
The falls already have her voice: `lisuna_hurt_minor_01`, `lisuna_hurt_stab_01`, `lisuna_hurt_severe_01`, `lisuna_hurt_plant_01` and
`lisuna_pain_persistent_01`, one take of each, so they repeat. Nothing waits for these; they would make it better. No words, two or three takes of each. Jessie's page to record them from has eight in all (three slips, two rolls, two winded, one last breath), numbered `_01`, `_02`, `_03`:

| File | What it is |
|---|---|
| `game/audio/voice/lisuna/lisuna_slip_01.mp3` | [startled, a quick sharp breath in as a foot slips, half a second] Hh—! |
| `game/audio/voice/lisuna/lisuna_roll_01.mp3` | [tumbling down a slope, breath knocked out in short grunts, about two seconds] Uh— hhn— ah— |
| `game/audio/voice/lisuna/lisuna_winded_01.mp3` | [lands hard, winded, cannot breathe in, then a first thin breath] Hhk— … hhh… |
| `game/audio/voice/lisuna/lisuna_fall_end_01.mp3` | [very quiet, one long breath out that ends] Hhhh… |
