# Idle arms: every place that decides how a standing person's arms and trunk are held

24 Dec 2026, at commit f20f14d. Reading and offline arithmetic only: nothing in the repo was changed, built, run or seen moving.
**[R]** read in the code. **[C]** worked out from the code (arms on the neutral 1.75 m body unless a person is named; people are drawn at .85).
**[P]** seen in a picture already in `qa/`. File numbers are name prefixes in `source/main`; `stride` = `055zzzzzs-stride.js`.
Target angles (upper arm about 8 degrees out, 0 forward, elbow 15 to 18) are in `idle-research.md`; this file is where the code decides.

## 1. What makes arms "stick up", worst first

1. **The arm clamp.** It forces both upper arms 25 to 26 degrees out on everyone but Lisuna, all the time, and keeps hands from ever meeting (section 4).
2. **Clasped hands.** 2 idle poses in 5 (2 in 3 when hurt or afraid, 3 in 4 in grief). The clamp pulls the hands apart but keeps the elbow bend, so both
   forearms stay up, 63 degrees from hanging, each hand .35 m from the midline [C].
3. **Hands raised while nothing happens.** Fidgets, a 3.2 s "idle" pose every 14 to 18 s, and greeting waves that snap up in one frame (sections 5 and 7a).
4. **lifeAct acts,** about 68% of idle time [C]. Their arm numbers have the wrong sign, so hands go behind the body, and the clamp drops out during each act and
   comes back after it, so arms jump (section 6).
5. **Wrong sideways signs** in some story and weather poses: hands at shoulder height, wide apart, for as long as the pose lasts (section 9).
6. **ARM78** (011:6734) adds .2 rad forward to every standing arm.

## 2. Signs

The body faces -z, left shoulder at -x. Rotation is Ry * Rx * Rz (`hTRS`, 006:688).

| Field | + | - |
| --- | --- | --- |
| `la`, `ra` | upper arm forward | back |
| `lf`, `rf` | elbow bends forward | bends the wrong way, forearm goes back |
| `lz` (left) | **in**, toward the body | **out** |
| `rz` (right) | **out** | **in** |
| `o._ly` (left), `o._ry` (right) | turns a bent arm outward (left), across the body (right) | the reverse |
| `T1[0]`, `T1[1]`, `T1[2]` | lean back, turn left, lean left | forward, right, right |
| `o.react.az` | both arms in (006:842) | both out |

- **One note in the code is wrong.** 039:817 says "lz + lifts the LEFT arm out (rz - lifts the right arm out)". I fed the game's own `hTRS` a straight left arm: the hand
  goes from x -.175 to -.36 at `lz` -.4 and to +.01 at `lz` +.4, the same with the arm down, level or raised [C]. 023:1224, 055zzzl:218, `docs/LANDING-CRAWL.md:231` and
  `docs/HANDOFF-LIVE.md:1128` agree with the table. The slips in section 9 are what you would get by trusting the 039 note (my inference).
- **FACTS.md, two corrections.** Only Lisuna has `D.lisunaMesh` (055zzz7:91), so Ralena, Asha, Oren, Dara and Ivo do **not** get the `loose` branch. ARM78's .07 is **inward**.

## 3. Order of everything that touches one body's arms

`poseBones` wrappers run outermost first, then the base (006:692), then hooks, then `rig97Write`. Later wins unless it blends.

| # | Where | What it does to a standing body |
| --- | --- | --- |
| 1 | stride:549 `take()`, 038:820, 038:420 | picks who stride handles; walking and swimming only |
| 2 | 024:380 `manner98Prep`, 023:636 `nat96PrepBody`, 023:371 `nat95PrepBody` | fidgets and stance, written into `o.react`; breath, glances, looking over a shoulder (head and chest only) |
| 3 | `poseBones:prep` hooks 105, 106, 110, 116 | special bodies; the hanging crowd's acts (028:337) |
| 4 | 024:616 `gait99Arms` | `la=ra=.12`, `lf=rf=.32` |
| 5 | 006:699 | `if(o.work){la=1.1+Math.sin(t*8)*.6;ra=1.1+Math.sin(t*8+1.2)*.6;lf=.6;rf=.6}` |
| 6 | 006:700 | `if(o.talk&&!m){ra=.35+Math.sin(t*2.3)*.25;rf=.9+Math.sin(t*3.7)*.3}` |
| 7 | 006:701 | `if(o.wave){ra=2.6;rf=.4+Math.sin(t*10)*.5}` (no easing) |
| 8 | 006:704-711 `service66`, 006:716-831 `o.fight` | service arms (reversed sign, never flipped); fight and idle poses, flipped once at 006:831 |
| 9 | 006:833-837 | weight sway: hips `.045*sin(.33t)`, trunk against it, arms with it |
| 10 | 006:840 `bodyLife834` (013:419) | **replaces** the arms with rest or clasp; talk gesture; lean, breath, weight shift |
| 11 | 006:841 `actPose` (010:532) | acts, when `o.act` is set |
| 12 | 006:842 | gaze, then `o.react`: `la+=RX.al;ra+=RX.ar;lz+=RX.az;rz-=RX.az` |
| 13 | 006:843 `carryPose63` chain | carrying, bound, cine69 (011:2473), cough (011:4220), ARM78 (011:6734) |
| 14 | 006:851 `poseBones:pose` | 64 hooks by order (section 11 has the ones that matter) |
| 15 | `rig97Write` | stride `write()` = **clamp 1**; 052:123 builders; 040:122 ragdoll; 023:1238 = **clamp 2**, then +.12 rad outward (023:1343) |

## 4. The clamp

**Where.** Clamp 1, stride:499-508, for everyone stride handles. Clamp 2, 023:1282-1308, for the rest: `A.legs` set, `o.air124`, or `take()` returned null (`viewmodel63 armsOnly63 fight
corpse63 seat ride hang110 livingCarried63 shoulder119 pale paleCapturePlant paleFeedingGround`, pose `crawl16`, the player riding, flying or swimming).

- stride:504 `else { A.lz = min(A.lz || 0, -R.room - .05 * r); A.rz = max(A.rz || 0, R.room + .05 * r); }`
- stride:507 elbows: `A.lf = max(lerp(max(.09, -A.la + .13), .09, w), min(2.42, A.lf))`; upper arm not below -.52
- 023:1343 adds `mbS = HMB.ab = .12` (011:299), 6.9 degrees outward, after the clamp, for everyone but Lisuna
- Lisuna (stride:501-503): forced to `.145 ± .024`, and her mesh hangs 6 degrees out, so about 14 degrees. Her clasp and inward fidgets are pulled apart too.
- 023:1283 says why she differs: "A generic avatar's spread plus a minimum clearance kept the elbows splayed." The fault was met once and fixed for her alone.

**Why it is always at the ceiling.** `armSpace16` (023:1226-1230):
`return Math.min(.34,Math.max(.085,(half+(D.uaR||.05)+.009-rest)/Math.max(.1,D.ua)));`
`half` is the trunk at the **hips** (.197 m on the neutral body) but it is applied at the **elbow**, where the trunk is .128 to .134 m. The later .12 is never counted.

| Body | Wants | Gets | Drawn, from vertical | A straight arm needs, to clear the hips |
| --- | --- | --- | --- | --- |
| neutral 1.75 m | .319 to .361 | .32 to .34 | 25 to 26.4 | clears by about 2 cm at `lz` 0 |
| Asha | .474 | .34 | 26.4 | 10.9 |
| Mira | .469 | .34 | 26.4 | 10.8 |
| Dara | .456 | .34 | 26.4 | 10.4 |
| Oren | .365 | .34 | 26.4 | 5.0 |
| Ralena, young | .357 | .34 | 26.4 | 7.0 |
| Ivo | .332 | .332 | 25.9 | 2.3 |

[C], from the models' own `dims` in `game/characters/people/*.json`; last column = hip half-width + wrist + 1 cm; skirts and cloaks not counted. So the right `lz` is about 0 to -.07, not -.34.
The generic branch also covers Álvaro (055zt:51); not computed.

**Who is let off:** `freeArms16(o)`, 023:1231-1237, returns false (no clamp) for
`fight work service66 carry63 corpse63 livingCarried63 baby118 armsOnly63 viewmodel63 ride bound63 hold116 hang110 lasso118 rope118 ol119 shoulder119 aim pale obj106 _ly _ry`;
then any `pose117` except `stand watch kneel talkSit`; then any act in use (`act.raw`, `act.uw`, `act.gw`).
**Still clamped though they place their hands:** `sit129`, `seat`, `cine69`, `talk`, `wave`, `react` (fidgets), cough, the cold wrap, bite, sickness, craft19, contact18.

**Who relies on `armSpace16`:** only 023:1283 and stride:168 (`room: armSpace16(D, O)`, kept per person until `HH.stride16.flush()`). Both call it by name, so reassigning it in a later file reaches both.
`freeArms16` is different: stride:447 is `const free0 = freeArms16; freeArms16 = function (o) { return CUR.F && !CUR.pass ? false : free0(o); };` and clamp 1 calls `free0`, so
reassigning `freeArms16` later does nothing there. Called from inside a pose hook it returns false for everyone stride handles: copy the list, don't call it.

**What the clamp does to hands** [C]. Angles from hanging straight down; heights on the 1.75 m body.

| State | Upper arm / forearm | Wrist height | Each hand from the midline |
| --- | --- | --- | --- |
| rest today | 29 / 42 | 1.03 m | .38 m |
| clasp today (as written) | 28 / 63 | 1.09 m | .35 m (.03) |
| a natural hang (`la .05 lf .20 lz 0`) | 7 / 16 | .95 m | .23 m |
| arms crossed, hands on hips, thumbs in belt | | | .30, .31, .32 m (.08, .04, .08) |
| rub hands, warm hands at a fire, fiddle with a tool | | | .33, .35, .35 m (.14, .08, .09) |
| hair, temple, collar, chin | forearm 86 to 101 | 1.61 to 1.69 m | .32 to .33 m: a hand in the air beside the head |

## 5. The resting layers

**`bodyLife834`** (013:413-425), every body that is not fighting, working, serving, carrying, waving, dead or asleep:
`POSE834={rest:{la:.04,lf:.26,ra:.02,rf:.2,lz:.08,rz:-.08},clasp:{la:.12,lf:.8,ra:.12,rf:.8,lz:.5,rz:-.5}}`

- Mix: ordinary `[['rest', 3], ['clasp', 2]]` (023:533, from Jessie's clip IMG_2442: hands clasped about a third of the time); hurt, fear clasp 2 : rest 1; grief 3 : 1; ill rest 2 : clasp 1; anger, friend, work rest.
- A new pick every 8 to 20 s (fear and anger 5 to 11 s), eased over .9 to 1.6 s. Talking: right arm to `.2+.3*beat`, elbow `.55+.4*beat`.
- **Trunk:** forward lean ill or hurt .1, grief .14, fear .08, work .03, anger -.04; breath about ±.02; weight shift up to ±.045 rad every 4 to 11 s. `nat95LifeExtra` (023:458) adds hip roll; 023:627 adds elbow .09/.08.
- Its comment, "clasped hands meet in front even on wide hips", is undone by the clamp.

**ARM78** (011:6734): `fwd:.2, out:.07` when the elbow is nearly straight. Not for `fight carry63 corpse63 work wave service66 hold63 handling63 pale`. Still on during acts. stride:441 fades it out for walkers only.

**Fidgets, `manner98`** (024:125-204, 305-339), every body, actors and the player included. A person has 2 of their own, plus `hairTuck` (.7) for long hair, `chinStroke` (.7) for a beard, and cold or night extras.

| Fidget | Arms added (`al`/`ar`, `lf`/`rf`, `az`) |
| --- | --- |
| hairTuck, templeScratch, collarFix, chinStroke | right 1.45/.85, 1.55/.95, 1.35/.8, 1.25/.95 |
| armsCrossed, handsOnHips, thumbsBelt | .38/1.05/.42, .16/.95/.55, .13/.85/.4 |
| rubHands, hearthWarm, cuffCheck, pouchCheck | .32/.7/.2, .12/.55/.34, right .42/.92 left .2/.5 az .32, left .18/.75 |
| neckCrack, tapFoot, treeScan, softNod, hipLean | none |

- Each lasts 1.3 to 2.7 s; the next comes 2.5 s after it ends. Off when moving, talking, working, fighting or with reduced motion.
- From its own formulas (300 people, 10 minutes, mild day) [C]: long-haired or bearded people fidget every 6.3 s, with a **hand to the head or collar every 14 s**; others every 8.4 s, hand to the head about every 58 s.
- 024:182 promises "nobody holds their forearms out in the air (the "T-rex" idle)". The clamp undoes that too.
- Switch-offs: `manner98PickQuirk(prof,o,now,st,cold,night,near)` is a plain function a later file can wrap; `o.activeQuirk98` names the live one.
- Fidgets and hit reactions share `o.react` (`nat95MergeReact`, 023:232; `cbReactOf`, 008:244).

## 6. lifeAct and the ACTS table (010:532-566)

**Who:** world villagers only (`humanDraw`, 010:534). Not story actors, not the player.
**What starts one** (010:550-566, in this order): a forced act; a blast or blow within 15 m (`flinch`, 1 s); `o.work` (the job's act, `JOB_ACT` 010:541); `o.talk` (`speak`, and `listen` or
`laugh`, changing every 3.4 s); `winded`; greeting the player (`wave tip nod scoff`, 1.2 to 1.8 s, 80 s apart); grief after 3 s still (`mourn` or `facepalm`, no end); a priest's `pray`; after 4 s still
in the evening or at night, 55% of people `sit`, no end; otherwise, after .8 s still, a pick from the idle pool.

**Idle pool** (010:546): `look:3,cross:3,belt:2,behind:2,shift:2.4,scratch:1.2,neck:.9,stretch:1,check:.8,kick:.7,sky:.5`; morning or night `yawn` 1.6; cold `shiver` 6, `rubhands` 4, `cross` +3; hot `wipe` 3; elder `behind` +4,
`backache` 2.5; child `hop` 4, `spin` 2, `kick` 2, no belt or behind; low mood `sigh` 4 (`facepalm` 2); high mood `whistle` 3; sick `cough` 6.
Each lasts 2.5 to 6 s, then 1 to 4 s of nothing. So an act is showing **about 68%** of idle time; arms move in about 56%, a hand is meant to be at or above the shoulder in about 14% [C].
Only `look` and `nod` write no arms.

**The arm signs are reversed.** `lArms(A,o,w,[a,f,z,y])` (010:536) writes straight into `la`/`lf`, and the numbers are negative (`cross:[-.4,-1.9,.3,1.0]`, `wave` -2.6), though legs and spine in the same acts are right.
- Nothing flips them. The only flips are inside `if(o.fight)` (006:831) and the Pale (011:1202) [R].
- The quern act was first `[-.5+.18*s,-.55+.2*c,.1,.3]` (011:7120) and was rewritten `[.95+.42*push,.8-.62*push,.05,.22]` through the same helper, with the same trunk lean (012:904) [R]. Mira's arms now reach forward
  [P: `qa/village-realism/2026-12-23-needs-work.jpg`]. The other acts were never redone.
- 040:476 says it in words: elbow `.9` to `-1.45` is "from pushing at the ground to tied behind" [R].
- No picture shows an idle act, so this is **strong but not seen**. Check on a villager with `e._force={u:'cross'}` (010:551).

| Act | As drawn [C]: wrist height, front or behind |
| --- | --- |
| cross, belt | 1.26 m, .09 behind; 1.16 m, .06 behind |
| behind | 1.00 m, .02 **in front**, at the side |
| scratch, neck, sky, wipe, tip | 1.50 to 1.57 m, .13 to .23 behind |
| stretch, wave | 1.38 m, .47 behind; 1.44 m, .43 behind |
| yawn, facepalm (also cough, mourn) | 1.43 m, .17 behind |
| rubhands, check, pray | 1.33 m, 1.21 m, 1.21 m, .21 to .24 behind |
| speak, laugh | 1.17 m, .23 to .27 behind |

Negating `la lf ra rf` and the turn, and keeping `lz`, puts all but `behind` where their names say [C]; `behind` needs its own numbers.
The same reversed sign is in `service66` (006:705-711), builders (052:123), the hanged (028:345, "hands bound in front"), the crowd acts (028:313-330), skinning (054e:105, 054f:131) and the hold on a baby (034:245,
"both upper arms forward and in"): the baby is drawn .26 m in front of its mother (034:205) while her arms go behind her back [C].
**Easy repair:** wrap `actPose` and negate `la lf ra rf _ly _ry` before and after the call, as the Pale does. Skip acts already written positive (`i_quern`) and re-pose `behind`. Not tried.

**The jump.** `freeArms16` goes false the frame `act.uw` leaves 0. With a `look` act, which writes no arms, a resting hand moves from .38 m to .18 m from the midline at once, and back at the end [C].

## 7. Case by case, at speed 0

### a. Villager or Keilan in the world
`humanDraw` (007:537-541) builds a new `o` each frame: `work`, `talk` (`chatT` still running), `fight: cbPoseOf(e)`, `react`. Wrappers then edit it: 009:595 waves, 010:534 acts, 011:1314 bound or holding, 011:1388 commons and
memorial, 011:1483 street insult, 011:4219 cough, 012:1132 dressing, and hooks 025:388, 033:185, 034:221, 035:150, 040:1020, 052:122. Then rows 4 to 15 of section 3.

- **The 3.2 s idle pose** (009:63-65), everyone awake, still, not working or talking:
  `const u=uidOf(e),T=now/1000+u*1.7,cyc=14+(u%5),ph=T%cyc;if(ph>3.2)return null;let v=(Math.floor(T/cyc)+u)%6;` … `return{st:'idle',v,k:ph/3.2}`

  | v | Pose, after the flip | Where the hands go [C] |
  | --- | --- | --- |
  | 0 | folded, `la=ra=.55 lf=rf=1.95 lz .5 rz -.5` | meet at 1.41 m: correct |
  | 1 | "hands on hips", `-.15 / 1.25 / .78` | meet in front at 1.13 m, not on the hips |
  | 2, 3 | right hand scratches the head; both arms stretch overhead (2.9) | above the head |
  | 4 | look | |
  | 5 | rub hands, `.95 / 1.55 / .36` (outside winter, by day: v 0 instead) | meet at 1.47 m, chin height |

  It sets `o.fight`, so for those 18 to 23% of idle time there is no act, no fidget, no `bodyLife834`, no stride and no clamp. Off with reduced motion.
- **Waves** (009:586-595). Two villagers .8 to 3.2 m apart: every .6 s a 12% chance, `a._waveU=now+1.3;b._waveU=now+1.5`, 40 s cooldown on the first only. Also when a friend first sees the player (<6 m, 90 s). `o.wave` sets
  `ra=2.6` at once. In company that is about two 1.4 s waves every 45 s each [C].
- **`argue` sticks.** 009:64: `if(e.v.chatT>now)return e.v.chatIcon===''?{st:'argue'}:null;` An old quarrel leaves `chatIcon` at `''`, and 011:1377 (hearth talk) and 034:2169 (family talk) set `chatT` without touching it [R], so a calm talk
  can play as both arms gesturing (`ra 1.3±.4 rf .6 la .6 lf 1.0`) [C].
- **Held without end:** `commons63` folded, or rubbing hands if unfed (k .5); `memorial63` folded (k .7); `hold63` (011:1313).

### b. Story actors
`c117DrawActors` (031:1074-1110) builds `{pose117,k117,spd,talk,held16,face,…,wave:false}` (031:1085); no lifeAct. Rest, clasp, fidgets and ARM78 come first; the pose is applied at hook order **9000** and wipes the arms it names.
`stand` and `heed16` write no arms, so all the resting layers show. `watch` is the default of the mission casts. `wall16`, `ferry16`, `palm16` and `lantern16` start from `watch`. Table in section 8.

### c. In conversation
- 011:2472 gives the scene's actor `talk` and `cine69:{kind,phase}`; 011:2473 then sets the arms, unless `o.fight` or `o.carry63`, for **as long as the panel is open**: base `G.ra=.18+Math.max(0,k)*.16`, `G.rf=.65`, `G.lf=.18`.
- By kind: count `la .32 lf .85 ra .50 rf 1.05` (right forearm level); guarded `la=ra .25 lf=rf 1.05`; resolve `ra .45 rf .85`; care .22/.75; warmth .30/.6; welcome `.35/.45, lz .25 rz -.25`; recall, grieve .12/.25; restless `lf .6 rf .4`.
  `sit` is used about 19 times and is not a handled kind.
- The clamp then spreads them: right wrist .33 to .38 m from the midline, forearm 42 (recall) to 91 degrees (count) from hanging [C].
- Starting kinds (011:2469): count Toma, Kellan; guarded Nessa, Oren; resolve Willa, Ivo, Mira, Bram. `listen834` only nods. `sceneLine69` is only the panel's text.

### d. Workers
- `o.work` below 1.2 m/s runs the job's act without pause (`JOB_ACT`, 010:541). A job missing from that list keeps 006:699, both arms pumping at 1.1±.6. I found no separate "waiting at work" state.
- Island jobs (`isl81`, 011:7075-7124): a 3.4 s break every 30 to 55 s from `wipe backache stretch neck`; `i_herd` = `behind`, plus a hand to the brow 1.4 s in every 14.
- 055zzzzp:34-35 `watch16` and `wait16` (Oren at the wall, Dara at her door) use act `look`: no arms of its own and no clamp.
- Builders 052:122-123 (written in `rig97Write`, after every hook); craft19 052:1093, order 190000 (eat, draw, cook, carry); contact18 052:967, scouts hold `ra .7 rf 1.05` the whole time they watch.

### e. Sitting
- Player: `sit129` (055z-sitting, order 1199): chair .42/.9, `lz -.06`; ground .85/1.25, `lz -.12`. It is not exempt, so clamp 2 pushes the hands off the thighs [C].
- Story: `sit` writes no arms and is not clamped, so clasp and fidgets show; `talkSit` and `kneel` are clamped; the rest place both arms.
- Villagers: act `sit` (arms propped at `.7/-.1`, or hugging the knees with reversed signs).

### f. Guards and the law (008)
On post: `w_guard` = `SH.behind` plus a slow head turn. Active: `lawPose` 402-481: `sword` or `aim` held all the while they are sent out, searching or attacking (444, 457-477); `halt` through an arrest (463) and up to 8 s for a warning (480).
These set `o.fight` and should stay.

### g. Children and the old
Children use the same layers and the same clamp on their own sizes; pool in section 6. Elders: hook 028:1180, order 112, `A.la+=q*.4;A.ra+=q*.4;A.lf+=q*.9;A.rf+=q*.9` with a stoop, so it **adds** to whatever a new layer writes: right as it is.

### h. The player's own body, third person
`playerPose63` (011:1340) gives a new `{player63:true,spd,look:0}`. No acts and no 009 idle, but rest, clasp, fidgets, ARM78 and the clamp all apply. After a fight the guard is held while `CB.lock||CB.recent>0`.
Crouch (055x:214, order 1195) blends over the arms.

### i. Lisuna in her act, seen from outside
`c117Cast('Lisuna',…,trail?.held?'jar16':null,{chase16:true,spd:speed,…})` (055zzzb:376): no pose, so rest, clasp and fidgets (long hair: `hairTuck` about every 14 s), ARM78, then the `loose` clamp. Other `chase16` casts: 055zzzg:442 and 875, 055zzzzq:411,
055zzzzz:83. After the bite `after16` (055zzzzi:62, order 9500) keeps her left elbow at 1.05 or more with no end.

### j. Mission groups
- **Prologue, burials** (031): `fold` for the first on deck (1432), Willa for a whole shot (1390), every third islander on the shore (1371), every second mourner (1497, 1503), refusals (1509), Diego (1336), Gil (1435). Others `watch` or `stand`.
  033:933-967 fold, hold, watch; Fray Tomás `hold`s his book (964).
- **Ferry** (055zzzc:430-458): Oren `rope16` or `watch`, Dara `watch`, Lisuna `clutch16`, `ferry16`, `reach`, `watch`.
- **Lisuna's days** (055zzzc): `watch` for waiting people throughout (671-672, 732-733, 844, 975, 1072, 1148-1149), Dara `lamp16` (1077, 1155), Asha `heed16` or `jar16` (873).
- **Supper** (055zzzk:307, 356): all `supper16`; both hands sit wide apart at the table edge [P: `qa/people-look/supper-1.jpg`, `supper-2.jpg`].
- **The days after, two steps out** (055zzzzt, 055zzzzq): mostly `watch`; seated `bowls16`, `eat16`, `work16`; Nessa `cover16`.
- **Landing** (055zzzzz:197-218, 480): Gil `lantern16`, held throughout; Samuel and Diego `watch`.
- **The company** (055zzi-the-company): ordinary villagers, all of (a), plus `comp16`, 2.6 s.

I did not match the treeline and rescue legs line by line.

## 8. Every C117_POSE entry (142)

Numbers are the values the pose asks for as `k` and time run through their range [C, run offline from the source text]; blank = not set, so the resting layers show.
**UP** = a hand higher than 10 cm below the shoulder all the time; **OUT** = a forearm level or higher (75 degrees or more from hanging), or a hand more than .42 m from the midline, all the time; "part" = some of the time.
"Steady hold" = kept while waiting, so look at these first. Only `stand watch kneel talkSit` are clamped. The line is where the pose starts.

**031-narrative-v116**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1049 | sit | low |  |  |  |  |  |  |  | writes no arms; steady hold |
| 1050 | write | low | .75 | .69 to .76 | 1.25 | 1.25 to 1.36 | -.12 | .16 | OUT | steady hold |
| 1051 | whittle | low | .62 | .40 to .59 | 1.45 | 1.08 to 1.40 | -.18 | .18 | OUT | steady hold |
| 1052 | cup | low | .55 | .55 to 1.24 | .55 | 1.10 to 2.07 | -.05 | .20 to .29 | up part | steady hold |
| 1053 | talkSit | low | .50 | .45 to .94 | .60 | .68 to 1.14 |  | .10 | up part | clamped; steady hold |
| 1054 | row | low | .61 to 1.30 | .61 to 1.30 | .10 to .98 | .10 to .98 | -.08 | .08 | out part |  |
| 1055 | fold | standing | .62 | .55 | 1.75 | 1.85 | -.70 | .70 | UP | steady hold |
| 1056 | reach | standing |  | .40 to 1.15 |  | .35 to .55 |  | .12 |  |  |
| 1057 | coin | low | .70 | .75 to 1.50 | 1.05 | .60 to 1.50 | -.10 | .20 | up part |  |
| 1058 | thumb | low | .70 | .83 to .95 | 1.15 | .70 to .90 | -.15 | .10 | OUT |  |
| 1059 | lid | bent | .90 to 1.15 | .90 to 1.15 | .25 | .25 | -.10 | .10 |  |  |
| 1060 | place | standing |  | .50 to 1.05 |  | .30 to .50 |  | .10 |  |  |
| 1061 | step | standing | .35 | -.20 | .40 | .40 |  |  |  |  |
| 1062 | watch | standing | .08 | .08 | .31 | .31 | .04 | -.04 |  | clamped; steady hold |
| 1063 | hold | standing |  | .35 |  | 1.20 |  | .12 | OUT | steady hold |
| 1064 | point | standing |  | 1.35 |  | .10 |  | -.05 | UP | steady hold |
| 1065 | stand | standing |  |  |  |  |  |  |  | clamped; steady hold |
| 1066 | kneel | low |  |  |  |  |  |  |  | clamped; steady hold |
| 1067 | grieve | low | 1.20 | 1.20 | 2.20 | 2.20 | -.25 | .25 | UP | steady hold |
| 1068 | pray | low | .65 | .65 | 1.70 | 1.70 | -.30 | .30 | UP | steady hold |
| 1069 | lie | lying | .20 | .10 | .30 | .30 |  |  |  |  |
| 1070 | carry | standing | .90 | .90 | .90 | .90 | -.10 | .10 | UP | steady hold |
| 1071 | wave | standing |  | 2.50 |  | .06 to .55 |  | -.30 | UP |  |
| 1072 | oath | standing | .10 | 1.40 | .30 | 1.60 |  | .20 | UP | steady hold |
| 1530 | spy | standing | 1.20 | 1.50 | 1.80 | 2.00 | -.30 | .25 | UP | steady hold |

**055zzzb-island-night**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 119 | handUp16 | low |  | .24 to 1.84 |  | .28 to 1.03 |  | -.19 to -.10 | up part |  |
| 120 | catch16 | low | .23 to 2.01 |  | .35 to .49 |  | -.15 to .10 |  | up part |  |
| 123 | signal16 | low |  | 1.35 |  |  |  | .82 | UP |  |
| 127 | greeting16 | standing | .14 | .12+2.16u | .32 | .2+u(.36+.22f) |  | u(-.49+.42f) | up, 2.6-6.9 s | u, f: raise and flick |

**055zzzc-lisuna-days**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 32 | feed16 | low | .55 | .95 | 1.50 | .35 | -.25 | .08 | OUT | steady hold |
| 33 | offer16 | low | .55 | .62 to 1.02 | 1.50 | .40 to 1.22 | -.25 | .08 | OUT | steady hold |
| 38 | wall16 | standing | .08 | .51 | .31 | .98 | .04 | .22 | OUT | steady hold |
| 42 | gnaw16 | low | 1.05 | 1.05 | 2.05 | 2.05 | -.20 | .20 | UP | steady hold |
| 43 | receive16 | low | .46 to .81 | .53 to .82 | .97 to 1.45 | .83 to 1.23 | -.14 | .16 | OUT | steady hold |
| 48 | tied16 | low | -.32 | -.32 | .45 | .45 | .10 | -.10 |  | steady hold |
| 49 | bite16 | low | 1.20 | 1.20 | .90 | .90 | -.15 | .15 | OUT | steady hold |
| 50 | ferry16 | standing | .08 | .95 to 1.18 | .31 | .50 to 1.10 | .04 | .22 | up part | steady hold |
| 54 | hear16 | low | .69 to 1.20 | .56 to 1.20 | .90 | .90 | -.15 | .15 | OUT | steady hold |
| 59 | drawBack16 | low | .70 | .25 to .80 | 1.50 | 1.38 | .21 | -.21 | UP |  |
| 64 | clutch16 | low | .90 | .55 | 1.90 | .50 | -.55 |  | UP | steady hold |
| 66 | jar16 | standing | .28 to .33 | .34 to .42 | 1.37 | 1.28 | -.09 | .27 | OUT | steady hold |
| 71 | share16 | standing | .29 | .38 to .80 | 1.37 | .97 to 1.28 | -.09 | .10 | OUT | steady hold |
| 76 | rope16 | standing | .03 to .24 | .63 to .90 | .68 | .30 to 1.02 |  | .13 | OUT |  |
| 80 | lamp16 | standing |  | .55 |  | 1.05 |  | .18 | OUT | steady hold |
| 82 | heed16 | standing |  |  |  |  |  |  |  | writes no arms; steady hold |
| 85 | knot16 | standing | .84 to 1.07 | .83 to 1.06 | 1.36 to 1.85 | 1.36 to 1.85 | -.43 to -.22 | .22 to .43 | UP |  |
| 92 | trace16 | low | .48 | .39 to .59 | 1.05 | .22 to 1.12 | .19 | -.18 |  |  |

**055zzzg-first-encounter**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 124 | mount16 | crouched | 1.12 | 1.06 | .15+.56k | .32+.51k | -.19 | .17 | out |  |
| 134 | stagger16 | bent | .48 to 1.48 | .61 to 1.61 | .35 | .35 | -.60 | .52 | OUT |  |
| 138 | castOff16 | lying | 0 to 1.70 | .34 to 1.34 | .25 | .25 | -.81 | .64 | up part |  |
| 142 | stamp16 | standing | .52 | -.32 |  |  |  |  |  |  |
| 143 | sitUp16 | on the floor | -.53 | .37 to 1.64 |  | .30 to 1.30 |  |  | UP |  |
| 144 | double16 | standing | .38 | .38 | 1.56 | 1.56 | -.49 | .49 |  |  |
| 145 | shove16 | bent | .80 to 1.55 | -.60 | .06 to 1.40 |  |  |  | out part |  |
| 146 | guard16 | standing | .92 | .52 to 1.52 | 1.48 | .14 to 1.76 |  |  | UP | steady hold |
| 147 | overreach16 | standing | .46 | .26 | .81 | .31 |  |  |  |  |
| 148 | evade16 | bent | .84 |  | 1.30 |  |  |  | UP |  |
| 149 | limp16 | standing | .23 to 1.23 | .40 | .35 to 2.20 | .92 |  |  | up part |  |
| 150 | grief16 | on the floor | .76 | .62 | 0 to 1.93 | 1.39 to 2.26 | -.36 | .34 | up part |  |
| 155 | tend16 | standing | 1.38 | 1.36 to 1.48 | .43 | .58 | -.12 | .13 | UP | steady hold |
| 156 | quiet16 | on the floor | .39 | .36 | .18 to .54 | .43 | -.50 | .31 | OUT | steady hold |
| 161 | recoil16 | standing |  | .35 |  | .68 |  |  |  |  |
| 681 | pin16 | kneeling on top | 1.2q rising | .9q rising |  | 1.2q rising |  |  | fight | the rest are fight clips |
| 694 | down16 | pinned | .93 | .88 | .44+k | .31+.95k | -.42 | .56 | fight |  |
| 701 | thrust16 | fight clip |  |  |  |  |  |  | fight | take data, `HH.encounterTakes.stab` |
| 702 | stabbed16 | fight clip |  |  |  |  |  |  | fight | same |
| 703 | fist16 | fight clip |  |  |  |  |  |  | fight | an119 clips |

**055zzzk-birthday**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 60 | supper16 | low | .66 | .84 to 1.03 | 1.03 | .58 to 2.06 | -.22 | .05 to .23 | up part | steady hold |
| 125 | supperBelly16 | low | .66 | .28 to .84 | 1.03 | .58 to 1.64 | -.22 | -.93 to .23 | OUT |  |

**055zzzl-ralena-memory**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 173 | expecting16 | standing | .15 | .1 | .42 | .3 | -.14 | .2 | out | then `cradle()`: right .23 / 1.26 / -.61, a forearm across the belly; steady hold |
| 177 | laugh16 | standing | .36 | .21 | .94 | .42 | .12 | .14 |  |  |
| 182 | witness16 | standing | .22+.98j | .14+.83k | .38+.3k | .3+1.94k-.82j | -.25 | .11-.27k | up part | gesture weights |
| 188 | seize16 | standing | 1.39 | 1.59 | 1.52 | 1.72 | .35 | -.91 | UP |  |
| 194 | loss16 | standing | .31 | .21 | .24 | .54 | .14 | .14 |  |  |
| 205 | oars16 | on the floor | 1.22 | 1.22 | .14 | .14 | -.06 | .06 |  |  |
| 219 | wrench16 | struggling | .3 to 1.95 | -.34 to .2 | .12 to .72 | .28 to .53 | .1 | .3 | part | live gesture |
| 239 | pullArm16 | standing | .72 | .82 | .62 | .74 | -.10 | -.18 | OUT |  |
| 247 | hug16 | bent | .86 | .86 | .95 | .95 | .50 | -.50 | OUT | steady hold |
| 254 | hunger16 | low | 1.04 | .98 | .68 | .19 to .81 |  |  |  |  |

**055zzzn-wood-performance**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | sickWood | bent | -.52 | .44 | .24 | 1.65 | -.34 | .16 | OUT |  |
| 14 | drinkWood | bent |  | .59 to .86 | .44 | 1.10 to 2.01 |  | .09 | up part |  |
| 18 | crownWood | standing | .16 | .27 to 2.13 | .76 | .30 to .54 | -.18 | .08 to .29 | up part |  |
| 23 | stumbleWood | bent | .23 to .70 | .18 | 1.10 | .62 | -.21 | .32 | out part |  |
| 27 | reachWood | standing | -.13 | .20 to 1.09 | .24 | .68 to .79 | -.26 | .14 | out part |  |
| 31 | fendWood | standing | .14 | .55 to 1.78 | .49 | .24 to .92 | -.49 | .08 to .87 | UP |  |
| 35 | muteWood | standing | .17 | .25 | 1.26 | .97 | -.09 | .12 | out part | steady hold |
| 39 | sleeveWood | standing | .21 to 1.07 | .14 | .64 | .82 | -.41 to -.37 | .13 | up part |  |

**055zzzr-mothers-stone**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 14 | mill16 | low | .44 | .48 to .64 | .72 | .45 to .68 | -.20 | .29 to .41 |  |  |

**055zzzt-water-party**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 6 | kit16 | low | .40 | .40 to .56 | 1.22 | .20 to 1.18 | .23 | -.16 | out part |  |

**055zzzv-round-up**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 38 | herd16 | standing | .72 to .88 | .72 to .88 | .22 | .22 | .85 | -.85 | out part | steady hold |

**055zzzw-whistle**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 22 | blow16 | fight clip |  |  |  |  |  |  | fight | an119 'cross' |
| 23 | lunge16 | bent | .40 to 1.40 | .40 to 1.40 | .30 | .30 | .20 | -.20 |  |  |

**055zzzzh-lisuna-hands**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 172 | brush16 | low | .48 | .78 | 1.05 | .30 | .19 | -.09 |  | steady hold |
| 180 | setDown16 | low | .29 to .79 | .38 to .70 | .57 to 1.37 | .28 to 1.28 | -.09 | .15 to .27 | out part |  |
| 188 | drink16 | standing | .29 to 1.19 | .38 to 1.33 | 1.37 to 1.97 | 1.28 to 2.03 | -.19 to -.09 | .15 to .27 | up part |  |
| 195 | tie16 | standing | .82 to 1.03 | .81 to 1.02 | 1.10 to 1.55 | 1.10 to 1.55 | -.51 to -.14 | .14 to .51 | up part |  |
| 203 | wrist16 | standing | .38 | .92 | 1.45 | .42 | -.12 | .10 | OUT |  |
| 208 | setBowl16 | low | .45 | .55 to .90 | 1.20 | .30 to 1.10 | -.15 | .14 | out part |  |

**055zzzzk-lisuna-morning**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 42 | stepSit16 | low | .95 | .95 | .95 | .95 | .06 | -.06 | OUT | steady hold |

**055zzzzq-two-steps-out**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 140 | caught16 | standing | .22 | .30 | .62 | .70 | .16 | -.16 |  |  |
| 141 | palm16 | standing | .08 | 0 to 1.42 | .30 | .18 | .04 | -.06 | up part |  |
| 142 | hideFace16 | standing | .22 to 1.00 | .30 to 1.00 | .62 to .82 | .70 to .82 | -.20 to .16 | -.16 to .20 | up part |  |
| 143 | held16 | standing | .50 | .50 | 1.25 | 1.25 | -.20 | .20 | OUT | steady hold |
| 144 | ears16 | standing | .10 to 1.42 | .10 to 1.42 | .30 to .95 | .30 to .95 | -.16 to .04 | -.04 to .16 | up part |  |
| 145 | laughOut16 | standing | .86 | .86 | 2.20 | 2.20 | -.30 | .30 | UP | steady hold |
| 146 | armIn16 | low | .72 | 1.50 | .60 | 0 to .24 | .30 | -.08 |  |  |
| 147 | hugHer16 | bent | 1.05 | 1.05 | 1.02 | 1.02 | -.42 | .42 | up part | steady hold |
| 148 | drop16 | low | .25 to 1.05 | .15 to 1.05 | .32 to 1.02 | .32 to 1.02 | -.42 to -.02 | .02 to .42 | out part |  |
| 149 | lift16 | standing | .22 to 1.17 | .30 to 1.20 | .42 to .62 | .40 to .70 | -.12 to 0 | 0 to .12 |  |  |
| 150 | sing16 | standing | .30 | .34 | .80 | .86 | .16 | -.16 | out part | steady hold |
| 154 | back16 | standing | 1.35 to 1.43 | 1.48 to 1.57 | 0 to .16 | .01 to .17 | 0 | -.03 | out part |  |
| 156 | backOff16 | standing | .63 to 1.00 | .31 to .87 | .50 | .52 to .82 | -.42 | .50 | OUT |  |
| 157 | passBowl16 | on the floor | .50 | .56 to .98 | .80 | .38 to .74 | -.02 | .02 to .22 |  |  |
| 158 | straighten16 | on the floor | .50 to .95 | .56 to .93 | .38 to .80 | .38 to .74 | -.02 | .02 |  |  |
| 159 | lap16 | on the floor | .46 | .46 | 1.20 | 1.20 | -.02 | .02 | OUT | steady hold |
| 161 | barUp16 | standing | .86 to 1.48 | .86 to 1.48 | .30 to .50 | .30 to .50 | -.02 | .02 | up part |  |
| 162 | pull16 | standing | .87 to .93 | .87 to .93 | .42 to .72 | .42 to .72 | .22 | -.22 | out part |  |
| 163 | pack16 | standing | .79 to .92 | .84 to .97 | .40 to .58 | .34 to .52 | .26 | -.26 |  |  |
| 164 | dig16 | standing | .73 to .93 | .87 to 1.07 | .30 to .59 | .09 to .38 | .20 | -.20 |  |  |
| 165 | lever16 | standing | .72 to 1.18 | .57 to 1.00 | .62 | .86 | -.18 | .06 | out part |  |
| 166 | heave16 | standing | .77 to .88 | .77 to .88 | .44 | .44 | .10 | -.10 |  |  |
| 167 | strike16 | standing | .50 | .50 to 1.84 | 1.10 | .38 to 1.50 |  | .10 to .26 | up part |  |
| 168 | tote16 | standing | 1.14 | .98 | 1.56 | 1.77 | .25 | -.62 | UP | steady hold |

**055zzzzt-the-days-after**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 171 | ground16 | on the floor | .86 | .86 | .72 | .72 | -.12 | .12 | OUT | steady hold |
| 172 | bowls16 | on the floor | .50 | .56 | .80 | .74 | -.02 | .02 |  | steady hold |
| 173 | slump16 | on the floor | .80 | .90 | 1.00 | 1.10 | -.30 | .30 | OUT | steady hold |
| 174 | eat16 | on the floor | .55 | .60 to .90 | 1.35 | 1.20 to 1.70 | -.20 | .16 | up part | steady hold |
| 176 | deadHeld16 | standing | 1.35 | 1.18 | .16 | .30 | .10 | -.18 |  |  |
| 177 | deadHeap16 | lying | 1.50 | .30 | .50 | .20 | .30 | -.50 | UP |  |
| 179 | deadReach16 | lying | 2.70 | .50 | .20 | .70 | .10 | -.40 | UP |  |
| 180 | shade16 | on the floor | .34 | .30 | .50 | .62 | .06 | -.08 |  | steady hold |
| 181 | brow16 | on the floor | 1.30 | .90 | 2.00 | .90 | -.26 | .20 | UP | steady hold |
| 182 | work16 | on the floor | .62 | .66 to .75 | 1.10 | .96 to 1.12 | -.30 | .30 | OUT | steady hold |
| 183 | cover16 | standing | 1.02 | .10 | 2.25 | .30 | -.42 |  | UP | steady hold |
| 184 | read16 | low | .70 | 1.01 to 1.10 | 1.30 | .24 | -.20 |  | OUT | steady hold |
| 185 | grave16 | low | .82 to 1.21 | .83 to 1.22 | .21 to .80 | .20 to .79 | .14 | -.14 |  |  |
| 186 | haul16 | standing | 1.06 to 1.18 | 1.06 to 1.18 | .40 | .62 | -.20 | .18 | UP |  |

**055zzzzv-bite-night**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 48 | face16 | low | 1.20 | 1.20 | .90 | .90 | -.15 | .15 | up part | steady hold |

**055zzzzz-landing-crawl**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 318 | crawl16 | crawling | 1.57 to 2.52 | 1.57 to 2.52 | .25 to 1.15 | .25 to 1.15 | .12 | -.12 | on the ground | the crawl rig (055zzzzz2) places the hands |
| 332 | lantern16 | standing | .15 | 1.35 | .45 | .55 | .04 | -.30 | UP | steady hold |
| 338 | swim16 | lying | 1.75 to 2.54 | 1.75 to 2.54 | -.23 to 1.50 | -.23 to 1.50 | -.67 to .10 | -.10 to .67 | UP |  |

**055zzzzz4-cliff-climb**

| line | pose | body | la | ra | lf | rf | lz | rz | hands | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 114 | climb16 | standing | 1.83 to 2.67 | 1.83 to 2.67 | .30 to 1.00 | .30 to 1.00 | .02 | -.02 | UP |  |

## 9. Sideways sign slips [C]

These set `lz` negative and `rz` positive where the pose means hands together. None is clamped off, so they show as written.

| Where | Meant | Each hand from the midline: now, with the sign turned |
| --- | --- | --- |
| `fold` 031:1055 | folded arms | .32 m at shoulder height, .07 |
| cold and shelter wrap 055zze:264 | "arms wrapped tight" | .30, .08 |
| comp16 055zzi-the-company:146 | "folded arms" | .27, .11 |
| `clutch16` 055zzzc:64 | arm clutched | .28, .11 |
| `pray` 031:1068 | praying hands | .26, .14 |
| after16 055zzzzi:62 | hurt arm held in | .25, .13 |
| bite16 hook 055zzzd:219 | same | .23, .15 |
| `laughOut16` 055zzzzq:145, `grieve` 031:1067 | hands to the face | .22 and .21, .16 |
| `herd16` 055zzzv:38 | arms spread, `lz .85 rz -.85` | crosses the arms; needs the opposite sign |

## 10. Who can hold a hand up, or a forearm level, with nothing happening

| Layer | How long | Do |
| --- | --- | --- |
| clasp + clamp | 8 to 20 s at a time, 40% of idle time | let the hands meet |
| cine69 count, guarded, resolve | the whole panel | lower, ease in on speech only |
| cold or shelter wrap (055zze:262, w up to .8 from shelter alone), heat: hand to the brow | as long as the state lasts | turn the sign; make the brow hand come and go |
| story `fold`, `hold`, `lantern16`, `held16` | a whole shot | sign for `fold`; the others hold something |
| contact18 scouts | the whole watch | lower, or break it up |
| commons63, memorial63, hold63 | as long as they stay | hands meet; soften |
| lifeAct mourn, facepalm in grief; `sit` | no end | sign, and an end |
| fidgets to head, collar, chin | 1.3 to 2.7 s, every 14 s with long hair or a beard | far fewer; hands must arrive |
| 009:65 | 3.2 s in every 14 to 18 | drop |
| waves | 1.3 to 1.6 s, no easing | ease, fewer |
| after16, bite16, sickness 055zzg:152 | days | keep; check signs |
| law `halt`, `sword`; fight guard | as long as it is active | keep |

`react125` and `folk54Act` do not exist in `source/main`. stare125 (055y:189) turns only the head. hand-motion16 (055zzzzw:46) moves fingers, wrists and forearm roll of story actors, not the arm. The clip-numbered (`IMG_`) idle code
is timing only: resting on one leg, clasp share and glances (023:475, 531, 586), idle fingers (055v:377).

## 11. Where to put one new layer

**File** `055zzzzzu-standing…js` (name reserved in `BUILDERS.md`): after stride, before 056. **One hook:** `HH.on('poseBones:pose', function (A, D, dn, o) {…}, { id, owner: 'claudeA', order: 46 })`.
Order 46 is free (45 is `stride16:trunk`). It runs after rows 4 to 13, so whatever they did to the arms is simply replaced, and before every state hook, so those still win: elder 112, crouch 1195, sit 1199, story 9000,
Lisuna's after-bite 9500, weather 99421, hunger 99431, sickness 99441, bite 99446, wounds 99450, comp16 99461, fire 99470, torch 99481, contact 180250, craft 190000, build 190060.

1. **Weight.** `HH.stride16.of(dn.uid).w` is 0 below .05 m/s and 1 above .42 (stride:299); use 1 minus that, eased per `uid` over about .4 s so nothing pops. If the record is missing or old, use `A.m`.
2. **Write** `la lf lz ra rf rz`. `lz` about -.02 (`rz` +.02) gives 8 degrees, because .12 is added later; about -.07 for Asha, Dara and Mira; Lisuna about -.035 (no .12, but her mesh hangs 6 out).
3. **Let the clamp go** by setting `o._ly` slightly negative and `o._ry` slightly positive. Any non-zero value makes both clamps step aside without editing an old file, and as a real turn-in (15 to 25 degrees) it lays the hands on the front of the
   thighs. The elbow limits go too: keep elbows within .09 to 2.42.
4. **Also reassign `armSpace16`** to a true elbow-height clearance less the .12 (about 0 to .07). Otherwise walkers, talkers and everyone the layer skips stay at 26 degrees, and arms jump at each hand-over.
5. **Hand back late.** Hooks after 46 that set their own arms inherit your `_ly/_ry`. Keep the six numbers you wrote; in a second hook at about 199990, if one has moved by more than about .3, set `_ly=_ry=0`. (Elders add up to about .15; that is fine.) My suggestion, not tried.

**Traps.** `o` is new every frame: keep state by `dn.uid`. `A.legs` is still null at order 46 for people whom a later hook sits or crouches, so test flags; `o.sit129` is only set at 1199, so test `SIT129.on` for the player.
The trunk layers can stay; the slow hip sine (006:837) and the 4 to 11 s weight shift (013) are separate clocks.

**Leave alone**

- Every `freeArms16` exclusion in section 4 (copy the list), plus `o.seat`, `A.legs` set, swimming, climbing.
- `pose117`, except none, `stand`, `watch`, `heed16`.
- Acts `w_*`, `i_*`, `*68`, `*110`, `sit mourn pray standpray winded flinch skin111`.
- A live hit reaction: it shares `o.react` with fidgets, so step aside while `cbReactOf` returns one (008:244).

**Switch off or subtract**

| Old layer | Why the hook is not enough | Do |
| --- | --- | --- |
| rest, clasp, talk arm, ARM78, fidget arms, act arms, cine69 arms | it is enough: overwritten | give talk, cine69 and the acts you keep (cough, shiver, wipe, rubhands) new arms in the layer |
| fidget head and trunk | `tp hp hr` still play, so a head tilts to a hand that isn't there | wrap `manner98PickQuirk`; return null for the four hand-to-head ones |
| 009:65 idle | sets `o.fight`; stride and your layer step aside | a later `cbPoseOf:filter`, same shape as 055zzzzzf:88 (`stage:'cbPoseOf#11', direct:1`), returning null for `st==='idle'` when it is not `hold63` or a lasso |
| `o.wave` | `ra=2.6` in one frame | own it: read the flag and ease |
| `argue` left over | `chatIcon` stays `''` | clear it when `chatT` runs out |
| `C117_POSE.watch` | runs at 9000 and writes its own arms, then gets clamped | reassign it without arms; `wall16 ferry16 palm16 lantern16` then keep your left arm |
| section 9 signs | they run later than 46 | fix each in place |

## 12. Tests that watch these numbers

- `tests/low-run.cjs:18` cuts the text of 023 between `function armSpace16` and `let thighL, shinL` and runs it: **don't rename or move those lines.** For Lisuna it wants the elbow more than .11 m below the shoulder and less than .09 m out sideways.
  By that measure everyone else fails today (.106 to .108 m) [C]; it only checks her.
- `tests/lisuna-body.cjs:42-43` elbow drop over .1; `tests/air-arms.cjs` jump arms. `tests/stride.cjs` records hands; I saw no assertion on arms.

## 13. Not found, not settled

- No picture shows an idle act, a builder, the `fold` pose or a mother holding a baby, so sections 6 and 9 are arithmetic.
- `qa/story/2-what-we-came-for.png`: Fray Tomás speaks with both fists raised at chest height. The scene's own numbers don't give that; `argue` fits best, `sword` second. Not proven.
- `qa/wounds/1-struck.png`: a villager with both fists forward. Which layer: not found.
- Whether the fire-warming crouch (055zzk:361-367) ever runs for someone standing: it returns when `A.legs` is null.
- Álvaro's exact clamp value. The fight clips' sideways signs. When and why the clamp was first added (the history here is too short).
