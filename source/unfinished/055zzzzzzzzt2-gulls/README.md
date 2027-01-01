# The gulls that land and stand: what lies here, and what is missing (1 Jan 2027)

Live in the game are the flying gulls. Not live, and built:

| File | What it is |
|---|---|
| `../055zzzzzzzzt2-gulls.js` | the gulls with landing, standing, leaving; also gives its bird to the gulls of the stories |
| `../055zzzzt-the-days-after.js`, `../055zzzzzzz2-signs-down.js` | one line each: the story gulls circle as fast as a gull must to stay up |
| `gull.json`, `gull.bin`, `gull-*.jpg` here | the bird with the gap at its shoulder closed (`?v=2`), from `tools/animals/gull/gull.py` |
| `tests/gulls-standing.cjs` | the test |
| `tools/briefs/update-2027-01-01d-gulls-stand.json` | the page for the briefs, not laid in yet |

To look and test, on your own machine only:

```bash
cp source/unfinished/055zzzzzzzzt2-gulls/gull* game/characters/animals/
python3 build.py --unfinished 055zzzzzzzzt2-gulls.js,055zzzzt-the-days-after.js,055zzzzzzz2-signs-down.js
node tests/gulls-standing.cjs
```

Before you commit: `git checkout game/characters/animals` and `python3 build.py`. The live gulls load the same file names.

**Tested:** `gulls-standing` all pass on island 905357006. **Open:** `smooth-frame` (stopped halfway), `turnstones`, `true-light` on that build; the ledge scene (`two-steps-out`) not played with the new birds; `PART=signs node tests/last-line.cjs` again: the Eagle Eye didn't open in the one run, the loading picture still lay over the scene. A real phone: not measured.
**To finish:** run those, move the three files over those in `source/main/`, the bird into `game/characters/animals/`, the test over `tests/gulls.cjs`, one row in `INDEX.md`, lay in the brief page, build, push.
