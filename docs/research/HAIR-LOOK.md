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
| Ralena (Mira Vale), old, keeper | White, parted, swept back over the tops of the ears under a woven band, wound low in a loose knot with strands come down | [J] "supposed to be old, give her white hair"; the band from the cast file; the knot from her memory board |
| Asha, 32, keeper | Two braids | cast; [G] worn in front |
| Willa, 74, keeper | Long white braid pinned with the shawl pin | cast |
| Lina, 81, healer | Cropped white | cast |
| Dara, 32 | Short, cut with a blade | cast; [G] uneven, 5 to 7 cm |
| Ivo, 32 | Close-cropped | cast |
| Oren, 32 | Short, with a beard | cast; [G] short hair |
| Amara, 32 | Long and loose, with a hearth clasp | cast |
