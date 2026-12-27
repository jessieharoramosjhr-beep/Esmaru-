# Engineering and build

[Production library](README.md)

## Canonical code, generated game and deployment

- [source/main](../../source/main)
- [source/main/INDEX.md](../../source/main/INDEX.md)
- [source](../../source)
- [source/soundtrack](../../source/soundtrack)
- [game](../../game)
- [game/index.html](../../game/index.html)
- [game/hollow-hearth.js](../../game/hollow-hearth.js)
- [game/sw.js](../../game/sw.js)
- [build.py](../../build.py)
- [.github/workflows/pages.yml](../../.github/workflows/pages.yml)
- [check-assemblies.cjs](../../check-assemblies.cjs)

## Tool pipelines and language

- [tools](../../tools)
- [tools/README.md](../../tools/README.md)
- [tools/mocap](../../tools/mocap)
- [tools/lisuna](../../tools/lisuna)
- [tools/astc](../../tools/astc)
- [tools/creator](../../tools/creator): givers, parts, photo tiles for the heirs' creator
- [tools/meshy-body](../../tools/meshy-body)
- [tools/keilan](../../tools/keilan)
- [docs/KEILAN-CHECKER.md](../../docs/KEILAN-CHECKER.md)
- [docs/KEILAN-DICTIONARY.md](../../docs/KEILAN-DICTIONARY.md)

From repo root with esbuild on PATH or ESBUILD set:

```sh
python3 build.py
node --check game/hollow-hearth.js
node check-assemblies.cjs
```

Keep ordered source/main files in their existing load order; some standalone modules live directly in game/. Do not edit generated bundles in place. Keep service worker, asset URLs, and tests in step.

## Update the file inventory

After staging new or changed files:

```sh
python3 tools/catalog-repo.py
git add docs/production/inventory/
python3 tools/catalog-repo.py --check
```

The generator works from the Git index and excludes its own generated inventory directory. [Agent standards](../../AGENTS.md) · [Branch map](BRANCHES.md).
