# The Pale Ones on the new bodies (task 79; it was 74 until 28 Dec 19:30, when another session's number won)

**Tags:** **[J]** Jessie's own words or decision. **[S]** already in the game or in a source. **[G]** a detail filled in. **[P]** a proposal nobody has said yes to.

## What Jessie asked for

- **[J]** 28 December 2026: "Make sure the pale one get the new body models that are made, instead of making entirely new ones, just add the coloring on top and the realism".
- **[J]** The same evening: "Make sure it looks photo realistic tho".
- **[J]** Later that evening: "Build the pale ones and npcs using the character customization tools", then "I want realistic models". So a nameless Pale One is put together from the creator's parts (faces, brows, skins, beards, hair, one shared body), like any villager (task 84), and the starved body of task 81 is the wild ones' body.

So: no new models. The bodies, faces, hands and hair made for Lisuna's people and the crew, with what death and hunger did to them laid on top.

## How it is today

- **[S]** A Pale One is drawn with the old body (`paleDraw` in `007`, colours in `paleDNA`): one flat near-white tone with paint on it. In Eagle Eye pictures it is plain that they are the last old bodies in a fight (`qa/aimed-blows/2-spots.jpg`).
- **[S]** `PEOPLE16` (`055zzz7b`) draws anybody whose name has a model in `game/characters/people`. Aulinai is the only Pale One with one; her pallor is painted into her own picture.
- **[S]** Everybody's model has the same picture layout. So **one** overlay picture fits all of them.
- **[S]** What a Pale One's body says stays: starving, strong or heavy (`PALE16`, `055zzq`); how they hold themselves (`055zzzzzzd`); Jessie's recordings (`055zi`); what they are (`docs/PALE-BITE.md`: they died, "the white skin is what death and hunger did to her", `docs/PALE-CHILDREN.md`).

## The plan [G]

1. **Whose body.** Somebody who turned and has a model (Oswin, later anyone of the village) keeps **their own** face, gone pale: the player has to be able to know them. A nameless Pale One gets one of the bodies by sex and build, chosen once by their `uid` and kept, but never the plain face of somebody alive in the village: the shape is taken part of the way to a second person's, so that it is nobody.
2. **The colour on top**, in the skin's own shader (`LEADSKIN16`), from one shared picture on the common layout:
   - the person's own pores, creases and hairs stay; their own colour is divided out and a bloodless tone put under them;
   - veins at the temples, throat, inside of the arms, hands and shins;
   - lividity where blood sank, bruise colours under the eyes, blue-grey lips and nail beds;
   - dirt in the creases, earth at the knees and hands, dried blood round the mouth and on the fingers, more on one that has fed.
3. **Eyes:** clouded, red at the rims, wet. **Hair:** theirs, matted and dull.
4. **Clothes:** what they died in, torn and stained, cut to the body.
5. **Photorealism is measured beside a photograph**, by day, at dusk and by fire, at arm's length and at ten metres.
6. **Frame rules:** no new model files; the villager's pictures are shared with the Pale One that uses them; the overlay is one picture with a pressed twin; the body is there before they come into sight; the shader goes in the shader book; six at once in a raid must hold on a phone ([mistakes we made](../PERFORMANCE-MISTAKES.md)).

## What the skin does: research, 28 December

Read as search results and abstracts, not every paper in full. "For us" is what the game takes from it.

| What | Found | For us [G] |
|---|---|---|
| Pallor | **[S]** Skin goes pale within about 15 to 25 minutes, because the blood stops moving in the small vessels ([pallor mortis](https://en.wikipedia.org/wiki/Pallor_mortis)). It shows most in light skin; in dark skin it shows as ash-grey and dull more than as white | Bloodless is not white paint: take the red out, keep the person's own brown. A Keilan turned Pale is grey-brown to ash, never pink-white (Aulinai is Jessie's own exception) |
| Where blood sank | **[S]** Lividity is bluish to purple, and brighter, pink to red, on a body that lay in the cold ([review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12450430/), [Sterzik 2014](https://link.springer.com/article/10.1007/s00414-013-0855-2)) | On those who lay before they rose: the back or the side they lay on, with pale patches where they pressed on the ground. One side is chosen by `uid` |
| Eyes | **[S]** The clear front of the eye clouds over from about two hours on; an eye left open dries within about ten minutes, and a brown to black band forms across the white in one to four hours, *tache noire* ([OCT study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9497849/), [NBK549867](https://www.ncbi.nlm.nih.gov/books/NBK549867/)) | A milky veil over the iris, not a white ball: the iris is still there underneath. A dry brown band across the white on some. This is the thing seen first, up close |
| Hunger | **[S]** Starved skin is pale, thin, dry and loose, and they are short of blood ([PubMed 15930436](https://pubmed.ncbi.nlm.nih.gov/15930436/)) | The starved shape of task 81 under it; dull, no shine except wet lips and eyes; veins and tendons stand out |

**Gap:** no measured skin colours (L\*a\*b\*) for a bloodless or starved person were found, for light or for dark skin. The tones will be set by eye beside photographs, and stay **[G]**.

**Seen in our own pictures:** at two metres today's Pale One has an egg-smooth head with two dark smudges for eyes (`qa/aimed-blows/3-knife.jpg`, `qa/weak-spots/2-close.jpg`). The face comes first.

## State

1 January 2027 (work sheet 99, branch `claude/funny-franklin-6t8n4x`): **built, in tuning.** Every nameless Pale One is a made person (`HH.paleMade16`, `055zzzzzzze`): face, body, hair and clothes out of the maker, in the proportions of who lives and lived on the island, only Keilan until the settlers' ship lands; what death and hunger did is laid on their own skin once, when their pictures are baked. At the cave mouths they squat, sit and stand in the shade by day and come out at night (`HH.paleMouths16`, `055zzzzzzzzk8`). Research: [the Pale Ones up close](../research/PALE-SKIN.md). Still to do: hair that looks less like a cap, Castilian clothes for the time after the ship, the `wet` look for the water Pale of task 100, turned people with made bodies.

Before that, 28 December, 19:32: research written, nothing built. Next step: the overlay picture's layers, tried in Blender on one of the village's models beside photographs. Comes after the Eagle Eye's weak spots (1.14.36) and the crew's models (task 10), whose bodies it can use too.
