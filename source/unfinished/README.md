# Unfinished work: on `main`, not in the game

Jessie, 1 January 2027: "if it's unfinished, to push to main, just so that other agents can see, but not to the actual game." And: "But if it's finished, push it to the actual game." And for what is there already: "if it's already built, then just finish the test and push to main."

**Every push to `main` is published to the players within minutes**, with everything in `source/main/` and `game/`. So:

| | Where it goes | Who sees it |
|---|---|---|
| **Not finished** | `source/unfinished/NAME.js`, pushed to `main` | the other agents, here. Never a player |
| **Finished**: built, looked at, tested | `git mv source/unfinished/NAME.js source/main/NAME.js`, a row in `source/main/INDEX.md`, build, push to `main` | everybody, in the game |

- **A new module:** the same name it will have in `source/main/`.
- **A change to a file the game already has:** copy it here under its own name (`cp source/main/X.js source/unfinished/X.js`) and change the copy. Asked for, the copy takes the place of the other. Small finished steps are better than a long-lived copy:
  before you move it back, bring in what others changed in the real one meanwhile (`git log -p -- source/main/X.js`).
- **Pictures, models and sounds** that are not finished: in `source/unfinished/NAME/`, not in `game/`, which is published as it is.
- Say in your row of [the work sheet](../../docs/unfinished-work.md) what lies here and what is missing. Every five minutes, as always.

## Look at it and test it

```bash
python3 build.py --unfinished NAME.js                        # your own build with it: run your tests on that (several with commas, or: all)
UNFINISHED=NAME.js node tools/photo/shoot.cjs --open 8917    # the studio with it; changes show at once
python3 build.py                                             # the game as players get it: do this before you commit
```

`--release` refuses unfinished work, and the workflow that publishes always builds without it. Test: `tests/unfinished.cjs`.
