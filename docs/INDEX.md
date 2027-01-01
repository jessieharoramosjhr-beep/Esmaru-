# Esmaru creative and development library

**Read this first, then the relevant living brief, its linked primary sources, and the current branch handoff.** Do not rely on filenames or keyword search alone.

## Current living briefs

- [Game Bible](briefs/current/GAME-BIBLE.md): premise, canon, world, protagonists, major mechanics, lore and generation arc.
- [Story and scripts](briefs/current/STORY-SCRIPT.md): current sequence, POV, dialogue sources, branches, open writing spaces.
- [Language](briefs/current/LANGUAGE-BRIEF.md): all tongues, grammar, voice, validation and where approved words live.
- [Art and animation](briefs/current/ART-BRIEF.md): visual identity, characters, references, model provenance, performance and QA.
- [Cultures and peoples](briefs/current/PEOPLES-BRIEF.md): cultural reference, power, faith, diaspora, language and historical limits.
- [Gameplay and controls](briefs/current/GAMEPLAY-BRIEF.md): connected systems, rules, controller, testing.
- [Music and sound](briefs/current/AUDIO-BRIEF.md): cultural direction, recorded assets, licensing, voice, playback evidence.
- [World and research](briefs/current/WORLD-RESEARCH-BRIEF.md): island geography, flora, fauna, seasons, mortality, historical evidence.
- [Development and handoffs](briefs/current/DEVELOPMENT-BRIEF.md): current branch, source map, known work and verification.
- [Decisions and conflicts](briefs/current/DECISIONS.md): dated overrides, not-yet-built decisions and questions not to guess.

## Current production workflow (main)

- [Production library](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/production/README.md) and [unfinished work / active claims](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/unfinished-work.md#active-claims): recheck before starting; use the current branch's handoff.
- [Studio guide](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/STUDIO-GUIDE.md): the shared in-game visual review, same-view before/after shots, named pose library, scene staging and saved bug moments. [Edit an existing scene](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/EDIT-A-SCENE.md) covers reversible scene overlays; [Photo and replay reference](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/PHOTO-MODE.md) distinguishes developer Studio from player Photo mode.
- [Place claims map](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/place-map/README.md): coordinate terrain, paths, plants, houses and lighting before changing a place; character, mission and camera work keeps its own claim. [Place pass checklist](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/PLACE-PASS.md) and [village handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/VILLAGE-PASS-HANDOFF.md) cover shared assets, physics, weather and matching before/after views.

- [unfinished source guide](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/source/unfinished/README.md): since 1 Jan, shared unfinished code/assets on main in `source/unfinished/` are excluded from the standard player build; finished, tested changes enter the release. Follow [current main agent instructions](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/AGENTS.md); do not merge the organization snapshot merely to refresh it.
- [Live Changes](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/LIVE-CHANGES.md): leave the agent Studio open and preview compatible source edits without rebuilding; use the object workbench, light/weather sheet and place checker. The built game still needs separate tests.
- [caves by map part](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/place-map/README.md#the-caves-under-each-part): surface and cave claims are coordinated; use the shared round-house recipe, rock/water/light and population-aware asset systems. Northwest river row 101 was merged and published on 1 Jan; see [River handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/NW-RIVER.md) and [48-view survey and movement records](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/qa/nw-river/walk/README.md).

## Original reference library

[Briefs and their searchable text companions](briefs/README.md). The supplied Word/PDF documents are updated only with new release sections; each has a regenerated searchable text with its SHA-256. Earlier release notes are history, not the current version of every system.

## Topic folders

- [Character concepts](concepts/README.md), [island art and expansion](island/README.md), [research](research/README.md), [animals](animals/README.md), [plans](plans/README.md), [external references](reference/README.md).
- [All documentation](catalog/docs.md), [story data](../game/story/README.md), [source](../source/main/INDEX.md), [full catalog](catalog/README.md).
- [Handoffs and previous releases](handoffs/README.md).

## Keeping this library useful

New work starts in the appropriate living brief and updates the detailed topic source, not a new unindexed report. A design change must identify the exact author decision, whose knowledge it affects, which systems it changes, and whether it is only proposed or implemented/tested. Add or update the story/character/language/art links as needed. Do not paste the same canon into multiple authorities without marking the primary location.

Existing detailed filenames stay in place because source comments, tests, build tools and ongoing branches reference them. Each is assigned an explicit topic and maintainership rule. New files belong inside the appropriate topic folder and must be linked from the living brief. Never guess a missing file; record the gap in the relevant brief or handoff.
