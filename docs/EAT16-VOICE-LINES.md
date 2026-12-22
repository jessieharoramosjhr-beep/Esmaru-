# Voice lines: eaten alive (EAT16)

Jessie records these in ElevenLabs (22 Dec): a male voice first, then a female one. The words in square brackets are
ElevenLabs v3 audio tags for the delivery; if a voice ignores them, delete them. The file names are what the game will
look for (`eat_m_` = male, `cas` = Castilian settler, `kei` = Keilan).

When they play (EAT16 phases): **plead/beg** before the bite (about 1 s), **bite** at the bite, **help/struggle** while
they fight the ropes (about 4 s), **fade** as they go still, **last** at the end.

The Keilan lines use only words in KEILAN72: *veste* (outsider, anyone not of the hearth), *mana* (no), *ma* (not),
*molo* (eat), *ne* (I, me), *tavu* (wait), *inu* (mother), *atho* (father), *aiko* (come), *keila* (hearth), *nen*
(my), *esen* (true name), *hauli* (breath). "Ne ma molo" follows the dictionary's "Veesa ma kaala" (do not open the
door): the object first, then *ma* and the verb.

## Male, Castilian settler

| File | Text to paste |
|---|---|
| `eat_m_cas_plead_01` | [confused, nervous] What are you doing? Why are you looking at me like that? |
| `eat_m_cas_plead_02` | [panicked] No. No, no, no— ¡Suéltame! |
| `eat_m_cas_beg_01` | [begging, voice shaking] Please. Please, I have children. I'll give you anything. Anything! |
| `eat_m_cas_beg_02` | [desperate, crying] ¡Merced! ¡Merced, por Dios! I won't tell anyone, I swear it on my mother! |
| `eat_m_cas_bite_01` | [screaming in agony] AAAAAAAHHHH! |
| `eat_m_cas_bite_02` | [screaming in agony] AAAHH— ¡SOCORRO! ¡SOCORRO! |
| `eat_m_cas_scream_01` | [screaming, sobbing] NO— NOOO— GET OFF ME! GET OFF ME! |
| `eat_m_cas_help_01` | [screaming] HELP ME! SOMEBODY HELP ME! PLEASE! |
| `eat_m_cas_help_02` | [shrieking] ¡Por Dios! ¡POR DIOS! |
| `eat_m_cas_struggle_01` | [straining against ropes, grunting in pain] Nngh— hhh— NNNGH! |
| `eat_m_cas_beg_03` | [sobbing, begging] Kill me… just kill me first… please… |
| `eat_m_cas_fade_01` | [weak, sobbing] please… please… |
| `eat_m_cas_fade_02` | [whispering, crying] Madre de Dios… |
| `eat_m_cas_last_01` | [barely a whisper] Jesús… |
| `eat_m_cas_last_02` | [exhales slowly, a last breath] hhhhh… |

## Male, Keilan

| File | Text to paste |
|---|---|
| `eat_m_kei_plead_01` | [nervous, backing away] Veste… mana. |
| `eat_m_kei_plead_02` | [panicked, pleading] Ne ma molo. Ne ma molo! |
| `eat_m_kei_beg_01` | [begging, crying] Tavu! Tavu! Mana… mana… |
| `eat_m_kei_bite_01` | [screaming in agony] AAAAAAAHHHH! |
| `eat_m_kei_bite_02` | [screaming in agony] MANA— MANA! |
| `eat_m_kei_scream_01` | [screaming, sobbing] INU! INU! |
| `eat_m_kei_help_01` | [screaming] ATHO! ATHO! |
| `eat_m_kei_help_02` | [shouting desperately] Aiko! AIKO! |
| `eat_m_kei_struggle_01` | [straining against ropes, grunting in pain] Nngh— hhh— NNNGH! |
| `eat_m_kei_fade_01` | [weak, crying] inu… keila… |
| `eat_m_kei_fade_02` | [whispering] Nen esen… |
| `eat_m_kei_last_01` | [barely a whisper] hauli… |

*Nen esen* ("my true name…") is the dying man trying to give his true name, so that someone can call him home: the
names carry that weight only for the Keilan (NAMES16, `docs/LISUNA-DAYS.md` §13). [G]

Not wired in yet: the game still shows these as captions only. Once the files exist they go through the one voice
channel the other recorded lines use, with captions kept.

## Recorded and in the game

| File | Who | Where it plays |
|---|---|---|
| `game/audio/voice/eat16/eat_m_scream_01.mp3` | a man (Jessie, ElevenLabs, 22 Dec: "Here's a male scream for getting eaten alive"), 1.96 s, no words | EAT16, at the bite, from any man being eaten; B cuts it off |
| `game/audio/voice/eat16/eat_m_scream_02.mp3` | a Keilan man (Jessie, ElevenLabs voice "Bubba Marshal", 22 Dec), 15.2 s. Prompt: `[screaming] AAAAAAAH! [distressed] AAAAAAAAAAAAAHHHHHHHHHHH! [sobbing] REEEEEEEEEH MOOOOOOOS! TEH-MESS TAAAAAAAAH-LOH, REH-MOOS [exhales sharply] [crying] AHHHHH AHHHHHHHHHHHHH!` "Remus!" at about 5 s, "Temes talo, remus!" at about 7 s | EAT16, at the bite, from a Keilan man only, taking turns with 01 |
| `game/audio/voice/eat16/eat_f_scream_01.mp3` | a Keilan woman (Jessie, ElevenLabs voice "Jessica Anne Bogart", 22 Dec: "Here's the woman scream"), 7.6 s. Prompt: `[screaming in agony] AAAAAAHHHHHHHHHHHHHHHHHH!!! [gasping] NEH REH-MOOOOOOOOOS [shrieking] AHHHHHH! [high pitched] AAAAHHHHHHHHHHHH`. "Ne remus" at 2.9–4.6 s, the shriek at 4.9 s | EAT16, at the bite, from a Keilan woman only (it has Keilan words); B cuts it off |

How they play:
- More screams join the pools in EAT16 (`SCREAMS.m`, `SCREAMS.f`) as they come; they take turns. A clip with words is
  marked with its language (`CLIP[k].keilan`), so a Castilian woman has the captions only until a Castilian take exists.
- Levels: man 01 peaks at -5.7 dB, the two Keilan takes near 0 dB, so they play at 0.85, 0.47 and 0.5 (`CLIP[k].g`)
  and all peak alike.
- **The struggle lasts as long as the take** (`ST.x`, up to 12 s more): the act was about 4 s from the bite to the
  stillness, which cut both Keilan takes off before or during their words. Jessie's takes show how long the agony runs.
  With man 02 the act runs about 15 s from the bite. [G] Jessie can ask for the old length back; the takes would then
  need trimming.
- The voice follows the body: full at the bite, down to 55% as the struggle weakens, gone over 0.9 s once they go still.
- Captions follow the take (`CLIP[k].cues`) in place of the written lines, so what is read is what is heard: man 02
  "AAAAAH!", "REMUS!" (4.9 s), "TEMES TALO, REMUS!" (6.9 s), "AAAHHH!" (11.2 s); the woman "AAAAAH!", "NE REMUS!"
  (2.85 s), "AAAHHH!" (4.85 s). Timed from the waveform against Jessie's prompts [G].
- The words are canon: *remus*, help (Language Brief dictionary); the game's own cries "Remus! Temes talo, remus!"
  (help! someone, help!) and "Nen vosa! Ne remus!" (050 PLEAS). Pronunciation is not set in the brief; Jessie's prompts
  sound them out as REH-moos, TEH-mess TAH-loh, NEH REH-moos [G].

## The short set: while they are being eaten (Jessie, 22 Dec)

Jessie: these are for while they are actively being eaten, in agonizing pain; and "read the story, read the briefs
again": most of these people have no children, and calling for their mother was odd. The lines below come from the
canon in the Language Brief (v1.1, pp. 11-13) and the Game Bible, not from family ties the victim may not have:

- The Keilan call the dead home through the *nunuli*, the grandparents: the hearth prayer is "Nunuli, keilasa aiko"
  (Grandparents, come to the hearth) and "Nuvetanve nera vasta" (Keep us from the Pale). [S: Language Brief p. 12]
- Their worst curse is "Si tamoki ma nuveon": you will not come home. Curses are the only sentences said without an
  evidence ending. [S: Language Brief p. 11, p. 13]
- *Nuvetan* is what the Pale are called; the one eating them is that to a Keilan. [S: KEILAN72]
- "Ne ma molo" (don't eat me) follows "Nen esen ma hula" (do not say my true name): the thing, then *ma*, then the
  verb. [S: Language Brief p. 11]
- *Kivo* (child) said to an adult is an insult, so no one is called that here. [S: Language Brief p. 13]
- Keilan has no gendered pronoun, so any of these can be either voice. [S: KEILAN72]

| File | Text to paste | Meaning |
|---|---|---|
| `eat_m_kei_agony_01` | [screaming in agonizing pain, being eaten alive] AAAAAHHH! NUVETAN! NUVETAAAN! | The Pale! |
| `eat_m_kei_agony_02` | [shrieking in agony, gasping between screams] Nunuli! NUNULI! AAAHHH! | Grandparents! (the dead, called as at the hearth) |
| `eat_m_kei_agony_03` | [choking, weeping in unbearable pain, voice breaking] Ne ma molo… aaahh… ne ma molo… hhh… | Don't eat me… |
| `eat_f_kei_agony_01` | [screaming in agonizing pain, being eaten alive] AAAAAHHH! MANA! MANAAA! | No! |
| `eat_f_kei_agony_02` | [shrieking through sobs, in agony, cursing] Si tamoki ma nuveon! AAAHHH! | You will not come home! (the curse) |
| `eat_f_kei_agony_03` | [weeping, gasping, in unbearable pain, fading] Nunuli… keilasa aiko… aaahh… | Grandparents… come to the hearth… |

The longer sets above were written before this and assume family the victim may not have (children, a mother,
a father). Do not record those lines: *inu*, *atho*, "I have children", "I swear it on my mother". The rest can stay.
