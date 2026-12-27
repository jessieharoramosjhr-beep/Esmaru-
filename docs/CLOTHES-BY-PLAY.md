# Clothes are got by playing

Jessie, 27 December 2026. **[J]** said by Jessie · **[have]** in the game already · **[G]** proposed by the agent, open to change.

## What Jessie asked for
- **[J]** "I don't want clothing to be in the character customization. I want clothing to be something that you find throughout gameplay."
- **[J]** The ways to get it: "if you knock somebody out and you take their clothing"; "You could make it traditionally if you're with the original people"; "you could buy it from Castilian people"; "you could learn to make Castilian clothing."
- **[J]** Taken clothes keep the size of whoever they were cut for: "if you're bigger, it should fit like tight"; "if you're a woman and you like just knocked out a man and you like stole his clothing, it should look big on you."
- **[J]** To the plan of a simple core first, with one small reaction later: "we could do something like that. Get started and write that down."
- **[J]** A settler's past shows in the clothes and hardly in talk: "Maybe through clothing, because they're not gonna have too much dialogue". The Originals' outfits vary by what a person does, "Not too different now though."

## What is there already
| Way | State |
|---|---|
| **Take** from somebody knocked out | **[have]** `BORROWED_WEAR` (`055zu`). Goes in the bag, the owner is left in underclothes, witnesses count, people who saw it know you. The clothes are redrawn in **your** size: no owner's size yet |
| **Make** Originals' clothes | **[have]** `DRESS83` (`012`): watch, ask somebody who can, learn with rush and with hide, then make. A copy made without lessons stays rough and Originals mind it |
| **Learn** settler sewing | **[have]** same place, lesson `settler`; mixed dress needs both |
| **Buy** | **[have, partly]** the tailor's bench sells five fixed outfits (`OUTFITS`, `003`), drawn as the old wardrobe, not the new sewn clothes |

## What gets built, in this order
1. **Fit.** A garment remembers the body it was cut for. On somebody else:
   - too small: pulled tight over chest, belly, hips and thighs, creases from the strain, laces that no longer close, sleeves and hem short;
   - too big: hangs from the shoulders, sleeves over the hands, hem on the ground, bunched under the belt;
   - far too small: it does not go on, and the game says so in one line before you take it.
2. **Taking** uses it: a man's sayo on a woman, a woman's saya on a man, each in the wearer's own build.
3. **Buying** gives the new sewn clothes, cut to you, in the cloth you can pay for: rough, country wool, fine.
4. **Making** gives your own size once you have learned it. **[G]** With Originals' clothes, better pieces come with trust.
5. **Later, one small reaction.** **[G]** A guard who sees somebody dressed as the other side looks twice. Being recognised in stolen clothes is there already and stays.

Not in it: a clothes page in the creator, prices and stock by season, a skill tree.

## How the fit is worked out
`MADEWEAR16.carry` (`055zzz7x`) lays each point of a pattern on a body by the six points of skin it rested on. Done once for the owner it gives the garment's own size. For the wearer it is done again, and each point takes the
**larger** of two things: where the wearer's skin pushes it, and where the garment's own cut lets it hang. Lengths (sleeve, hem) stay the owner's.

Mateo and Lisuna have models of their own and are not made bodies, so they need their own table of which skin a pattern rests on. That is the largest piece of work here, and it comes first for them because they are who the player is.

## Not decided
- May a man in a woman's saya walk through the settlement unremarked? What Castile thought of it, and what its laws said, still has to be researched.
- Does somebody you robbed get dressed again the next day, and in what?
- Do the clothes of somebody dead come with their smell and their stains?
