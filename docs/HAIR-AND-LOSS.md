# Hair and loss

What cut hair means to the Keilan, and what it says about each of them. **[J]** Jessie's own words or decision, 25 December 2026. **[S]** sourced. **[G]** a
guess that fits the sources, for the game. Every [S] line here was read in a search result and marked "search result only": the papers and pages themselves
have not been opened yet, so quote none of them as proof until someone has.

## The rule

- **[J]** Lisuna "typically will only cut her hair when someone's dies or goes missing".
- **[J]** Missing counts: "yes for missing people because it represents loss".
- **[J]** "The short hair on the other characters shows how much they've lost."
- **[J]** "If you dont cut it it's a sign of disrespect, many will cut their hair or keep it long for lost pale family."
- **[J]** Uncut hair "could also mean that they don't consider you family anymore so they don't cut it to show they haven't lost that much as a sign of
  disrespect".

So uncut hair has two readings, and people argue about which one they are looking at: *they're still mine*, or *they weren't my family*. [G] The person says
which with what they do besides: something of the lost one braided in is hope; hair combed loose and shining at the burial is the insult. The insult is rare. It
answers a real betrayal.

## Lisuna

- **[J]** Her hair "was at her feet and she cut it when aluinai went missing". It still reaches the middle of her back, and the ends are
  blunt where the blade went. **[J]** "She cut her hair in the woods and alunai found it". [G] It was the
  day Aulinai went missing, nobody was with her, and she left it where it fell. She only learns that it was found at the first strand.
- **[J]** She did not cut it for her brother and sister, the twins: "She didn't cause she never knew them".
- **[J]** She can wear any style, at the length she has. "She can cut it but only after the death of one of her people."
- **[J]** Someone in the village asks her whether she will cut it, "and depending on whether you say yes or no, will change what happens".
- **[J]** If Lisuna goes missing, Ralena cuts her braid.

## In the game now (built 25 December 2026)

| Where | What happens |
|---|---|
| Night one, the ravine (`055zzz6`) | Aulinai tries to speak and only air comes out. There is rope round her other arm. One choice, "Hold still." She looks at Lisuna's hair where it stops, then at her feet, and says **"You cut it."** (*Si kesilka.*) It is all she can get out. |
| The first strand (`055zzzc`) | "Turn her other hand over." It isn't rope. It is Lisuna's own braid. She cut it in the woods and left it where it fell, and Aulinai found it. Aulinai has tied the end off with a good knot. `story.strandBraid` remembers that Lisuna saw it. |
| The third morning (`055zzzc`) | Lisuna tells her mother about the two knots and, if she turned the other hand over, what was on the other wrist. |
| Aulinai's arm (`055zzz7d`, `cuffs()`) | Three strands of dark brown hair plaited over and under one another, wound five times up her right forearm, thinner towards the end, hairs worked loose, tied off with the same ochre cord she wears on the left. |

**Why -ka.** Keilan verbs end in how you know a thing. Aulinai did not see the cut, so it is not -tha. She found the braid in the woods and worked it out: -ka. In the ravine she
isn't finding out. She sees the place the braid came from, and tells Lisuna she knows. The
line is checked with `tools/keilan/check.cjs`.

**[J]** "I like the you cut it line add it to the script, and yes to her wearing the braid." The line is in the voice script, not recorded yet:
`docs/scripts/lisuna/day-01/follow-aulinai/`.

## Lisuna's hair length (`055zzz7f`, HAIRLEN16, built 25 December 2026, gone over again 26 December)

**Length.** One number that was true on one day; what it is now is worked out when somebody asks. 58 cm on the day of the landing [G], 165 cm at most [G], and .46 cm a day [G]. The sum is the same as for Mateo's
hair (`HAIRGROW16`): a year on the island is 32 days, so a day stands for about eleven, and hair that grows some 12 mm in a month of the real year grows 4.6 mm in one of these days, 14.7 cm in the island's year.
Her own hair and every braid are drawn at the length she has (`STRAND16.shorten`, `HAIRSET16.part`). Under 2.6 cm the file made for a shaved head is worn. What she can wear [G, by what holds in a hand]:

| Style | Needs |
|---|---|
| Down | anything |
| Tied back | 20 cm |
| Small plaits at the sides | 22 cm |
| One braid, two braids | 25 cm |
| Pinned braid, wound knot | 30 cm |
| Combed straight | 40 cm |

Styles are free, in the row "My hair" of a moment to herself, on any of her days. The tight-curled short styles are not offered: that isn't how her hair grows.

**No loss, no blade [J].** With nobody lost there is no choice to cut, and the page says: "You don't cut it for the heat." If she found Aulinai and it isn't the third morning yet: "I haven't told Mother yet." If she has told her
mother "not yet": "The blade's on the shelf."

**What counts as a loss [J, and G for the edges].** One of her people, a neighbour, Hesa or Tavi, or Aulinai, who died, went missing, was sold or turned Pale, and only once Lisuna knows: she saw it, she
found them, someone who saw it told her, they were laid at Himal, or it is the next morning and a bed is empty. A rumour isn't enough. A settler's death opens nothing. One person allows one cut. Someone missing who is found dead later is
asked about once more if she said no. Someone who comes home closes it; if they are lost again after that, it is a new loss.

- **Nobody knows more than anyone saw [G].** Somebody sold, or turned Pale, with none of her people there to see it is only missing: to her, to whoever asks, and in what they say. When it is found out (`lost72`, or she sees the turned one
  herself, in the open, within 26 m) the loss changes to what it was, and if she had said no she is asked once more.
- **Someone she killed herself** allows no cut. Only somebody who saw her do it says so. The others ask as they would for anyone, because they don't know, and the choice is hers.

**Who asks [G].** The closest living relative, by the island's own record of who is whose (`CAST_DATA112`: a partner first, then parents, children, sisters and brothers, then the house), then Willa, Kellan, Soren, her mother. Never a settler. Outside her door, first
thing or from sundown, with the blade in a piece of hide. One question a day, the closest first. On the evening she finds out, only somebody who has heard of it too will ask. While Mateo is the one
awake it waits for her next day.

- **"Yes."** How far, or give it back ("Give it back.": that counts as "not yet", and her hair goes back to how she wore it). Then whether somebody holds the end. The left stick finds the place, the right trigger saws (hold), B stops before the first
  stroke, Y held skips. Then where the hair goes: up to the stones at Himal, with the body, kept for the burying, where a missing one was last seen, tied to a branch at the trees, or the sea.
  What she leaves in the open (with a body, at the place, on the branch, on the shore) can be seen there for 24 days [G], in Mateo's days too, and then it is gone. What goes under the stones, into the sea or is kept for the burying isn't drawn.
- **"No."** Three ways: "He's still mine.", "He wasn't my family.", or nothing said. The second isn't offered for her mother or for Aulinai. The four who keep a place for someone Pale (Ralena, Amara, Willa, Oren) think more of her for the first. The ones who watch the treeline trust her
  less for it when the lost one is Pale or missing. The second costs most, and longest. She can ask for the blade herself until the burying.
- **"Not yet."** It is asked once more, and then never.

**The handful (`055zzz7u`, HANK16, built 26 December).** The hair she pulls over her shoulder to cut it was a flat black strap. Now it is some hundreds of thin ribbons, each with a few hairs of the picture her own hair is drawn with, in nineteen clumps
round a rope that behaves as hair does (what real hair does, with sources, is further down).
- **Held.** At the length of the landing it is 2.5 to 3 cm thick where it is free, with loose hairs outside that, and 1.6 cm in a fist. From the back of her neck it lies on her skin over the left shoulder, taut, nearly straight, into her left fist, and comes out below the little finger. From there to the hand of whoever holds the
  end it is slack and hangs in a curve, and there it opens: no two locks were taken up equally, so each hangs in its own curve, the lower ones lower, with light between them (up to about 2.7 cm in the middle; without it the slack part read as a hose on a small screen at dusk) [G]; past that hand the last of it hangs straight. Alone, all of it hangs from her own fist. Both hands close on it (`fist`, and the hand shape `hank`).
- **Cut.** The blade goes in from one side. What it has reached is in two pieces, which let go of the pull, draw back and spring apart; what is still whole takes the pull, closer together and away from the blade; a few cut hairs fall. When it gives, the free part drops, and
  what is left on her head falls to its new length (1.1 seconds, then the next page).
- **After.** The same hair, tied at one end with a twist of brown bark cord, lies over her thighs and hangs off by its own weight; it is in her hand at the stones and with the body, on the ground, and on the branch.
- **A licence.** At the length of the landing the handful shows about 84 cm, more than the 61 she has: with the real length the other person's hand would be against her neck. What comes away in her lap is drawn at 44 cm at least, for the same reason [G].

**"My hair", close up (26 December).** The picture was taken from two metres. Now it is a portrait lens on her head and shoulders, or as far down as the style hangs, from the side that shows most of it: in front for what shows in front, behind her shoulder for a braid down
her back, and then she turns her face to it. She sits so that the lens has clear air and the light is on what it looks at. Words and rows are measured, and her face is never under them, on a phone held upright either: there her head and shoulders
fill the upper half, and long hair runs on down behind the words. The right stick, or a finger, goes round her. Reduce motion:
no slow drift. (`see` in 055zzz7f. The slow push on every page with a choice, 055zzzf, is left out here: it took the top of her head off.)
That close, the pinned braid showed a fault of the shortening: the thong plaited into its last hand's breadth went up in one straight piece and stood off the braid like bent wire. It now goes up along
the braid and bends with it (`bend` in 055zzz6za; the single braid's cord too).

**Her brown read as grey [found 26 December].** Two causes, both in the light and not in her colour. By night the last colour step of the picture takes a third of the colour out of whatever is dark and adds blue: her skin was mended for that long ago, her hair never was. By day, hair in full sun
came back a pale taupe, brighter for its colour than the skin beside it. Mended in `055zzz6za` for all dark hair on a head, straight and curly: by night it keeps its own hue (a little less by a fire, which is warm already), a lamp held near takes the same darker, warmer return as the sun, and in the sun it gives back about two fifths of what it did, and warmer, all but the band of light on it, which
is thrown back at the outside of the hairs, never goes into them, and keeps about three fifths. In its own shade by day it takes twice the sky's
light it did, so that the side away from the sun is dark brown hair with strands in it, and not one black shape.
White heads run the same sums as before, the few dark hairs in them too (`gh`: the head's own grey from .15 to .5; Ralena is .55, Soren .52, Willa .66). Left in, those few hairs made Ralena's whole head about 8 per cent warmer by lamp. Beards had their own mend already.

**Where they lie.** The Keilan bury their own at Himal, on the high ground above the sea, under stones (`055zzzzzz`). Every line about a Keilan grave says stones. A plot in the ground, and the word churchyard, belong to the settlers, or to the Keilan if they
convert.

**What changes [G].** What each of them thinks of her (`op`: warmth, trust, respect, by name). Those numbers are kept and saved, but nothing outside this module reads them yet. What they call out when she passes, once each: people who weren't there take it for news, whoever
asked her or held the end doesn't. A place at the fire the evening after, or a basket in it. Work next to one of the family, which mends more than anything she could say. Something on the step two days later: a strip of soft hide for the back of her neck, or her own
bowl, back and washed. Nothing is failed by it and no road closes. Nobody rewards short hair: these are only what people do.

**Aulinai [G].** Only if Lisuna found her at the first strand. On the third morning, after "Then she isn't missing. I will move her name.", her mother comes out after her with the blade in its hide. If she wasn't found, nothing is said and nothing is
different. "She wasn't my family" is not one of the answers there. Lisuna can put the hair where she left Aulinai: under the edge of the cape or the leaves, beside her if she sat her up, or on the empty sand if she let the sea have her. The walk takes time off that day.
**That morning is two days ahead of Mateo.** Lisuna's first days are played on the day he lands (`docs/LISUNA-DAYS.md`, 5). What she cuts then is dated to that morning. While he is played before it, her hair is still long, nothing lies on the strand and nobody
mentions it. Only her mother remembers it earlier.

**The others [G].** Whoever loses one of their own and knows it wears it short, once: cut while nobody is looking, and growing back over about seven weeks. That is much faster than hair grows, even at a day for eleven: the game has short and long styles for them and
nothing in between, so it stands for the time they are seen to mourn, not for a measure. The Keilan who were never given a style now start long, braided or tied back (`055k`), so short hair means something. Ralena's braid is never cut by this.

**Mateo [G].** Once the landing is over and the two of them have words for it, he says it suits her. "Somebody died." When it is his own hair that is cut, one of the Keilan asks whom he cut it for (`HAIRCUT16`, 055zzz7p). One custom, one wording: *they cut theirs for
somebody lost*.

## Planned, NOT BUILT

1. **The close-up on "You cut it."** **[J]** 25 Dec: "Make sure to add a cinematic close up shot of lisuna hair as she says, you cut it", then "Or just write a note". This is the note.
   On Aulinai's line the picture is Lisuna's hair, not a face. [G] It starts on the blunt cut ends with moonlight along them, Aulinai a pale blur behind, then drifts down through the empty
   space where the hair used to be, to her bare feet, and holds until the last word is gone. It is shot C04b in `docs/scripts/lisuna/day-01/follow-aulinai/`. To build it: `cutIt()` in `055zzz6` opens
   the page, the ravine's camera is the `friend` mode in `055zzzb`, and the `close` lens in `055zzzzzt` (HH.moment16) is the right size. Reduce motion: one held frame on the ends.
2. **When Lisuna is the one gone** for days, she comes home to see who cut theirs, who braided something of hers in, and who did nothing. Ralena cuts hers [J].
3. **People with a head of hair of their own** (`055zzz6zb`): only Asha's is drawn shorter after a loss. The others have it short, white or up already, or never cut it.
4. **Hair to her feet.** 165 cm is counted, but no file is longer than her own 58 cm (a braid, 84), so past that it looks the same.
5. **What they think of her, used.** Nothing reads `op` yet: not trade, not approval, not who helps her.

Nobody ever hints that Aulinai is dead or alive to a player who has not found her, and nobody says anything about the twins in front of Lisuna.

## What the islands and their neighbours did

- **[S, search result only; page not opened]** On Gran Canaria long hair was the badge of the nobles, and commoners were called *trasquilados*, the shorn.
  [Becerra Romero, ULPGC](https://accedacris.ulpgc.es/bitstream/10553/129081/1/La%20importancia%20y%20el%20simbolismo%20del%20cabello%20entre%20los%20antiguos%20libiosdel%20norte%20de%20%C3%81frica%20a%20las%20Islas%20Canarias.pdf)
- **[S, search result only; page not opened]** There a young man's hair was judged and cut in public by an office holder, on the word of witnesses: round below the ears for a noble, all of it off
  for one who had been caught at common work or theft. [Revista Vegueta 3](https://revistavegueta.ulpgc.es/ojs/index.php/revistavegueta/article/download/142/288/418)
- **[S, search result only; page not opened]** Women plaited theirs with rushes dyed in several colours. [Universidad de La Laguna](https://riull.ull.es/xmlui/bitstream/handle/915/9891/cs181.pdf?sequence=1)
- **[S, search result only; page not opened]** One real braid survives, about 50 cm long, on an adult in the Chifletera cave, Lanzarote. [Yaiza](https://yaiza.es/patrimonio/yacimientos-arqueologicos/)
- **[S, search result only; page not opened]** Among Kabyle families the "sacrifice of the hair" is listed with women's acts of mourning.
  [Virolle, CNRS Éditions](https://books.openedition.org/editionscnrs/1904?lang=en)
- **[S, search result only; page not opened]** Near Aïn Beïda, Algeria, a dead man's mother, widow, sister and daughter cut their hair, and an old woman of the family buried it in the cemetery. The
  same writer thought the custom rare there and brought from the East.
  [Revue africaine, 1905](https://cinumedpub.mmsh.fr/RevueAfricaine/Pdf/1905_257_008.pdf)
- **[S, search result only; page not opened]** Bakhtiari women cut their hair for the dead (*gisuboran*). [Wikipedia](https://en.wikipedia.org/wiki/Gisuboran)
- **[S, search result only; page not opened]** The blade. Obsidian flakes, *tabonas*, were the cutting edge on Tenerife, and Espinosa wrote of them. The links are in `docs/PALE-BITE.md` and `docs/CRAFTING.md`. That one was kept for hair is [G].

### What hair does in a hand and under a blade

The build machine can't open these pages: what they say was read in search results only, so it is tagged [G] here until somebody has opened them. The sums are ours.

- **[G, read in a search result; page not opened]** A head has about 100,000 hairs, each some 79 micrometres thick (give or take 16) and 65 millionths of a gram a centimetre. A gathered tail is as wide as it is because no two hairs curve alike: they push each other out, and gravity
  pulls them in. [Goldstein, Warren and Ball, 2012](https://arxiv.org/pdf/1204.0371)
  - **[G]** All of it packed solid would be a rod 2.5 cm across. So 3 to 3.5 cm hanging free, and 1.6 to 2 cm for the part of it one fist closes on. A whole head at 58 cm weighs less than 400 grams: it hangs straight by its own weight, and the wind and the hand decide the rest.
- **[G, read in a search result; page not opened]** Pulled, hair gives a few hundredths of its length and springs back; past about five it starts to yield. [Journal of Cosmetic Science 66](https://library.scconline.org/v066n06/69)
  - **[G]** So a pulled lock is straight and as long as it was, and a cut end springs back a centimetre or so and no more.
- **[G, read in a search result; page not opened]** A hair held at one end bends away from a blade before it is cut, and that changes the angle of the cut. [MIT News, 2020](https://news.mit.edu/2020/why-shaving-dulls-razors-0806)
  - **[G]** That is why she pulls it tight and saws: slack hair moves away from the edge. The hairs still whole move over, and the cut goes in from one side.
- **[G, read in a search result; page not opened]** Sun bleaches the pigment in the shaft, and the ends have had the most of it. Dark hair keeps its colour better than light hair. [PMC 2938585](https://pmc.ncbi.nlm.nih.gov/articles/PMC2938585),
  [photodamage and melanin](https://pubmed.ncbi.nlm.nih.gov/17728939/)
  - **[G]** So the far end of the handful is a little lighter and warmer than the end at her neck, by a quarter at the most.
- How light goes round and through a hair is in `docs/research/HAIR-LOOK.md`.
- **Gap.** No source was found for how a whole handful parts under a stone blade, or how long the sawing takes. What is drawn is worked out from the points above [G].

**Gaps.** No source was found for a mourning cut on the Canaries. The passages on Tenerife funerals found so far do not mention hair, and the one line in Abreu
Galindo that joins shearing and grief is about other peoples. So this is the Keilan's own custom [G], with near kin in North Africa. No source was found for
cutting hair for a missing person: that is Jessie's [J]. Hair to the feet at eighteen is possible but very rare [G]. Rites that living peoples keep today are not
copied into the game.
