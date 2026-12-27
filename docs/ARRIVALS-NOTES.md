# Notes for later: settlers, enslaved people and the other peoples in the character creator

**Not started, on purpose.** Jessie, 27 Dec 2026: "I would want you to work on mostly just like the original people and the Castilians right now, since they're the main people in the
story right now." About the enslaved and the other peoples: "we don't really have any of their models made yet, and we don't really have any story made around them yet. So as we continue
to build up, then we can add that." Then: "Write notes for when we start working on that later on [...] so that the agents can see."

Ask Jessie before starting. The creator itself: [HEIR-CREATOR.md](HEIR-CREATOR.md), [HEIR-CREATOR-HANDOFF.md](HEIR-CREATOR-HANDOFF.md).

## What Jessie wants (27 Dec 2026)
- The creator's code also makes the people who arrive: "That way, that the models still look good, but it's like made randomly."
- "They should be random every time, but once they get to the islands, their name and their look stays the same."
- "I do want them to fit a theme": what the briefs say about each people. "There should be [...] a lot of stuff written for all the different settlers and all the people who are enslaved."
- "Put code in there for like what a specific region would have, like those features", so that choosing an Original, a settler or an enslaved person gives somebody who looks like that.
- "There can be mixed people."
- The enslaved are shown with care and without spectacle (CLAUDE.md §4). They are people with names, languages, trades and gods, never a costume or a type.

## Where the peoples are already described
| What | Where |
|---|---|
| Hirombe, Ndasaro, Tálowe: land, living, speech, gods, hair, houses, clothes | Mainland Peoples brief, `docs/briefs/` |
| Why peoples look as they do, with sources | [research/peoples-appearance.md](research/peoples-appearance.md) |
| Castilian, Basque, Ligurian, Sephardic, Granadan, English, French, Keilan, the three mainland peoples, Senegambian: skin, hair, eyes, freckles, face and body shifts | `LOOKS1125`, `source/main/055k-peoples-looks.js` |
| Which of them a person is | `HH.looks1125.groupOf(e)`, same file |
| Names, languages, hair and skin of the three mainland peoples | `PEOPLES118`, `NAMES118`, `source/main/034-story-v118.js` |
| Ancestry choices in A Life on the Island, "mixed" among them | `CU3_ANCESTRY`, `source/main/042*` |
| Who arrives and how | `spawnNewcomer`, `initVillager`, `randomDNA` (settlers) · `p118Spawn`, `buyPerson72` (enslaved arrivals) · `nc3Spawn` (English, French) |
| Mixed people in the story | Keistila / Kastila, Vaana Nasi, Bigbaka |

## How it can be built
1. **One table of peoples for the creator,** taken from `LOOKS1125`, not a second set of facts. For each people: skin as the creator counts it (`m` light 100 to dark 1300, `b` 0 to 100), hair colours and
   styles with weights, eyes, freckles, and shifts of the creator's shapes (`nose.w`, `mouth.full`, `cheeks.bone` ...). The Originals and Castilians come first; add the others as rows.
2. **Ranges, never one face.** People of one group differ, and groups overlap at the edges. A shift moves the middle of the range; it is not a mask everybody wears.
3. **Mixed:** draw each feature from one parent people or the other, or between them. Skin falls between, with some spread. Hair and eyes come from one side.
4. **Arrivals:** where `looks1125` gives a person their look, before they are first drawn, write a recipe `dna.face16` for adults who are not cast and not the player. Use a truly random seed, because uids count up
   and would repeat, and save it with the person. Then name and face never change. Old saves have no recipe and must keep loading. Set `skinRGB` and `genes` from the recipe so the far-off model matches.
5. **Children** born on the island take after both parents (`MADE16.child`).
6. **Load:** a new person costs about 45 ms, and only 14 detailed people are drawn at once (7 on phones). Make the people of one ship one after another, before they step ashore.

## What is missing
- **Hair for the mainland peoples.** The creator has close and short curls, but no coils, twists or rows of braids. The brief gives each people its own: do not fill the gap with a style of someone else's. `tools/hair/`.
- **Faces to take features from.** The 12 givers are all Keilan. The mainland peoples need givers of their own; stretching a Keilan nose or mouth is not enough. Adding one: `tools/creator/README.md`, always at the end of the list.
- **Clothes** cut for them, and what they were made to wear on the ship and after it.
- **Story and voices.** None is written around them yet, and it comes first: Jessie decides who they are.
- **Research gaps:** check the brief against sources again, tag [S] or [G] ([rule](../CLAUDE.md)), and say where the three invented peoples stand in for real ones.

## Before it goes live
Jessie sees photos of every people, near and far, in daylight and by fire. Then: a ship lands on the virtual controller, the same people are there after saving and loading, an old save loads, and the frame rate holds.
