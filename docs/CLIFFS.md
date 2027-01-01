# Cliffs, hillsides and cave mouths: how the rock really looks

Started 24 Dec 2026 for Jessie's "finish the cave, cliff and terrain work" and "photo realism not just realism".
Tags: **[S]** sourced, **[G]** a game inference from sourced facts. Pages were read through search summaries where the site refused us; those are marked.

## What the island's cliffs are made of
- **[S]** Los Gigantes (Teno, Tenerife) is a stack of thin basalt flows that dip gently toward the sea, cut by upright dykes.
  ([field notes on Los Gigantes](https://sites.google.com/site/carpebble/home/geology/tenerife/los-gigantes), search summary)
- **[S]** In Teno the wear follows the weak places: where there are many dykes, where the beds dip, and where thick and thin beds lie together.
  ([Teno relief study, ULPGC archive](https://mdc.ulpgc.es/files/original/d19abe19ddf79fc1b2075596ad1b31cec192b442.pdf), search summary;
  [geotourism sheet 11](https://tfgeoturismo.involcan.org/wp-content/uploads/2020/02/Ficha-11.pdf), search summary)
- **[S]** Single flows are about one to three metres thick, loose and rubbly at the top and bottom, often red where they weathered before the next
  one came. (search summary of a page on digging in Canary lava, not a study of the cliffs)

## What the sea does to them
- **[S]** Swell works into the joints of a lava cliff and breaks blocks loose; the blocks then batter its foot.
  ([National Trust for Scotland, Staffa](https://www.nts.org.uk/visit/places/staffa/highlights/geology))
- **[S]** Storms carry very large blocks onto the shore platform at El Confital, Gran Canaria.
  ([El Confital boulder deposits](https://doaj.org/article/1a843c2335724e278a663dc4fa622bfa), search summary)
- **[S]** Young lava coasts wear back fast at first and slowly later (La Palma's lava deltas); a cliff on El Hierro has a rock ledge at its foot.
  (search summaries)

## Cave mouths
- **[S]** A lava tube opens to the air where its roof has broken down, and the pieces lie below the opening (see `docs/CAVES.md`).

## What we take from it
| In the world | In the game |
| --- | --- |
| Hard flow over a loose band, again and again | **[G]** each bed's hard part stands 10 to 24 cm proud, the loose band is eaten back about 60 cm |
| Joints split a flow into blocks that drop out | **[G]** about three slabs in ten and two blocks in ten are missing from a hard flow |
| Swell cuts the foot | **[G]** a notch about 45 cm deep, up to two metres above the sea |
| The roof of a tube breaks down at its mouth | **[G]** boulders on both sides of the way in, never on it |

## How it is built
- `source/main/055zzzzzl-crags.js` (`HH.crags16`): wherever the ground drops three metres or more in one step, and on the two metre steps within four metres of such a drop, the skin is one closed rock surface made
  from the same blocks. `source/main/055zzzzzk-cave-mouths.js` (`HH.mouths16`): the same round the lava tubes' mouths.
- **A cliff takes in the ground up to nine metres past its own piece** of the island (three for the smoothing, four for the steps round a drop, two for the skin). Until 28 Dec 2026 a change of the
  ground sent back only the pieces within one block of it, so where a tree or a hollow had changed the ground near a seam, the two halves of a cliff no longer met: **[M]** a slit of up to three centimetres,
  in 2 of the 400 pieces of the test island. Now a piece remembers which cliffs it was made from, and is made again if they are others (`CRAG16.beside` counts them). In a start and a minute of walking that was one piece.
- Both are baked into the chunk once and drawn by the island's own ground shader. Nothing runs per frame except a short list of boulders. A boulder lies only where the drawn rock is nearly level, about a third sunk in.
- The rock round a tube's mouth reaches 6.6 m into the tube, where the tube's own shell takes over. At 5.2 m a wedge of sea showed at the edge of one mouth.
- Walking and digging are unchanged: the blocks underneath are the same.
- The rock paint's own shading (`rkCliff`, 038) was lightened: with real hollows in the rock, painted hollows on top of them turned shaded cliffs black at noon.
- Bare block faces that the old mesher drew where leaves or a trunk touch a bank are dropped (about 1,800 on the test island), and a tree buried by a levelled
  plot is stood on the new ground (5 on the test island).
- **Pale blades and arrow heads on the sea cliffs (1 Jan 2027).** Of those bare faces 357 had been left standing on the test island, wherever a tree stood at or over the
  edge of a drop: smooth upright strips with the grain of wood, some hanging free over the sea. The side of a block under a tree is drawn down to the slope in front of
  it, and its upper edge can end up below its lower one; `boxed` looked for the block by the lowest corner and found the wrong one. It now goes by the bottom edge (the
  end of the picture with the larger `v`), and a face that stands on its head is dropped at once.
- Anything that adds loose triangles to a chunk must do it after `055zzs` and `054k` have culled it, because both read the mesh four points at a time.
  `r.q16` holds the length of the part that is still made of four-point faces.

## Not found
- How fast cliffs wear back on Tenerife or Gran Canaria.
- How thick the loose layers between flows are, measured.
- Any study of the wave notch on these coasts.
