# Clashes: stride16 + cloth16 against what landed on main, 23-24 Dec 2026

Read at commit b07dda2. Everything here is from reading the source, the model files and earlier notes. No build, browser, server or test was run.
Labels: **[proved]** = shown by numbers in the files; **[reading]** = follows from the code, not seen on screen; **[untested]** = could not be decided.
All paths are under `/home/user/Esmaru-/source/main/` unless they start with another folder.

## 0. Ranked by what a player sees

| # | What is seen | Verdict | Whose | Fix size |
|---|---|---|---|---|
| 1 | Lisuna never sprints. Opening chase tops out at 4.22 m/s, half the 8.8 m/s sprint | breaks [proved] | old rule, 001 + 043 + 055zzj | 4 lines |
| 2 | Toes of Ralena, young Ralena, Asha, Dara, Oren and Ivo are drawn about 6 cm too low and 6 cm too far forward, in every pose | breaks [proved] | **stride** against 055zzz7b | 1 wrapper |
| 3 | Aulinai, the figure Lisuna follows, still has the old walk, no planted feet | gap [reading] | stride's `take()` | small |
| 4 | Seen from outside, Lisuna vaults, climbs and crosses with the pole in no pose: walking legs hang in the air | breaks [reading] | 055zzb/040/055zzzzz7; new shots expose it | medium |
| 5 | A leg wound: the hurt knee's bend is lost within 24 m, and the step that shortens is always the right one | half lost [reading] | stride + 055zzzzzf + 010 | 3 lines |
| 6 | A badly bleeding woman in a long dress can show a missing strip of shin under a lifted hem | likely breaks [reading] | cloth16 against 055zzzzze | 1 condition |
| 7 | Walking footsteps play while she crawls on her belly; her crawl also leaves shoe prints | breaks (sound); prints were there before [reading] | stride | 1 line |
| 8 | At a cliff's edge feet can float or sink in the new rock | likely [reading] | 055zzzzzl against any planted foot | small, helper exists |
| 9 | Moving in a fight, hips and arms sway about 2.4 times faster than before | breaks [reading] | stride's `P.bob` against 011:1352, 055zy-feet:115 | 2 edits |
| 10 | Lisuna's thorn/fall limp dips the lens out of step with her feet | mismatch [reading] | 055zzzzz6:215 | small |

## 1. The sprint bug (rank 1)

The lines:
- `001-physics.js:168` `let speed=(riding()?horseSpeed():4.4)*(typeof carrySpeed78==='function'?carrySpeed78():1);const surv=!isCreative();`
- `001-physics.js:169` `const wantSprint=P.sprint&&moving&&(!surv||P.stam>4)&&!(typeof carrySpeed78==='function'&&carrySpeed78()<1);`
- `001-physics.js:170` `if(wantSprint)speed=riding()?horseGallop():6.4;…` (drops the multiplier)
- `043-live-v119-3.js:691` `if (typeof carrySpeed78 === 'function' && carrySpeed78() < 1) return null; …` and `:694` `…add = (REF.sprint - REF.sprint0) * k;` (6.4 to 8.8)
- `055zzj-hunger-and-body.js:233` wraps it: `return v * api.cap()[2] * (PL.stuffed > 0 ? .88 : 1);`

**It hits Lisuna, not only odd founders.** Her cast body is seeded (`castDNA112('orig.lisuna','f')`, 029:58-65; no entry of her own in `CAST_SPEC112`; 055zzz8:46-51 and 055zzzb:541, 601, 632 use it).
Working the seed through gives fat .778, fit .944: 41 % body fat, stage 'fat' (from 40 % in women, 055zzj `FAT_AT`), so `.96`. 4.4 x .96 = 4.224 m/s.
`docs/LISUNA-HANDOFF.md:222` measured "Lisuna's 4.22 m/s (hunger and body cap the sprint here, real game behaviour)". It is not meant: her drawn mesh is lean, and the game's own lines say fat costs
wind, not running ("your wind is gone in a few strides"). `tests/lisuna-cinema-play.cjs:1396` (`own>3.5`) accepts it. Only the landing crawl is exempt (`055zzzzz:667` returns 1 while live). She is also capped at 88 stamina ('fat' `[.88,1,.96]`).
The default founder (fat .33, fit .79) is fine: ratio .992, stage ''.
A random body: about 30 % come out thin or worse and 2.5 % fat or worse (200,000 draws of the slider), so about a third of randomly made bodies never sprint.

Smallest correct fix (threshold .89 plus a scaled run):
```
001:168  const carry=typeof carrySpeed78==='function'?carrySpeed78():1;let speed=(riding()?horseSpeed():4.4)*carry;const surv=!isCreative();
001:169  const wantSprint=P.sprint&&moving&&(!surv||P.stam>4)&&carry>=.89;
001:170  if(wantSprint)speed=riding()?horseGallop():6.4*carry;…rest unchanged
043:691  const carry=typeof carrySpeed78==='function'?carrySpeed78():1;if(carry<.89)return null;…   and 043:694  …*k*carry
```
Lisuna then runs 8.45 m/s. Riding and flying are untouched (both wrappers return 1).

Every value that trips `<1` today, and what .89 does with it:

| Source | Value | Sprint after the fix |
|---|---|---|
| thin | .97 | yes |
| fat | .96 | yes |
| very fat, wasting | .90 | yes (their stamina caps, .75, already make it short) |
| stuffed ("You won't be running for a while.") | .88, or less with the above | no, as meant |
| logs carried (011:6914) | .84 .80 .76 .55 | no, as meant |
| starving / dying | .80 / .65 | no |

Other things that stop a run, all on purpose: `P.stam<=4`; `leg.pace<1` clears `P.sprint` (055zzzb:698: first encounter 'flight' .87, 'homeward' .67; goats .7-.88; steps .6; crawl .42); carrying a body (011:1239-1265); `PL.collapse`;
crouch in her act (055zzzb:674). Note: pace is applied to the stick, and 001 uses the stick twice, so `pace:.87` means .76 of the speed: "Keep running" in the first encounter is 3.2 m/s now, 3.3 after the fix.
038:125 (swimming) only scales, it has no such test.

Rerun after it: `tests/aulinai-lead.cjs` (asserts Lisuna never gets closer than 3.2 m; the runner's own rule is `clamp(4.6+(9-gap)*.7,2.4,8.2)`, and own speed + 1.5 under 3.5 m, 055zzzb:759-762, so it should hold), `hunger-body`, `landing-ways`, `stride`.
Her dress and the stride at 8.45 m/s have never been seen together in the chase.
A second, separate choice for the owner: give 'orig.lisuna' sliders that match her drawn body (029 `CAST_SPEC112`). That also changes her hunger, so it is not part of the smallest fix.

## 2. Toes of the six new people (rank 2)

- Stride moved the toe joint of every body that is not Lisuna's or Alvaro's mesh to the ball of the foot: `055zzzzzs-stride.js:177` `… if (O && D && !D.lisunaMesh && !D.alvaroMesh && O[23]) { … O[23][1] = O[25][1] = .023 * K; O[23][2] = O[25][2] = -BALL * K; }` (BALL .119).
  Before it was `023:825/827` `O[23] = [O[22][0], O[22][1], -.058 * K];`.
- `055zzz7b-people.js` skins its own mesh with joints **stored in the model file** (`e.O`, sent as `uO[0]`), exported while the old joint was in force (`tools/people/dump.cjs`: `const O=rig97Origins(r.D)`). Bones now turn about one point, the mesh about another.
- Shift that gives (from `game/characters/people/*.json`): Ralena dy -.067 dz -.061 m; young Ralena -.053/-.061; Asha and Dara -.063/-.060; Oren -.063/-.063; Ivo -.049/-.063. 1,071-1,076 points hang on each pair of toe joints, 393-397 of them wholly.
  Soles stand at y .001-.003, so the toes go under the floor and the forefoot is stretched. Always on, within 22 m (10 m on phones). The merge a19c693 did not deal with it.
- Smallest fix, next to `rigOrigins` in stride (`PEOPLEHAIR16` calls `PEOPLE16.take` through the object, so a wrapper is seen):
```
if (typeof PEOPLE16 !== 'undefined') { const old = PEOPLE16.take; PEOPLE16.take = function () { const e = old.apply(this, arguments);
  if (e && e.O && e.O16 !== e.O) { e.O16 = e.O; const K = e.J.dims.H / 1.75; for (const i of [23, 25]) { e.O[i * 3 + 1] = .023 * K; e.O[i * 3 + 2] = -BALL * K; } }
  return e; }; }
```
  The bind pose is unchanged by it (`p = T(O)·(p0-O)`); only the pivot moves. It stays right if the models are exported again later. Remember to undo it if `HH.stride16` is ever switched off by a setting that also restores the old joint (I did not find such a setting for the joint).
- Lisuna is right: own joints, flag `D.lisunaMesh`. Supplied bodies (055zzh) go through `rig97Skin`, which reads the live joints: right.

## 3. The rest of the ranked findings

**3. Aulinai keeps the old walk.** Cast with `pale:{uid:dna.uid,k:['tilt']}` (055zzzb:397); `take()` returns null for any `o.pale`. Same for every Pale One. If she should walk well in the chase, let `o.pale` through when its keys are only `tilt` and there is no `paleCapturePlant`/`paleFeedingGround`.
`tilt` moves only her head (`paleGlitch`, 011:536: `H1[2]`, `H1[0]`), so nothing else claims her legs. Other pale keys in that function do set legs: leave those out.

**4. No body pose for vault, climb and pole when the player is drawn by a scene.** `pk119Pose` (040:789) runs only for `o.player63` in third person (040:936-958). In Lisuna's act she is a scene actor (`chase16`), so nothing poses her, `take()` lets her through (the `PK119.a` test is only made for `player63`), and `P.onGround=false` puts
stride in its airborne table with the phase frozen. There was no pose before stride either, but the first-person view hid it; the new outside shots will not.
Also, in the open world the pole has no clip at all: `{ step:'pkStep', mantle:…, vault:…, climb:…, grab:…, wmantle:… }[a.kind]` has no `polecross` / `poledrop` (055zzzzz7:84, 89), `an119Apply` returns at `if (!c) return;` and `pk119Pose` still returns true.
Smallest step: in the shot director, keep her eyes as the view while `PK119.a` is set. Better: call `pk119Pose` for `chase16` too, and add two pole clips.
There is **no walking-with-pole or pole-planting pose anywhere** in 055zzzzz7, so stride overrides nothing there.

**5. Leg wounds.** `055zzzzzf-wound-motion.js` (order 99450): `if (leg) { … A.P0[0] -= k * .05 * give; A.P0[3] += k * sd * -.075 * give; A.T1[2] += k * sd * .06 * give; if (sd > 0) A.kR = … else A.kL = … }`. Hip dip, pelvis tilt and trunk lean survive; the knee bend (`kR/kL`) is
overwritten by `solveLeg` within 24 m; it never sets `o.gL/o.gR`, so the hurt leg takes full steps. And `GAITS.limp` (010:537) sets `o.gR=1-.55*w` for **any** hurt villager, so someone shot in the left leg limps on the right while wound motion dips on the left.
Fix in the `if (leg)` block: `if (sd > 0) { o.gR = Math.min(o.gR ?? 1, 1 - .35 * k); } else { o.gL = Math.min(o.gL ?? 1, 1 - .35 * k); o.gR = 1; }`. Stride reads both in its own `rig97Write`, after all hooks, so this order works.
Dying, hands on the wound, stagger poses: set `A.legs` or only arms, so they work.

**6. Hem and hidden leg.** `055zzzzze-wounds.js:64` `uWd.w>0.&&vWq.w>6.5&&skin+leather>.5&&vWq.y>-uWd.w)discard;` hides skin and boots down to 78 % of the leg under a long dress (`hangs()` :142), set at :152 when `corpse || o.fight.st === 'die' || r.w.length && r.loss > .3`. It assumes the
hem hangs straight. Cloth16 lifts the hem over a forward knee, so the living walker can show a gap. Fix: for the living (`!corpse && !(o && o.fight && o.fight.st === 'die')`) send 0 while `HH.cloth16 && HH.cloth16.on && HH.cloth16.patched`. The dead are fine: cloth16 lets go lying down.
Women in island clothes (ISW117) are not affected.

**7. Crawl.** Crawl speed at full stick is about .6 m/s (4.4 x (.883 x .42)²). Old step sound needed over 1 m/s (001:200); stride's `fall()` only asks .25 m/s, so soft steps (level .22, 055-recorded-effects:50) now play under the crawl's own sand sounds. Prints: the old tracker had no crawl guard either, so they are not new, but
they are still shoe prints under a belly. One line covers both, in `onFoot()` (055zzzzzs:224): `try { if (CRAWLRIG16.live()) return false; } catch (_) {}`. That also freezes `P.bob`; `eyes()` (055zzzb:277) then loses its walking sway in the crawl, which seems right but look at it.
A slow sneak (under 1 m/s) used to be silent and now has quiet steps at the same level (.22). [reading] No detection rule reads the sound.

**8. Cliff edges and cave mouths.** 055zzzzzl and 055zzzzzk replace the drawn ground with a blurred, rough rock surface wherever the land drops 3 m or more in one step, and round cave mouths. "Walking is unchanged: the blocks underneath are the same", so `terrainPoint111` / `rig97GroundY` and the drawn rock
now differ there: roughness amplitude .44 inside the steep columns, and the rock sinks up to .36 m below the ground at its rim. Stride's `gy()` (:189) takes `API.ground` first, and nothing sets it yet. The crags export the drawn height on a half-metre grid: `HH.crags16.seatAt(x, z, y)` (returns y where there is no crag,
the rock top minus .05 where there is, NaN if more than 1.8 m off). Cave mouths export no height. This is about the feet only; the whole body still stands on the blocks.

**9. Fight sway.** `P.bob` is now stride's phase (`P.bob = PG.ph`, :249): about 4.5 rad a metre walking, was 1.9. Third-person drawing passes `(P.bob||0)*1.8` (011:1352, 055zy-feet:115). While walking the phase is replaced, but `gait104Track` steps aside for `opts.fight`, so in a fight stance hips and arms run on
about 8 rad/m, was 3.4. Fix: drop the `*1.8` in both when stride is live.

**10. Lisuna's own limp** (055zzzzz6:215) dips the lens on `Math.sin(performance.now() * .001 * (4.2 + v * .9))`. Use `HH.stride16.player.ph`, and set `o.gL` or `o.gR` on her actor so her feet limp in outside shots.
`limp16` (055zzzg:149, used at :855, :874, :923) bends only trunk and arms: in the first encounter she holds her belly but strides evenly. Not a new break; a `gR` there would sell it.

## 4. Verdict per interaction

| New on main | Verdict | Why |
|---|---|---|
| Landing crawl and crawl rig (055zzzzz, 2) | works, except sound (7) | `take()` excludes `crawl16`; the pose sets `A.legs` (:320, :340) |
| Cliff climb (4-cliff-climb) | works | `climb16` sets legs and plant; `P.onGround=false`, no footfalls |
| Shepherd's pole (7) | nothing overridden; no pose exists (4) | |
| Bone blade, dosed food, Lisuna's kit, safe house, the common, leaf light, falling leaves (8, 9, a, c, m, 5) | works | no use of legs, hips, walk phase or ground height |
| Bodies (b), blood on things (i), bleeding (h) | works | corpses are excluded (`o.corpse63`); shader parts go through `BODYGL16`, not my anchors |
| Wounds (e) | see 6 | |
| Wound motion (f) | half (5) | |
| Blood maps (g) | works with my patch | see section 6 |
| Avela (j) | works | only `A.P0[1]`, and `loss16` sets legs |
| Cave mouths, crags (k, l) | see 8 | |
| Lisuna's body and skin (055zzz7, 7a) | feet work; **cloth16 does not reach her dress** | her dress is its own mesh and program. It ends at the knee (y .45) and is tied only to the two thighs, blended over the middle 9 cm: no shin can come through, but on long steps it opens like shorts |
| New people (055zzz7b, 6za, 6zb) | skirts on legs and planted feet work; toes break (2) | clothes stay on the native mesh and my shader; `uBare16` hides only skin, face, hair. Only Lisuna takes the "loose arms" branch (`D.lisunaMesh`): FACTS.md is wrong that all of them do |
| Hands (055va) | works | not touched by either |
| Sitting (055z, order 1199), supper, Ralena at the table | works | `A.legs` set at every stage of sitting down and getting up |
| Slope legs and lean (043 `feet()`, 051) | no fight | both step aside when stride runs: 043:498 `if (!A.legs…) return`, 051:869 needs `!A.legs` but runs inside stride's write, where legs are set |
| Carrying a person (011, 040) | works | stride has the legs; `carryPose63` / `shoulderStep16` only set arms, trunk and hip height |
| First encounter walk | works (phase from the player's clock) | `chase16` set at 055zzzg:442, 875 |
| Memory of Ralena, dragging (055zzzl) | works, old look | `blendLegs` always writes `A.legs` from the old walk, so stride is off for those four |
| Cold, sick, hungry, digging, company poses | work | they change trunk, arms, `P0`; the feet stay planted under the lowered or swaying hips |
| Island clothes (ISW117) | works | cloth is solved against the final bones |

## 5. Who has the legs

- Stride decides in its own `rig97Write` (055zzzzzs:554), **after every hook**: if a hook set `A.legs`, or `o.air124` is set, the hook wins and stride only remembers the feet. Otherwise stride writes legs, plant, hip height and arms' limits, and within 24 m `solveLeg` rewrites thigh, shin, foot and toe.
- So: set `A.legs` to own the legs; `kL/kR`, `kl/kr`, `sw` alone are lost near the camera; `P0`, `T1`, `H1`, arms, `o.gL/gR/gKb/gSt`-style options survive.
- Never touched by stride (`take()` returns null): `viewmodel63 armsOnly63 fight corpse63 seat ride hang110 livingCarried63 shoulder119 pale paleCapturePlant paleFeedingGround`, pose `crawl16`; for `player63` only: riding, flying, swimming, `PK119.a`.
- Scene poses **without** legs, so stride stands or walks under them: greeting16 watch hold point wave oath carry reach place wall16 ferry16 jar16 share16 rope16 lamp16 heed16 knot16 thrust16 stabbed16 fist16 herd16 blow16 lunge16 setDown16 drink16 tie16 wrist16 setBowl16 lantern16 limp16 double16 guard16 overreach16 recoil16 castOff16 expecting16
  laugh16 witness16 ears16 laughOut16 barUp16 pull16 pack16 dig16 lever16 heave16 strike16 tote16 cover16. All stand or walk, except `castOff16` (055zzzg:138, 526): she is thrown off his back, hips go to .18 m and she tips flat while the legs are solved to the ground. The old solver did the same. [untested] how it looks.
- Every other scene pose sets legs itself.

Order of wrappers, outermost first. `poseBones`: cloth (t:79), stride (s:549), 038:820, 038:420, 024:380, 023:636, 023:371, 006:692. `rig97Write`: stride (s:554), crawl rig (2:297), 052:123, 051:868, 040:122, 023:1238.

Hooks on `poseBones:pose`, in running order (63 `HH.on` plus Sol's `mvOn` at 1195):
45 stride16:trunk · 106 025:417 ivo head · 111 028:1119 · 112 028:1179 · 118 035:152 drums · 118 039:1021 anim119 · 119 039:763 brawl · 130 039:759 · 300 038:808 walk119 · 900 028:345 hang · 900 038:377 swim · 1180 033:179 rope · 1181 034:233 baby · 1190 040:952 outlaw · 1191 040:984 · 1195 043:505 move1194 · 1195 055x:214 jump ·
1197 055y:189 · 1199 055z:106 sit · 1210 055zi:101 · 1211 055zk:103 · 1212 055zl:136 · 1220 055zm:39 · 1300 055zn:56 bath · 1310 055zy-outfit:81 · 8990 055zzzl:169 · **9000 031:1074 scene poses** · 9001 055zzzzq:172 · 9100 054m:429, 055zzzk:85, 055zzzl:170, 055zzzzzj:64 Avela · 9120 054n:47 · 9150 055zzzx:132 · 9160 055zzzy:80 · 9170 055zzzzc:185 ·
9500 055zzzzi:62 · 40000 036:297 · 99000 055zy-feet:91 kick, 055zzzzz2:315 crawl hands · 99100 055zzzzw:46 hands · 99200 055zzzi:38 · 99234 055zkz:143 · 99421 055zze:258 cold · 99431 055zzf:143 digging, 055zzj:336 hunger · 99441 055zzg:152 sickness, 055zzzzm:239 eating · 99446 055zzzd:219 bite · 99450 055zzzzzf:63 wound motion · 99461 055zzi:142 ·
99470 055zzk:346 fire · 99481 055zzz2:88 torch · 99491 055zzm:156 cooking · 99497 055zzn:123 · 99633 055zz:85 · 99640 052:687 · 99641 055zzx:88 · 180100-190060 052:829, 915, 967, 1093, 1128 · 235000 055zs:137.

## 6. The shader patch

- `mkProg` wrappers, outermost first: **cloth16 (055zzzzzt:51)**, cave mouths (k:103, fragment), first-person blood (g:227, fragment), fire look (055zzj-fire:328, fragment), face capture (055w:130, vertex strings I do not use), 054:67, 036:1279, 031 (`mk0`, itself wrapped by blood maps g:110), 022, 014:707. `055zzz6zb:40` swaps `mkProg` only while the people's program is built, edits other strings, then calls mine.
- My anchors in the people's vertex shader are all still there and nobody else edits them: `mat4 M1=boneAt(aB);`, `float fx=aB-floor(aB+.02);wp.xyz+=uSw*fx*2.4;…`, `void main(){float w=aJ.y;`, and the two soft ones (`if(w>.001){wp=mix(wp,`, `vN=normalize(n1);`). Mine edits nobody else's. It matches in either order, and a failed compile falls back to the old cloth.
- [untested] compiling it. The vertex shader now also carries `uWo uWp uWq uRotB`; on a phone without vertex textures the uniform count should be checked.

## 7. `P.bob` and `P.stepD`

- `P.stepD`: only 001:200 and stride. Fine.
- `P.bob`: 001:688 uses `P.bobY16 ?? …` (my edit survived the merge) · 007:945 and 055t:668 first-person hands, 055zzzb:277 her eyes (now in step with the feet) · 011:1341 · 038:163 sets 0 · scene bodies 055zzzb:376, 055zzzg:442/875, 055zzzzq:411 pass `P.bob*1.8`, replaced by the player's clock · 011:1352 and 055zy-feet:115, see rank 9.

## 8. The merge

My small edits survived: 001 (`P.bobY16`), 014 (`heldPoses84`; the only other change there is fog and sea). 023 gained forearm roll (`o.roll16`), 038 a swimming bed taken from the drawn slope, 039 mist, 052 a skin colour, 032 cloth resting on the drawn slope. No change to 006, 024, 040, 051, 055x. The diffs of 031 (101 lines), 055zzz6 (37) and 055zzzc (76) were not read line by line.

## 9. Not mine, found on the way [reading]

- **Blood maps no longer reach the new skin.** 055zzzzzg:105 looks for `attribute vec4 aJ,aW,aM`; the lead skin (055zzz7a:94) has `attribute vec4 aJ,aW,aK,aS;`. Lisuna and the six show only the plain `uBlood` stain, not where the blood landed.
- **Four poses give up when `A.legs` is null, which it is for anyone just standing:** eating someone alive (055zzzzm:240), throwing into the fire (055zzn:124), cooking (055zzm:157), burning people (055zzk:347). Seen from outside they may never play for a standing body. Give them their own legs buffer instead of returning. Matters if the eating pose is to be reused.
- 055zzzl:793 sets `chase16=false` for Ralena's body in the raid memory: her legs follow the ground, but the step sound runs on the player's clock and may not match.

## 10. Could not check

Anything on screen: all labels [reading] need one look. How castOff16, the hem gap and the feet on crag rims really look. Cost of the longer shader on phones. Whether Lisuna's half-and-half skirt holds at a full sprint.
