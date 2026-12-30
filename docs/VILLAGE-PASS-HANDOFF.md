# Lisuna's village, the art pass: handoff

Task 96 on [the work sheet](unfinished-work.md). Branch `claude/happy-thompson-z42r7k`. Place: part 1 on [the map](place-map/README.md), a circle of 44 m round 168, 168. What is remade here and also stands outside is replaced there too (Jessie, 30 Dec 2026).

| Piece | Files | State |
|---|---|---|
| Dragon trees | `055zzzzzzzzc-old-dragon-tree.js`, [DRAGON-TREE.md](research/DRAGON-TREE.md) | live, 1.14.73 |
| Pots, baskets, stones | `055zzzzzzzzd-loose-things.js`, [LOOSE-THINGS.md](research/LOOSE-THINGS.md), `tests/loose-things.cjs` | live, 1.14.75 |
| Everything drawn from flat boxes, and the crate | `055zzzzzzzzf-carpentry.js`, [CASKS.md](research/CASKS.md), `tests/carpentry.cjs` | on the branch |
| Throwing stones | `055zzzzzzzze-throwing.js` | on the branch, not tested |
| What floats | `055zzzzzzzs-under-the-bank.js` (the land comes up to each house), `012` (stairs go into the earth, stepping stones lie on the land), `tools/place/floating.cjs` (finds it) | on the branch, the backs of three houses still open |

## How it is worked

1. Look at the place in [the studio](STUDIO-GUIDE.md) from fixed cameras, before and after.
2. `node tools/photo/shoot.cjs --page tools/place/floating.cjs` lists what touches nothing.
3. Research, build, collision with it, a test on the controller, pictures looked at, briefs, `main`.

## Still to mend, seen in the pictures

- Rocks and pebbles behind the Reed House at 160.3, 146.6 and 156.7, 149.6 that hang; single stones by six doors.
- Gaps at the backs of the Potter's, the Reed House and the Weaver's: `under-the-bank` skips corners that touch the house's own hidden ground.
- The hearth's smoke is grey cubes (`013` near line 241). Fire by day is cartoon red.
- House banks like painted slabs with a hard edge at the door; hard-edged square ground tiles.
- Grass through the spring's pool; its water flat and black. White tiles on the stream near 155, 135.
- The spiral stone looks like an egg. A twin path with a strip of grass from the Reed House steps.
- Far trees show a dither grid; pine trunks look like brick.
- Not looked at yet: rain, fog, wind, sound, villagers' movement, a phone.

## Next

Carpentry: finish the test, put it on `main`. Then what floats, then throwing. Then Jessie's order: fire and light, the spring, the ground round the houses, signs of living, each house its own, weather that leaves marks, movement.
