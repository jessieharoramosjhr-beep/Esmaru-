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

## State

- [x] Art brief: the realism page leads it.
- [ ] Everything else in the list above. Not built yet.
