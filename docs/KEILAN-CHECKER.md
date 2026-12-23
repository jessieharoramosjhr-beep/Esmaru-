# Keilan checker

Checks Keilan text word by word against the language brief and KEILAN72, so recorded lines and captions use real
words and legal sounds.

```sh
node tools/keilan/check.cjs "Hen thekilne? Aulin aa kei, talo nuveruu."
node tools/keilan/check.cjs --file lines.txt
node tools/keilan/check.cjs --script some-script.md     # checks only the "Keilan:" lines
node tools/keilan/check.cjs --no-learn "text"           # check only, save nothing
node tools/keilan/check.cjs --approve ilmilmatavi       # the author approves a pending word as canon
node tests/keilan-check.cjs                             # the test
python3 tools/keilan/extract.py                         # rebuild lexicon.json (needs pdftotext)
```

## Connected to the dictionary

[G] Each word the checker verifies is saved to `tools/keilan/dictionary.json` with a definition built from its root and
endings (`aikilsen` = come + past + I was told), and `docs/KEILAN-DICTIONARY.md` is rewritten from it. Next time the
word is accepted straight from the dictionary and shows its definition. Roots are not copied (they are already in
`lexicon.json`).

- Unknown words and words that break the sound rules are never saved.
- Words built by rule (numbers such as `ilmilmatavi`) are saved as **pending** and listed first in the dictionary
  doc. They stay pending until the author runs `--approve`.
- [G] "Verified" means the word and its sounds follow the brief's rules. It does not mean the sentence it came from is
  correct.
- Forms the brief or the game give are canon, so the sound check skips them (the brief's curse `kaalaon` keeps its
  vowel; a new form such as `tulmeon` would be flagged for vowels meeting).

## What it checks

- [S] A word passes when it is a dictionary root, a form the brief or KEILAN72 gives, a name, or a root plus the
  endings KEILAN72 lists: plural `-li`, cases `-n -sa -ki -ve -ra`, tense `-il-` `-on-`, evidence `-tha -sen -ka -ruu`,
  question `-ne`. A root-final vowel may drop before a vowel ending.
- [S] The sound rules in KEILAN72: consonants m n t k s h v l r th; syllables (C)V(n|l|s); no doubled consonant;
  a syllable-final n, l or s may meet the next consonant but never h, r or itself; vowels never meet across syllables.
- [G] Numbers are read as base-five compounds of the dictionary numerals (`ilmilma` + `tavi`). They are reported as
  derived or pending, because the brief gives only some of them.
- [G] A sentence of three or more words with no evidence or question ending, and not a command, gets a note. This is a
  hint, not an error: a curse legitimately has none.

## Is the sentence right?

Jessie, 22 Dec 2026: "Update the checker to know if a sentence is right as well." Code: `tools/keilan/grammar.cjs`. Test:
`node tests/keilan-sentences.cjs`.

```sh
node tools/keilan/check.cjs "Si ko romatami vastiltha. | You kept that knot."    # the English goes after a bar
node tools/keilan/check.cjs --sentences --no-learn --file lines.txt              # only the sentence answers, one line each
```

Each line gets one of four answers and a word-for-word reading. **Always give the English**: without it the checker can only
judge the grammar, not whether the line says what you mean.

| Answer | Means |
|---|---|
| RIGHT | Breaks no rule below, and matches the English as far as it can tell |
| LOOK | Allowed but unusual, or it may not say what the English says. A person should look |
| WRONG | Breaks a written rule, or the word order makes someone else do it |
| CAN'T TELL | A word is unknown, so the sentence cannot be read |

### The rules, and where each comes from

Sources: KEILAN72 (`grammar` in 011) and the Language Brief, "Keilan, grown".

1. [S] The verb comes last: Subject Object Verb. Shouted commands and place words after the verb get LOOK, because the game has them ("Ma kuthe ta!").
2. [S] The doer comes before what it is done to. "Vena si nomiltha" is "the sea gave you back", so a thing before "si" or "ne" is the one doing it.
3. [S] Every statement ends its verb with -tha, -sen, -ka or -ruu. A future with none is a curse (LOOK).
4. [S] A question puts -ne there instead, and only a question does.
5. [S] A command is the bare verb; its negative is ma + verb. "I", "we (not you)", "he" and "they" cannot be commanded.
6. [S] "Your own plans take -tha: you have seen your own mind." So -on-tha is only for I and we. Someone else's future takes -ka, -sen or -ruu.
7. [S] ma goes right before what it denies.
8. [S] -li is only for people and animals. Things take a number or nothing.
9. [S] Endings, not prepositions: -ki, -ve, -sa, not hutha, mokis, thonku. "muvi" (with) is accepted after "ne", because ne + -ra would be "nera", we. [G for muvi]
10. [G] One finished verb to a clause. "X kei" and "X ethonluu" close a clause of their own. A verb with only a tense before a noun describes it (thusan nuvil taloli).
11. [G] The doer comes before how, why, where and when ("Si voi aane?").
12. [G] titoi (yesterday) needs a past verb; rimankul (tomorrow) usually a future one.
13. [S] A true name gets a reminder that only family, or someone who earned it, may say it.

Against the English it compares: question or not, "not", past and future, who does it, whose it is, and which ideas are only
on one side. Word meanings come from the dictionary plus a short list of everyday words (`SAME`). [G]

### How far to trust it

- The rules were written from the canon and then adjusted until the canon passed, so the canon passing shows they agree with it, not
  that they are complete. The test holds 136 canon sentences and 23 broken on purpose.
- It does not understand tone, idiom or a joke, and it cannot tell whether a line sounds natural. RIGHT is not approval. Jessie still approves.
- LOOK is often fine: "I was only going to" against a Keilan plan, for example.
- It cannot catch a missing -n when nothing else looks wrong ("ne inu" for "nen inu").

### The word list it reads

`extract.py` was broken (it looked for KEILAN72 on a fixed line of 011, which had moved). It now finds it by name, adds the brief's
newer words and the words game modules add to KEILAN72 (87 more roots), and gives every root a kind: verb, noun, person,
animal, and so on, from its place in the brief's table.

## What it cannot check

Whether a derived word is canon, and whether a line is good. Those stay with the author. Words in `tools/keilan/additions.json` with
status `pending` wait for the author's approval.

## Found with it

Writing `hula` + `-il-` + `-ruu` gives `hulilruu`, which breaks the rule that l cannot come before r. The legal form is
`hularuu` (as in the brief's `vastaruu`).

The sentence check, first run (22 Dec):

- **The birthday supper, recorded:** three lines put the thing before the doer, so by the brief they say something else.
  | File | Recorded | Says | Should be |
  |---|---|---|---|
  | `lisuna_supper_04` | Ko nehus romatami si vastiltha. | That awful knot kept you. | Si ko nehus romatami vastiltha. |
  | `ralena_supper_08` | Tulme, Lisuna. Te ne ma lenontha. | This will not speak me. | Tulme, Lisuna. Ne te ma lenontha. |
  | `ralena_supper_09` | Ko mavisel siki ne vastiltha. | That bread end kept me for you. | Ne ko mavisel siki vastiltha. |
- **The opening film, recorded:** `lisuna_opening_07a` has "Olmeli" (moons), but -li is only for people and animals: "Olme olsu
  ethonluu ta thutasilka." `lisuna_opening_03a` puts "husuha ilmilmatavi" (fifty years) after the verb. Both are still understood.
- **The game's captions:** "Kastila ulultha" (041) is spelled outside the rule; ulu + -il- + -tha is "uliltha".
- Jessie, 22 Dec: the three supper lines will be recorded again, so the doer comes first stays the rule. The two opening-film lines
  are left as they are.
