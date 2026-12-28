# Take over here: movement, standing, the walking camera, the start of the Story

Handed over 25 Dec 2026, about 05:00 UTC, unfinished, because Jessie asked: "Start wrapping up whatever you were doing, even if
it's unfinished. Just put it onto the side branch with instructions for another agent to take over your work."

**27 Dec, release 1.14.14: walking, running, standing, swimming and wading are on `main`.** Still on the side branch: blows and the knife
(`055zzzzzz9-blows.js`) and the mission camera (`055zzzzzz4-shots.js`). The sections below were written before that landing; where they say
"not pushed" about sections 2, 3, 7b and 7c, this line wins.

- **Branch: `claude/kind-turing-ar6khu`.** Everything is on it, joined and built. `main` was merged in at `4ba966b`.
- **`main` holds only the finished first half of the start fix** (`f35e3f1`: a new Story starts as Lisuna) and the tide fix (`b5ba9939`).
- Read `CLAUDE.md`, then this page, then only the notes you need (list at the end). Search the code for the quoted names; line numbers drift.

## 1. What Jessie asked for, newest first

| In their words | State |
|---|---|
| "Tell all the agents to send photos of their work and push to main as soon as they finish anything" | Standing order. Photos go to Jessie as one PDF |
| "Make the movements extremly natural" / "The movements should also have realism" | The bar for every body, camera and cloth that moves. Checklist in section 6 |
| "Research physics, gravity, anatomy" | Written: `docs/BODY-PHYSICS.md`. Used by the walk, the stand, the strokes and the wading (27 Dec) |
| "do better for them, like, idling, because I feel like their arms are always just, like, sticking up, and that looks weird" | **Live, 1.14.14.** Section 2 |
| "start on the walking and running animations" | **Live, 1.14.14.** The old man's tunic shelf and the boot heel through a long dress fixed on the branch (28 Dec); Lina Fen's crouch not reproduced, asked of Jessie. Section 3 |
| "do the mission camera at the same time" / "for now, only apply it to, like, the scenes on the missions" | Playable first version. Section 4 |
| "when I start the game, it starts as Mateo again" | Main cause live on `main`. Second cause fixed here. Section 5 |
| "the hands are like black" | Likely cause found and closed in 1.14.16, not confirmed by Jessie. Section 5 |
| "remember to test with the controller" | Every piece, on the virtual Xbox controller |
| "improve the swimming ... where it's lacking the most", "Improve the water physics as well" | **Live, 1.14.14:** strokes, first person, ripples, wading. Left over: floating bodies, loose wet cloth. Sections 7b, 7c |
| "level up ... the pale one animations", "the punching animations and also the stabbing animations", "when you're cutting the people open to offer to the pale ones ... use that animation for when you're eating people like for the cure" | The tide fix is on `main`; strokes, first person and ripples built, in test (27 Dec). Section 7b |

Jessie wants pieces built side by side and each finished piece on `main` at once: "Literally anything. Don't wait for everything."

## 2. Standing still: `source/main/055zzzzzz3-standing.js` (`HH.stand16`)

**What it does.** Arms hang by their weight (7 to 14 degrees from the body, it was 25). A hand is either down or really touching
something: belt, sash, other wrist, small of the back, chin, brow. Every person of the story has their own ways of standing (`WHO`).
Weight shifts, breath and looks have their own time for each person. Twenty everyday gestures, scene poses (`FREE117`), church,
tavern and school poses (`SRV`), cold, cough, stomach pain, scorn, the bite and Lisuna's clutch all go through the same solver.

- **For other layers:** `HH.stand16.hold(A, D, dn, o, 'fold', weight, T)` puts the hands somewhere real. Ask again every frame. It returns
  false when the arms belong to something else. `HH.stand16.set(uid, 'clasp' or 'left:right', seconds)` for tests. Off: `HH.stand16.on=false`.
- **Checked:** the build; every gesture painted without a browser on four body shapes (man, woman in a long dress, elder, Keilan man), and looked at.
- **Seen once in the running game** (`qa/standing/before.jpg`, `now.jpg`, `now-ways-of-standing.jpg`, eight Keilan at a hearth): arms are down at the sides. To look into: in the last picture the man in the cloak on the left holds one arm straight out, and the woman by the fire has both hands up at her mouth (clapping with the drum, or a fault).
- **Not checked:** the new models up close, Lisuna and Mateo with the outlines from `tools/animation/measure-stance.cjs`,
  the holds for cold, sickness and the bite, the hearth, the grave, the quarrel and the waving (written last, only built).

**Next:**
1. Run `node tests/standing.cjs` (controller, before and after pictures in `qa/standing/`). Results so far: section 8. It needs a better spot first.
2. Look at villagers, a mission's cast and the people with new models in the running game (`tools/play/README.md`).
3. Paint the trades again: `node tools/animation/painter/gestures.cjs 3 list front,side` shows the names. Before the last change (`apart`) these were wrong:
   healing, reading aloud, comforting, stacking and placing had crossing hands; eating put the hand at the ear; tamping, smoking, lifting, weaving, carving and
   net work held both hands at the chin instead of at the work; bound prisoners had arms out; the torch crowd had both arms overhead.
   Plan: give the hand a place on the real prop (props in `011`, `TASK81`, `ROUTINE81`) and solve to it against the leaning trunk. Add hands on the thighs for people who sit.
4. `herd16` (`055zzzv`:38) has the sideways sign reversed, arms cross. Perhaps also `held16`, `hugHer16`, `drop16` in `055zzzzq`. Builders in `052`, the hanged in `028` and holding a baby in `034` use the old sign too.
5. Then: add a "How people stand" part to `docs/MOVEMENT.md`; run `low-run`, `lisuna-body`, `mortal-island`, `sickness`, `the-company`, `pale-bite`, `lisuna-reactions`, then the four per-wave tests; push to `main`; photos.

**Limits:** `tests/low-run.cjs:18` cuts the text of `023` between `function armSpace16` and `let thighL, shinL`: do not rename or move it.

## 3. Walking and running: `055zzzzzz1-stride.js` (`HH.stride16`), `055zzzzzz2-cloth-on-legs.js` (`HH.legcloth16`)

**What it does.** One stride worked out ahead of time as tables, with Jessie's own knee curve from IMG_2423, feet that stay where they stand,
real flight when running, footsteps on the footfall. Added on 25 Dec: feet that fit every model, breath that stays even while speeding up, starts and stops that ease,
braking steps, no two steps the same, a limp on the hurt leg, leaning into a push, a curve and a stop, loose arms that swing past and settle.

**Last full run of `tests/stride.cjs` (before the last commit, "People have weight"): 8 checks failed.** All eight are the test's own player who did not move
(0 m/s in rows "walk", "sprint", "the man you may also play"); on the sheet `qa/stride/stride.jpg` she stands beside a boulder in the same place for four rows. Not looked into: either the test
starts her against the rock, or something holds her. **Find out which first.** A stride in a long dress, an old man, a child and Asha with her own model passed: a planted foot moves 0.2 to 0.4 mm a frame.

**The boot heel through the long dress, fixed 28 Dec** (`055zzzzzz2`, `footOut` in `legHold`): the heel and the toes now hold the cloth, flat across so they cannot slip between two columns of points. Filmed in the running game from both sides. **Still seen:** now and then a thin pale line down the side of the running dress; it shows with this shader off and with the waist fix off, so it was there before, cause not found. Details: `docs/MOVEMENT.md`, "Cloth on the legs".

**Lina Fen "too low", not reproduced 28 Dec.** In the running game (seed 7) she stands right on level ground and on the raised stone floor of her house: pelvis 75 to 77 cm above her feet, ankles 7 cm up, her stoop as written. The only low readings came while she stepped down off that floor (73 cm), when the body follows the foot down. Where the crouch was seen is not written anywhere; asked of Jessie. Also found: when the same person is drawn twice (a test copy of her), both share one cloth state, so her rush skirt jumps to the other copy; a test artefact, not a game fault.

**The tunic shelf, fixed 28 Dec** (`055zzzzzz2`, `API.waist`): the girths taken on the made body (`011`, `bodyDims`) keep the point furthest from the middle of the body, front or back, and every tube round the waist used it on both sides, so a man with a belly got a back as deep as his belly (the stride test's old man: 24 cm both ways, front 24, back about 11). Now the front and back are measured apart once per person (`WAIST`), the front stays, and the back of the lower torso, pelvis, belts, sashes and skirts comes in (`hTube` wrapped while `buildHuman` runs). Only when the front is deeper; a body deeper behind is left as it was. Before and after, old man, man, woman: `qa/stride/waist-before-after.jpg`. The painter does not load the made body, so it does not show this.

**Next:** the list in `docs/plans/movement/clashes.md` (ranked), what is left of it: no vault, climb or pole pose when a scene draws Lisuna; footsteps while crawling; crag edges; fight sway;
four poses that give up when `A.legs` is null (`055zzzzm`, `055zzn`, `055zzm`, `055zzk`). Stairs and downhill (known issues in `docs/MOVEMENT.md`). The head turn to the shepherd's pole at the start of the chase hangs on `tick:filter`,
which does not run in Lisuna's act: play it, then fix it. Use the numbers in `docs/BODY-PHYSICS.md` sections 3 to 5.

## 4. The walking camera: `055zzzzzz4-shots.js` (`HH.shots16`), hooks in `055zzzb-island-night.js`

**What it does.** On Lisuna's mission walks the picture is filmed in shots while the player goes on walking: behind, beside, ahead, close, and placed shots that stand and turn with her.
When there is no room it moves past her shoulder into her own eyes. Research and decisions: `docs/CINEMATIC-PLAY.md`. The shot list for each walk: `docs/plans/movement/shot-table.md`. Where it plugs in: `camera-hooks.md`.
- Filmed: the chase, `lamp`, `home`, `weaver`, `ridge`, `search`, `dara`, `escort`, `longway`, `rescue`, `treeline`, `homeward`, the second part of `escape`. **Not** filmed: the crawl, the flight, Two Steps Out, free stretches, fights, Mateo's game.
- Setting `S.shots16` ('on' or 'off'). It is **off under `__HH_TEST`** unless a test asks. The View button switches to her own eyes and is remembered.
- **State (27 Dec): live from 1.14.16.** Played on the pad and filmed: the chase, `lamp`, `home`, `weaver`, `ridge`, `search`, `dara`, `longway`, `rescue`, `treeline` (short), `homeward`, the first metres of `escort`. Pictures: `qa/walk-shots/`.
- Close to her the lens keeps her head in the upper half (`aim`); a placed shot looks up twenty degrees at most (`sample`, `out`); a side or front shot is judged from where she really walks, not from the path (`ride`); a tree's crown no longer pushes the lens into her back (`operate`); once in her eyes it stays 3.2 s; after twelve seconds behind her there is a shot from further off ("breath").
- **Moonlight:** `HH.shots16.moon(level)` lifts the ground light at night on these walks, in her eyes and outside (added to `amb` in `001-physics.js`). `.38` was chosen from four levels: at `.7` her skin turns orange.
- **Failing:** MOMENT16 (her close-up when she fails) takes the picture and the shots let go of it; checked on `lamp`, `longway`, `rescue`, never both at once; a second try opens on a shot.
- **Trap in this file:** many lines hold several statements. A `//` note put in the middle of one silences the rest. It happened twice.
- **Test:** `node tests/walk-shots.cjs` (six walks; `LEGS="woods:1"` for one). Films with `tools/play/shots/act.cjs` and `lib.js`.
- **The sound error** (`setTargetAtTime`, a non-finite number, seen once after ten minutes on an earlier build): not seen again. 27 Dec: 77 walks in a row, 14 minutes, every number sent to the sound checked, none bad. The test keeps watching for it.
- **Another `HH.shots16` exists** on the unfinished branch `claude/intelligent-planck-7e918e` (`055zzzzzc-shots.js`): composed shots for the still pages, not the walks. The two fit together, but one needs another name when that branch is joined.

**Left:** in tight woods it still goes into her eyes several times in one walk; the second part of `escape` and most of `escort` have not been filmed; at a run only the shot behind her is used.

## 5. The start, and the black hands: `055zzzzzz5-every-landing.js` (`HH.landing16`)

- **Second cause of "it starts as Mateo", fixed here:** about one new island in eight had no landing that passed every rule, so the coastal start gave up and left the player as Mateo. Now the best ninety places are still tried by the old rules, and an island without one gets the
  gentlest shore there is. `node tests/every-landing.cjs` (no browser, about 100 s): the builder's run passed on eight islands that used to fail, on four that always worked and on islands spoiled on purpose. `tests/story-start.cjs` starts a phone on one of them. **Both pass on the joined build.**
- **This piece is the closest to ready for `main`:** run `story` (SEED=905357006) and `eagle-eye`, then land it (commits `3bce7d6`, `4840608`).
- Small things found on the way, not done: daylight looks wrong for a moment after Continue; on a phone the pause button and the words "Skip supper" (`#table16 b`) may overlap.
- **Black hands (1.14.16):** never seen on Jessie's screen by us, but one cause darkens the hands and nothing else. The hand picture (`characters/hands/*.jpg`) is read as light and dark; a picture that decodes to nothing (a phone short of memory) is all black, gives no error, and halves the brightness of the hands (93 to 50 of 255 at noon). `055v` now looks at the picture once after loading; a blank one is thrown away and asked for again (4 s, 8 s, up to once a minute), and until then the hands keep their own skin colour. `tests/hand-map.cjs` forces it; pictures in `qa/hand-map/` (`as-it-was.jpg` is the fault). A lost graphics context reloads the page (`055q`), so it is not that. **Still open:** Jessie has to say whether it is gone; if not, a photo, and whether the arms were dark too.
- **A second cause of black hands and faces, found 28 Dec (1.14.29, `055zzz6zd-old-body-light.js`):** in a scene that lets in little of the sky (Ralena's memory of the raid, the rooms by candle, bite night) every bit of skin on the old bodies, that is on anybody without a model of their own, was multiplied by that little once more, lamps too: hands, faces and legs came out as black as ink beside clothes that glowed. Mended, with brown skin kept brown by night as on the models: her sister next to Ralena, same spot, pose and light: 60, 37, 38 of 255 against Ralena's 63, 40, 35; before 31, 28, 41. Numbers and method in that file's header. It may be what Jessie saw as black hands; ask again.

## 6. Physics, gravity, anatomy: `docs/BODY-PHYSICS.md`

134 facts checked a second time, each tagged, with links and numbers "as drawn". Paper sites were closed to us, so most were read in search results. **The second half of the job was not started:** going through the game to list where it breaks these rules, and fixing the worst first.
Suggested order: setting off, stopping and turning (sections 4, 5); landing and falling (6); blows (9); carrying (7).

**Before anything that moves is called finished, watch it as film and check:** nothing snaps (ease in and out, start from where the body really is); nothing loops visibly and no two people move in step; weight (lean before going, hips lead, arms and head follow and settle);
contact (feet do not slide or sink, hands rest on something or hang, nothing passes through cloth or skin); the person shows (age, build, cold, wounds, who they are in the briefs).

## 7. Not started

Research so far is in `docs/research/movement/*-unfinished.md`.
- **Swimming and water: started 27 Dec, see section 7b.** Still open there: canoes and things afloat, the dead in the water, loose cloth, spoken lines, the Keilan word for swim (`tiva`).
- **The water.** Same shared surface; wind and season from `WEB16`; floating bodies tied to `ROT16`. Splashes are too white at night.
- **Pale Ones: see 7d.** Jessie's takes (`055zi`) are smooth since 27 Dec: cleaned once, joined by curves instead of straight lines, no jolt where a loop starts again. Length and timing unchanged. In 1.14.17; looked at frame by frame (rake, surge, watch, feeding), `tests/pale-performance.cjs`.
- **Punching and stabbing: see 7e.**
- **Preparing remains, and eating for the cure: see 7f.** Jessie on the cure: "They have to eat the whole person ... not just drink a little bit of blood."
- No punch, stab or swimming recording by Jessie exists in the repo, and the raw videos cannot be reached. What was used is the baked data (`docs/production/animation.md`, `docs/production/mocap.md`).

## 7b. Swimming: `055zzzzzz6-one-sea.js` (`HH.oneSea16`), `055zzzzzz7-strokes.js` (`HH.strokes16`)
**What was lacking** (Jessie asked twice): the tide moved the drawn sea but not the swimmer, so at low water the body hung up to 92 cm over it; the head
was bowed under; the arms were sticks and the knees hardly bent; one stroke took .6 s; splashes were white balls and circles on the glass of the screen,
as bright by night as by day; in first person the two hands met inside each other.

- **One sea** is on `main` (27 Dec). Everything that asks for the height of the water gets the drawn height. Lisuna's landing keeps the height it was built for.
- **Strokes.** The body is posed from the water: it hangs from the surface by its shoulders and leans about its hips. Each arm is a table of wrist, elbow,
  palm and finger directions in the water's own axes (`OVER`, `BREAST`, `PULLOUT`), solved by `HH.stand16.handAt`; the legs are `FROG` or a kick that runs
  from hip to knee to ankle. Change over between strokes takes .62 s. The stroke sets the speed (`PACE`) and the speed surges with it.
  - Mateo: breaststroke with the head up; arm over arm with the head up when he hurries (L3). [S] what Europeans of his time swam.
  - Lisuna's people: arm over arm, shoulders rolling 100 degrees, a breath to the side, a look ahead every sixth stroke; circling legs when treading.
  - Hiding from the men (her landing): breaststroke, nothing over the water but her head. Any cast member swims with `swimmer16: { mode, ph, t, s, native, tilt }`.
- **First person** (`sw119Arms` wrapped): the same tables measured from the eye. Under water the arms reach where the player looks.
- **Water** (`stir`, `spray`): ripples are slopes on the sea that bend the sky's picture; foam where air was beaten in; drops lit by the sky. `HH.strokes16.stir(x, z, height, foam)`
  can be called for anything that touches the sea.
- See it without a browser: `tools/animation/painter/swim.cjs`. Test: `tests/strokes.cjs`, pictures in `qa/strokes/`.

## 7c. Wading: `055zzzzzz8-wading.js` (`HH.wading16`)
**What was lacking:** the legs of a body seen from outside were drawn on top of the sea; the water slowed everyone to one fixed share from the knee on, and
a sprint boost (`043`) ignored it; no ring, splash or drop; at the waist an old rule (`011`) tipped him forward and paddled his arms stiffly in the air.
- **Depth** is `HH.wading16.depth()`: from the drawn sea to the ground you see the feet on. The ground bodies collide with is made of steps and can be
  40 cm over the drawn one (task: make the two match).
- **Speed**: Postacchini 2020 by depth, and a limit from drag for a run [G]. **Arms**: `arms(A, w)`. **Rings, foam, drops**: `foot()`, through `HH.strokes16`.
- **The sea over the legs**: `over()`; the water film of `038` is drawn again after the body, as for a swimmer.
- The shore of the test island is steep: shin-deep water is a strip a step or two wide. `tests/wading.cjs` lowers the tide at a knee-deep place instead.

## 7d. The Pale Ones' walk and body: `055zzzzzz1-stride.js` (`paleWalk`), `055zzzzzzd-pale-body.js` (`HH.paleBody16`)

- They walk on the same planted feet as everybody, as the sick walk: feet half as far apart again, no two steps alike, the trunk over the standing foot. Jessie's takes keep the arms, chest and face; a take that sets the legs itself (a rake, somebody carried) still does.
- On top: a tremor of about 3 Hz that swells and fades, a lurch the head rolls against, muscles that jump or give way for a moment, a start at a sudden sound or blow close by that weakens when repeated, and breath. Research: `docs/BODY-PHYSICS.md` section 14.
- Test: `node tests/pale-walk.cjs`, pictures in `qa/pale-walk/`. In full sun a Pale One is gone after three seconds: that is the game's own rule, and the test holds that clock.
- Open: Jessie's takes are still sampled at 15 a second; a blind or far-gone walk of its own.

## 7e. Blows and the knife: `055zzzzzz9-blows.js` (`HH.blows16`)

**28 Dec, work sheet 50: straight fists, of their time.** Jessie: "Fix the punching, my punches tend to be crooked lol so improve my performance lol while keeping in mind they didn't have the fighting techniques of today", then "Why do they step back like that they look they are dancing sensually lmao". Research: `docs/research/movement/fists-of-their-time.md`.
- **Aimed:** each drawn body leaves where its face and belly are (`MARK`, on `drawHumanMesh:after`); the striking fist bends its path to the one it is thrown at from the start of the strike (`target`, `toward`, in `solve`), knuckles on the face at the contact, back to its own path on the way home. At most 42 cm off its written path; nobody behind or beyond 1.25 m. The player aims at `CB.lock`; anyone in a brawl aims at the player (the camera, in first person).
- **The guard of their time:** upright, knees soft, turned less side on, both hands out in front at the chest, the back heel down (was a boxer's crouch with the fists at the chin). Feet 44 cm apart heel to toe (were 60). The step into a blow is two thirds as long and the back foot drives less (`soften`); the trunk and shoulder still go with the arm.
- **No bounce:** the guard bobbed on the knees twice a second and rolled the hips side to side once a second (039 `an119Bounce`): that was the dance. Wrapped here: soft still knees, the chest a little forward and back at no steady beat, a breath.
- **Knocked back, the feet go first:** a body pushed back by a blow was carried a third of a metre over planted feet (the hips went on ahead, the legs opened into a split, then the feet caught up on their toes). Now the foot behind steps at once and the front one follows, each to where the body will be (`pushed`, in `footwork`; Maki and McIlroy 1997). A foot in the air is carried level, no longer on its toes (`leg`).
- **Feet for the struck:** in the `hit` and `stagger` states nobody placed the feet, so the old planting held them while the body slid back. They now get the blows' feet, legs only; head, chest and arms stay the reaction's (`blows16/struck-feet`, order 118.2, `q.feetOnly`).
- **The dodge of their time:** 039's `slip` (a boxer's low dip with the hips and chest rolling, carried sideways over feet that did not step) is replaced by the guard plus a lean back and away (`lean`); the guard's feet step under the body as it moves. Player and everyone else alike; timing unchanged.
- **Stood up:** under this guard lay the first fight pose (006, "a bladed boxing guard with fists at the chin", after Red Dead), hips 7 cm down with its own bob; everybody stood 15 cm low with the knees out. `trunk` now lifts the hips to 2 cm under standing first (not for the stab, the stabbed or other long clips). A man's guard hips: 84 cm, standing 90 (were 75-77).
- **The front foot after a haymaker** came back only once it was 13 cm off; in between the leg could not reach it and the solver raised the heel, the foot pointed and 30 cm up. It now comes back as soon as the blow's step does (`out`, in `footwork`). Moving in the guard, each foot aims where the body will be as it lands (velocity lead).
- **The elbow under the arm** on the straights as they land (the cross's curve had it flung out to 62 degrees on one run).
- **Your own guard** (first person) is lower and further out (`HAND1214.guardP`, `FG`).
- **Test:** `node tests/straight-fists.cjs` (BEFORE=1 only measures); pictures and numbers in `qa/straight-fists/`.

**27 Dec, for 1.14.17: everybody fights with a body.**
- **Cause of the stiff opponents:** `an119Drive` (039) finds the person by the options object (`AN119.who`), but `poseBones` copies that object three times (nat95, nat96, manner98). So only the player ever had the guard, punches and reactions, since v1.19. `lifeOpts` now also writes `o.who119`, which survives a copy; the fight and the victim of the knife read it. The walking layers in 040 and 043 still read the old map on purpose: with a person they would add their own gait on top of `HH.stride16`.
- **The step back:** `back()` and `backTick()` in `055zzzzzz9` replace the 3 to 6 m/s a blow gave: straight 10 cm, haymaker 32, kick 38, on a raised guard 4 to 12, never above 1.9 m/s. Animals and thrown people are untouched.
- **Reeling:** the `dazed` hunch lies under the hit clip, so nobody hangs backwards any more. `ease()` blends every change of state.
- **Long skirts:** `D.strideK16` narrows the stance by how low the cloth reaches. **Left:** a calf still shows through the side of a long dress in a lunge.
- **Check by eye:** `qa/blows/everyone-fights.jpg`.

- Punch, haymaker, kick and knife, seen from outside and through your own eyes. The hips start, then chest, upper arm, forearm and fist; the fist is fastest as it arrives; feet step under the weight. The knife is held on the line of the forearm and the other hand holds the person.
- Painter without a browser: `tools/animation/painter/blows.cjs`. Test: `node tests/blows.cjs`, pictures in `qa/blows/`. It holds the opponent still until the blow lands, because he may dodge.
- Closed 27 Dec: how far a blow throws somebody back, and the opponent when he ducks (`slip` plays on him now).

## 7f. On the knees: `055zzzzzz9b-kneeling.js` (`HH.kneel16`)

- Preparing remains, and eating for the cure, share one kneeling body: right knee down, left foot flat, hands on the person as they really lie (`LIE`: hips and chest as last drawn). In your own eyes the same path is used, with the elbows worked out from your own shoulders. In the cure both hands hold them and ride along.
- While `HH.kneel16.on` is set the walk leaves the player's legs alone (`take` in the stride). What the ledger does and when, the red edge, B and the black screen are unchanged.
- Pitfall: the water's mirror draws the first-person hands a second time from under the ground. A hand that has a place in the world then seems to move at 12 m/s and the arm code throws the elbow up. Skip that pass (`camEy < P.y - .3`).
- Test: `node tests/kneeling.cjs`, pictures in `qa/kneeling/`. For photographs let nine frames be drawn first: the arms need them to settle.

**If a test's page dies ("Target crashed") or stops drawing for minutes:** look at its memory. While one software-drawn frame takes many seconds, the test browser can send itself made-up mouse moves without end and fill 8 GB. It is not the game. A test that plays on the controller alone can tell the browser to take no mouse: `Input.setIgnoreInputEvents`, as in `tests/story-start.cjs`.

## 8. Tests of the joined build

25 Dec, on the joined build `257fc82`:

| Test | Result |
|---|---|
| Build and `node --check` | pass, 288 files |
| `tools/play/smoke.cjs` (new Story, Lisuna awake, stick, no page errors) | **pass**; all new modules report no error |
| `tests/every-landing.cjs` | **all pass** (85 s) |
| `tests/standing.cjs`, first run | villagers stood in the sea beside the canoe; counts for nothing |
| `tests/standing.cjs`, second run, on dry ground | **9 checks failed**, no page errors, no error inside. The player's part passes: arms hang by the sides, no hand jumps (58 mm at most in one picture), the arm swings on after a stop and settles. Gestures reach the head (4 to 8 cm), prayer is palm to palm. Cost .038 ms a person (.031 before). **The villagers' part is not a fair test yet:** the spot it finds is beside the hearth, where they sit down, drum, clap and turn to the fire, and other layers have their arms then. Failing there: arms open 12.8 degrees on average, one arm above 20; clasp, fold and behind the back not where the test looks for them; `facepalm` and `tip` (hand is there, the name of the act did not match); talking hands up only 1% of the time; one hand at 4.8 m/s. **Next:** choose ground away from hearths, take the people out of the circle, then see which failures are left and fix those |
| `tests/stride.cjs` | not run on the joined build; the last run on the walk alone is in section 3 |
| `tests/story-start.cjs` (SEED=905357006; phone tap on an island that used to fail, B on the film, Continue, closed and opened again) | **pass**, 6 minutes |
| `story`, `eagle-eye`, `smooth-frame`, `dragon-tree`, `people-look`, `keilan-clothes` | **not run on the joined build** |

## 9. How to work here

- **Build:** `python3 build.py` (needs `esbuild`; set `ESBUILD=<path>` if it is not on the path), then `node --check game/hollow-hearth.js`.
- **Look at a pose without a browser** (7 to 13 seconds): `tools/animation/painter/` and its README.
- **Drive one running game with small scripts:** `tools/play/README.md`. At most two browsers at once on four cores, or tests time out.
- **Signs of the pose object:** `la/ra` + forward; `lf/rf` + bent; left `lz` **negative** = away from the body, right `rz` **positive** = away; `_ly` negative and `_ry` positive = turned inward; `T1[0]` negative = lean forward; `H1[0]` positive = head up; thigh + forward; shin negative = knee bent.
  More in `docs/plans/movement/code-facts.md`; every hook that writes arms, in order, in `idle-code-map.md`.
- **Traps:** `HH.on` with another owner than the list in `CLAUDE.md` throws and silently stops the module; a `stage` that does not exist says "missing host"; the main `tick` does not run in Lisuna's act; `drawHumanMesh` makes a new `o` every draw but keeps `D`; the finishing pass switches itself off on slow machines, so set `DR.level=0` before judging a picture;
  a hidden tab pauses the game; people past 30 m are drawn as blocks.
- **Landing on `main`** (Jessie's go-ahead of 23 and 25 Dec covers finished pieces): fast-forward only, never forced. A push to `main` deploys the live game after `tests/don-alvaro-retopo.cjs`, `tests/pet-rigs.cjs` and `build.py --release`: run those three first, start the game once (`node tools/play/smoke.cjs .`), then watch the run in Actions.
  The branch is joined, so to land one piece alone, cherry-pick its commits onto `main`; standing needs the walk (`HH.stride16`), the camera and the landing do not.
- Several helpers at once is what Jessie wants, but eighteen at once used up the limit in forty minutes and lost everything not committed. Four or five, and commit after every step.
- When a piece lands: dated leading page in each brief it touches (`tools/briefs/lead_page.py`), `docs/HANDOFF-LIVE.md`, INDEX, `python3 tools/catalog-repo.py`.

## 10. Still to tell or ask Jessie

1. Ordinary play is locked to first person at the moment (`039`:263 to 276 sets `S.camera63='first'`), so the new walk is seen on others, in scenes and in shots. Should third person come back for ordinary play?
2. Shots or her own eyes by default on the mission walks? May Lisuna's face show while she walks?
3. What is lacking in the water itself (they asked where swimming lacks; answer in section 7).
4. Two people with new models, Ivo and young Ralena, were built on the wrong body (`tools/people/dump.cjs`:31): flesh up to 81 mm off the joints.
5. A few clips would help most: Jessie standing about for a minute as a guard, an elder and someone cold; a punch; a stab; swimming on dry land.

## 11. Notes

| File | What |
|---|---|
| `docs/BODY-PHYSICS.md` | The rules in numbers |
| `docs/MOVEMENT.md` | Audit, research and design of the walk |
| `docs/CINEMATIC-PLAY.md` | Until Dawn, cinema, decisions for the camera |
| `docs/plans/movement/` | `who-stands-how` (each person from the briefs), `new-models` (measurements), `idle-code-map`, `clashes`, `camera-hooks`, `shot-table`, `mateo-scenes`, `code-facts`. Working notes: names of files and line numbers may be a day old. `055zzzzzs` and `055zzzzzt` in them mean today's `055zzzzzz1` and `055zzzzzz2` |
| `docs/research/movement/` | `physics`, `anatomy`, `control`, `standing`; unfinished: `blows`, `pale`, `swimming`, `water` |
