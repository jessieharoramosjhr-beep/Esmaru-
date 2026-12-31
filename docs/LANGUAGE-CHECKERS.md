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
node tools/tongues/check.cjs --game                                      # what people already say in the game
node tools/tongues/check.cjs --word "friend"                             # the word for an idea in every language
node tools/tongues/check.cjs                                             # the brief, our new sentences and our new words
node tests/tongues-check.cjs                                             # the test
node tests/tongues-book.cjs                                              # the book of tongues in the built game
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
- **New words** (`tools/tongues/grown.txt`): the language’s sounds, no word that already means something else, none made twice, and no
  second word for what the language can already say.
- **The sentence.** The rules below. [S] is written in the Language Brief, or in the game’s `CONTACT72` for Tolvaana, and can be WRONG.
  [G] is read off the brief’s own sentences and is never more than LOOK.
- **The sense.** Question or not, “not”, past and future, who does it, whose it is, and ideas that are only on one side.

## The rules

**“Not” after a thing**, with no verb (Saro *duunu nde*, no thing) gets LOOK: people say it in the game, but the brief has no sentence like it.

**All six.** [S] Doer, verb, thing. [S] The little words for when and “not” stand right before the verb (Vaana Nasi is the exception).
[G] Describing words and numbers follow the noun; in Saro that is [S]. [G] No plural after a number.

**Saro.** [S] An owner needs *ka*. [S] Every question ends in *baa*. [S] “X is a Y” needs *yee*, and a describing word must not have it.
[S] The praise ending *-ndé* takes the place of *taa* and *bula*. [G] Yesterday goes with *taa*, tomorrow with *bula*.

**Tálo.** [S] *si* comes after the verb. [S] *ké* ends a formal question; an everyday one only rises. [S] *kpó* is “no!”, *kpò* is “not”.
[S] Respect: call somebody *Bá*, or yourself *kpè*, and they are *wàwe*, never *wà*, and you are never *ń*. [S] Nobody speaks to the king.
[G] An elder called by a kin word gets *Bá*.

**Hiromb.** [S] What describes a noun, and the verb that goes with it, wear the noun’s first syllable; after “I”, “you” and the rest the verb wears
none. [S] A statement about the world or somebody else says how you know: *-ën*, *-ok* or *-um*. Your own body, feelings and will need
none. [S] A describing word after “I” or “you” stays bare: *Ni fal*, I am free. [G] By itself it stays bare too (*Lap*, good), and it can say how you
know, like a verb: *dilapën*, it is good, I see it. [G] A blessing without an ending gets LOOK. [S] Every question ends in *do*. It reminds you that *-um* belongs to elders and the masked spirits.

**Bigbaka.** [S] An owner needs *ka*. [S] The plural is *bi-* in front. [S] *en* and *ok* come at the very end. [S] A question ends in *do*,
unless it has a question word [G].

**Vaana Nasi.** [S] *sa, ve, ki, ra* come after the thing. [S] *ma* comes after what it denies. [S] *il* and *on* stand next to the verb, on
either side. [S] *tha, ok, ka, ruu* come at the very end, and *ka* is not “of”. [S] *nera* is lost. [S] *li* is only for people and
animals. [G] The old Keilan order, and Keilan endings joined to the word, get LOOK, because set phrases keep them.

**Tolvaana.** [S] *tha, sen, ka, ruu* come at the very end. [S] *ne* asks. [S] The owner follows.

## How far to trust it

- The rules were tried against every sentence the brief and the game give, and those written since: about 250, and 635 lines from the game. Two break a rule of
  their own and are listed as known: the taunt *Ham ranum?* and a sung line of the Seed Song. 66 sentences broken on purpose are caught.
- It is surest about sentences that open with “I”, “you” or another pronoun. In a long sentence with “that” or “who” in it, it only checks
  the words and the endings.
- It cannot hear tone, idiom or a joke. RIGHT is not approval; Jessie approves.
- It does not know whether a new word is one in a real language. `tools/tongues/against-real.py` checks that; see below.

## Found with it on the first run

Two of our own new Hiromb sentences broke the brief’s rule about saying how you know. *Aninka ni anelet ni kahin kani* (my mother gave me
this name) is now *aneletok*, “I was told”, because nobody remembers being named. *Kalum ham kabam kalum ni* (your sorrow is my sorrow)
is now *kabamën*, “I see it”.

## The game's own words and lines

Second pass, 27 December 2026. The dictionaries had been made from the brief's list alone. The game has three more lists, and people have been speaking
from them all along: `CRAFT11` (crafting and bandages, `049`), `NEWW` (begging for mercy, `050`) and `TOPNEW13` (the hundred everyday lines, `050`).
They are read now, 198 words that were missing in the five languages: *wound, bag, deer, nut, mercy, please, enough, slow, late, pain*.

- **Wound** had been made a second time. *Woorebaari*, *kpòsúáyu* and *hobi homup* are taken out; the game already says *wutiinu*, *kpúné* and *hongil*.
  So there are 48 new meanings, 144 words, not 49 and 147. The checker now catches a double like that.
- **Tálo *wá*** read “comecall” in the game's book. It reads “come”.
- **What people already say** in the five languages, 127 lines in each, is checked by the test. Six lines broke a rule and are mended:

| | Was | Is | Why |
|---|---|---|---|
| Hiromb | *Katë bam ten kawer do?* | *Katë kabam ten kawer do?* | The verb wears the noun's first syllable |
| Hiromb | *Kanop bam ten didek ham do?* | *Kanop kabam ten didek ham do?* | The same |
| Vaana Nasi | *Osame vasta si on.* | *Osame on vasta si.* | *on* stands next to the verb |
| Vaana Nasi | *Tole ve ne!* | *Tole ne ve!* | *ve* comes after the thing |
| Saro | *Wuro teeni, joki wuusu duu.* | *Wuro teeni, joki wuusu siira.* | *duu*, in, had nothing after it; *siira* is remain |
| Tálo | *Àsálè… Àsálè…* | *Àbòle… Àbòle…* | *Àsálè* is in no list; *Àbòle* is the brief's word for the ancestors |

**Decided, 27 December 2026.** Jessie, on the new words, the six that sound real and the doubles: “You can make the call”. So:

- **All 48 new meanings are approved,** 144 words. They stand in the game's book (`055zzzzzzv-words.js`, written by `build.cjs`), with the words of `NEWW` and
  `TOPNEW13` that were spoken and not listed.
- **Four of the six words that sounded real are changed.** *Lò* and *wá* stay: they are in the songs, the prayers and the drum call.

| | Was | Is | How it is made |
|---|---|---|---|
| Saro, Bigbaka: hot | *taange* | *faayike* | *faayi* (fire) + *-ke*, like |
| Saro, Bigbaka: light, not heavy | *fuuye* | *mbuuke* | *mbuu* (empty) + *-ke*, like |
| Hiromb: how? | *nan* | *kin kahë* | *kin* (with) + *kahë* (what) |
| Tálo: put | *gbè* | *dùkpí* | new root |

- **One word for “to play”:** Saro *soodi*, Tálo *megbà*, Hiromb *mëwa*, Bigbaka *sodi*, Vaana Nasi and Keilan *rarel*. Tálo's game and player are now *àmegbà* and
  *òmegbà*. The Keilan word *aslu* is no longer said, but the game still knows it, because an old save may hold it.
- **A dying line said the wrong light.** “Mother… the light is dark” used the word for *not heavy* in every language but Hiromb. It says sun in Saro, Bigbaka and
  Tálo (*faalo*, *lúmà*, as in “in this light”), and the kept light in Keilan, Vaana Nasi and Meisvaana (*aulin*, *kaisola*). The mourning line, “the lamp is kept”, too.
- **Left as it is:** two words for *thing* in Saro (*loobu*, *duunu*) and Tálo (*nùkà*, *sóbó*), and two for *new* in several, where one also means *young*.

**Keilan** was not mended. Nine words the game uses (*noka, sanva, thonu, ethu, hoinul, sonkin, aslu, reihau, liisai*) are now known to its checker.
Of its 127 lines, 11 still break a rule and 6 hold a word or form it does not know; most are begging, such as *Ne ma veken*, where the verb does not say how the
speaker knows. A person begging may well drop it. `node tools/tongues/check.cjs --game` lists them.

## Words for things built on the island

Jessie, 31 December 2026, for the plants and things of Lisuna's village: "make sure that there's a word for it in their language" and "don't check in with me. Just use the sentence and word checker." The 77 words stand in `055zzzzzzzzu-village-words.js`, with what each is made of in [VILLAGE-WORDS.md](research/VILLAGE-WORDS.md), and how to add one.

The Keilan checker takes a word that is in the game's list as known and does not look at its sounds any more. `PART=words node tests/village-words.cjs` does: sounds, no word twice, no word that meant something else before, every sentence RIGHT.

## Against real languages

The Language Brief says no word of the mainland languages is taken from a real one. On 27 December 2026 all 1,289 words of Saro, Tálo and
Hiromb were compared with twelve real languages: Wolof, Fula, Bambara, Yoruba, Gun, Ewe, Akan, Hausa, Nupe, Swahili, Lingala and Zulu.
**[S]** The source is Wiktionary, through [kaikki.org](https://kaikki.org/dictionary/).

**None of the new words is a real one.** Six from the brief had the same sound, or nearly, and the same meaning:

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

*Lò* and *wá* stay; the other four are changed (see “Decided” above). The changed ones were compared again and are not real words.

**[S] The second pass was compared too,** all 1,423 words, later the same day. None of the 137 words it brought in is a real one. Two were one letter off, Tálo *sàyò* and Hiromb *talam*, both “to play”; they are no
longer used.

**Gaps.** These dictionaries are small for some languages: Wolof has about 750 entries. No list was found there for Mandinka, Serer, Temne,
Igbo, Fon, Soninke, Balanta or Jola, the languages of the peoples nearest to ours. Somebody who speaks them should look.
