# Instructions for every agent working on Esmaru

[**Unfinished work and agent claims**](docs/unfinished-work.md) — Check for existing claims before starting. Update your task and link the detailed handoff at each checkpoint.

Read and follow [`CLAUDE.md`](CLAUDE.md). It is the standard for all work in this repository, whoever does it: Claude,
Codex or any other agent.

## Find the right files first

Start at [the production library](docs/production/README.md), [complete file inventory](docs/production/inventory/README.md), and [branch map](docs/production/BRANCHES.md). They distinguish editable assets, runtime exports, scripts and mocap, tools, and QA. Before adding an asset, locate its canonical owner and existing pipeline. Follow the filing rules in the production library. Update the relevant production guide and regenerate the inventory with `python3 tools/catalog-repo.py` after staging new or renamed files. Do not treat the index itself as a second source of truth.

## Required for every agent

Keep a live handoff in `docs/` for the task. Update it as you work and include it in each checkpoint.
As soon as a coherent piece is finished, commit your own files and push the current work branch.
Do not wait until the end of the session. Follow the checkpoint and handoff rule in CLAUDE.md.
For the Lisuna opening, continue from [LISUNA-HANDOFF.md](docs/LISUNA-HANDOFF.md).

In short:
- **Research first,** with sources written into `docs/` and tagged [S] (sourced) or [G] (a game inference).
- **Build into the one connected island system,** not as separate features: the weather and the Canary year, the field,
  the body model, sickness, the dead, memory and approval.
- **Make each system show in all four places:** gameplay, animation (pose layers and Jessie's mocap), dialogue, and sound
  and look.
- **Treat the world as mortal and serious.** Handle history (the Keilan, the enslaved, the conquest) with care.
- **Keep Jessie's frame rules:**
  - capped pixel ratio and the resolution scaler;
  - no allocations in loops;
  - culling;
  - a fixed logic step;
  - light phone passes;
  - cheap illusions over heavy work.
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
