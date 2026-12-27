# The languages of Esmaru

A dictionary for each language, both ways, with how it works, things to say and names. Jessie, 27 Dec 2026: “Create a dictionary for each language.”

| Language | Who speaks it | Words | New, waiting for Jessie | |
|---|---|---|---|---|
| [Saro](saro.md) | The tongue of the Ndasaro of Jandor, a savanna kingdom on the Saro river | 468 | 48 | [PDF](saro.pdf) |
| [Tálo](talo.md) | The tongue of the Tálowe of Asunde | 480 | 48 | [PDF](talo.pdf) |
| [Hiromb](hiromb.md) | The tongue of the Hirombe of Pelu, the mangrove rice islands where the rivers meet the sea | 475 | 48 | [PDF](hiromb.pdf) |
| [Keilan](keilan.md) | The island’s own tongue, spoken by the Keilan | 555 |  | [PDF](keilan.pdf) |
| [Bigbaka](bigbaka.md) | The creole of the quarters, made by the children of the shipmates out of all three mainland tongues, with Castilian filler words | 438 |  | [PDF](bigbaka.pdf) |
| [Vaana Nasi](vaana-nasi.md) | Vaana Nasi, “the speech of we-with-you”, the Afro-Keilan creole | 374 |  | [PDF](vaana-nasi.pdf) |
| [Tolvaana](tolvaana.md) | “Half speech” | 113 |  | [PDF](tolvaana.pdf) |

## Growing them

Jessie, 27 Dec 2026: “As you write the scripts for the mainland people, make sure to like develop their languages as you do that.” So when a script gives a line to somebody from the mainland:

1. Write it in their own language first, with the words in their dictionary. `node tools/tongues/check.cjs --word "friend"` finds a word in every language at once.
2. When a word is missing, make it in all three mainland languages at once, in `tools/tongues/grown.txt`: out of words they already have, with that language’s own endings. Say how it was made.
3. Put sentences other people could use in `tools/tongues/sentences.txt`.
4. Check the words, the grammar and the sense: `node tools/tongues/check.cjs saro "Mi taa teeli ngiri. | I saw water."`, or `--script <name>` for a whole script. It says RIGHT, LOOK, WRONG or CAN’T TELL, and why. [How the checkers work](../LANGUAGE-CHECKERS.md).
5. `node tools/tongues/build.cjs --pdf` writes the dictionaries again. Give the Language Brief its dated page.

The three mainland languages are invented and must take no word from a real one. Every new word waits for Jessie’s yes; `node tools/tongues/check.cjs --approve saro <word>` takes its dot away.

## Not here yet

- **Abla** and **Meisvaana**, two later mixed languages, have a handful of lines in the game (`TONGUES118`, `source/main/034-story-v118.js`) and no word list.
- **Shore talk**, the first trade jargon, is six phrases (`CONTACT72`, `source/main/011`).
- **Yusuf’s Arabic and the Castilian of 1495** are real languages. They need sources, not invention.
