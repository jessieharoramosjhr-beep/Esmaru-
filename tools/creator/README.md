# The givers: what the faces of the heirs' creator are cut from

**A new person for the game?** That takes minutes and none of this: [a new character](../../docs/NEW-CHARACTER.md), `node tools/creator/new.cjs`. This page is about the parts such people are made of.

Jessie, 25 Dec 2026: "never gives anyone a full character model but instead a random mix of features, have the features like eyes, nose,
mouth, jaw (with photos) that the character can pick and adjust using that of our existing models". And: "photos of like the eyes, of the
different noses, of like the jaw lines, of the face shapes, head shapes, all of that".

These tools turn our people (tools/people, tools/hair) into `game/characters/parts/`: features as moves of one shared head, skins and hair that
belong to nobody. The game's side is `source/main/055zzz7f` (points), `055zzz7g` (picture). Research and choices: `docs/HEIR-CREATOR.md`.

## Rules
- **Who is who stays in `kit.py`.** In the game's folder there are only numbers, g01 and on. No name in a file, a picture or a save.
- **The order of the givers never changes and nobody is taken out:** the numbers are in people's saves. New ones go at the end.
- Givers are made again at 25 (`twins.py`): an heir of eighteen gets the bone, not the years. Their models themselves are not touched.
- Every tool can simply be run again, and must be when a face, a hairstyle or a skin has changed.

## Order
Python with numpy, scipy, Pillow and bpy, the same as tools/people. `W` is a work folder, `CAST_MORE=<folder>` brings cast files that are not in this
checkout yet. `<lisuna>`, `<template>`, `<template-bare>`, `<dumps>`, `<heads>`, `<grooms>`: see tools/people/README or the heads of its scripts.

| | makes | seconds |
|---|---|---|
| `twins.py <template-bare> <dumps> W all` | `W/gNN.npz`, `W/nobody*.npz` | 4 each |
| `parts.py <template-bare> W game/characters/people` | `parts.json`, `parts.bin` | 20 |
| `bare.py <lisuna> W s1 s2` | `skin-, bend-, body-, hold-sN` | 75 each |
| `bare.py <lisuna> W basis years-s1 years-s2 all` | `years-sN.jpg`, `gNN-fine.jpg`, `gNN-bend.jpg` | 100, then 2 each |
| `brows.py <lisuna> <template-bare> W all` | `gNN-brow.jpg`, `gNN-brow.bin` | 10 each |
| `roots.py <lisuna> W <heads> <dumps> <grooms>[,...] [style ...]` | `root-<style>.jpg` | 10 each |
| `beards.py paint <lisuna> W`, `beards.py grow W <dumps> <template> [id ...]` | `root-beard-<id>.jpg`, `beard-<id>.json, .bin` | 60, 30 each |
| `onebody.py ...` | `one.json`, `one.bin`: the shared body | 3 |
| **`parts.py` once more** | the lists in `parts.json` and its `mark`, which every address carries (`?v=`) | 20 |
| `check.py W` | nothing: it says what is wrong | 60 |
| `look.py W game/characters/people` | `qa/creator/twins.jpg`, `skins.jpg`: look at them | 60 |

`tiles.cjs`, `tiles-lab.js`, `plates.cjs` (photos and backdrops) come after all that.

## A new giver
1. Their model is finished in tools/people (cast file, packed files). 2. One line at the end of `GIVERS` in `kit.py`. 3. `twins.py ... gNN nobody nobody-f nobody-m`,
`parts.py`, `bare.py ... gNN`, `brows.py ... gNN`, `parts.py`, `check.py`, `look.py`, then the photos. Moving "nobody" moves every made face a little (the mean head), so after the
creator is out, add givers with `KEEP_MEAN=1`: `parts.py` then keeps the mean head it finds in `parts.bin`.
