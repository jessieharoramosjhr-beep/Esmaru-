# The people of the city of 2026: unfinished

Jessie, 1 January 2027: "make sure that the models in those screenshots that you sent me are the new models. Just create random people in the character customization." Stopped at Jessie's word the same morning, before it was tested. Nothing of it is in the game. What it is, its sources and its traps: [docs/CITY-PEOPLE-2026.md](../../../docs/CITY-PEOPLE-2026.md).

## What lies here
- New modules in `source/unfinished/`: `055zzz7f`, `055zzz7g`, `055zzz7w` (from row 99's branch), `055zzzzzzzzz1-city-clothes.js`, `055zzzzzzzzz2-city-people.js`.
- Copies of files of the game with small changes: `054i`, `055zzz6zb`, `055zzz7a`, `055zzz7b`, `055zzz7k`. Copied from `main` on 1 January 2027; bring in what changed there since before you move them back. If row 99's made people reach `source/main` first, theirs win.
- `characters/parts` (the same files as on `claude/funny-franklin-6t8n4x`) and four hairstyles in `characters/hair`; the test; the brief page, not run yet.

## Look at it
```bash
cp -r source/unfinished/city-people/characters/. game/characters/     # for your own look only: take it out again before you commit
cp source/unfinished/city-people/city-people.test.cjs tests/city-people.cjs
python3 build.py --unfinished 054i-time-caves-v1-12.js,055zzz6zb-people-hair.js,055zzz7a-lead-skin.js,055zzz7b-people.js,055zzz7f-made-person.js,055zzz7g-made-draw.js,055zzz7k-wear.js,055zzz7w-peoples-features.js,055zzzzzzzzz1-city-clothes.js,055zzzzzzzzz2-city-people.js
node tests/city-people.cjs
```

## Where it stands
- Works: eleven people made ahead without an error on the controller test, nobody at the rail dressed as another, each in clothes cut on their own skin. Five random visits looked at from close.
- **Next step:** in the last finished run of the test she never got into the time cave ("FAIL she walks in and sees the present"). Cause unknown, the test or the game; the test now says where she stands and what is open, but that version has not been run through.
- Not looked at: the checked shirt after its last change, night, a phone, the walkers on the pavement from close.
- Longest single step of the tailoring 58.6 ms on this machine, aim under about 20 (it was 147).
- To do before it goes into the game: the regressions, the shader book (13 or 14 of the vision's shaders are not in it), the brief page, the rows below.

## Rows for source/main/INDEX.md
| `055zzz7f-made-person.js` | 824 | A person made of parts (`MADE16`, tests/made-person.cjs): a recipe of about 500 bytes (`dna.face16`) becomes the points of a head, the average of three or four of our people with nine parts of others laid on it. The game's own recipes are always mixes. Used by the people of the city of 2026 (055zzzzzzzzz2), and on row 99's branch by the Pale Ones; the heirs' creator screen stays off until Jessie has seen it (`HEIRFACE16.live`) |
| `055zzz7g-made-draw.js` | 652 | A made person in the world (`MADEDRAW16`): gives PEOPLE16 (055zzz7b) the skin, eyes, teeth, hands and hair of a recipe, so talking, blood, wet, clothes and death are the same code as everybody's |
| `055zzz7w-peoples-features.js` | 111 | What a people looks like (`FEATURES16`; docs/research/CASTILIAN-PEOPLE.md, PEOPLE-LOOK.md): one row each for the Keilan and the Castilians, skin, hair, eyes, beards, builds, drawn at random from a number and the same ever after |
| `055zzzzzzzzz1-city-clothes.js` | 339 | CITYWEAR16 (docs/CITY-PEOPLE-2026.md, 1 Jan 2027; off with `CITYWEAR16.on = false`): clothes of our own time, cut at play time on the skin of the very person who wears them: t-shirts, shirts with collar and buttons, prints and checks, tank tops, dresses, shorts, chinos, jeans, trainers with laces, sandals, sun hats, caps, sunglasses. In slices of 5 ms. Drawn by WEAR16 (055zzz7k) as woven cloth. Test: tests/city-people.cjs |
| `055zzzzzzzzz2-city-people.js` | 74 | CITYPEOPLE16 (`HH.city16`, `?citypeople=off`; docs/CITY-PEOPLE-2026.md, 1 Jan 2027, Jessie: "make sure that the models in those screenshots that you sent me are the new models. Just create random people in the character customization"): whoever stands at the rail and walks in the 2026 vision of the time caves (054i) is thrown by MADE16, always a mix; made ahead while she walks up to the cave, let go afterwards; a sky for the made skin inside a vision. Test: tests/city-people.cjs |
