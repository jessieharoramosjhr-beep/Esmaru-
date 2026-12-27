# The language checkers

Every language in Esmaru has a word, grammar and sentence checker. Jessie, 27 Dec 2026: “the original language has a word, grammar,
and sentence checker, translate that for the different languages too, so that they all have one as well. That way, it’s easier to
create the languages as you go.”

One command reads them all: Saro, Tálo, Hiromb, Bigbaka, Vaana Nasi and Tolvaana, and it hands Keilan to
[its own checker](KEILAN-CHECKER.md). The dictionaries are in [docs/languages](languages/README.md).

```sh
node tools/tongues/check.cjs saro "Mi taa teeli ngiri. | I saw water."   # the English goes after a bar
node tools/tongues/check.cjs hiromb --file lines.txt                     # one sentence to a line
node tools/tongues/check.cjs --script the-names-on-the-list              # every such line of a script
node tools/tongues/check.cjs --word "friend"                             # the word for an idea in every language
node tools/tongues/check.cjs                                             # the brief, our new sentences and our new words
node tests/tongues-check.cjs                                             # the test
```

The languages are `saro talo hiromb bigbaka nasi tolvaana keilan`. `--short` prints only what needs a look. `--save` keeps new forms
(a word plus its endings) for the dictionary. `--approve saro wuusulende` marks a new word as one Jessie has said yes to.

| Answer | Means |
|---|---|
| RIGHT | Breaks no rule below, and matches the English as far as it can tell |
| LOOK | Allowed but unusual, or it may not say what the English says. A person should look |
| WRONG | Breaks a written rule, or says somebody else does it |
| CAN’T TELL | A word is not in the dictionary and is not built from one. If only its tones or long vowels are missing, it says which word is close |

**Always give the English.** Without it, only the grammar is checked.

## What it checks in every language

- **Words.** In the dictionary, a name, or a dictionary word with that language’s own endings.
- **New words** (`tools/tongues/grown.txt`): the language’s sounds, no word that already means something else, none made twice.
- **The sentence.** The rules below. [S] is written in the Language Brief, or in the game’s `CONTACT72` for Tolvaana, and can be WRONG.
  [G] is read off the brief’s own sentences and is never more than LOOK.
- **The sense.** Question or not, “not”, past and future, who does it, whose it is, and ideas that are only on one side.

## The rules

**All six.** [S] Doer, verb, thing. [S] The little words for when and “not” stand right before the verb (Vaana Nasi is the exception).
[G] Describing words and numbers follow the noun; in Saro that is [S]. [G] No plural after a number.

**Saro.** [S] An owner needs *ka*. [S] Every question ends in *baa*. [S] “X is a Y” needs *yee*, and a describing word must not have it.
[S] The praise ending *-ndé* takes the place of *taa* and *bula*. [G] Yesterday goes with *taa*, tomorrow with *bula*.

**Tálo.** [S] *si* comes after the verb. [S] *ké* ends a formal question; an everyday one only rises. [S] *kpó* is “no!”, *kpò* is “not”.
[S] Respect: call somebody *Bá*, or yourself *kpè*, and they are *wàwe*, never *wà*, and you are never *ń*. [S] Nobody speaks to the king.
[G] An elder called by a kin word gets *Bá*.

**Hiromb.** [S] What describes a noun, and the verb that goes with it, wear the noun’s first syllable; after “I”, “you” and the rest the verb wears
none. [S] A statement about the world or somebody else says how you know: *-ën*, *-ok* or *-um*. Your own body, feelings and will need
none. [S] Every question ends in *do*. It reminds you that *-um* belongs to elders and the masked spirits.

**Bigbaka.** [S] An owner needs *ka*. [S] The plural is *bi-* in front. [S] *en* and *ok* come at the very end. [S] A question ends in *do*,
unless it has a question word [G].

**Vaana Nasi.** [S] *sa, ve, ki, ra* come after the thing. [S] *ma* comes after what it denies. [S] *il* and *on* stand next to the verb, on
either side. [S] *tha, ok, ka, ruu* come at the very end, and *ka* is not “of”. [S] *nera* is lost. [S] *li* is only for people and
animals. [G] The old Keilan order, and Keilan endings joined to the word, get LOOK, because set phrases keep them.

**Tolvaana.** [S] *tha, sen, ka, ruu* come at the very end. [S] *ne* asks. [S] The owner follows.

## How far to trust it

- The rules were tried against every sentence the brief and the game give, and those written since: about 250. Two break a rule of
  their own and are listed as known: the taunt *Ham ranum?* and a sung line of the Seed Song. 66 sentences broken on purpose are caught.
- It is surest about sentences that open with “I”, “you” or another pronoun. In a long sentence with “that” or “who” in it, it only checks
  the words and the endings.
- It cannot hear tone, idiom or a joke. RIGHT is not approval; Jessie approves.
- It does not know whether a new word is one in a real language. `tools/tongues/against-real.py` checks that; see below.

## Found with it on the first run

Two of our own new Hiromb sentences broke the brief’s rule about saying how you know. *Aninka ni anelet ni kahin kani* (my mother gave me
this name) is now *aneletok*, “I was told”, because nobody remembers being named. *Kalum ham kabam kalum ni* (your sorrow is my sorrow)
is now *kabamën*, “I see it”.

## Against real languages

The Language Brief says no word of the mainland languages is taken from a real one. On 27 December 2026 all 1,289 words of Saro, Tálo and
Hiromb were compared with twelve real languages: Wolof, Fula, Bambara, Yoruba, Gun, Ewe, Akan, Hausa, Nupe, Swahili, Lingala and Zulu.
**[S]** The source is Wiktionary, through [kaikki.org](https://kaikki.org/dictionary/).

**None of the 147 new words is a real one.** Six from the brief have the same sound, or nearly, and the same meaning:

| Ours | Meaning | The real word |
|---|---|---|
| Tálo *lò* | go | Yoruba *lọ* |
| Tálo *wá* | come | Yoruba *wá*, Gun *wá* |
| Tálo *gbè* | put | Yoruba *gbé* |
| Hiromb *nan* | how? | Wolof *nan* |
| Saro *fuuye* | light, not heavy | Yoruba *fúyẹ́* |
| Saro *taange* | hot | Wolof *tàng* |

These near ones may be chance, one letter apart: Saro *joro*, millet, and Yoruba *jéró*; Saro *kende*, nine, and Swahili *kenda*; Saro *dekere*,
young, and Yoruba *kékeré*; Tálo *mátó*, woman, and Hausa *mata*; Tálo *kúsà*, die, and Lingala *kúfa*.

Nothing has been changed. The words are Jessie’s, and *lò* and *wá* are in the songs, the prayers and the drum call. **Jessie decides.**

**Gaps.** These dictionaries are small for some languages: Wolof has about 750 entries. No list was found there for Mandinka, Serer, Temne,
Igbo, Fon, Soninke, Balanta or Jola, the languages of the peoples nearest to ours. Somebody who speaks them should look.
