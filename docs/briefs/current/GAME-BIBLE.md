# Esmaru — Living Game Bible

**Status:** Canon-led working brief, 18 December 2026. Read [Decisions](DECISIONS.md) alongside this brief. Do not infer that all design is playable.

**20 Dec 2026 · [The Sisters](STORY-SCRIPT.md)** [A] Hesa, 24, and Tavi, 21, are the same women Lisuna may meet near the dragon tree. The crew calls them Juana and Ana. Keep the woodland encounter separate from Ralena’s memory and the later Álvaro bargain. The first-oar boat answer now selects the woods version: paying the notary opens [Free on Paper](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/scripts/lisuna/day-02/the-sisters-free-on-paper/README.md) (1.14.94, voiced); held or missing answer keeps the original. **23 Dec update [A/I]:** the later enslaved-route night, [Two Steps Out](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/plans/TWO-STEPS-OUT-BUILD.md), is built: Hesa dies and Tavi returns only if Lisuna carries her. If Lisuna leaves both, both die. On the freed route Hesa agrees to marry Gil so Tavi can go home; that bargain is drafted in [What She Said](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/scripts/mateo/ash-vale/what-she-said/README.md), not approved to build. Mateo no longer has a route to marry either sister. [1.14.94 handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/THE-SISTERS.md#release-11494--tasks-98-and-09). [Sources and decisions](DECISIONS.md)

## Identity and premise

[A] Esmaru: Those Who Come Home is a serious colonial horror, survival and town-building game. The fictional Atlantic island is visually informed by the Canaries; Keilan are an invented people with distinct cultural references. The fifteenth-century period and named places matter. The Crown calls an inhabited valley abandoned. Across generations, the people of the island and those brought there make, lose and defend homes.

[A] The story now opens with Lisuna, not Mateo. She is a co-lead and must receive equal narrative attention. Mateo (23) is using the dead hidalgo Don Álvaro's stolen name and charter. The title means home for the living, the dead and the generations that follow. Keep internal save names where necessary for compatibility.

[A] One dynamic Story, not two separate new-game starts. Actions can lead towards First Light (seeking a place, language, promises) or Dark Path (claiming power and land); uncertainty and changing commitments are valid. Heir-era play carries the consequences of the founder's life. Creative and Survival remain the same connected world where applicable.

## Character canon

- **Lisuna, 18:** Aulinai's childhood friend, Ralena's daughter. She speaks little Castilian. Ralena (Mira Vale, 50) keeps names and interprets. Lisuna has never met her father: he died before her birth; she may believe he was taken or turned. She does not know the fate of her taken twelve-year-old twin siblings. True names and the knowledge of the dead must respect POV.
- **Aulinai, 19:** missing childhood friend, returned Pale. Gil and other crew kill her after Lisuna leaves the first strand while Mateo is elsewhere. No mandatory reveal, no living reunion, no omniscient view. A player can discover her remains independently. [Hair and Loss](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/HAIR-AND-LOSS.md), 25 Dec: hair cutting marks loss including disappearance. Lisuna cut hers for Aulinai, who recognizes it in the ravine, not for her twins. The optional braid discovery gates a later conversation. General hair growth, cutting choices and their broader consequences are planned, not built.
- **Mateo / Don Álvaro:** never knew his parents; adults exploited him, Fernando Arnal took him in when he was thirteen. His hunger for authority predates the robbery. The real Álvaro dies in a fall during the robbery. Gil knows the stolen identity, not Mateo's childhood. Fernando's fate is for later discovery. The deceased nobleman's relative is a future story thread.
- **Oren and Oswin:** Oren loved Oswin, who is Dara's brother and a ferryman. Oren secretly feeds him in the fold. Lisuna may protect the secret or tell Dara; that has consequences for Asha and the treeline. If Dara says the true name at the treeline, both of Oswin's door calls cease when Mateo's timeline catches up.
- **Other named cast:** use [cast.json](../../../game/story/cast.json) and [dialogue/quest data](../../../game/story/README.md) for relationship, age, names and individual goals. Do not invent a family connection because names match. Willa's headcount with Lisuna remains an open consistency issue.

## The Pale, grief and the world

[A] The Pale are human, retain lives and memory, and need human flesh; bread cannot sustain them. Keilan understand the Pale as part of human kinship and nature. Feeding, bonds, hybrids and the Quiet Hearth/Rookery have specific existing canon; hybrids differ, not all need flesh. Do not reduce origin or culture to monster status.

[A] An infected person may turn on death. On 18 December the author confirmed that **any Pale bite infects everyone, including the player**, progressing to a potentially fatal fever. Care slows the course and buys time; the author corrected the cure on 22 December: it requires a living bearer, not a bowl of blood. Lina Fen is the fixed Story bearer plus two random ones. Lisuna hides a bite if she receives one; it can kill her. The [gameplay bite system](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/PALE-BITE.md) now implements fever, care, treatment and the death choice. Focused controller checks do not establish every Lisuna/Asha route.

[A, corrected 25 Dec; broader behavior not built] [The Calling](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/THE-CALLING.md): The Pale come home from the caves, but only those who die already infected turn. Naming a Pale person recalls their humanity; it does not cure them or remove hunger. They may withdraw out of guilt or other feelings. Keilan true names and Castilian prayers matter to remembrance, and hope may prevent a loved one from calling because it admits loss, not because the person was unloved. Scientists stay offstage, with no lab or explanatory reveal. The earlier experimental origin conflicts with Íñigo as the first Pale; the open-cave reconciliation remains a proposal. Himal is the built sacred Keilan burial site, separate from the settlers’ churchyard. The historical origin of the rings and broader Pale withdrawal are not built. [Burial](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/BURIAL.md). Preserve the distinction between author knowledge, character discovery and implemented sickness mechanics.

## Core systems

- One living ecosystem: weather and seasonal year, soil/water/plants, animals and people interact. Injury, sickness, hunger and death are consequential. The dead remain in the world and are remembered.
- The company needs a campsite, water, food, shelter, land access and human cooperation. Settlement is lived work, not automatic progress from a button. Real residents, resources, routes and promises determine outcomes.
- Relationships and witnesses retain what happened. Recognition or refusal, land claims, family ties, labor, law and language affect access and later consequences. Generations preserve cultural change and historical memory.
- Culture and faith are distinct and not racial talent scores. The Keilan, Kastila, Ndasaro, Tálowe, Hirombe and their later communities have individual histories, not interchangeable aesthetics.
- Maintain gameplay, animation, dialogue and sound/look for every system. Use established core systems rather than parallel logic.

## Primary sources

- [Full original Game Bible](../Esmaru-v1.10-Game-Bible.docx) · [Searchable text](../source-text/game-bible.md): premise, people, environment, arts and mechanics, historical version records.
- [Lisuna character bible](../../LISUNA.md) · [Latest days and decisions](../../LISUNA-DAYS.md) · [Mateo backstory](../../THE-WEIGHT-OF-A-NAME.md) · [Current handoff](../../LISUNA-HANDOFF.md).
- [Story](STORY-SCRIPT.md) · [Cultures](PEOPLES-BRIEF.md) · [Language](LANGUAGE-BRIEF.md) · [Gameplay](GAMEPLAY-BRIEF.md) · [World](WORLD-RESEARCH-BRIEF.md).

Maintenance: update this overview only for a canon, premise, character, world or system change. Record the decision and its source in DECISIONS, revise the relevant detail and other affected brief(s), and mark implementation separately. Leave unconfirmed ideas in their proposal sections; don't silently change previous author choices.
