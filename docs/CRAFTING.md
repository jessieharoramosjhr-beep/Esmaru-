# Crafting

22 Dec 2026. The living copy, which Jessie reads and comments on, is the Claude doc "Crafting" (https://claude.ai/artifact/JK2QMDYeWDRyF3UjHcLyN2). This file is its copy in the repo for every agent: keep both in step.

## Where crafting is now

Crafting today is the base game’s block-building list: you pick a recipe and the item appears at once. About 40 recipes sit in one list (`RECIPES` in `000-start-hh-core-and-settings.js`); later modules add a few more (maces, a dagger, bait, a sleeping herb).

| Part | What it does now | Problem for Esmaru |
| --- | --- | --- |
| Recipes | Log to planks to sticks; cobblestone, iron ingots, glass, brick, slate, shingle, plaster | Most of these did not exist on a Canary island in 1495 |
| Tool tiers | Axe, pick and sword in wood, stone and iron | A block-game ladder, not how the Keilan or the Castilians worked |
| Making | Instant; some recipes need you next to a workbench | No hands, no time, no sound, nothing to watch |
| Skill | None: the first knife you make is as good as the hundredth | Ignores know-how (`MORTAL16`) and teaching |
| Materials | Gathered once, kept forever | Ignores the Canary year, the field and decay |
| Icons | 16-pixel pixel art drawn in code (`iconURL`) | Clashes with the 3D world and its people |

Nothing about crafting yet shows in animation, dialogue or sound, so it fails all four parts of the bar in CLAUDE.md.

## What the islanders really made

The pre-conquest islanders worked stone, bone, horn, wood, clay, skin and plant fibre, with no metal \[S\]. Their ancestors knew metal, but the islands have none, so they built a whole technology without it \[S\]. **\[S\]** = from a source below; **\[G\]** = our game reading of it.

| Material | What they made | How | Source |
| --- | --- | --- | --- |
| Obsidian and basalt (*tabona*) | Knives, scrapers, cutting tools for meat, wood and skins | Struck stone on stone to split off sharp flakes | \[S\] del Arco Aguilar et al. |
| Obsidian sources | Mined at big sites such as Tabonal de los Guanches, high on Tenerife, with workshops and paths | Picked blocks from the lava flow, worked them on site, carried the pieces away | \[S\] ULL, 2026 |
| Basalt querns | Round hand mills of two stones, for roasted barley and wheat flour | Pecked out of the quarry face with triangular stone picks, which also split and shaped them | \[S\] Naranjo-Mayor et al. |
| Goat and sheep skin | The *tamarco* (a sleeveless skin shirt), bags, straps, strips on throwing stones | Scraped with stone to remove fat and hair; sewn with bone awls and needles, using tendon and skin strips; dyed yellow, brown and red | \[S\] del Arco Aguilar et al. |
| Bone and horn | Awls, needles, spatulas, combs, spoons; goat-horn fish hooks; horn for digging fields | Cut, ground and polished | \[S\] del Arco Aguilar et al. |
| Wood | Bowls from juniper (*sabina*) branches, fire-drill bases, staffs, poles, throwing spears, burial boards | Scraped with basalt and obsidian, polished with grit and fat, sometimes hardened in fire; bone chisels and wooden wedges | \[S\] del Arco Aguilar et al.; Vidal Matutano et al., 2024 |
| Clay | Pots, plates, jars with geometric decoration | By hand, from coils or by hollowing, never on a wheel; smoothed and burnished; fired in the open, which leaves ochre to black patches | \[S\] del Arco Aguilar et al. |
| Rush (*junco*) and palm | Twisted and braided cord, sieves, mats, palm-leaf baskets | Stems twisted into cord | \[S\] del Arco Aguilar et al. |

There were specialists \[S\]. Woodworkers cut with *tabonas* and sold their work for barley, meat and beans; there were potters and people who cut clothes (Abreu Galindo, quoted by del Arco Aguilar et al.).

### The shepherd’s pole

The leaping pole is real and archaeological \[S\]. Tenerife’s museum holds pointed poles 2.5 to 3 m long, read as shepherds’ lances or poles “for getting about on the mountain slopes”. Some shepherds’ staffs carry a tip (*regatón*) made of goat horn.

The weapon is a separate, shorter staff \[S\]. Throwing staves up to 1.75 m are pointed at both ends, some with a swelling to help the throw; these match what the chronicler Espinosa called the *banot*. A third staff, the *añepa*, has a blunt end and a knob and marks a chief’s rank \[S\].

&#91;G\] So one family of staffs covers travel, fighting and rank: the long pole for leaping and herding, the short *banot* for throwing and striking, and the *añepa* for a leader.

### What the Castilians changed

No metal turns up in the excavated Guanche sites \[S\]. Any metal tools would have come with the first settlers or by later contact, and were used until they wore out \[S\]. \[G\] So iron in 1495 is rare and arrives by trade or by war, and a metal pole tip is a sign of the newcomers.

### Gaps

- Which island used which name for the pole (*lanza*, *astia*, *garrote*, *lata*): seen only in search summaries of the cultural heritage report, which this session could not open.
- When metal replaced the horn tip on the pole: same.
- How the skins were tanned, step by step: the sources say scraped, salted and dried, “probably”.
- The Caribbean side of Esmaru’s island (Taíno craft): not researched yet.

### Sources

- [Los guanches desde la arqueología](https://www.museosdetenerife.org/assets/downloads/publication-4068eb78ea.pdf), M. C. del Arco Aguilar, R. González Antón and others, Museo de la Naturaleza y el Hombre, Tenerife; undated, newest reference 1993.
- [The quarry and workshop of Barranco Cardones: basalt quern production using stone tools](https://journals.ed.ac.uk/lithicstudies/article/download/1779/2404/7230?inline=1), Y. Naranjo-Mayor, I. Francisco-Ortega and A. Rodríguez-Rodríguez (ULPGC), Journal of Lithic Studies.
- [Shaping wood in the Canary Islands](https://riull.ull.es/xmlui/handle/915/38224), P. Vidal Matutano and others, University of La Laguna, 2024.
- [The Teide that the Guanche people knew](https://www.ull.es/portal/noticias/en/2026/09/10/teide-poblacion-guanche/), University of La Laguna news, 10 September 2026.

## How crafting should play

Every item is made in the world, by hand, in a few short steps you play on the controller, from materials the island gives at its own times \[G\]. Everything in this section is a game design proposal \[G\], built on the research above.

### Made with your hands, step by step

- Each item is a short chain of steps, as the archaeology shows: find, prepare, shape, finish \[S for the steps, G for the play\].
- Each step is a hands-on beat on the pad, built the same way as Lisuna’s hands-on moments: strike, scrape, twist, press.
  - Knapping: strike with RT on the rhythm of a rumble pulse; a good strike splits a clean flake.
  - Scraping a skin or a pole: push the left stick back and forth along the work.
  - Twisting cord: roll the right stick in circles; too fast and it kinks.
  - Coiling a pot: place each coil, then smooth it with the stick.
- Work takes game time. A pole takes an afternoon; a pot takes days, because it has to dry before it is fired.
- You can stop and come back. Half-made things stay in the world where you left them.

### The shepherd’s pole: the first great item

The pole is one of the most important things to make, because it is both how you move and how you fight \[G, from Jessie\].

1. Choose a straight young trunk or shoot, about twice your height (2.5 to 3 m \[S\]).
2. Cut it and strip the bark with an obsidian flake.
3. Scrape it smooth, and straighten and harden it over a fire \[S: fire hardening\].
4. Fit the tip: goat horn on Keilan poles \[S\]; iron only by trade with the Castilians \[G\].
5. Rub it with fat \[S: fat used to polish wood\].

What it does \[G\]:

- **Leaping:** plant the tip and swing down a slope, the way the island’s shepherds still do. It turns cliffs and ravines into routes.
- **Herding and walking:** steady footing on scree, probing ground and water, driving goats.
- **Fighting:** long reach, sweeps and strikes, holding someone off, blocking. A short two-pointed *banot* is made the same way and can be thrown \[S\].
- **Wear:** a cracked pole can break mid-leap. You check it, oil it and re-tip it.

### The model: two poles, horn and iron (made 22 Dec)

The pole was modelled with Meshy from a text prompt built on the museum research above: one straight, pale, scraped
juniper pole about 2.8 m long, a pointed goat-horn tip, no metal, no carving. Meshy made the tip silver-grey, and Jessie
kept that as a second pole (22 Dec: "Keep both models. Have the silver end be for after they meet the Castellans and
start trading with them", then "it should be more powerful and … more durable as well"):

| Pole | Tip | When | Power and wear |
|---|---|---|---|
| `shepherd-pole-horn` | goat horn, bound with rawhide | from the start: the Keilan pole \[S\] | the base pole |
| `shepherd-pole-iron` | iron, silver-grey | only after meeting the Castilians and trading with them \[G, Jessie\] | hits harder and lasts longer \[Jessie\] |

- Files: `game/models/craft/shepherd-pole-horn` and `-iron` (`.bin` + `.json`, 19 KB each: 1,400 triangles near, 160
  far, colour on every vertex, the dragon tree's packed form). The pole lies along +z, tip at z = 0, 2.8 m long.
- Made by `tools/craft/export_pole.mjs` from `source/models/craft/shepherd-pole.glb` (Meshy's 114k-triangle model and
  its 2048 px colour map, 4.3 MB). The horn pole is the same mesh with the tip recoloured; the shading is Meshy's.
- Look checked: `qa/craft/pole-tips-horn-iron.png` (the two tips side by side), `qa/craft/pole-horn.png`.
- Not in the game yet: nothing draws these files so far. The numbers (how much harder, how much longer) come when the
  pole is built as an item.
- Meshy, for the record: preview task 01a29e9e (20 credits), refine task 01a29ea0 (10 credits, texture at 2k, no PBR).
  Prompt: "A Guanche shepherd's leaping pole from the Canary Islands, about 2.8 meters long: one straight, slender, pale
  wooden staff of scraped juniper, slightly uneven and hand-made, polished with fat, with a pointed goat-horn tip fitted
  on the lower end. No metal, no carving, no decoration. Isolated object, lying straight."

### The saddle (made 30 Dec)

The second great item, and the first that needs other people \[G\]. It is built and playable: `source/main/055zzzzzzzzb-saddle.js`, played through by `tests/horses-saddle.cjs`. Why it is in the story: [HORSES-IN-THE-STORY.md](HORSES-IN-THE-STORY.md). What it copies: [animals/HORSES.md](animals/HORSES.md), 7 and 8.

| Step | What you do with your hands | What it takes | How long |
| --- | --- | --- | --- |
| A trestle | Make it from the crafting list; it sets itself down on level ground | 2 planks, 4 sticks | at once |
| Her back | Stand beside her and hold RT: a green stick is bent over her withers and keeps the shape | 1 stick | a few seconds |
| The tree | Hold RT along the wood, let go at the end; past the end is a slip. First the two bars, then one bow, then the other | 1 log, 2 planks; leaves 3 bark | 12 strokes |
| The wet hide | LT keeps the hide tight, RT sews | 1 hide, 2 fibre | 10 stitches, then it dries for 18 hours |
| Leather, your own | Scrape, two days in the bark, work the fat in | 2 hides, 2 bark, 1 tallow | about 60 hours |
| Leather, Nessa’s | Bring her three hides. Two come back | 3 hides | 44 hours |
| The cover | Two needles: left, right, left. The same hand twice is a poor stitch | 2 leather, 2 fibre | 16 stitches |
| The pads | Hold RT until the straw pushes back in your hand, then let go | 6 fibre | 4 handfuls |
| Girth, stirrups, bit | Two needles again | 1 rope, 2 iron, or 1 iron and Bram’s clasp | 8 stitches |

- **No bar and no number.** The work itself shows how far it is, and the pad’s rumble tells the hand when to stop.
- **A slip is never the end.** It makes a worse saddle, and a worse saddle rubs.
- **It is a thing in the world.** It stands on the trestle until somebody lifts it, is carried in both arms, can be put down in the grass, and is laid on the horse from beside her. It is never on a horse by itself.
- **It fits one back.** On another it rubs and she tires. The girth is taken up twice; once is not enough and at a gallop it turns under you.
- The pattern for later items: stand at the thing, right trigger is the right hand, left trigger the left, and each step changes what stands there.

### Materials come from the living land

- Each material has a place and a season, hooked into the Canary year (`WEB16`) and the field \[G\]. For example: obsidian on the high lava fields, clay after the rains, rush by the water, skins from the goats you keep.
- Materials change over time: green wood cracks if worked too soon, a raw skin rots unless it is scraped and dried, clay must dry before firing \[G\].
- Gathering has a cost: cutting the straightest shoots thins a grove, and a mined-out lava face is gone \[G\].

### Know-how grows with practice and with teachers

- Your first stone blade is crude and blunts quickly. Practice makes cleaner flakes and stronger work, tracked in the know-how system (`MORTAL16`) \[G\].
- A Keilan teacher shows you a step once you have their trust, and names each thing in Keilan (`KEILAN72`) \[G\]. The sources show real specialists: woodworkers, potters, people who cut clothes \[S\].
- A master’s work is better than yours, and can be traded for: barley, meat and beans paid woodworkers \[S\].

### Quality, wear and failure that moves you on

- Each item has a quality from its maker’s skill and its material, and it wears with use \[G\].
- Failure leaves something behind: a bad strike gives a small flake for a scraper, and a pot that cracks in the fire gives sherds \[G\].
- Broken things can be mended: re-tip a pole, re-sew a skin \[G\].

### Two toolkits, and trade

- The Keilan toolkit is stone, bone, horn, wood, clay, skin and fibre \[S\].
- The Castilians bring iron, the potter’s wheel and woven cloth \[G: to check with sources\]. Iron is rare, comes by trade or by taking it, and changes what can be made \[G\].
- Other people react to what you carry: an iron tip on a Keilan pole says where it came from \[G\].

### What goes

The block-game recipes go: glass, brick, slate, cobblestone, iron ingots and the wood-stone-iron tool ladder \[G\]. Old saves keep the items they hold; new saves stop offering them.

## How crafting should look and sound

You see the work in your hands and hear every strike, and people speak about what you make \[G\]. Everything here is a proposal \[G\].

### On screen

- **First person:** the view tilts down to your hands and the work on the ground or across your knee, as in the reference frames for the cure.
- **Third person:** the body kneels, sits or crouches over the work, through a pose layer on the rig (`poseBones:pose`).
- **The thing changes as you work:** the pole loses its bark, turns pale when scraped, and darkens when rubbed with fat. A pot goes from wet grey to dry to fired, with the patchy ochre-to-black colour of open firing \[S for the colours\].
- **The work leaves marks:** obsidian chips stay on the ground where you knapped, shavings where you scraped. Anyone can later read that someone worked there.
- **Item pictures:** each item is drawn once from its 3D model into a small picture, replacing the 16-pixel pixel art. Baked once, so it costs nothing per frame.

### Sound and feel

- A sharp crack for each knapping strike, with a short rumble on the pad.
- The rasp of stone on wood, the hiss of fat near the fire, the slap of wet clay.
- Free CC0 sounds from the sites this project already uses (freesound, bigsoundbank).

### Voices

- A Keilan teacher names each thing and step in Keilan (`KEILAN72`), and corrects you once before letting you fail.
- Companions and family notice: a good pole, a crude knife, an iron tip that came from the Castilians.
- Witnesses remember who made what (`remember68`), so a well-known maker’s work is recognised.

### Frame rules

- Chips and shavings come from a fixed pool and are drawn together in one batch; nothing is created per frame.
- Item pictures are baked once and cached.
- No extra post-processing on phones.

## What to build first: the flake, then the pole

The first build is the obsidian flake and the shepherd’s pole, because the pole needs the flake and it is both a way to move and a weapon \[G\]. Every later item follows the same pattern.

1. **The obsidian flake.** Find obsidian on the high lava fields. Knap it with RT, timed to a rumble pulse. A clean strike gives a sharp flake; a bad one gives a small chip that still scrapes. Chips stay on the ground.
2. **The pole.** Find a straight trunk about 2.5 to 3 m long. Cut it, strip it and scrape it with the flake. Harden it over a fire, fit a goat-horn tip and rub it with fat. Each step shows on the pole itself.
3. **Leaping with the pole.** Plant the tip and swing down a slope. It needs its own animation layer, a landing check and a risk of falling or of the pole breaking.
4. **Fighting with the pole.** Long-reach strikes, a sweep, holding someone off and blocking, inside the existing fight system. Then the short *banot*, made the same way, which can be thrown.
5. **Test on the controller.** A test plays all of it on the virtual Xbox pad, saves screenshots to `qa/crafting/` and checks there are no page errors.
6. **Then the rest, in the same pattern:** cord from rush, skins, bone awls, pots and querns.

It goes in a new module that hooks into the shared systems rather than replacing them: the Y list, the pose layers, the know-how and the Canary year.

## Open questions

- [ ] Should the old block-game recipes stay in Creative mode, or go everywhere?
- [ ] Who teaches the pole: one named Keilan shepherd, or any Keilan who trusts you?
- [ ] Can Lisuna make a pole and leap with it during her days?
- [ ] Does the Caribbean side of the island bring its own crafts, such as Taíno ones?
