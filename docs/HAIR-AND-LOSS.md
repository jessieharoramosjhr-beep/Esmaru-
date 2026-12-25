# Hair and loss

What cut hair means to the Keilan, and what it says about each of them. **[J]** Jessie's own words or decision, 25 December 2026. **[S]** sourced. **[G]** a
guess that fits the sources, for the game. Every [S] line here was read in a search result; the papers themselves have not been opened yet, so quote none of
them as proof until someone has.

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

## Planned, NOT BUILT

0. **The close-up on "You cut it."** **[J]** 25 Dec: "Make sure to add a cinematic close up shot of lisuna hair as she says, you cut it", then "Or just write a note". This is the note.
   On Aulinai's line the picture is Lisuna's hair, not a face. [G] It starts on the blunt cut ends with moonlight along them, Aulinai a pale blur behind, then drifts down through the empty
   space where the hair used to be, to her bare feet, and holds until the last word is gone. It is shot C04b in `docs/scripts/lisuna/day-01/follow-aulinai/`. To build it: `cutIt()` in `055zzz6` opens
   the page, the ravine's camera is the `friend` mode in `055zzzb`, and the `close` lens in `055zzzzzt` (HH.moment16) is the right size. Reduce motion: one held frame on the ends.
1. **Length.** Her hair has a length in centimetres that grows with the days, at the same rate as Mateo's. Styles are free, at the length she has. A braid longer
   than her hair cannot be worn until it has grown.
2. **The question.** After one of her people dies, or goes missing and she knows it, somebody asks. [G] The closest living relative of the lost one asks first.
   *Yes:* how much, and where the hair goes (into the grave, or left where a missing one was last seen). *No:* she says why, "They're still mine." or "They
   weren't my family." The family answers that for a long time. She can change her mind until the burial.
3. **No loss, no knife.** Cutting is not offered while there is nobody to cut it for.
4. **Everyone else.** When one of them loses somebody, their hair changes too: cut for the dead and the missing, kept long for the Pale by those who still hope.
5. **When Lisuna is the one gone** for days, she comes home to see who cut theirs, who braided something of hers in, and who did nothing. Ralena cuts hers [J].

Nobody ever hints that Aulinai is dead or alive to a player who has not found her, and nobody says anything about the twins in front of Lisuna.

## What the islands and their neighbours did

- **[S]** On Gran Canaria long hair was the badge of the nobles, and commoners were called *trasquilados*, the shorn.
  [Becerra Romero, ULPGC](https://accedacris.ulpgc.es/bitstream/10553/129081/1/La%20importancia%20y%20el%20simbolismo%20del%20cabello%20entre%20los%20antiguos%20libiosdel%20norte%20de%20%C3%81frica%20a%20las%20Islas%20Canarias.pdf)
- **[S]** There a young man's hair was judged and cut in public by an office holder, on the word of witnesses: round below the ears for a noble, all of it off
  for one who had been caught at common work or theft. [Revista Vegueta 3](https://revistavegueta.ulpgc.es/ojs/index.php/revistavegueta/article/download/142/288/418)
- **[S]** Women plaited theirs with rushes dyed in several colours. [Universidad de La Laguna](https://riull.ull.es/xmlui/bitstream/handle/915/9891/cs181.pdf?sequence=1)
- **[S]** One real braid survives, about 50 cm long, on an adult in the Chifletera cave, Lanzarote. [Yaiza](https://yaiza.es/patrimonio/yacimientos-arqueologicos/)
- **[S]** Among Kabyle families the "sacrifice of the hair" is listed with women's acts of mourning.
  [Virolle, CNRS Éditions](https://books.openedition.org/editionscnrs/1904?lang=en)
- **[S]** Near Aïn Beïda, Algeria, a dead man's mother, widow, sister and daughter cut their hair, and an old woman of the family buried it in the cemetery. The
  same writer thought the custom rare there and brought from the East.
  [Revue africaine, 1905](https://cinumedpub.mmsh.fr/RevueAfricaine/Pdf/1905_257_008.pdf)
- **[S]** Bakhtiari women cut their hair for the dead (*gisuboran*). [Wikipedia](https://en.wikipedia.org/wiki/Gisuboran)

**Gaps.** No source was found for a mourning cut on the Canaries. The passages on Tenerife funerals found so far do not mention hair, and the one line in Abreu
Galindo that joins shearing and grief is about other peoples. So this is the Keilan's own custom [G], with near kin in North Africa. No source was found for
cutting hair for a missing person: that is Jessie's [J]. Hair to the feet at eighteen is possible but very rare [G]. Rites that living peoples keep today are not
copied into the game.
