# The Hungry Men and the shepherd's pole: handoff, 26 Dec 2026

**State: paused, unfinished, on purpose.** Jessie, 26 Dec: "Wrap this up, leave it unfinished and leave instructions for the
other agents".

- **Branch:** `claude/epic-ritchie-1iyrqa`. Nothing here is on `main`. It is 75 commits behind `main` as of 26 Dec.
- **Work sheet:** not updated, because Jessie asked for this to go on the branch only. The sheet on main has no row for this work, and its D6 still
  says the mission is on hold; that is out of date. Whoever picks this up adds the row (use the next unused ID; 35 was free on 26 Dec):

```text
| 35 | The Hungry Men and the shepherd's pole (branch claude/epic-ritchie-1iyrqa, docs/HUNGRY-MEN-HANDOFF.md) | Paused | Bring over part A (the pole and her house) from a new branch off main, then fix the listed mission faults. |
```

- **Do not merge the branch wholesale.** The pole and the house (part A) are close. The mission (part B) is not safe to ship.

## What Jessie asked for

- The mission: `docs/plans/LISUNA-POISON.md` (decisions) and `docs/scripts/lisuna/open/the-hungry-men/` (script, cues H01 to H11).
  She asked for it to be **built**: "Continue, start making the mission" (24 Dec). Earlier notes that say "on hold" are out of date.
- The pole: "the camera will turn the players head in the direction of the Shepards pole, and a button that says pick up";
  "she puts it back in the same spot when she's not using, she also sleeps in that house"; "she takes it everywhere for protection".
- **Two rules she gave after this code was written, which it breaks:**
  - 24 Dec: only text on screen, no boxes; options bottom right; "Mission failed" in the middle (`055zzzzzu-only-words.js` on main).
  - 26 Dec: a caption is only what somebody says; never narrate (CLAUDE.md on main). Small thoughts of hers are allowed, see part B.

## Part A: the pole and her house

Files: `055zzzzzn-shepherds-pole.js` (POLE16, `HH.pole16.act`), `055zzzzzr-her-safe-house.js` (SAFE16), with small hooks in `031`,
`055zzzb`, `055zzzp`, `055zzzw`, `055zzzy`. `055zzzzzq-lisuna-kit.js` (KIT16) is deleted: it put the pole in the founder's inventory.

**Works, played on the virtual controller in her real act, seed 905357006, before merging main:**
- `tests/her-safe-house.cjs` PART=chase: the wave, the head turn, the button, she runs up, takes it, Aulinai waits, no page errors.
- The same test, PART=day: she starts the day with it, RT stabs, Leave puts it back on the same spot, Y takes it again, a broken one is
  replaced after sleeping, no page errors.
- `node tests/pole-and-flesh.cjs`: 27 checks (stubbed world, no browser).

**Not done:**
1. **The button is a box** (`#pole16btn`: background, border). Restyle to the text-only rule.
2. **The camera is too close when she stands at the pole:** the shaft and a pale doorway stone fill the picture
   (`qa/safe-house/2-pole-in-hand.png`, `day-2-leaning-on-its-spot.png`). The pale oval is a stone, not a person.
3. **Main has a real pole model** (`game/models/craft/shepherd-pole-horn`, docs/CRAFTING.md). POLE16 still draws its own simple mesh.
4. Main gave Lisuna a **new body** and a **closet** in the same house (`055zzzzzzg-closet.js`). Her two-handed holds (`KEY`) were solved on
   the old body, and the closet also uses Y. Check both.
5. Never tested: ignoring the button, the walk home, save and resume with the pole, keyboard E, a touch tap, the whistle fight with
   the pole, a goat on the point.
6. **Regression tests not run since these edits:** `story`, `eagle-eye`, `smooth-frame`, `dragon-tree`, and `lisuna-cinema-play` PART=whistle, hunt,
   bitenight. The older passes were before the edits.

## Part B: the mission, `055zzzzzs-hungry-men.js` (HUNGRY16)

**H01 to H04** (overheard talk, breakfast, Oren on the path, the poison) pass `node tests/hungry-men.cjs`, 8 checks in a stubbed world. **They have
never been played in the game.** **H05 to H07** (the caves, the fight, the cut) have **never been run at all**; only the syntax was checked.
**H08 to H11** are not started.

Faults found by reading. Fix these before playing it:

| # | Fault | Where |
|---|---|---|
| 1 | **A bite infects the wrong person.** `PALEBITE16.bite(P, ...)` writes to the player's record, which in her act is the founder (Mateo). Remove it; record it on `H.bitten` and carry it to Lisuna herself | `bite()` |
| 2 | **The cut flesh goes into Mateo's bag.** `giveItem('palemeat16')` uses the founder's inventory, the same mistake as KIT16. Keep it on the mission record or `prep16.items` | `cutIt()` |
| 3 | **The Pale and Oren are invisible.** `draw()` is never called. Add `open?.hungry?.draw()` to the `cast(h)` list in `free()` | `055zzzc`, about line 704 |
| 4 | **No way down.** `route()` compares `tube.a`/`tube.b` with a chamber number, but they are points (`pts[0]`, `pts[n-1]`), so it returns nothing. Match the tube by distance to the mouth | `route()` |
| 5 | **Oren does not lead.** He only exists once the fight starts. Jessie wants the player to follow him down | `caveTick()` |
| 6 | **Breakfast probably never comes.** It waits for `dayCount` to rise, and nothing in her act was found that raises it; the test raises it by hand. Use the leg (`spring`, `night16`, `hunt16`) instead | `tick()`, H02 |
| 7 | **Quitting can jam the mission.** `H.phase` is saved as `mouth` or `pack`, but the fight is not, so a reload has nothing to run. Go back to `down` on load | `caveTick()` |
| 8 | The fight never calls `HH.safeHouse16.lend(true)`, and never releases the pole's guard when it ends | `fightTick()` |
| 9 | Every blow does 2.2 whatever the weapon; use the blow's own `dmg` and `stun` | `hurt()` |
| 10 | The favour (`orenFavour16`) and the bite (`bitten16`) are stored and nothing reads them. The poison has no door to be used at | H04, H08 |
| 11 | Oren's load uses a mesh name, `bundle16`, that was not checked | `OREN_LOAD` |
| 12 | `DOSE16.knows()` reads `lisuna.prep16`; it is at `lisuna.story.prep16`, and on her later days at `CAMP70.wakes16.live.story.prep16`. Until fixed, what she overhears does not decide who eats | `055zzzzzp`, line 108 |

**The scenes must be rewritten for the caption rule.** Most of them narrate ("He puts the load down for this...") and print her thoughts, and some
put Lisuna's lines under Oren's name. Keep only the spoken lines from `dialogue.md`; show the rest with pose, props and faces.

**Her thoughts: voice and caption, kept small (decided).** Jessie, 26 Dec: "her thoughts can be said with captions and voice but never her
describing the whole scene like the player isnt playing it, just like small thoughts to bring the scene further". So:
- `lisuna_hungry_t1` to `t7` stay, each heard and captioned. They are already the right size ("They would eat anything", "That was a person").
- Cut every passage where she describes what the player can see or is doing. A thought adds something the picture can't show, in a line or two.
- The seven are no longer optional; they need recording. The script package still marks them optional; change that when it is regenerated.
- CLAUDE.md on main says "never write out a thought". This is newer and narrower: small thoughts are fine, narration is not. That line on main
  still needs correcting.

## Next steps, in order

1. Add and claim the work sheet row above. Start a new branch from current `main`; do not work on this one.
2. Bring over **part A only**. Conflicts: `055zzzp-open-days.js` (keep main's `closet` lines and add the `slept` ones), `INDEX.md`, and
   `game/hollow-hearth.js` (never merge by hand; rebuild). Delete KIT16. Do part A's list, run both parts of `her-safe-house` and the
   regression tests, then ship.
3. Bring over the mission under a **new file name**: main already has a `055zzzzzs-` (rooted plants). The next free prefix sorts after
   `055zzzzzzh-rooms.js`. Keep `HH.whistleMove16` in `055zzzw` (the shared walking code). Leave the mission off until faults 1 to 8 are fixed.
4. Play H01 to H04 on the pad, then the caves, then build H08 to H11. Write `tests/lisuna-hungry.cjs` for it; it does not exist yet.
5. When it is built: set `M.unbuilt = False` in `tools/scripts/missions/the-hungry-men.py`, correct its `M.readme`, regenerate the script package
   (the H09 text was changed to "about sixteen hours raw, twenty-seven seared" and **the package and Word files were not regenerated**), and fix
   the counts in `docs/scripts/README.md` (64 to record: 57 plus her seven thoughts, no longer optional).
6. Add dated brief pages (`tools/briefs/lead_page.py`). None were made for this work.

**Also asked for and not started:** the *Four Men* variant (`docs/scripts/mateo/ash-vale/four-men/`): if Lisuna killed Gil, Mateo has nothing to
confess, so his confession scene needs another shape.

**Waiting for Jessie:** her read of the Keilan lines, a native read of the Castilian. The ElevenLabs document was sent to
her on 24 Dec; no audio has been generated, and none should be without asking (it spends her credits).

## How to run

```
python3 build.py && node --check game/hollow-hearth.js
node tests/hungry-men.cjs ; node tests/pole-and-flesh.cjs
ISLAND_SEED=905357006 node tests/her-safe-house.cjs            # several minutes, one browser test at a time
ISLAND_SEED=905357006 PART=day node tests/her-safe-house.cjs
```
