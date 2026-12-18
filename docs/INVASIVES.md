# Introduced plants, herds, and the 1440s

**Maintenance — [World Research Brief](briefs/current/WORLD-RESEARCH-BRIEF.md).** Record species identity, introduction date, ecological interactions, native refuges and actual game changes. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

The game is set in the 1440s–1460s, on a fictional island with the Canary flora. This note is the filter for what may spread. Native plants are never swapped out. A plant that is not in this century is not spawned. The rules in code are the `EXCLUDED` and `HELD` lists in `source/plant-life.js`, and the species that *are* allowed to sow are only those in `SPECIES`.

## Already here before any European ship

The islands were settled from North Africa around the first centuries CE by Amazigh farming people. By the time Castilian and French ships arrived, the indigenous herds and fields had already shaped the plants.

Archaeobotany gives a shared crop package from at least the 3rd–5th centuries: hulled barley, durum wheat, lentil, broad bean, pea, and fig. With them came goats, sheep and pigs, and dogs. Cats are uncertain. Rabbits were not part of that package. Weeds and the house mouse came in the same grain and baggage.

Goats and sheep were run from the coast to the high ground. They do three things that matter here:

- They eat seedlings of laurel, pine, dragon tree, palm, sabina and tajinaste, so those trees survive on cliffs, in deep forest, or inside a pen of thorns.
- They leave cardón and, mostly, sweet tabaiba. Those increase as the palatable woodland thins. Cardón’s spines then shelter the plants the goats would otherwise take.
- Bracken and the toxic latex plants hold ground the herds open.

So the “pristine” belts the flora plan already draws — cardonal-tabaibal below, sabina and dragon tree in the dry middle, laurel in the wet cloud, pine above — are the native pattern *after* centuries of indigenous herding, not a forest no person had touched.

Source: Morales and colleagues, *Vegetation History and Archaeobotany*, 2023, https://doi.org/10.1007/s00334-023-00920-6 . The same herds are summarised in the human-impact reviews (goats, sheep and pigs on all the islands).

## What Europeans added in this century

Conquest started in 1402 on the eastern islands and was not finished on the western islands until the 1490s. A fictional island in the 1440s can already have Castilian houses, vines and herds, and not yet have anything from the Americas.

| Plant or animal | Arrival | Plausible in 1440–1460? | How it came | What it does to native plants | In the game |
|---|---|---|---|---|---|
| Goat, sheep, pig | With the indigenous settlers, centuries earlier | Yes. Already the main pressure. | Deliberate livestock | Stop palatable seedlings. Favour spurge scrub. | Goats browse and block new seedlings. A goat shut in the existing pen only grazes that pen. Pigs disturb a small circle. Sheep have no separate spread rule beyond goats if they are not spawned. |
| Fig | Indigenous crop package | Yes. Not a 1492 plant. | Deliberate food crop, then birds | Establishes in warm rock and barrancos. Does not take over laurel forest. | Spreads only from fig trees the game already places (yards in the heir’s time). Refused in closed wet laurel. |
| Barley and durum wheat | Indigenous | Yes | Seed grain | The fields are cleared ground. Weeds ride in the seed. | The game’s wheat plots are the Castilian “new wheat”. Darnel spreads from those plots onto the edge and onto paths, not into the wood. Indigenous barley fields are not newly painted onto the wild map. |
| Darnel (*Lolium temulentum*) | As old as wheat farming in the Mediterranean | Yes, wherever wheat is sown | Accidental, in seed grain | An annual of disturbed soil. It does not enter closed forest. | See above. Dies the same season. Cap 36. |
| Vine | With the first European colonists; on the real islands, vines from the eastern Mediterranean replaced sugar later | Yes as a planted crop beside a settlement | Deliberate | Rarely naturalises. It does not invade laurel. | Short hops from existing vines onto disturbed ground only. |
| Olive (planted) | Mediterranean crop with the colonists. A wild olive (acebuche) is native and is not this tree. | Yes as a grove | Deliberate, then birds | Slow escape into the thermophilous belt | Only from olive trees already in the world. Not into wet laurel. |
| Sugar cane | Madeira by the 1420s. First sugar mill on Gran Canaria in 1484, after that island was conquered. | Early for a Canarian ingenio in the 1440s; normal for Madeira. The game’s own story already has a mill. | Deliberate crop. Setts, not wind-blown seed. | The harm is clearing and the laurel and pine cut for fuel, not a cane thicket in the forest. Cane rarely sets seed in this climate. | Cane does not spread. The existing story already fells laurel when the woods are written to the mill. |
| Rabbit | European. Not in the indigenous stock lists. | Yes near a new colony, not across the whole island on day one. | Deliberate, or escape from stock | Same as goats, on seedlings, especially low plants | Counts against seedlings only within 48 m of a colony building. |
| Cattle, donkeys, horses, camels | European, during and after conquest | Camels are a bit later in many accounts; cattle and donkeys fit a colony. | Deliberate | Trampling and more grazing around settlements and tracks | Not given a new ecology pass. Open item. The existing animals still walk through grass, which already bends. |
| Apple, pear, and the other settler fruit | Crosby’s list of what Europeans added (vines, melons, pears, apples, sugar) | Yes as orchard trees | Deliberate | Local, slow | Apple is drawn by the old tree tool and does not sow itself in this pass (the crown mesh is shared with oak). Open item. |
| Oak, beech, birch, spruce, Scots pine, poplar, willow | Not Canarian forest trees. The game already draws them around colony buildings as “the settlers’ trees”. | As a few planted trees, a stretch. As a wild invasion of laurel, no. | Would have been planted, not self-sown across the belts | They should not replace laurisilva | They do not spread. The wild pine remains *Pinus canariensis*. |

Crosby’s summary of what was already on the islands (“dogs, sheep, goats, pigs, barley, wheat, peas”) and what Europeans added (“cattle, asses, camels, rabbits, pigeons, chickens, partridges, ducks, grape vines, melons, pears, apples and sugar”) is the right checklist. The first sugar mill on Gran Canaria is 1484. Vines were on the islands with the early colonists and, on the real archipelago, took the cane fields’ place later. Source for the mill date and the livestock list: the JSTOR Daily summary of Crosby, https://daily.jstor.org/the-canary-islands-first-stop-of-imperialism/ . Laurel cut for sugar fuel: Wildpret and Martín Osorio, *Tropics* 1997, https://www.jstage.jst.go.jp/article/tropics/6/4/6_4_371/_pdf .

## Not in this century

These are the plants people now call the Canary invaders. They cannot be on this island in the 1440s. The game does not spawn them. A save that names one is ignored.

| Species | Arrival | Why it is out |
|---|---|---|
| Prickly pear, *Opuntia* | 19th century, planted for cochineal | American. After 1492. |
| Agave | After 1492, from the Americas | American. |
| Tree tobacco, *Nicotiana glauca* | 19th century | American. |
| Fountain grass, *Pennisetum setaceum* | 20th century | A modern invader of the dry belts. |
| Eucalyptus | 19th century | Australian. |

Castor (*Ricinus communis*) is an Old World oil plant, known in the Mediterranean long before 1492, so it is not “American”. I did not find a secure record of it on the Canaries in the 1440s, so it is not spawned either. That is an open item, not a silent inclusion.

## What the player can change

The spread pass is the whole of the new ecology. It does not repaint the island’s original plants.

- **Herds.** Goats out on the hill eat laurel, pine, dragon, palm and tajinaste seedlings and stop most new ones landing. Cardón and tabaiba keep recruiting, so a heavily grazed slope drifts toward spurge scrub, which is what the real cardonal did under goats. Shut the goats in the pen that already exists (a goat marked homed to the pen, and not out with the herd) and that pressure shrinks to the pen. Seedlings on the hill can stand again. Recovery is “the next seeds are allowed”, not a scripted regrowth wave.
- **Rabbits.** They add pressure only beside the colony, which is the honest place for a 15th-century introduction.
- **Fields and paths.** Wheat is where darnel appears. Vines only step onto disturbed ground. Figs and olives only step out of trees you already have, and they stop at the wet laurel.
- **Clearing.** Clear a recruit and that patch stays empty of new recruits for eight game years. Fell a tree and the spread system leaves the stump’s neighbourhood alone for four years. Roads, buildings, doorways and crop cells are never planted.
- **Replanting.** The existing sapling tool still plants a tree, and it lifts a hold on that spot.

## Open, not half-built

- Sheep as their own grazer, and cattle, donkeys and camels as trampling. The hooks are the same as goats; there is no new behaviour yet.
- A real fence the player builds, as opposed to the pen the game already has. Building new fence meshes and a “inside the polygon” test was more than this pass could do cleanly.
- Sugar-mill deforestation as a spreading front. The story already cuts laurel when the woods are granted. A second simulator would fight that.
- Castor, bramble (*Rubus*), and any weed whose Canary date I could not place before 1492.
- Apple and almond sowing themselves. The meshes exist for some of them; the colony trees still share crowns, and a wild European orchard in the laurel would be the wrong history.
- Fire as a pine recruiter (the Canary pine’s serotinous cones and resprouting). The game has building fires, not a forest-fire model.
- Indigenous wheat and barley as wild-edge weeds before the Castilian plots exist. The island’s original flora plan does not include those fields, and this pass does not add them.

## Short version

Before Europeans, goats, sheep and pigs, and fields of barley, wheat and figs, had already opened the dry woodland and favoured the spurges. In the 1440s the new things that belong are vines, groves, rabbits near the houses, weeds in the wheat, and cane in the field. Cane’s damage is the woodcutter, not a wild thicket. Prickly pear, agave, tree tobacco, fountain grass and gum trees are centuries away and do not appear. The native list is unchanged. Introduced plants only grow where a parent the game already placed can reach, and goats decide whether the native seedlings live.
