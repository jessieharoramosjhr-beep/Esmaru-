# Wounds, blood and the dead

How a wound looks, how it bleeds, whom it stains, what stays on the ground, and how a body changes afterwards.

**[S]** is sourced. **[G]** is a game choice worked out from sourced facts. Many of the papers below could not be opened from
the work machine, so those claims rest on their abstracts or on search summaries, not on the full text. They are marked **[S*]**.

Jessie, 24 Dec 2026:
- "Wounds should be reflective of how they died, it should show where they got hit and how, like in red dead 2"
- "I want the blood stains to stay in the environment as realistically as they would in real life. Would the grass absorb the blood, would the blood stain the stones, trees?"
- "Research physics, gravity, anatomy ... blood should come out differently depending on the wound, how does blood come out when you feed people to the pale or eat them alive"
- "I want the blood to accurately stain everyone's clothing like blood would, using said physics, and gravity, depending on the wound is it spraying out, bleeding out slowly"

The dead, the wounded and the enslaved are shown with care: what happened can be read on them, and nothing is there for show.

## 1. How blood leaves a wound

| Under the wound | How it comes out | In the game (`VES`, 055zzzzzh) |
|---|---|---|
| Artery (side of the neck, inside of the upper arm, inside of the thigh, deep cuts only) | [S] bright red, in pulses that follow the heart | 8.2 ml a second at first, thrown out with each beat |
| Vein | [S] dark red, a steady flow | 1.5 ml a second, slows as it clots |
| Scalp | [S*] bleeds hard for its size, because the vessels there are held open | 0.76 ml a second |
| Flesh | [S] wells up, then clots | 0.34 ml a second |
| Deep stab or arrow | [S*] often little to see: most of it is lost inside the chest or belly | 0.26 ml a second outside, 1.4 inside |
| Graze | [S] oozes and beads | 0.016 ml a second |
| Skin taken off in a fall (`raw`, 055zzzzzzzk) | [G] between a graze and a cut: wells, runs a little, stops in two minutes or so | 0.07 ml a second |

The flows are **[G]**, picked so that the times to weakness and death fit the loss classes below.

- **The heart answers.** [S] As blood is lost the heart beats faster and the pressure falls; past about 40 percent it is usually fatal
  without help. So the spurts come quicker, then lower, then stop.
- **The dead do not spurt.** [S] With no heartbeat there is no pressure. Only gravity drains a body, and only from the low side.
  [G] The jets fade within seven seconds of death. No solid source was found for how long pulses last after the heart stops.
- **It flies by gravity alone.** [S] A drop that falls straight leaves a round mark. A slanted one leaves a long mark that points the way it flew.
- **Striking again throws blood.** [S] A second blow into a wound that already bleeds throws fine drops back at whoever struck it.

Sources: bleeding types <https://www.ncbi.nlm.nih.gov/books/NBK535393/> · loss classes <https://www.ncbi.nlm.nih.gov/books/NBK470382/> ·
fatal loss <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9955172/> · carotid artery <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12364541/> ·
drops and spatter <https://www.nature.com/articles/srep11461>, <https://physicsworld.com/a/the-physics-of-blood-spatter/> ·
sharp and blunt force <https://pathologyoutlines.com/topic/autopsysharpforce.html>

### Fed to the Pale, and eaten alive
- **A body gives little.** [S] No pressure, so nothing sprays. What lies pooled in it seeps out dark. [G] Each day dead it gives less.
- **Someone alive bleeds with the full force of the heart,** and it weakens as they do. [S*] Human bites crush and tear more than they cut.
  [G] A bite deep into the side of the neck opens the large vessels there.
- **Whoever bites is marked:** mouth and chin, hands, forearms, then the front of their clothes, more the longer it goes on. That is true of the Pale and of the player.
- What the Pale take from a body is dark and wet, lies on the belly, and is less with time. A living person is never shown opened.

Sources: bite marks <https://forensicmed.co.uk/wounds/bitemarks>, <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12450414/>, <https://www.mdpi.com/2673-6756/6/1/15>, <https://pubmed.ncbi.nlm.nih.gov/34106425/>

### Avela: one cut across the throat
Jessie, 24 Dec 2026: "make sure that in the scene that Avela dies that you can see the blood mechanics shown". The scene is Ralena's memory at the
supper (`055zzzl-ralena-memory.js`). It showed the blade, his hands at his throat and his fall, and no blood at all.

- **How much, how fast.** [S*] In healthy adults about 415 to 470 ml a minute runs through each of the two great arteries of the neck, which is 7 to 8 ml a
  second. [G] The game's artery already gives 8.2 ml a second. This cut opens both sides, and nothing beyond the
  cut holds it back any more, so it gives a little over three times that at first, in beats, and less with each one. The three times is a guess: no figure for an open
  artery was found.
- **The mark.** [S*] A cut from someone else tends to start higher on one side of the neck, end lower on the other, and has no small trial cuts beside it. So it is
  one long line, a little tilted.
- **What kills.** [S*] Blood loss, air drawn into the opened veins, and breathing in blood.
- **When.** [G] His hands hold it for about three seconds and let go as he goes still, some seven seconds into the memory. The heart goes on, weaker, and stops
  just before the Pale reach him. No source was found for either time, and a review of neck wounds says such times can hardly be fixed without a film of it.
- **He stays who he is** (corrected 28 Dec 2026). The wound asked `dnaOf` who he was, and that gives a villager the look of their people the first time it is
  asked; a man of a memory has none on file, so he turned Castilian, skin, hair and build, in the moment of the cut. The stand-in is marked `asis16` now.
- **Who carries it.** His chest, hands and cloak. The raider's hands and the arm with the steel, which drips as he walks off down the waterline. Then the Pale:
  hands first, mouths after.
- **The sand.** It is black, so what shows is the wet, not the red: a dark shine that grows under him while Ralena runs to him.
- **The hotspot** (the cut returning for half a second) is the first moment again: clean sand, a fresh cut, the first beat, slowed.
- **Lying on it.** Once he is down with his throat to the ground there is no more spray: it goes straight into the sand under him, and stands there because it comes
  faster than sand can drink.
- **Care.** One low shot was added, two seconds on the sand beside him, his face turned away. None of the others moved closer. When the memory ends all of it goes, and nothing of it is saved: it happened nearly twenty years ago.

Sources: flow in the neck's arteries <https://pubs.rsna.org/doi/10.1148/radiology.205.2.9356614>, <https://cir.nii.ac.jp/crid/1362262944309289856?lang=en>;
cut throats <https://link.springer.com/10.1186/s41935-023-00373-y>, <https://link.springer.com/10.1186/s41935-023-00363-0>. Read as search summaries.

## 2. Blood on people and their clothes

Everyone who bleeds, or is bled on, carries a map of the blood on them: body and clothes unrolled into squares of about 6 mm. It is put
there by what happened (the flow, the drops that hit, the hand that touched) and then it moves by itself.

- **Runs.** [S] A thin film slides downhill, and its speed rises with the square of its thickness (thin-film flow). [G] It sticks while it is
  thin and follows blood that is already there, so it makes separate runs. Downhill is worked out for each bone: the runs turn when the
  person bends, falls or lies down.
- **Cloth drinks it.** [S*] Blood creeps along the yarns; how far depends on the weave, and plain weave spreads it widely. [G] It goes a
  little further down than up. When the cloth is full the rest runs over it and drips from the hem.
- **Hide takes little, rush lets it through.** [G] No study was found of blood on goat hide or rush cloth.
- **Drying.** [S*] It turns from red to brown as the haemoglobin changes, quickly in the first hours and then slowly for days.
- **Hands.** Whoever presses a wound, binds it, carries the hurt or feeds comes away red where they touched.
- **The one who strikes.** [S*] Little comes back from a single clean cut; more comes back from a stab or a second blow into a wound that is
  already wet. It marks the hand and forearm nearest the wound first. Your own hands in first person take it from the same map.
- **Washing.** A basin takes about a third, a bucket at the well less than half, a bath in the river, a tub or a steam all of it.
- **It stays** until it is washed: a bath, the sea, a little by rain. It is saved with the game.

Sources: cloth <https://nij.ojp.gov/library/publications/wicking-behavior-placed-blood-drops-textile-surfaces>, <https://www.ojp.gov/pdffiles1/nij/grants/248671.pdf>, <https://agris.fao.org/search/en/records/65dfc11563b8185d9caea336> ·
colour with age <https://doaj.org/article/314612bed51a4ab18f11c8a14612262b>, <https://research.utwente.nl/en/publications/biphasic-oxidation-of-oxy-hemoglobin-in-bloodstains/>

### On the people with models of their own
Since 24 Dec the Keilan with faces of their own, and Lisuna, are drawn by another shader than everybody else (`055zzz7a`), and until 25 Dec their clothes
took blood and their bare skin took none: a cut across Toma's chest bled down his kilt from nowhere.

- **Their skin now takes the same marks and the same map as every other body.** Runs follow the body, set and turn brown, and wash off.
- **The sewn clothes take it too, since 30 Dec 2026** (`055zzz7k`: doublets, shirts, coats, hose; 1.14.67). Until then a man in them bled and stayed clean. What he bleeds soaks through at the same place, wool full of blood is dark red
  while it is wet and brown when dry, never black, and a blade leaves its slit in the cloth. Whoever changes that shader renews the shader book by hand for its one pair: `--renew` with only this shader spreads the change over other bodies' texts.
- **[G]** The place on the body is worked out for each dot on the screen from the model at rest. Worked out at the corners of the mesh it broke
  into a zigzag at the elbow.
- **[G]** No wound lands within 6 cm of the fold of an elbow or knee: the skin there stretches with every step, and the mark with it.
- **[G]** A mark on the head is about six tenths as long as the same blow leaves on the body: a head is round and small.
- **[G]** The inside of a cut is lighter on them, because their skin is lit in real light, where the old near-black flesh went quite black.

## 3. Blood on the ground

| Ground | What happens | How long it can be seen in the game |
|---|---|---|
| Grass | [S*] It coats the blades and runs down to the soil. Drops on blades are thin and flake off. | 5 days |
| Soil | [S*] It soaks in and turns dark brown. Traces can be found by chemistry years later, long after the eye loses them. | 7 days |
| Black sand | [G] It clumps the grains into a dark crust and drains fast. | 2.5 days, less within reach of the sea |
| Stone (basalt) | [G] It stays on top and in the pits. The pits keep it longest. | 18 days |
| Bark and wood | [S*] The grain draws it along; it goes deep and is hard to remove. | 22 days |

- Game days are counted as real days. The numbers of days are **[G]**, for dry weather. Rain and the sea shorten all of them.
- **How far it spreads** follows from the amount and from how deep each ground drinks it.
- **A pool dries from the rim inwards** [S*], darkens, and cracks.
- **Afterwards.** [S*, weak source] A heavy pool can scorch grass at first, and later the nitrogen feeds it.
- **Gaps.** No study was found of blood on basalt or on black sand. Those rows come from how porous basalt is, and from sand in general.

Sources: soil <https://www.crime-scene-investigator.net/detecting-blood-patterns-in-soil-with-luminol-two-years-after-deposition.html> ·
grass <https://www.academia.edu/84365341/Cutting_it_fine_Blood_Pattern_Detection_on_Grass> · wood and stone <https://pmc.ncbi.nlm.nih.gov/articles/PMC13860832> ·
rough outdoor surfaces <https://ufdcimages.uflib.ufl.edu/UF/E0/05/88/44/00001/Reuss_L.pdf> · basalt pores <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10456381/> ·
drying pools <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7248111/>, <https://pubmed.ncbi.nlm.nih.gov/27592141/> · grass after blood <https://biologyinsights.com/does-blood-make-grass-grow-the-science-explained/>

### On trunks, boulders, walls and doors

- [G] Banks and cliffs: drops that meet ground steeper than about 40 degrees stick where they strike and run straight down it, like a wall
  that leans. The stain keeps the time of its ground (stone 18 days, wood 22, soil 7, grass 5, black sand 2.5), less when it rains.
- [S*] Bare wood takes blood up along its grain and holds it longest. Bark: [G] drops stay round where they strike, the rest runs down the
  furrows and ends in a bead. It goes from red to dark brown within a day and wears off over about 22 game days.
- [S*] On stone it lies on the surface, dries from the rim, cracks and flakes; a rough face breaks up its edge. [G] About 18 game days dry.
- [G] Rain takes it off stone in about nine hours of steady rain, off bark in about fourteen.
- **How it is drawn.** The surface draws the blood itself, so it follows any root, boulder or door. The nearest eight places are drawn.
- **Gap.** No source gives how long blood lasts on laurel or pine bark, or on lava rock.

## 4. What each blow leaves

- **Cut:** [S] long and clean-edged. **Stab:** [S] small at the skin, deep. **Axe:** [S*] deep and gaping, with bruised edges.
- **Club, stone, fall:** [S] bruising, swelling, and a split where skin lies over bone. [S*] Many skulls of the islands' first people carry
  healed dents and breaks from stones and clubs.
- **Arrow:** the shaft stays in until someone takes it out. **Teeth and claws:** torn, in rows.
- **Lividity.** [S] Blood sinks in the dead and colours the underside within hours.
- **Holding it.** Whoever is hurt puts a hand on the wound, wherever it is. How they go down depends on where they were hit.

Sources: Canary skulls <https://www.pubmed.gov/29313890/>, <https://accedacris.ulpgc.es/handle/10553/45687?locale=en> · battle wounds at Towton
<https://www.medievalists.net/2024/03/medieval-battle-injuries/> · lividity <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12450430/>

**What we take from Red Dead Redemption 2:** wounds sit where the blow landed, bodies stay and change over days, and people remark on the
blood on you. <https://www.gamesradar.com/uk/it-turns-out-corpses-actually-decompose-in-red-dead-redemption-2/>

## 5. Where it is built

| Module | Work |
|---|---|
| `055zzzzzb-bodies.js` | the dead: how they lie, decay part by part, the stain under them |
| `055zzzzze-wounds.js` | every wound as a mark: place, kind, size, who made it |
| `055zzzzzf-wound-motion.js` | the hand on the wound, the limp, how they go down |
| `055zzzzzg-blood-maps.js` | blood on each person: runs, soaking, drying, washing, saving |
| `055zzzzzh-bleeding.js` | vessels and heartbeat, drops in the air, stains on the ground, touch, feeding |
| `055zzzzzi-blood-on-things.js` | blood on trunks, boulders, walls and doors |
| `055zl-pale-feeding.js` | the Pale at a body |
| `055zzzzzj-avela.js` | Avela's death in Ralena's memory: his wound, the raider, the Pale, the hotspot; clears it all when the memory ends |

**Frame rules.** One blood map is 256 by 256 with 14 at most (10 on phones); six can be wet at once; at most three are sent to the graphics
card in a frame. Drops (256) and stains (360) come from fixed pools.
