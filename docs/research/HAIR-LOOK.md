# How real hair looks, and who wears what on the island

Asked by Jessie, 24 Dec 2026: "level up the hair [...] level up the realism, and also level up NPC hair", then "It looks like
a bad tv wig" and "I want photorealism, not just realism". How hair moves is in `HAIR-MOTION.md`; this page is how it looks.
Built in `tools/hair/` (offline grooming) and `source/main/055zzz6za-strand-hair.js` (STRAND16, drawing and light).

Tags: **[S]** sourced, **[G]** a game choice made from the sourced facts. "Search" means only a search result's text was read,
because the page could not be opened from here.

## 1. Why the first heads looked like a wig
- [G] Every lock had its own random waves, so neighbours crossed. On real wavy hair the locks beside each other wave together.
- [G] The hairline was a hard edge. A real one thins out over a centimetre or so and ends in short fine hairs.
- [G] The parting showed no skin, and nothing under the hair was dark, so light came through the gaps.
- [G] The strips were as wide at the end as at the root. Real locks end in points.
- [G] The hair cast no shade on the face, so it looked stuck on.

## 2. Light on hair
- [S] A hair shows two highlights: a white one off the surface, moved toward the tip, and a coloured one that has gone through
  the hair, moved toward the root and broken up into glints: [Marschner 2003](https://w1.graphics.cornell.edu/pubs/2003/MJC+03.pdf)
  (search).
- [S] The two highlights can be drawn cheaply from the direction of the hair, and hair cards drawn in order from the inside out:
  [Scheuermann 2004](https://history.siggraph.org/wp-content/uploads/2022/12/2004-Talks-Scheuermann_Practical-Real-Time-Hair-Rendering-and-Shading.pdf)
  (search).
- [S] Light that passes hair is coloured by how much hair it went through, so thick dark hair is warm at its edges against the
  sun: [Karis 2016](https://blog.selfshadow.com/publications/s2016-shading-course/karis/s2016_pbs_epic_hair.pdf) (search).
- [S] Hair pictures lose their strands with distance unless the coverage of each smaller picture is kept the same:
  [Castaño 2010](https://www.ludicon.com/castano/blog/articles/computing-alpha-mipmaps/) (search).
- [S] Drawing every strand is possible on a console, at a cost of several milliseconds: [Frostbite
  2019](https://www.advances.realtimerendering.com/s2019/hair_presentation_final.pdf) (search). [G] Not on a phone, so the game
  draws strips of hair and adds single hairs at the edges.

## 3. How a head of hair is made here
1. The head comes from the person's own model: skin, ears, neck, shoulders and clothes, so hair lies on what they wear.
2. A parting and a hairline are drawn for that person. Guide locks grow from the scalp, fall under their own weight, lie on
   the head and body, and are pressed where a band or tie holds them.
3. Neighbouring locks share their waves. Each lock carries wide strips with finer ones over them, a flat layer on the scalp
   beneath, and short soft hairs along the hairline.
4. The painter darkens the scalp under the roots, thins it out over the hairline and leaves a line of skin at the parting.
5. The hair's shade on the face, neck and shoulders is worked out once and stored in the model.

## 4. What islanders wore on their heads
- [S] Lanzarote: men with a pointed beard, long hair and a skin cap with three long feathers; women the same, with a leather
  band dyed red: Abreu Galindo, in [Historia de la conquista](https://gabineteliterario.com/wp-content/uploads/2020/05/Historia_de_la_conquista_de_las_siete_islas_de_Gran_Canaria.pdf)
  and [guatiza.com](https://www.guatiza.com/la-prehistoria-en-lanzarote/) (search).
- [S] Tenerife: nobles wore long hair, commoners were shorn: [Bienmesabe](https://www.bienmesabe.org/noticia/2006/Noviembre/vestimenta-del-pueblo-guanche)
  (search).
- [S] Gran Canaria: commoners were cropped; nobles' long hair was gathered in a braid at the back, and some lightened it with
  herbs and lyes: [Canario](https://es.wikipedia.org/wiki/Canario_(abor%C3%ADgen_de_Gran_Canaria)) (search).
- **Gap:** no source was found for hair texture from mummies, or for hair on an island before the 1400s in any picture.
- **Gap:** nothing was found on men's hair in Castile about 1490. Carmen Bernis's work on dress is the one to check.

## 5. The story comes first
Where the sources and Jessie's briefs differ, the briefs win. From the Reference Art brief: "Long or braided hair marks rank;
keepers wear braids. Walkers tie their hair back for the paths; the veesatan wear their own style. Hair cut short is mourning,
or punishment, or (later) what Castilians do to islanders they baptize or enslave."

| Who | Hair | From |
| --- | --- | --- |
| Lisuna | Long, close to the top of the head, parted, down both sides of her face and over her shoulders | brief, Jessie's picture |
| Ralena (Mira Vale), 50, looks old, keeper | White, no parting, slicked straight back flat to the head, bound low at the back with a dark woven band, one thick braid down her back. Style: `slick braid` | [J] "supposed to be old, give her white hair"; [J] "keep her hairstyle like similar to how it was before … slick back and in the braid. I really like that"; the band from the cast file. The parted waves in a loose knot she had for a few hours stay in the set as `wound knot` |
| Asha, 32, keeper | Two braids | cast; [G] worn in front |
| Willa, 74, keeper | Long white braid pinned with the shawl pin | cast |
| Lina, 81, healer | Cropped white | cast |
| Dara, 32 | Short, cut with a blade | cast; [G] uneven, 5 to 7 cm |
| Ivo, 32 | Close-cropped | cast |
| Oren, 32 | Short, with a beard | cast; [G] short hair |
| Amara, 32 | Long and loose, with a hearth clasp | cast |

## The set of hairstyles

Jessie, 24 Dec 2026: "Keep multiple hairstyles though, so that it could be reused with different characters." And: "save any
hairstyle, like, even if I don't end up using it, save it, because what if I wanna reuse it?", also on Lisuna.

Every style is one file in `tools/hair/styles/` and is grown on whichever head it is given, so any style fits anyone. What they are
made of (locks, single hairs, braids, knots, the soft hairline) is in `tools/hair/groom.py`. `HAIR` in a person's own file
(`tools/people/cast/<name>.py`) says which style they wear, on which hairline, in which colours. **Never delete a style file.**

| Style | What it is | Worn by |
|---|---|---|
| `slick-braid` | Combed flat straight back, a woven band, one thick braid down the spine | Ralena |
| `wound-knot` | Middle parting, swept back over the ears under a rush band, loose low knot, strands come loose at the brow | Ralena at thirty-two, in her memory of the raid |
| `two-braids` | Parted, a braid over each shoulder | Asha |
| `tied-back` | Pulled back in a tied knot, with or without a beard | Oren |
| `short-curls` | Short, wind-rough curls | Dara |
| `cropped` | Close crop | Ivo |
| `pinned-braid` | Middle parting, one braid wound at the nape and held with a carved bone pin, its end over the shoulder | Willa |
| `temple-plaits` | Loose and wavy, a narrow plait with small shells at each temple | Aulinai |
| `loose-long` | Left alone, long, with one thin plait | Soren (with a full beard) |
| `close-curls` | Curls cut close to the head | Toma (with a short beard) |
| `drowned` | Wet and left as it dried: flat on the skull, hanging in strings to the jaw, a few stuck to the brow | Oswin |
| `thin-crop` | Thin, cropped short | being made for Lina |
| `dark-waves` | Down to the collar at the back, over the tops of the ears, pushed back off the forehead by hand; slow waves, two locks fallen forward | Mateo |
| `dark-curls` | The same cut in tight curls, his until Jessie found it "too curly [...] compared to all the other styles" (25 Dec 2026) | nobody now, kept |

**On Lisuna** (24 Dec 2026): ten of these are grown on her own head, in her own dark brown, over her own shoulders and dress
(`tools/hair/lisuna_styles.py`, `game/characters/hair/lisuna-<style>`). She keeps her long loose hair until something changes it:
`HAIRSET16.wear('two-braids')` (`055zzz7e-hair-set.js`), `wear(null)` to go back. The save remembers it. To try them on her, open
`charlab.html?lisuna`: a button for each style, with what the style says about the person who wears it, since hair marks rank, work
and mourning here. What she wears in the story has not changed.

To try a style on someone: `python tools/hair/people.py <bodies> <out> <heads> asha-wren="slick braid"`. To make it theirs, change
`HAIR` in their file, then repaint the scalp and pack (tools/people/README.md).

## Beards that grow (25 Dec 2026)

Jessie: "And make different beard lengths for gameplay", then three concept pictures Jessie picked for the shapes. The pictures gave the shapes only.

| File | Length | What it is |
|---|---|---|
| none | under 1.2 mm | shaved: the shadow painted on his skin, a little darker as the hair comes through |
| `stubble` | 1.2 to 6 mm | single grains, mostly drawn in the skin |
| `short` | 6 to 18 mm | close, skin between the hairs on the cheeks |
| `full` | 18 to 45 mm | covers chin and jaw, moustache over the lip |
| `long` | 45 to 80 mm | wild, in strands of uneven length |
| `boxed` | kept at 12 to 25 mm | trimmed, one clean line over the cheek, square and round at the chin |
| `tuft` | kept at 10 to 30 mm | moustache with its ends out and up, a patch under the lip, a pointed tuft on the chin, the rest shaved |
| `goatee` | lip 7, chin 10, cheeks 2.4 mm | **how he steps ashore** (Jessie, 25 Dec 2026): lip and chin joined round the mouth, a week's growth on the cheeks |
| `point` | kept from 40 mm | thin on the cheeks, drawn together to a point |

- **Who can wear one.** `tools/hair/styles/young-beard.py` grows it on any head made by `tools/people/person.py`. Put `BEARD = dict(style='young-beard', look=dict(...))` in the
  person's cast file, then `python tools/hair/people.py <bodies> <out> <heads> mateo+beard` (or `mateo+beard:short,full`). The heads made before that tool (Lisuna's) have another layout.
- **Growing is cutting.** A file holds every hair as long as it gets in that stage. The game cuts each to the day's length, so nothing swells or fades in. Cheek hair stops at two to
  three centimetres, the chin goes on. At 6, 18 and 45 mm the next file takes over: other hairs, the same length, thickness and shade.
- **Skin and hair agree.** One function of the place on the face (`thick()`) says how close the beard stands. It places the hairs and it paints `people/beard-roots.jpg`, which the
  skin's shader reads for the shade and the roots.
- **Far away.** A beard hair is finer than a pixel at any ordinary distance, so near by the picture mixes many of them. Past 7 m each tuft is kept or left out whole, or a long beard would lose its outline.
- **Colours.** Darker than the hair of his head [G]: near black, a few warm brown hairs, most of them in the moustache.
- **Gaps.** No source was looked up for how a man of 23 fills in a beard, how thick the hairs are or how fast they grow: thin cheeks, bare corners under the lip, 0.10 to 0.16 mm
  and 4.4 mm a game day are all [G]. What a Castilian or an islander of the 1490s would think of each shape is not researched either (faces: CASTILIAN-FACES.md).
