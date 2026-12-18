# Instructions for every agent working on Esmaru

Read and follow [`CLAUDE.md`](CLAUDE.md). It is the standard for all work in this repository, whoever does it: Claude,
Codex or any other agent.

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


## Required creative-documentation workflow

Before changing any creative or gameplay information, read [docs/INDEX.md](docs/INDEX.md), the relevant [living brief](docs/briefs/current/README.md), [Decisions](docs/briefs/current/DECISIONS.md), and the linked primary files. Do not rely on a single search hit or old release note. Preserve source and runtime paths. Update the appropriate brief, detailed source, dated decision and active handoff together. Use [docs/AGENTS.md](docs/AGENTS.md) for maintenance rules and [file catalog](docs/catalog/README.md) for paths. New docs must have their own purpose/status/source/update instruction and be indexed; keep generated or binary files intact, with adjacent guidance. Follow the existing checkpoint/push rule.

After staging file or navigation changes, run `python3 tools/check-docs.py` and correct any catalog or link failures before committing.
