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

# Character creators: how the best ones work, and what Esmaru takes (25 Dec 2026)

For: the character creator of the heirs' time. Beside it: `heirs.md` (how it fits the story).
Tags: **[J]** Jessie's words, **[S]** sourced, **[G]** our own inference or calculation.
**How it was read:** this session's network only opens github.com pages. Everything else marked [S] was read as a search summary (what
the search engine quotes from the page), not on the page itself. The GitHub sources (marked *opened*) were read through a page reader.
Numbers marked "calculated" were worked out here with a script kept in `sims-work/skin.py`.

## 0. The ten things that matter most

1. **EA has a patent on The Sims 4's way of shaping, and a small studio has already dropped its own version over it.** See section 1.
   Jessie should decide, knowing this. The design in section 8 aims at the same feeling and is built to stay away from the claim as far as we could read it.
2. **Start from real, finished faces, never from a grey average.** Dragon's Dogma 2 (nearly 80 scanned heads) and MetaHuman (blends between
   real people) are the two praised for realism. What players hated in Dragon's Dogma 2 is the thing Jessie asks for: you could not take
   one feature from another face. So: mix by feature first, shape second.
3. **All our people share one set of points and one picture layout** (`tools/people/README.md`). So a nose from one on the face of another is
   plain arithmetic on the points, and skin can be mixed by masks. No remeshing. This is the big advantage; don't lose it. (Not checked
   here: whether Mateo's and Álvaro's supplied bodies are on the same points. If not, they must be laid onto them first.)
4. **A swapped feature must be fitted to its new face first** (moved, turned and scaled so its border ring agrees), then blended over a soft
   band. A straight swap shows a seam (section 9.2).
5. **Take the skin tone out of every face picture before mixing, and put one tone back at the end** (section 6). Then no patch of another
   person's colour can show, and lips, moles and freckles survive any tone.
6. **On a pad, no floating cursor.** The Sims 4 on console is disliked for exactly that. Step from part to part, then the stick shapes.
7. **Shape is one thing, years are another.** Our models run from young to about 80. An 18-year-old heir who takes an old woman's nose takes
   the bone, not the folds and spots. Keep wrinkles, sag and spots on their own "years" control.
8. **Same light as the game.** The commonest Elden Ring complaint is "it looks nothing like it did in the creator".
9. **Limits are soft and local.** Eyes hardly at all: a photoreal face with eyes 50% too large is what people find eeriest.
10. **Undo, compare with before, reset one part, no clock, words beside every colour.**

## 1. The patent (tell Jessie; this is not legal advice)

- [S] US 10,275,947 B2, "Modifying a simulated character by direct manipulation", Electronic Arts, granted 30 April 2019, priority 1 August
  2014, continuation of US 9,940,757 B2 (filed 31 March 2015). https://patents.google.com/patent/US10275947B2/en ,
  https://www.patentarcade.com/2020/01/u-s-patent-no-10275947-modifying-a-simulated-character-by-direct-manipulation.html
- [S] What claim 1 says, in short: find the current **zoom level** of the character picture; find the **cursor's** place in it; choose the part that
  can be changed **from the cursor's place and the zoom level** (one part at one zoom, another part at another zoom); then change it in **at
  least two directions, following the cursor's movement**. Later claims: a highlight laid over the part; resizing, reshaping, turning, moving.
- [S] **Paralives, a small life-simulation game, took out its push-and-pull body editing after learning it was patented**, said it should have looked
  earlier, and replaced it with diagrams with controls on them. https://www.patreon.com/posts/sneak-peek-at-in-59633437 ,
  https://www.pcgamesn.com/paralives/character-creator
- [S] inZOI ships a face editor and players argue about the patent; no court case was found.
  https://steamcommunity.com/app/2456740/discussions/0/599648005874818058/
- [G] A US patent normally runs 20 years from the first full filing, so to about the end of March 2035. Not checked.
- [G] How our design keeps its distance: the part is chosen by **stepping to it or tapping a named marker**, never from zoom; "Broad" and "Fine"
  is a **button**, and zoom changes nothing; shaping is done with a **stick, a handle beside the face, or plus and minus buttons**, not by
  dragging the character picture under a cursor. Whether that is enough is for a patent lawyer. Fallout 4 and Black Desert also
  let you shape the face itself; whether EA ever objected was not found.
- [S] Also patented: Pixar's elastic sculpting brushes ("Kelvinlets"), US 10,586,401 B2. https://patents.google.com/patent/US10586401B2/en
  [G] So use our own named shapes with soft masks (9.3), not that formula.

## 2. The Sims 4, exactly

Source for the design: Sri Nair, technical lead at Maxis, "Innovations in The Sims 4 Character Creator", GDC 2015.
https://media.gdcvault.com/gdc2015/presentations/Nair_Sri_InnovationsInSims4CharacterCreator_GDC15.pdf , https://archive.org/details/GDC2015Nair ,
https://www.gdcvault.com/play/1022085/Innovations-in-The-Sims-4 . Source for the data: the modders' tool MorphMaker (*opened*; its licence is
GPL, so nothing is copied from it): https://github.com/CmarNYC-Tools/TS4MorphMaker

**Aims** [S]: easy and fun, very little on screen, direct handling, clever random people, instant response, deep customisation.

**How a part is found** [S]: each part of the body has its own flat colour in a hidden picture; the character is drawn in those colours, the
pixel under the cursor is read back, and the colour names the part. Each part's record holds: its number, its highlight picture, the shapes it
drives, the kind of cursor. A drag gives (x, y), handed straight to those shapes. Left and right are mirrored.

**The hidden picture** [S] (https://modthesims.info/showthread.php?t=613057): green channel = normal mode, alpha = detail mode, blue = whole
region (only head size uses it), red unused. Only 25 separate values fit in each mode, and EA used nearly all. [G] So **about 25 broad and 25
fine parts are enough** for the whole body and face.

**One part's record** [S, opened, HOTC.cs]: mode (normal, detail, whole); cursor (both ways, sideways, up and down, slanted, turning); and **for
each view (front, three-quarter right and left, profile right and left, back) up to four shapes: left, right, up, down**. In the left profile the
directions flip. [G] This is the secret of why it feels right: *the same part does different things from different sides*. From the front, the nose
goes wide and narrow; from the side, forward and back.

**The parts** [S, opened, HotSpotList.txt]
- Normal, face: brows, brows turning, brows turning at the outer end, eyes turning, eyes size, eye socket, nasion (root of the nose), nose bridge,
  nose, nose size, cheekbone, cheeks, mouth, mouth size, jaw, chin, ears, forehead, skull, head.
- Detail, face: brow; upper lid; lower lid; inner corner; iris; eye turning and size; nose tip; nostril; nostril hole; nose width turning; upper lip;
  lower lip; mouth corner; mouth curve; chin; jaw; cheek; cheekbone; ears; forehead.
- Body: neck, shoulders, chest, upper arm, lower arm, back, waist, belly, hips, seat, thigh, lower leg, feet, whole upper body, whole lower body.

**The shapes behind them, in pairs** [S, opened, ModifierList.txt; about 230 names, sorted here]
| Part | Pairs |
|---|---|
| Eyes | big/small, near/far, up/down, forward/back, turn up/down, socket up/down and near/far; outer corner up/down and in/out; inner corner up/down; upper lid up/down, highest point in/out, narrow or flat and wide; lower lid up/down, lowest point in/out; iris big/small; eyeball up/down |
| Brows | up/down, forward/back, near/far, turn in/out, outer end up/down, highest point in/out, arched/bent |
| Nose | big/small, wide/narrow, long, flat, up/down, turn in/out; bridge wide/narrow, bump up/down, bump's top high/low; root up/down, forward/back, wide/narrow; tip wide/narrow, turned up/down, long/flat, tall/short; nostril flare/narrow, up/down, arch/flat, open/closed, wide/tight, highest point in/out |
| Mouth | wide/narrow, up/down, forward/back, curve up/down; upper lip full/thin, wide/pinched, forward/back; lower lip the same; corner turned up/down, forward/back; cupid line up/down |
| Jaw, chin | jaw wide/narrow, up/down, overbite/underbite, corner in/out, angled/flat; chin wide/narrow, up/down, forward/back, long, round/square/pointed, tapering in/out, full/gaunt underneath |
| Cheeks | up/down, forward/back, full/sunken/gaunt, flat/round/angled/prominent, jowl up/down |
| Head | wide/narrow, long/short, big/small, bone wide/narrow; cranium high/low; skull round/flat/square/large, back of the head forward/back; forehead wide/narrow, forward/back; taper in/out |
| Ears | big/small, turned in/out, bent forward/back, lobe attached/free |
| Body | heavy/lean, fit/bony; shoulders, waist, hips wide/narrow; chest; belly, seat, thighs, upper and lower arm, lower leg big/small; neck thick/thin, forward/back; feet big/small, long/short |

**How shapes are stored** [S]: head and body shapes as pictures of offsets, looked up by a second picture layout, one for shape and one for the surface
direction, right half only and mirrored (*opened*: https://github.com/Kuree/Sims4Tools , `DeformerMapResource.cs`: 3 bytes a pixel, a second set for
loose clothes such as robes). That lets one shape drive skin, clothes and shoes with different points. EA patent US 9,892,540 B2. Loose clothes
need their own set or skirts distort; pictures are less exact than point lists and unfit for fingers.
- [G] We don't need the pictures for the face (same points everywhere). For clothes on a reshaped body use what `tools/people` and the clothes work
  already do (skin first, clothes follow the nearest skin).

**Presets, then pulling** [S]: ready-made features per region, then drag. Double-click or a button opens detail mode. Guides tell players to turn the
head after each change.
**Random people** [S]: every asset carries tags (age, sex, outfit, archetype, style, colours); tags are chosen at random, assets are looked up by them, and
if nothing fits, tags are dropped in order of importance. The same code makes townsfolk and children.
**Pairing** [S]: two things in the same place have a rule about which shows, so nothing pokes through. [G] Needed for hair against kerchiefs, hoods, big ears.

**What players dislike**
- [S] Less exact than sliders for bone; clicking a ready-made feature **throws away the shaping done before**; detail mode moves neighbours ("I changed the
  lip and the cheek moved"). https://forums.thesims.com/en_US/discussion/comment/15832788 , https://modthesims.info/showthread.php?t=635077&page=3
- [S] Nobody shows which directions a part has; people find them by trying. (EA forum, same search.)
- [S] One side cannot differ from the other (the pictures are mirrored).
- [S] Console: cursor "too slow near the middle, too fast at the edge"; "click on the eyebrows for five minutes before it selects them"; face parts "really
  sensitive"; always changing between cursor and menu; the cursor drifts.
  https://forums.ea.com/discussions/the-sims-4-technical-issues-consoles-en/frustrating-controls/10972422/replies/10972423 ,
  https://answers.ea.com/t5/Technical-Issues-Consoles/The-Sims-4-on-Console-Feedback-Thread/m-p/12748749 ,
  https://simscommunity.info/2017/09/12/the-sims-4-console-ps4-exclusive-preview/ , https://hardcoregamer.com/reviews/review-the-sims-4-console/279419/
- [S] The one pad control found: hold A and move the left stick to change the body (2017 guide). The full pad map was not found.

## 3. Other games: praised, hated, taken

| Game | Praised [S] | Hated [S] | We take [G] |
|---|---|---|---|
| **MetaHuman Creator** (tool) | Moves between real scanned people "in a plausible, data-constrained way"; blend up to three people over the whole head or one region; skin tone is a two-way field (users read it as melanin and blood) plus "accents": redness, saturation, lightness by region | (A limit: extremes are blocked) | **The model for ours.** Whose eyes, whose nose, up to three people a region, soft limits, two-way skin field, redness by region |
| **Dragon's Dogma 2** | Nearly 80 scanned heads, over 100 body types; skin and hair; posture and walk; height and weight change play | Features of one scan cannot go on another; swapping base only from the wrong menu loses your skin colour | Real heads first, features that mix, **changing the head never loses tone, hair or body**; stance and walk are part of a person |
| **Baldur's Gate 3** | Faces from scans of real people, "so many" hairstyles of all kinds | No sliders, no height. Their artist: heavily tuned faces "look very similar in the end" | Quality comes from the base; shaping adds to it. Warn us off endless sliders |
| **Red Dead Online** | Good with effort | Presets look worse than the story's people; random never gives a good face; players asked for GTA's parents | Heirs must look as good as Lisuna. Random must be good every time |
| **GTA Online** | Two parents, one slider for likeness and **a separate one for skin**; features on two-way grids (nose wide/narrow against up/down) | Body cannot be set | Parents first, skin separate, two-way pads |
| **Fallout 4** | "Nearly every square inch can be manipulated", pick a part and mould it, no slider list | "No list of features to go on", it takes an hour; picking by clicking the face is buggy, mods add **a list by region** | Both ways in: on the face, and a plain list |
| **Black Desert** | "The deepest": press an area, change length, width, depth; basic and advanced; hair length and curl | Easy to make grotesques; players say use the numbers for fine work; hair hides the face | Three directions for each part, hair lifted out of the way while you work, soft limits |
| **Elden Ring** | Many sliders | One slider moves unrelated parts ("fix the cheekbones and the jaw collapses"); no neck slider; **creator light is not the game's light** | Each part moves only itself; the neck is a part; game light |
| **Cyberpunk 2077** | Broad looks | Turning on the triggers, no zoom; few choices | Free turning and zoom at all times |
| **Saints Row (2022)** | The two sides can differ; skin conditions; no fixed male or female, sliders "move a long way" | Not enough hair and beards | A mirror switch: both sides, or one |
| **inZOI** | "Someone who looked specific"; skin and complexion | Mirrored editing looks uncanny; no ready eyes, noses, mouths | A little natural unevenness from the base faces is kept even when mirrored |
| **Nioh 2** | Curl and spacing sliders on every hairstyle | | See section 7 |
| **Nightingale** | A family tree of ancestors | Unclear what it does; "undid all my slider work"; faces look alike | Parents set the start **once**; they never overwrite later work |
| **Crusader Kings 3** | Over 90 genes in 7 groups; traits and age lie on top of the inherited looks (players quote the makers: two copies of each gene, one from each parent) | Not exact | Inherit the shape by region; scars, sun, tattoos, dyed hair are never inherited |

Sources: https://www.metahuman.com/news/a-sneak-peek-at-metahuman-creator-high-fidelity-digital-humans-made-easy?lang=en-US ,
https://dev.epicgames.com/documentation/metahuman/metahuman-creator-blend-tool-in-unreal-engine?lang=en-US ,
https://dev.epicgames.com/documentation/metahuman/skin-material-tools , https://forums.unrealengine.com/t/skin-color-picker-in-metahuman-creator/1782997 ;
https://www.gamesradar.com/why-is-dragons-dogma-2s-character-creator-so-good-its-director-says-the-rpgs-team-scanned-nearly-80-faces-for-base-head-variations-for-starters/ ,
https://steamcommunity.com/app/2054970/discussions/0/4289187252721835104 , https://gamefaqs.gamespot.com/boards/371124-dragons-dogma-2/80726948 ;
https://steamcommunity.com/app/1086940/discussions/0/3808408328758305114/?ctp=4 ; https://gtaforums.com/topic/920246-character-creator-in-online/ ,
https://steamcommunity.com/app/1404210/discussions/0/3056237966702010867 ; https://gta.fandom.com/wiki/Character_Creator ,
https://docs.fivem.net/natives/?_0xE9B09589827545E7= (20 face features, each from -1 to 1) ; https://middleofnowheregaming.com/2015/11/12/fallout-4-review-part-1/ ,
https://www.nexusmods.com/fallout4/mods/109809 ; https://gamersnexus.net/news/2283-black-desert-online-beauty-and-beast-contest ,
https://steamcommunity.com/sharedfiles/filedetails/?id=1385861248 ; https://happygamer.com/elden-ring-character-creator-hardest-boss-153069/ ,
https://steamcommunity.com/app/1245620/discussions/0/3183486955448865350/ ; https://kotaku.com/cyberpunk-2077-s-character-creator-the-kotaku-review-1845882374 ;
https://news.xbox.com/en-us/2022/06/09/essential-guide-to-boss-factory-the-free-saints-row-character-creator/amp/ ;
https://simblr.cc/user/7-lyralei/posts/3656-my-inzoi-review-part-1-create-your-zoi.html ; https://www.resetera.com/threads/good-hair-polygon.436256/ ;
https://screenrant.com/nightingale-lineage-inheritance-ancestry-character-creator/ ;
https://store.steampowered.com/news/app/1158310/view/2717310489160409568 (diary 34) , diary 43 on forum.paradoxplaza.com.

## 4. Inheritance from the parents

- [S] The Sims 4 looks only at the two parents. Its best-liked genetics mod fixes what players missed: grandparents, natural hair and eye colour remembered
  under dye, and **the shaping of a feature comes from the same parent as the feature**. Skin lands between the parents' tones.
  https://thesimstree.com/en/blog/the-sims-tips/the-sims-4-genetics-overhaul-by-sonozakisisters-grandparents,-skin-tones-and-age-up-fixes-explained.html
- [S] Real faces: 952 twins scanned in 3D. What runs most strongly in families: the line of the cheekbones, the width of the face, the end of the nose, the
  area above and below the lips, the inner corner of the eye. https://www.nature.com/articles/srep45885 ,
  https://www.sciencedaily.com/releases/2017/04/170419091621.htm . A smaller study adds the width of eyes and nose, the height of the upper lip, the root of
  the nose. https://pubmed.ncbi.nlm.nih.gov/24501696/
- [G] The rule for ours: for each region draw mother 40, father 40, between them 20 in a hundred; if a grandparent has a model, 10 in a hundred of the draws go to
  them. Cheekbones, face width, nose tip, lips and inner eye corner are taken whole from one person, not averaged, so the family likeness reads. Skin tone on its
  own: between the parents, plus or minus a sixth of the range. Show **nine children** of the same two parents, "again" as often as you like, then edit.
- [G] After that the parents never overwrite anything. `heirs.md` 3.4 describes what the game does now (LIN119); hook into it.

## 5. The order of the screen [G, from the findings above]

1. **Who they come from**: parents (already settled by the story, or chosen), nine faces.
2. **Whose features**: for each region a row of our people's faces, by name and portrait: eyes, brows, nose, mouth, jaw and chin, cheeks, forehead and skull,
   ears. A slider for how much, and up to three people.
3. **Shape**: broad and fine.
4. **Skin**: tone, then redness, freckles, sun, scars, years. 5. **Hair**, brows, beard, colour, grey. 6. **Eyes**. 7. **Body** and stance. 8. **Voice and name** as now.
- Every page can be left and returned to in any order; nothing on one page resets another.
- Choosing another nose keeps your shaping on it, with "start this part again" beside it. (The Sims 4 loses it.)
- Undo and redo (40 steps), hold to see the face before, reset one part, reset all with a question, save looks, a short code to share.
- The face lives while you work: breathes, blinks, follows the marker with the eyes; and **smile, speak, frown, squint** can be tried, since a shape that is fine at
  rest can break in motion.
- **Light of the island**: noon, cloud, hearth, moon. Start in soft open shade. Hair can be tied back or hidden while the face is shaped.
- The Reference Art Brief sets the look; adults only, always dressed (the goatskin wrap), no posing for the body.

## 6. Skin

### 6.1 What makes skin colour
- [S] Two pigments do nearly all of it: melanin in the outer layer, blood (haemoglobin) in the layer below. Donner and Jensen 2006 steer all human skin with four
  numbers: how much melanin, which kind, how much blood, how oily. http://graphics.ucsd.edu/~henrik/papers/skin_bssrdf/skin_bssrdf.pdf
- [S] Jimenez and others 2010 measured melanin and blood on living faces and made a **live colour rig**: blood moves with expression, exertion, emotion.
  https://www.iryoku.com/skincolor/
- [S] Varying only melanin and blood is enough to produce the curved "banana" that real skin colours make in colour space; the darker the skin, the less a change of
  blood shows. https://pmc.ncbi.nlm.nih.gov/articles/PMC13307969/ (a 2026 preprint)
- [S] Melanin share: light 1.3 to 6.3%, middle 11 to 16%, dark 18 to 43% (Jacques), https://www.diva-portal.org/smash/get/diva2:1653438/FULLTEXT01.pdf ; blood 2 to 7%,
  https://arxiv.org/pdf/1902.06557
- [S] Skin needs lightness **and** hue (red to yellow); one light-to-dark scale misses half of it. Thong and others, ICCV 2023: lightness L* with hue angle; L* 60 parts light
  from dark, hue 55 degrees parts red from yellow. https://github.com/SonyResearch/apparent_skincolor (*opened*)
- [S] Measured faces: redness hardly differs between peoples, yellowness does; skin darkens with age. https://onlinelibrary.wiley.com/doi/10.1111/srt.12295
- [S] Players' complaints: grey or orange casts, "ashy" dark tones, dark tones without red and orange in them, light tones without pink.
  https://www.resetera.com/threads/so-game-devs-can-we-work-on-black-skin-tones-for-create-a-player-in-games.396739/ ,
  https://forum.square-enix.com/ffxiv/threads/397862
- [S] The Sims 4's repair in December 2020: over 100 tones sorted warm, neutral, cool, each with a light-to-dark slider, and your own tone can be saved.
  https://www.pcgamer.com/the-sims-4-adds-over-100-new-skin-tones-and-sliders-to-customize-them/ , https://sims-online.com/sims-4-skintones-update-patch/

### 6.2 The method: divide the old tone out, multiply the new one in
[S] The half4.xyz skin series does exactly this in a real-time shader: divide the face picture by its own pigment colour and multiply by the new one, so lips, moles and scars stay
right. https://half4.xyz/index.php/2020/08/27/part-4-skin-shader/ . Its table is made by an MIT-licensed simulation, https://github.com/digitaljelly/SkinLUT (*opened*).

[G] For us:
    detail_k = facePicture_k / T(m_k, b_k)          // once, offline: person k with their own tone taken out, average near 1
    detail   = sum over regions of mask_r * detail_(person of region r)
    albedo   = detail * T(m, b)                     // everything in LINEAR light, never on sRGB values
- `T` is the table below (melanin across, blood down), read by straight interpolation **in JavaScript**. The shader only gets one vec3. No extra texture.
- (m_k, b_k) for a person: the middle value of the cheek in linear light, then the nearest entry of the table in Lab. If they lie outside the table it still works, since
  only the ratio is used.
- Clamp `detail` to .15 to 3. Hair stubble, brows painted on the skin and the painted wrap must be kept out by a mask, or they change colour with the skin.
- Palms, soles, nails, lips and the lines of the hands have less melanin: give them their own melanin factor, about .35 of the body's on palms and soles [G].

**T, calculated here** [G]. Two layers: outer layer absorbs as exp(-2 * mu * 0.006 cm), lower layer by the diffusion formula, plus 2.2% scattered at the surface. Constants [S]: melanin
6.6e11 * nm^-3.33 per cm; scattering 2e12 * nm^-4 + 2e5 * nm^-1.5 per cm (Jacques 1998, listed at https://github.com/pineapplesour/skin-deep-oximetry , *opened*); bloodless skin .244 +
85.3 * exp(-(nm-154)/66.2) per cm; haemoglobin from Prahl's table, https://omlc.org/spectra/hemoglobin/summary.html , 150 g/l, 75% with oxygen. (The bloodless-skin line and
Prahl's rows were typed from memory; only the 450 nm row was confirmed.) Columns are even steps of lightness, L* 65 to 27; sRGB hex:

| blood \ melanin | .012 | .036 | .062 | .090 | .120 | .153 | .189 | .229 | .273 | .325 | .385 | .460 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| .005 olive | beac9f | b8a18d | b1977c | aa8c6d | a3815e | 9b7651 | 936c46 | 8a623d | 815735 | 774e30 | 6c442c | 603c2a |
| .009 golden | baa296 | b49885 | ad8d76 | a68367 | 9f795a | 986f4e | 906544 | 875c3b | 7e5334 | 744a2f | 6a412c | 5e392b |
| .015 even | b5988d | af8e7d | a9846f | a27b61 | 9b7155 | 94684a | 8c5f41 | 845639 | 7b4e33 | 71452f | 673e2c | 5c372b |
| .025 red-brown | b08c82 | aa8374 | a47a67 | 9d715b | 966850 | 8f6046 | 87583e | 7f5037 | 774832 | 6e412e | 643a2c | 5a342b |
| .042 rosy | a87e77 | a3766a | 9d6e5e | 966654 | 905f4a | 895742 | 82503b | 7a4935 | 724231 | 6a3c2e | 60372c | 56322b |

Looked at as swatches: they read as human skin; the two lightest columns look a little grey. Hue runs from 70 degrees (olive) to 35 (rosy), as measured skin does. The brightest real
skin and the darkest (Monk 9 and 10) lie outside; go on past the ends by carrying the last step on.

**Blush, cold, fever, a slap** (per region, live, on top): multiply by exp(-db * V), where `db` is the change in the blood share. V in linear RGB is (8.3, 21.5, 17) at light to middle skin, (8.2, 20, 11) at
melanin .2, (7.9, 17.6, 4) at .3 [G, calculated]. Cheeks +.01 is a soft blush, +.02 a hot face, -.006 a cold or frightened one; the same change shows less the darker the skin, which is right [S above]. MORTAL16 and SICK16 can drive it.

### 6.3 The picker
- [G] A field, not a list: light to deep across, undertone (olive, golden, even, red-brown, rosy) down. Even steps, because the columns are even in lightness. Left stick or finger moves over
  it; D-pad and plus/minus step it. Then ten named stops and "save this tone".
- [S] Monk's ten tones are an open scale to check ourselves by: https://en.wikipedia.org/wiki/Monk_Skin_Tone_Scale . In Lab [G, calculated from the hex values, which every site repeats but which Google may only publish as examples]:
  1 f6ede4 L94; 2 f3e7db L92; 3 f7ead0 L93; 4 eadaba L88; 5 d7bd96 L78 hue 81; 6 a07e56 L55 hue 74; 7 825c43 L43 hue 59; 8 604134 L31 hue 49; 9 3a312a L21; 10 292420 L15. **They are patches
  on a screen, not paint for a model:** put them in as albedo and light skin comes out as chalk. Test: a finished heir photographed in the creator should be able to land on each.
- [G] Names beside the swatch, in plain words: "deep, red-brown", "middle, golden". No food names. This also serves people who don't see colours well.
- **The Keilan rule** [J]: nobody Keilan looks white, and they differ from one another. The game's Keilan run from L*49 to L*23 (`docs/HANDOFF-LIVE.md`, 055k): its lightest
  brown, #946a4a, is this table's sixth column (94684a) almost exactly, and its darkest, #4c2f1e, is one step past the last. So: columns six to twelve and one more, every row. The starting
  tones the game has for an heir of both peoples (#b28766 to #a87d5c) fall in columns three to five.
  A Keilan person starts in theirs, an heir of two peoples between the parents, a settler's
  child anywhere. `heirs.md` 4.4 and 4.5 say what tone means in the story. Aulinai's pallor is a state of the Pale: take her bones, never her colour.
- [G] Freckles, moles, darker eye sockets, uneven tone, vitiligo, scars: separate layers over `detail`, each with an amount. Spots are melanin: draw them as a power of T, not as grey paint.
- [G] Shine is its own control: oil and sweat on forehead, nose and chin. Dark skin looks ashy mostly when the shine is missing or grey light is added in the shadows.

## 7. Hair for everyone

- [S] A study of character creators found straight hair is the overwhelming share, and the few textured styles are always the same ones.
  https://www.gamedeveloper.com/design/options-for-ethnicity-in-character-creators-part-2-skin-and-hair
- [S] "Code My Crown" (Dove with the Open Source Afro Hair Library): a free guide of over 200 pages with 15 sculpted styles (Bantu knots, twists, cornrows, afro with a fade, puffs, braid-outs) and
  photo references; the makers keep some rights, read the licence first. https://github.com/dove-us/code-my-crown , https://www.dove.com/us/en/campaigns/purpose/code-my-crown.html
- [S] Nioh 2's curl and spacing sliders on *every* style are the feature players name as the answer.
- [J] Every saved style is kept and can be worn by anyone. [G] So on each style: curl (straight, wavy, curly, coiled), length, thickness, tidy to loose, colour with roots and tips, how much grey and
  where (temples first).
- [G] **Hair must follow the head.** Tie each strand's root to a triangle of the scalp once (three weights), and move the root by however that triangle moved. Do the same for brows, lashes,
  beard, and the shade the hair throws on the skin. Ears made larger push the hair at the side out. Test with the largest skull and the smallest.

## 8. Shaping, on a pad and by touch

### 8.1 The pad [G; check the buttons against docs/CONTROLLER.md first]
| Control | Does |
|---|---|
| D-pad | goes to the nearest part in that direction **on the face as seen now**; the part glows softly, its name is written, four small arrows show what can be done and in which direction |
| Left stick | shapes it: sideways and up and down, meaning what the present view means (8.3) |
| LT held + left stick | third direction and turning: forward and back, tilt |
| RT held | fine: a quarter of the speed |
| Right stick | turns the head, always; pressed in: back to front, three-quarter, side |
| A | whose feature (row of our people) · B back · X mirror on/off · Y undo, held: start this part again |
| LB, RB | the pages |
- **No cursor.** This removes every console complaint in section 2 at once.
- Stick: round dead zone .18, then speed = ((r - .18) / .82) squared, full range in 1.6 seconds at the edge (6 seconds with RT). A tap of the D-pad **while A is held** moves one step (4% of the
  range), so the whole job can also be done with one thumb. [S] A curve that is gentle near the middle and a larger dead zone are the known cures for drift and jitter in menus.
  https://controllertest.com/guides/controller-deadzone-explained/
- A short, light rumble when a limit is reached and when the part passes its own starting value.

### 8.2 Touch [G]
- Tap a marker (or a name in the list): the part is chosen and **a round handle appears beside the face**, not under the finger. Drag the handle: the flesh follows. One finger on
  the empty background turns the head, two fingers zoom. The four arrows are also buttons, press or hold.
- [S] Everything done by dragging must also be possible by tapping (WCAG 2.5.7). Targets at least 24 px, better 44 (2.5.8, 2.5.5). https://tetralogical.com/blog/2023/10/05/whats-new-wcag-2.2/

### 8.3 What a drag means from each side [G, built from The Sims 4's own parts and pairs]
| Part | Front: sideways | Front: up/down | Three-quarter, side: sideways | Turn |
|---|---|---|---|---|
| Skull | width | height | back of the head | taper |
| Forehead | width | height | slope forward/back | |
| Brows | near/far | up/down | ridge forward/back | tilt |
| Eyes | near/far | up/down | deep-set or forward | tilt of the corners |
| Eye opening | width | open/narrow | | |
| Nose root and bridge | width | height of the bump | forward/back | crooked |
| Nose tip | width | up/down | long/short | turned up/down |
| Nostrils | flare | up/down | | arch |
| Cheekbones | width | high/low | forward/back | |
| Cheeks | full/hollow | high/low | forward/back | |
| Mouth | width | up/down | forward/back | curve of the corners |
| Upper lip, lower lip | width | full/thin | forward/back | |
| Jaw | width at the corner | long/short | corner forward/back | square/tapered |
| Chin | width | long/short | forward/back | round/pointed |
| Ears | out from the head | up/down | size | tilt |
| Neck | thick/thin | long/short | carried forward/back | |
| Shoulders, chest, waist, hips, arms, thighs, calves, hands, feet | width | higher/lower | depth | |
Fine adds: upper lid, lower lid, inner corner, outer corner, iris, nostril hole, nose tip shape, cupid's bow, mouth corner, lobe, brow peak, brow end, under the chin, jaw edge.
Body: also fat and muscle through BODYCOMP16, and height; never a second system beside it.

### 8.4 One hand, tired eyes, no hurry
- [S] Text at least 26 px at 1080p on a television, 18 px at 100 dpi on a phone (36 at 200), able to grow to double; contrast 4.5 to 1.
  https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101 , https://learn.microsoft.com/en-us/gaming/accessibility/accessibility-feature-tags ; no quick repeated presses and nothing that must be held without another way (107); never colour alone (103);
  all controls can be changed. https://gameaccessibilityguidelines.com/basic/
- [G] So: every "held" button above can be set to press once on, once off. Everything can be reached with one stick and two buttons, or one finger. The world stands still. Values are written in
  words and as a number ("nose, width: +12"), so somebody can note a face down and make it again.

## 9. The technique, ready to build [G unless tagged]

### 9.1 The points
    P(v) = B(v) + sum_r M_r(v) * [ F_r(whose nose, ...) - B ](v) + sum_i u_i * D_i(v)
B: the chosen base person. M_r: soft region masks that add up to 1. D_i: the named shapes of section 2. u_i: the shaping.
- [S] Blanz and Vetter 1999 already split the face into eyes, nose, mouth and the rest, mixed each on its own and blended the borders; it matched real faces better than the whole at once.
  https://cseweb.ucsd.edu/~ravir/6998/papers/p187-blanz.pdf
- Do it on the processor, **only when something changed**, into arrays kept for good; upload once. Then recompute surface directions for the points that moved. Nothing runs per frame.
  When finished, save only the numbers (about 150 bytes) and bake points and pictures again on load. [S] Baking the finished person and keeping only the live expressions is how others save memory.
  https://thowsenmedia.itch.io/godot-character-creation-suite/devlog/1458507/progress-update-so-much-stuff
- Expressions, bones, eye and jaw pivots must move with the shape: recompute the joints from the points around them, and the lids' closing distance from the new opening.

### 9.2 Fitting a borrowed feature (no seams)
- [S] Simply swapping the points leaves visible breaks (https://arxiv.org/pdf/2111.12448); good results come from blending only in a narrow band at the border
  (https://dl.acm.org/doi/10.1145/3828644.3857004) or masks over shared points (https://www.researchgate.net/publication/359404755_Laplacian_face_blending).
- Ours: take the ring of points where the mask lies between .05 and .5. Find the move, turn and scale (scale held to .88 to 1.14) that lays the borrowed person's ring best on the base person's
  ring (least squares over a few hundred points). Apply it to the borrowed region, then blend by the mask with a smooth step. Eyes: fit both together, then the eyeballs by their own centres.
- Borders in quiet places: down the side of the nose and along the fold, not across a nostril; under the brow, not through the lid; round the lips by a finger's width.
- Three people in one region: average their fitted points first, then the mask.
- The relief pictures (pores, folds) are mixed by the same masks as the colour and made unit length again. Do it once into a texture kept for that person, 1024 on phones.

### 9.3 Pulling a point, and having the right thing happen
- [S] Lewis and Anjyo 2010: grab a point, and the computer finds the weights that put it there while changing the face's settings as little as possible.
  https://graphics.cs.uh.edu/wp-content/papers/2014/2014-EG-blendshape_STAR.pdf (section on direct manipulation)
- Worked out here, for our case. d: how far the handle moved on screen (2 numbers). J: how far the grabbed point moves on screen for one unit of each shape of that part (2 x n, by projecting D_i).
  s: how much each shape normally varies (diagonal).

      du = s*Jt * inverse( J*s*Jt + e*I ) * d          // only a 2 x 2 to invert; e about 1% of its largest entry

  With this the flesh stays under the handle at any zoom and from any side, and section 8.3 follows by itself: from the front the shapes that move sideways answer, from the side those that move
  forward. Use it for touch; the pad can drive the table directly.
- Shapes a player may add on top (soft brush): offset * (1 - (dist/radius)^2)^2 measured **along the skin**, not through the air, or the upper lip drags the lower one. Distances from each marker are worked
  out offline. Left out at first: named shapes with good masks do more for realism.

### 9.4 Staying human
- [S] The uncanny effect comes with realistic faces that have something wrong, above all the eyes: +50% eye size on photoreal skin was far worse than on a drawn face; some later studies differ.
  https://web.mit.edu/zoz/Public/PRS1511.pdf (Seyama and Nagayama 2007) , http://www.macdorman.com/kfm/writings/pubs/MacDorman18Dec2008TooRealForComfort.pdf
- Range of each shape: from our people's lowest to highest value, plus 25% each way; for the eye opening and iris plus 8%. **The eyeball keeps its real size (24 mm);** "bigger eyes" opens the lids and widens the
  socket. Real spread to check by [S]: width of the face men 142.6 mm (SD 6.2), women 133.8 (5.6), https://pmc.ncbi.nlm.nih.gov/articles/PMC12609223/ ; width of the nose 39.5 and 35.8 mm in one Indian study.
- The end is soft: value = L * tanh(u / L). It pushes back and never stops dead.
- Too much of everything at once: r = sqrt(mean of (u_i / s_i)^2) over the shapes in use. Above 1.8 show a small note "further than most faces", nothing more. The player decides [J: "to their liking"].
- Rules checked after each change, corrected quietly: lids cover the eyeball and meet when closed; lips meet and don't cross; teeth stay behind the lips; nostrils stay open; the chin clears the neck when the head
  bows; ears don't sink into the skull; the neck is never narrower than the skull's base; hair roots lie on the skin.
- Mirrored by default. The base faces keep their own small unevenness (don't mirror the points, mirror the *changes*).

### 9.5 Finding the part under a tap
Draw the head once with flat part colours into a 1 x 1 or small target, only on the tap, and read the pixel; or test the tap against about 25 markers projected to the screen, nearest wins within 40 px.
The second is simpler, costs nothing and is kinder to fingers. Use it.

### 9.6 Good random faces
Pick two to four of our people who fit (people, sex, age), draw features from them, tone from their range, shaping small (a third of s). Never independent dice for every slider: that is what makes Red Dead Online's bad faces.

## 10. What to test
1. Any of our people's features on any other: contact sheet of all noses on three faces, close, front and side, in hard noon light. Look for seams, colour patches, breaks at the nostril and lid.
2. Each part to both ends, then smile, speak, blink, sleep: no eyeball through the lid, no teeth through the lip.
3. The darkest, the middle and the lightest tone with every undertone, in the four lights: lips, palms, moles, shine; nobody Keilan white.
4. Every hairstyle on the largest and smallest skull and with the biggest ears.
5. The whole job on the virtual pad without a cursor; the whole job with taps only; with one thumb.
6. Same face in the creator and beside the hearth in the game, side by side: the same person.
7. Old saves load; heirs without a look get what they have today.
8. Memory on a phone after thirty changes: no growth.

## 11. Not found
- The Sims 4's full pad map for face shaping, the slides on limits and lessons learned, and how far its shapes go. The talk's PDF and video are the place; gdcvault.com and archive.org are closed to this session.
- The full wording of the patent claims (only quoted parts), whether the patent stands today, and its exact last day.
- inZOI's way of picking parts and its pad controls. How Fallout 4 maps the sticks.
- Measured skin colour of people of the Canary Islands or North Africa in L*a*b*.
- The original papers' formulas for Lewis and Anjyo and for Jimenez's blood maps; 9.3 and 6.2 were worked out here instead.
- Any study of character creators for blind players or with one hand; the rules in 8.4 are general ones.
- Mean and spread of most facial distances in one large, mixed population (NIOSH's survey was not reached).
