# Battista: casting sheet (26 Dec 2026)

Slug `battista` (cast id `crew.battista`). Reading and deciding only: nothing here has been built or tried.
Paths are in the game tree unless they start with `$S`. `art.txt` and `bible.txt` are the text of the two docx briefs in `docs/briefs/` (Reference Art Brief, Game Bible), at `$S/art.txt`, `$S/bible.txt`.
`dx/` is `$S/crew/shoot/dx/`, the text of the playable-scene docx files. **[S]** = sourced (links, all "search result only": no outside page could be opened from here), **[G]** = a guess.
Order when places disagree: Jessie's words, then their pictures in `docs/concepts`, then `cast.json`, then the briefs.

### Changed when the eight were cast together (26 Dec 2026)

As first written he was the man with the darkest skin, the highest prejudice, the slaver contact, small close-set eyes that "add something up" and a smile the eyes never join. **That is the swarthy, greedy villain of a hundred films.** The scripts say the opposite: he is realistic, gentle at the elbow, and the harm he does is in the figures. So the face is now one that people like and lend money to.

| What | Before | Now | Why |
|---|---|---|---|
| **Eyes** | small, 2 mm too close, few blinks | **Of ordinary size and spacing,** warm brown, good company | See above. The game's own old picture of him has ordinary eyes too |
| **Smile** | "the eyes a moment later or never" | **A real one, eyes and all** | What he proposes is worse for being said by a pleasant man |
| **Skin** | L* 47, darkest of the crew | **L* 51, olive,** where the sun reaches; L* 63 under the clothes | "Sun-dark" (`cast.json`) is shown by the edge between brown and pale. At 47 he stood inside the islanders' range (their fairest grown man is L* 47) |
| **Face and body** | lean, hollow, with a small round belly | **The one well-fed face of the eight:** firm full cheeks, no hollow, no jowl; a square barrel of a trunk, no belly; 170 cm, 78 kg | Six hollow faces and four bellies. The bellies now belong to Gil (hard, high) and Tomás (soft, low) |
| **Nose** | 54 mm, soft drooping tip | 54 mm, **broad straight ridge, tip squared and level** | Four men had a long straight nose, three of them with a tip that hangs |
| **Coat** | to mid-calf, blue-black | **To just below the knee, wide in the shoulder, blue-grey, gone to chalk at the hem;** the faded red lining stays, at collar and cuffs | With Tomás's habit and Samuel's gown there were three long dark falls of cloth. The brief allows "a long gown or coat" (`art.txt:852`), the cast says "coat" |
| **Cap** | black | **Knitted, once blue, bleached to pale grey:** the only light cap among the men | Four close dark caps in one boat |
| **Marks** | rope burn in the palm, chipped tooth, feet apart, "knees never locked" | **Gone.** Good teeth; a long easy stride; hands behind his back | The rope belongs to Diego, the chipped tooth to Arkaitz, the wide stance to Diego in the boat. Battista sails, but he is not a rope hand |

### Put right by a second reader (26 Dec 2026)

| What | Was | Now |
|---|---|---|
| The mole | on the right cheek, kept from the old model | **Gone.** A beauty mark on the right cheek is Mateo's, built (`tools/people/cast/mateo.py:107`), and `COMPANY.md` gives it to him alone |
| `cast.json:1008` | Amara fears his eyes | It is **Toma Fen**. Amara is `:1378` |
| "The landing (`031:1315`)" | a scene ashore | It is the **first shot of the opening**: Castile, night, rain. His coat is seen wet first |
| Spyglass | only the text of the intro | The filmed shot puts it in **Gil's** hand (`031:1467-1468`) |
| Who paid for the conquest | not confirmed | A search result confirms Genoese money (part 3) |
| Prompt line | `art.txt:1062` | `art.txt:1061` |

**Watch for the cartoon.** A stout Italian with a black moustache must have **no red cap, no round nose, no round belly, no hands that wave.** None of these is here; keep it so.

---

## 1. Who he is, and where it stands

| Fact | Where |
|---|---|
| Battista, 42, man, canon | `game/story/cast.json:325-330` |
| Genoa; a merchant sailor | `cast.json:331` |
| Shipping and trade; "the man who makes ships come back" | `cast.json:332` |
| Wants a trading monopoly on Ash Vale goods and a cut of every passage | `cast.json:333` |
| Mateo promised him the sole right to ship the colony's goods (proposed) | `cast.json:334-337` |
| Fears "An island that pays in bowls and goodwill instead of coin." | `cast.json:338` |
| Prejudice 80, the highest of the crew | `cast.json:339` |
| Voice: "Numbers before names." "Ships return for profit." | `cast.json:340` |
| **Look (marked "proposed", so not Jessie's last word):** "Sun-dark face, gold ring in one ear, a merchant's good coat ruined by salt." | `cast.json:341-344` |
| Dark road: brings the regular ships and the slaver contact | `cast.json:345-348` |
| Old sliders: dark skin, brown eyes, short black hair, moustache, confident walk | `cast.json:349-397` (skin 381-385, hair 389-395, moustache 393, walk 394) |
| Toma Fen "Wants Battista's trade and fears his eyes." **It isn't the shape of them:** Toma carries the gift, and Battista keeps looking | `cast.json:1008` |
| By day, once he knows somebody carries the gift, he keeps turning up near them: "Battista keeps finding a reason to be near you."; "Watching the guarded household from a distance" | `source/main/011*.js:4184-4189` |
| Amara Vale "Uses his greed to get salt." | `cast.json:1378` |
| Dress in the brief: "Better dyed wool, a long gown or coat, a ledger, rings" | `art.txt:852-855`, prompt `art.txt:1061` ("a Genoese merchant in a dyed wool gown holding a ledger") |
| Swears by the Madonna, measures everything against Genoa | `bible.txt:1060`; `source/main/041-outlaw-v119-1.js:658` ("Madonna santa, the heat."; "In Genoa this would be a fortune in sugar land.") |
| Latin 60, writing 50: reads and keeps accounts | `source/main/011*.js:4331` |
| "He has the manifest folded small in his fist." | `source/main/033*.js:680-691` |
| Thinks a shaved man gets better credit | `source/main/055zzz7n-beard.js:430` |
| "My first patron wore his to the shoulder. He also died owing." | `source/main/055zzz7p-hair-cuts.js:117` |

**How he moves:** a confident walk (`cast.json:394`); counts on his fingers (`game/story/scenes/dark-path-intro.json:88`; his drawn portrait in the intro keeps a count with three moving strokes at the hand, `source/main/028*.js:1583`); looks at a coast "like a buyer" (`dark-path-intro.json:57`); stands at the rear of the water party and watches (`source/main/055zzzt-water-party.js:102-119`); looks at the wine when nobody will look at Gil (dx what-she-said line 98).
**What he hides:** what the ships will carry. He says the price and lets others say the word. He also hides how much he needs this to work: he is a man with one coat [G].
**Whom he owes or loves:** nobody is named. He owes creditors [G, from the lines about credit]. Toward Mateo he is patient, even gentle.
**What happens to him:** he and Gil are the likeliest to drink first from the poisoned jug (`docs/plans/LISUNA-POISON.md:57`; "the cheapest deaths", `:219`); he grabs Lisuna's arm when she is caught, and shouts at Gil to stop when Gil draws the knife (`source/main/055zzzw-whistle.js:270-271`); on the dark road he holds an enslaved woman, whose papers call her Catalina and whose name is Ndeye (`source/main/030*.js:481-488`); eighteen years on, if he lives, "the ship still comes back. Now I pray it brings nails." (`source/main/055s-heir-fixes.js:148`).

### Where places disagree

1. **Which figure of the picture is he?** The settlers on `docs/concepts/keilan/fifteen-sheet.png` (bottom right) carry no names. By the order of the brief's own prompt (`art.txt:1061`: friar, trader, **Genoese**, married woman, Basque, clerk, peasant) he is the **third**: an open tan overgown, dark slate sleeves and front, red below, a pale cloth on the head. But that figure reads at least partly as a woman, and `docs/CLOTHING.md:61` calls it only "dark gown with a white head cloth". The fifth (dark round hat, grey doublet with ochre sleeves, short beard, belt with purse and keys) would suit a merchant too, but by the order he is the Basque sailor.
   **Taken from the third:** slate-blue wool, long gown, red underneath. **From the fifth, as things any trader carries:** belt with purse and keys. **From neither:** the face. *Jessie to say which one is Battista.*
2. **Skin.** `cast.json` "sun-dark" (153,110,77 in the file, which is L* 50); `docs/research/peoples-appearance.md:30` "light olive"; in the character lab he came out pale cream; in play `source/main/055k-peoples-looks.js:70` redraws him from the light "genoese" table. All true at once if **he is olive by birth and burnt by work**: dark face, neck, hands and forearms; light under the clothes. Cast wins for what we see of him.
3. **Voice and manner.** Brief: "Loud, certain merchant" (`art.txt:853`). Scripts: "Flat, practical." (`what-she-said/elevenlabs.md:260-262`); "Battista is being realistic… If any of them is played as cruel… the mission will fail." (dx four-men line 253). **Scripts win**, with the cast's own voice. Loud only when he shouts at Gil and at the dog.
4. **Can he read?** Accounts, manifest, letters (`011*.js:4331`, `031*.js:1362`, `033*.js:680`) against Hesa on her paper of freedom: "Battista already asked to see it. He held it upside down." (`source/main/055l-two-women.js:137`; he had sneered at it as "A notary's paper", `:136`). **He reads.** The upside-down paper is her mockery, or his way of not having seen it.
5. **The brim.** The round-brimmed hat on the fifth figure looks like the 1800s; a hat of that kind was already dropped for Gil. **A knitted cap.**
6. **The spyglass.** `dark-path-intro.json:55-57` and `source/main/029*.js:137` give him one (he "hands over the glass"), and the filmed shot has **Gil** holding it to his eye (`source/main/031*.js:1467-1468`, pose `spy`); the telescope dates from about 1608 (general knowledge, not looked up). **Default: no spyglass; he shades his eyes with his hand.** The line can stay with one word changed, the shot needs Gil's hand empty and over his eyes.
7. **Height.** Old model 178.5 cm; the crew's men are 160 to 176 (`CASTILIAN-FACES.md:436`). **170 cm,** two under Mateo.
8. **Year.** Briefs say 1440s and 1450; the story opens in 1495 (`docs/ISLAND-1495.md`). **1495 wins.**

---

## 2. What the old model shows

Pictures `$S/crew/old.jpg` (second row) and `$S/crew/old-battista.jpg`; dump `$S/people2/battista.json`.

**Keep**
- **Head:** long and broad, high flat forehead.
- **Hair:** near-black, very short, with a square front line.
- **Brows:** thin and low, highest in the middle.
- **Eyes:** lids open; brown. (The numbers have them small and close together; in the picture they look ordinary, and ordinary they stay.)
- **Nose:** strong, straight to very slightly arched, with a wide soft tip.
- **Mouth:** wide, full, the upper lip full.
- **Moustache:** heavy and black. **The one feature everybody will remember.**
- **Jaw and chin:** broad rounded jaw, strong chin.
- **Ears:** small.
- **Colours:** skin about (154,110,76) in the file; hair near black; eyes brown.

**Leave behind:** the small mole on the right cheek (Mateo has his there), the horseshoe shape of the moustache (down past the mouth on both sides: a later century), the smooth skin of a young man, the brick-red tunic and tan hose. No earring, cap or coat was ever built, though the cast asks for ring and coat.
Numbers (dump): height 1.785 m, head 22.9 cm, belly deepest 14.9 cm, upper arm radius 6.5 cm; eyeGap .433, eyeSize .362, browThick .378, browTilt .596, noseLen .640, noseCurve .519, mouthW .552, chin .551, earSize .397.

---

## 3. How a Genoese merchant sailor of 42 looked about 1495

**Genoese on this coast**
- [S] Genoese merchants came to the Canaries in numbers only in the last years of the 1400s, for sugar and trade; Genoese families in Seville (Riberol and others) ran business across to the islands. https://accedacris.ulpgc.es/bitstream/10553/401/1/1846.pdf , https://mdc.ulpgc.es/files/original/bc9b324b629ee52e2ede85cf0478fbec02a75437.pdf , https://revistas.grancanaria.com/index.php/CHCA/article/download/7199/6100/7311 . **In Ash Vale Battista is early; on the big islands he would not be.** [S, search] A complaint of the 1490s said Genoese already held more than half of the good cane land on Gran Canaria, and an article of 2023 (A. Mesa) finds it was partly true.
- [S] The trade in enslaved islanders in Spain and Italy at the end of the century touched Genoa: it is the subject of an article by Quartapelle (*Revista de Historia Canaria*, 2021), with attention to Genoa and Siena; Lobo Cabrera writes on the Genoese part about 1500 (same archives as above). Neither was opened. [S, search] The main money for the conquest of La Palma came through a company contract with two Italian houses, Berardi and Riberol (A. Viña Brito, in https://mdc.ulpgc.es ), and Genoese put funds into the conquests and were paid back in land (M. Marrero, same archive). The pages were not opened. In his case it is said in numbers and shown in nothing: the camera stays on his face and his ledger.
- [S] Genoese law at the time complained of money "kept dead" in clothing and jewels. https://www.cam.ac.uk/node/134212 . **So the good coat and rings are his capital, worn.** [G]

**Face and hair**
- [S in the repo] Ligurians: light olive skin, dark brown hair, brown and hazel eyes, some light eyes (`peoples-appearance.md:30`). No study of the height or colouring of Ligurians in the 1400s was found.
- [S] The shaved face was the rule; beards came back in Europe after about 1510. `CASTILIAN-FACES.md:77`, https://www.historytoday.com/history-matters/beard-maketh-man . **A moustache in 1495 is unusual.** It stays because the cast file has it, and so it is his: the mark of a man long at sea. [G]
- **The earring:** no source for earrings on sailors of the 1400s; the tale of gold to pay for a burial is only retold in popular places (https://atlasobscura.com/articles/why-do-pirates-wear-earrings). It is Jessie's cast file, not history, and it stays.

**What the sea does**
- [S] Of 514 seafarers looked at, each had on average 4 of 11 signs of skin ageing and 94 had rough sun-damaged patches (actinic keratoses): https://fis.uke.de (two papers). In fishermen: dry skin, uneven colour, wrinkles, broken vessels, damaged elastic tissue: https://iris.unime.it/handle/11570/2666592 . Squint lines white at the bottom, a cracked lower lip, deep furrows in the nape: [G], likely.
- Salt shifts wool dyes and only water takes it out. https://dlionline.org/removing-salt-stains
- Heights, teeth: 164 to 170 cm; one tooth in four decayed (`CASTILIAN-FACES.md:136-142`). Ship's biscuit chips front teeth [G].

---

## 4. The new face and body

**In one line:** a broad, brown, well-fed, likeable face with a straight black moustache, over a coat that was once worth more than the ship's boat.

**Known at twenty metres:** a square blue-grey block from shoulder to knee, white along its lower edge, on two dark legs; a pale cap over a brown face with a black bar in it; hands behind his back.
**Known in the dark:** the small clink of keys and rings; a long, sure, unhurried stride with a heel to it; a flat voice saying numbers. By a lantern, the ring at the right ear.

| Part | Decision |
|---|---|
| Face | A broad upright rectangle: high square forehead, straight sides, wide jaw with round corners. About 144 mm at the cheekbones, 132 at the jaw. **Filled out:** the cheek goes firm and full from bone to jaw, no hollow, no jowl, no second chin; a crease from each nostril to the corners of the mouth, from talking and laughing |
| Brow | Thin, low, near black, highest in the middle; the left one lifts a little by itself when a price is named. Three lines across the forehead, none between the brows: he is not a worrier and not a scowler |
| Eyes | Ordinary in size and spacing (pupils 63 mm apart); lids open and level; he looks at whoever is talking, **and then at their hands and what they carry, and his lips move a little: he is counting.** That is what Toma fears. Deep fans of squint lines, **pale in the creases** where the sun hasn't reached. Brown: rim (33,22,13), inside (62,42,23). White slightly yellowed, with a small red corner on the nose side |
| Nose | Strong and straight, about 54 mm; the longest and the broadest-ridged of the eight; straight all the way; a wide tip that is **squared, not round, and level;** plain wings, 38 mm across. In `nose.py` terms: PROUD, 1.10 longer, `tip` r 4.5, `soft_tip` 5, `wing` out to 11.6; `bend` 0.5 mm. Not hooked, not bulbous |
| Mouth | 56 mm wide, full; the lower lip cracked down the middle and paler at the edge from sun. He smiles easily and means it: he likes people, and he likes a deal |
| Chin, jaw | Strong, a little square, no cleft |
| Ears | Small and close. **Gold ring in the right one**, 14 mm across, thin, worn thinner at the bottom |
| Neck | Strong, lined crosswise at the nape; brown to the collar, and then a clear line |
| Skin | Sun-dark on olive: face, neck, hands, forearms (157,112,79), L* 51, more yellow than Gil's or Diego's red. About as dark as Mateo (50) and no darker; it reads as darker because **under the clothes he is light olive (188,143,110), L* 63,** and the edge is sharp: at the collar, the wrists, across the forehead under the cap, and pale in every crease round the eyes |
| Marks and stories | No mole (the old model's is Mateo's place now). Brown sun spots on the forehead and the backs of the hands. A pale band round the left ring finger where a ring is missing: sold or pawned, and he'll say which only if you ask [G] |
| Teeth | The best of the crew: whole in front, a little yellow, cleaned with a cloth; one missing low on the left. Seen often, because he smiles |
| Hair | 12 to 20 mm, cut with scissors, dense, near black (28,21,17), dull and stiff with salt, going brown at the tips. Square front line, corners just starting to go back. Some twenty grey hairs over each ear |
| Beard | **Moustache:** black, 10 to 14 mm, **flat and straight,** clipped along the upper lip so that the lip shows, combed out to the sides, ending just past the corners of the mouth and not below them. A bar, not a brush. **Chin and cheeks:** shaved whenever there is a razor to borrow, so 1 to 3 mm of dark growth on most days and up to 5 by the end of a crossing |
| Height, weight | 170 cm, about 78 kg |
| Build, posture | **A barrel, not a belly:** broad square shoulders, deep chest, trunk nearly as thick at the belt as at the ribs and firm all round; short strong neck; solid calves. Good food for twenty years and some lifting. Upright, chest open, chin level. Hands behind his back when he waits. **Walks with a long, easy, confident stride** (`cast.json:394`), like a man on a quay he knows |
| Hands | Broad, brown, warm-looking, thick knuckles, clean nails, no calluses to speak of. Two rings: a plain gold one, and a small seal. He tells off sums with the thumb on the joints of the fingers |

### Draft in the form of `tools/people/cast/gil.py`

Not run. The names of the shapes were checked against `tools/leads/base/shape`; the weights are first tries, to be judged on a sheet of the head. `# NEW` marks keys the tools don't have yet.

```python
"""Battista, 42, merchant sailor from Genoa. "Sun-dark face, gold ring in one ear, a merchant's good coat ruined by salt." "Numbers before names." (cast.json)"""
FACE = dict(eth={'caucasian': .94, 'african': .06}, sex=1., age=44, own={
    'head/head-rectangular': .30, 'head/head-square': .24, 'head/head-fat-incr': .16, 'head/head-scale-vert-incr': .12, 'head/head-scale-horiz-incr': .16, 'forehead/forehead-scale-vert-incr': .25,
    'cheek/*cheek-volume-incr': .26, 'cheek/*cheek-bones-incr': .14,
    'eyebrows/eyebrows-trans-down': .32, 'eyebrows/eyebrows-trans-forward': .22, 'eyebrows/eyebrows-angle-up': .10,
    'eyes/*eye-eyefold-up': .15, 'eyes/*eye-bag-incr': .20,
    'nose/nose-scale-vert-incr': .26, 'nose/nose-greek-incr': .22, 'nose/nose-point-width-incr': .30, 'nose/nose-width1-incr': .30, 'nose/nose-width3-incr': .20,
    'mouth/mouth-scale-horiz-incr': .38, 'mouth/mouth-upperlip-volume-incr': .30, 'mouth/mouth-lowerlip-volume-incr': .22, 'mouth/mouth-laugh-lines-in': .30,
    'chin/chin-width-incr': .28, 'chin/chin-prominent-incr': .28, 'chin/chin-bones-incr': .25, 'chin/chin-jaw-drop-decr': .06,
    'ears/*ear-scale-decr': .28, 'ears/*ear-wing-decr': .15, 'neck/measure-neck-circ-incr': .10})

# changes to nose.PROUD, built as cast/mateo.py line 77 does it; nose.bend(P, eyes, part, .5)
# length first: every v of PROUD times 1.10 (`sized()` in arkaitz.md does it); then these. Straight and level: no hump, no drop, no ball at the end
NOSE = dict(tip=dict(u=5.6, v=-40.5, z=15.4, r=4.5), soft_tip=5., wing=dict(at=(11.6, -42.0, 1.8), r=(10.4, 8.4, 6.7), yaw=30, groove=(1.3, 4.5)))

SKIN = dict(tone=(157, 112, 79), freckles=.10, brow=dict(thick=.85, up=.0004, arch=.0010, tilt=-.0002, n=760, full=.90, long=.95), hair=[.0115, .0075, .0055], root=[.0070, .0050, .0040],
    lips=([.200, .080, .055], [.262, .112, .078]), red=.75, lids=1.05, spots=34, sun=1.25, pores=1.45, net=1.4, scalp=dict(ears=False, fit=True),
    under=(188, 143, 110))      # NEW: a second tone for what clothes cover. `under` already means how closely short hair stands, so this key needs another name in the tools
# no moles: the old model's stood on the right cheek, where Mateo has his (BEAUTY in cast/mateo.py)

BEARD = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4640, 1.4632, 1.4612, 1.4545, 1.4500, 1.4550, 1.4700, 1.4880, 1.5060, 1.5120], soft=(.0025, .0110), low=1.392, long=.0025, hairs=0, grey=.10)      # chin and cheeks: painted only
MOUSTACHE = dict(style='young-beard', kind='tuft', cut=.013, only='lip', turn=0., look=dict(root=[.0070, .0050, .0040], tip=[.0145, .0095, .0068], cord=[.022, .014, .010]))      # NEW: only, turn. `tuft` has the lip but turns its ends up: his go straight out

def marks(M, K): K.age_lines(M, .66, brow=.85, eyes=1.55, mouth=.90, neck=1.25); K.weather(M, 1.20, 60, .60); K.stubble(M, .70, col=(.0085, .0060, .0048), long=.0025)      # then his own: pale(M,K) lifts the bottom of the crow's feet, cracked lower lip, tan line under the cap

SMILE = dict(mouthSmile=.60, mouthDimple=.15, cheekSquint=.40, eyeSquint=.30)      # a real one, eyes and all
LOOK = dict(sex='m', iris=[[.0150, .0080, .0042], [.0480, .0230, .0085]], tones=[.0040, .0028, .0022, .0115, .0075, .0055], white=[.205, .165, .128], sharp=1)
HAIR = dict(style='shear-crop', line=[[0, 46], [10, 45], [20, 43.5], [30, 42], [40, 46], [49, 56], [58, 66], [66, 78], [76, 92], [84, 97], [92, 94], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]],
    long=(.012, .020), look=dict(root=[.0070, .0050, .0040], tip=[.0170, .0108, .0074], grey=.05), cap=True)      # and the same hair under his cap; long: the style's own length may need another name
```

**Needed and not there:** moustache alone with straight ends; two skin tones with a tan line (`tools/people/body.py` paints sun, but not a sailor's edge at collar and wrist); a body of his own size (height comes from the dump, so an own body file as `mateo_body.py`, or an edited dump); an earring (new small metal ring, hung from the lobe, that swings).
**Fix his colours to the file**, as for Mateo and Gil, or `055k-peoples-looks.js:70` will turn him into the light "genoese" table again.

---

## 5. Clothes, from the skin out

Lightness is L* beside clean white linen at 74 (188 181 167), the one scale for all eight. Fabric colours are linear, as in `tools/wear/sets`.

1. **Shirt.** Good linen, once white, fine gathers at the neck, a narrow standing band. Now greyed and yellow at the band; the left cuff patched from its own tail. L* 66: `Fabric('fine linen','linen',dye=(.40,.36,.285),wear=.6,weight=140,bend=1.1,trans=.3)`.
2. **Hose.** Dark brown wool twill, joined, a sagging right knee; mended behind the left thigh. L* 21: `dye=(.040,.030,.022)`, `mend=.35`.
3. **Doublet.** Close, black-brown fustian, standing collar, buttons to the waist (three unlike the rest), sleeves tied on at the shoulder and usually open at the wrist. L* 19: `dye=(.030,.026,.024),dye2=(.075,.068,.060)`. It was cut for him and it fits, close and smooth over the barrel of him.
4. **THE COAT.** An open gown of good cloth: wide in the shoulder, falling straight **to a hand below the knee,** wide straight sleeves turned back at the wrist, broad turned collar, no fastening, belted only at sea or in wind. [G]: no picture or paper of a Genoese merchant's dress in the 1490s was found, long or short; the long one is Samuel's here.
   - **Cloth:** the best wool in the company: dense, short nap, dyed deep blue, now blue-grey. L* 26 where whole (under the collar, inside the folds), 40 where sun and salt have been: `Fabric('merchant coat','fulled',dye=(.035,.049,.067),dye2=(.087,.118,.132),wear=.75,weight=430,bend=8.,thick=1.6,hem=1.6,mend=.3,salt=1.,sheen=.12)`. Greyer and greener than Hesa's gown (L* 29, a true woad blue), so the two blues in the camp are not one bolt.
   - **Lining:** madder wool, showing at the collar, the turned cuffs and in a flash when he walks: the red of the third figure. Faded to brick, L* 31, `dye=(.130,.051,.035)`: never a red to be seen across a beach, where Gil's sayo and Mateo's doublet are.
   - **What salt has done [S for salt and dye, G for the pattern]:** white tide lines at the hem in three steps, one for each wetting; the blue gone to grey-green on shoulders, collar and front edges; the hem stiff, so it swings like a board; a white bloom across the seat where he sat on wet planks; at the right front a stain where someone tried to wash it with sea water.
   - **Mends:** a cut on the left forearm closed by a sailmaker in waxed thread, ugly and strong; the lining tacked back with stitches in the wrong red. He has offered to sell this coat twice. Nobody could pay.
5. **Belt.** Brown leather, 3 cm, brass buckle, over the doublet and **under** the coat. On it: left, a purse with a metal rim (belt purses with metal clasps [S]: https://www.metmuseum.org/art/collection/search/468310 ), flat and mostly for show; right, three keys on a ring; behind, a sheathed knife a hand and a half long, for eating and rope.
6. **Ledger and manifest.** A narrow account book in limp parchment with a tie, in the breast of the coat; the manifest folded small, in the hand or the cuff. Pen and ink are kept in the chest.
7. **Cap.** Knitted, felted, with a thick rolled edge, set back so that the square hairline shows. Dyed once with the coat, bleached by salt to pale grey: L* 50, 58 on the crown, `dye=(.192,.184,.163),dye2=(.280,.258,.219)`. **The only light cap among the men.** On from sunrise to supper; off for the friar and for a buyer. **Never red:** see the note on the cartoon.
8. **Shoes.** Low black leather with a strap and buckle, soles worn down at the outer edge, white salt lines. **Barefoot on deck.**
9. **Hands:** two rings. **Right ear:** the gold ring.

**On this body:** the coat hangs from square shoulders and never touches the waist; from the front, a dark doublet between two straight falls of cloth with a brick edge; from behind, one square slab to the knee with white at the bottom. When he puts his hands behind his back it opens.
**Off for work:** the coat, always, folded inside out; then he is a thick, square man in a doublet with the sleeves untied, shirt out at the elbows. **To sleep:** the coat is his blanket. **Wet:** dyed wool drinks, goes near black (L* about 16) and hangs heavy, the hem drags; it dries stiff and whiter. **Wet, it is as dark as Samuel's gown** (15): then the pale cap, the width and the hem at the knee have to tell them apart. **In the water** he drops it first and looks back at it.
**From sets that exist:** shirt, hose, doublet and belt from the patterns of `tools/wear/sets/mateo-day.py` in his measures; `blocks.coat` with the hem at 42 cm in place of 68, plus `blocks.sleeves` and `blocks.collar`; `solids.cap`, `belt`, `pouch`, `button`; knife from `solids.dagger`.
**New:** the coat's wide sleeve and turned lining; keys; purse with a rim; buckled low shoe; ledger; ring for the ear, rings for the hand. `salt` exists as a fabric value: **try it at 1 first; this coat is the test of it.**

---

## 6. What the camera asks

| Scene | Close on | What the face carries | What hands and body do |
|---|---|---|---|
| **The Hungry Men** (`docs/scripts/lisuna/open/the-hungry-men/dialogue.md:8, 10`; `tools/scripts/missions/the-hungry-men.py:18-34`) | Seen from behind and far, small on the path | Heard, not seen: "La fe no se come, Gil.", flat, not looking at him | Walks with Gil; counts |
| **Follow the Castilian**, the rope, half heard (`docs/scripts/lisuna/day-03/follow-the-castilian/dialogue.md:54`) | Far, half hidden | Businesslike, low | Leans in |
| Water party (`source/main/055zzzt-water-party.js:102-119`) | Outline between trees, mornings 2 and 3 | Watchful, bored | Stands at the rear, looks round |
| **Lisuna is caught** (`055zzzw-whistle.js:90, 238-241, 270-271`) | First person, at arm's length | Surprise and hurry, no hate; then alarm at Gil's knife | Lunges, grips an arm that can't be pulled loose; shouts at Gil to stop |
| **Four Men** (`docs/scripts/mateo/ash-vale/four-men/dialogue.md:9, 22, 28, 42, 49, 58, 72`; dx 48-51, 69, 99, 132, 150-151, 211, 253) | One to one | **Kindness that serves a bad thing:** "Usted quédese atrás, Don Álvaro. Es usted demasiado bueno."; "Está cansado. Era su amigo." | "quite gently, takes him by the elbow" |
| **What You Paid For** (`what-you-paid-for/dialogue.md:64, 86`) | Breakfast, two-shot | "vale más que un caballo. Solo lo digo.": a price said as if it were the weather | Eats |
| **What She Said** (`what-she-said/dialogue.md:54`; dx line 98) | Group, short | Impatience; then looks at the wine | Turns the cup |
| **What Did He Say** (`voyage/what-did-he-say/dialogue.md:53`) | Two-shot with Inés, lantern | He sees the coat on her knees and knows. "¿Se lo ha dicho alguien?" The nearest he comes to pity | Low voice; does nothing |
| Dark road, the hill (`game/story/scenes/dark-path-intro.json:55-68, 88-118, 226`; `028*.js:1583`) | Portrait, then group | A buyer's calm | Points, counts on fingers, three fingers up |
| The hold, all seven in one shot (`source/main/031*.js:1360-1366`; he is `:1362`) | Seated, side | Absorbed | Writes: pen right, book left |
| **Opening, the road:** Castile, night, rain, two wagons (`031*.js:1305-1315`) | Medium, passing | Cold, in a hurry | Walks with a load, two metres behind Inés. **The first time anybody sees him, and the coat is soaked** |
| Next ship (`033*.js:680-691`) | Conversation | "Tell me which promise to sell." | Manifest in the fist |
| The dog (`source/main/055zzzzt-the-days-after.js:264-275`) | Medium | Doesn't look at what it has brought | Kicks out sideways: "¡Quita, chucho!" |
| Ndeye's papers (`030*.js:481-488`) | Her face first, his papers after | Nothing. That is the point | No spectacle: he checks a line and closes the book |
| If he drinks from the jug (`docs/plans/LISUNA-POISON.md:57`) | Close | Annoyance, then disbelief, then fear | Sickness, collapse, a body in a good coat |
| Eighteen years on (`055s:148`) | Close | Dry humour | At 60: grey moustache, the same coat, dyed again |

**So the model must be able to:** speak clearly with a full moustache; touch thumb to finger joints; grip an arm close to the camera; take an elbow gently; hold paper folded and open; stand with hands behind the back under a coat; kick; drop the coat; lie dead in it.

---

## 7. Gaps and questions, each with my default

1. **Which figure on the settlers picture is Battista?** Default: the third for colours and gown, never for the face or the head cloth. *Jessie decides.*
2. **Moustache alone, or with a short beard?** Default: moustache (cast file) and a few days' growth.
3. **Earring: which ear, and is it wanted although no source supports it?** Default: yes, right ear, thin gold.
4. **How dark?** Default L* 51 with a pale body under the clothes, so it's clearly sun. Not darker than Mateo, never as dark as an islander.
5. **Spyglass.** Default: out; hand over the eyes. The scene's text, the line in `029:137` and Gil's shot in `031:1467` would each need a small change, and that is Jessie's.
6. **Look in `cast.json` is marked "proposed".** Default: treat as agreed.
7. **Surname, wife, children in Genoa, who his patron was:** nowhere. Default: leave unsaid; the pale mark of a missing ring may hint.
8. **Accent and tongue:** Genoese speaking Castilian. Default: a word or two of his own (Madonna santa), no comic accent.
9. **Is he loud?** Default: no.
10. **The coat's colour and length:** the cast says only "good". Default: blue gone grey, faded red lining, from the picture; a hand below the knee, so that Samuel's gown is the only long one.
11. **Not found at all:** what a Genoese merchant wore and how he was shaved in the 1490s; the height and colouring of Ligurians then; earrings on sailors of the 1400s; the contract with Berardi and Riberol itself, read only as a search result. Best leads: L. T. Belgrano, *Della vita privata dei genovesi*; the ULPGC and ULL archives on Riberol and La Rosa Olivera.
12. **The draft was not run**, and `salt` has not been tried at this strength. Measures in the table are targets, not taken from a body.
