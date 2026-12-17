# Keilan checker

Checks Keilan text word by word against the language brief and KEILAN72, so recorded lines and captions use real
words and legal sounds.

```sh
node tools/keilan/check.cjs "Hen thekilne? Aulin aa kei, talo nuveruu."
node tools/keilan/check.cjs --file lines.txt
node tools/keilan/check.cjs --script some-script.md     # checks only the "Keilan:" lines
node tests/keilan-check.cjs                             # the test
python3 tools/keilan/extract.py                         # rebuild lexicon.json (needs pdftotext)
```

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

## What it cannot check

Word order, which evidence ending fits, whether a phrase means what the English says, and whether a derived word is
canon. Those stay with the author. Words in `tools/keilan/additions.json` with status `pending` are built by rule and
wait for the author's approval; nothing there is a new root.

## Found with it

Writing `hula` + `-il-` + `-ruu` gives `hulilruu`, which breaks the rule that l cannot come before r. The legal form is
`hularuu` (as in the brief's `vastaruu`).
