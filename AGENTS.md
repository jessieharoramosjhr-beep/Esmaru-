# Instructions for every agent working on Esmaru

Read and follow [`CLAUDE.md`](CLAUDE.md). It is the standard for all work in this repository, whoever does it: Claude,
Codex or any other agent.

## Keep the unfinished work sheet current

1. **Before starting**, open the [unfinished work sheet](docs/unfinished-work.md). If the work is on a place (its ground, paths, plants, light), claim that part on [the map of the island](docs/place-map/README.md) too, and keep to it. Check the latest shared copy and active claims. Claim the task ID or add a missing task with the next unused ID. Record your owner name, work branch or PR, UTC time and first step. Push the claim so others can find it. The caves under that part belong to it as well, with their animals and plants, each researched first (Jessie, 31 Dec 2026): [which caves lie under which part](docs/place-map/README.md#the-caves-under-each-part).
2. **Update the sheet while you work.** Update your row after each meaningful step, test run (including failures), blocker or change of direction. Record the last working state, what changed, tests passed or failed, anything untested and the exact next step. Link the detailed handoff and latest pushed commit or PR. Commit and push these updates at each checkpoint, even when the feature is unfinished. Never wait for the end of the session. **At least every 5 minutes while you work** (Jessie, 27 Dec 2026): the row carries the time, what is done, what is running and what comes next.
3. **Before pausing, handing off or reaching a context limit**, save and push a final checkpoint on the work branch. Mark the task Paused, Blocked or Review, record any uncommitted work or push failure and release your claim when you stop. Leave enough detail for another agent to resume without the chat.
4. **When finished**, verify the result on its intended branch, link the evidence and move the row to the completion log. Distinguish side-branch work from what is live on main. Preserve other agents’ edits and the existing release rules.
5. **Before each push to main, go through the whole sheet** (Jessie, 28 Dec 2026). If your change touches another task, by its file, its look or its tests, add a short note to that task’s row: what changed, where, and what to watch. If your work finished a task, take it off and log it. To see which unmerged branches collide with yours: `git merge-tree --write-tree --name-only HEAD origin/BRANCH`.
6. **Unfinished: on `main`, not in the game. Finished: into the game** (Jessie, 1 Jan 2027: "if it's unfinished, to push to main, just so that other agents can see, but not to the actual game", and "if it's finished, push it to the actual game"). Whatever is in `source/main/` or `game/` on `main` is live within minutes. Code that is not finished goes to [`source/unfinished/`](source/unfinished/README.md) and is pushed to `main` from there, every five minutes, so that the others can see it; `python3 build.py --unfinished NAME.js` and `UNFINISHED=NAME.js` for the studio put it in for you alone. Finished and tested, move it to `source/main/` and push.

On branches missing the sheet, use [the shared documentation branch](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/docs/agent-workboard/docs/unfinished-work.md). Until the sheet lands on main, keep shared claims and progress there. After it lands, use the latest main copy and surface work-branch updates through linked PRs. Keep gameplay changes on their own branch.

## Find the right files first

Start at [the production library](docs/production/README.md), [complete file inventory](docs/production/inventory/README.md), and [branch map](docs/production/BRANCHES.md). They distinguish editable assets, runtime exports, scripts and mocap, tools, and QA. Before adding an asset, locate its canonical owner and existing pipeline. Follow the filing rules in the production library. Update the relevant production guide and regenerate the inventory with `python3 tools/catalog-repo.py` after staging new or renamed files. Do not treat the index itself as a second source of truth.

## Required for every agent

Keep a live handoff in `docs/` for the task. Update it as you work and include it in each checkpoint.
As soon as a coherent piece is finished, commit your own files and push the current work branch.
Do not wait until the end of the session. Follow the checkpoint and handoff rule in CLAUDE.md.
For the Lisuna opening, continue from [LISUNA-HANDOFF.md](docs/LISUNA-HANDOFF.md).

In short:
- **Research first,** with sources written into `docs/` and tagged [S] (sourced) or [G] (a game inference).
- **As you do more research, update the documents and all the briefs it touches** (Jessie, 27 Dec 2026), as you find it and not at the end. Correct older pages that it proves wrong.
- **Build into the one connected island system,** not as separate features: the weather and the Canary year, the field,
  the body model, sickness, the dead, memory and approval.
- **Make each system show in all four places:** gameplay, animation (pose layers and Jessie's mocap), dialogue, and sound
  and look.
- **Use the studio, the game's own photo and scene tool, for everything that has to be seen: [how to use it](docs/STUDIO-GUIDE.md)** (Jessie, 30 Dec 2026: "it's gonna be an essential tool that is gonna be used to create, make the game, catch photos, all of that").
  Look at what you built with `tools/photo/shoot.cjs`; send Jessie before and after pictures; make new poses and scenes in it. **A bug: never ask for it to be made again.** Open the moment file with `node tools/photo/moment.cjs FILE`, and keep moments in your own tests with `tools/photo/keep-moment.cjs`.
- **Do not start the studio again after a change, and do not build to look at one** (Jessie, 31 Dec 2026: "cutting that out so updates show straight away would be the biggest win"). The open studio runs from `source/` and lays every change in within a second: [Changes show at once](docs/LIVE-CHANGES.md).
  Look at one thing alone in every light with `tools/photo/workbench.cjs`, at a view in every light, weather and on a phone with `tools/photo/sheet.cjs`, and at what floats, gapes or is walked through with `tools/photo/check-place.cjs`.
- **What was tapped and flagged in the game stands under "Seen in the game"** on [the work sheet](docs/unfinished-work.md). At the start of a task run `node tools/photo/flags.cjs`, take what belongs to your part, and take it off when it is done.
- **Every pose made in the studio goes into its library** (Jessie, 30 Dec 2026: "each time they use this tool to save the poses that they do in the library"). The studio is the developers' photo mode
  (`HH.photo16`, [guide](docs/PHOTO-MODE.md)): pictures, videos and new scenes with the game's own people. It files the poses in `game/studio/library.json` by itself; name each one, commit the file, and look there before you make a new pose.
- **Grow the languages while you write** (Jessie, 27 Dec 2026: "As you write the scripts for the mainland people, make sure to like develop their languages as you do that").
  Every language has a dictionary in `docs/languages/` and a checker, `node tools/tongues/check.cjs` ([guide](docs/LANGUAGE-CHECKERS.md)). New words wait for Jessie's yes.
- **Treat the world as mortal and serious.** Handle history (the Keilan, the enslaved, the conquest) with care.
- **Keep Jessie's frame rules:**
  - capped pixel ratio and the resolution scaler;
  - no allocations in loops;
  - culling;
  - a fixed logic step;
  - light phone passes;
  - cheap illusions over heavy work.
- **Before you write anything that runs in play, read [Performance mistakes we made](docs/PERFORMANCE-MISTAKES.md)** and answer its ten questions. **Each performance bug you fix goes in there the same hour,** with how to prevent it
  (Jessie, 28 Dec 2026: "As you fix performance bugs write notes for the agents on how to prevent these mistakes again"). How the parts work: [PERFORMANCE.md](docs/PERFORMANCE.md).
- **Test as you play on the virtual Xbox controller,** with checks, screenshots in `qa/`, no page errors, and one heavy
  browser test at a time.
- **Keep model identifiers out of the repo.** Old saves must keep loading.
- **Update the briefs too** (Jessie, 22 Dec: "Any work that you're doing needs to be updated in all of the briefs").
  Read `docs/briefs/` before a change, and when work lands add a dated leading page to every brief it touches with
  `tools/briefs/lead_page.py` (see its header and `docs/briefs/README.txt`).

## Controller standard

Use the current layout in [CONTROLLER.md](docs/CONTROLLER.md) and the shared mapping in `055zzz1-body-controls.js` for both protagonists. The controller slots used inside older combat code differ from the physical buttons. Use `bnP` for physical button labels and `bn` only for logical actions. Y interacts, A jumps or confirms, B crouches or backs out, X kicks, RT strikes and LT guards. Preserve the dedicated scene prompts and menus. Test short taps, holds and release with the virtual Xbox controller.

## Script and asset library

Keep Jessie’s supplied Esmaru story documents, character sources and authored review material organized on the `script` branch under `docs/scripts/`. Follow its README, group by character and story day, preserve originals, and link the recording sheets, game sources, art, QA and handoff. Update the catalog after staging new files. Keep runtime assets at their existing game paths and pushes of playable checkpoints on the active side branch. Never replace another agent’s changes to the library.
