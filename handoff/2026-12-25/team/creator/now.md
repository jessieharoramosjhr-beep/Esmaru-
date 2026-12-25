# READ THIS FIRST: Jessie's newest words on the creator (25 Dec 2026, about 00:40 UTC). They win over anything older, the prompt included.

"Make sure the create a character never gives anyone a full character model but instead a random mix of features, have the features like eyes, nose, mouth, jaw (with photos) that the character can pick and adjust using that of our existing models"

What that means for the design:
1. **No whole person, ever.** Nothing in the creator loads, offers or lands on one existing character's complete face or model. No "start from Toma", no presets named after people. That holds for the first face shown, for "random", for an heir made by the game, and for anyone the creator makes.
2. **The start is a random mix of features** taken from several of our models (eyes from one, nose from another, mouth, jaw...). A rule in code keeps too many features of one person from landing together (decide the number, test it over many seeds), and the mix must still read as one real, believable person: neighbours blended, one skin, sides matching.
3. **Pick by feature, with photos.** Each feature (at least eyes, nose, mouth, jaw; also brows, ears, cheeks, forehead/head shape, chin, hair) has a row of photo tiles: real close-up renders of that feature from our existing models, cropped to the feature so nobody's whole face shows. No names of the people on the tiles.
4. **Every picked feature can then be adjusted**: pushed, pulled, stretched, sized, moved, like The Sims 4.
5. If a player deliberately picks every feature from the same person: say how the design handles it (default: allowed one feature at a time, but the creator keeps the result from being that whole person, for example by nudging head shape and proportions; put it to Jessie only if it cannot be settled).
Still standing: hairstyles of everyone reusable, different skin tones, photoreal, level up tremendously, pad + touch + mouse.

---

# The creator the game has now, end to end

Read from the source on 25 Dec 2026. Nothing was run: every fault below comes from reading, and is marked [R] where it was reasoned out and not followed line by line.
All paths are under `/home/user/Esmaru-/source/main/` unless said. Short names: 006 = 006-storybook..., 007 = 007-create-a-sim, 010 = 010-combat-phase-2..., 011 = 011-phase-2c...,
042 = 042-v119-3-claude-a..., 043 = 043-live-v119-3. `heirs.md` beside this file covers the heirs' time itself (who, when, what the story fixes); this file covers the machine.

The 055zzz files (people, hair, skin) were being edited by other work while this was read, so find their functions by name; the older files (006 to 044) were not being touched.

## 0. The ten things to know first

1. **Two separate worlds of faces.** The creator edits the OLD person: a MakeHuman head built on the CPU, coloured per vertex, with shell hair. The photoreal people (`PEOPLE16`, `STRAND16`) are a
   different mesh, shader and hair, and the player is shut out of them on purpose (`PEOPLEHAIR16.fileOf` returns null for `FAM.dna`, 055zzz6zb). Nothing in the creator can reach a photoreal eye, nose or hairstyle.
2. **Grabbing the face already exists** (042:721-831: 11 regions, mirrored, mouse, touch, pad cursor, saved in the dna as `sc119`). It is hidden behind L3 on a pad, has a poor touch story, and works on the old head only.
   The body has no grabbing at all.
3. **The photoreal faces can be blended corner by corner.** Checked in the 13 files: the first `head` = 85,770 indices of every person's `skinI` name the same corners in the same order, with identical picture
   coordinates. But **the vertex numbers differ from person to person** (15,236 head vertices, each file numbers them its own way). Map with the index list (section 8). Mixing by vertex number would shred the face.
4. **A child heir never gets the editor.** Only "a new person", A Life on the Island, a new free world, Creative and the mirror open it (section 1).
5. **A child heir is probably stamped as the founder** (`FAM.castId112` not cleared by `switchTo`; 055ztb writes `dna.castId='pc.founder'`), so he or she would be drawn with the founder's own mesh and no creator face would show
   ([R], details in heirs.md section 5). Fix that before judging any new creator on an heir.
6. **The dna object is saved whole**, so new optional fields are free and old saves load with `??` defaults (section 3).
7. **L3 is bound twice**: it opens the fine-tune tabs and the sculpt cursor in the same press (section 5).
8. **A face made from a photo loses the photo at Done** (section 9).
9. **Hooks need the right stage.** `casRows`, `cbTabs`, `casPanel`, `openCAS`, `casRandTab`, `padTick` are private hosts named `<name>#customize1193`. Without `stage:` a hook is accepted and never runs. This has happened twice.
10. **Everything rebuilds the person on the CPU** at the highest detail, on phones too, 20 times a second while dragging.

---------------------------------------------------------------------------------------------------------------------

## 1. Where it opens

`openCAS(holder,opts)` 007:13. Wrapped by 010:1093 (tab, camera) and hosted at 043:1162 (Quick tab). `holderPlayer()` 007:10 sets `FAM.dna`; `holderOf(e)` 007:11 sets `e.v.dna` and `e.v.sex`.

| Where | Line | Options | Notes |
|---|---|---|---|
| A new free world | 007:37-39, hook `startGame@v101:6338`, stage `startGame#5` | `{intro:true}` | 1.5 s after start, only if a **pointerdown** hit `[data-a^="new-"],[data-m]` (`casNew`): starting with a pad never opens it |
| Mirror at home, "Mirror: change your look" | 007:40 (`homeActs`, x 2.8 z 5.4) | `{limited:true}` | Hair, Outfits, Style tabs only |
| Creative, talk to anyone, "Edit in Create a Sim" | 007:41 (`SOC.cas`, `isCreative()`) | `{}` | on a cast member with a model of their own the sliders seem to do nothing, see 9.14 |
| New person after the ending | 029:335 `completeHandover112` kind 'new' | `{intro:true}` | 400 ms later |
| New person after a Dark Path death | 036:491 `earlyNew1187` | `{intro:true}` | |
| A Life on the Island | 042:1052, a polling `cas()` inside `cu3Spawn` | `{}` | so no Name row and no "Create your ..." line |
| Test | `/home/user/Esmaru-/tests/holding-house.cjs:96-102` | `{}` | `openCAS(holderPlayer(),{})`, `casRows('body')`, `casClose(true)` |

`opts.intro`: Name row in Quick, a wave for 1.6 s in every 9, the title line "Create your settler / Keilan heir / Afro-Keilan heir / person of the boats" from `P118.heirOrigin` (010:999-1007), and "Welcome to the island".
`opts.limited`: 010:947 keeps three tabs; 055zzi and 043 also test it.

**Roads that never open it (all the child-heir roads):** `hr3Heir1` 041:1176 (ends in the panel "N years later", button `hr3YearsOk` 041:1184), `earlyHeir1187` 036:476 (runs `darkPath:heir`, then the panel "What the years
made", button `hr3madeOk`, 041:1309; that panel does not open when it has no lines), kin in `completeHandover112` 029:326-331, Family menu "Play as".
**Where to open a new heirs' creator:** on "Go on" of `hr3YearsOk`, and of `hr3madeOk` with a timer as a fall-back, before the succession film (it waits while `inMenu` is true) and before the morning panels. Respect `HR3.hold` /
`HR3.queue`, the cover card `#heir11211cover` (055s:38), `.chapter70`, `CINE84.on`. The handover saves itself 1.5 s after the switch (041:1185) and **`casClose` does not save**, so call `checkpoint63` and `saveGame(false)` on Done.
Tests for "heir's time": `hr3Heir()` 041:1086, `HH.heir1123.light()`, `cu3Custom()` 042:965, `idn118Gen()>=2`. The heir is 18.

`openCAS` itself: leaves pointer lock, clones the dna (`casDeep`), draft uid `'cas'+Date.now()` then 043:1169 (`cu1193-draftuid`, order -1e6) makes it a **negative number** because a string uid turned the face uniforms to NaN;
`CAS={on,holder,opts,draft,orig,tab,region,cat:'everyday',rot,focus,undo:[],walk,anim,t,drag,name}` (CAS declared 006:506); `inMenu=true; paused=true`; HUD off; builds `#cas` once and calls `casEvents(el)`; body class `casOn`; `casPanel()`.
`casClose(ok)` 007:30: ok puts back `orig.uid`, `_v=orig._v+1`, `holder.set(d)`, the name; always clears HU.cache keys that start with 'cas'; `CAS.on=false`; unless `IN.on`, `inMenu=paused=false` and HUD on. 010:1094 wraps it.
Menu music plays while `CAS.on` (017:212-225).

---------------------------------------------------------------------------------------------------------------------

## 2. The pieces, and who wraps whom

| Name | Base | Later | What |
|---|---|---|---|
| `cbTabs()` | 010:947 | host `cbTabs#customize1193` 043:1154, filter `cbTabs@customize1193` | list of `[key,label]`; Quick first, fine tabs only when `CU1193.ft` |
| `casRows(tab)` | 010:962 | 010:1219 (heritage rows on Head), 011:521 (`beardOK`), host 043:1158, filters `casRows@customize1193`, `casRows@bodycomp16` (055zzi, claude1, 60000), `alvaroKeep/cas` (055ztb:39, lead, 60001) | rows for a tab |
| `casPanel()` | 010:999 | host 043:1160, after-hook `casPanel@customize1193` calls `cu1193Decorate` 043:1192 | rebuilds all of `#cas` with innerHTML |
| `casRandTab(t)` | 007:24 | 010:995, host 043:1176 (gate for 'quick') | shuffle a tab |
| `padTick` | game | 010:1115 (calls `casPad`), host 043:1178 (before: L3), 043:1283 (gate while the photo screen is up) | |
| `casPad(dt)` | 010:1097 | wrapped 042:807 (sculpt cursor) | |
| `openCAS`, `casClose` | 007 | 010:1093-1094; host 043:1162, after-hook `openCAS@customize1193` 043:1175 | |
| `scanDraw`, `scanClose` | 011 | 043:1180, 043:1286 | photo screen |
| `renderCAS()` | 010:1071 | none; called from `render` 001:679 when `CAS.on` | replaces the whole world picture |
| `bodyLightU` | 010:1069 | | light for the preview only when `L.vp===mCAS` |

A hook looks like this (the stage is what makes it run):
`HH.on('casRows:filter',function(rows,tab){...return rows},{id:'casRows@heircas',owner:'claudeA',order:61000,stage:'casRows#customize1193'})`.
Owners accepted: claudeA, claudeB, sol, bea, codex, mantecas, claude1, claude2, lead.

**Rows** (010:951-955): `rS(key,label,region)` slider on a dna key; `rV(label,get,set,region,nd)` slider on anything (`nd` = does not rebuild the person); `rC(label,[[value,name]],get,set,region)` chooser; `rW(label,colours,names,get,set,region)` swatches;
`rB(label,fn,region)` button. Each gives `{t:'s'|'c'|'w'|'b',l,get,set,reg,k?}`. `featureRows(tab,label)` 010:957 = preset + sliders + Shuffle + Reset.
Helpers: `cbRowHTML` 1008, `cbHelp` 1013, `cbSel(i)` 1014, `cbRefresh` 1016, `cbChange(i,v)` 1017 (casPush + set + casDirty), `cbRefreshAll` 1018, `cbStep(i,dir,mult)` 1019, `cbPress(i)` 1022, `cbTab(t)` 1023. `cbCam` 1024 is an empty stub.
State `CBT` 010:943: tab,row,rows,rotT,zoom,zoomT,pitch,tpl,tpl2,blend,refShow,refA,refS,refY,circleT,rep,prev,hlT, and later vp (the viewport rectangle in CSS px), headM (head matrix), drag, pts, bt, pre_*, code.

**Tabs** (010:944): templates, scan, head, brows, eyes, cheeks, nose, mouth, jaw, ears, skin, hair, body, outfit, style; 043 adds quick. `CU_FINE` 043:1114 lists the ones that stay hidden until fine-tune is on.

| Tab | Rows today |
|---|---|
| Quick (043:1132) | Make me from a photo; People (5); Starting look (3 a people); Body (8 builds); Skin (13 swatches); Face shape (12 templates); Hair (all `HAIRS`); Hair colour (12); Eyes (7); Facial hair; Compare with photo; Randomize; Name (intro only, `window.prompt`, 16 letters); Fine-tune |
| Face blends (templates) | Template, Blend with, Blend, Random face, Mix with a random face, Copy face code, Paste face code (`window.prompt`) |
| Photo points (scan) | front, left, right, match, reference photo, opacity, size, height |
| Head | African / Asian / European (the three heritage sliders, always sum to 1), then headS headL headW headD forehead foreheadF temple headFat headAngle headBack neckW |
| Brows, Eyes, Cheeks, Nose, Mouth, Jaw, Ears | preset (6 each for nose, eyes, mouth, jaw, brows, ears), all keys in section 3, Shuffle, Reset; Eyes adds Eye colour and Other eye |
| Skin | Skin tone, Undertone, Weathering, Eye bags, Smile lines, Brow crease, Freckles, Blush, Moles, Scar |
| Hair | Hairstyle, Hair colour, Facial hair (13 and up) |
| Body | Creative: Frame, Body (Jessie's sculpt / island), Body type (4), Height, Fat, Muscle, Shoulders, Chest, Hips, Legs, then 10 regions of fat and 10 of muscle, Even out, founder/own. **Story: only Frame, Body, Your people, Mother, Father, Another child** (055zzi:212-226) |
| Outfits | Outfit for (everyday, work, feast, sleep, cold), Top, Sleeves, Bottom, Shoes, Headwear, colours, Belt, Apron, Cloak, copy to all, Dress for my job |
| Style | Walk (9), preview walk, Name |

---------------------------------------------------------------------------------------------------------------------

## 3. The dna object

Made by `randomDNA(sex,o)` 006:540 (wrapped 009:271, 010:898, 010:1174), mixed by `inheritDNA(a,b,sex)` 006:546 (wrapped 010:899, 010:1175, 055zzi) and for heirs by `LIN119` 043:736-897. Player: `playerDNA()` 006:557 = `FAM.dna`. Others: `dnaOf(e)` 006:554 = `e.v.dna`.
All sliders are numbers 0 to 1. Kinds (`SC_KIND`): **c** centred, default .5; **o** plain, default .5; **a** amount, default 0; **h** heritage, default 1/3. Random draws are tight (about .5 +/- .11 to .17) except amounts.

**Who:** `uid` (number, never change it: family book, memories, city record use it), `_v` (raise by 1 on every change or the caches keep the old mesh), `frame` 0..1 (.5 and over = masculine; the creator sets .88 or .12), `sex` 'm'|'f' (only set for staged heirs and custom lives),
`parents`, `parents1`, `lin119`, `line118`, `idn118`, `castId`, `asFounder16`, `look1125`, `storyWear16`, `mix118`, `casMade` / `scan1193` / `photo` (read by 055k:73 to leave a face alone; nothing sets `casMade`).
**Body:** height, fat, fit, shoulders, chest, hips, legs (o), baseFat, baseFit (always set with fat and fit), `body1` (absent = Jessie's sculpted body, 'island' = old), `rf[10]`, `rm[10]` region fat and muscle, default .5
(neck, shoulders, arms, chest, belly, waist, hips, buttocks, thighs, calves), `fatMap`, `musMap`, `famine1`, `starve1`. Real sizes: `bodyDims(d,age)` 006:559 (height 1.6 + .24*height + .06*frame metres, head .235 m).
**Heritage (h):** ethAf, ethAs, ethEu.

| Group | Keys (kind) |
|---|---|
| Head | headS c, headL o, headW o, headD c, forehead o, foreheadF c, temple c, headFat c, headAngle c, headBack c, neckW c |
| Brows | browShape c, browY o, browW c, browRidge o, browTilt o, browThick o, browAsym c |
| Eyes | eyeSize o, eyeGap o, eyeY o, socket o, lidHeavy o, eyeShape c, eyeTilt o, eyeAsym c, eyeInner c, epic c, eyeBagH c |
| Cheeks | cheek o, cheekW c, cheekY c, cheekB o |
| Nose | noseY c, noseOut c, noseBridge o, noseBreak c, noseLen o, noseW o, noseTipY c, noseTip o, noseTipR c, noseTipW c, nostTilt c, nostSize c, noseCurve c, nostW c, noseGreek c, noseSeptum c, noseBase c, noseBridgeW c, noseMidW c, noseCompress c |
| Mouth | bite c, mouthCorner o, mouthY o, mouthW o, mouthOut c, mouthTilt c, lipUp c, lipLo c, lipFull o, cupid c, cupidW c, philtrum c, dimples c, lipUpMid c, lipLoMid c, mouthDepth c |
| Jaw and chin | jawD c, jawY c, jaw o, jawBulk c, chin o, chinW c, chinFwd o, chinCleft a |
| Ears | earSize o, earOut c, earLobe c, earCaul a, earPoint o (default draw .2), earY c, earRot c |
| Skin | skinWarm c, weather o, eyeBags a, smileL a, browCrease a, freckles a, blush o |

**What really drives each one on the MakeHuman head:** morph targets through `MHMAP` / `MHONE` 010:1172, except headS, headL, headW (box fit, `mhFit` 010:1185, `bodyDims`), browShape, browW, browThick (painted brows, `mhBrows` 010:1222), browAsym, eyeAsym (`mhWeights` 010:1179-1180),
skinWarm (`skinCol` wrapper 010:901), weather, freckles, blush (vertex colours, `faceUniforms`), browCrease (shader, `uSk`). **`jawD` and `jawBulk` do nothing at all**, and `mouthTilt` only leans the live expression a little (023:356). Templates "Strong jaw", "Brawler", "Gaunt", "Heavy set" and
the jaw presets lean on `jawBulk`, so they are weaker than they should be.

**Colours and marks:** `skin` 0..1 along `SKIN_RAMP` (10 stops, 006:509, first three toned down 011:281); `skinRGB` [r,g,b] 0..1 **wins over `skin`** (moving the Skin tone slider deletes it, 043:1159); `eye` 0-7 (Brown, Hazel, Green, Blue, Grey, Amber, Dark, and Pale pushed at 007:129),
`eye2` -1 or an index; `hair:{style,col}` col 0-11 (Black, Dark brown, Brown, Light brown, Dark blonde, Blonde, Flaxen, Auburn, Ginger, Grey, White, Dyed plum), greys by itself from 45 (`hairCol` 006:593); `moles` bits 1 cheek, 2 lip, 4 chin, 8 eye; `scar` 0-5; `pierce` 'septum'.
**Hair styles** (`HAIRS`, 19): short crop bob long bun braid pony curly tonsure bald (006:520), pageboy plaits wavy coronet shaggy (009:225), halfup coils twists (011:233), afro (034:833). `beard` none stubble mustache short full; `beardOK` lets it show on any frame.
**Outfits** `out.{everyday,work,feast,sleep,cold}` = `{top,topC,sleeves,bottom,botC,shoes,shoeC,head,headC,belt,apron,cloak,accC,auto}`; colours are indexes into 16 `DYES`. `walk` one of 9.
**By hand and by photo:** `sc119` (grab strokes, section 6), `fit119` {g:[168],fx} (old 7x8 photo grid; still applied, nothing makes it any more), `brow119` {L,R,col} (brows read from a photo), `photo119` 1, `photoK` .8.

**Saving.** `famSave()` 005:464 copies `FAM`, 002:678 writes it as JSON; NPCs carry `e.v.dna`. No version, no migration: absent fields fall to defaults, unknown fields are kept. `famLoad` 005:465. On load `LIN119.stampLegacy` (043:878) marks old people 'legacy' and 055ztb re-marks the founder.
A full `sc119` is about 7 KB. So put a new face in **one new optional object** (for example `dna.face16={...}`), numbers rounded, and leave every old key alone: distant drawing, children, photo tools and old saves still read them.
**A face code** (`HH2-`, 011:226-230) carries the sliders, eyes, hair colour, moles, scar, skinRGB. It leaves out hairstyle, beard, body, clothes, strokes and photo brows.

---------------------------------------------------------------------------------------------------------------------

## 4. How the person is built and drawn

1. `drawHumanMesh(dn,age,outfit,eff,x,y,z,yaw,anim,mv,t,opts,L)` asks `meshFor` for a mesh. 007:186 sets `HU.res=1.55` while `CAS.on`; key `uid:_v:outfit:ageBucket:round(fat*20):round(fit*20):HU.res:r101<cap>` (007:189). Phones: 051:456-463 sets .9 first, the inner wrapper then sets 1.55 again,
   so **phones build the preview at full detail too**. Phone budget: 36 meshes / 40 MB, 24 heads.
2. `buildHuman(dn,age,outfit)` 006:595 (hosted `buildHuman#21`): clothes and old body, `mhbBuild` 011:418, or Jessie's sculpted body for adults (055zzh, `SUPPLIED_BODY`), and the head `hHead` 010:1192.
3. Head: `mhWeights` 1178 (24 base heads by race, sex, age, then the sliders) -> `mhShape` 1183 (cache of 200) -> `mhFit` 1185 -> `hHead` 1192-1213 at a level by HU.res (1.3, .9, .55). Lips, brows, scalp and stubble are **vertex colours**. Beards are noisy shells. Eyes are two plain spheres. Teeth, tongue, lashes are simple meshes.
4. Hair: `phase3Hair` 011:273 = caps, sheets, braids, buns and ellipsoids, drawn as solid geometry.
5. After it, 042:582-593: `fit119`, septum ring, `xs4ApplyStrokes`; stores `XS4.anchorsPending={v,ipd,ey,lm,uid}` (the built vertices, used for picking).
6. One vertex = 16 floats: position 3, normal 3, colour 3, [9] bone + flex, [10] second bone, [11] weight, [12] material + 32*(MakeHuman index+1), [13-15] original position. Bone 2 is the head. Materials 010:698: 0 skin, 1 cloth, 2 hair, 3 leather, 4 metal, 5 lid, 6 mouth, 7 white, 8 iris, 9 teeth, 10 lash, 13 eye, 14 lash, 15 cloth.
7. Shader `BODYGL16` / `huProg` 010:734-842: paints bags, lines, moles, scars, age lines, the gold highlight (`uHL`, from `CHL` 923), the photo (texture unit 15, 042:646). Expressions are 12 morph targets in a vertex texture on unit 4 (never 6: that is the sun's shadow map, 010:1230). Live face: `faceUniforms` 010:872, 010:1227 (blink, glances, breath).
**What is missing next to the photoreal people:** no skin picture, no pores or relief, no light under the skin, no wet eye, no strand hair, no lash cards. That is why it can never look like them, however good the sliders are.

---------------------------------------------------------------------------------------------------------------------

## 5. How it is driven

**Pad** (raw buttons; BODYPAD16 only remaps in the world). `casPad` 010:1097: L1 R1 tabs; d-pad or left stick up and down rows; left and right adjust (first repeat after .28 s, then every .045 s, up to 3 a tick); L2 R2 by ten; A press; X undo; Y face or body; View shuffle; R3 reset camera; right stick turn 2.4 rad/s and zoom;
Menu done; B twice within 2.2 s leaves. L3: fine-tune (043:1179) **and** the sculpt cursor (042:808).
Sculpt cursor `XS4P` 042:802-816: left stick 420 px/s (.55 of that while dragging), hold A and move, X takes back a stroke, Y free hand, B or L3 out, right stick turn and zoom. Test hook: `XS4P.fake`.
**The L3 clash, followed through:** `padTick:before` runs first, so from Quick the first press turns fine-tune on and focus becomes 'face'; `casPad` then sees the same press and opens the cursor, so the sliders just shown cannot be reached until B. Another L3 goes back to Quick (focus body) and leaves `XS4P.on` true with its cursor on screen.
**Keys** 043:1201-1211: arrows (Shift = ten), Enter or Space, `[` `]` or Q E tabs, F fine-tune, P photo, R random, Ctrl+Z or Backspace undo, Ctrl+Enter done, Esc twice leaves.
**Mouse:** drag beside the head turns (.012 rad a px, pitch +/- .5), wheel zooms, press on the face grabs; Shift = one side, Alt = free hand, Shift+wheel = brush size (free hand only).
**Touch:** one finger on the face always sculpts, so turning means finding a place beside the head. Two fingers beside the head zoom; two fingers on the face change the brush size instead (042, last lines of the block), which nobody can see in Features mode.
Chips: Face, Body, spin, zoom, Features/Free hand, Both sides/One side, take back, Clear shaping. The tip `#xs4tip` and the bar are refreshed by a 150 ms timer (042:830) because the world tick is paused.
**Undo:** `casPush` 007:22 keeps 40 JSON copies. Range inputs push once a drag; pad and key steps push **every 1%**, so undo goes back 1% at a time and the 40 are gone in one slider. "Take back" on strokes pops `sc119` outside the undo stack.
**Text:** Name and Paste a face code use `window.prompt`: no pad can answer it, and it is bad on phones.

**Layout:** `#cas.v53` CSS 010:1118-1146, `#cas.cu1193` CSS 043:1288, old CSS in `/home/user/Esmaru-/game/index.html:355-365`. Landscape: panel 44% on the left, view on the right. Portrait: view 46% on top. z-index 70.

---------------------------------------------------------------------------------------------------------------------

## 6. The grabbing that exists (042:721-831)

- `XS4S={r:.30,free,one,drag,touch}`. `xs4Proj(p)` 728 head space to screen through `CBT.headM` and `mCAS`. `xs4Pick(x,y)` 731 nearest skin vertex within 14 px (loops the whole mesh and makes an array for each vertex). `xs4Unproject(p,dx,dy)` 736 turns a screen drag into the smallest head-space move that
  looks the same: from the front it goes up, down and sideways, from the side in and out. **This maths is good; keep it.**
- Head units are eye-widths (`ipd`): u across, w down from the eye line, z depth (front is negative).
- 11 regions 748: brow, eye, bridge, tip, cheek, mouth, chin, jaw, forehead, temple, ear, as ellipses placed from features measured on the mesh (`xs4FeatLines`). `xs4RegionAt` 761.
- A stroke: `{f?:region, c:[u,w,z], e:[..radii], k:.55|0 (full inside), d:[dx,dy,dz], m:0|1 (mirror)}`. Falloff `xs4StrokeW` 764. `xs4ApplyStrokes` 765 moves bone-2 vertices, hair included, and turns the normals.
- `xs4BeginGrab` 788 (casPush, then `sc119.slice(-79)`: **past 80 strokes the oldest vanishes and the face jumps**), `xs4MoveGrab` 791 (limit 1.3 x the region's size; whole person rebuilt at most every 45 ms), `xs4EndGrab` 794, `xs4Hover` 790, `xs4Glow` 784 (two gold rings), `xs4CanSculpt` 787 (focus 'face', not on the scan tab).
- What it lacks next to The Sims 4: the eye, mouth and nose cannot be scaled, turned or widened by hand, only moved; no separate upper and lower lip, nostril, inner or outer eye corner, jaw corner; no detail level; no body; no preset per feature under the cursor; many strokes pile up on one spot in place of one value that can be read and undone.
- Faults: pinch on the face can leave a stroke with no move; hover repicks every 40 ms.
- The older dots (`cbDots` 010:1048, `REG_DRAG` 010:1039) are hidden by CSS (`#casDots{display:none!important}`, 042:817), yet `xs4DetDots` 042:672 still runs the neural face finder after each calm change to place them.

Body: no picking, regions or strokes of any kind. The nearest thing is `rf` / `rm` (Creative only) and `BODYCOMP16.girth(dn,age,region)` to measure.

---------------------------------------------------------------------------------------------------------------------

## 7. Camera, light, backdrop

- `renderCAS` 010:1071-1089, `render()` 001:679 hands over to it completely. Viewport = the `.casview` rectangle, clear .08 .07 .065. Backdrop `cbStudioProg` 1067: a flat brown-grey fade with a soft glow and dark corners; a small disc (radius .7) as a floor.
- Field of view 28 degrees on the face, 34 on the body; near .03, far 60. Face distance .85*(headH/.235)+.1, body max(1.9, 1.7*H), times zoom (.35 to 1.6). The camera circles the origin and sets `camEx/camEy/camEz`.
- `CAMS` 010:946 `{z,r}` a tab: templates .95/.25, scan .95/0, head .95/.35, brows .62/.2, eyes .55/.15, cheeks .7/.45, nose .6/.55, mouth .6/.3, jaw .85/.75, ears .7/1.45, skin .8/.25, hair 1.05/.6. `cbTab` 1023: a tab in CAMS turns to the face, any other (quick, body, outfit, style) to the body.
- Light: `bodyLightU` 1069, one warm key **fixed to the camera** (sunC 1 .93 .84), no rim, `lvl .82, amb .42`, no shadow. It turns with the player, so shape is hard to judge. Post is off while `CAS.on` (009:851-856). No depth of field, no occlusion, no weather, no time of day.
- Pose: standing idle or walking on the spot, `smile .08`, looks straight ahead. The outfit shown is `CAS.cat` on the Outfits tab, else everyday.
- `cbRef` 1090 and 011:215-223 lay the player's photo over the view.

---------------------------------------------------------------------------------------------------------------------

## 8. The photoreal parts to build on

**`PEOPLE16`** (055zzz7b-people.js). `api.get(name)`, `take(dn,name,dist,opts)`, `drop()`, `free(e)`, `sets`, `range()` 22 m (10 m on phones), `own` (names switched on; lina-fen is made but not in the list). Files `/home/user/Esmaru-/game/characters/people/<name>.{json,bin}` + `-skin`, `-bend`, `-body` jpg. About 4 MB of model and 8 to 16 MB of
pictures each on the card; 14 at once, 7 on phones.
Models there: asha-wren, aulinai, aulinai-before, dara-wren, ivo-reed, lina-fen, mira-vale, oren-clay, oswin-reed, ralena-young, soren-moss, toma-fen, willa-reed.
- `skin` block 48 bytes a vertex: position 3 floats @0, normal 4 bytes @12, picture coordinates 2 x uint16 @16, bones 4 bytes @20, then morph and mask bytes to 48 (attributes set at 055zzz7b:170-171). `skinI` = uint16 list; its first `head` (85,770) entries are the head, `n` the whole; `farI` the light version (`farHead` 22,800).
  Also `eye`, `eyeI`, `hair` (lashes), `eyes` (two centres and radius), `iris`, `tones`, `origins` (26 bones), `dims`, `morph`, `eyeM`, `lipM`, `tone`.
- **Checked, all 13:** head corners agree one to one by position in `skinI`, picture coordinates identical (14,445 different ones), 15,236 head vertices each. Vertex **numbers** do not agree (whole-file counts run from 25,306 to 25,522). To move person B's shape on to person A's mesh:
  `for(i=0;i<J.head;i++) map[idxA[i]]=idxB[i]`, once per person at build time or load time; or renumber them all once in `tools/people/pack.py`. Not checked: whether the two leads' own files agree too, and the seam from head to neck when heads are mixed.
- Heads stand at each person's own height (tops from 1.62 m to 1.81 m) and eyes differ, so bring heads to one frame (`origins[2]`, `eyes`, head size) before blending.
- Pictures share one layout, so skin, brows, lips and marks can be mixed with soft masks; the skin's hair shade is baked in for that person's hair (tools/people/README.md), so a new hairstyle on that face needs its shade done again.
- Light, eyes, lashes, expressions: `LEADSKIN16` (055zzz7a). The Pale: `uPale16`, read from `J.hands.sk`.
- Where faces are described: `/home/user/Esmaru-/tools/people/cast/<name>.py` (FACE, SKIN, marks, LOOK, HAIR); makers `faces.py`, `skin.py`, `body.py`, `pack.py`.

**`PEOPLEHAIR16`** (055zzz6zb). `slug(dn)` finds the name from `castId` / `storyWear16`; `fileOf(dn)` returns the model's name or null. **It returns null for `dn===FAM.dna`, 'orig.lisuna' and 'pc.founder'.** The uniform `uBare16` hides the old hair (1) or the old skin, face and hair (2). The creator must answer for the player and the draft here.
**`STRAND16`** (055zzz6za) draws and moves strand hair: `set`, `drop`, `sets`, `on`, `pictured`. **`HAIRSET16`** (055zzz7e) holds ten styles, each with a `says` text: slick-braid, two-braids, pinned-braid, wound-knot, temple-plaits, tied-back, loose-long, close-curls, short-curls, cropped. `dress(who|dn,style)`, `of`, `wear`; save key `hairset16`, keyed by name.
Files: `/home/user/Esmaru-/game/characters/hair/<name>-<style>.{json,bin}`; **the ten styles are grown on Lisuna's head only**, the cast each have their one own style on their own head. On any other or reshaped head they have to be refitted. Hoods, coifs and veils hide hair; caps and brims cut it.
**Peoples and skin:** `LOOKS1125` (055k) standard looks and `/home/user/Esmaru-/docs/research/peoples-appearance.md`; `CU_PEOPLE` 043:1104 (castilian, keilan, keistila, mainland, nasi), `CU_SKIN` 043:1110 (13 tones, Very fair to Ebony).

---------------------------------------------------------------------------------------------------------------------

## 9. What looks or feels bad

Look
1. The face reads as painted plastic: flat colour, no relief, dull eyes, hair like moulded shells, stubble like a stain. It is the whole reason the present creator cannot meet "photorealism".
2. A flat studio with a light glued to the camera. No shadow under the chin or in the eye socket, so shaping cannot be judged.
3. Quick opens on the whole body from far off, with the face too small to see, though the first rows change the face.
Reach
4. None of the photoreal faces, features or saved hairstyles can be chosen. No mixing of features from named faces at all: "Blend with" mixes two of 12 slider templates, whole face only.
5. The child heir never sees it.
6. In a story the Body tab has no height, build or shape sliders, and **opening that tab can quietly roll a new body, skin and eye colour** (055zzi:226 `if(!d.parents1) rollChild(d)`).
Hands
7. L3 does two things (section 5). 8. Undo by single percents. 9. Touch: grabbing beats turning, pinch does not zoom on the face. 10. `window.prompt` for name and code.
11. About 90 sliders in 9 tabs with near-same names (Nose bridge, Nose curve, Greek nose, Nose break); two of them dead (`jawD`, `jawBulk`).
Lost work
12. **The photo on the face is lost at Done.** Its texture sits in `XS4.ptex` under the draft's uid (042:645); `casClose` puts back the real uid and nothing moves or saves the picture. Sliders, photo brows and colours stay. The texture is never freed either.
13. The 81st stroke drops the first.
14. [R] "Edit in Create a Sim" on someone with a model of their own: the draft keeps `castId`, so their fixed model is drawn over the edited mesh. The same for the founder.
Cost
15. Each change rebuilds the whole person on the CPU at 1.55 and uploads it, up to 22 times a second in a drag; the panel's HTML is rebuilt; hover picking allocates; the hidden dots keep a neural face finder busy. 16. `casClose` clears keys starting with 'cas', but drafts now have negative uids, so the last preview mesh stays until the cache drops it.
Peoples
17. An heir with no `heirOrigin` or `idn118` opens on 'castilian' (043:1116). Quick's People row is a look only; it never changes blood. 
18. **[R] A Life on the Island can open on the wrong people.** 044:355 `casFix` (a 600 ms timer) finds the row whose text is "People" and presses its next button until the text matches the ancestry chosen. The first press rebuilds the panel, so the
    other presses land on a button that is no longer on the page. For a Keilan one press is right. For English, French, Ndasaro, Tálowe and Hirombe there is no such choice in the row, so the one press puts on the first **Keilan** look: skin, hair, eyes and
    face of the ancestry are overwritten. A new creator must open on the person's own look and take this timer out (it searches by the row's text, so it would press a renamed or new row too).
Tests
19. Nothing tests the creator's look, grabbing, pad, touch or saving. None of the 90 or so sliders is checked for having an effect, which is how the dead ones stayed.

---------------------------------------------------------------------------------------------------------------------

## 10. Traps for whoever builds the new one

1. Raise `d._v` after every change made outside `cbChange` and call `casDirty()`; `mhShape`, `faceLMd`, `baseLM` and HU.cache all key on `uid:_v`.
2. Keep `CAS.draft.uid` a finite number, never a real person's; put the real uid back on Done (`casClose` does). Caches keyed by uid (`XS4.ptex`, `PEOPLEHAIR16` slugs, `wear`, hair simulation state) must be moved or cleared then.
3. `CAS.on` already means: world not drawn, post off, music on, HU.res 1.55, some looks skipped (044:402, 011:4316, 011:4771). Reuse it, or test each of those again. World ticks are paused: animate from `renderCAS`, not from `tick`.
4. Use the hosts and stages in section 2. `cbTabs` filter `@customize1193` rebuilds the tab list: a new tab must be added after it (a higher `order`).
5. Leave the old gene keys filled in to match the new face as well as they can. Far-off drawing, children (`inheritDNA`, `LIN119`), face codes and old builds read them. New fields must be added to `LIN119` or the heir's children will not take after the heir.
6. Save after Done. Set `dna.casMade=1` and `look1125='own'` so nothing repaints the person later (not on the founder: 055zs:20 turns his fit off).
7. Write `frame`, `sex` and `FAM.sex` together (heirs.md 4.2).
8. WebGL1: 16 texture units are close to full on the body shader (4 expressions, 6 sun shadow, 15 photo). Restore any unit or program you change; `HU.prog=null` forces the shared shader to rebuild.
9. Vertex numbers differ between people's files (section 8). Bones: 26 `origins` there, 2 is the head in both.
10. Phones: 7 people's pictures at once, dpr 1.5, no post. Do not load 13 full models to show 13 faces: use small baked portraits for the picker and load shapes only.
11. Everyone stays dressed in every view, and under 18 covered from shoulder to knee; no bust or hip shaping under 18.
12. Keilan people are brown, in many shades and never white, with the one written exception of Aulinai and the Pale; two-hearths heirs are mixed. Start from the parents. (Jessie's rule, from the session's memory notes; the code has it in 055k and `CU_PEOPLE`.)
13. Heavier than it looks: `FACE_KEYS` and `SC_KEYS` are filled at load by 010; a key pushed later is missing from `FC2_KEYS` (011:225) and so from face codes.

## 11. What to keep

`xs4Unproject` and the region idea; the row builders and hosts; the pad's row model with repeat and L2 R2; keyboard map; uid put-back; the photo reader (face-api, local files, nothing leaves the device); Quick first with detail behind it; the peoples' skin sets; Your people / parents in a story body.
