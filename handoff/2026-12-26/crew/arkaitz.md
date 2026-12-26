# Arkaitz (crew.arkaitz)

35, a Basque soldier for hire from Biscay. He keeps the wall and the watch. Written 26 December 2026 for the step after this one, the modelling.
**Nothing here has been modelled, and no game file was changed.** Paths are from the root of the game tree (`wHG`, main f9081ef). `scr` = the text of the script's Word file under `docs/scripts`. `$S` = the session's scratch folder.
Tags: **[J]** Jessie's words or a picture they chose, **[S]** sourced, **[G]** a guess, **[C]** stands in the game or its papers. Almost no website opens from here, so most [S] are "search result only".

**In one look:** a tall man standing exactly where a guard stands, in a coat of small hidden plates, clean-shaven, with a long still face and pale grey eyes that are counting you.

### Changed when the eight were cast together (26 Dec 2026)

| What | Before | Now | Why |
|---|---|---|---|
| **The scar through the left brow** | a stone's cut across it, no hair growing | **No scar on his face.** The same stone broke his right collarbone; it healed with a knob, and the shoulder has hung lower since | Three of the seven men had a cut brow (Gil's is built, on the right; Diego had one too). A slashed eyebrow is also the first thing anybody draws on a hired sword. His mark is now in how he stands: seen at any distance, and not on Gil |
| **Nose** | bone 1 mm proud, tip hanging 1 mm | **Dead straight, tip round and level** | A long nose with a bump and a drop is the Basque nose of the jokes; his own section 3 says it is not even the commoner one. It also came too near to Samuel's and Battista's |
| **Cape** | brown, hooded | **Grey, no hood, over the left shoulder,** the crossbow arm free | Tomás and Diego both wear a brown hood. By night three hooded men were one man |
| **Shirt** | L* 75 | **L* 62** | One scale for all eight: clean white linen in this game is L* 74 (188 181 167, `mateo-day.py`), and his is coarse and unbleached |

### Put right by a second reader (26 Dec 2026)

| What | Was | Now |
|---|---|---|
| The mole under the left eye | kept from the old model | **Gone:** Samuel has the same mole in the same place, and it is the one mark of Samuel's face that counts. Arkaitz keeps the one under the lower lip. The small one on the right cheek goes too: that is Mateo's |
| Heirs' time | "thirty years older" | **Eighteen:** he is 53 |
| The brigandine in Worcester | which of two, "perhaps from Valencia" | No. 53694: Spanish, late 1400s, **probably rebuilt in the middle 1500s** |
| Mujica's men, the levy of Murcia | unchecked | Seen a second time, with more in it (part 3) |
| Keeping his word | not in the sheet | Added: he won't hand a man to priests |

---

## 1. Who he is

| Fact | Where it stands |
|---|---|
| Arkaitz, 35, man, canon | `game/story/cast.json:475-480`; `source/main/011-…:3607`; Art Brief, "The seven who came on the boat" ("Terse Basque") |
| "Biscay; a Basque soldier for hire" | `cast.json:481` |
| "Wall and watch; becomes captain of the mainland soldiers when they arrive" | `cast.json:482` |
| Wants "pay that arrives, and men under him who do not die stupidly." | `cast.json:483` |
| "Pay me, I keep the wall." | `cast.json:484-487`; `014:1242` |
| Fears "fighting islanders who fight better than he does." | `cast.json:488` |
| Voice: "Few words, Basque oaths under his breath. Respects Ivo's staff more than he admits." | `cast.json:490` |
| **Look: "Tall, rangy, clean shaven, long dark hair tied back, a soldier's brigandine."** | `cast.json:491-494` (marked proposed) |
| Dark Path: commands the soldiers; "his questions about orders are the voice of the soldiers' conscience or lack of it"; "can be bought" | `cast.json:495-498`; `dark-path-intro.json:119` |
| Prejudice 52 of 100 | `cast.json:489`; `011:4776` |

**His past**
- His father built walls: "My aita built walls in the mountains. Straight ones. I build them crooked here; the ground wants it." (`041`; Game Bible, "The crew"). In the heirs' time: "I built the first walls in this vale crooked. They are still standing. The straight ones fell." (`055s:147`).
- Speaks Basque to himself, and about the weather: "In Basque there is a word for this rain. There is no word for this cloud." (`041`). Says *agur* for goodbye.

**Habits and trade**
- **Careful and thorough.** "He is a careful man. He is standing where a guard stands." (`scr` Four Men, F01). Follows cut marks from tree to tree without asking who made them (F04). Counts: staves (last scene), steps on the boundary, aloud (`055zzzzo:193`). "Arkaitz walks like a man counting his pay." (`game/story/dialogue/originals-m1.json:386`).
- Checks a crossbow (`dark-path-intro.json:88`), watches the treeline from the boat (`:204`), whittles in the hold (`031:1363`), stands guard at doors (`030:595, 1142`; `052:381`), carries the lantern (`055zzzzq:398`).
- **A word given is a thing he can stand on.** Of a treaty: "In Basque we say hitza: the word given. Keep it, jauna." (`041:930`). When Samuel is given up: "I do not hand men to priests. I will remember it." (`030:228`). Asked when a fight is right: "When somebody is hurting people. A man refusing your price is not the same thing." (`037:426`). And yet, ordered on the Dark Path, he is one of the four who bind and one of the three who kill (`030:488`).
- **Sings,** at night, in Basque; Asha listens (`cast.json:2154`). "Arkaitz sings well. Don't tell him." (`originals-m1.json:3579`).
- **Sleeps badly, across the path** (`scr` Four Men, F18).
- Looks at beards and hair as a fighter does: "Good. Nothing to grab." "A man can hold you by that. I would." "A tail is still a handle." "I could lead you round the yard by that." (`055zzz7n:432`, `055zzz7p:119`).

**People:** Ivo "respects him as a fighter, distrusts him as a man who is paid" (`cast.json:883`; a joint watch, `:897`). Bram is "drawn to him (proposed romance thread…)" (`cast.json:2412`). Mateo owes him money.

**What he hides, and what he does**
- ***Two Steps Out*** (approved by Jessie, built). In the sea cave at night he says "Ésta no sale de ahí, Gil. Está cogida.", then something short in Basque to himself (dialogue 43, 46). **If both sisters are left, he kills Hesa, so she isn't left to the water; it is heard, never shown.** "He will never be able to decide whether that was a kindness." (`scr`, l. 174). If Tavi was carried away, he sets his lantern on the stone beside Hesa "so that she would not be in the dark", and may tell Mateo, if asked: "Le dejé la luz." (`055zzzzt:295-300`). "Arkaitz wishes he were somewhere else, and is not." (l. 449).
- ***Four Men*:** he leads the search up the slope, takes Mira by the arm, looks at Tobin's floor, and at the end holds out the rope: "Era su amigo. Le toca a usted." "**Nobody who goes up the slope is a villain. Arkaitz is being thorough.** … If any of them is played as cruel … the mission will fail." (`scr`, l. 357).
- ***What You Paid For*:** if she is cut loose, he is on the path above because Gil had asked him to be, and brings Tavi back; later he and Gil wait for Tobin and make him tell them where the family is, and Tobin is hurt (`scr`, l. 257, 339; README:32). He says "Anoche no vi nada." So his face has to hold a man who does the job and dislikes it.
- ***The Hungry Men*:** sends Lisuna from the fire, "Agur. Vete a tu casa, niña.", flat, not unkind (dialogue 60). He can be the one who eats the poisoned pot (`docs/plans/LISUNA-POISON.md:59, 67, 219`).
- **What happens to him:** nothing is fixed. Captain, dead by the pot, or old in the vale.

### Where two places disagree

| About | One says | The other says | Wins |
|---|---|---|---|
| Trade and dress | Soldier, brigandine (`cast.json:481, 493`) | "Plain wool work clothes, sailor or soldier look, a sea cap, a crossbow or knife" (Art Brief); its prompt: "sailor in a loose shirt, wide breeches and wool cap" | **Soldier with the brigandine.** Cap, crossbow and knife come along; the plain wool is what is under the plates and what he wears off watch. No wide breeches |
| Old model's clothes | A pale coat over brown skirts, short sleeves, no plates | | **`cast.json`** |
| Hair | Black (dna) | "Brown hair" for the Basque (`peoples-appearance.md:29`); red-brown in the live game (`055k` picks from the group) | **Nearly black brown,** which gives brown where the sun is behind it. Meets both |
| His own tail and his jokes about tails | "Long dark hair tied back" (`cast.json:493`) | "A tail is still a handle." (`055zzz7p:119`) | **Both.** His is tied low, folded up on itself and bound flat, then goes under the cap: nobody can get hold of it. Loose only at night |
| Eyes | Grey (dna; dump) | Brown in the live game and in the old picture; "give the crew's other men brown or dark eyes" so that Mateo's blue stays rare (`CASTILIAN-FACES.md` §5); "more green, blue and grey" for the Basque (`peoples-appearance.md:29`) | **Grey, without any blue,** paler than Mateo's dark slate, with a brown ring |
| Skin | Fair (dna; "fairer than Castilians") | A life outdoors | **Fair skin that has been burnt,** not a pale face |
| Height | Old model 1.821 m | Men 160 to 176 cm (`CASTILIAN-FACES.md` B25, §5) | **1.80 m.** "Tall" is his card's first word. A king of Castile measured 1.79 (B26) |
| Pictures | None of him. The seven unnamed settlers on the sheet Jessie sent (`docs/concepts/keilan/fifteen-sheet.png`; `docs/CLOTHING.md:61`): the fifth from the left wears a **dark grey body with tan sleeves,** a dark flat hat, a belt with things on it, and stands with his hands behind him | Clean-shaven (`cast.json`); the fifth has a beard | **The card for the face, the picture for the colours.** Its breeches and brim are later than 1495 |

---

## 2. What the old model shows

Picture: `$S/crew/old-arkaitz.jpg` and row 4 of `old.jpg`. Numbers: `$S/people2/arkaitz.json`. Only features are taken from it. The picture and the numbers differ (brown eyes and red-brown hair in the picture, grey and near black in the numbers) because the live game draws his colours anew from his group.

**Keep**
- **A long head with broad, high cheekbones** (.67); below them the face goes in to a narrow jaw (.43) and a small chin set a little back (.40, .37).
- **A low forehead** under the hair (.35).
- **Thick, level brows** (.66), low, with a kink where the hairs change direction above the outer half of the eye.
- **Long, narrow, heavy-lidded eyes** (.56), the outer corners lower than the inner (.32). They look tired and miss nothing.
- **A long nose** with a tip rounder than the rest (.655).
- **A wide, full mouth set low,** closed.
- **The mole just below his lower lip, right of the middle.** Keep it where it is. (The old model has a second one under the outer corner of the left eye. The old Samuel has it too, in the same place, and Samuel keeps it.)
- **Long hair,** straight, past the shoulders. Clean-shaven. Small ears.
- Long legs, narrow hips, broad shoulders. Tan and brown clothes, a belt.

**Leave:** the white doll's skin, the flat wide soft face, the eyeliner, hair as two boards beside the head, the bare throat over a torn shirt, the raised arm with nothing in it, short sleeves.

---

## 3. A man of his place, age, trade and year

**Basque crossbowmen had been in these islands before him**
- [S, search result only] In the conquest of Gran Canaria a company of crossbowmen under Miguel de Mujica, from Villafranca in Guipúzcoa, was sent to attack the stronghold of Ajódar from the sea side, in front of the others; Mujica was killed there (https://w390w.gipuzkoa.net/WAS/CORP/DBKVisorBibliotecaWEB/pdf/178878/325306 , an old book; and papers in https://mdc.ulpgc.es). "200 crossbowmen" turned up in two searches of three; the same results say he raised up to 300 men in Burgos and the mountains, **so they weren't all Basques.** The day he died is not settled. The island gave in on 29 April 1483, by the date most often used.
- [G] Arkaitz was 23 that year. If he was one of them, his fear in `cast.json:488` has a place and a date: islanders on the heights above him, stones, and most of the men he had landed with dead by evening. It would also explain "men who do not die stupidly". **It is a proposal and touches a real war with real dead, so it goes to Jessie before a word of it is written** (question 1). The broken collarbone below works without it.

**The trade**
- [S, search result only] The towns' levies for the war of Granada: a royal letter of 3 May 1488 asks the kingdom of Murcia for 1,500 men on foot, 1,000 with lances and 500 with crossbows, and the crossbowmen are to bring well-filled quivers (https://revistas.um.es/mimemur/article/download/j5311/5201/25271); a town in Andalusia (Écija) lists crossbows, lances, handguns, swords, daggers and darts (https://medievalistas.es/wp-content/uploads/attachments/01152.pdf). So a crossbowman in 1495 was an ordinary paid man, with years of war behind him.
- [S, search result only] **Brigandine:** small steel plates riveted inside a cloth body, the heads showing on the outside, often in threes; opens in front; mostly without sleeves; cut like the doublet of its day (https://en.wikipedia.org/wiki/Brigandine). A **Spanish** one of the late 1400s is kept in Worcester: 9 pounds, about 4 kg, plates overlapping upward in seven columns, part of the rivets in threes, once open in front (https://worcester.emuseum.com/objects/53694/brigandine ). **It was probably rebuilt in the middle 1500s and what is left of its cover is leather,** so it is good for plates and weight, not for the cloth. Corazas and mail, helmets and shields were made in Córdoba 1460 to 1510 (search result only).
- [S, search result only] Late 15th-century Spanish crossbow parts are in the Metropolitan Museum, among them a stirrup. **Gap:** how a Biscayan bent his bow and carried his bolts.
- [G] What it does to a man: the crossbow is spanned with the back and the legs, so the build is long and roped, not heavy; the right shoulder lower from the stock; a callus across the first joint of the right forefinger and on the ball of the thumb. Plates carried for years rub the tops of the hips and the collarbones. He sits down slowly and gets up in one movement.

**Walls:** [S, search result only] master masons from Biscay worked all over Castile and Valencia in the 15th and 16th centuries (J. Aparici, https://www.e-revistes.uji.es/index.php/millars/article/download/3328/2721 ; https://www.eusko-ikaskuntza.eus/PDFAnlt/arte/17/17033056.pdf). His aita is a common Biscayan story, and he has the eye for a line that isn't straight.

**Faces**
- `peoples-appearance.md:29`: "Fairer than Castilians; brown hair; more green, blue and grey eyes; a longer face and a straight, narrow nose."
- [S, search result only] An anthropologist of 1939 (C. Coon) gives a mean height of 164 cm for Basques in Spain, narrow noses, small pointed chins, and an outward-curved nose in 43 of 100 Basque men in Spain (49 in France). That book sorts people into races; none of its ideas are used here, only the numbers, and they say that **the big hooked Basque nose of the jokes is not even the commoner one.** The Basque country varies from valley to valley (thesis on skulls from Vitoria, https://scholarwolf.unr.edu/entities/thesis/71a90cf3-edf8-4694-8cdd-c2d58822ad8e).
- **Gap:** height of medieval Basques. Two studies would have it (J. A. Arenal's thesis, 1992; Quintana in Álava, *Munibe* 61, 2010). The 400 men of *Munibe* 1988 for the widths of the face: still not read.

**Hair and beard**
- [S] A shaved face was the fashion of the time; younger men wore their hair to the jaw or the nape (`CASTILIAN-FACES.md` A13 to A17, §5). **Gap:** three searches found nothing on how Basque men wore theirs around 1500; everything is about the women's tall head cloths. [G] Long hair on a man of 35 is out of fashion, a soldier's and a mountain man's. He keeps it and folds it away.
- [G] A man who says "nothing to grab" shaves with his own knife every second or third day. His chin is blue by the evening of the first.

**Skin, teeth:** lightness 52 to 64, red-brown on face and hands (§5, A11). Teeth worn by grit (B27).

**Nobody is a type.** Not the grim giant, not the brute, not the noble savage of the mountains. A mason's son with a good voice who was paid to be brave when he was young, and has been careful ever since.

---

## 4. The new face and body

**Three things that make him known**
- *At twenty metres:* (1) height, and how he uses it: side-on to whatever he watches, weight on the back leg, head down and forward a little; (2) a dark square body on long legs, with tan sleeves; (3) a small close cap and a bare jaw, no hair showing; (4) one shoulder lower than the other, and the grey cloak on the high one.
- *In the dark:* he hums, low, and stops when you come near; a dry small click of plates and buckle as he turns; the line of the crossbow above his left shoulder. Lantern light from below finds the cheekbones and leaves the eyes black.

| Part | Decision ([G] unless said) |
|---|---|
| **Face** | Long, hung from broad high cheekbones: 137 mm across them, 190 mm from hairline to chin (1.39); at the height of the mouth the jaw is 114 mm (83 %). A flat plane, slightly hollow, from bone to jaw. Lower third 66 mm |
| **Brow** | Low forehead, bone well forward over the eyes. Brows thick, level, close to the lid (6 mm), black-brown, whole, joined by a few hairs. **No scar in them: a cut brow is Gil's.** Three lines on the forehead, one deep, from looking into light |
| **Eyes** | Pupils 63 mm apart. Long and narrow, 8.5 mm open, the outer corner 1.5 mm lower. The lid's fold lies nearly on the lashes at the outer end. Fine deep lines at the corners. Red rims: he does not sleep. **Grey: rim about 104 108 104, inside 136 136 122, a thin brown ring round the pupil.** No blue in it. Mateo's are dark slate; side by side Arkaitz's are the paler and the duller |
| **Nose** | 52 mm from root to foot, 34 mm across the wings. Narrow as a knife's back and **straight from root to tip: no bump, no hook;** the tip rounder than the ridge promises and **level;** wings thin, close, a shallow groove. Bent 1.2 mm to his left |
| **Mouth** | 55 mm, set low, 21 mm under the nose. Upper lip long and flat, lower lip full, both pale and chapped. Closed. A short straight line from the wing of the nose toward each corner. It moves less than anybody's: words come out of nearly shut lips |
| **Chin, jaw** | Jaw edge clean, narrow; chin small, a little back. It keeps him from looking like a statue of a soldier. Don't square it |
| **Ears, neck** | Small, lying close behind and standing out a little at the top, tops burnt and scaled. A long neck, 37 cm, cords and a clear Adam's apple; a pale band under the collar |
| **Teeth** | Even, worn. **The upper left tooth beside the front ones is chipped at the corner:** the same day as the collarbone. He is the only one of the eight with a chipped tooth |
| **Skin** | 176 128 100 (L* 58) where it is only weathered; nose, cheekbones, ears and nape 162 110 84, burnt and red under the brown; forehead under the cap and body 212 176 152. Pores on the nose. The beard's shade, blue-brown, after a day |
| **Marks** | The mole under the lower lip. **The stone:** it broke his right collarbone twelve years ago, and it healed badly: a hard knob under the skin a third of the way out from the breastbone, 9 mm high and 22 wide, the skin over it a little pale and shiny; the shoulder has sat 12 mm lower since. Seen when the shirt is open; seen through everything as one shoulder lower. **Nothing on the face.** A 5 mm nick at the right of the jaw from his own knife. Two white lines over the knuckles of the left hand. Rubbed brown patches on both collarbones and hips, from the plates |
| **Hair** | Near black, 34 24 18, to 62 42 29 in the last hand's breadth; to below the shoulder blades when loose; straight, coarse, dull with salt, never quite clean. Drawn back without a parting, flat over the tops of the ears, tied low with a leather thong, **the tail folded up once and bound again: a knot as long as a thumb** at the nape. Low straight hairline, small corners. A few grey hairs over the ears |
| **Beard** | None. Stubble .3 to 1.5 mm, at its thickest on chin and upper lip, thin on the cheeks |
| **Body** | 180 cm, 72 kg. Shoulders wide and flat, chest 97, waist 79, hips 92. Long shins and forearms (28 cm round), big wrists (17.8) and knees, no spare flesh, veins on the arms. The right shoulder sits 12 mm lower: the old break, and twelve years of the stock on top of it |
| **Posture** | Stands where he can see both ways. Hands low: thumbs in the belt, or behind him, or one on the crossbow's stock. Head turns before the shoulders and the shoulders before the feet. **Walks evenly, as if someone were counting; someone is** |
| **Hands** | Long, bony, square nails cut across with a knife. Calluses as above. **They are never idle and never fast:** a stick, a thong, the edge of a stone |

**Width.** The open world still draws everybody but Mateo 7 % narrower than made (`_hsc`, `006:875`, `055zzz7l:215`, `tools/people/README.md`). On a face this long and a man this thin that would be a caricature: judge him with it off, or have it undone for him as for Mateo.

### Draft for `tools/people/cast/arkaitz.py`

Checked: every face name exists in `tools/leads/base/shape`; the code loads; the nose works out at 33.8 mm by 52.3 (before the bump was taken off it; width and length do not depend on it). **Not checked: built, painted or looked at.** Amounts are first guesses. `folded-tail` does not exist yet.

```python
"""Arkaitz, 35, a Basque soldier for hire from Biscay; the wall and the watch (cast.json). "Tall, rangy, clean shaven, long dark hair tied back, a soldier's brigandine." "Few words, Basque oaths
under his breath." DRAFT for the sculptor: the names of the shapes were checked against tools/leads/base, nothing was built or looked at."""
import numpy as np

# ---------- the shape of the face (../faces.py) ----------
# A long face hung from high broad cheekbones: the forehead low, the brow heavy and level, the eyes long and narrow under it, the outer corners down; a long narrow nose; a wide
# mouth set low, shut; the jaw goes in fast below it to a small chin.
FACE = dict(eth={'caucasian': .97, 'african': .03}, sex=1., age=37, own={
    'head/head-invertedtriangular': .26, 'head/head-rectangular': .14, 'head/head-scale-vert-incr': .22, 'head/head-fat-decr': .34, 'forehead/forehead-scale-vert-decr': .16, 'forehead/forehead-temple-decr': .20,
    'cheek/*cheek-bones-incr': .62, 'cheek/*cheek-volume-decr': .38, 'cheek/*cheek-inner-decr': .22, 'cheek/*cheek-trans-up': .14,
    'eyebrows/eyebrows-trans-down': .30, 'eyebrows/eyebrows-trans-forward': .30, 'eyebrows/eyebrows-angle-up': .08,
    'eyes/*eye-corner1-down': .30, 'eyes/*eye-eyefold-down': .26, 'eyes/*eye-height2-decr': .20, 'eyes/*eye-push1-in': .30, 'eyes/*eye-bag-incr': .55, 'eyes/*eye-trans-out': .10,
    'nose/nose-scale-vert-incr': .34, 'nose/nose-scale-horiz-decr': .14, 'nose/nose-width1-decr': .10, 'nose/nose-point-width-incr': .14, 'nose/nose-scale-depth-incr': .10,
    'mouth/mouth-scale-horiz-incr': .36, 'mouth/mouth-trans-down': .14, 'mouth/mouth-lowerlip-volume-incr': .12, 'mouth/mouth-upperlip-volume-decr': .10, 'mouth/mouth-laugh-lines-in': .22,
    'chin/chin-width-decr': .16, 'chin/chin-prominent-decr': .12, 'chin/chin-height-incr': .10, 'chin/chin-bones-decr': .10, 'ears/*ear-scale-decr': .15, 'ears/*ear-wing-incr': .16, 'ears/*ear-trans-backward': .20,
    'neck/neck-scale-vert-incr': .20, 'neck/measure-neck-circ-decr': .06})


def sized(N, u, v, z):
    """a nose of ../nose.py on another size of face: u widths, v heights, z how far it stands out"""
    a = lambda L, f, g: [(round(p * f, 2), round(q * g, 2)) for p, q in L]; w = N['wing']
    return dict(N, side=a(N['side'], v, z), top=a(N['top'], v, u), walls=a(N['walls'], v, 1), rim=a(N['rim'], z, v), nostril=a(N['nostril'], u, z), bed=a(N['bed'], v, u), cheek=a(N['cheek'], v, 1), column=[(p * v, q * z, r * u) for p, q, r in N['column']],
                edge=N['edge'] * u, roof_to=N['roof_to'] * v, foot=N['foot'] * v, tip=dict(u=N['tip']['u'] * u, v=N['tip']['v'] * v, z=N['tip']['z'] * z, r=N['tip']['r'] * u), wing=dict(w, at=(w['at'][0] * u, w['at'][1] * v, w['at'][2] * z), r=tuple(k * f for k, f in zip(w['r'], (z, v, u)))))


def nose_of(PROUD):
    """his: long (52 mm from root to foot) and narrow (34 mm across the wings), dead straight, the tip rounder than the ridge promises and level. No bump and no drop: that nose is a joke about Basques"""
    N = sized(PROUD, .94, 1.07, 1.05); t = N['tip']; return dict(N, tip=dict(t, r=t['r'] + .5), soft_tip=7.0)          # then nose.bend(P, eyes, part, 1.2)


# ---------- skin (../skin.py) ----------
# The fairest of the crew after the friar, and the one that shows the weather most: it burns before it browns, so nose, cheekbones, ear tops and the back of the neck are red-brown and the
# brow under the cap is not. Shaved every second or third day with a knife he keeps for it.
SKIN = dict(tone=(176, 128, 100), freckles=.14, brow=dict(thick=1.28, up=-.0014, arch=-.0008, tilt=-.0002, inner=-.0006, n=1080, full=.95, long=1.10), hair=[.0125, .0086, .0066], root=[.0088, .0062, .0050], lips=([.225, .092, .068], [.296, .130, .098]), red=1.5, lids=1.55, spots=12, sun=.85, pores=1.3, net=1.2, wrap=(196, 184, 158))
MOLES = [((-.0085, 1.4345, .0640), .60, .85), ((.0560, 1.4420, .0250), .45, .60)]        # below the right of the lower lip: the old model's own; a small one on the left jaw. None under the left eye (Samuel's), none on the right cheek or the left of the throat (Mateo's)


def moles(M, K):
    """as cast/mateo.py beauty(): a little raised, soft at the edge"""
    a = M.a; P = a['P']; f = np.where(a['sk'])[0]
    for i, (at, r, dark) in enumerate(MOLES):
        c = f[np.argmin(((P[f] - at) ** 2).sum(1))]; d = np.linalg.norm(P - P[c], axis=1) * 1000 / r; k = d < 3; q = d[k] * (1 + .16 * K.noise3(P[k] + i, .0011, 41)); w = 1 - K.S(.62, 1.30, q); M.c[k] += (w * dark)[:, None] * [-1.0, -1.30, -1.25]; M.H[k] += .16 * dark * (1 - K.S(.2, 1.15, q)) * min(r, 1)


def cuts(M, K):
    """only a nick on the right of the jaw from his own knife. The stone of twelve years ago left its mark on the collarbone (shape() and body()), not on the face: the cut brow is Gil's"""
    K.scar(M, [(-.0430, 1.4180), (-.0405, 1.4155)], wide=.55, pale=.16, deep=.10)


def marks(M, K): K.age_lines(M, .42, brow=1.05, eyes=1.35, mouth=1.0, neck=.85); K.weather(M, .95, 20, 1.0); cuts(M, K); moles(M, K); K.stubble(M, .42, col=(.012, .0085, .0068), long=.0007, dens=.60)


# ---------- eyes, lashes and brows (../pack.py), hair (../../hair/styles) ----------
SMILE = dict(mouthSmile=.35, mouthDimple=.30, mouthPress=.20, cheekSquint=.30)          # hardly a smile: the corners go in, not up
LOOK = dict(sex='m', iris=[[.0270, .0290, .0275], [.0760, .0730, .0590]], tones=[.0072, .0052, .0043, .0128, .0088, .0068], lash=(.80, .55, .85), white=[.265, .220, .182])
HAIR = dict(style='folded-tail', line=[[0, 43], [10, 42.5], [20, 41.5], [30, 42], [40, 47.5], [49, 57], [58, 65], [66, 76], [76, 93], [84, 101], [92, 95], [100, 84], [108, 90], [116, 108], [124, 121], [145, 134], [180, 138]],
            look=dict(root=[.0078, .0056, .0046], tip=[.0250, .0165, .0108], grey=.04, cord=[.075, .040, .018]))          # folded-tail: NEW, from tied-back and low-bun; with it folded-tail loose for the night
```

`shape(P, W, O)`, still to be written: to 180 cm with the length in shin and forearm; flesh off upper arm and thigh as in `gil.py` `drink()`, about half of it, joints untouched; right shoulder 12 mm lower; **the knob on the right collarbone** (9 mm high, 22 wide, a third of the way out: `sculpt.py` has the bone to grow it on); no belly; the hollow above the collarbones.
`body()`: sun to the wrists and in the opening of the shirt only; brown rubbed patches on collarbones and hip bones; dark hair on the forearms, less than Gil.

**The hairstyle, for the shared set:** `folded-tail` = the pull and the strays of `tied-back`, the knot taken down to the nape (about 108 degrees from the crown), the tail folded once and bound with a second turn, flat enough for a cap or a helmet. A second state, loose down the back, for the night: near to `loose-long` with `beard=0, full=2, plait=0`. Anyone may wear both.

---

## 5. Clothes, from the skin out

**One scale for all eight:** clean white linen is 188 181 167, L* 74, as in `mateo-day.py`; every other cloth is given beside it.

| Layer | Cut and cloth | Colour, new and worn | Wear and mending | From where |
|---|---|---|---|---|
| **Shirt** | Coarse linen, 210 g, low band at the neck, two ties | 162 150 126, L* 62; grey at the neck, rust spots where a rivet lay on it wet | Neckband turned once | `gil-day.py`, part `shirt` |
| **Breeches** | Small tied linen *bragas* | as the shirt | | Seen only when he swims. `under.py` or new |
| **Hose** | Wool twill cut on the bias, seam behind, laced to the doublet | 62 54 47, L* 23; knees and seat 92 82 72 | Right knee patched on the outside, he kneels on it to shoot | `blocks.hose`, `blocks.points`; `gil-day.py`, part `hose`, close fit as in `mateo-day.py` |
| **Doublet** (*jubón*) | Fustian, 330 g, quilted at shoulders and breast because it lies under plates; low stiff collar; whole sleeves, tied at the wrist | **Tan, 142 102 58, L* 46;** elbows and cuffs 164 130 86 | Dark round the armholes with sweat and iron. Left elbow darned; three of the front ties are thong instead of cord | `mateo-day.py` / `gil-day.py`, part `doublet`. New: quilting lines (`piece.line(…, 'quilt')`) |
| **Brigandine** | Canvas body faced with black fustian, sleeveless, to just below the hip bones, a short skirt in four parts, closed in front with three straps; plates 40 by 60 mm, overlapping upward; rivets in threes. About 5 kg [G] | **Cover 62 60 58, L* 25, worn to 98 92 84;** edges bound in leather 70 46 30; rivet heads dull iron 112 108 102, a brown halo round each from the sea | At the right front, two threes of new brighter rivets and a patch: a bolt or a spear once. Fustian gone through at the lower edge, a plate shows | **New, and the biggest piece of work here.** The tools have no stiff garment: it must not drape. It bends at the waist and opens at the front, plates tilt a little against each other, and its lower edge rides up when he sits |
| **Belt** | Broad leather, iron buckle, over the brigandine at the waist | 70 46 30 | | `solids.belt` |
| **On it** | Right: an iron hook to bend the bow, and a flat quiver with twelve bolts, half covered. Left: a plain long knife, horn grip. Behind: a small pouch with flint, thong, a whetstone and the stick he is whittling | | | `solids.dagger`, `solids.pouch`. New: hook, quiver |
| **Crossbow** | Ash stock, steel bow, iron stirrup, cord in the nut; a strap; an oiled rag over the nut at sea | | Stock polished black where his cheek and hand go; one end of the bow a little bent | New prop. `055zzzzq` and the opening have none in hand |
| **Boots** | Cowhide, laced at the side, to above the ankle, double soles | 66 44 30 | Salt line; the left lace replaced with cord | `solids.boot`, lower than Gil's |
| **Cap** | Close felted wool, no brim, pulled down to the brows and over the ears' tops | 48 42 38, L* 18; 82 72 62 on top | Moth at the crown | `solids.cap` (Gil's) without its turn-up, or new. **This is the Art Brief's "sea cap"** |
| **Helmet** | An iron skull cap, bare, with a chin strap | iron, brown in the pits | Hangs from his pack; on his head only for *Four Men* on the Dark Path and with soldiers | New, later |
| **Cloak** | Undyed grey wool, a plain half circle, **no hood,** to the knee; worn over the left shoulder and under the right arm, which spans the bow; pinned with an iron ring | 84 79 74, L* 34; 109 103 96 where it is rubbed | One corner burnt. He sleeps in it across the path | `blocks.cone`, one edge under the arm. [G]: no source was found for how a crossbowman wore his |

- **Four states.** *Watch* (landing, slope, soldiers): all of it. *Camp and walls:* no brigandine; doublet open at the neck, sleeves pushed up; cap. *Night, off watch:* shirt, hose, cloak, hair loose; this is the man who sings. *Boat:* brigandine with its straps undone, so that he can be out of it in one breath. [G] A man in five kilos of iron and a wet doublet drowns, and he has seen it.
- **How it hangs.** The plates make a box on a thin man: air at the small of the back, pressure on shoulders and hips. Below it the hose show how thin the legs are. The doublet's collar and the tan sleeves are the only soft cloth near his face.
- **Wet:** the fustian goes black, the rivets bleed rust into the shirt; he dries the plates before he dries himself.
- **Against the others.** Mateo is olive and red, Gil red, Diego brown. Dark grey with tan sleeves is free, and it is what the fifth settler on the sheet wears.

---

## 6. What the camera asks

| Scene | Where | What the face carries | What hands and body do |
|---|---|---|---|
| **Opening, the hold** | `031:1363`. Built | Patience. He has been on ships | **Whittles, seated,** knife in the right hand, stick in the left |
| **Dark Path intro; the boat** | `dark-path-intro.json:88-96, 204` | "If there are people, there is fighting. Fighting costs extra.", without a smile | **Checks a crossbow:** thumb along the cord, nut, stirrup. Eyes never leave the trees |
| **The Hungry Men** | dialogue 60, 61. Night, camp fire | Tired decency; then, "Hay alguien en el humo.", the whole face wakes and nothing in it moves but the eyes | Rises in one movement. Takes a bowl from Diego. If he eats the pot: fever and the end, played by his model |
| **What Did He Say** | `scr` l. 66, 106 | "Arkaitz looks away." It has to be readable | Sits at the night table |
| **What You Paid For** | dialogue 66, 87, 88; `scr` l. 257, 339 | "Anoche no vi nada." We must not be able to tell | Stands on the path above; brings Tavi back; waits |
| **Four Men** | dialogue 7-47, 66, 69, 74; `scr` l. 15-357. **His mission: fourteen lines, half of them close** | Attention. Doubt when Mateo is silent. In Tobin's house, thinking. "¿Tú lo mataste?", slowly, almost asking him to say no. "¿Seguro que quiere que yo vea esto?" "Era su amigo. Le toca a usted.": **pity and duty in one face, and no cruelty anywhere** | Follows cuts from tree to tree with his fingers; **takes a woman by the arm** (and is ashamed of the hand); reaches for a ladder; lays his palm on a floor; sleeps across the path; **holds out the end of a rope** |
| **Two Steps Out** | `055zzzzq:245-246, 398`. Built. Night, a lantern, from above and far | Lit from below. He says it to Gil and something else to himself | Carries the lantern low; sets it down with care. **Nothing of what follows is ever shown** |
| **The morning after** | `055zzzzt:295-300`. Built | "Le dejé la luz." Looks at the ground, then at Mateo, to see whether it helps | Stops whittling |
| **Singing** | `cast.json:2154`. Not built | The one time the brow is smooth. Mouth opens properly, for once | Head back against a wall, hair loose |
| **The walls; the heirs' time** | `041`, `055s:147` | Contentment, at a crooked wall; eighteen years older: 53, grey in the tail | Sets stone; sights along a cord |
| **Lines on beard and hair** | `055zzz7n:432`, `055zzz7p:119` | So dry one has to look twice | Turns his own head to show there's nothing at the nape |

**So the model must be able to:** speak with nearly closed lips and still be read; look away; swallow so that it shows; move the eyes alone; frown under a cap; sing with an open throat; sit and rise in plates; kneel on the right knee and shoot; take the cap off, and let the hair down.

---

## 7. Gaps and questions, with what I would do meanwhile

1. **Was he at Ajódar in 1483, at 23, among the Basque crossbowmen?** It ties his fear, his care for his men and his broken collarbone together. *Default:* build the healed bone as "a stone, twelve years ago", write nothing about where.
2. **Grey eyes, or brown so that Mateo's stay alone?** *Default:* grey with no blue. If Jessie says brown, change one line (`iris`).
3. **Is the fifth settler on the sheet Arkaitz?** *Default:* his colours yes, his beard and breeches no.
4. **Brigandine always, or on watch only?** The card reads like always. *Default:* always when he stands guard or marches, off in camp and at night.
5. **The folded tail.** *Default:* do it; otherwise his own jokes hit him.
6. **1.80 m** is 8 cm above Mateo (1.72) and the tallest of the crew (Gil 1.77), with Tobin at 1.785 among the islanders. *Default:* keep it; `cast.json` wants him tall. Look again at the shots of him with Mateo.
7. **His Basque line in *Two Steps Out* is still "pending"** (dialogue 46) and needs a Basque speaker. The mouth shapes wait for it.
8. **Bram.** The romance is a proposal in `cast.json`. *Default:* nothing in the model depends on it.
9. **Not found:** hair and caps of Basque men around 1500; height of medieval Basques; what a Castilian or Biscayan foot soldier paid for a brigandine; how he bent his bow; the weight he carried in all. Worth allowing: gladius.revistas.csic.es, revistas.ucm.es, eusko-ikaskuntza.eus, w390w.gipuzkoa.net, mdc.ulpgc.es, worcester.emuseum.com, www.metmuseum.org. First to open: the study of arms aboard ships of the eastern Cantabrian coast, 1480 to 1550, in *Gladius* (2019), and P. Garmendia, "Trajes vascos del siglo XVI".
10. **Missing pieces to build first:** a stiff garment with plates for the clothing tools; `folded-tail`; a crossbow with hook and quiver that hands can hold. The brigandine and the crossbow also serve the mainland soldiers he will lead.
