# Lisuna: the plan

**Maintenance — [Story Script](briefs/current/STORY-SCRIPT.md), [Game Bible](briefs/current/GAME-BIBLE.md).** Mark outdated milestones against current handoff; do not treat an old next-step as an unfinished fact. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

Lisuna is a main character. The Story starts with her, and she gets as much attention as Álvaro (Mateo Arnal). This
file is the roadmap, kept current. The research behind it is in `docs/LISUNA.md`. Codex's chapter drafts are in
`LISUNA-OPENING.md`, `LISUNA-FIRST-NIGHT.md` and `THE-WEIGHT-OF-A-NAME.md`.

**Canon from Jessie (17 Dec 2026):**
- Lisuna never met her father. See LISUNA.md for the difference between the facts and what she believes.
- Ralena is Mira Vale (50, keeper of names, keeper of the Reed House, one of the two interpreters at first contact).
- Lisuna is her daughter.

## Done

| Part | Module | Test |
| --- | --- | --- |
| The opening film, then her night as a text chapter: bread, the knocks, the surf crossing, the warning | `055zzz4`, `055zzz6` (Codex) | `lisuna-night.cjs`, `wild-arrivals.cjs` |
| Shore cameo: she watches Mateo from the path and runs when seen | `055zzz5` (Codex) | `lisuna-shore.cjs` |
| Her warning changes Mira's first words at first contact | `055h` (Codex) | `story.cjs` |
| Her body on the game's own skeleton, every native pose, 1.60 m (ULPGC stature [S]) | `055zzz7`, `tools/lisuna/bind_native.py` | `lisuna-body.cjs` |
| She lives in the Reed House as Mira's daughter, one of the Originals; old saves gain her | `055zzz8` | `lisuna-life.cjs` |
| Her Keilan lines, spoken on cause (first meeting, the ship, tonight, the Pale, her mother's ground, grief), remembered | `055zzz9` | `lisuna-life.cjs` |

## Next

1. **Her own talk panel:** Y on her still opens the shared Originals' panel (the hearth welcome). Give her own answers,
   changed by what she saw on the landing, her mother's fate and how Mateo treats the households.
2. **First contact:** she stands with her mother and reacts to each of Mateo's answers.
3. **Her night, played in the 3D world** (plan section 3):
   - supper at the Reed House;
   - the two knocks, heard where they come from;
   - the ravine and Aulinai;
   - the surf crossing in the lulls between waves;
   - the sail;
   - the warning;
   - then the dawn handoff to Mateo.
   - Codex's text chapter stays as the fallback.
   - **How it hooks in [G]:** shore18's `begin` (052) has already chosen the beach, the route up to the well and the
     crew's beds. Before the crew lands:
     - hide the crew and the canoe, and set the sky to dusk;
     - make the player body Lisuna (`FAM.dna` gets her castId, so 055zzz7 draws her);
     - put her at the Reed House door;
     - play the beats as world objectives on the real route;
     - at dawn, restore Mateo, write her result into `shore18.lisuna`, and the landing goes on as now.
4. **Later chapters:**
   - the spring and the teaching tablets;
   - the story switching between Mateo and Lisuna at nightfall;
   - Lisuna as the witness at the latch on the fence.

## Gaps (for Jessie)

- **Her esen (true name):** not given anywhere.
- **Is Bram Vale family?** Her father was killed. Bram is 50, Mira's age, also "Vale", and the other interpreter. Not
  assumed either way.
- **Willa's count:** Willa says "fourteen" after Sela's death. With Lisuna in the Valle the Originals are fifteen again.
  Is Lisuna counted in Willa's fourteen (and someone else is not), or should the line change?
- **Her Keilan lines:** they need Jessie's check against the language brief.
