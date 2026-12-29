# A new character in minutes

Jessie, 28 Dec 2026: "It should be so that everything is basically customizable and so that if another agent is making a new character, it's like easy and it takes minutes."
And: "make sure that all the face models are from our models that we made for our characters in the game, just, like, interchangeable."

You write a few plain words into a small file, one command makes the person out of the parts of our own realistic people (faces, skins, eyes, hair, bodies), puts them in the game's list and takes
their picture from seven sides. No modelling. What you leave out is drawn by chance from what that people looks like, and comes out the same every time.

## The four steps
1. **Look at some people by chance** and take the number under the one that is nearest: `node tools/creator/new.cjs --mix 6 keilan f` (or `castilian m`). The sheet is `qa/people/mix.jpg`.
2. **Write the file**, `tools/creator/new/<who>.json`. Start from `tools/creator/new/example.json`.
3. **Try it:** `node tools/creator/new.cjs --look tools/creator/new/<who>.json` takes pictures and changes nothing. Look at them, change a word, try again.
4. **Make it:** the same without `--look`. Then `python3 build.py`, look at the pictures once more, and commit the file, `source/main/055zzz7za-new-person.js` and the pictures together.

In play: `NEWPERSON16.spawn('<id>', x, y, z)` puts them on the ground as a villager like any other, once. Whoever is already there is given back, so nobody is there twice.

How long (measured 28 Dec 2026 on this 4-core machine without a graphics card, two other tests running): the game is up after 18 s, then 20 to 40 s a person with seven pictures.

It needs a built game (`python3 build.py`) and Playwright. `GAME=<folder>` takes another build, `OUT=<folder>` puts the pictures elsewhere.

## The words
`node tools/creator/new.cjs --words` prints every word there is, always up to date. A word that does not exist stops the tool and prints the ones that do.

| Word | What | Example |
|---|---|---|
| `id` | small letters, dots and dashes; theirs for good | `"orig.somebody-dune"` |
| `name` | everybody has one. **New names wait for Jessie's yes** | |
| `sex`, `age`, `people` | `f` or `m`; 16 to 99; `keilan` or `castilian` | |
| `seed` | the number under a face of the `--mix` sheet; everything not said here comes from it | `12` |
| `face` | a feature from another of our people: `brows eyes nose mouth jaw chin cheeks ears forehead`, `shape` (the outline), `head` | `{ "nose": "g09", "ears": "g22" }` |
| `pull` | a feature made larger, smaller, wider: the same shapes as the creator's sliders. Two numbers: their right and left | `{ "nose.w": -20 }` |
| `skin` | words, or numbers: `depth` 100 to 1300, `tint` 0 to 100, `freckles sun moles lips tired lines marks scar`, and `mole`, the one dark mole everybody sees: 1 under the left eye, 2 the right, 3 beside the lip, 4 chin, 5 temple, 6 nose | `"brown, golden"` |
| `eyes` | a colour, two colours, or the eyes of one of our people | `"amber"`, `["brown", "hazel"]`, `"of g11"` |
| `hair` | `style`, `colour`, `sun` (bleached), `grey`; `line`: the hairline, further back + or lower -, or [all, left temple, right temple, point]; `full`: fuller + or flatter - | `{ "style": "cropped", "line": 30 }` |
| `brows`, `beard` | a hair colour or `"as the hair"`; `none stubble short full long chin lip`, with `length` | |
| `body` | from 18 on. `whole`: one of our bodies; `parts`: neck, shoulders, chest, arms, waist, belly, hips, buttocks, thighs, calves, bust, each from another; `width fat muscle` for one part; `height weight fitness shoulders bust hips arms legs starved`, 0 to 100 | `{ "whole": "b20", "parts": { "belly": "b24" } }` |
| `body.shape` | where a part sits and how it is formed, -100 to 100, 0 is as it was: `shoulders.slope`, `waist.up`, `belly.hang`, `hips.dip`, `buttocks.up`, `thighs.in`, `calves.up`, for a woman `bust.up`, `bust.apart`, `bust.hang` and more; `--words` prints all 41. A little goes a long way: 20 to 40 is what one sees on people | `{ "shape": { "shoulders.slope": -35, "belly.hang": 25 } }` |
| `voice`, `walk` | as in the creator | |

Who g01 to g37 are stands only in `tools/creator/kit.py`; the photos of each feature are in `game/characters/parts/tiles/`.

## What it keeps to
- **Always a mix.** A person the game makes is never one existing person's whole face (Jessie, 25 Dec 2026). Pick features from at least three.
- The Keilan are brown, from light brown on, never blue or grey eyed, and different from one another (Jessie, 24 Dec 2026). The tool refuses anything else.
- Any hairstyle on anybody (Jessie, 28 Dec 2026). No beard and no chosen body under 18; under 16 nobody has a made face.
- **Clothes are not chosen here:** they get an outfit of their people (Jessie, 27 Dec 2026).
- Only the Keilan and the Castilians have looks of their own to draw from. For anybody else pick the features by hand, after research, and say so in `note`.
- Mateo, Lisuna and the named cast keep their own models. Somebody who carries a scene of their own gets a model of their own (`tools/people/README.md`).

## If something is wrong
`NO <id>: ...` names the word and lists what there is. `their picture did not come` means a file of `game/characters/` is missing. A person can be made again at any time: the same `id` replaces the old line.
Code: `source/main/055zzz7za-new-person.js` (NEWPERSON16), tool: `tools/creator/new.cjs`, test: `tests/new-person.cjs`.
