# Changes show at once: the live studio

Jessie, 31 Dec 2026: "the tool takes nearly a minute to reopen after every change, so cutting that out so updates show straight away would be the biggest win."

For everybody who changes the game's code. The studio of an agent (`tools/photo/shoot.cjs --open`) now runs straight from the files in `source/`. Change a file, take the next picture: the change is in it. No build, no new start. The laying in takes a third of a second to a second; before, every change cost a build and a new opening, about a minute.

## How to use it

```bash
node tools/photo/shoot.cjs --open 8917                    # once, about a minute; leave it open (in the background)
node tools/photo/shoot.cjs a.json --to 8917 -n 2          # a picture
#   ... change source/main/055zzz6za-strand-hair.js ...
node tools/photo/shoot.cjs a.json --to 8917 -n 2          # says "laid in STRAND16 > program (542 ms)", and the picture has it
node tools/photo/workbench.cjs "table" --to 8917 --light side --watch     # one thing alone, a new picture after every change
node tools/photo/shoot.cjs --live 8917                    # lay in what is changed and say so, without a picture
node tools/photo/shoot.cjs --anew 8917                    # start again by hand (keeps the shot)
LIVE=0 node tools/photo/shoot.cjs --open 8917             # the built game instead, as it is in game/
UNFINISHED=NAME.js node tools/photo/shoot.cjs --open 8917 # with a file of source/unfinished/ (or several, with commas, or: all)
```

Every request looks at the files first (`--to`, `--ev`, `--page`, `--js`, the workbench, the sheet). What it did stands above the answer:

- **"laid in ..."** the change runs.
- **"a mistake in it, left out for now: ..."** the file does not parse. The game goes on with the old one; put it right and ask again.
- **"needs a new start: ..."** this kind of change cannot be laid into a running game. The studio starts again **by itself** and opens the last shot (about a minute).
- **"kept by somebody who does not let go"** an old function is held somewhere nobody can look into. Mostly harmless; if the picture does not change, `--anew`.

**The built game is still what ships.** Before a push: `python3 build.py`, and the tests run on `game/`.

## What can be laid in

| Change | What happens |
|---|---|
| Inside a function | the new one takes the place of the old one everywhere it is held: names, objects, hooks, listeners, clocks, buttons |
| A value (`const SPEED = 3`), a table, a list | set anew; what was worked out from it in the same room is worked out again. A table keeps being the same thing, so whoever holds it sees the new contents |
| A shader | the programs made from that text are made again, the next time they are needed |
| The shader of the ground and the sea (`progT`: `G119GLSL` in 038, `SEA16_GLSL`, `SHORE16_...`) | linked again in the running game, about 2 s ("the ground and the sea linked again"); until 31 Dec 2026 this was a new start of a minute |
| A model of a plant, a stone, a small thing (`ib82Def`) | the models of that file are built again |
| A hook (`HH.on(..., { id })`) | the old one is taken out, the new one put in. Taken out of the file: taken out of the game |
| A new function, a new name, a new line at the level of a module | made, run once |
| A new file | run once, behind the others |

**A new start is needed for:** a class, a changed line that has already done its work (it called something once, at the start), how a module is made (its first and last line), a file taken away, `game/index.html`. The studio notices all of these.

**Not seen until something is made again:** what was baked from the old code and kept, a house's walls, a piece of ground (`rebuild` it, or go to another place and back), a picture drawn once into a texture.

## How it works

- `tools/live/parts.cjs` takes every file apart (with acorn): statements, functions, and rooms, the insides of the modules. In what is handed to the page every outer function has a number and every room has a door, all on the lines where they stood, so that a line number in an error is the line in `source/`.
- `tools/live/live.cjs` compares the old and the new text of a changed file and says what has to be done.
- `tools/live/page.js` does it in the page.
- Errors, and "What is this?" in the studio, name the file in `source/` and the line.

Nothing of this is in the game: `build.py` does not know it, players never get it. Test: `node tests/live-changes.cjs`.

## Mistakes we made

- **Chrome's own live edit is gone** (`Debugger.setScriptSource`; the Chrome of our containers says it does not know it). So the parts are laid in by our own code.
- **A row of names is one line** (`const A = .., B = .., M = {}`). With one more name in it, the whole row was made again, and the module's own object with it: everybody else kept the old one. Now each name in a row is compared by itself.
- **A shader in the graphics chip is not the shader in the file.** The game and the studio add lines to it on the way. A program is therefore known by most of its old sentences, not by all, and a taught program remembers which one it was made from (`of16`, 03-light.js).
- **`return{...}` at the start of a line** became one word with what was put before it. What is put in brings its own spaces.
- **A name that came later was not known in the rooms inside.** A new function of a module, used in a block that was there before, was "not defined": the block had been opened when the name was not there yet. New names are now handed in to the older rooms that use them.
- **A module's table was written anew as a whole** when one entry in it had changed, and what the module had hung on to it further down (`M.room = ...`) was gone. Now only the entries that read differently are written.
