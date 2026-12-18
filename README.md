# Esmaru: Those Who Come Home

Esmaru is a narrative survival and settlement game set on a fictional fifteenth-century Atlantic island. The repository contains the playable game, author-approved design, research, art/audio references and implementation history.

## Start here

- [Creative and development library](docs/INDEX.md) — the required entry point for agents.
- [Current living briefs](docs/briefs/current/README.md) — Game Bible, language, story, art, culture, gameplay, music and development.
- [Current decisions](docs/briefs/current/DECISIONS.md) — dated author decisions, implementation status and unresolved questions.
- [Repository instructions](AGENTS.md) and [work standards](CLAUDE.md).
- [Full file catalog](docs/catalog/README.md) — paths and maintenance guidance.
- [Lisuna / first landing handoff](docs/LISUNA-HANDOFF.md).

## Build

Readable gameplay source is in [source/main](source/main/INDEX.md). Follow the repository instructions, then run python3 build.py with esbuild available; serve game/ over HTTP and open its current index.html. Do not edit generated gameplay bundles directly. Use the appropriate controller test and record the result in the task handoff.

The original briefs and release handoffs remain historical evidence. The latest author decisions and living briefs govern current work. This repository reorganization does not change the game.
