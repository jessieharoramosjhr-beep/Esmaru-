# Which other missions have a staged walk (read-only survey, 24 Dec 2026)

Read at commit b07dda2. Another process merged f20f14d as I finished: in the source files cited here it changes one comment (052:597), so the
line numbers hold. Nothing was run, built or changed. File names are in `source/main/`. "The act" is Lisuna's act engine,
`055zzzb-island-night.js`. No walk was measured: a length below comes from the code's own limits.

## 1. The answer

Outside the main days of Lisuna's act, only five walks belong to a staged scene and have somewhere to go:

| # | Walk | Who | Engine |
|---|---|---|---|
| 1 | First encounter, `homeward` "Return to Ralena" | Lisuna, alone, hurt | the act |
| 2 | First encounter, `flight` "Find somewhere safe" | Lisuna, alone, hurt, fleeing | the act |
| 3 | Two Steps Out, beat `bar16`: home by the shore | Lisuna behind Tavi and Hesa | the act |
| 4 | The first oar, "the lookout" (the coastal start) | Mateo, alone | normal play |
| 5 | "Supper with the Moss family" (A Table of Their Own) | Mateo, with Hesa and Tavi behind him | normal play |

- In between: "Follow the worn path to fresh water" (Mateo). An authored path, but the player is free on it.
- Staged but stealth: `escape` "Leave the village unseen" (Lisuna), until she is past Ralena.
- Everything else on the list is free play with a marker, a scene where nobody walks, or a film (section 5).
- In every one of them the player steers, in first person. No walk has a story camera today.
- Scope: `docs/CINEMATIC-PLAY.md` section 5 says "the legs of Lisuna's act that have somewhere to go". 1 to 3 fit that. 4 and 5 are
  Mateo's and do not. Jessie's own words were wider: "the scenes on the missions" (FACTS.md:32).

## 2. How a module can know the route

**In the act (1, 2, 3).**
- Walking now: `HH.islandNight.leg` is not null. It is `{id,free,goal}` (055zzzb:823), a new object on every read, so read it once a frame
  at most. It is null during scenes: each leg clears `trail` before its scene starts (055zzzb:724, 733). It is null in the chase after Aulinai too.
- The path is `route` (cells about 1 m apart, `{x,y,z}`), with `progress` (the nearest cell) and `end`. All three are locals of `begin()`
  (055zzzb:177, 191) and are **not exported**. Two or three getters beside line 823, passed on at 834-835, would serve every leg of the act.
- Without them: `HH.islandNight.marker` is the point 5 cells ahead (055zzzb:731). It is null when the leg says `noPin` (055zzzb:474).
- **`HH.on('tick:...')` never runs in the act.** 001:1052 `if(lisunaOpening.poll){last=ts;lisunaOpening.poll();return;}` leaves the frame
  before `tick` and `padTick`, and 055zzzzp:19 says it outright: "so the main tick never runs". Legs call other modules' own `tick(dt)` by hand
  (055zzzp:92-93). Drive the act's half from the `cinematicFrame69` wrap (every `render()`, 055zzzb:452) or from
  `updatePlayer` (055zzzb:700; 055zzzzz6:193 already steps that way).

**In Mateo's game (4, 5).**
- The goal is `NAV69.target` = `{x,y,z,title,person}`. `person` is a uid for someone who moves: `actor69(uid)`. It is set by
  `followCampaign70(p,title)` (011:3760) or once a second by `storyGuide837` (013:882).
- The lookout has its own stored path (section 3). For the rest, solve one when the walk starts: `HH.chapter19.path(P,goal,3)` (052:1020)
  returns cell numbers: `x=i%SX+.5, z=Math.floor(i/SX)%SZ+.5, y=Math.floor(i/(SX*SZ))+.02`. It is a full search (up to 28,000 cells): never
  every frame.
- `HH.on('tick:after')` works here.

## 3. The staged walks

### 1. `homeward`: Return to Ralena
- **Code:** 055zzzg-first-encounter.js:859-915, `journey('homeward')`. Opened at :870 `ctx.travel(id,to,{from,chapter:'Lisuna · First encounter',goal:title,...`
- **Running:** `HH.islandNight.leg?.id==='homeward'`.
- **Camera today:** her eyes (`act.camera=lens`, 055zzzb:293). **Steering:** yes, at `pace:.67`, no running (055zzzb:698).
- **Route:** act `route`, from her hiding place to home. The marker works. The leg's own `tick(dt,p,leg,path,i)` also gets path and index (:886).
- **What it is:** about 08:40, the morning after. Three thoughts (lines 21-23) are spread along the way, and `hold` (:871) keeps the leg open until
  they are said. In the last 5 m her left arm comes up in what the code calls `wipe` (:873, pose `limp16` :149). What she wipes is not stated.
- **Length:** the hiding place is under 34 m from home in a straight line (:262), unless no tree fitted (:265). My inference: two or three shots at most.
- Before it is the `alone` reel and after it the `mother` scene. Both own the camera.

### 2. `flight`: Find somewhere safe
- **Code and flag:** same function, `leg?.id==='flight'`. `pace:.87`, about 21:55, thoughts 11-16.
- **Route:** through `forest.gap` (`via`, :870), then a ravine, then the hiding place. The goal text names the part (:218): 'Reach the gap in the trees',
  'Cross the ravine', 'Find shelter above the fires'.
- **Already staged to be seen:** the lit ship through the gap (:223), birds put up at the crossing (:214), the fire at home (:225).
- **Two conflicts:** near the gap the hint is `Right stick · Look back to the ship` (:219), so a shot there must look back itself or give the
  camera back. The woods are tight: branches brush her where there is under .42 m of room (:213).

### 3. Two Steps Out, the walk home
- **Code:** 055zzzzq-two-steps-out.js:731 `ctx.travel('steps16',E,{...route:id==='bar16'?whole:homeward,...noPin:true,free:true,reach:2.6,`
- **Running:** `HH.islandNight.leg?.id==='steps16'` **and** `HH.twoSteps16.stats().beat==='bar16'`. All five beats share the leg id, and
  `stats().beat` keeps its last value after the night ends (set at :700 and :708, never cleared), so test both. Inside `bar16` the parts
  (open, out, walk, ship, best, name; :456-491) are in a local `part`, not exported. Shots suit `walk`, `best` and `name` only.
- **Camera today:** her eyes. **Steering:** yes, slowly: `easy(leg,part==='name'?.66:i>h.i-1.4?.36:.78)` (:495).
- **Who leads:** Hesa about 2.6 cells ahead, Tavi about 4.2. They stop when she is more than 7 cells behind (:492). Keep them in the picture.
- **Route:** only the act getter helps, because `noPin` makes the marker null. The walk ends at the stone (`si`, :435), not at the end of the
  route: `if(h.i>=si-.08){return caught()}` (:490). **Length:** 30 to 150 cells from the store to the stone (:94), the longest walk on this list by its own rule.
- **Traps:** `free:true` here does not mean free play. Green weed throws her if she goes fast for .8 s (:687-697), so the ground ahead must show.
  X asks a question during `best` (:485).
- **Rules in its header (:10-14):** Hesa dies whatever the player does, there is no near miss, no hope and no score, and nobody's death is shown. So no shot may warn.

### 4. The first oar, the lookout
- **Code:** 052-homes-in-a-day-v1-6.js. `dawn()` :596-606 sets the goal, the reel `shore16-watch` plays (:611), then Mateo walks up to the
  tracks, then `watch16()` :643-661 opens the two-choice scene "The first oar · the lookout".
- **Exists only if** Lisuna's act was finished (`if(R.lisuna?.post)`, :598).
- **Running:** `HH.chapter19.stage()==='lookout'` (:1027). It copies the whole shore state as JSON each time (:778), so ask twice a second, not every frame.
- **Camera today:** free first person. **Steering:** yes, 4.4 m/s, 6.4 running (001:168-170).
- **Route:** `HH.shore18.state().route`, from cell 0 to `HH.shore18.lookoutIndex()`; goal `state().watch16`. Read once and keep it.
- **Length is the problem.** The mark is the first dry, level cell at least 12 m from the canoe (:582), and the scene opens 3.8 m before it (:646).
  So it can be about 8 m: two seconds. On some seeds it is over 23 m (comment, tests/lisuna-night.cjs:342). Measure a few seeds first.
- **Lisuna stands on that mark** (055zzz5:226-230). She runs when he is within 6 m, or has looked at her for 1.6 s within 24 m (:237-239).
  That test reads `P.yaw` and `P.pitch`. The reel has already told the player someone is up there.
- The path can cross shallow water (:570). Drop the shot when `P.inWater`.
- The test puts him on the mark (tests/lisuna-night.cjs:332). I found no test that walks it.

### 5. Supper with the Moss family
- **Code:** 055n-sisters-home.js:47-57 `invite(e)`. The choice 'walk' (:53-56) sets `q.following[...]='hearth'` for both and calls
  `followCampaign70(kin(),'Supper with the Moss family')`.
- **Running:** `CAMP70.two1125?.home127?.following` has `hesa` and `tavi` both equal to `'hearth'`. (`following.hesa==='paid'` is a hired interpreter with no
  destination: free play.)
- **Camera today:** free first person. **Steering:** yes.
- **Who follows:** the sisters walk to him, stand within 3.5 m, and stop beyond 36 m, after 20:00, in a fight or when ill (:94-104).
- **Route:** none stored. The goal is a person who moves, Soren or Tobin Moss (`NAV69.target.person`). Solve one path at the start and again if they move far.
- **Ends** when the player chooses to share supper with all of them within 8 m (:62), not on arrival. It can be left at any time.
- Late and optional: both freed, both plans made, song and book done, daylight, friendship 6 (:49-54).

### In between: the worn path to fresh water
- 052:703 `guide()`, 052:748. `HH.chapter19.stage()==='water'`, and `HH.shore18.state().guiding` once the player asked. The marker stays 6 cells ahead on the same `route`,
  which is bent through the woods on purpose, to 440 cells at most (`coastTrack16`, :514-537). Ivo watches it, and being seen reads `P.yaw`/`P.pitch` (:951).
- No scene waits at the end: the player draws water (:943) and may build, fish or wander first. By the design's own rule this is the player's time. Ask Jessie.

### Stealth: `escape`
- Same `journey()`. She must crouch past Ralena: `const exposed=dist(P,witness)<7&&!CB.crouch&&lawLOS(...)` (055zzzg:896), and 'caught' fails it (:899).
  After that the goal text becomes 'Reach your quiet place' (:900). Only that second half could take a shot.

## 4. Who owns the camera, and four traps

**Order, inner to outer:** talk scene 011:2482, talk shots 011:6431, reels 014:829, river bath 055zn:48, reflection 055zy:74, the act 055zzzb:137, act scenes 055zzzf:140.
A walking shot must give way to all of them except the act's plain eye view, and to `fightFrame106`, `IN.on` and `CAS.on`. In the act it must also stop while
`HH.sistersWood.quiet` is true (055zzzm:477). The picture takes the camera at 001:**691** (FACTS.md says 672).

1. **Mateo has no third person now.** 039:276 `S.camera63='first';`, and `setCamera63()` (011:1336) also sets 'first'. His body is drawn only when
   `thirdPerson63()` is true and `CAMERA63.dist>=.55` (011:1352); otherwise the hands are drawn into the shot. Talk shots wrap `thirdPerson63` for this (011:6449). `dist` is not
   refreshed while a story camera is on, so set it when the shot starts. His body then turns to his direction of travel by itself (038:847-851).
2. **The stick is measured from `P.yaw`** (001:165), and in the act her body is drawn at `P.yaw` too (055zzzg:874, 055zzzzq:411).
   Under a shot in the act `P.yaw` has to become the walking direction, or she walks sideways.
3. **The View button is free only in the act** (`docs/CINEMATIC-PLAY.md:126`). In Mateo's game a tap opens the map and a hold gives the clean view (055zzz1:209-213). "First person one press
   away" needs another button there.
4. **Do not build a shot as a reel or a talk scene.** The lookout's arrival check, and Lisuna on the lookout, stand still while `CINE84.on` or `CINE69.scene` is set (052:644, 055zzz5:222).

## 5. Not a staged walk

| Mission | What it is | Where |
|---|---|---|
| River bathing | He stands still, own camera | `RIVER_BATH.active`, 055zn:42-48 |
| Don Álvaro's reflection and clothes | He stands still, own camera | `ALVARO_WEAR.active`, 055zy:68-76 |
| Heirs, "Eighteen years on", custom lives | Card, then free play with a marker | 041:1319-1328, 042:1080 |
| Mainland | Text, ships and dress only. No place to walk was found | 029:249-276, 034:724 |
| Homes in a day, the neighbourhood | Markers and still scenes. Only residents walk (moving in, meals) | 052:1043, 1079, 1089 |
| First contact, the claim, one story, Willa's wood | Still scenes and markers | 055h, 055i, 055zz, 055u |
| The knock, the company | Doorway and fireside scenes (headers read, code searched) | 055zzh, 055zzi |
| Sea caves | Free exploring. The 2026 visit is a walk, but it has its own renderer, never asks `cinematicFrame69`, and its point is his own eyes | 054i:803, 054m:446-557 |
| Giving someone to a cave, cave house | Carrying someone, player's choice | 054n, 054q |
| Water party | Stealth behind Gil and Battista, in a free leg | 055zzzt:56-85 |
| Open days, the days after, goats, tide pools, ship watch | The player's own time | `leg.free`, 055zzzp, 055zzzzt |
| Whistle chase | Hiding and fighting | 055zzzw:157 |
| Ralena's memory | Already directed: the stick only drives her run | 055zzzl:466-482, 871-899 |
| Forced bride, marriage | Panels and the `wed118` films. Carrying a captive home is free play | 030:1101-1107, 033:947-980, 035:877 |
| Prepared rope, dragon tree | Leading a condemned person to a hanging, then films | 029:415-439, 028:68-176 |
| Dark Path | Films, then a marker | 027:642, 699, 742 |
| King's Guests, "a walk at dusk" | Panels and short films | 045:326-333, 803-807 |
| "Lead personally" crossing | An older story that is off in the campaign | 011:2439, 3622 |
| What You Paid For, Four Men, What Did He Say | Written, "Script only. Not built." In Four Men armed men go into the vale: plan that camera with the scene | docs/scripts/mateo |

## 6. Ranked

**Take, with a few lines each (after the 055zzzb getter):**
1. `homeward`. Calm, alone, no danger, light, somewhere to go, the marker works. Best first test.
2. `flight`. Same function. Off near the gap, or a shot that looks back at the ship.
3. Two Steps Out, `bar16`, parts `walk`, `best`, `name`. The longest and the richest. Needs one more export (`part`), both sisters in frame, the ground ahead visible, no foreboding.

**Mateo's, more than a few lines (body, View button, `tick` half), and outside the written scope:**

4. The lookout. The better story fit of the two, but it may be too short for one 5-second shot.
5. The Moss supper walk. A quiet walk in company, but it needs its own path, it can be left at any time, and it opens late.

**Ask Jessie:** the worn path to water. The second half of `escape`.

**Leave alone, and why:**
- `carry16`, `left16`, `stone16`, `choice16` of Two Steps Out, `ambush`, `escape` up to Ralena, water party, whistle chase: the player must judge light, distance
  and who can see them. The two-bowls scene after it is written "Through her own eyes" (055zzzzq:741).
- `paleFight`: a fight, and the player is Mateo inside Lisuna's act (055zzzg:709).
- Prepared rope, captives, forced marriage: no spectacle.
- Open days, heirs, leads, guests, homes: the player's own time.
- Films, talk scenes, bathing, reflection, Ralena's memory, the 2026 visit: they already own the picture.

**To reach them in a test:** the replay list has `flight`, `homeward`, `escape` (055zzzzx:61-64, tests/story-replay-more.cjs). Two Steps Out: tests/two-steps-out.cjs,
`PART=night`. The lookout: staged from a finished act through `HH.firstNight.stage` (docs/HANDOFF-LIVE.md:469).

## 7. Not checked, and one thing noticed

- No walk was played, timed or measured. No `.docx` script was opened. 055zzh and 055zzi were searched, not read through.
- The outcome of `thirdPerson63()` forced on for a whole walk in Mateo's game (combat, swimming, tools) was not traced.
- **Noticed, outside this task:** the moment that turns Lisuna's head to the shepherd's pole hangs on `tick:filter` (055zzzzzc:159). By 001:1052 the tick does not run while
  the act does, so it may never happen in the real chase. The test adds the `pursuit16` class by hand in normal play (tests/her-safe-house.cjs:121-131). From reading only: play it to be sure.
