# How the leads look: bodies, hair and clothes (live handoff)

Branch: `claude/quirky-shannon-679xsr`. Started 23 Dec 2026. Claims are tagged **[S]** (sourced) or **[G]** (a game
inference). Anything not built yet says so.

## What Jessie asked for (23 Dec 2026)

1. "Level up the clothing for Lisuna and Álvaro, the clothing physics, how they look and move to the environment, make the
   clothes look more realistic."
2. "Fix the physics for all the clothes and make it so that Lisuna or Álvaro can wear any outfit in the game without it
   looking funky!"
3. "Even NPC clothing needs to be levelled up, start with the Keilan and Castilian clothing for now."
4. Lisuna's arms: "her body and shoulder are a normal size but the arms are all tiny and weird looking"; "It might also
   just be the way she's rigged."
5. "Fix his hair and hat too, try to make the clothing look like it's actually on their body like how it would look in real
   life."
6. Lisuna's hair: "her hair is long, it should frame her face a lot better and be a little flatter in the top."
7. "Level up their models, also make sure they're both in the same art style, I'm going for realism." (In the art brief.)

24 Dec 2026:

8. Lisuna's face: "Mind you this was the reference for Lisuna", "Match her face better too". The picture is a T-pose made
   with an AI image tool. Its top and briefs are the plain base layer, "so she's easier to put clothes on in the game".
9. Hair: "level up the physics, level up the realism, and also level up NPC hair. Right now [...] it's like only her people
   because it's the first 3 days, so just focus on their hair for now."
10. On the first new hair: "Those hair lines look a mess", "The whole hair looks a mess", "Looks real tho I'll say that",
    "It looks like a bad tv wig".
11. "Make sure that the pink on her lips is on all of her lip and not just on the inner part."
12. On her painted face picture: "level that up tremendously. Realism."
13. "Also, I want photorealism, not just realism." Now in the Reference Art brief, the Game Bible, the Development Notes, the
    Mainland Peoples brief and `CLAUDE.md`.

## What was wrong (measured before any change)

**Lisuna's arms** (tools/lisuna/bind_native.py output, 1.60 m):

| Measure | Hers | A woman of 1.60 m |
| --- | --- | --- |
| Shoulder tip to elbow | 25.5 cm | 30.6 cm |
| Elbow to wrist | 15.5 cm | 23.9 cm |
| Wrist to fingertip | 17.7 cm | 17.7 cm |

- [S] The right-hand column is the mean of US Army women in the 1988 ANSUR survey (31.2, 24.36 and 18.07 cm), as printed
  in a [University of Nebraska thesis](https://digitalcommons.unl.edu/cgi/viewcontent.cgi?article=1004&context=imsediss),
  scaled to 1.60 m.
  - [G] The scaling assumes those women's mean stature was 162.9 cm. The original report could not be opened here.
- [S] 1.60 m is the mean stature of pre-Hispanic Lanzarote women (docs/LISUNA.md).
- **Gap:** no source was found for the arm lengths of pre-Hispanic Canary women.
- The rig made it worse. The arms were supplied in a T-pose and swung down 84° on simple weights, which folded both
  shoulders in on themselves. The wrist joint had been placed inside the palm (055zzz7 moves it up 4 cm).

**Lisuna's hair:** 4 cm of height over the crown, a wide triangular outline, and nothing in front of the shoulders.

**Lisuna's dress:** its picture was projected from the front, so it smears down both sides and over the covered shoulder.
A jagged seam in the skin picture runs down her left temple.

**Álvaro's hair and cap:** curls come through the front of the cap, there are dark holes in the curls, and the hairline is
cut in a hard jagged edge. The cap is a flat faceted disc.

**Álvaro's outfit:** the doublet has no back and no shoulders under the coat, so the coat floats at the armholes. The
whole garment is flat-shaded and low in detail.

**Everyone:** ordinary Castilians have no moving cloth, only one hem spring. Both leads are drawn by a shader that takes no
world shadow, torch light or firelight (`L116.mk0`).

## Lisuna's new head, skin and arms (24 Dec 2026)

Made by `tools/leads/` (its README says how to run it) and drawn by `055zzz7a-lead-skin.js` (LEADSKIN16), one light for skin,
cloth, eyes and hands that every person in the game is to share.

**What is hers and what is new.** Her body, top and briefs are the supplied model, as Jessie asked ("she's dressed like that so
she's easier to put clothes on in the game"). New: the head, joined to her own neck; the arms, brought to the measures above;
all the skin; the eyes, lashes, brows and teeth. Her hands are the ones sculpted from Jessie's photos.

**The face** is a MakeHuman-type head pushed toward the reference: 68 marks on the eyes, brows, nose, lips and jaw, found on
the picture and on a render of her, until the two agree. Fine points are added where the picture shows more than the base
mesh can hold. The skin tone, both lips, the shape of the brows and the places of the freckles come from the picture, with
the picture's own light taken out. It shows about 0.7 pixels a millimetre, so everything finer is painted here at 6 to 9.

What was read for it. "Search" means only a search result's text was read, because the page could not be opened here.

- [S] Light goes into skin and comes out a few millimetres away, red farthest, so shadow edges turn soft and warm: [d'Eon and
  Luebke 2007](https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch14.html) (search). A cheap way to do it from the curve
  of the surface: [Penner 2011](https://www.slideshare.net/slideshow/penner-preintegrated-skin-rendering-siggraph-2011-advances-in-realtime-rendering-course/13966747)
  (search). [Jimenez 2015](https://graphics.unizar.es/papers/Separable-Subsurface-Scattering.pdf) (search).
  - [G] Built as Penner's: each point of her head carries how sharply it curves and how thin it is (ears, nostrils).
- [S] Light that has bounced inside a coloured hollow comes out coloured, so shade on skin is never grey: [Jimenez
  2016](https://www.iryoku.com/downloads/Practical-Realtime-Strategies-for-Accurate-Indirect-Occlusion.pdf) (search).
  - **Gap:** the numbers used in `lsAO` were not checked against the paper.
- [S] A cone of open sky stored at each point gives soft shade under a brow or chin without a shadow map: [Oat and Sander
  2007](https://cse.hkust.edu.hk/~psander/docs/aperture.pdf) (search).
- [S] Upper lid 90 to 160 lashes of 7 to 8 mm, lower lid 75 to 80 of 5 to 6 mm: [Eyelash](https://en.wikipedia.org/wiki/Eyelash)
  (search). Hers are drawn one by one.
- [S] About 600 hairs in a brow: [BioNumbers 101511](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=101511) (search). It
  varies widely between people: [PubMed 24385126](https://pubmed.ncbi.nlm.nih.gov/24385126/) (search).
- [S] The crown of an upper front tooth is about 10.5 mm tall: [Pocket Dentistry](https://pocketdentistry.com/tooth-traits-of-the-permanent-dentition/)
  (search). [G] the sizes of the other teeth.
- **Gap:** no measured skin colour exists for an islander of the 1400s. Hers began as the reference picture's, which with the picture's
  light taken out was pinker than her people. Since Jessie's word of 24 Dec ("Make sure none of these people look white") it is a golden
  brown: lightness 48, hue 57 degrees, a little lighter than her mother's. Her palms and lips stay warmer.
- **Wrinkles in brown skin** (25 Dec). Light that comes back up out of brown skin has crossed its colour twice, so little of it shows past a fold. The light let as much
  through as in light skin, and drew every wrinkle of the old in orange thread. Now the darker the skin, the less of it, for everyone (`lsSkin`: `mk`, `kr`, `kg`, `er`, `eg`) [G: matched by eye].
- **The Pale** are lit as skin without blood: no red edge to a shadow, nothing glowing through ears or fingers, grey by the moon and not blue-white (`uPale16` in `055zzz7b`) [G].
- **Firelight** comes from where the fire is: the nearest lamps and fires light skin, eyes, hair and hands from their own side (LEADSKIN16
  reads the same lamps as the ground, `L116`).

**Frame cost.** One draw for the head and one for the body, 30,157 points in all. Lashes and fine hairs are drawn within 2.6 m
(1.2 m on low quality), eyes within 40 m, half-size pictures on phones. Nothing is allocated per frame.

**Known limits.** The dress is still projected from the front, so its picture smears at the sides.

## Her arms when they bend and turn (24 Dec 2026, late)

Jessie, of the first climbing pictures: "The arms looks disgusting in the shot of them climbing omg". What was wrong, measured:

- **The elbow's hinge** in the supplied rig lies 4.5 cm in front of the middle of the arm, on the skin of the crook. Bending pushed out a pad behind it. Now it
  turns in the middle. Shoulder, wrist and hands are where they were; a bent arm's hand comes to rest up to 6 cm nearer her than before.
- **The turn of the forearm.** In a living arm the turn is spread from elbow to wrist, because one bone crosses over the other: the
  radius swings across the ulna, and the turning happens at the two joints between them, not at the wrist [S:
  [Kenhub](https://www.kenhub.com/en/library/anatomy/pronation-and-supination)]. How the skin shares the turn along the way I found no numbers for; an even share from
  elbow to wrist is a guess [G]. The
  weights did spread it, but mixing two bones cuts straight across the turn: at 120 degrees the middle of the forearm was half as thick. The shader now puts each
  point back to its own distance from the arm's middle. It works for everyone with a body of the new kind.
- **The shoulder helps.** Reaching up with the palm to a wall, the upper arm turns too and the elbow stands out to the side.
- **The hand.** Jessie sent photographs of their own arms reaching up. In them the fingers stand apart and hook at the middle joints, the thumb points out to the
  side, the hand is bent back at the wrist, and the arm comes in slanted, thick at the elbow and narrow at the wrist. Her climbing hands follow that (`reach`).

Checked in the lab (guard, hands up, kneeling, pointing, running, a heavy blow) and through a whole reach of the climb.

## Lisuna's new hair (24 Dec 2026)

Groomed offline by `tools/hair/lisuna.py`, drawn by `055zzz6za-strand-hair.js` (STRAND16), moved by HAIR16 as before
(`docs/research/HAIR-MOTION.md`). Research and reasons: `docs/research/HAIR-LOOK.md`.

- **Shape.** Long, close to the top of her head, parted above her left eye, down both sides of her face and over her
  shoulders, in rounded waves that lie together. 125 locks; the hairline ends in short soft hairs; every lock ends in a point.
- **The picture.** One sheet of strands (`game/characters/hair/strands.jpg`) made by `tools/hair/atlas.py`, for everyone's hair.
- **On her skin.** `tools/hair/roots.py` darkens the scalp under the roots, thins it over the hairline and leaves a line of
  skin at the parting. The shade her hair throws on her face and neck is stored in her model.
- **Cost.** 28,558 points near her, 5,925 past a few metres; the seven guides move it. One draw solid, one soft at the edges.
  "Cloth and hair" set to Light or Still in the settings still holds her hair still.
- **Fixed on the way.** HAIR16 began again from rest after any frame longer than a quarter of a second, so on a slow phone her
  hair never swung. Now only after a second and a half.

## State

- [x] Art brief: the realism page, and since 24 Dec the photorealism page, lead it.
- [x] Lisuna's head, skin, arms, eyes, teeth, lashes and brows (above). Tests: `tests/lisuna-body.cjs`, `tests/hands.cjs`,
  `tests/lisuna-life.cjs`.
- [x] Her hair (above). Tests: `tests/hair-strands.cjs`, `tests/lisuna-body.cjs`.
- [x] Ralena, Asha, Oren, Dara and Ivo: a face, skin, eyes, body, hands and hair of their own (`docs/research/PEOPLE-LOOK.md`). Tests:
  `tests/people-look.cjs`, `tests/keilan-look.cjs`.
- [x] Willa, Soren, Toma, Gil, and Aulinai, pale, with the brown girl she was kept for the memories (same page).
- [ ] Oswin, Amara, Lina and the rest.
- [x] Mateo through the same light; his hair and hat (25 Dec: a new model, `055zzz7l-mateo.js`).
- [ ] Clothing: everything in points 1 to 3 and 5 above. Not built yet.
