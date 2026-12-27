# Lisuna's body

Her body was made anew on 25 and 26 December 2026. This page says what Jessie asked for, what was wrong, how it is built, how it is
measured and where the numbers come from. Tags: **[J]** Jessie's word, **[S]** sourced, **[G]** a game inference. What she wears is
in [CLOTHING.md](CLOTHING.md); her face is in [LEADS-LOOK.md](LEADS-LOOK.md) and was not touched.

## What Jessie asked for [J]

- "Fix the arms and cleavage area."
- "Make sure that any skin that shows has that photo realism to it."
- "Improve her body model it's kind of deformed and underdeveloped."
- "Lisuna should have a triangle body shape, wider hips than her shoulders."
- "Make sure she still looks her age tho." She is 18.
- "Thinner waist, a little bit more belly fat and breast."

**Always:** her chest and hips are covered in every pose, and she is never posed or lit for the body (CLOTHING.md). Her chest is modelled as
one plain, even shape for cloth to lie on, and nothing more.

## What was wrong

Seen in plain clay, the supplied sculpt was made to stand under one long dress. Forearms like pipes, a notch for an armpit, a lumpy waist,
thighs that went straight down from the hip, and between the breasts a deep pocket where the skin was folded into itself: that was the
fault in the "cleavage area", and no light or texture could have hidden it.

## The shape now

| Centimetres | Before | Now |
|---|---|---|
| Across the shoulders, arms hanging | 43.3 | **38.7** |
| Across the hips | 42.6, as wide as the shoulders and straight down from there | **40.0** |
| Across the waist | 20.0, high under the ribs | 20.8, at the waist |
| Round the waist | 61 | 60 |
| Round the hips | 101 | 96 |
| Round the thigh | 53.5 | 52 |
| Round the upper arm | 28 | 25 |
| Round the forearm | 24.5 | 23 |
| Round the wrist | 16 | 14 |
| Round the calf | 38.7 | 34 |

She is 1.60 m, as before.

- **The triangle starts in the bone.** Her shoulder joints are 2 cm nearer the middle each and her hip joints 1.2 cm further out
  (`origins` in `lead.json`), so she keeps the shape in every movement, and her thighs slope in to the knees as they do under a wide pelvis.
- **Eighteen.** The width is high up, at the hip bone. Her thighs, arms and waist are lean, her skin is young, her face is as it was.
- **The belly** is soft low down, under the navel, and a little over the hip bones. The muscle lines are still there, fainter.

**Worth knowing, because it is a choice and not an average.** Measured with a tape, most women are wider across the shoulders than across
the hips.
- **[S]** The table of the NC State Ergonomics Center (from the US Army's survey of 2012; read in full on 27 Dec) gives women 40.6 / 45.0 / 49.9 cm
  across the shoulders, arms included, and 31.1 / 35.3 / 40.0 cm across the hips. The three are the 5th, 50th and 95th in a hundred.
  <https://ergocenter.ncsu.edu/wp-content/uploads/sites/358/2026/02/01-Anthropometry-Summary-Tables.pdf>
- So Lisuna's hips (40.0) are as wide as the widest five in a hundred, and her shoulders (38.7) are **narrower than the narrowest five**: one or two
  women in a hundred [G, reckoned from the table's spread]. Real, and rare in one person. Her 1.60 m is ordinary: a third of those women are shorter.
  Soldiers are fitter and broader in the shoulder than most people, so the picture is a little less rare outside the army **[G]**.
- **[S]** A woman's pelvis goes on widening after 18 and is widest at about 25 to 30 (Huseynov and others, *PNAS* 2016:
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC4868434>; a letter in reply disputes what it means, not that it widens:
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC4932982>). So her hips should not be made wider still if she is to look 18.
- **[S]** Women carry fat under the skin of hips and thighs first ([BODY-SHAPE.md](BODY-SHAPE.md), section 1). Hence the lean waist with
  some softness low on the belly. **[G]**
- **Gap:** her height. A search summary of an article in *Canarias Arqueológica* gives 160 cm for the women of early Lanzarote; the article
  itself could not be opened from here, and it is not about Tenerife.

## The skin

`tools/leads/body_paint.py` paints it over the shape: blood nearer the surface at elbows, knees and knuckles, a deeper tan where the sun
reaches, uneven pigment, veins inside the arm, moles and freckles, fine hair on the forearms and shins, pores, folds where joints bend,
and small old scars from thorns and rock. Everything there is **[G]**, painted from general anatomy; no photograph of a person is in it.
In the game the painted dark is also taken for depth (`uSkin` in LEADSKIN16, 055zzz7a), so creases and hairs catch the light when you are
close, and fade out with distance.

Under the clothes a dark undyed base layer is painted on the skin itself, top and briefs (Jessie, 24 Dec: a permanent base layer). It is cut
lower now, so it does not show above the new tops.

## How it is made

    node tools/people/mateo_body.cjs mhb.json                                             # the shared public-domain body, with its shapes
    python tools/leads/body_shape.py mhb.json game/characters/lisuna body.npz             # her shape (8 s)
    python tools/leads/body_shape.py game/characters/lisuna body.npz                      # into lead.bin and lead.json (9 s)
    python tools/leads/body_paint.py                                                      # her skin (45 s)
    python tools/leads/old_dress_fit.py body.npz                                          # the old outfit taken in to her
    python tools/people/lisuna_outfits.py                                                 # the new outfits cut on her

It always starts from the body as it was first supplied (`tools/leads/lisuna/body-first.npz`), so it can be run again with other numbers.
- `SHX`, `HPX`: how far out her shoulder and hip joints are. `HIPS`: how much wider at each height. `ARM`, `LEG`: thickness along the limbs.
  `MIX`: which shapes of the shared body she is mixed from.
- Her face, neck ring, hands, feet, bones and weights stay. Anything cut to her body must be cut again after a change: the last two lines.
- `body-skin.jpg` is a new name on purpose: the offline copy keeps pictures for good. **The next change needs another new name.**

## Cost

51,300 points and 91,100 triangles (30,200 and 51,400 before), 3.7 MB. She is one person and rarely seen whole while you play her, but
it has **not been measured on a real phone.** If it must be lighter, raise the edge lengths in `fineness()`.
