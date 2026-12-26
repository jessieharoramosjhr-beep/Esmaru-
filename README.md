# Esmaru · Those Who Come Home

[**Unfinished work and agent claims**](docs/unfinished-work.md) — Find open tasks, source branches, pending decisions and the latest checkpoint for each claim.

**Start here.** Esmaru is the original survival game set on a 1400s Canary island. This repository holds both playable game files and production resources. The navigation below keeps source, exported runtime assets, original materials and evidence distinct.

- [Production library — browse by discipline](docs/production/README.md)
- [Search all tracked files](docs/production/inventory/README.md)
- [Branch map and files available only on another branch](docs/production/BRANCHES.md)
- [Storage audit / cleanup candidates](docs/production/archive.md)
- [Agent instructions](AGENTS.md) and [project standards](CLAUDE.md)

## Working branches

- `main`: reviewed game release; published by the Pages workflow.
- [gameplay/first-light-landing](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/first-light-landing/): live Lisuna/first landing work; read [the current handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/first-light-landing/docs/LISUNA-OPEN-HANDOFF.md).
- [script](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts): preserved story documents and character originals, organized by character and day.
- [docs/repository-organization](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/docs/repository-organization/docs/briefs/current): living briefs and previous documentation work.

## Play and build

Serve the `game/` directory over HTTP or HTTPS; open `game/index.html`. For development, install esbuild, run `python3 build.py` from the repository root, and run `node --check game/hollow-hearth.js`. See [engineering](docs/production/engineering.md) and [testing](docs/production/testing.md) for the exact ownership and workflow rules.

Do not edit the generated main bundle instead of the readable source, move loaded assets casually, erase saves, or overwrite another branch's work. Refer to the production library before adding a new file.
