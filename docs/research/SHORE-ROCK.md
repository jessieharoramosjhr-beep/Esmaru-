# The rock of a Canarian shore

Written 31 December 2026 for Lisuna's rock (part 2 of the island map) and for every loose or standing stone by the sea. **[S]** seen or sourced, **[G]** our inference for the game.

Jessie, 31 Dec 2026: "make sure that if you are going to be remaking any plant, any rock, literally anything, to get pictures of different angles, different lightings, like zoomed in, zoomed out, like all of it."

## Where it was looked at
Forty-eight open photographs from the Canary Islands (iNaturalist open data, observations between 27.4 and 29.6 north) of animals that live on this rock, so that the rock is seen from a hand's width to a few metres, wet and dry, in sun
and shade: red rock crab (*Grapsus adscensionis*), winkle (*Tectarius striatus*), barnacle (*Chthamalus stellatus*), limpet (*Patella candei*). They are references. None is in the game or in this repository.

## What it looks like
- **Dry it is grey, not black [S].** Mid grey, some of it brownish or bluish. Black is only what is wet: the foot, the hollows, the side the waves reach.
- **Gas holes [S].** Round to oval, most between 2 and 20 mm wide, dark inside. In some places as close as in bread, a hand further on none at all.
- **It breaks in flat faces [S]** with sharp edges; where the sea works on them the edges are worn round, the faces stay flat. Boulders lie where they broke off, corners up.
- **Joints [S].** Long, nearly straight dark lines that meet at steep angles, a hand to a metre apart; crabs sit in the wide ones.
- **Stains [S].** Rust brown patches where iron weathers. White bloom of dried salt over the splash.
- **Barnacles [S].** Cream to grey-white crusts in the band the tide covers and uncovers: thick in patches, single ones between, an uneven edge at the top. Each has a dark mouth. Winkles sit above them in cracks and holes, limpets among them.
- **[G]** How many holes, how high the band is (from the water to about half a metre over it) and how rusty: our choice, judged by eye against the photographs.
- **Gap:** no measured sizes of the holes for a particular Canarian flow were looked up; the range above is read from the photographs against animals of known size.

## In the game
- `source/main/055zzzzzzzzk4-shore-basalt.js` (`HH.shoreBasalt16`): one baked picture of a metre and a half (four sizes of holes, faces, joints), a skin with bleached tops, iron, salt, wet foot and barnacles, and `broken()`, a stone cut
  along three sets of joints.
- **Her rock** keeps the top she sits on to the centimetre (`HH.titleShore16.top`), so her hand, seat and heels still touch it, and `055zzzzzzzzm` still holds up whoever climbs it. Its sides are new.
- **Six boulders** lie at its foot, sunk into whatever sand that island has there, with a body of their own to bump into. None lies on her way home.
- The loose broken stones one can pick up wear the same surface.
- **The tree beside it** was a peralillo with a smooth green stem. It is a tarajal now: see [What grows by the sea](SHORE-AND-WOOD-PLANTS.md).
- Tests: `tests/her-rock.cjs`, `tests/title-iphone.cjs`, `tests/shore-basalt.cjs`.
