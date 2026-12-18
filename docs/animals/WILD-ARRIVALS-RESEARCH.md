# Wild arrivals, island life and pets (v1.11): research notes

**Maintenance — [World Research Brief](../briefs/current/WORLD-RESEARCH-BRIEF.md), [Art Brief](../briefs/current/ART-BRIEF.md).** Keep taxonomy, period arrival, ecological links, pet source references and tests aligned. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](../INDEX.md).

These notes back `source/main/054-wild-arrivals-v1-11.js`, `054b-island-life-v1-11.js`, `054c-strays-redrawn-v1-11.js` and `054d-pets-v1-11.js`.
They separate what is documented from what the game invents. Studies marked "abstract" were read only as abstracts or summaries.

## 1. Which animals the ships brought

| Arrival | When | In the game |
|---|---|---|
| Domestic cat, gone feral | 15th-century conquest; feral on every main island now | Ship cat (`cat111`), from the colony era on |
| Black rat (*Rattus rattus*) | with European ships (the house mouse came earlier, with the first islanders) | Ship rat (`shiprat111`) |
| European rabbit (*Oryctolagus cuniculus*) | 15th century, released for hunting; now on every island | Rabbit, colony era on; a dune hare stands in for it before the ships |

Corrections to the existing game, stated plainly:

- **Rabbits:** They were wrong before the colony. They are now era-gated.
- **Goats, pigs, sheep and dogs:** The first islanders kept all four, so they are not arrivals in this setting.
- **Deer:** Wild deer have no historical basis on the Canaries.
- **The extinct giant rats:** *Canariomys* on Tenerife and Gran Canaria died out after the first people came, probably with their dogs, long before the ships. The animal that vanished when the black rat arrived is the lava mouse (*Malpaisomys*) of the eastern islands. The game's barrow rat is inspired by the giant rats but dies the lava mouse's death.

## 2. What the arrivals did to the islands, and how the game reflects it

**Cats and the giant lizards**

What is documented:

- Feral cats are the main threat to the Canary giant lizards.
- The La Gomera giant lizard (*Gallotia bravoana*) was described from bones and thought extinct. Six were found alive in 1999, on two inaccessible cliffs near Valle Gran Rey. Cat control has since let the population rise.
- The Tenerife speckled lizard (*G. intermedia*) was found alive in 1996 on the Teno cliffs.
- On El Hierro, the decline of the giant lizard came from clearing the thermophile woodland, cats, rats, and competition from goats and rabbits.

In the game:

- Ember lizards thin as cats spread.
- When rare, ember lizards spawn only on steep ground: the cliff refuges.
- Ember lizards never fall below a refuge floor.
- When cats are kept down, ember lizards come back down from the cliffs.

Sources: [Gallotia bravoana](https://en.wikipedia.org/wiki/Gallotia_bravoana); [LIFE project for G. bravoana](https://webgate.ec.europa.eu/life/publicWebsite/project/LIFE06-NAT-E-000199/program-for-the-recovery-of-gallotia-bravoana-and-its-distribution-area); [Tenerife speckled lizard, IUCN fact sheet](https://iucn.org/sites/default/files/import/downloads/tenerife_speckled_lizard_fact_sheet.pdf); [El Hierro giant lizard](https://en.wikipedia.org/wiki/El_Hierro_giant_lizard)

**Cats take the big ones**

What is documented: near 22 cat colonies on Tenerife, black lizards (*G. galloti*) are fewer and smaller, which suggests cats prefer the larger animals. Source: University of La Laguna press release and *Biology Letters* (2026); the full paper has not been read.

In the game: the more cats there are, the smaller the ember lizards that spawn.

Source: [ULL news, July 2026](https://www.ull.es/portal/noticias/en/2026/07/01/colonias-gatos-tenerife-reducen-poblaciones-lagarto-tizon/)

**Rabbits feed the cats (hyperpredation), and cats switch prey when rabbits crash**

What is documented:

- The Canaries are where feral cat diet has been studied most. Introduced mammals, rabbits and rodents above all, are over 77% of the biomass a cat eats there.
- On El Hierro, cats selected *Gallotia* lizards whatever their abundance.
- At Montaña de Guaza, after rabbits dropped (probably from rabbit haemorrhagic disease), cats ate more birds and lizards.
- Elsewhere this pattern is called hyperpredation: a common introduced prey keeps a larger predator population, which goes on eating rare native prey. A sudden rabbit crash raises predation on natives in the short term.

In the game:

- Rabbits and rats raise how many cats the island can hold.
- When rabbits are scarce, each cat takes more natives (the `sw` factor).
- Culling rabbits alone therefore makes things worse for lizards for a while, and the game tells you so.

Sources: [Medina & Nogales review of cat impacts in the Canaries](https://researchgate.net/profile/Felix-Medina-3/publication/226288132); [Guaza cat diet study (ULL repository)](https://riull.ull.es/xmlui/handle/915/26550?locale-attribute=en); [Landcare Research on rabbits and cats](https://oldwww.landcareresearch.co.nz/publications/newsletters/kararehe-kino/kararehe-kino-issue-21/can-rabbit-control-reduce-feral-cat-numbers); [NESP on cat prey-switching](https://www.nespthreatenedspecies.edu.au/media/1uwouyeq/1-1-2-the-short-term-response-of-feral-cats-to-rabbit-population-decline_are-alternative-native-prey-more-at-risk.pdf)

**Rats and the nesting birds**

What is documented:

- Black rats are the main nest predator of Tenerife's laurel pigeons. Five of seven nests watched were lost, mostly to rats.
- Ground nests suffer more than tree nests, so the ground-nesting white-tailed laurel pigeon is hit hardest. Cats also take nesting adults.
- In a Tenerife Bulwer's petrel study, rats caused 6.3% of breeding failures.

In the game:

- Ship rats lower the ground doves (eggs), the bobo auks (eggs on open ground) and the shearwaters.
- Rats raid auk nests at night.
- Auks and doves can be lost for good.

Sources: [Laurel pigeon](https://en.wikipedia.org/wiki/Laurel_pigeon); [BirdLife, white-tailed laurel pigeon](https://datazone.birdlife.org/species/factsheet/white-tailed-laurel-pigeon-columba-junoniae/text); [Biological Invasions 2022, Bulwer's petrels on Tenerife](https://link.springer.com/article/10.1007/s10530-022-02746-1)

**Rats and the island's own rodent**

What is documented:

- The lava mouse lasted through the first islanders and the house mouse.
- Its last dates on each island match the arrival of black rats, spread over at least six centuries.
- The black rat, with its parasites and diseases, is the most likely cause.

In the game:

- Ship rats crowd barrow rats out of their runs.
- Ship rats box and fight with barrow rats.
- Barrow rats can die out. That is final and announced.

Sources: [Rando 2008, *Quaternary Research*](https://resolve.cambridge.org/core/journals/quaternary-research/article/chronology-and-causes-of-the-extinction-of-the-lava-mouse-malpaisomys-insularis-rodentia-muridae-from-the-canary-islands/A9FFF596A9950971D0FE3DD5286C26E8); [Lava mouse](https://en.wikipedia.org/wiki/Lava_mouse); [Canariomys](https://en.wikipedia.org/wiki/Canariomys)

**Rabbits and the plants**

What is documented:

- Endemic Canary plants are more palatable to rabbits than non-endemics; up to two-thirds of Tenerife's endemics are hurt by browsing.
- On islands, rabbits prefer seedlings, which blocks the regeneration of trees and shrubs.
- In Teide National Park, rabbit pellets held mostly endemic plants, and rabbit browsing is called one of the park's main threats.
- Exclusion fences in all four Canary national parks found the endemic flora more vulnerable.

In the game:

- An "island plants" index falls as rabbits rise.
- That index limits both the rabbits and the doves.
- A message tells of bare slopes losing soil.

Sources: [Endemic plants more palatable (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6501689); [Rabbits as seed dispersers, Tenerife](https://link.springer.com/10.1007/s10530-017-1576-0); [Spanish national parks exclusion study](https://www.miteco.gob.es/content/dam/miteco/es/parques-nacionales-oapn/red-parques-nacionales/programa-investigacion/14respuestadelavegetacionestructuranteppnncanarios_tcm30-552694.pdf)

**Birds lost after people came**

What is documented:

- The Canary quail (*Coturnix gomerae*) disappeared soon after settlement, probably to cats or rats.
- Flightless ground-dwellers were most exposed.

The game's ground dove and bobo auk carry this.

Source: [Macaronesian species extinct in the Holocene](https://en.wikipedia.org/wiki/List_of_Macaronesian_species_extinct_in_the_Holocene)

### The model

- **Indices:** One number per group, 0 to 1 against the island before the ships: lizard, dove, auk, shearwater, barrow rat, plants, cats, ship rats, rabbits.
- **Starting values by era:** pristine before the ships; partly changed in the colony era; heavily changed in the heir's time.
- **Daily step:** Once per game day, logistic growth and predation run with the couplings above. The numbers are tuned for the direction of change, not real rates.
- **Your hunting:** Hunting lowers the hunted species, and every cat and rat you take gives the natives room.
- **Spawning:** Each native spawns as often as its number says, only on cliffs when it is rare, or not at all once gone. The arrival that took its place may come instead.
- **Where to see it:** The animals' page shows the balance as bars.

## 3. Real sizes, ages and colours

1 world unit is 1 metre, and the models are built at a typical adult's real size.

**Feral cat:**

- **Size:** 40 to 50 cm head and body, about 25 cm at the shoulder, 2.5 to 7 kg (Australian data; no Canary figures found). Toms are bigger, with broad heads.
- **Coats:** brown mackerel tabby (most common), black, black and white, ginger (mostly toms), grey tabby and white, tortoiseshell and calico (queens), blue, ginger and white.

**Black rat:**

- **Size:** 16 to 22 cm head and body, with a tail longer than that; 70 to 340 g.
- **Colour forms:**
  - The brown back with grey belly (*alexandrinus*).
  - The brown back with a sharply edged cream or white belly (*frugivorus*), common on islands.
  - All black (*rattus*).

**Wild rabbit on Tenerife:**

- **Size:** Small. 0.8 kg young to 1.1 kg adult (Cabildo de Tenerife), so about 32 to 36 cm.
- **Coats:** agouti, sandier or greyer; a few melanistic.

**Giant lizards:** up to about a metre long with the tail.

**Young animals:**

- smaller;
- with bigger heads and eyes;
- with shorter ears and tails;
- and they keep near their mother.

Sources:

- [Black rat, Australian Museum](https://australian.museum/learn/animals/mammals/black-rat/)
- [Animal Diversity Web](https://animaldiversity.org/site/accounts/information/Rattus_rattus.html)
- [Cabildo de Tenerife, rabbit](https://www.tenerife.es/portalcabtfe/en/themes/caza/especies-de-caza/conejo-oryctolagus-cuniculus/38/641)

## 4. Behaviour animated

**Cats:**

- **Hunting:** The stalk is low and slow, with the eyes locked. Then the cat freezes, wiggles its hindquarters, and pounces.
- **Eating:** It eats where it made the kill, and the carcass shrinks as it is eaten.
- **Toms squaring up:** They stand side-on with stiff legs, back up and fur on end. The tail bottle-brushes and the ears go flat. They yowl.
- **The fight:** The toms rear up and rake and swat. One runs.
- **Queens:** A queen keeps her kittens close and brings them to her kill. She stands her ground with a growl.
- **Kittens:** They play-hunt each other.
- **Big rats:** A big barrow rat can turn and fight.

**Rats:**

- They move stop-go, sitting up to sniff.
- They box upright and tussle.
- They steal bread at night, rob auk nests, and scavenge any carcass left lying.

**Rabbits:**

- **Alarm:** a hind-foot thump, then the white scut flashes as they run.
- **Buck fights:** bucks chase, leap and twist, and box.
- **Young:** kits follow the doe.

## 5. The strays (Jessie's own animals)

These are taken from Jessie's photos. The Little Caesars box in one photo, about 36 cm across, gives the scale.

**Mantecas:**

- An old cream longhair, about 53 cm nose to tail base and about 27 cm at the shoulder. He is probably 6 to 7 kg.
- His head is no wider than Cheto's skull; the ruff and coat make him look half again as broad.
- He has a plumed tail and half-shut eyes.
- Poses: he loafs, sprawls, and sits with one hind leg up to groom.

**Cheto:**

- A slim young orange mackerel tabby, about 42 cm, with a ringed tail and a small white belly patch.
- Poses: he sleeps stretched out on his side, sits slouched with a paw up, and does a sideways play-arch with the tail in an upside-down U.

**Sofia:**

- A small shaggy grey terrier, about 25 cm at the shoulder.
- Her coat is salt-and-pepper with a dark face, a beard and brows, and folded ears. The coat hangs in a skirt.
- No tail is visible in the photos.

**Lolo:**

- A cream Chihuahua and Pomeranian type, about 21 cm at the shoulder, with a body no longer than the box.
- He has a domed head, round dark eyes, very big fringed upright ears, and a plumed tail curled over his back.
- His tongue is out when he is happy. He sleeps curled in a ring.

## 6. Pets: who and how

| Animal | Kept? | From | How |
|---|---|---|---|
| Dogs (Sofia, Lolo) | yes | every era (the first islanders kept dogs) | befriend with meat or bread, then adopt; they follow |
| Cats (Mantecas, Cheto, kittens) | yes | colony era on | strays adopt; a kitten befriended young becomes a house cat; a grown ship cat only becomes a yard cat |
| Goat kids (*baifos*) | yes | every era | grain, berries or greens; a hand-raised kid follows |
| Rabbit kits | yes | colony era on | grain or greens; kept at home in a hutch, otherwise they get out and add to the wild rabbits |
| Lizards, barrow rats, seabirds, ship rats, wolves, lynx, aurochs | no | | (pet rats are a 19th-century fancy) |
| Canaries (the songbird) | planned | colony era | caged; needs a cage prop and a bird model |

**Trust (0 to 100):**

- **Earning it:** Hand-feeding and staying crouched and still nearby earn trust.
- **Losing it:** Running at an animal costs trust; hitting a pet ends it.
- **Young animals:** They trust fast, up to 100.
- **Grown wild animals:** They trust slowly and only so far. A ship cat reaches 70 and stops there.

**Pets:**

- **Records:** Pets are named and saved with the campaign.
- **Follow or stay:** A pet follows you or stays at home.
- **Night:** Pets sleep at home at night.
- **Feeding:** They need feeding once a day. At home they eat from the town stores.
- **Neglect:** Hunger costs trust, and a neglected pet goes wild again.
- **Growing up:** Young pets grow up over the days.
- **House cats:** They still hunt lizards, as real fed cats do, and they also keep rats down.

## 7. Photos that would still help

1. A feral or outdoor cat, side-on: stalking low, mid-pounce, and side-on bristling with the tail puffed.
2. Black rats: sitting up and sniffing, the tail close up (rings of scales), and the cream-bellied form.
3. Wild-type rabbits: sitting up alert, running with the white scut up, and the ears from the back (the black rims).
4. Canary lizards (*Gallotia galloti*), any island: basking, and the males' blue cheek spots.
5. Sofia standing side-on in good light, to show whether she has a tail and how long her legs are under the coat.
6. Lolo side-on, standing and trotting, and his tail.
7. Mantecas standing or walking, to show leg length and how the coat hangs.
8. Cheto walking and mid-pounce.

## 8. Skinning (from Jessie's reference video)

The video shows a wild rabbit being skinned by hand on a table, the quick "tear" method. In order:

1. The four feet come off at the first joint, with a knife, and are put to one side.
2. The tail comes off.
3. The skin on the middle of the back is pinched up and nicked across.
4. Two fingers go into the cut, and the hands pull the skin both ways. The back half slides off the hind legs like trousers, and the front half rolls forward over the forelegs to the neck like a sweater. The skin comes off inside out.
5. The head comes off with the front half of the skin.
6. The body is laid on the table and the belly is opened and cleaned.

How the game uses it (`054e-skinning-v1-11.js`):

- **A staged job:** "Skin and butcher" is now a job, not one click. Each step is named on the progress bar, and the carcass changes in front of you at each step.
  - The feet go one at a time to a pile beside it, then the tail.
  - A red line appears where the back is nicked.
  - The two halves of skin slide apart to show the pale pink, membrane-shiny body.
  - The rolled skin lies inside out beside it, then the head with the front half.
  - Last comes a small pile of guts.
- **The player:**
  - kneels and bends over the carcass;
  - puts the held tool away;
  - saws with the right hand while holding with the left;
  - pinches with both hands;
  - pulls apart, rocking back on each pull;
  - and twists the head off.
- **Without a knife:** The cutting steps use a stone flake and take 1.8 times as long. The pull is done by hand anyway.
- **Freshness:**
  - A rabbit skinned within an hour of the kill (still warm) skins easily.
  - After that it stiffens: the pull takes 1.5 times as long, and the skin tears more easily.
  - This is a game simplification of real hunter advice ("skin it warm").
- **Tears:**
  - The chance of a tear on the pull depends on how cleanly the animal was killed (a 1-star carcass about 35%, a 3-star 4%) and on whether it has gone cold.
  - A torn rabbit skin is lost.
  - A torn deer or goat hide drops one grade.
- **What you get:**
  - The meat, as before.
  - A Rabbit Skin, which sells with the hides for 1 coin.
- **Stopping:** You can stop and come back. The progress stays on the carcass, and the action reads "Go on skinning".
- **Larger animals:** Deer, goats, pigs and anything else with a hide are open-skinned in four longer steps:
  1. a ring cut round the legs;
  2. opening the belly line;
  3. working the hide off with knife and fist;
  4. gutting and jointing.

  These have the kneeling animation but no step-by-step model yet.

Honest limits:

- The carcass model is built from the living rabbit's parts, so the skinned body is a simplification. It has no separate ribs or muscles.
- The legs of the lying carcass still sit a little stiffly.
- The method in the video is a modern hunters' method. How the first islanders or the colonists skinned rabbits is not documented in what I found; the steps are generic and fit any hand method.

## 9. Skinning every animal (Jessie's goat, pig and bull videos, and research)

Any animal in the game can now be skinned, pets included. The four strays (Lolo, Sofia, Mantecas and Cheto) are the only exceptions: they never show the action. Each kind of animal is skinned the way it is really done (`054f-carcass-v1-11.js`). The progress bar names every step, the carcass changes at each one, and the player's pose matches the work.

### The methods

| Animal | Method | Steps |
|---|---|---|
| Rabbit | Tear by hand (section 8) | feet, tail, nick, pull, head, gut |
| Kid (young goat) | Whole, for a zurrón (Canarian herders' way) | bleed from a cut at the throat; cut round the forelegs, the neck and the rear only, never the belly; blow air in under the skin at a leg to loosen it (the kid swells); ease the skin off whole, inside out, rear first; work out the forelegs; draw it off over the neck; gut |
| Goat, deer | Open skinning, then hung (Jessie's goat video) | bleed into a bowl; roll onto its back, legs up; cut down the inside of each leg; open the belly line from brisket to tail; lower legs off at the knees and hocks; fist the hide off the sides; hang head-down by the hind legs; pull the hide down off the back "like a sweatshirt"; gut hanging and joint |
| Pig | On its back on the ground (Jessie's pig video) | bleed; lay on its back; cut round each foot, leaving a strip to pull on; down the inside of each leg; the belly line; peel the left side, then the right, the knife skimming the fat; the hide lies spread flat underneath; gut |
| Bull | As the pig, but the lower legs come off at the knees and hocks; rolled with a pole | same as the pig |
| Cat, rat, hare, lynx, wolf | Case skinning, as trappers do furbearers | ring the hind feet; cut heel to heel past the vent; peel the skin down inside out like a sock; work out the forelegs; ease off the head; gut |
| Birds | Breast torn open; skin peeled with the feathers | breast; skin; wings off; feet and head off; gut |
| Snake | Head off; skin peeled down like a sock | head; peel; gut |
| Lizard | Slit along the belly; skin worked back | open; peel; gut |
| Seal | Opened jaw to tail and flensed: hide and blubber come off together | back; open; peel left; peel right; gut |
| Tortoise | Cut free of its shell | shell; gut |

### What you see

- **The hide.**
  - The hide comes away in two halves from the belly line, each one rolling back over a thick lip.
  - Each half has its hair on the outside and a pale, fat-streaked flesh side on the inside.
  - A pig's or bull's hide ends up spread flat on the ground under the carcass like a sheet.
  - A goat's hide hangs down over its shoulders once it is hung.
- **The lines.**
  - The belly cut grows from the brisket towards the tail as you work, and each leg gets its own cut line.
  - Ring cuts show round the feet, and the pig keeps its strips of skin on the feet.
  - A knife sits at the tip of the cut being made, and blood beads where it goes.
- **The flesh.**
  - **Goat and deer:** dark red meat under a shining purple-white membrane (the fell).
  - **Pig:** white fat streaked with pink.
  - **Bull:** cream fat in patches over dark red meat, with silvery membrane.
  - **Seal:** thick blubber.
  - The fur shader paints a "flesh plane" on small furred animals. Behind it the body is skinned: there is marbling, faint fascia lines, a few blood spots, and a darker band at the edge where the skin is still lifting.
- **The cavity.**
  - Gutting opens the body. Ruminants (goat, deer, bull) drop a big pale rumen first, then coils of gut, the dark liver and the pink lungs.
- **The player's poses:**
  - stooping;
  - stooping to cut, sawing with the right hand and holding the skin back with the left;
  - fisting, with a punching push between hide and meat;
  - flaying, with long knife strokes against the fat;
  - hauling on the rope to hang the carcass;
  - cutting while it hangs;
  - pinching, pulling and twisting for the small animals.

### Dead animals (the ragdoll)

- **The fall:** An animal that dies drops like dead weight. The body rolls onto its side in about half a second, bounces once and settles.
- **The paddling:** For the next seven seconds the legs paddle and jerk, fading away. These are reflexes after death, not life: real animals paddle for seconds to minutes after death, and cattle for up to about three minutes after bleeding.
- **Carried:** A carried carcass hangs limp and sways with your steps.
- **Blood:** A pool spreads out under the body and darkens as it dries.

### Freshness and toughness

- How easily a carcass skins depends on how long it has been dead.
- The game uses real rigor timings. Rigor sets in at:
  - 15 minutes to 3 hours for pork;
  - 6 to 12 hours for beef and lamb;
  - about 5 to 6 hours for rabbit.
- A carcass skinned warm is quick. One skinned in rigor is slow and tears more.
- A bull takes about 2.4 times as long as a goat.


### How skinning connects to the rest of the game (`054g-carcass-uses-v1-11.js`)

Skinning is not a dead end: what comes off an animal feeds systems the game already has.

| What you get | Where it goes |
|---|---|
| **Meat** by the animal's real size: goat 4, pig 6, bull 14, seal 5, cat 1. It scales with the kill's grade. | Food and cooking, as before; the butcher. |
| **Hides** as goatskins of the carcass's grade: a goat 1, a bull 3 (an oxhide is several goatskins' worth of leather), a pig 1 rough, a wolf or seal 1. A torn hide drops a grade. | **Dressmaking** already sews the Originals' tamarco from goatskins; the hide market (butcher, market, tannery); and a new **zurrón** (goatskin + cord), the Originals' bag for gofio. |
| **Fat**: tallow (goat, deer, bull), lard (pig), blubber (seal). | Sells with the hides. |
| **Offal** | Food (it cooks to meat), and it is what the **pets and the strays** are fed first, before your own meat, as scraps always were. |
| **Blood on you** (more for bigger animals) | The **hygiene** system: people smell it until you wash at a well, basin, tub or the steam. |
| **Remains** (a gut pile and bones) left where you worked, drying over two days | The **rats** come to it, as they come to any carcass left out (the island-life scavenging), which feeds the rat side of the ecology. |

The people around you react:

- **Your own pet:** Skinning one ends it as a pet. Your other animals lose trust in you.
- **The zurrón:** A kid's whole skin is salted and cures in a week. Then, with a cord, it makes a zurrón, the goatskin bag for gofio.
- **A herder's goat:** It belongs to the herder. If someone sees you take it, that is theft, and the law follows.
- **The Originals:** An Original who watches you at this work says what their people thought of it. Guanche embalmers were held unclean and kept apart, and on Gran Canaria the conquerors made captives into butchers as an insult. The game only voices this; it costs you nothing.

Sources for this part:

- [RAE historical dictionary of Canarian Spanish: *cairamo*](https://www.rae.es/tdhle/cairamo): a zurrón of goatskin for food, milk or kneading gofio. The same dictionary gives *tasufa*, an uncured, hairless bag for milk.
- [ULPGC, *La tecnología: piel y cuero*](https://accedacris.ulpgc.es/bitstream/10553/24250/4/La_tecnolog%c3%ada_piel_y_cuero.pdf): the Canarian aboriginal skin-working tradition (I could not read its tanning detail).
- [Wikipedia: Guanche mummies](https://en.wikipedia.org/wiki/Guanche_mummies) and [National Geographic](https://www.nationalgeographic.com/history/article/meet-the-mummies-youve-never-heard-of): embalmers were considered unclean, and the dead were sewn into cured goatskins.
- A ULPGC document citing A. Sedeño on Telde: captives were made butchers, "a great insult". This is a secondary citation. I did not check the original wording, so the game does not quote it.

### Honest limits

Version 1.11 fixed the earlier limits:

- **Bodies:** They are rounded at the shoulder and haunch, deeper than wide at the ribs for goats, deer and cattle, and round with heavy hams for the pig.
- **Hides:** A peeled hide falls from the body in a soft slope to the ground and lies flat. It is lifted a hair above the grass so it no longer flickers.
- **Heads:** Carcasses use the living animal's own head, with its ears, horns, beard, muzzle, antlers or tusks. The eyes are shut, the head lies on its cheek on the ground, and the mouth falls open a little.
- **Dead weight:**
  - A body keeps the speed it died with and skids to a stop.
  - On ground steeper than about 35 degrees, it slides.
  - Fast on a steep slope, it tumbles like a log.
  - Over a ledge, it drops and lands hard.
  - It lies tilted to the slope (at most 30 degrees) and stops at the water.
  - The slope is a plane fitted to the 1 m blocks round the body, so single block steps are not read as cliffs.
- **The zurrón:** It now follows the Canarian sources (below): a kid skinned whole, without opening the belly.

What remains:

- The carcass is built from shapes, not a full muscle and bone rig. The legs are stiff segments and do not bend over rocks.
- The sliding is simple physics: one body point on a fitted slope, not a jointed ragdoll. It does not wrap round obstacles, and buildings do not stop it, only terrain and water do.
- That the Guanches themselves made zurrones this way comes from popular sources (CanariWiki, Enciclopedia Guanche) and living herders' practice, not from a dated archaeological study.

### Sources

- Texas Tech University and Virginia Tech meat science guides on lamb and goat slaughter: the pelt is fisted off, and the fell is left on the meat.
- Oklahoma State University, Meat & Livestock Australia, and The Provisioner, on beef: open at the brisket, cut down the belly midline, use a cradle. Hide pulling can tear fat off.
- Montana State University extension, on deer: hung head-down, the hide pulls off like a sweatshirt.
- Outdoor Life and the Missouri Department of Conservation, on rabbits and case skinning.
- OpenTextBC *Meat Cutting and Processing* and Ohio State University, on rigor timings.
- INRA and the University of Guelph, on post-mortem leg paddling.
- The RAE historical dictionary and tucanarias.com, on the Guanche *zurrón*.
- [CanariWiki: Zurrón](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Zurr%C3%B3n): a kid skinned whole by blowing air under the skin, without opening the belly, then salted for a week and washed in milk.
- [Enciclopedia Guanche: Zurrón](https://guanches.org/index.php?title=Zurr%C3%B3n): openings only at the forelegs, neck and rear; worked white with the fists; tied at the neck.
- [Academia Canaria de la Lengua](https://www.academiacanarialengua.org/diccionario/z/?page=3): *zurrón*, a bag of kid skin for kneading gofio.
- [Pellagofio: El gofio, al zurrón de cabrito](https://pellagofio.es/islenos/historia-oral/el-gofio-al-zurron-de-cabrito-y-la-leche-al-borracho/): herders' oral history.
