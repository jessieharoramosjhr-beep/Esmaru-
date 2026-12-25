# Making one of her people

Read first: tools/people/README.md, docs/research/PEOPLE-LOOK.md, docs/research/HAIR-LOOK.md, and the finished people: tools/people/cast/{mira-vale,asha-wren,dara-wren,oren-clay,ivo-reed,ralena-young}.py, tools/hair/styles/*.py, tools/hair/groom.py.
Look at the finished ones: qa/people-look/lab.jpg, qa/people-look/ralena-braid.jpg, $S/bench/ry2.jpg (young Ralena). That is the bar; go past it if you can.

Who they are, in order of authority: what Jessie says; docs/concepts/keilan/fifteen-sheet.png (front, side, back of each; the names are under the figures; crop it and enlarge the person's face, hair and build);
"The fifteen" (the row for each person is quoted in your task); the card in game/story/cast.json (find "orig.<slug>"). Where age differs, the age in your task stands: the old are OLD (Jessie corrected this once already).

1. Write `tools/people/cast/<slug>.py`: FACE, SKIN, marks(M, K), LOOK, HAIR, with the person's words at the top, in the same form as the others.
   - FACE: weights of the public-domain base's shapes (names: tools/leads/base/shape/**; `x/*name` = left and right). Every face must be a different person: other head outline, nose, mouth, eye shape and spacing, jaw. Use the traits in the person's dna on the card
     (0..1, .5 = average: noseLen, noseW, lipFull, jaw, cheek, eyeGap, eyeTilt, browThick, ...) as the direction, and keep weights moderate (most .05 to .6) so nothing distorts. No two people may look related unless they are (Lina, Kellan and Toma Fen are kin; Willa, Ivo Reed kin; Amara, Bram Vale kin; Soren, Tobin Moss kin: a quiet family likeness is welcome).
     age is the look, 25 to 90. eth stays near .50/.50, never below .40 for either.
   - SKIN tone: brown and golden, never pink, never pale. In CIELAB: lit skin lightness 40 to 50 for the lightest of them, hue 57 to 60, chroma 25 to 31. The order and depth of the cast card's skinRGB decides who is lighter and darker (finished tones: Ivo 104,66,43; Dara 115,74,47; Oren 119,80,52; Asha 123,81,52; Ralena 137,93,62). Kellan alone keeps his yellow-olive skin (Jessie: "Leave it").
     Lips rose brown over the whole lip, a little darker than the skin. Old people: age_lines well above 1, spots, white brows (see mira-vale.py).
   - LOOK: sex, iris (linear light, outer and inner; from the eye name on the card), lash and brow tones (white brows need the light tones of mira-vale.py).
   - HAIR: a style from tools/hair/styles, or a new one. A new style is a NEW FILE there (`grow(P, look={}, **opt)`, `from groom import *`, ends with write(P, P.out, ...)), general enough to fit any head. Never delete or change an existing style in a way that alters who already wears it (new options with defaults are fine).
     Hair must look grown: a soft uneven hairline (soft_line, edge_hairs, scalp), locks of different widths, single strays, no blunt square ends, no cap, no gaps showing scalp where there should be none, no floating strips. Hanging parts get guides (P.G, P.loose) so they move; see two-braids.py and slick-braid.py.
     tools/hair/groom.py is shared by several agents right now: do not edit it. If you need a helper, put it in your style file.
2. Make them: `$S/team/slot.sh build $S/team/person.sh <slug> <bare|dressed>` (about 2.5 min; `bare` for a man whose chest shows in the game's clothes, else `dressed`; women always `dressed`). Hair only: add `hair`. Skin only: add `paint`.
3. Look at them in the game's own light: `$S/team/slot.sh browser $S/team/look.sh <slug> <slug>-face face` (also `close`, `full`), picture in $S/bench/<slug>-face.jpg. `err` in the last line must be null.
   Their clothes in the picture are the old ones and are being redone by others: ignore them.
4. Compare with the sheet and the words, side by side, and improve. Expect three to six rounds on each face and each head of hair. Typical faults to look for: a face that is too young or too smooth for its age; wide staring eyes; a shiny forehead; hair that sits like a helmet; a hairline drawn like a saw; hair standing off the neck; ears swallowed; a beard that ends in blunt strips; everybody with the same mouth.
Do not touch the JS modules, tests, docs or other people's files. The lead puts them in the game and writes the documents.
