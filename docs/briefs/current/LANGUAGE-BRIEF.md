# Esmaru — Living language and voice brief

**Status:** grammar and vocabulary reference; new lines must be reviewed. The [full original language](../Esmaru-v1.10-Language-Brief.pdf) contains the long-form dictionaries, songs, prayers, insults, curses and examples. [Searchable text](../source-text/language.md) is provided for agents.

**20–31 Dec 2026 · [The Sisters](STORY-SCRIPT.md)** [A] In the original woodland scene Lisuna speaks Keilan; English lines are writing glosses. Hesa, Tavi and the men speak Castilian. Player translations grant no extra comprehension. **31 Dec:** the voiced freed version deliberately includes Lisuna trying “¿Libres?” in her own voice. Its 15 Keilan cues (25 checked sentences) and 50 Spanish cues are wired; checker readings are not literary equivalence or native-accent review. [Free on Paper](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/scripts/lisuna/day-02/the-sisters-free-on-paper/README.md) is the retake-only packet. [Sources and decisions](DECISIONS.md)

## Current dictionaries and language tools (27 Dec)

[Seven dictionaries and phone PDFs](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/languages/README.md) cover Saro, Tálo, Hiromb, Keilan, Bigbaka, Vaana Nasi and Tolvaana. Use the [word, grammar and sentence checkers](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/LANGUAGE-CHECKERS.md) with English glosses; RIGHT is not author approval. Jessie wants mainland languages developed as their scenes are written. The 147 new mainland terms await her approval. The limited comparison against 12 languages is not proof of universal uniqueness. Tolvaana is Keilan–Castilian half speech, not Tavivaana. Use established sources for Yusuf’s Arabic and 1495 Castilian.

## Keilan

**31 Dec:** village task 96 shipped 77 new words and 78 environmental captions, no recordings, in 1.14.96. [Village vocabulary research](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/research/VILLAGE-WORDS.md) gives derivations and words; use this and the current dictionary before coining new names for shared objects. [Handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/VILLAGE-PASS-HANDOFF.md).

The island's own language. Current core grammar is in KEILAN72, [source/main/011](../../../source/main/011-phase-2c-v54-the-face-scan.js), the [dictionary](../../KEILAN-DICTIONARY.md), and [checker](../../KEILAN-CHECKER.md).

- Subject–object–verb; use case endings, not English preposition order. Cases -n of, -sa at/in, -ki toward, -ve from, -ra with/by/from a teller.
- Verb root + optional tense (-il past, -on future) + evidence. -tha firsthand (including one's own intentions), -sen told, -ka inferred, -ruu carried from the dead or custom. Questions use -ne. Commands use bare root; negative command ma + root. Curses are the exceptional future without evidence.
- -li for people/animals; things normally use number or no plural marker. Base-five counting.
- Sounds m n t k s h v l r th (th as in thin); five vowels, long aa ee ii oo uu; diphthongs ai ei au oi. Syllables (C)V(n/l/s); no doubled consonants, illegal joins or consecutive vowels across syllables. Stress penultimate unless final long vowel/diphthong.
- Nasi includes the listener; nera excludes. The difference is social, audible and consequential. Esen is a true name kept within the hearth; saying it calls someone home. Never publish a secret true name in an ordinary player-facing scene.
- Examples in existing canon: Ne silotha. (I hear it firsthand.); Veesa ma kaala. (Do not open the door.); Nunun laume orilitha. (I remember my grandmother's song.) These are examples, not invented vocabulary.

## Mainland languages and contact speech

| Language | Speaker context | Rules / signature |
|---|---|---|
| Saro | Ndasaro of Jandor | SVO, possession ka; taa past, bula want/will, duu progressive, nde negation; baa question; praise speech and father-chain names |
| Tálo | Tálowe of Asunde | Three tones, preserve accent marks: they distinguish words. Honorific levels, counts in twenties, four-day market week |
| Hiromb | Hirombe of Pelu | Nine noun classes/concord; evidence -ën seen, -ok heard, -um ancestral; personal feeling/will exceptions |
| Bigbaka | Ship people / quarters | Contact language from three mainland tongues; ja past, mà future, bi- plural, tones mostly flatten, frozen classes, evidence en/ok |
| Vaana Nasi | Bigbaka–Keilan hearth children | Keilan core, Bigbaka vocabulary, Castilian filler; SVO, postpositions, free tense particles, evidence sentence-final; no exclusive we without borrowing |
| Tavivaana | Keilan + one mainland tongue, not Bigbaka | Code-switching, not a creole; keep each clause's grammar and evidence, respect marks travel |
| Other mixed tongues | Abla, Tolvaana, Meisvaana and speaker-specific forms | Check original and LANG11; do not infer ancestry or automatic fluency |
| Castilian and other historical tongues | Crew, interpreters, mainland/foreign characters | Translate faithfully; do not invent words from real languages of enslaved peoples or present fictional speech as historical reconstruction |

Read the full language source for dictionary meanings, contact words, sacred/social registers, songs, chants and generational rules. Preserve diacritics. The same person may speak different tongues to different listeners; subtitle comprehension follows what the player's character understands, not a universal translator. Interpreters have agency and must not silently change meaning.

## Voice and performance

Lisuna’s 30 Jessie-directed ElevenLabs reaction takes are in main. The four chapter thoughts display Keilan above English with no speech or mouth animation. The eleven prepared spoken turns still have no matching takes in this batch. Use the [voice and language handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/811a4fa4205481f005f4e8c94dca92d25d6626f6/docs/LISUNA-VOICE-LINES-HANDOFF.md) to distinguish reactions, thoughts, and spoken turns; the word-form check does not certify grammar. Use her guarded personality, limited Castilian, relationship knowledge and true-name restriction; voice choices require author approval. Mateo/Álvaro uses existing voice records and narration; do not substitute the use of a particular voice or accent for canon, age or ancestry. [Lisuna voice source](../../../source/main/055zzz9-lisuna-voice.js), [Lisuna character bible §4](../../LISUNA.md), [Álvaro voice](../../ALVARO-VOICE.md).

## When adding a Keilan line

1. Read the character POV, intended meaning and relevant culture. Consult the lexicon and grammar; do not invent an unreviewed root.
2. Draft original language and natural English, gloss, syllable stress/pronunciation and whether firsthand, hearsay, inference or customary evidence is appropriate.
3. Run node tools/keilan/check.cjs --no-learn with the line; only author-approved canonical words should be accepted into the dictionary as needed. The tool verifies word forms and sound rules, not sentence meaning or naturalness.
4. Store in the scene/voice record with character, conditions, source and status. Obtain author's wording approval before recording or declaring canon.
5. Update this brief if a rule changes, source lexicon/additions rather than hand-editing [generated dictionary](../../KEILAN-DICTIONARY.md).

Relevant sources: [tools/keilan](../../../tools/keilan/README.md), [original language text](../source-text/language.md), [cultures](PEOPLES-BRIEF.md), [scripts](STORY-SCRIPT.md).

Maintenance: language decisions belong in the living brief and underlying lexicon, not dispersed only in conversation or an audio file. Keep historical examples intact; link new vocabulary, translation and recording records from this brief.
