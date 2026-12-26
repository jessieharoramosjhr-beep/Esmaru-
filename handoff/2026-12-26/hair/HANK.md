# The handful of hair in the cut, and the camera of "My hair" (26 Dec, from the lead)

Tree: `$S/wL` (on `main` f9081ef with the whole hair-length piece uncommitted on top). Work only there and in this folder
(`$S/tmpjs/hairlen/`, S = the scratchpad). Do not commit, stage, push or touch another tree. Everything else in the piece is finished and passed: keep the lines, the
rules and the save as they are. Module: `source/main/055zzz7f-hair-length.js`. Its spec: `SPEC.md` here; its doc: `docs/HAIR-AND-LOSS.md`.

The bar is Jessie's: **photorealism**. A still should be taken for a photograph and hold when you walk right up to it. Cutting her hair for someone she lost is the
centre of the whole piece, so this one shot matters more than anything else in it.

## What is wrong now (look at `now-cut.jpg`, `now-a.jpg`, `now-b.jpg`, `now-menu.jpg` first)

1. **The hair she pulls is a leather strap.** `rope()` puts straight `hairRope16` / `hairTail16` bodies end to end (`drawHair16`): a flat black belt with square
   edges that folds at a sharp V in her fist, is as wide as her palm, and does not look like the hair on her own head.
2. **The hair in her lap** (`hairShorn16`) and the lock in her hand at the stones and by the body are the same black brush.
3. **"My hair" is chosen from too far away.** She is a small figure low in the frame: you cannot see what you are choosing. Mateo's hair is chosen close, at his
   reflection (`055zy-alvaro-outfit.js`, HAIRCUT16 `055zzz7p`): head and shoulders fill the frame.
4. **Her own dark brown hair reads grey** at dusk and at night in several pictures (06, 07, 26, and the slicked-back hair in the cut by day too): people will think
   she went white. Find out why (sheen, sky light, moon light, fog, or a stand-in while the short hair loads) and mend it for her hair without making daylight worse.
   If the cause is shared (`055zzz6za`, `055zzz6zb`), mend it there, and look at the others with dark hair and at white-haired Ralena and Willa before and after.

## What it should be

- **A gathered handful of real hair.** All of her hair in one hand is 8 to 11 cm round, so 2.5 to 3.5 cm thick where it hangs free, 1.6 to 2 cm where a fist closes on it.
  Round, never flat. Hundreds of fine strands that do not run quite parallel, a few loose ones standing off, thinning toward the ends, the ends blunt because she
  cut it once before. The same brown, the same waves and the same light on it as the hair on her head (highlights lie ACROSS the strands as a soft band and move as
  the hair turns; lighter where the light comes through the thin edge).
- **It hangs like hair.** From the nape over the left shoulder it lies on the skin of the shoulder and neck (not through them, not floating), taut and almost
  straight to her left fist because she pulls. It goes INTO the fist and comes out below the little finger as a soft bend, no corner. From her fist to the other
  person's hand it is slack: it sags in a hanging curve and moves a little with her sawing and with the wind. Past the other hand the last 15 cm hang straight down.
  When she does it alone it hangs from her fist to the grass.
- **The cutting shows.** The blade goes in from one side: strands part from that edge, the cut ends spring open and stand off in a small fan, the rest narrows
  and pulls tighter, a few cut hairs fall. When it gives, the free part drops, and what is left on her head falls to its new length.
- **In her lap and in her hand:** the same hair, tied at one end, lying over her thighs and hanging off them by its own weight, not a stiff arc in the air.
- **The camera of "My hair":** head and shoulders, or down to where the hair ends when it is long, so you see the length and the style; from the side that shows most of the
  style (a braid down the back needs a three-quarter back view); her face readable; nothing in front; the words and choices not over her face. A slow move is fine, and the
  right stick may turn it if that fits what is there. It must hold on phones held upright too.

## How

- Suggested: one small GPU piece of its own (a new module, `source/main/055zzz7u-hank.js`, global `HANK16`, row in `source/main/INDEX.md`, header with what, why and the
  research), made once: some 500 to 900 thin strand ribbons with an offset across the bundle and a place along it; the vertex shader lays them along a smooth curve through at
  most 6 control points with a thickness at each, sent as uniforms every frame. Colour, light and shadow by the same sums as the hair on her head (`055zzz6za-strand-hair.js`:
  read how it gets sun, sky, fire light and true light; take its fragment code rather than writing a second look). Look at how the program and textures are bound:
  slots 9 to 15 on a lit program are taken (`docs/LIGHT.md`, "Skin in the light").
- Frame rules: nothing new allocated per frame, one or two draw calls, nothing drawn or updated when no cut is on, buffers freed after, half the strands on phones.
- The curve's points come from her drawn body (`LISUNA_BODY.sample`), the skin of her shoulder, the inside of her fist and the other person's drawn hand
  (not a fixed point: read where the hand really is, `c117CastEnt` bodies have their bones). The sag: a catenary or a cubic whose length is the hair's real length
  between the two hands.
- `HH.on` owners allowed: claudeA, claudeB, sol, bea, codex, mantecas, claude1, claude2, lead. No model names anywhere.
- Real physics and anatomy first: write what you used, with sources, into `docs/HAIR-AND-LOSS.md` (tag [S] with a link only if you opened the page, else [G]).

## Checking

- `export ESBUILD=$S/esb/node_modules/.bin/esbuild NODE_PATH=$(npm root -g) CHROME=/opt/pw-browsers/chromium CHROMIUM_PATH=/opt/pw-browsers/chromium`; `python3 build.py`,
  `node --check game/hollow-hearth.js`. The machine is busy (four cores, others at work): **one browser at a time**, and take a lane first:
  `exec 9>$S/tmpjs/qB.lock; flock 9; ...; 9>&-` or run repository tests with `SLOT=B T=900 PART=yes bash $S/tmpjs/q.sh hank wL hair-length`.
- For the look, write a small lab page or driver that goes straight to the shot (freeze the scene, move the light: morning, noon, dusk, lamp at night) so that a try takes under two minutes, at 1600 px or
  more. Look at EVERY picture at full size and put the cut beside what a photograph of it would show. Keep going until you cannot find a fault, then have a look at it in the real scene.
- `tests/hair-length.cjs` PART=yes, who, days, sat, found, twice, grave on the final build (the parts take 2 to 5 minutes each); `tests/hair-set.cjs`; the pictures in `qa/hair-length/` made new.
- Leave in this folder: `hank-cut.jpg` (the cut by day, at dusk, by lamp, alone; before beside after), `hank-lap.jpg`, `myhair.jpg` (six lengths and styles in the new framing, one phone upright), `grey.jpg` (before beside after).
- Notes as you go in `HANK-NOTES.md` here: what is done, what is not, numbers, what you could not check.
