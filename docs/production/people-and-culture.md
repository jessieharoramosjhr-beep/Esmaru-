# People and culture

[Production library](README.md) · [Story](story.md) · [Characters](characters.md) · [Voice](audio.md) · [World](world.md)

Who lives on Esmaru, how they speak, believe, dress, bury their dead and see one another, and how that changes across the
conquest and the generations. Jessie: people and culture are "a big part of the game". Read this page before writing any
line, scene or system that involves a people.

**Rules** (from [CLAUDE.md](../../CLAUDE.md) §1 and §4):
- **Read the briefs before designing.** The Game Bible and the peoples briefs below already answer most questions.
- **Tag every claim.** Use [S] for sourced facts and [G] for game inferences, and name the gaps.
- **Respect history.** The Keilan already lost many people to earlier sickness. Write the enslaved and the conquest with
  care, without spectacle. Grief and loss carry weight.
- **Check every Keilan word** with the checker (below) before it goes into a line or a caption.

## Canon first: the briefs

The briefs are the source of truth. Where a doc below disagrees with them, the brief wins unless Jessie has decided
otherwise since; that decision is then recorded in the doc with its date.

| Brief | What it holds on people and culture |
|---|---|
| [Game Bible v1.10](../briefs/Esmaru-v1.10-Game-Bible.docx) | **Peoples:** the Originals (fourteen Keilan in four houses), First Light and the Dark Path, generations and the heir. **New cultures** ("What grows on the island"): Keistila, Bigbaka, Ladino, Vaana Nasi, Meiskeila. **Places:** Santa María de Lerma and Tavikeila, and Olvunsa (the forest deal). **Social life:** honra and courtship, "The Keistila, as they see themselves", tongue loss by law, and faiths. |
| [Mainland Peoples brief](../briefs/Esmaru-v1.10-Mainland-Peoples-Brief.pdf) | The Ndasaro, Tálowe and Hirombe (Saro, Tálo, Hiromb): homelands, gods, speech, houses, dress and history. How they see the others and are seen. Clothing on the island, including mixed children. The far settlements. Sources. |
| [Language brief](../briefs/Esmaru-v1.10-Language-Brief.pdf) | Keilan: sounds, grammar, words, songs, prayers and insults. Lisuna's inner voice. |
| [Music brief](../briefs/Esmaru-v1.10-Music-Brief.pdf) | Songs and the score for each people and scene. |
| [Reference Art brief](../briefs/Esmaru-v1.10-Reference-Art-Brief.docx) | How each people looks, dresses and builds. |
| [1440s island expansion brief](../island/Esmaru-1440s-Island-Expansion-Brief.pdf) | The wider island and its places. |

## The peoples

| People | Canon | Docs and research | Code |
|---|---|---|---|
| **Keilan** (the island's own people; Lisuna's) | Game Bible; Language brief | [Esmaru in 1495](../ISLAND-1495.md) · [her people at work, 1495](../ISLAND-PEOPLE-1495.md) · [how her people see her (design)](../plans/ISLAND-PEOPLE.md) · [Lisuna](../LISUNA.md) · [the open days' sources](../plans/OPEN-DAYS-SOURCES.md) | `055zzz*` (Lisuna's days); [peoples v118](../../source/main/035-peoples-v118.js) |
| **Castilians and the crew** (Basque, Ligurian and others) | Game Bible (crew worlds, honra, law) | [Mateo's bible](../MATEO.md) · [the weight of a name](../THE-WEIGHT-OF-A-NAME.md) · [Álvaro's voice](../ALVARO-VOICE.md) | [outlaw / heir v119.1](../../source/main/041-outlaw-v119-1.js) · [tongue teachers](../../source/main/046-tongue-teachers-castilian-by-district-crossing-h.js) |
| **Mainland peoples** (Ndasaro, Tálowe, Hirombe; brought enslaved) | Mainland Peoples brief | [captivity and survival](../research/captivity-and-survival.md) · [Hesa and Tavi](../research/two-sisters.md) · [the Sisters, Day 2](../THE-SISTERS.md) | [two women on the boat](../../source/main/055l-two-women.js) · [captivity and personhood](../../source/main/055o-captivity-and-personhood.js) · [the sisters' home](../../source/main/055n-sisters-home.js) |
| **The new peoples** (a generation on): Keistila, Bigbaka, Ladino, Vaana Nasi, Meiskeila | Game Bible, "What grows on the island"; Mainland brief | [unravelling: the Mateo route and the Keistila heir](../plans/LISUNA-UNRAVELING.md) | [heir after First Light](../../source/main/055e-heir-after-first-light.js) · [heir fixes](../../source/main/055s-heir-fixes.js) · [creative culture](../../source/main/047-creative-v120.js) |
| **The Pale** (the Hollows: their own tongue and laws) | Game Bible (119.5, 18 Dec decisions) | [the bite](../PALE-BITE.md) · [feeding](../PALE-FEEDING.md) · [faces](../PALE-FACES.md) · [performance](../PALE-PERFORMANCE.md) | [Hollows v119.5](../../source/main/044-customize-v119-3.js) · `055zi`–`055zkz` |

**Keistila** is Jessie's word (Keilan + Kastila): children of an island hearth and a Castilian one, "of two hearths"
(*tavikeila*). They do not exist in the founder's game; they grow up by the heir's time. Jessie typed it *Keistela*
on 21 Dec; the Bible spells it *Keistila*. The spelling is still to be confirmed.

## Tongues

| Tongue | Where | Tools and code |
|---|---|---|
| Keilan | Language brief · [dictionary](../KEILAN-DICTIONARY.md) (generated) | [checker](../KEILAN-CHECKER.md): `node tools/keilan/check.cjs --no-learn "..."` · [tools/keilan](../../tools/keilan) · `KEILAN72` in [011](../../source/main/011-phase-2c-v54-the-face-scan.js) |
| Tolvaana, Meisvaana, Vaana Nasi, Bigbaka, Abla | Game Bible; Mainland brief | [tongues heard v1.3](../../source/main/050-creative-play-v1-1.js) · [tongue teachers](../../source/main/046-tongue-teachers-castilian-by-district-crossing-h.js) |
| Castilian, Latin, Basque, Genoese | Game Bible (crew worlds) | [Álvaro's voice](../ALVARO-VOICE.md) |

Lisuna's recorded Keilan: [voice lines handoff](../LISUNA-VOICE-LINES-HANDOFF.md) and `game/audio/voice/lisuna/`.

## Faith, customs, food and the dead

- **Faith:** Game Bible "Gods and faiths": the Keilan-Catholic faith in mixed families, Our Lady of the Ash, forced
  baptism by law. Mainland brief: the mainland gods, the Rosary brotherhood, and the gods kept indoors.
- **The kaisola, names and the dead:** [the first night](../LISUNA-FIRST-NIGHT.md) · [Lisuna's days](../LISUNA-DAYS.md)
  · [the Ralena flashback](../plans/RALENA-FLASHBACK.md).
- **Food and the hunt:** [cooking](../COOKING.md) · [open-days sources: the hunt](../plans/OPEN-DAYS-SOURCES.md).
  Code: [the hunt](../../source/main/055zzzy-open-hunt.js) and the body model `055zzzx`.

## Looks and dress

- **Appearance:** [why peoples look different](../research/peoples-appearance.md) ·
  [peoples' looks](../../source/main/055k-peoples-looks.js).
- **Clothing: start with [the clothing brief](../CLOTHING.md)** (rules, pictures, who wears what, what drifted). Behind it:
  - each people's clothing tables in the Mainland Peoples brief;
  - mixed children "dressed by the household that raises them";
  - island wear: [islandwear v117](../../source/main/032-cinema-v117-ships-sets-actors-acted-cutscenes-an.js);
  - Lisuna's outfits: [Characters](characters.md).

## How people see each other: memory, approval and witnesses

- **Lisuna's people:**
  - the three-axis view (warmth, trust, respect), saved as `prep16.people16`:
    [ISLAND-PEOPLE design](../plans/ISLAND-PEOPLE.md);
  - the hunt's view changes: `HH.openHunt16.view`.
- **Losing herself, and her people watching:** [LISUNA-UNRAVELING](../plans/LISUNA-UNRAVELING.md). It covers:
  - the points of no return (a grave betrayal; killing her own people);
  - only Ralena seeing her the same;
  - Ralena's escalating confrontations, and the hidden threshold where she gives up;
  - the Eagle Eye colours following what she does (animals and kin);
  - the Mateo route and the heir.
- **The late story** (Jessie by voice, 21 Dec, not built): [LATE-STORY-ROUTES](../plans/LATE-STORY-ROUTES.md). It covers
  the new chapter between the arrival and the heir's time, the route with the Castilians (opt-in), the resistance
  route, Mateo's mission to take Lisuna, and what the heir sees in her.
- **Memory and witnesses** are shared systems: `event71`, `remember68`, `campaignPerson70`. Hook into them; never build
  a parallel one.

## The heir's time and the generations

- **Canon:** the Game Bible's heir sections:
  - "Starting in the heir's time";
  - "Far settlements";
  - how the tongues were lost or blended (119.3).
- **The heir's mother:** the Dark Path heir can be Keistila, with "a Keilan mother, married him by her own choice". The
  menu is in [041](../../source/main/041-outlaw-v119-1.js).
- **The forced wife:** she becomes the heir's mother, untied and widowed
  ([036](../../source/main/036-home-arrival-v118-6.js)).
- **Jessie, 21 Dec:** the heir can be Lisuna's, with Mateo or with someone else; a Lisuna and Mateo child introduces the
  Keistila; the heir reads her state and learns the truth from others; a willing convert's child is the most
  prejudiced. Details and open points: [LATE-STORY-ROUTES §4](../plans/LATE-STORY-ROUTES.md).

## Gaps (no source found yet, or not decided)

- **The Keistila spelling:** Keistila (Bible) or Keistela (Jessie, 21 Dec).
- **Lisuna and the heir:** whether Lisuna is the named Keilan mother of the Keistila heir on the Mateo route. Asked
  21 Dec.
- **The late routes:** the middle chapter's name; whether resistance wins, half-wins or delays; how Mateo's mission to
  take her fits each route ([LATE-STORY-ROUTES §5](../plans/LATE-STORY-ROUTES.md)).
- **Wider sources:** no Canary-specific source is cited here yet for Keilan burial or grief rites beyond the briefs. Any
  new research goes in a topic doc and is linked from this page.
