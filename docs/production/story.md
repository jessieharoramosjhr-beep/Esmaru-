# Screenplays, story and cinematics

[Production library](README.md) · [Voice](audio.md) · [Animation](animation.md) · [People & culture](people-and-culture.md)

**The whole story in one book:** [the Main Script](../../docs/scripts/main-script/) ([PDF](../../docs/scripts/main-script/Esmaru_Main_Script.pdf), [Word](../../docs/scripts/main-script/Esmaru_Main_Script.docx)): every script in playing order with page numbers and contents, the unfinished scripts and the later concepts in parts of their own. It is made from the scripts; edit those, not the book.

**Canonical source for supplied drafts:** [script branch / story library](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts). Keep originals, readable dialogue, and recording material together there. The user-facing canon and implementation handoffs below are disjoint from raw scripts; do not overwrite a screenplay with a game's generated output.

| Story / scene | Script / story notes | Game implementation / evidence |
|---|---|---|
| Lisuna Day 1 / birthday, supper and Ralena | [opening](../../docs/LISUNA-OPENING.md) · [first night](../../docs/LISUNA-FIRST-NIGHT.md) · [Ralena flashback plan](../../docs/plans/RALENA-FLASHBACK.md) | [055zzzk-birthday.js](../../source/main/055zzzk-birthday.js) · [055zzzl-ralena-memory.js](../../source/main/055zzzl-ralena-memory.js) · [ralena-memory.cjs](../../tests/ralena-memory.cjs) · [voice takes](../../game/audio/voice/ralena-ptsd) |
| Day 2 · The Sisters | [screenplay, recording sheet and original DOCX](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts/lisuna/day-02/the-sisters) · [scene handoff](../../docs/THE-SISTERS.md) | [055zzzm-sisters-wood.js](../../source/main/055zzzm-sisters-wood.js) · [055zzzn-wood-performance.js](../../source/main/055zzzn-wood-performance.js) · [frames](../../qa/sisters-wood) · [sisters-wood-play.cjs](../../tests/sisters-wood-play.cjs) |
| Day 2 · The Trade | [screenplay and dialogue sheet](../../docs/scripts/lisuna/day-02/the-trade/) · [design reference](../../docs/reference/trade-ui-codex.png) · [why a sale counts](../../docs/plans/LISUNA-UNRAVELING.md) | [055zzzzd-trade.js](../../source/main/055zzzzd-trade.js) · [055zzzy-open-hunt.js](../../source/main/055zzzy-open-hunt.js) · [055zzzzc-unravel.js](../../source/main/055zzzzc-unravel.js) · `PART=unravel` in [lisuna-cinema-play.cjs](../../tests/lisuna-cinema-play.cjs) |
| Day 3 · First encounter | [first encounter](../../docs/FIRST-ENCOUNTER.md) · [performance notes](../../docs/ENCOUNTER-MOTION.md) | [055zzzg-first-encounter.js](../../source/main/055zzzg-first-encounter.js) · [first-encounter.cjs](../../tests/first-encounter.cjs) |
| Open days and ship | [live opening handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/first-light-landing/docs/LISUNA-OPEN-HANDOFF.md) · [day structure](../../docs/LISUNA-DAYS.md) | [open days source](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/first-light-landing/source/main/055zzzp-open-days.js) · [open days test](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/first-light-landing/tests/open-days.cjs) |
| Álvaro / two sisters routes | [captivity and survival research](../../docs/research/captivity-and-survival.md) · [two sisters research](../../docs/research/two-sisters.md) · [first encounter story](../../docs/FIRST-ENCOUNTER.md) | [055l-two-women.js](../../source/main/055l-two-women.js) · [055m-sisters-story.js](../../source/main/055m-sisters-story.js) · [055n-sisters-home.js](../../source/main/055n-sisters-home.js) · [sisters-story.cjs](../../tests/sisters-story.cjs) |

## Day 2 · The Trade (21 Dec)

Lisuna carries a kill down from the high slope, and three doors are open:
- **Home:** her mother and Willa cut it for the hearths.
- **Dara's hearth:** a Keilan barter for cord, around them.
- **The Castilians' landing:** Diego haggles in coin or a knife.

Any sale counts against her, whoever buys; the island is not hers to sell. Sharing is their own system. On the third
morning her people say what they saw.

The landing is where the crew keep Hesa and Tavi (The Sisters). The scene branches on what happened in the woods: Tavi
warns her off if Lisuna listened; she hates her if Lisuna grabbed Hesa, and spoils the sale out of spite. If Tavi
denied knowing her, one word gives Tavi away. If Lisuna left them and they ran, the crew offer coin to find them.
Tavi keeps what she sees for the day she meets Ralena. Script: [the-trade](../../docs/scripts/lisuna/day-02/the-trade/), written like
[The Sisters](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts/lisuna/day-02/the-sisters).

## Runtime story data

- [cast.json](../../game/story/cast.json)
- [originals-m1.json](../../game/story/dialogue/originals-m1.json)
- [hostages-v115.json](../../game/story/quests/hostages-v115.json)
- [quests-v115.json](../../game/story/quests/quests-v115.json)
- [dark-path-intro.json](../../game/story/scenes/dark-path-intro.json)

## Story handoffs / language

- [LISUNA.md](../../docs/LISUNA.md)
- [LISUNA-HANDOFF.md](../../docs/LISUNA-HANDOFF.md)
- [LISUNA-OPEN-HANDOFF.md](../../docs/LISUNA-OPEN-HANDOFF.md)
- [LISUNA-MISSION-PASS.md](../../docs/LISUNA-MISSION-PASS.md)
- [LISUNA-PLAN.md](../../docs/LISUNA-PLAN.md)
- [LISUNA-VOICE-LINES-HANDOFF.md](../../docs/LISUNA-VOICE-LINES-HANDOFF.md)
- [MISSION-CRAFT.md](../../docs/MISSION-CRAFT.md)
- [THE-WEIGHT-OF-A-NAME.md](../../docs/THE-WEIGHT-OF-A-NAME.md)
- [MATEO.md](../../docs/MATEO.md): Mateo's bible
- [LISUNA-UNRAVELING.md](../../docs/plans/LISUNA-UNRAVELING.md): Lisuna losing herself; Ralena; the eye's colours
- [LATE-STORY-ROUTES.md](../../docs/plans/LATE-STORY-ROUTES.md): the middle chapter, the two late routes, the heir
- [KEILAN-DICTIONARY.md](../../docs/KEILAN-DICTIONARY.md)
- [KEILAN-CHECKER.md](../../docs/KEILAN-CHECKER.md)
- [CAVE-DIALOGUE.md](../../docs/CAVE-DIALOGUE.md)

## Briefs and cinematics

[Living story script](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/docs/repository-organization/docs/briefs/current/STORY-SCRIPT.md) · [Game Bible](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/docs/repository-organization/docs/briefs/current/GAME-BIBLE.md) · [original briefs](../../docs/briefs) · [cinematic emotion](../../docs/CINEMATIC-EMOTION.md) · [opening images](../../game/images/opening) · [lisuna-opening.mp4](../../game/lisuna-opening.mp4) · [alvaro-opening.mp4](../../game/alvaro-opening.mp4). Read actual handoffs before relying on older briefs or historical snapshots. [Branch map](BRANCHES.md).
