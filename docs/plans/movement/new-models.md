# New models: how close to the body their arms can hang

24 Dec 2026, read-only. Code read at `f20f14d`; the arm code is unchanged since `b07dda2`. **[C]** read in the code or the model files. **[M]** worked out by
my node scripts from the stored joints and vertices with the game's own matrix order. **Nothing here was seen on screen.** File names are shortened to their number (023 = `source/main/023-visuals-v94.js`).
"Out" = upper arm from vertical, seen from the front. "Total" = everything added up, bind pose included. Angles in degrees; pose numbers (`la`, `lf`, `lz`) in radians.

## 1. Read first

1. **The models are not in an A-pose.** The ordinary bodies, Ralena, young Ralena, Asha, Oren, Dara, Ivo and Don Álvaro have upper arms at **0°** in the bind pose. The first 6.9° comes from
   `HMB.ab` (.12 rad, 011:299), added at 023:1343; the other 17.8-19.5° from `armSpace16`. Only Lisuna's own bind is an A-pose, 6.0°. (FACTS.md says otherwise. It also gives the `loose` branch to all
   the new models: only `D.lisunaMesh` has it; the rest go through `-room`.)
2. So for everyone except Lisuna **`lz = rz = 0` already gives 6.9°**, and `room` should be `max(0, target - HMB.ab)`.
3. **The arm rule stands in two places** and both must change: 023:1282-1308 and 055zzzzzs-stride.js:499-508 (its own copy, used for nearly everyone standing or walking).
4. **`armSpace16` asks for room in the wrong place:** it keeps the ELBOW outside the widest of waist, shoulder and hip, but the hips are at WRIST height. All six people hit its .34 ceiling. What really limits the arm
   is the forearm, the palm and the curled fingertips against hip and skirt.
5. **Bending the elbow frees more room than opening the shoulder.** With `la .12-.15`, `lf .45` (26°), **8° is clear of the clothes for all six people** and for about three ordinary bodies in four.
   With a straight arm (`la 0, lf .1`) the same people need 12-17°.
6. **Lisuna is already at her limit** (drawn at 12.9-15.7°; the least that clears the dress is 13.4°). Her baked dress has no cloth physics. Bringing her arms further in needs the dress narrowed (section 6).
7. Don Álvaro (= Mateo, one mesh): his coat sleeve meets the coat's side under the arm, hidden, below 11°. His forearm slants another 8° outward in the mesh itself.
8. One angle cannot serve all ordinary bodies (least 2-25°): measure it once per body and store it on `r.D` (section 9).

## 2. How the rig drives them

- One rig, 56 bones, for everybody. Every model is skinned `bone * (point - joint)`: `(A*vec4(aP-uO[int(aJ.x+.5)],1.))*aW.x+...` (055zzz7:138; same at 055zzz7a:102). **There is no retargeting:** a bone's
  rotation is a turn away from that model's own bind pose, and nothing makes up for a different bind. The only allowance is that Lisuna skips `HMB.ab`:
  `const mbS = (D.mbS && !D.lisunaMesh && typeof HMB !== 'undefined') ? HMB.ab : 0;` (023:1343). Her bind is 6.0° and theirs 0 + 6.9°, so **the same `lz` gives everybody the same angle within 1°**
  (055zn:64 and 055zzzzzf:25 allow .12 for Lisuna too: right within 1°).
- `hTRS` turns in the order roll, pitch, yaw (`R = Ry * Rx * Rz`, 006:689). Upper arm: `hTRS(L[3], lu[0], lu[1], lu[2], la - lClavRx, o._ly || 0, lz - mbS);` (023:1344), right `rz + mbS`.
- **Lisuna** (055zzz7): `Object.assign(D, data.dims, { lisunaMesh: true, torso: … })` (:91); `rig97Origins` gives her own 26 joints and moves the finger joints onto her hands (:95-104); `meshFor` returns an empty
  mesh (:107-112), so she has no ordinary vertices, no clothes physics and no body profile. Her files give only H, legLen, ua, fa, thigh, shin, shX, hipX, headH, torso, neck, faR: `waH`, `shH`, `hipH`, `uaR` are left over from her DNA's ordinary body.
- **Don Álvaro** (055zt:51-52): the same way with `alvaroMesh:true`; `HMB.ab` IS added, and `room` works out at about .323 from a mixture of his own and the ordinary sizes.
- **The six people** (055zzz7b) set **no D field at all**. They are posed with the ordinary body's `D` and joints; the shader subtracts their stored joints (`gl.uniform3fv(u['uO[0]'], e.O)`, :109). If the two
  sets differ, flesh shifts by the difference (section 10). Clothes stay the ordinary mesh's (055zzz6zb hides only the old skin).
- `D.lisunaMesh` is read at 023:1286, 023:1343, 055zzz7:96, 055zzzzzg:68, stride:165, 167, 177, 501. `D.alvaroMesh` at 055zt:52, 055zzzzzg:68, stride:165, 167, 177. `D.mbS` is a body scale, not an angle; `HMB.fa` (.1) is never used.

## 3. The rule that opens the arms

023:1226-1230 (`freeArms16` is at 1231-1237)
```js
function armSpace16(D,O){
  const half=Math.max(D.waH||0,(D.shH||D.shX)*.83,(D.hipH||0)*.9);
  const rest=Math.min(Math.abs(O[4][0]),Math.abs(O[6][0]));
  return Math.min(.34,Math.max(.085,(half+(D.uaR||.05)+.009-rest)/Math.max(.1,D.ua)));
}
```
023:1287, 1290, 1305 and stride:502, 504
```js
const loose=Math.min(.145,room)+.024*Math.sin(t*1.9);            // Lisuna
lz=-loose-.036*Math.max(0,swing);rz=loose-.036*Math.min(0,swing);
}else{lz=Math.min(lz||0,-room);rz=Math.max(rz||0,room)}          // everyone else
} else { A.lz = min(A.lz || 0, -R.room - .05 * r); A.rz = max(A.rz || 0, R.room + .05 * r); }   // stride
```
- Before the .34 ceiling, `room` would be: Mira .469, young Ralena .457, Asha .474, Dara .456, Oren .365, Ivo .356. Mira's real half-width at elbow height is .131 m; the rule uses .216 [M].
- stride keeps `room` once per person (:167-168, keyed on `D` sizes at :165). A new per-body value must be in that key or be read from `D` directly.
- **Trap:** `freeArms16` is false when `o._ly||o._ry` is set. A lasting upper-arm yaw (to bring a hand in front) switches the whole rule off, in both places.
- The elbow floor `Math.max(.09,-la+.13,…)` (023:1307, stride:506) is where a better one fits (section 5).

## 4. Bind poses [M, from the stored joints]

Vertical = 0. Side plane: + = forward. "Flesh" = middle of the visible limb, where it differs from the joint line.

| Model | upper arm out / fwd | forearm out / fwd | Remarks |
|---|---|---|---|
| Lisuna | **6.0 / 7.4** (flesh 6.2-6.4 / 0) | 5.8 / -10.2 (flesh 5.4-6.3 / 0.8) | supplied as a T-pose, "swung down 84°" (docs/LEADS-LOOK.md:49; `DOWN`, tools/leads/shape_arms.py:25). Elbow joint 45 mm in front of the arm's middle: bending also lengthens the elbow |
| Mira (Ralena), young Ralena, Asha, Dara, Oren, Ivo | **0 / 0** | 0 / 0 (flesh 0-3.5 / ±4) | joints copied from the ordinary body |
| Don Álvaro / Mateo | **0 / 0** (flesh L 0.9, R 6.9) | **L 8.3 / 4.5, R 8.2 / 1.5** (flesh L 6.0, R 8.9) | shoulder 56-63 mm forward of the hips |
| Ordinary bodies | **0 / 0** by construction (010:589 `O[4]=[O[3][0],O[3][1]-D.ua,0]`, 023:819-823) | 0 / 0 | supplied sculpts: flesh within about 1°, except the man's elbow, about 7° back |

Joints in metres (left arm x is negative):

| | shoulder x | shoulder / elbow / wrist y | hip x, y | waH / shH / hipH | ua / fa | uaR / faR | H |
|---|---|---|---|---|---|---|---|
| Lisuna | .157 (elbow .184, wrist .208) | 1.280 / 1.019 / .791 | .109, .805 | - | .264 / .234 | - | 1.600 |
| mira-vale | .172 | 1.411 / 1.167 / .988 | .126, .965 | .203 / .222 / .240 | .244 / .178 | .061 / .047 | 1.751 |
| ralena-young | .174 | 1.399 / 1.144 / .937 | .107, .909 | .188 / .228 / .216 | .256 / .207 | .061 / .047 | 1.751 |
| asha-wren | .169 | 1.383 / 1.139 / .966 | .124, .943 | .201 / .222 / .235 | .244 / .173 | .064 / .048 | 1.727 |
| dara-wren | .164 | 1.385 / 1.140 / .966 | .124, .944 | .195 / .214 / .227 | .244 / .175 | .063 / .048 | 1.727 |
| oren-clay | .196 | 1.433 / 1.193 / .995 | .133, 1.026 | .199 / .249 / .218 | .241 / .198 | .068 / .051 | 1.806 |
| ivo-reed | .192 | 1.427 / 1.169 / .934 | .114, .949 | .184 / .245 / .195 | .258 / .235 | .066 / .050 | 1.797 |
| Don Álvaro | .197 (wrist .235) | 1.415 / 1.182 / .918 | .098, .930 | - | .233 / .268 | - | 1.720 |

**Files:** `game/characters/people/<name>.json` holds `origins` (26 joints), `dims`, `hands.wr`, `blocks`; the `.bin` 48-byte vertices (place at 0, four bones at +20, four weights at +24). `game/characters/lisuna/lead.json` + `lead.bin` are the same; her dress is `clothes.bin`,
32 bytes a vertex (place at 0, bones at +24, weights at +28). `game/characters/don-alvaro/model.json` + `mesh.bin`, `arms.bin`, `outfit.bin` (25, 25 and 26 floats a vertex: bones at 17-20, weights at 21-24, place counted from the first bone; 56 joints).

## 5. The least safe angle for each model [M]

**How:** posed each model's own arm vertices (Álvaro: the coat sleeve) plus the hand (055v bone layout, resting curl, wrist bent .13 rad) with 023's arm matrices, turned the shoulder in until the lower arm or hand
came within 3 mm of the skin (first number) or touched the clothes at rest (second number), forearm twist 0; a scan in quarter degrees agreed within .3°. Clothes = the 032 garment shapes, Lisuna's dress, Álvaro's coat.

| Total now | free standing now, about `la .30 lf .32` ¹ | `watch`, most mission actors: `la .08 lf .30` | old rest `la .12 lf .32` | **`la .12 lf .45`** | `la .15 lf .45` | straight `la 0 lf .1` | **Use** |
|---|---|---|---|---|---|---|---|
| Lisuna 12.9-15.7 | 2.0 / 10.4 | 9.5 / 13.3 | 8.4 / 13.4 | 6.8 / 13.4 | 5.7 / 13.3 | 10.3 / 17.4 | **13.4** (dress as it is); 9.5 with `la .30 lf .45`; 9-10 with the dress narrowed |
| Mira (Ralena) 26.4 | .5 / .1 | 8.5 / 12.8 | 4.7 / 9.2 | 4.1 / 8.0 | 3.6 / 7.0 | 13.5 / 16.6 | **8** |
| young Ralena 26.4 | 1.2 / .1 | 9.0 / 13.3 | 3.8 / 10.2 | 3.1 / 6.6 | 2.8 / 5.5 | 13.3 / 16.5 | **7** |
| Asha 26.4 | 1.6 / 0 | 9.4 / 11.9 | 5.1 / 8.1 | 4.4 / 6.3 | 4.0 / 5.7 | 13.5 / 15.6 | **7** |
| Dara 26.4 | 0 / 0 | 9.1 / 11.8 | 5.1 / 7.9 | 3.7 / 6.5 | 2.4 / 5.3 | 12.8 / 14.6 | **7** |
| Oren 26.4 | 2.8 / 2.4 | 7.8 / 10.3 | 4.3 / 7.4 | 4.2 / 6.2 | 4.0 / 5.3 | 11.2 / 13.3 | **7** |
| Ivo 26.4 | 0 / 0 | 5.1 / 8.1 | 0 / 3.0 | 0 / 1.2 | 0 / .3 | 9.7 / 11.9 | **6** |
| Don Álvaro about 25.4 | 9.1 / 10.4 | 9.5 / 11.0 | 9.5 / 11.4 | 9.5 / 11.3 | 9.8 / 11.5 | 9.2 / 10.7 | **11**, or 7-8 with 11-14 mm of hidden overlap in the armpit |

¹ `ARM78` (011:6734) pushes standing arms .2 rad forward (the trace in `scratchpad/idle/trace.log` shows `la` .17-.31 on arms at rest); `watch` (031:1062) sets `la .08 lf .3` afterwards. "Use" goes with `la .12-.15, lf .45`: there `lz = 0` (6.9°) is enough for all of the six but Mira, who needs `lz` .02. To leave a skirt room to lie between hand and hip as well (30-40 mm) add 1.5-2.5°.

**Least elbow bend that keeps the hand off the clothes**, forearm in line with the upper arm:

| out | la | Mira | young R. | Asha | Dara | Oren | Ivo |
|---|---|---|---|---|---|---|---|
| 7° | .05 | .68 | .56 | .54 | .57 | .46 | .39 |
| 7° | .12 | .53 | .39 | .42 | .39 | .35 | .27 |
| 7° | .20 | .33 | .25 | .19 | .19 | .20 | .14 |
| 8° | .12 | .46 | .37 | .33 | .32 | .32 | .24 |
| 10° | .05 | .45 | .47 | .43 | .41 | .37 | .25 |
| 10° | .12 | .32 | .34 | .30 | .28 | .25 | .14 |

At 7° this is close to `lf >= .68 - 2.1*la` (Mira: `+.1`). It fits the reference sheet as read in `who-stands-how.md` section 2 (6-10° out, elbow 12-28°). Lisuna at 7-8° needs `la .30, lf .55-.61`; with `la .12` no bend clears the dress below 12°.
**Hands apart / height:** now .42-.45 (Lisuna .35, Álvaro .52); at 7° .25-.28; at 10° .28-.31 (sheet: .22-.31).

## 6. What tears or pokes through at 6-8°

- **Shoulders and armpits: nothing tears.** 7° is almost the pose the people were modelled in, so it strains the skin less than today's 26°. Armpit gap at 7°: people 20-42 mm, Lisuna 24 mm. Álvaro: inner sleeve 32 mm inside the coat's side at the armpit, hidden; none of it shows outside.
- **The six people, arm too straight:** fingertips first, then palm. At 7° with the `watch` arm (`la .08 lf .30`) they are 26-44 mm inside the clothes (Ivo 6), and all but Ivo 3-12 mm into the thigh itself.
- **Their skirts push back only in part.** 032 pins the pieces to hips, chest and head, never to an arm, and pushes the cloth off `ISW117_LIMBS = new Set([3, 4, 5, 6, 18, 20, 19, 21])` (032:380): upper arm, forearm, hand. **Fingers (26-55) are not in it, so they go through.**
  If an arm is already inside the cloth's rest shape when a scene starts (cut, jump over .9 m, gap over .5 s: 032:418, 429) the skirt can settle over the hand.
- **Lisuna, below 13.4°:** forearm and hand go into the dress: 45 mm deep at 7°, 24 mm at 10° (`la .12 lf .32`). Her bind wrist (x .208, y .79) is itself inside the dress (.234 wide there). The dress is drawn in every view with no condition (055zzz7:229-231) and does not collide.
  Half-width at the side, dress / skin, mm: y .95 189/143 · .90 208/172 · .86 216/196 · .82 225/211 · .78 234/212 · .74 241/199 · .70 249/183 · .66 256/172. So it can give 14-22 mm beside the hip bone and 42-84 mm where the fingers hang. Pressing it in there (shader, or a new bake) allows 9-10°.
- **Forearm turned inward:**
  - Hanging straight down seen from the front (it must lean in at the elbow by as much as the upper arm is out). Clear of the clothes at 7-10° with `la .30`, any bend; with `la .15` it needs `lf` .57 Mira, .54 young Ralena, .53 Asha, .50 Dara, .48 Oren, .29 Ivo at 7°. With `la .05`, `lf .35` it sinks 35-64 mm into the skirts.
  - Turned in 9° with `_ly` costs 1.5-2° (cloth: Mira 10.1, young Ralena 8.8, Asha 8.8, Dara 8.8, Oren 8.1, Ivo 3.8 at `la .10 lf .42`).
  - Lisuna: straight down clears the dress at 7-10° only with `la .30, lf .57-.69` (or a forearm almost level). Álvaro: fine from `la .15` or `lf .5`; this is the one model that WANTS an inward lean (5-8°) to undo the mesh's slant.

**Which cloth follows an arm:** Lisuna's dress only where it lies over the LEFT shoulder (354 vertices, y 1.20-1.35, on bone 3; 30 on the right); bringing the arm in from 14° to 7° shifts it by at most 12 mm. Álvaro's coat sleeves (bones 3-6, 16, 17, 19, 21); his coat skirts follow hips and thighs.
Ordinary sleeves use the skin's own weights, so they follow. **Not following:** ordinary cloak (bone 1, 006:618), skirts and tunics (bone 0, 006:616), all of 032's skirts, capes and shawls. Capes hang better on lowered arms: they are fitted to a body with vertical arms.

## 7. Elbow, forearm and wrist: where they are turned

- **Elbow: x only.** `hTRS(L[4], lfa[0], lfa[1], lfa[2], lf, 0, 0);` (023:1347). No sideways lean exists anywhere. A lean is one number here: left `-cv`, right `+cv` = forearm outward; the other signs = inward. It should fade as the elbow bends.
- **Twist:** `const lTwist = lz * .45 + Math.sin(ph) * -.10 * m + (o.carry63 || o.work ? .35 : .12);` (023:1350), plus `o.roll16`. Positive on the left turns the palm FORWARD. **Side effect:** with `lz` going from -.34 to 0 the twist goes from -.03 to +.12, so palms turn 9° the wrong way.
  In place of `.12` / `-.12`: 0 = palm flat to the thigh; -.1 to -.2 (left), + (right) = palm a little back, thumb forward. With the elbow at .45 this costs next to nothing (.5° at most); with the straighter `la .12 lf .32`, .2 costs 1.5-2.7°.
- **Wrist:** pitch `.12 + Math.max(0, lf) * .08 + (1 - m) * .06` (023:1356); 055v:398-405 adds .13 rad towards the thigh and curls the fingers in. That inward curl is why fingertips touch first.
- **Hands on the models:** `HANDSKIN.fit` places the sculpted hand on each model's own wrist joint: people 055zzz7b:94-99, Lisuna and Álvaro through 055va (Álvaro's `WRISTS`, 055zt:15-21). `arms()` in tools/people/person.py:74-84 brought the narrowest part of each forearm onto the wrist joint when the models were made.

## 8. At which distance the ordinary body comes back

- **The six people:** `api.range = () => low() ? 10 : 22;` metres (055zzz7b:22; `low` = quality 0 or resolution under .7). Also ordinary while loading, on an error, and as a rotting corpse (:88-89). Same pose, same `D`: if the arm value sits on `r.D`, nothing jumps at the switch.
- **Lisuna and Álvaro:** never by distance. **Villagers** past 30 m (55 in build mode): the block model (`humanDraw`, 006:880). Story actors (031:1093) and the player have no such limit.
- Hands lose detail at 5 m (2.6 low). 032's cloth: full physics for the nearest few, lighter past 16 m (10 low), a still rest shape past 34 m (18 low) (032:735): there the arm must not be inside the rest shape, because nothing pushes the cloth.

## 9. Ordinary bodies

**Same flare, same cause:** 006:855 and 023:1343-1345 add `HMB.ab`, then `room` .31-.34: 24.7-26.4° in all. The bind is vertical.

Least total for 32 bodies (14 made up, 18 grown cast), skin / own skirt or tunic [M]:

| pose | median | 75% | 90% | max |
|---|---|---|---|---|
| `la .30 lf .32` | 4.8 / 4.8 | 6.4 / 6.4 | 12.7 / 12.7 | 25.1 |
| `la .08 lf .30` | 8.4 / 11.0 | 9.4 / 13.0 | 12.1 / 14.7 | 24.8 |
| **`la .12 lf .45`** | 4.9 / 6.1 | 6.0 / 8.8 | 12.2 / 12.4 | 24.8 |

At `la .12 lf .45`: average woman 6.6, wide hips 8.8, stout woman 12.5, average man 4.6, stout man 12.4, Fray Tomás 12.2, Battista 6.3, Willa 6.3, Amara 9.2; the heaviest man 24.8, the heaviest woman 19.6. (Keilan here in an ordinary skirt, not 032's.)

**Where to read vertices on the CPU:** in `HH.on('buildHuman:filter', (r, dn, age, ok) => …)`. `r.v` holds `r.n` vertices of 16 floats (`r.stride===16`):

| 0-2 | 3-5 | 6-8 | 9 | 10, 11 | 12 | 13-15 |
|---|---|---|---|---|---|---|
| position from its bone | normal | colour | bone: `floor(v+.02)`, the rest is cloth sway | second bone, its weight | material | offset to the second bone |

- Model space = position + `rig97Origins(r.D)[bone]`. Arm bones L 3, 4, 18, 19, 26-40; R 5, 6, 20, 21, 41-55. Body and clothes 0, 1, 11, 12, 7-10.
- **Order 960000 or later:** supplied bodies come at 20000, cloth16 33000, island clothes 900000, hands 950000 (055v:280). Owner must be on the allowed list.
- **The pattern to copy** is 055zzzzzt:67-76: one loop over `r.v`, result in `D.legR16`. `meshFor` (006:868-871) throws the vertices away but keeps `D:b.D`, so the pose code reads the value free, and every outfit and weight gets its own.
- Cost of the full search here in node: 8-18 ms per body (38 the first time); not timed on a phone. Cheaper: widest body point per 2 cm band (hip to mid-thigh, both sides), then solve for wrist, palm and middle fingertip only.
- People in 032's clothes: the skirt is not in `r.v`. Use `ISW117.prof.get(Number(dn.uid))` (`isw117RadDir(P.core, y, th)`), plus 30 mm, 40 with an over-skirt (Mira, young Ralena).
- Also on the CPU: `HMB.surf` (011:500, only until the next build), `D.waH/hipH/shH/uaR/faR`. Lisuna's and the six people's own vertices are not kept; Álvaro's are (`api.src.body/arms/outfit`, 055zt:41, 47).

## 10. Suggested change

1. `D.hang16` = least total angle, measured as above for `la .12, lf .45`, plus about 1°, never under 6.9° nor over today's 26°. Constants: Lisuna 13.4°, Álvaro 11°.
2. In 023:1305 and stride:504, `room` becomes `max(0, D.hang16 - HMB.ab)`; keep `min`/`max` so a pose may still open an arm. Leave Lisuna's `loose` at .145 until the dress is narrowed; halve its sway (±.024 rad takes the hand 4 mm into the dress).
3. Raise the elbow floor when standing: `lf >= .68 - 2.1*la` (Mira +.1). It fades out with walking.
4. Turn the palms in (section 7), and only then add an elbow lean.
5. Poses that bring a hand to the front must be able to close the arm: skip the clamp when `lz` was set on purpose, not by way of `_ly`.

**Bugs met on the way**
- **Ivo and young Ralena were built on the wrong body [M, strong].** Their stored sizes match the ordinary body WITHOUT the supplied sculpt (Ivo ua .258, computed .260 without, .240 with; hip height .969, .971, 1.050); the other four match it WITH. tools/people/dump.cjs:31 waits for `LISUNA_BODY.lab || LISUNA_BODY.error`,
  not for `SUPPLIED_BODY.ready` (055zzh:91). In the game their flesh is then hung on joints up to 81 mm away (Ivo's hips 949 mm high in the model, 1030 in the rig; upper arm 258 against 240; young Ralena 909/948, 255/246). Mend: wait for `SUPPLIED_BODY.ready` in dump.cjs, dump and rebuild those two.
- **Young Ralena's wrists are blades:** 12-14 mm thick and 43 deep just above the hand; the other five are 35-45 by 52-64.

## 11. Not checked

- No browser: no picture confirms these numbers. Look at Mira, Asha and Oren at 8° from the front and the side first.
- The body under the six people is my rebuild of the game's own functions (within 1% of the stored sizes; Oren's waist about 10 mm narrow). For Ivo and young Ralena I used the sizes the game would really draw.
- Hands are capsules on the 055v layout, not the sculpted mesh. Pleats, wind, breathing, weight shift and the moving finger clips (±) are left out: allow about 1°.
- Layers that lift forearms or hands before this rule belong to `who-stands-how.md`.
- The scripts are in `models/` (`table.js`, `bend.js`, `inward.js`, `spread3.js`, `lis.js`, `wrist2.js`, `check-dump.js`; plain node, 1-15 s each).
