# Horses: handoff

30 December 2026, work sheet 91. Branch `claude/awesome-lamport-w24sf0`. For whoever takes the horses next.

## What is there
| What | Where |
|---|---|
| The horse itself: model, coat, eyes, gaits | `source/main/055zzzzzzzy-horse.js` (`HORSE16`), `tools/animals/horse/`; live since 1.14.65 |
| Wild ones, taming, rope, bareback | `source/main/055zzzzzzzz-wild-horses.js` (`HH.wild16`) |
| What people say about them | `source/main/055zzzzzzzza-horse-people.js` (`HH.horsefolk16`), [dialogue sheet](scripts/mateo/ash-vale/the-horses/dialogue.md) |
| The saddle: making, carrying, girth, fit | `source/main/055zzzzzzzzb-saddle.js` (`HH.saddle16`) |
| Why it is in the story | [HORSES-IN-THE-STORY.md](HORSES-IN-THE-STORY.md), all proposals until Jessie says yes |
| What it copies | [animals/HORSES.md](animals/HORSES.md) |
| Tests | `tests/horse-look.cjs`, `tests/horses-tame.cjs` (parts `catch`, `people`), `tests/horses-saddle.cjs` (parts `make`, `ride`, `people`), shared harness `tests/horse-game.cjs` |

## Decisions
- **No horse wears a saddle until somebody lays one on it** (Jessie). The stable sells it bare as well. People who ride or drive for a living (patrols, carts) keep their working tack.
- **No bar and no number.** The horse's ears, head and feet are the gauge; the thing on the trestle shows how far the work is.
- **Y beside your own horse is getting on,** ahead of the list of things to do at that spot; twice is looking after her. RT is the right hand, LT the left, wherever there is something to hold.
- **In the saddle both hands hold the reins,** whenever no weapon is out: `V.rein` in `HH.wild16` (how far ahead of the seat, how high, how far apart, the hands' turn, how far the reins lie out round the neck). `hreins16` ends the reins where the hands are; they come back when you slow her, go to the side you turn to. Without a saddle the hands are in the mane (`V.mane`).
- **At a walk two hooves carry at least,** out of standing still too. Until 1.14.69 a horse that set off suddenly had all four in the air for a moment: each hoof that fell behind stepped after her without asking how many were up already. `horse-look` counts from the first picture on now.
- **On a horse the view belongs to the seat** (wrap of `cameraSolve104` in `055zzzzzzzz`, every horse, also in the heirs' time). Until 1.14.69 two things put it inside her head or neck: leaves or a bush at the rider's eyes pushed the view up to 1.4 m ahead along the look (025 does that for someone on foot), so it happened under every tree; and when she reared, the seat went half a metre back and the view did not. `seatOf(h)[5..7]`: how far the seat went back and up, and how high she rears. With a rider she rears to .72 of her height.
- **A shut eye is painted from the shape of the lid,** not from the hide on it (body shader, `cz`): the lid comes down by stretching a strip a few millimetres high over the whole ball, and until 1.14.69 its paint became a grey, streaky film, so a horse that blinked in the shade looked blind. `HORSE16.labBlink` shuts her eye for the test (`node tests/horse-look.cjs lid`).
- **On the first ride she turns off a tree or a wall before her face** (`shut` in `HH.wild16`).
- **The wind does not move the last locks of the mane while a saddle is on** (`uYw.w` in `HORSE16`), or they blow through its bow.
- **One lesson a day.** A test sets `h.next = 0`.
- **Whoever draws with a program of their own calls `restoreProgE()` afterwards.**

## Known, not done
- Not tried on an iPhone. A herd's cost on a phone is not measured.
- Seen from her left up close, some locks of the mane begin with square tops.
- People can walk through a horse.
- Horses are not in the water's mirror.
- Oren's thanks and what people call out as he passes were read, not watched.
- La Zurda is touched from her right; the hand on her left side has no picture of its own.

## Next
1. Jessie's answers to the four questions in HORSES-IN-THE-STORY.md.
2. A herd of five on an iPhone 13: longest picture with and without them (`HH.wild16.V.on = false`).
