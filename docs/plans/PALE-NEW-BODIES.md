# The Pale Ones on the new bodies (task 79; it was 74 until 28 Dec 19:30, when another session's number won)

**Tags:** **[J]** Jessie's own words or decision. **[S]** already in the game or in a source. **[G]** a detail filled in. **[P]** a proposal nobody has said yes to.

## What Jessie asked for

- **[J]** 28 December 2026: "Make sure the pale one get the new body models that are made, instead of making entirely new ones, just add the coloring on top and the realism".
- **[J]** The same evening: "Make sure it looks photo realistic tho".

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

## Research to do first

How bloodless and starved skin really looks: pallor, livor, cyanosis, visible veins, sunken eyes, clouded corneas. Sources go here, tagged [S].

## State

28 December, 18:58: written down, nothing built. Comes after the Eagle Eye's weak spots (1.14.36) and the crew's models (task 10), whose bodies it can use too.
