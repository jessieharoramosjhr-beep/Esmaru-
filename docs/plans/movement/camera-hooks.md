# Hooks for directed walking shots in Lisuna's act (`HH.shots16`)

Lines checked at commit f20f14d, 24 Dec 2026 (that merge moved a few lines of the act's outer frame, 055zzz4). Everything here comes from **reading**.
No build, browser, server or test was run, and the code offered below has not been run. Quotes are exact; `…` marks a cut. **[G]** = my inference or number.

**File key** (`source/main/`, by number). Where two files share one: 054 wild-arrivals · 055zzzzz landing-crawl · 055zzzzz1 night-score · 055zzzzz3 night-eyes · 055zzzzz4 cliff-climb ·
055zzzzz7 shepherds-pole · 055zzzzz8 the-common. 055zzzb = island-night. Which leg gets which shot is in `shot-table.md`; this page only says where the camera goes in.

## 0. Read first

1. **File name:** `055zzzzzv-shots.js` (reserved in `BUILDERS.md`). It must sort after 055zzzzz3-night-eyes (last `camFovY` wrapper) and before 056.
2. **Two small edits in 055zzzb** (E1 steer, E2 stage). The rest can be wrappers in the new file. 055zzzb already carries such calls for later modules
   (`HH.firstBody16?.apply` :291, `a?.pinEye16` :380, `trail?.wood` :470). Edit-free routes exist (E1b, E2b), with limits.
3. **World hooks never run in her act.** `001:1052 function frame(ts){requestAnimationFrame(frame);if(lisunaOpening.poll){last=ts;lisunaOpening.poll();return;}…`
   so `tick:filter` and `padTick` are dead there. Do the per-frame work inside `steer()` and `stage()`.
4. **Gate by a list of leg ids,** not by `!trail.free`: `steps16` is a mission with `free:true`; `crawl16`, the ambush and `flight` are not free but stay in her eyes.
5. **`act.camera=SHOT` plus `me.eyes16=false` is enough** to get her head, hair and whole body back.
6. **The pad tests steer by her facing.** With shots on by default they stop finding the way (section 8).

## 1. One frame, in order

| Step | Where | What matters |
|---|---|---|
| pause | 055zzzzx:210-218 `outer()` | paused: no follow, no stage, no paint |
| buttons | 055zzz4:74-82 | `PAD.prev=buttons` first, then b[1] edge -> `chapter.low()` (crouch) |
| hand-over | 055zzz6:417 `if(chase){island.follow(g,buttons);return}` | `follow` gets no previous buttons: keep your own |
| sound | 055zzzb:466 `mix.tick(…)` in `delta()` | uses **last** frame's `camEx…` and `mView` |
| sticks, body | 055zzzb:671-700 | E1 |
| leg logic, guide | :722-731 | `trail.tick`, then `guide(…);draw();guideTick837();` |
| paint | :449-453 `draw()` | may skip a frame (`acceptFrame`). **Smooth by time, not by calls** |
| stage | 031:1145 `c117Begin` -> 055zzzb:304 `stage()` | casts bodies, sets `act.camera`; `camEx…` is still last frame's. E2 |
| shadow map | 031:259-262 | after stage, before the camera is read. E9 |
| camera, lens | 001:691-693 | `cinematicFrame69()` gives x, y, z, yaw, pitch **only**; the lens is `camFovY(asp)*(…C117.stage?.lens16\|\|1)`; near .08, far 300 |
| bodies | 031:1169 -> 1078-1103 | `a.eyes16` is first read here: setting it false any time in stage is in time |

Yaw `t` faces `(-sin t, -cos t)`; right is `(cos t, -sin t)`; `c117Yaw(dx,dz)` = `atan2(-dx,-dz)`. `cameraFrame63` and the shake (`VB`) are already skipped in her act.

## 2. The edits

### E1. Steer by the picture: 055zzzb:671-674 (`follow`)
Now:
```js
const right=dz(ax[2]||0)+(drag?clamp(drag.dx/100,-1,1):0)+Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft')),forward=held.has('KeyW')||held.has('ArrowUp')||b[12]||drag;
inp.mx=dz(ax[0]||0)+(held.has('KeyD')?1:0)-(held.has('KeyA')?1:0);
inp.mz=forward?1:-dz(ax[1]||0)-(held.has('KeyS')?1:0);
if(CB.crouch){const k=lowStick16(inp.mx,inp.mz);inp.mx*=k;inp.mz*=k}P.sprint=!CB.crouch&&inp.mz>.72;P.yaw-=right*dt*2.5;P.pitch=clamp(P.pitch-(dz(ax[3]||0)+(drag?clamp(drag.dy/120,-1,1):0))*dt*1.8,-1.38,1.14);
```
Breaks: stick left strafes to her body's left, which is any direction in the picture; the right stick spins her; one finger anywhere is a full run ahead.

Edit: one new line after :673, and make the two look statements in :674 conditional.
```js
const lead=HH.shots16?.steer(ax,held,b,drag,dt,trail,stop);if(lead){inp.mx=0;inp.mz=lead.k}
if(CB.crouch){…}P.sprint=!CB.crouch&&inp.mz>.72;if(lead){P.yaw=lead.yaw;P.pitch=lead.pitch}else{P.yaw-=right*dt*2.5;P.pitch=clamp(…)}
```
Inside `steer` (returns one fixed object, or null for her own eyes):
```js
mx = stickX + (D,Right) - (A,Left);  mz = -stickY + (W,Up,b[12]) - (S,Down);   // a drag: mx=clamp(drag.dx/70,-1,1), mz=clamp(-drag.dy/70,-1,1)
k  = trail?.freeze||trail?.busy ? 0 : Math.min(1,Math.hypot(mx,mz));
heading = ref - Math.atan2(mx,mz);      // up = into the picture, right = picture-right
d = wrap(heading-P.yaw);  LEAD.yaw = P.yaw+clamp(d,-7*dt,7*dt);  LEAD.k = k*(Math.abs(d)>1.9?.35:1);   // [G] numbers
```
- `ref` = the shot's yaw, every frame. On a cut while the stick is held, keep the old `ref` until k < .12 or the stick turns more than about .6 rad [G].
- With k = 0 return `yaw:P.yaw`, so code that turns her itself still can.
- Ease `pitch` to -.19 (what `place()` sets, :211), so going back to her eyes does not open on the ground or the sky.
- Why mx = 0 and mz = k: sprint (`inp.mz>.72`), stuck (`inp.mz<=.3` :690), the step-past (turns from `P.yaw`, :706), the ash prints (`inp.mz>.2`, 055zzzc:509), and
  vaults, climbs and the pole (`pk119Stick`, 040:594) all read "forward along her facing". The rest of `follow` needs no change.
- `steer` runs every walking frame, so the View/key toggle belongs here, before the null return.

**E1b, no edit:** wrap `HH.islandNight.begin` (055zzzzx:194-202: change the returned object in place, keep its getters), set `P.yaw`, call the old `follow` with a fixed `{axes:[0,-k,0,0]}`,
and catch WASD in the api's `key`. Touch cannot be steered this way (`drag` is private).

### E2. Put the shot on: 055zzzb, new line between :411 and :412 (`stage`)
Now, for every walk, with no per-leg switch (:374-379):
```js
if(trail?.actor)trail.actor(helpers,speed);
else c117Cast('Lisuna',P.x,P.y,P.z,P.yaw,trail?.held?'jar16':null,{chase16:true,spd:speed,anim:P.bob*1.8, …
const a=C117.cast[first];
eyes(a,P.x,P.y,P.z,P.yaw,P.pitch,speed,stanceWeight16(!!CB.crouch,performance.now()/1000));   // :292 sets a.eyes16=true, :293 act.camera=lens
```
Add (after the reveal block, still inside `if(mode==='chase'||mode==='friend')`):
```js
if(mode==='chase'&&!reveal&&act.camera===lens)HH.shots16?.stage(act,trail,trail?stop:'woods',route,end,progress,lost?null:runner);
```
In `stage`: take the `C117.cast` entry with `eyes16===true`; none means the leg has its own camera: return. Return to her eyes when the player chose them, the id is not in the list, `me.pinEye16>.05`,
`trail?.wood`, `P.inWater`, `typeof CLIFF16!=='undefined'&&CLIFF16.a.on`, or no clear shot was found. Otherwise `me.eyes16=false;act.camera=SHOT;`, SHOT one fixed object. Repeat it every frame: she is cast anew each time.
- A new leg = `trail` (in the woods, `runner`) is a different object from last time. No extra hook needed.
- Leave `eyes()` running. Her breath, the twig and its sound, the plant flinch and the drinking lens all hang on it (`HH.firstBody16.apply`: 055zzzzr:113, 055zzzzz3:219, 055zzzzz6:209). They check
  neither the camera nor `eyes16`, so they keep sounding in a shot. (`shot-table.md` section 3 says they stop; they would only if `eyes()` were skipped.)
- Do not use `camera(x,y,z,q)` (:213) per frame: it makes an object each call.
- `helpers.lens` still returns her eyes, so leg code that reads it is unaffected.

**E2b, no edit:** a last `cinematicFrame69` wrapper (outermost today 055zzzf:140) runs after stage and before the bodies, so it can clear `eyes16` and return SHOT. It cannot see `reveal`, `trail`, `runner` or the route.
Target: `HH.islandNight.marker`. Id: `HH.islandNight.leg` (allocates per read; null in the woods **and** in scenes).

### E3. Sound: hear from her, place by the picture
Now, 055zzzb:82 `function place(o,q,r){return islandPan16(o,q.x-camEx,(q.y??camEy)-camEy,q.z-camEz,mView[0],mView[8],r)}`; same shape at 055zzzzq:311 and 054:86.
Breaks: loudness and muffling are measured from the lens, so a far shot turns the surf, the goats and anything on her down, and a cut makes them jump. Direction already follows the picture (`mView`).
One reassignment covers all three callers:
```js
{const pan=islandPan16;islandPan16=function(out,dx,dy,dz,rx,rz,range){return live()?pan(out,dx+camEx-ear.x,dy+camEy-ear.y,dz+camEz-ear.z,rx,rz,range):pan.apply(this,arguments)}}
```
`ear` = `P.x, P.y+1.27, P.z`, set in stage. `live()` = shot on and last staged under 250 ms ago (the guard 055zzzzz3:229 uses). Not reached: `near` and `hidden` for animal calls (054:83-84, from the lens); the twig pans by `P.yaw` (055zzzzz3:125).

### E4. Lens: last `camFovY` wrapper
Return the shot's own angle and undo the stage's factor: `(SHOT.fov+(asp<1?10:0))*Math.PI/180/(C117.depth&&C117.stage?.lens16||1)` while `live()` (the 10 is [G]). Without it the dread narrowing also squeezes the shot
(055zzzzz3:229 `return M.on && HH.islandNight?.active && performance.now() - live < 250 ? f * fovK : f;`), because `eyes()` still runs. The normal lens is 68 degrees, 78 upright (011:516).

### E5. Compass strip: wrap `guideTick837`
Now, 013:808 `const head = (-P.yaw * 180 / Math.PI + 360) % 360, …`: the strip shows her body's heading and contradicts the picture. The diamond (`#mark837`, 013:821 `toScreen`) is right in any picture, but 036:707 repaints only when P
moves or turns, else every 250 ms, so it lags under a moving camera. One wrapper cures both: `const y=P.yaw;P.yaw=SHOT.yaw;try{return old.apply(this,arguments)}finally{P.yaw=y}` while `live()`.

### E6. Fireflies
055zzzb:307 `still16=mode==='home'||mode==='halt';` keeps them off the lens in held pictures only. Smallest: `||!!HH.shots16?.on`. Or wrap `drawAmbient` as :159-162 does and move only those within about 1.5 m of the lens [G].

### E7. Aulinai must not vanish on screen: 055zzzb:750
Now `if(!lost&&((blind>3&&!visible)||gap16>26))lost=true;` and :396 stops casting her once `lost`. `visible` (:737) is Lisuna's sight line within 15 m, so in a wide shot she can disappear in plain view.
Edit: add `&&!HH.shots16?.shows?.(runner)`, with `shows` = `live()`, `frusSphere(q.x,q.y+.9,q.z,.9)` and `lawLOS` from the shot. She does not get stuck: unseen by Lisuna she already walks back (`comeBack`, :656).

### E8. Treeline lamp: 055zzzc:1116-1117
Now `const lx=P.x+Math.sin(P.yaw+.5)*.32,lz=P.z+Math.cos(P.yaw+.5)*.32;` then a bare `glow` and a light. By the yaw rule that is .28 m **behind** her and .15 m to the right, with no lamp and empty hands. Never seen from her eyes; in a
shot it is a glow floating at her back. In a shot: put the light at `P.x-Math.sin(P.yaw-.5)*.32, P.z-Math.cos(P.yaw-.5)*.32` (in front, right), skip the bare glow, and in `shots16.stage` set `me.pose='lamp16'` (055zzzc:80) and
`me.held={hand:'r',m:'aulin16',upright:true,glow:{dy:.07,s:.4}}` (clay lamp 055zzzzz8:128; held items 031:1096-1100). That gives a glow, not a flame. Do not use the leg's `actor` option for it: that also raises the light (`amb:trail?.actor||reveal?1.04:undefined`, :440).

### E9. Shadow map centre (small)
031:260-261 centres the map 18.5 m from **last** frame's lens along **her** facing (`fw = [-Math.sin(P.yaw || 0), …]`, `L116.R * .42`, R 44). A shot that looks back at her has shadows for only about 25 m into the picture, and a cut is a frame late.
Fix: `HH.on('light116:center',c=>live()?CEN:c,{id,owner})` (precedent 031:1116), CEN a fixed array set in stage: lens + picture direction x 18.5, ground + 2.

## 3. What else assumes the camera is her eyes

| Thing | Code | In a shot | Do |
|---|---|---|---|
| Head, hair, arms | 031:1086 `if(a.eyes16){`, :1087 `if(S.viewmodel===false)continue;`; 055zzz7:211; 055zzz6zb:50 | all drawn once false | nothing. Head, face and simulated hair are new cost |
| Her face | cast `face`, `talk`, `look` | blank, mouth shut on her spoken lines | `HH.encounterTakes.face(me,'scared'\|'sad'\|'mad',seconds,weight,0)` (055zzzi:66) |
| Reveal, first 7.45 s | 055zzzb:398-411, :665-669 | its own close-up, then rises into her eyes | leave: `!reveal` in E2 |
| Crouch, run, jump | `chase16` (055x:218) | body does them by itself | lower the aim by `.38*stanceWeight16(!!CB.crouch,performance.now()/1000)` |
| **Vault, climb, pole leap** | `pk119Pose` runs only for `o.player63` (040:955) and in third person (040:937) | she slides over rocks and gaps with no pose | see below the table |
| `pinEye16/pinLow16/pinBack16` | :380-386; set by 055zzzg:677, 055zzzzq:412-413, 055zzzzz:81, :360 | move the lens only: nothing shows | her eyes when `pinEye16>.05` |
| Body seated from the lens | 055zzzzz:375, :406 (crawl) | body would follow a lens nobody sees | the crawl stays in her eyes |
| Held things (jar, knife, bone) | `held`, 031:1096-1100 | right in any picture | nothing |
| Pole and knife she owns | none found that draws them on a cast body | not shown today either | optional: `held:{hand:'r',m:'pole16',rot:[.2,0,0]}` as 055zzzzq:410 |
| Dread and night eyes | 055zzzzz3:193-207 | breath, glance and stroke move `lens` only | E4 |
| Sway, head rush, flinch, limp | 055zzzzr:113-121, 055zzzzz6:209-215 | lens only; no body version of flinch or limp found | optional pose later |
| Night edge | 055zzzzz1:224-225 `transparent 44% … rgba(0,0,0,.94) 100%`, deeper with dread | swallows the corners | keep her inside the middle |
| Hints | 055zzzg:219 `'Right stick · Look back to the ship'` | false in a shot | flight stays in her eyes. 055zzzq:88-89 is free-day only |
| "Can she see" by facing | sisters 055zzzm:253, :288, :350; ship 055zzzq:73-75; hunt 055zzzy:235, :566; whistle 055zzzw:180; crawl 055zzzzz:765 | cannot be aimed | none is on a shot leg |
| Oren's wall line (escort) | 055zzze:275-279, `P.yaw` within .4 rad for 1.6 s | fires by her walk, not by looking | feed it the shot's look, or accept |
| "Can she see" by place | woods :737, ridge :725-729, escape 055zzzg:896, ambush :450-461 | still true | E7 only |
| Look pitch | :674, -1.38 to 1.14 | unused | E1 |
| Eagle Eye | 055zzzz:188; `sees()` :79-84 from P; outlines with `mVP` | would draw right | open days only |
| Prompts on screen | only `#mark837`; no other `toScreen` in 055zz* | right | E5 |
| Near plane | .08 m, 001:693 | same | keep the lens .3 m off things [G] |
| Low plants round the lens | 012:280 `ownEyes82()` = lens within .5 m of P; 036:1471, 012:291, 055zzzzz5:350 | turns false by itself: plants that contain the lens are dropped, tall crowns stay | they pop: do not sweep through bushes |
| Clearing a lane | `trail.lane16={x,z,u,v}` hides cardón, tabaiba and bracken for 8 m (055zzzg:12-21) | works on any leg | use it for a held shot |
| Fades | none on walks | - | any new div on `body` is hidden (055zzz6:42-43): put veil, note or button inside `#secondKnock` |
| Under water | 001:681 `const uw=bmOn?false:P.headWater;` | sea fog over a dry lens | her eyes while `P.inWater` |
| Her shadow | 031:1118 and 031:256, both a standing figure | does not crouch or carry | optional |
| Detail by distance from the lens | feet 24 m (055zzzzzs:123, :278), hair 22 m (055zzz7:189), eyes 40 m | - | keep walking shots inside 20 m, except Far |
| Blur behind her | 013:330 `dofState831` needs `CINE69.scene` | none in her act | wrap it if wanted: returns [focus distance, range, strength] |

**Vaults and climbs.** `PK119.a` is also set by the automatic knee-high step (040:674-677: `step` about .35 s, `mantle` about .6 s), so do **not** drop to her eyes on every `PK119.a`: the picture would flicker on each ledge.
Better, in shots16: `HH.on('poseBones:pose',(A,D,dn,o)=>{if(o&&o.chase16&&!o.eyes16&&PK119.a&&pk119Pose(A,D,dn,o)){o._an119=true;o.ol119=1}},{id,owner,order:1192})`. 055x (order 1195) stands down on `_an119`, and stride stands down
when a clip sets `A.legs` (039:858, 055zzzzzs:559; I did not check that every vault and climb clip has leg keys). `chase16` is set only on the body being steered. `polecross` and `poledrop` have no clip (040:792): her eyes for those two kinds, or make clips.

## 4. The walks

The eyes camera is hard-wired for all of them (055zzzb:379). `travel` and `travelTo` have no other callers. "Shots" follows `shot-table.md`.

| Leg | Started | Free | With her, and what draws them | Shots |
|---|---|---|---|---|
| woods (no id, `trail` null, `stop` '') | 055zzz6:146 -> 055zzzb:538 | no | Aulinai, `runner`, stage :396 | her eyes for the first seconds (Jessie: her head turns to the pole), then yes; E7 |
| `crawl16` | 055zzzzz:535 | no | ship, boat, Álvaro, Gil, Samuel: own `actor`/`crawlCast` | no |
| `lamp`, `home` | 055zzz6:313 -> 055zzzb:583 | no | alone; the lamp at the end within 30 m (:391) | yes |
| `weaver`, `ridge` | same | no | Asha / Ivo at the end within 28 m (:392-394); gentle stick x.59 | yes; ridge: crouch in the last 14 m |
| `search` | 055zzzc:497 | no | alone; prints within 9 m (:501-503); Oswin and Oren in the fold within 26 m (:499) | yes; she must stand within 1.4 m of a print the player can see (:509) |
| `dara` | 055zzzc:657 | no | alone | yes |
| `spring` `dusk` `night16` `hunt16` `later16` | 055zzzc:700 | yes | open days, sisters, village | no (the player's own time) |
| `escort`, `longway` | 055zzzc:865 | no | Asha `pal`, .78 m to the clear side (:868-874); jar | yes; keep her within 6 m |
| `rescue` | 055zzzc:982 | no | alone (`cast:walls`) | one take, into `attack()`, which moves her 1.18 m and sets a new view (:984-990). `glideFrom`/`glide` in 055zzzzz:433 joins two views |
| `treeline` | 055zzzc:1104 | no | Oswin, Oren, Dara 1.5, 2.7, 4.1 m **behind** (:1120) | one take; E8 |
| ambush (`phase`) | 055zzzg:440 | no | Mateo at the centre, the jug | no |
| `paleFight` | 055zzzg:709 | yes | the player is Mateo | no |
| `flight` | 055zzzg:870 | no | alone, limping, knife | no: "The flight stays in first person" (docs/ISLAND-1495.md:43) |
| `homeward`, `escape` | 055zzzg:870 | no | alone / Ralena and Ivo watching, within 24 m (:881) | yes; escape is crouched |
| `steps16` (bar16, stone16, choice16, carry16, left16) | 055zzzzq:731 | **yes** | Hesa, Tavi, lantern, Arkaitz, Gil via `draw`; her body `self()` :404 | no |

Halts with her eyes built in: steps16's home (055zzzzq:765, :773) and the shore watch (055zzzb:436).

## 5. Buttons and keys taken in the act

| Pad | Use | | Pad | Use |
|---|---|---|---|---|
| b0 | jump, act, climb, leap | | b7 | strike, throw |
| b1 | crouch; stance or dive in the crawl; back in menus | | **b8** | **View: no act module reads it** |
| b2 | X: interrupt, kick, talk | | b9 | pause (055zzzzx:214) |
| b3 | Y: step past, act | | b10+b11 | Eagle Eye, ship watch (open days) |
| b4 b5 | dodge, "something else" | | b12 b13 | forward, menu up / plans, menu down |
| b6 | guard, aim | | b14 b15 | trade menu / whistle; b16: none found |

- **View + L3** opens the island map: 045:154 runs its own loop outside the act. Take View only when `!b[10]`.
- Keys used: W A S D, arrows, Space, E, C, Enter, Escape, X, Y, P, V, G, F, H, Q, R, B, left Shift.
- **Use T.** Read it as `held.has('KeyT')`: the act swallows every key (055zzz4:64-66) and passes it through 055zzz6:482-486 to `held` (055zzzb:483). The encounter legs have their own key map first (055zzzg:298); T is not in it, so it gets through.
- Avoid M, K (045:148-151) and J (045:800): older window listeners that take the key first.
- Keep your own previous state and start it as "held" on each leg, or the press that closed a scene counts.
- Touch has no View. Copy `#pause16btn` (055zzzzx:267-275) into the act's root; the root ignores drags that start on a `button` (055zzzb:486).

## 6. The setting

`S` is saved whole to `hh_settings` (000:223, :236), so a new optional key such as `S.shots16` plus `saveSettings()` is all it takes, and old settings load. Row in Settings:
`HH.on('settingsScreen:after',fn,{id,owner,order,stage:'settingsScreen#menu94'})`, pattern 034:147-157. The pause menu in her act shows that same screen (055zzzzx:376-385); a change applies on Resume.
Under `S.reduce`, cut instead of moving [G]. Which view is the default is still a question for Jessie (docs/CINEMATIC-PLAY.md section 7).

## 7. Tests for a clear lens

- `cameraBlocked104(x,y,z,r)`, final form 039:328-341: ground, walls, crowns, solid props, trunks. It calls `cameraBlocked63` (011:1337), which builds arrays: a few candidates per frame, never many.
- `lisunaLensRoom(x,y,z)` 055zzzb:29, widened to the drawn plants in 055zzzzg:39: metres of clear air, negative inside a plant. It walks every tree and plant ("Used while choosing a shot, never per frame", :8).
- `lisunaGrowthBetween`, `lisunaTrunkBetween` :44, :50; `lawLOS` 008:321; `c117Gy` = drawn ground; `frusSphere` 007:458 = last painted frame.
- `clearView` 055zzzc:203-221 is the fullest test (also 1.6 m off every body, and looks over the fold wall). Private: copy it.
- `cameraPullAlong104`, `cameraClearOrbit104`, `cameraSmooth104`, `cameraLookAt104`, `cameraSolve104` (025:490-559) return new objects each call: choose with them, do not run them per frame.
- Drawn cliffs (055zzzzzl) and cave mouths (055zzzzzk) have no lens test of their own. By the formula at 055zzzzzl:38 a bed can stand about .4 m out of its blocks: keep .5 m off rock faces.
- Blending out of her eyes and back: 055zzzn:182-194 (look clamped to .37 and .23 rad, `eyes16=false` past .55 m, 31 to 44 degrees).

## 8. Existing tests that will notice

- `tests/xbox-pad.cjs:57` `trail()` turns with axis 2 toward `trace().near` and pushes forward. Used by cliff-watch, encounter-pad, lisuna-cinema-play, lisuna-night and lisuna-talk-play.
- `lisuna-cinema-play.cjs:1367` steers the woods by setting `P.yaw`; :1657 reads the lens height and which body has `eyes16`. Many other tests set `P.yaw`; I did not check each.
- Simplest: shots off under `window.__HH_TEST` unless the test asks. A picture walker: with `h` the wanted heading and `ref` the shot's yaw, `axes[0]=k*sin(ref-h)`, `axes[1]=-k*cos(ref-h)`.
- Under `__HH_TEST`, `HH.islandNight.trace().halt.camera` returns `act.camera`, rounded, in walks too (:817-818).

## 9. Seen on the way (by reading, not run)

- **The safe house head turn cannot play in the woods chase.** 055zzzzzc hangs `teach()` and `turnTick()` on `tick:filter` (:159-171), which does not run in her act. If it did, :127 `Math.atan2(R.x - P.x, R.z - P.z)` is half a turn off:
  it would turn her away from the pole. If it is moved into the act, hold her eyes while `ST.turning>0`.
- **M, K, J or View + L3 on a walk** look able to open the map or the pages unseen and set `inMenu` and `paused`: `running&&!inMenu` is true after 001:1030, and `body.lisuna16>div` is hidden.
- The treeline lamp glow sits behind her (E8).

## 10. Wrong pointers, not found, not checked

- The task's "055zzl* (first body)" is `055zzl-fog-lite.js`. First body is `055zzzzr-first-body.js`.
- 055zzzzz7 (pole) has no camera code. Its leap uses `pk119Stick`, so E1 aims it.
- Not found: any fade, any lens collision during walks, any use of View by the act.
- Not checked: frame cost of her full head and hair in a shot; how Lisuna and Asha overlap from the side at .78 m; whether the map really opens (section 9); iOS; how visible E9 and the plant pops are.
