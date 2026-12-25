# How her people look: faces, skin and hair (24 Dec 2026)

For: `tools/people` (the faces and bodies), `tools/hair/people.py` (the hair), PEOPLE16 (`source/main/055zzz7b-people.js`).
See also `docs/LEADS-LOOK.md` (skin, eyes, teeth and light) and `docs/research/HAIR-LOOK.md` (hair).

Tags: **[J]** Jessie's own words or picture, **[S]** sourced, **[G]** a game inference. "Read as a search summary" means the page
itself could not be opened from this session's network, only what the search engine quotes from it.

## What Jessie asked for

- [J] 24 Dec: "The characters in the mission should look just as good as the main character. Everybody should be a main character in
  their own way." And: "start working on like her mom's hair, like photorealism lighting. Just like make her look better."
- [J] 24 Dec, on seeing the first pictures: "Make sure none of these people look white. They're literally from the Canary Islands, or
  they're based off of people from there, so it wouldn't make sense that they would be white." And then: "There should be variations."
- [J] Who they are comes first: the `look` lines in `game/story/cast.json`, the Game Bible ("Every time, she gets her mother's face"),
  and Jessie's board of Ralena, `docs/concepts/ralena-memory/struggle-reference.jpg`. Nothing below overrules those.

## Faces that have lived outdoors

- [S] In women the first lines to show are those at the outer corners of the eyes; in men, the forehead. Lines between the brows were
  not seen before forty in either. Men's lines come earlier and deeper. 200 people of 20 to 70, measured and graded.
  https://pubmed.ncbi.nlm.nih.gov/24267416/ (read as a search summary)
- [S] People often in the sun have clearly more lines than people of the same age who are not, though their skin measures the same
  otherwise (Warren and others, quoted in https://pmc.ncbi.nlm.nih.gov/articles/PMC5445213 and its neighbours; read as a search summary).
- [S] Crow's feet in American women had taken their shape by 35 and only deepened after (same search; summary only).
- [G] So everyone here is painted older round the eyes than a city face of their age. Ralena, old, has crow's feet, two forehead lines
  that carry on past the brows, a fold from nose to mouth, and fine crossed lines under the eyes; at thirty-two, Asha has the first of
  them at the eyes only, and Dara, who looks at the water all day, has as many as a woman ten years older.
- [G] Sun marks: browner on forehead, nose, cheekbones and the backs of the arms; paler under brow, nose and chin; a few brown spots
  after forty; bare feet with dust and callus.

## Grey hair

- [S] The old rule that half of people are half grey at fifty is wrong. Worldwide it is 6 to 23 in a hundred. Between 45 and 65, 74 in
  a hundred have some grey, and it covers 27 in a hundred hairs on average. Men have more than women; African and Asian hair greys
  later than European. (Panhard and others 2012, British Journal of Dermatology; read through
  https://www.cosmeticsdesign-europe.com/Article/2012/10/02/50-shades-of-grey-Not-quite-as-L-Oreal-study-finds-grey-hair-less-common-than-previously-thought ,
  search summary.)
- [S] It usually starts at the temples and spreads from there.
  https://theconversation.com/health-check-why-does-hair-change-colour-and-turn-grey-37966 (search summary)
- [J] "Ralena is supposed to be old, give her white hair" (24 Dec 2026). So her hair is white all through, a little warm, darker only where the
  locks lie in each other's shade; white brows; the face of a woman near seventy. Her first model had a fifth of her hairs grey, from the
  old line in the cast file ("greying"), and was wrong. In her own memory of the raid she is young and dark-haired.

## Who the islanders were

- [S] Their DNA is closest to the people of north-west Africa today, with a small share from Europe's first farmers. Eleven people, 2017.
  https://www.sciencedaily.com/releases/2017/10/171026135349.htm (search summary of the press release for Rodríguez-Varela and others,
  Current Biology 27: 3396)
- [S] The chroniclers wrote that those of the south were browner and those of the north whiter, some of them fair-haired. These are
  sixteenth and seventeenth century writers, not measurements (Museos de Tenerife and ULPGC scans, search summary).
- [S] One old account of a mummy gives it a short black beard and locks of brown hair (same search).
- [S] A second study, forty people from seven islands, 2023: https://www.nature.com/articles/s41467-023-40198-w (search summary).
- [S] What is written about their skin does not agree. Rosa Fregel (ULL), who read their DNA, describes a Berber-like look with light to
  sallow skin and brown or some light eyes (https://www.ull.es/portal/noticias/2019/rosa-fregel-en-busca-adn-antiguo/); Diario de Avisos
  gives brown skin, dark hair and brown eyes, and rejects the tall, blond, blue-eyed picture
  (https://diariodeavisos.elespanol.com/canariasenred/la-historia-real-de-los-guanches-que-no-se-ensena-en-las-escuelas-de-canarias-diez-datos-que-la-arqueologia-ha-confirmado/).
  Both read as search summaries.
- [J] So Jessie's word decides: brown, every one of them, no two the same.
- [G] How brown was measured, not guessed. On Jessie's sheet of the fifteen (`docs/concepts/keilan/fifteen-sheet.png`) lit skin has a
  lightness of 40 to 50 (CIELAB), Ivo 30, and a hue of 57 to 60 degrees, a red-gold brown; pink skin is nearer 40. How deep each one is
  comes from their own entry in `game/story/cast.json`. The painted heads: Ralena lightness 44, Asha 39, Oren 38, Dara 36, Ivo 32, all at
  hue 57 to 61. `tests/people-look.cjs` and `tests/keilan-look.cjs` read it back off the running game by day, at dusk and at night.

## Brown skin by moonlight

Seen on 24 Dec in Ralena's memory of the raid: by the moon the new faces came out a pale grey beside her sister, whose skin has the same
colour. That breaks Jessie's rule ("Make sure none of these people look white").

- [S] As the light goes, an eye turns from its cones to its rods, and its best colour moves from green (about 555 nm) to blue-green (507
  nm): "the reds become much darker or black, while the blues become much brighter" (the Purkinje shift).
  https://en.wikipedia.org/wiki/Purkinje_effect and
  https://www.scientificamerican.com/article/why-do-colors-change-during-a-solar-eclipse/ (search summaries)
- [G] Our brown skins send back four to five times as much red as blue, so by the moon they go darker than pale things of the same
  brightness by day (her rush skirt, a white flower), and stay brown.
- [G] So a blue lamp in a scene, and the moon is one, counts half on skin and hair and keeps its own blue; it used to be turned nearly
  white first, as firelight is on purpose. Fire, lamps and day are as before. `lsLight` in `source/main/055zzz7a-lead-skin.js`.

## Necks

- **[S]** A neck bends to one side by about 20 to 45 degrees, and turns by 80 to 90
  ([Bone and Spine](https://boneandspine.com/range-motion-cervical-spine/),
  [OrthoFixar](https://orthofixar.com/?p=10063)). The lower neck alone gives about 40 degrees to each side
  ([Michigan State University](https://hal.bim.msu.edu/CMEonLine/New_Cervical/Biomechanics/Lower/LateralFlexion/start.html)).
- **[G]** Whoever has a model of their own stops at 40 degrees of tilt and 77 of turn, the Pale included, and the chest leans a
  little with it. The old hollow tilt was 75 degrees, which stretched Oswin's throat.
- **[G]** Led on the rope, Oswin moves the way Jessie's filmed "watch and tilt" does, on his own walking legs.
- **Gap:** no source read for how the bend is shared between the skull's joint and the neck below it, or for the Pale's age group.
  The figures above come from the pages' search summaries; the pages could not be opened from here.

## Hair and beards

Read as search summaries only (the university's own pages could not be opened from here):

- [S] Hair and beards seem to have marked rank among the old Libyans and the islanders; a beard looks tied to noble standing. Daniel
  Becerra Romero, "La importancia y el simbolismo del cabello entre los antiguos libios: del norte de África a las Islas Canarias"
  (ULPGC), https://mdc.ulpgc.es/files/original/6ae547151ab69a9a53d1e4e115aada1ac3943701.pdf
- [S] Egyptian pictures of Libyans show a short pointed beard, and hair in a kind of braiding that falls back to the shoulders (same).
- [J] The island's own rule comes first: "Long or braided hair marks rank; keepers wear braids. Walkers tie their hair back for the
  paths; the veesatan wear their own style. Hair cut short is mourning, or punishment, or (later) what Castilians do to islanders they
  baptize or enslave."
- [G] Lit from the side, a beard is thousands of separate hairs over dark skin, each lit on its own, not a shape with a surface. So
  Oren's is grown as narrow tufts and single hairs over skin painted dark under them.

## Each of them, and why

The look lines are Jessie's (`game/story/cast.json`); the pictures are the sheet of the fifteen (`docs/concepts/keilan/fifteen-sheet.png`,
24 Dec) and the memory board. The rest is [G].

| Who | From Jessie | What was made of it |
| --- | --- | --- |
| Ralena (Mira Vale) | [J] "Ralena is supposed to be old, give her white hair"; tall, a woven band (cast); the memory board for her bones | Lisuna's own face grown old: long oval, high broad cheekbones, straight nose with a soft tip, heavy straight white brows, deep-set eyes, full lower lip, firm chin; hollower cheeks and heavier lids with the years. White hair slicked straight back into one long braid, a dark woven band where it starts, as she wore it before the new models |
| Ralena at 32, in her memory of the raid | [J] "make a young version of her for the flashback"; the memory board (`docs/concepts/ralena-memory`) | The same bones with the years taken off: fuller cheeks, lighter lids, no fold beside the mouth yet. Heavy straight dark brows, her tan. Dark hair wound low in a loose knot under a plaited band, strands come down at the brow, as on the board |
| Asha Wren, 32 | "Medium height, strong singer's chest, hair in two braids"; keeper of the Weaver's House | A round, open face that is always near a smile: full cheeks, wide mouth, big wide-set brown eyes, a short nose. Two three-strand braids over her shoulders: keepers wear braids |
| Dara Wren, 32 | "Wiry, short hair, sea-roughened skin, always looking at the water" | A long narrow face, all bone: high cheekbones over hollows, a long nose with a bump, a straight thin mouth, near-black eyes narrowed by glare, the most sun on nose and cheekbones. Short thick curls over the brow, as on the sheet |
| Oren Clay, 32 | "Big, soft-spoken, heavy shoulders, beard" | A broad square head on a thick neck, a wide soft nose, a heavy brow, and kind eyes that turn down at the outside. Hair drawn back into a small knot and a full dark beard, as on the sheet |
| Ivo Reed, 32 | "Lean fighter's build, close-cropped hair, a healed split lip" | A hard wedge of a face: cheekbones, a nose that has been broken, narrow steady eyes, near-black. The healed split through his lip, stubble, hair cropped close |
| Willa Reed, 74 | "Small, straight-backed, white hair in a long braid pinned with the shawl pin, deep lines at the eyes"; "a quiet, stubborn face that has buried people" | A small square face with a low forehead, large eyes set far apart that fall at the outer corner, deep forked lines from seventy years of sun and smoke, a broad short nose, a narrow mouth. White hair in one long braid wound at the nape and held there with her bone shawl pin |
| Soren Moss, 86, a veesatan (they) | "Tall even stooped, long white hair, deeply lined face, a bell rope over one shoulder"; the sheet's full beard | A long head gone narrow with age: hollow temples and cheeks under high bones, grey eyes set close and deep, a long thin nose whose tip has come down, long ears, the deepest lines of anyone. Long white hair left loose, a thin plait in it, and a full white beard |
| Toma Fen, 32 | "Broad hands, clay under the nails, a clay cuff on the left wrist, short curly hair; slightly cool undertone, never flushes" | A gentle, broad face: a round head, full cheeks, a long soft nose with a round tip, small eyes that fall at the outer corner with the shadow of short nights under them. Clay where the back of his wrist went across his brow. Short tight curls and stubble |
| Oswin Reed, 47, one of the Pale | Dara's brother, taken and come back Pale; Oren keeps him in the fold and feeds him. The Pale Ones keep Jessie's chalk design; thin, bare, in rags | Chalk skin with grey-violet sockets, dry mauve lips, hollow cheeks and temples; Dara's long face and bumped nose. Ribs, spine and collarbones show, thin arms, earth on shins and forearms. Wet dark hair in strings to the jaw, a few stuck to the brow; sparse stubble; pale grey eyes that follow a light |
| Aulinai, 19, one of the Pale | [J] "make sure aulinai has pale skin"; "Keep the brown model too just in case we do flashbacks"; the friend who "used to put her whole face in the spring and come up laughing" | A small heart of a face, wide at the cheekbones, long eyes that turn up at the outside under low dark brows, a round nose tip and full wings, a wide mouth made for laughing. Hunger over it: cheeks gone in, bruised lids, chalk skin with no warmth. Two thin plaits at the temples with holed shells in them. The brown girl she was has the same bones with the flesh and the sun still on them (`aulinai-before`) |

## Gaps

- What the DNA says about skin, hair and eye colour in detail: the 2017 paper and Serrano and others 2023 (Nature Communications,
  s41467-023-40198-w) could not be opened from here. Not claimed anywhere.
- No study found that grades the faces of field, herding or sea workers by age. The amounts above are [G], set by eye against Jessie's board.
- Beards and braids: no passage in Torriani or Abreu Galindo was found, and no source for cut hair as punishment; both rest on Jessie's
  own rules. Becerra Romero's article is still to be read in full.
