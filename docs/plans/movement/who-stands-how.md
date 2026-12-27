# Who stands how

24 Dec 2026. Read-only research for the idle-standing fix. Nothing was run. *By arithmetic* = worked out from the pose numbers and joint lengths in the
code (`tmp-who/fk.py`, `fk2.py`, `ik.py`; 1.65 m body, the mesh's own flare ignored), not seen on screen: look before trusting it. Lines checked at commit f20f14d.
The sister file `idle-research.md` has the body research (angles, timing, sway); this one has the people.

**Tags.** [J] Jessie's words, or a picture Jessie sent. [S] stated in the quoted source. [G] my inference. Most stage directions in our scripts, and every
`look` line in cast.json except Mateo's and Ralena's, are agents' proposals: quoted here, not approved.

**Citations.** `cast:N` game/story/cast.json · `cine:N` docs/CINEMATIC-EMOTION.md · `clo:N` docs/CLOTHING.md · `isl:N` docs/plans/ISLAND-PEOPLE.md ·
`<mission>.el:N` docs/scripts/**/`<mission>`/elevenlabs.md · `<mission>~N` that mission's .docx, line N of my text copy `tmp-who/scripts/<mission>.txt` ·
`Bible~N`, `Art~N`, `Main~N`, `Play~N` the Game Bible, Reference Art, Mainland Peoples and Gameplay briefs (.docx), line N of my text copies in
`tmp-who/`. Code: file number and line in `source/main/`. "(sheet)" = a stance drawn on Jessie's sheet, section 2.

## 1. First, for the builder

1. **In the missions nearly everybody has the same pose.** `031-narrative-v116.js:1062`
   `watch: (A, D, k, t) => { A.la = A.ra = .08; A.lf = A.rf = .3 + Math.sin(t * .7) * .02; A.lz = .04; A.rz = -.04; A.H1[0] = .08; },`
   `'watch'` occurs 68 times in 055zzzb to 055zzzzv (18 in 055zzzc, 10 in 055zzzg, 9 in 055zzzzt, 7 in 055zzzb). The hook that applies it (031:1074,
   `order: 9000`) passes `(A,D,k,t)`: the pose never knows who is standing. A person's own idle must hook **after 9000** (Lisuna's aftershock layer is at 9500, finger
   shapes at 99100), act when `o.pose117` is `watch`, `stand`, `heed16` or empty, and choose by `dn.castId`. People drawn through the `c117Dna` fallback (031:1037, no
   villager of that name) get a random body and **no castId**.
2. **No idle can bring a hand to the front of the body.** Two copies of the same push-out throw away any inward arm angle:
   - `055zzzzzs-stride.js:504` `else { A.lz = min(A.lz || 0, -R.room - .05 * r); A.rz = max(A.rz || 0, R.room + .05 * r); }`. **This is the one that counts:** the stride module also handles
     people who stand still (`take`, stride:541; `w` is 0) and switches the other copy off for them (stride:447).
   - 023:1305 `}else{lz=Math.min(lz||0,-room);rz=Math.max(rz||0,room)}`, for whoever stride passes on: a pose that sets its own `A.legs`, or someone in the air (stride:559).
   - The new models (`D.lisunaMesh`) have a branch just above each (stride:501-503, 023:1286-1290) that replaces `lz/rz` with a fixed outward `loose`.

   So the clasped-hands idle Jessie filmed (now two picks in five, 023:533) is forced open: by arithmetic, forearms about 70° up from hanging, hands 50 to 62 cm apart (about 80 cm in
   `idle-research.md`, which counts the flare). [G] This, more than the resting pose, is the "arms are always just, like, sticking up" [J].
   **Don't just delete it.** It keeps the arms out of the waist (LISUNA-FIRST-NIGHT.md:47), and `POSE834.rest` as written (`lz:.08,rz:-.08`) would put the hands 26 cm apart, inside the hips. Set the
   resting angle you want and let a clasp through. `tests/low-run.cjs:18` runs the text of the 023 block by itself ("splayed arm", "elbow frozen"): run it after any change there.
3. **What frees the arms, in both copies:** `freeArms16` (023:1231) is true with no `pose117` and for `stand`, `watch`, `kneel`, `talkSit`. Any other pose name, or a non-zero `o._ly`/`o._ry` (yaw of the upper arm),
   switches the push-out off. Whoever sets `_ly/_ry` should clear them after the write, as stride does with its own (stride:562). `handUp16` and `catch16` were solved on the drawn rig (055zzzb:115) and are not among the four names, so a change here won't move them.
4. **Several "hands together" poses are written with the outward sign.** By arithmetic, hands apart: `fold` (031:1055, `A.lz = -.7; A.rz = .7`; Willa, Gil, onlookers) 63 cm; `pray` 50;
   `grieve` 41 (Oren, Lisuna, Ralena); `knot16` 45, then 71 on the pull (Dara, Oswin); `muteWood` 45 (Hesa, Tavi); Lisuna holding her bitten arm (055zzzzi) 51. With its signs turned
   round `fold` closes to 9 cm. `ANIM111_DEFS` (028:1070: `act.wait.lookout`, `act.worry`, `act.suspect` = folded arms, `act.grief`, `act.sick.weak`) has the closing sign, but point 2 opens it again (folded arms: 14 cm written, 43 cm drawn).
5. **Per-person data that nothing reads for standing:** `gestureStyle` and `signatureItem` in cast.json (`CAST111.gesture`, `CAST111.sig`, 028:1167). The same styles only drive
   conversation close-ups (011:2469-2480). Best base table in the docs: cine:157-163.
6. **The elder stoop lifts the arms:** 028:1180 `A.la+=q*.4;A.ra+=q*.4;A.lf+=q*.9;A.rf+=q*.9`. It also bends Willa, whom cast:784 calls "straight-backed".
7. **Fingers:** `HANDMOTION16.table[poseName]` (055zzzzw:21) has no entry for `watch`, `stand`, `fold`, `hold`; with no `o.pose117` set `o.handL16`, `o.handR16`, `o.wrist16`.

## 2. Where arms hang on Jessie's own sheet

`docs/concepts/keilan/fifteen-sheet.png` [J, sent 24 Dec]. The islanders all stand the same neutral way. Read by eye off a 20-pixel grid on a phone picture, ±3°; height includes hair.

| Figure | Upper arm out from vertical | Forearm, seen from the front | Upper arm forward | Forearm forward | Hands apart ÷ height |
|---|---|---|---|---|---|
| Lina | 7° | 0° | 0° | 18° | .26 |
| Mira (Ralena) | 6° | 0° | 1° | 22° | .27 |
| Tobin | 8° | 1° | 0° | 19° | .26 |
| Soren | 10° | 0° | 5° | 30° | .31 |
| Oren | under the cape | 0° | 7° | 19° | .31 |
| Dara | under the cape | slants in | 15° | 20° | .22, hands on the front of the thighs |

So: **upper arm 6-10° out and 0-7° forward, elbow bent 12-25° (Dara, under the cape, 5°), forearm hanging straight down, hand touching the cloth at the front edge of the thigh**, fingers loosely curled, palm to
the leg, feet hip-wide, toes a little out. FACTS.md measures 25° out in the game. A 1.65 m woman's hands: about 60 cm apart in the game (by arithmetic, clamp at .2), 43-45 cm on the sheet. The forward and elbow
numbers in `POSE834.rest` are already about right; the push-out and `ARM78`'s extra .2 forward (011:6734) are not. The body research lands in the same place: 8° out (6 to 11), elbow 15-18°.

The seven **settlers**, bottom right, stand six ways [J picture]: friar, arms down in wide sleeves · red cap, arms down · dark gown, right hand laid on the belt, left hanging · black veil, hands
clasped low in front · dark hat, both hands behind the back · white cap, right hand gathering the apron, or holding something, at the hip · brown hat, one hand held in the other at the lower chest.
Lisuna's `front.png` is a T-pose and Mateo's outfit sheet an A-pose: neither shows how they stand.

**Starting numbers [G, by arithmetic]**, right arm; the mesh's own flare is ignored. For the left arm turn the signs of `rz` and `_ry` round.

| Hand goes | ra | rf | rz | _ry |
|---|---|---|---|---|
| hanging, front edge of the thigh | -.04 | .36 | .06 | 0 |
| clasped low, under the belt | .02 | .74 | -.24 | .12 |
| round the other wrist, low | .09 | .69 | -.38 | .13 |
| on the sash at the same hip (elbow goes back) | -.48 | 1.49 | -.09 | .03 |
| thumb in the belt, front | -.40 | 1.51 | -.18 | .09 |
| flat on the stomach | -.30 | 1.62 | -.39 | .37 |
| on the other upper arm (cold) | .12 | 1.60 | -.51 | .72 |
| at the throat | .12 | 2.40 | -.27 | .69 |
| on an upright pole, chest high | .29 | 1.70 | .12 | -.19 |
| behind the back | -.70 | 1.18 | -.51 | .71 |

Any row with a non-zero `_ry` frees itself from the push-out (1.3), and so from the -.52 floor on `ra` in the same block. The hanging row does not: it needs the resting angle fixed.

## 3. For everyone

- A hand is **down**, or it is **really touching something**: sash, belt, pouch, cloth edge, cord, wall, pole, the other hand. Never held in the air. [G]
- Weight on one leg, hips tilted about 4°, shoulders level; they settle on "a leg and stay there" (023:476). Hands clasped in front about a third of the time. [J clip 2442]
- Living people always breathe and drift a little: "a figure standing too still" (Art~885) is the Pale's sign. Still on purpose: Dara, Cold-stage Lisuna, Amara when hungry, Hesa when touched, anyone frozen by a horror.
- Under a mantle the elbow can't lift without the cloth. Ralena, Asha and Ivo wear it on the left (clo:94, 100, 104), so the right arm is the free one. [G]

## 4. The people

### Lisuna · `orig.lisuna` (body from 055zzzb:541; not in cast.json) · 18 · 1.60 m · strong, barefoot
- "was taught to fight by her people" [J, LISUNA.md:133]. Grinds, herds, weaves, gathers shells, watches the sea. Well; later bitten in the left forearm (055zzzzi).
- Hands: "dark hide sash knotted at her right hip" (clo:42), bone knife, 3.1 m pole carried on her back (LISUNA-OPEN-DAYS.md:191), and an ochre wrist cord: "The cord is ochre, and Aulinai wears one too." (a-place-at-supper~80). The docs speak of a cape's edge, but her dress has none (clo:42): use the sash's hanging end or the hide edge at her left shoulder [G].
- [S] "looks away before a lie, keeps her hands busy, says little" (cine:157) · "Lisuna's thumb working at the cape's edge while she waits" (cine:278) · "You're doing that thing where you look at my hands instead of my face." (a-broken-thread~71) ·
  "Quiet and guarded with strangers, but this is home: quick, teasing, warm." (a-place-at-supper.el:13)
- **Rest** [G] weight on one leg, right hand low on the sash knot, left hanging, eyes to the sea and the treeline; both hands low on the pole when she grounds it. **Waiting** thumb along the cloth [S]. **Worry, lying** fingers on the wrist cord, looks at your hands, then away.
  **Listening** stops dead, breath held, head turned, the cord in her fist: "It presses into her palm while she listens on the cliff." (a-broken-thread~116). **Cold, hiding** "I stay kneeling in the dark with my arms held in" (BITE-NIGHT.md:31). **Fright** "Bark at my back. My hands won't stop shaking." (crawl-to-the-trees~127). **Grief** sits, arms in; taps the stone: "One tap, and then the wait." (where-have-you-been~280).
- **By stage** [S, docs/plans/LISUNA-UNRAVELING.md:228-232]: Fraying "shoulders up, arms in", "rubs hands at water", eyes down with family · Cold "still, no shake at all", "very still while standing; no idle fidgets" · Unkept the same, and "she stops at the door before going in". Bitten, she favours the left arm.

### Ralena · `orig.mira-vale`, in code "Mira Vale" · 50 · tall, .60/.35/.35 (height/fat/fit) · looks old, not frail
- [J] "Old, tall, white hair slicked back into one long braid with a woven band" (cast:1918). Keeper of names, weaver, interpreter; runs the Reed House. Style `resolve`, walk confident.
- Hands: ink sash clasp, pouch, patterned mantle over the left shoulder, always some work.
- [S] "Low, dry, tired, funny without smiling. She runs this table." (a-place-at-supper.el:40) · "as relaxed as we ever hear her, because her hands are busy" (follow-the-castilian.el:13) · "She grinds when she can't sleep, and she hasn't slept." (VILLAGE-DAY.md:41)
- **Rest** [G] upright, no fuss, hands folded low at the clasp, or working. **Waiting** at her door, mantle held shut, or at the quern. **Worry** keeps working, does not look up: "Her thumb keeps folding the same corner" (a-place-at-supper~335). **The question** "Ralena does not move, breathe or blink"; "She starts to raise her hand" (~245) and stops.
  **After** "Her breath is fast and her hands shake for about ten seconds" (~291). **Grief** hand flat to her stomach (`supperBelly16`), or her back turned. **Fear for Lisuna** comes fast, stops short, hand up to her own face without touching it (where-have-you-been~107).
  **Facing men** "until she is close enough to be hit and stops. She has not brought anything in her hands, and she lets them see that." (four-men~131): arms down, palms seen. **Listening** [G] profile to you, hands still going. **Cold** [G] right hand draws the mantle across.

### Oren Clay · `orig.oren-clay` · 32 · the biggest islander, .64/.45/.55, shoulders .70 · worn out; wrapped **left** forearm in code (`BAND_HELD={hand:'l',m:'band16'}`, 055zzzc:187; the scripts name no side)
- Herder and carrier. "Big, soft-spoken, heavy shoulders, beard, the mended coat always on." (cast:1786). Style `guarded`, walk slow. Hands: "dark leather belly band and forearm guards" (clo:99), fleece edge, bandage, fold wall, staff.
- [S] "he looks at his hands, at the coat, anywhere but at her" (Bible~141) · "a trembling hand" (cine:159) · "Low, careful, kind, and holding something down the whole time." (the-hungry-men.el:123) · "eyes on the slope. He doesn't look at the fold." (follow-the-castilian.el:48) · "Oren stands at the wall, watching." (Art~509)
- **Rest** [G] wide feet, head low, right hand closed round the wrapped arm, or forearms on the wall (`wall16`). **Waiting** at the wall. **Worry** faint tremble, eyes on his hands and coat, never on the fold. **Grief** a long silence, eyes on the cloth. **Cold** [G] fleece held shut. **Listening** [G] head down, then one straight look.
  Carrying, he "does not put anything down for this conversation" (the-hungry-men~88). Glad to see you: "He holds out a hand for whatever I’m carrying." (isl:271). Hurt: "Oren keeps his eyes on the goats." (isl:273)

### Dara Wren · `orig.dara-wren` · 32 · wiry, .50/.20/.55 · well, short of sleep
- Witness; ties the ferry knots; Asha's partner, Oswin's sister. Style `recall`. "always looking at the water" (cast:1662). Hands: ferry knot at the throat, a cord, a wide cape open in front.
- [S] "stillness; asks what you saw, never what you think" (cine:161) · "Dara is tying a rope and doesn't stop." (the-ferry-knot~53) · "She reaches for her own wrist." (~69) · "Dara finishes the knot. Pulls it tight with her teeth." (~76) · "holding on by a thread. She hasn't slept." (the-treeline.el:13)
- **Rest** [G] square to the water, eyes narrowed, hands low in front (as on the sheet) with a cord between them; nothing else moves. **Waiting** at her post or door (the-ferry-knot~25). **Worry** hand round her own wrist [S]. **Grief** finishes the knot, does not look up [S]. **Listening** [G] hands stop, looks straight at you.
  **Cold** [G] arms go in under the cape and it closes. `knot16` is her work pose; its hands don't meet (1.4).

### Asha Wren · `orig.asha-wren` · 32 · medium, strong chest, .50/.35/.45 · well until the attack
- Singer, keeper of the Weaver's House. Style `listen`, walk graceful. Hands: "ochre belt with pouches at both hips" (clo:104), collar stitches, a water jar.
- [S] "A singer. Warm, musical, quick to laugh. She gets very quiet when she is worried." (a-place-at-supper.el:60) · "talks while walking and stops when hurt; her silence is the loudest beat" (cine:158) · "with a heavy jar on her hip" (the-long-way.el:13)
- **Rest** [G] on one hip, a hand on the pouch there, head tilted, the free hand talks. **Waiting** shifts the load: "My arms, Lisuna." (the-long-way~255). **Worry** quiet, both hands stop; "holding Lisuna's wrist too hard" (the-third-morning.el:42). **Grief** no hum; looks at the wall, then at Lisuna (cine:275).
  **Listening** [G] leans in, open face. **After the attack** "shaking and very, very clear" (get-to-asha.el:11); "checks Lisuna’s hands for blood before she lets go", then steps away (get-to-asha~80). **Cold** [G] mantle across, hands under it.

### Ivo Reed · `orig.ivo-reed` · 32 · lean fighter, .60/.15/.75 · fit
- The watch. Style `resolve`. "door cord wrapped around his left wrist" (cast:910). Hands: staff; mantle from the left shoulder.
- [S] "Feet under you, not beside you." "Eyes on the hands." (Bible~1697) · "He watches the tree line, not you." (~1693) · "He turns the staff so the worn end faces you." (~1691) · "He was on watch the night Aulinai went, and he can't put that down." (follow-the-castilian.el:36)
- **Rest** [G] weight even, knees soft, staff upright with its foot on the ground, other hand down: the one person who does not sink onto a hip. **Waiting** kneels low where the path ends (the-cliff-watch~29). **Listening** "knows people by their footsteps" (~13): the head turns before the eyes.
  **Worry** "His hand starts up again and she catches it" (~82): the signalling hand keeps lifting. **Grief** [G] thumb on the door cord, eyes stay on the trees. **Cold** [G] mantle over the staff arm, otherwise ignores it.

### Aulinai · no castId, name 'Aulinai' (dress 032:93; `bodyAge63:19`, 055zzza:51) · 19 · starved; missing, then Pale
- Lisuna's friend. Dark hide shift, "ragged rush skirt" (clo:106), wrist cord, shells, bare feet. Never speaks (cine:163).
- [S] "Her wrists are thinner than the knots on her ochre wrist cord. She tries to speak. Only air comes out." "She keeps looking past me, towards the water." (follow-aulinai~52) · "She lets the first wave hang too long before the second." (Bible~805)
- **Rest** [G] arms close, one hand round the cord on the other wrist, looks past you, ready to go. **Waiting** at the edge of the trees, wave half up. **Worry** backs a step, hands in. **Grief** mouth opens, nothing. **Cold** no shiver, bare feet unmoved (wrong on purpose). **Listening** head tilts late.

### Oswin Reed · `pale.oswin-reed` · Pale; once the ferryman; "Dara’s brother; Oren loved him" (cast:2513)
- [S] "a breath late on everything", "like a man who has just woken and thinks it is an ordinary evening" (Bible~305) · "the head tilt; hunger he is ashamed of" (cine:160) · "I can still tie it." (follow-the-bare-prints~85) · "He stops, with his head up, listening. For a second he is a ferryman again." (get-to-asha~78)
- **Rest** [G] arms hang long and straight, no small shifts, then the hands begin the ferry knot on nothing. **Waiting** sits behind Oren and hums (follow-the-bare-prints~106): "Two notes, a pause, two more: the ferry call." (the-treeline~76). **Worry, hunger** turns his face away. **Grief** looks at his empty hands. **Cold** none. **Listening** head up, for a second himself [S].

### Mateo Arnal, "Don Álvaro" · `pc.founder`, player · 23 · 1.72 m, .58/.18/.55 · healthy, young
- One person: the real Don Álvaro is dead and Mateo uses his name. "Quick, plain, a little too charming; drops the Don when tired." (cast:112). Walk confident. Look line cast:110 [J].
- Hands: "a pouch on his right and a dagger on his left" (clo:44), buckle, open coat edge.
- [S] "leans at the rail in a dead man's red doublet" (what-did-he-say~25) · the man in the hat "stands over her with the moon behind him" (crawl-to-the-trees~114) · "Mateo's hand will not keep still" (what-did-he-say~161) · "His hand closes on the edge of the coat" (~288) · a man waits for him: "He still likes that." (what-you-paid-for~223)
- **Rest, watched** [G] the don he copied: chest open, left hand on the dagger hilt, right thumb in the belt. **Alone or tired** it drops: shoulders forward, arms hanging. **Waiting** leans on whatever is there; looks at "every door, every bed, every dog" (what-you-paid-for~149). **Worry** one hand restless [S].
  **Fear** grips an edge: "He is shaking, and it is not from the cold" (what-did-he-say~171). **Grief** "goes completely still" (~211). **Cold** [G] collar held shut. **Listening** [G] charming tilt, eyes on the exits. With animals, unexpectedly gentle (MATEO.md:148).

### The crew (`crew.*`)
- **Gil** `gil`, 36, thickset .50/.45/.65, shoulders .70, woodcutter and fixer, walk swagger; purse and knife at the belt. "Thick neck, broken nose, short beard going grey at the chin, axe hands." (cast:188) · "Gil never hurries." (what-did-he-say~591) · "enters from behind and leans too close" (~169) · "runs his thumb along the bar" (what-you-paid-for~25) ·
  "looks at Lisuna's arms and shoulders before her face" (the-sisters-free-on-paper~368) · touching Hesa: "He is gentle about it. That is worse." (~282)
- **Arkaitz** `arkaitz`, 35, tall, rangy .70/.20/.70, wall and watch; brigandine, crossbow or knife. "He is a careful man. He is standing where a guard stands." (four-men~25) · "Know the exits before you choose where to stand." (Bible~4293)
- **Fray Tomás** `fray-tomas`, 45, soft .45/.55/.25, priest and chronicler, walk slow; sleeves, knotted cord, cross, book. "Tonsure, soft hands, ink on the right middle finger" (cast:268) · ashamed: "He looks at the ground." (four-men~155)
- **Battista** `battista`, 42, merchant, walk confident; good coat, rings, ledger. "Practical, unsentimental, doing sums out loud." (the-hungry-men.el:41)
- **Inés** `ines`, 31, runs food, beds and the first fields, impatient; apron, head cloth. "Strong forearms, hair bound under a kerchief, a burn scar along one hand" (cast:418)
- **Samuel** `samuel`, 46, physician, walk slow, weak eyes; book. "Thin, stooped from reading" (cast:568) · "Precise, quiet, frightened in a way he will not show." (the-hungry-men.el:85)
- **Diego** `diego`, 52, fisherman, walk slow; hooded cloak. "missing two fingers on the left hand, rope-burned palms" (cast:646) · "Warm, tired, courteous" (the-hungry-men.el:59) · "Watch the water before you watch the boat." (Bible~4325)

### The other islanders (`orig.*`; hours and stances through the day, isl:106-119)
- **Willa** `willa-reed`, 74, keeper of the Hearth House, `resolve`; shawl pin, shaggy cape. "Small, straight-backed" (cast:784) · hate: "looks at me, counts something, and looks away" (isl:130)
- **Toma** `toma-fen`, 32, potter, `count`, hybrid, cold hands; kilt, clay cuff on the left wrist. "Talks to his hands." (cast:1032) · "He holds up a pot without looking at me." (isl:163)
- **Nessa** `nessa-clay`, 32, hides, `guarded`; apron, scraper. "She will not be touched without asking." (cast:1123) · "She is scraping a hide and does not stop." (the-hungry-men~453)
- **Lina** `lina-fen`, 81, healer, `care`; two pouches, herb tie. "Very small, stooped" (cast:1278) · "cannot run; she walks, very fast, and does not look round" (four-men~117) · "I've sat down for eighty years. It's overrated." (isl:211)
- **Amara** `amara-vale`, 32, host, `welcome`, hybrid who needs flesh; hearth clasp, pouch, mantle on both shoulders. "very still when hungry" (cast:1458)
- **Soren** `soren-moss`, 86, pathfinder, `listen`, walk slow; fleece. "a bell rope over one shoulder" (cast:1529) · "sits where the path starts, because someone always has" (what-you-paid-for~149) · "asleep sitting up" (~259) · "bends, which takes him some time" (~447)
- **Tobin** `tobin-moss`, 32, roofer, wiry, `restless`, walk perky. "rope-callused hands, woven cord around his waist" (cast:2054) · asked about the loft: "His hands stop." (isl:321) · "falls off a low wall on purpose" (what-you-paid-for~173) · "holds out his hands. He has even put his wrists together for them." (four-men~249)
- **Kellan** `kellan-fen`, 78, counter, thin, `count`, walk slow; knee-length cape. "tally cord at his belt" (cast:2307) · hate: "cuts a mark in a tally stick while I stand there" (isl:346)
- **Bram** `bram-vale`, 50, roadman, `resolve`, walk confident; travelling strap, big fleece cape. "a rider's posture" (cast:2437) · glad to see you: "He hands me a stone." (isl:361)
- Elin, Corran, Wenna (Pale) and Linnet, 27 ("moves without sound", cast:2608): no standing described. Sela Reed is on the sheet but dead (clo:102).

### Hesa and Tavi · `society72().enslaved[uid].two1125` 'hesa' | 'tavi' (055l) · not in cast.json · fourteen years held
- **Hesa**, 24, the taller, autistic [J, docs/research/two-sisters.md:21; the list of how to play her, :24-32, is tagged [G] there]. "chin up, weight forward, hands still" (the-sisters-free-on-paper~716) · "She watches hands and mouths more than eyes." (two-sisters.md:26) · "She hums or taps the song, two steps out and one step home, to steady herself." (:28) ·
  "stands an arm's length further off than other people do" (four-men~650) · touched: "she goes completely still. He thinks that is calm." (the-sisters-free-on-paper~562) · looks at a thing while speaking "because it is easier than faces" (four-men~416) · "Play it as who she is, never as damage and never as a gift." (the-sisters-free-on-paper~562)
- **Tavi**, 21. Hand "goes to the hem of her skirt, where the letter is sewn, and presses it flat" (the-sisters-free-on-paper~128) · covers Hesa's ears when a dog barks, not her own; laughs with both hands over her mouth (two-steps-out~45, 65) · "pulls the blanket up over his hands", Soren's, her grandfather in that script (what-you-paid-for~281).
  **Never:** "Tavi is pregnant. She has told nobody", "no hand on the belly, no line, no camera, no sound" (two-steps-out~491).
- In code they stand in `muteWood` or `crownWood` (055zzzn:203), forearms out in front.

### Crew, islanders and the sisters in each state (all [G] except where section 4 quotes it)

| Who | Rest | Waiting | Worry | Grief | Cold | Listening |
|---|---|---|---|---|---|---|
| Gil | planted, half a step too near, thumbs in the belt | thumb along any wood, never hurries | smiles, goes quiet | none written; looks at the axe | hands under the arms, still easy | very still, eyes on your arms |
| Arkaitz | back to something solid, hand on the weapon | same, eyes on the exits | grip shifts, body turns to the gap | cap in one hand, head down | stamps once, no fuss | chin down, does not look at you |
| Tomás | arms down in the sleeves (sheet) or hands in opposite sleeves | fingers on the cord's knots | looks at the ground | cross held flat to the chest | hood up, hands in sleeves | head bowed, ink finger moving |
| Battista | one hand on ledger or coat front | counts on his fingers | rings turned round | hat off, for once no number | coat shut with both hands | eyebrows up, doing the sum |
| Inés | one fist at the hip or apron gathered (sheet) | wipes hands on the apron | rubs the burn scar | hands go into the apron | arms crossed low, tight | stands square, already turning to go |
| Samuel | hands behind the back (sheet) or book to the chest | reads, squinting | hands go behind so they can't be seen | takes the wrist of the dead or sick, keeps it | book under the arm, hands in sleeves | head on one side, eyes on the wound |
| Diego | left hand tucked under the right, eyes on the sea | sits on the nearest boat or log | rubs the finger stumps | cloak hood up | hood, hands under the cloak | nods slowly, does not interrupt |
| Willa | upright at her door, a hand at the shawl pin | does not shift her weight | counts, lips moving | holds the pin shut | cape closed, back still straight | eyes on what you brought |
| Toma | rubs clay off his fingers, looks at them | turns a pot | hands go back to work | hands stop | none (hybrid): no shiver, no flush | looks at his hands, answers late |
| Nessa | scraper or apron in both hands, a step out of reach | goes on scraping | watches doors | plait held in one fist | apron wrapped round her hands | chin up, waits for the lie |
| Lina | both hands on her pouches, head tipped up | beside the patient, a hand near, not on | fingers sort herbs | sits | shrinks into her clothes | head close to your chest |
| Amara | arms open and low, palms seen | hands on the table edge | smile stays, hands close | lamp held, eyes on the door | none (hybrid) | leans in; **hungry: stops dead** |
| Soren | seated; standing, both hands on the rope or a staff | sits, sleeps sitting up | hand along the rope | smoke bundle, prayer stance | fleece up to the chin | eyes shut |
| Tobin | never settles, thumb in the waist cord, eyes on roofs | swings a foot, climbs something | talks faster; lying, **goes still and won't look up** | sits on the wall edge | rubs his arms, jokes | half a look, then the roof |
| Kellan | cord running through his fingers | knot by knot | starts the count again | cuts the mark, blows the dust | cape shut | finger on the last knot |
| Bram | feet wide, thumb under the strap | a stone in one hand, turning it | looks up the road | takes the strap off | cape shut with one fist | looks at the road, not at you |
| Hesa | chin up, weight forward, hands still, an arm's length off | taps the count on her apron | hums under her breath | shows later, alone (two-sisters.md:29) | own cloth pulled tight, never a rough coat that smells (:27) | eyes on mouth and hands |
| Tavi | close to Hesa, a hand on Hesa's sleeve | presses the hem flat | in front of Hesa | face in Hesa's shoulder | shares Hesa's shawl | answers for both, watches Hesa |

## 5. Groups

- **Keilan elders** (74-86): slow; Soren and Kellan are given seats (isl:112, 118). Standing [G]: a small stoop from the hips with the arms **hanging** from it, both hands on a stick, rope or pouch. Not Willa. Ralena is 50 and tall: no stoop.
- **Keilan adults:** usually working, and the stance comes from the work (Art~509, 1100-1122): kneeling at the quern, net across the knees, scraping, stacking stone, "a prayer stance" at a smoked door. Idle [G]: section 2, a hand on the "wide dark sash" (clo:84).
- **Youths:** "Aulinai and I were the last two children here." (the-second-knock.el:38). In Lisuna's act there are no Keilan children: the young are Lisuna and Aulinai. Among the settlers, "The boy with the stave is pleased to have been chosen." (four-men~490): [G] stave held too tight, chest out, looks round to see who saw.
- **Children** (later acts, settlers): "A woman picks up a child who is not hers and does not break stride" (four-men~117). "Children are never shown being caught, dropped or hurt." (four-men~127). [G] Never still: holding a skirt or a hand, one foot on the other. `c117Dna` 'Child' is 9.
- **Settlers by trade** [G, on the sheet's six stances]: farmer, sawyer: hands folded on the tool · smith: arms hanging heavy, clear of the apron · innkeeper: wiping hands · merchant: thumb in the belt · married women: hands clasped low, on the belt, or gathering the apron · clerk, scholar: hands behind the back. A don "keeps a sword where it shows" (Bible~2354).
- **Soldiers** (padded jackets, kettle helmets, crossbows, swords; Art~1165-1195): no stance written. [G] Arkaitz's: back to a wall, weapon grounded, weight changing with boredom.
- **Sick, bitten:** "the bitten forearm held to the chest, red lines up the arm, shivers, keeping to bed" (Bible~899) · "The hurt hold the wound, limp and say so." (~97). In one study lower blood sugar did not make healthy young adults sway more; low blood sugar can bring dizziness and a staggering gait [S, docs/FIRST-BODY.md:49-54].
- **Horror:** people go still and sway drops [S, docs/plans/RALENA-FLASHBACK.md:182-185]; adrenaline makes the ordinary 8-12 Hz tremor big enough to see [S, :194-196].
- **Pregnant:** only Ralena's memory (`expecting16`) and `supperBelly16`. [G] A hand at the small of the back, feet wider, only for someone the story says is showing.
- **Enslaved, held** [J: "Jessie's design, recorded as canon", Bible~4515]: "Held people never fight the one who holds them: they lower their eyes and curse under their breath. Children cry for their mother." (Bible~4525). Shown "with care and without spectacle" (Main~21). "No culture is assigned a racial talent, automatic obedience or one fixed opinion." (Bible~1069)
  [G] So lowered eyes are a guard, not submission: near each other, turned a little from the holder, a hand on a kept bead or scrap, upright again when the holder leaves. No cowering, no pose shared by all of them. `bound63` (011:1315) is for tied hands only.
- **Mainland peoples:** Ndasaro "Proud, formal, slow to give their own names" (Main~352) · Tálowe "Quick, bargaining, musical" (~408), one arm bare · Hirombe "Quiet, stubborn, egalitarian" (~459). No stances written.
- **Pale, as contrast:** "Some stand silent and watch, or copy a work motion with empty hands" (Art~1209) · "react a beat too late" (~1207) · "a hand lifted halfway" (~1215).

## 6. Manners and touch

- Greeting is by word and hour, at the first meeting of the day (Bible~1735); at a door "Keila aulin aaruu." (~2436); "Keilasa si", and once warm "Keilasa nasi" (~1745). **No bodily greeting is described for the Keilan** (no bow, no hand to the heart).
- Hands that show: "visible palms, pointing, listening and the player's empty-cup gesture" (~4670) · "A full hand kept shut is a shame" (~2356) · "One wave asks for help. Two quick ones mean it is safe." (~805)
- **Rude:** staring, "I am not a mark for you to read" (~4523) · coming to the fire unwashed (~2356) · small talk beside someone bleeding (~97). For the Tálowe "lowering the eyes before elders is respect" (~4523). Dislike shows: "they turn their back and won't talk" (isl:29).
- **Who touches whom:** the supper family, freely: "They are all very close because they survived together, they are family despite not being related." [J, 22 Dec, Bible~493]. Asha takes Lisuna's wrist to tie the cord (a-place-at-supper~80); Ralena's hand closes over Lisuna's (~358). Not Nessa unasked. Hesa: "Nobody touches her. If you have to touch her, you say so." (two-steps-out~41). Gil touches uninvited, and that is the point of him.
- For any pose (clo:27-30, written from Jessie's "without showing nudity for the guidelines"): women's chests, everyone's hips, and anyone under 18 from shoulder to knee stay covered. "Never posed or lit for the body." So check raised arms and hands that pull on cloth.

## 7. What is already said about idle, hands and body; Jessie's clips

- "village stands frozen in place" (VILLAGE-DAY.md:9) · "going about their day, not standing in rows at their doors" (Play~498) · "Hands don't meet what they work on" (VILLAGE-REALISM.md:103) · "hands on things first" (:157) · "No doll joints and no pinched skin when an arm comes down." (Art~369)
- "Speech has a body. The speaker turns her head to the one she talks to, and her jaw and hands move with the line." (Bible~865). Guests watch the talker, glance at fire or bowl, blink about 24 times a minute (Art~575).
- cine:271-285: eyelines carry the scene; Oren's tremble, Lisuna's thumb, Dara's stillness. Clips wished for: Oren holding out the bowl and the arm, Lisuna hiding a hurt arm, Dara leaning in, Asha walking with a jar.
- **Clips.** `docs/mocap.md` does not exist; `docs/production/mocap.md` lists no clip numbers. docs/ENCOUNTER-MOTION.md:21 calls 2437, 2442, 2444, 2446, 2448, 2452, 2453 "Rest, pivot, sit and gaze references"; 2375, 2376 are "Resting hands and fingers" (:17). The videos are private and I did not see them; this is what others measured:
  - **2442, standing** (CHANGES.md:194-204; 023:475, 531, 586): settles on one leg and stays, hips about 4°, shoulders level, free knee soft · glance 20° in 1/3 s, held 2-4 s · over the shoulder about 70°, 2-3 s, never while talking, listening, working or carrying · hands clasped in front about a third of the time.
  - **2437, 2448, turning** (CHANGES.md:206-216; 023:662, 685): half turn 1.2-1.5 s, head first, then shoulders, then hips; "a pivot and one big step".
  - **2446, 2452, 2453, stared at** (055y:1-12): looks back in half a second, holds two, looks away for less time each time; the shy turn their back and glance over a shoulder; all stop an arm's length away.
  - **2444, sitting** (055z:1-15): seated, almost perfectly still; only the head drifts.
- Running now outside missions, `bodyLife834` (013:419): new pose every 8-20 s (5-11 if angry or afraid), weight shift every 4-11 s, breath, a talking right hand, nods. Hurt, fear and grief mostly pick the clasp, so the clamp breaks the sad ones most.

## 8. Conflicts to settle

- **Elders' ages** are settled: "Elders per Jessie canon (Soren 86, Lina 81, Kellan 78, Willa 74; Sela would be 71)." (cast:12). The runtime tables still say 70 (003:452 `ORIGINAL_AGES103`, 011:4749 `ELDER_AGES72`), and the sheet draws them as young adults. **How old they should look and stand** is open ("nobody has decided", clo:111).
- **Dara** is drawn on the sheet as a bare-chested man with a short beard; in cast (sex f) and scripts Dara is a woman.
- **Willa** straight-backed (cast) against the code's stoop. **Tobin** wiry (cast) against "heavy build" (Art~1248). **Asha** "the hardest temper" (Art~1250) against warm and musical. **Gil** "quick and wheedling" (Art~1176) against never hurrying; 36 in cast, 46 in the `c117Dna` fallback (031:1042).
- **Soren** is they in cast:1582 and 028 `pronouns`, he in the scripts. Mateo's left-hand story, coat and house "wait for Jessie's yes" (MATEO.md:94).

## 9. Not found, not checked

- Not found: a stance for soldiers, innkeeper, smith or any settler trade; for pregnancy; for Elin, Corran, Wenna, Linnet; a Keilan bodily greeting; anything on hands or posture in docs/LEADS-LOOK.md, docs/research/PEOPLE-LOOK.md or captivity-and-survival.md. No autism source has been looked up (docs/research/two-sisters.md:34).
- Health is written only where section 4 gives it; for the rest nothing was found.
- Not checked: anything on screen; the private clips; whether `dn.castId` is set in old saves; the script branch and other branches; the Music brief beyond a search. Every [G] stance is mine and needs Jessie's eye.
- From memory notes, not the repo: read the character briefs before changing anyone; Ralena is 50, looks old, white braid (cast.json agrees); no Keilan looks white.
