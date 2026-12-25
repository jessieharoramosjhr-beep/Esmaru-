# sculptor
## lina-fen : yes
Jessie is right: this is an old northern European woman in brown make-up. In order of weight: (1) Nose: long, narrow at the wings, a thin ridge, standing far out, with a hollowed bridge and tipped end. It is 39 mm at the wings by 54 mm long on the base (72 percent) and stands out 30 mm, more than any other woman here. 'nose-width3-incr .10' adds only 1 mm in all, so it never took effect. (2) Mouth: shrunk by five targets and pushed back, so in profile the lips lie 8 mm behind the nose-chin line, giving the thin, tucked north European mouth. (3) Face narrowed three times over (scale-horiz-decr, invertedtriangular, chin-width-decr), with cheeks sucked out until no cheekbone breadth is left. (4) Green eyes: the outer iris has 0.71 as much green as red. (5) Thin, high, arched cream brows. (6) Mauve-pink lips (blue/green .70 against .47 in the skin beside them) and pale salmon lid rims. The curls and skin depth are fine. She stays Lina: small, worn, high brow, hollow cheeks, and the Fen nose, long and soft with a round tip like Toma's.

CHANGES: SHAPE (tested on the bare grey head, front, three-quarter and profile: v_rest1.jpg in the faces-check folder; not in the game). eth caucasian .50->.40, african .50->.60.
Nose: nose-scale-vert-incr .18->.05; nose-width3-incr .10->.65; nose-width2-incr 0->.30; nose-flaring-incr 0->.25; nose-point-width-incr .32->.60; nose-point-up .26->.14; nose-curve-concave .20->0; nose-scale-depth-decr 0->.22.
Mouth: mouth-scale-horiz-decr .20->0; mouth-upperlip-volume-decr .95->.25; mouth-lowerlip-volume-decr 1.05->.10; mouth-upperlip-height-decr .50->.12; mouth-lowerlip-height-decr .62->.05; mouth-trans-backward .45->.08.
Face: head-scale-horiz-decr .16->0; head-invertedtriangular .30->.10; *cheek-bones-incr .55->.85; *cheek-volume-decr 1.05->.75; *cheek-inner-decr .75->.45; chin-width-decr .60->.25; chin-triangle .25->0.
Eyes: *eye-corner2-down .32->0 and NEW *eye-corner1-down .45 (corner2 is the INNER corner of the eye, corner1 the outer: v6851 lies at x .17, v6809 at x .45; every recipe has them swapped); *eye-eyefold-down .55->.75; eyebrows-trans-up .20->0. Keep the rest.
Result: nose 39->46 mm wide, 54->47 mm long; lips from 8 mm to 2 mm behind the nose-chin line; face 4 mm wider.
COLOUR (reasoned from the pictures, not rendered). iris [[.0260,.0185,.0082],[.0640,.0330,.0110]] -> [[.0200,.0108,.0052],[.0540,.0245,.0092]] (cast.json says Hazel: this is a brown hazel without the green).
Brow: thick .62->.90, up .0004->-.0008, arch .0010->.0002, n 260->420, full .42->.60; SKIN hair [.400,.345,.265]->[.230,.198,.158]; root [.185,.118,.074]->[.110,.078,.054]; LOOK tones, last three .440,.380,.295->.240,.205,.165.
Lips ([.128,.050,.037],[.180,.073,.053]) -> ([.110,.042,.024],[.150,.060,.035]).
Lid rim: in marks(), as aulinai.py does it: near=(1-K.S(.0085,.011,a['dl']))*a['sk']; wet=(1-K.S(.30,.75,a['out_e']))*near; M.c+=wet[:,None]*(np.log([.230,.095,.066])-np.log([.43,.165,.13])). The bright rim is fixed in tools/leads/lisuna_skin.py line 107 and shows on every living Keilan, so one shared helper in people/skin.py would serve all.

## mira-vale : yes
From the front she reads as a tanned Nordic or Slavic woman with platinum hair. Causes: cream-blond hair (red/blue 1.33 at the tips, 1.25 in the white strands), slick and in one tone, with matching cream brows; those brows are thin and arched, although her own recipe asks for heavy straight ones; a neat straight nose, narrow at the wings (41 mm, 73 percent; 'width3 .10' is 1 mm); wide open round eyes; mauve lips no darker than the skin. Her cheekbones, long oval face and jaw are right. She may stay the lightest of the living (cast.json: a proposed Castilian father). Keep the slicked-back white braid.

CHANGES: SHAPE (tested on the bare head, v_all1.jpg). eth caucasian .50->.42, african .50->.58; of=.60 stays (Lisuna's mother).
nose-width3-incr .10->.55; nose-point-width-incr .12->.40; nose-width2-incr 0->.20; nose-scale-depth-decr 0->.12; nose-scale-vert-incr stays .08 (straight bridge kept).
mouth-lowerlip-volume-incr .20->.40; mouth-upperlip-volume-incr .08->.30; mouth-lowerlip-height-incr 0->.12.
*cheek-bones-incr .65->.90.
*eye-scale-incr .22->.12; *eye-eyefold-down .46->.60; *eye-corner2-down .06->0 (inner corner, see Lina).
Result: nose 41->45 mm wide, lips level with the nose-chin line.
COLOUR (not rendered). Hair stays white, but silver instead of blond: root [.410,.362,.290]->[.150,.140,.124]; tip [.500,.452,.375]->[.300,.284,.256]; grey .55->.70; white [.600,.555,.480]->[.540,.520,.486].
Brow: thick 1.0->1.15, up -.0006->-.0014, arch .0006->-.0002, tilt -.0010->-.0004; SKIN hair [.520,.445,.340]->[.200,.172,.138] (pepper grey); root [.150,.112,.080]->[.090,.065,.046]; LOOK tones, last three .520,.445,.340->.210,.180,.145.
Lips ([.159,.060,.044],[.231,.091,.065]) -> ([.132,.050,.029],[.185,.074,.044]).
Iris stays brown. Lid rim as Lina.

## ralena-young : somewhat
Close, and the best of the women: skin, dark brown eyes and heavy dark brows are right. What still says European is the narrow, neat straight nose (41 mm wide, 56 mm long), big round open eyes and smooth brown hair with little wave. She must change together with mira-vale: the bones are the same woman.

CHANGES: SHAPE (tested on the bare head, v_all1.jpg). eth caucasian .50->.42, african .50->.58; of=.60 stays.
nose-width3-incr .10->.50; nose-point-width-incr .12->.34; nose-width2-incr 0->.20; nose-scale-depth-decr 0->.12.
mouth-lowerlip-volume-incr .24->.42; mouth-upperlip-volume-incr .10->.34; mouth-lowerlip-height-incr 0->.12.
*cheek-bones-incr .65->.90.
*eye-scale-incr .30->.22; *eye-eyefold-down .16->.28; *eye-corner2-down .04->0.
COLOUR (not rendered). Brow arch .0006->-.0002, up -.0006->-.0014.
Lips ([.146,.050,.036],[.214,.080,.057]) -> ([.124,.043,.025],[.175,.068,.040]).
Hair darker: root [.0092,.0060,.0045]->[.0068,.0050,.0040], tip [.0215,.0132,.0088]->[.0140,.0095,.0070].
Iris stays. Lid rim as Lina.

## willa-reed : somewhat
The square low face, wide-set eyes and dark skin already place her nearer to the island than Lina. But in the second and third pictures she is a European farm grandmother: a straight nose with pinched wings (the brief says broad and short, and the model is 41 mm by 53 mm), two flat pale lines for lips set 5 mm behind the nose-chin line, cream-blond brows and hair. Keep her small, square and stubborn: thin brows, low forehead, wide jaw.

CHANGES: SHAPE (tested on the bare head, v_all1.jpg). eth caucasian .52->.42, african .48->.58.
nose-width3-incr .28->.75; nose-width2-incr .22->.40; nose-point-width-incr .20->.45; nose-flaring-incr 0->.25; nose-scale-depth-decr .10->.20; keep nose-hump-incr .15 and nose-scale-vert-decr .15 (her own nose: broad, short, a small hump).
mouth-scale-horiz-decr .14->0; mouth-upperlip-volume-decr .66->.20; mouth-lowerlip-volume-decr .66->.10; mouth-upperlip-height-decr .32->.10; mouth-lowerlip-height-decr .22->0; mouth-trans-backward .24->.05. The mouth stays the thinnest of the women after Lina.
*cheek-bones-incr .40->.70; chin-width-decr .14->0.
*eye-corner2-down .38->0 and NEW *eye-corner1-down .60 (now the OUTER corner falls, as her brief says).
Result: nose 41->46 mm wide, lips level with the nose-chin line.
COLOUR (not rendered). Brow stays thin but darker and straighter: thick .70->.80, arch .0010->.0003, up .0002->-.0008; SKIN hair [.270,.225,.170]->[.190,.162,.128]; LOOK tones, last three .360,.305,.235->.200,.170,.134.
Hair less yellow: tip [.170,.154,.131]->[.165,.156,.142], white [.370,.342,.302]->[.360,.346,.322].
Lips ([.112,.042,.030],[.160,.063,.044]) -> ([.096,.037,.021],[.134,.054,.031]).
Iris stays. Lid rim as Lina.

## soren-moss : yes
He reads as Gandalf with a tan. Four things together do it: eyes that come out ice blue in the pictures, dead-straight silky cream hair, a cream beard, and a thin blade of a nose (38 mm wide, 59 mm long, standing out 35 mm: the narrowest and farthest of everyone). The long convex nose itself is right for an Amazigh elder: keep its length, high bridge and lowered tip, and give it real wings. Keep the heavy brow, the forehead folds and the deep sockets.

CHANGES: SHAPE (tested on the bare head, v_rest1.jpg). eth caucasian .52->.42, african .48->.58.
nose-scale-horiz-decr .30->0; nose-width2-decr .18->0; nose-volume-decr .12->0; nose-width3-incr 0->.50; nose-flaring-incr 0->.15; nose-point-width-incr 0->.10; nose-scale-vert-incr .50->.34; nose-point-down .32->.24; nose-scale-depth-decr 0->.18; keep nose-hump-incr .28 and nose-greek-incr .12. (width3 .65 with point-width .25 was too bulbous.)
mouth-upperlip-volume-decr .30->0; mouth-lowerlip-volume-incr 0->.25.
*cheek-bones-incr .55->.90.
*eye-trans-in .28->.10; *eye-corner2-up .12->0 and NEW *eye-corner1-down .35.
Result: nose 38->44 mm wide, standing out 31 mm, still the longest.
COLOUR (not rendered). iris [[.0400,.0370,.0300],[.1000,.0930,.0740]] -> [[.0240,.0190,.0140],[.0560,.0420,.0280]]: the grey of old age over brown. cast.json says Grey, and another card there calls grey eyes unusual on the island, so they must not turn blue.
Hair: tip [.420,.380,.316]->[.330,.312,.280]; root [.310,.275,.222]->[.180,.168,.148]; white [.630,.595,.530]->[.560,.540,.505].
Hair shape: put a coarse wave into the hanging locks of styles/loose-long.py (about 5 mm deep, 60 mm long) instead of ruler-straight silk.
Brow stays bushy and white: SKIN hair [.500,.440,.350]->[.400,.370,.320].
Lips ([.118,.047,.035],[.170,.068,.049]) -> ([.100,.040,.024],[.142,.058,.034]). Lid rim as Lina.

## aulinai : somewhat
The pale skin is right: grey chalk, not rosy. Because the skin may not carry her origin, the features must, and three of them slip: a small, narrow, scooped nose with a tipped-up end (38 mm at the wings; 'width1-decr', 'volume-decr', 'curve-concave' and 'point-up' all pull the same way), a tapered, pushed-out little chin, and loose chestnut hair. The full wide mouth, high cheekbones, freckles and dark brows are good. Her eyes should turn up outside and do not, because the wrong corner was moved.

CHANGES: SHAPE (tested on the bare head, v_all2.jpg; make the same change in aulinai-before.py, it is the same face). eth caucasian .48->.44, african .52->.56.
nose-width3-incr 0->.40; nose-width1-decr .10->0; nose-volume-decr .18->0; nose-point-width-incr 0->.25; nose-point-up .26->.12; nose-curve-concave .20->.06; keep nose-scale-vert-decr .24 (still short).
mouth-lowerlip-volume-incr .06->.15.
chin-width-decr .60->.45; chin-prominent-incr .40->.20 (still a heart-shaped face).
*eye-corner2-up .38->0 and NEW *eye-corner1-up .45: tested, the outer corner now sits 1.6 mm higher than the inner one; before it was .2 mm lower.
COLOUR (not rendered). Skin, lips, iris and lid rims stay as they are.
Hair near black, so it holds against the pale skin: add look=dict(root=[.0062,.0048,.0040], tip=[.0135,.0094,.0070]) to HAIR (temple-plaits now uses tip [.0240,.0142,.0088], which shows chestnut), and a tighter wave in the loose lengths.

## dara-wren : somewhat
Dark skin, dark eyes, tight curls and cheekbones carry her most of the way. The nose does not: a thin sharp blade narrowed by 'width2-decr' (38 mm, 70 percent), and with the narrow jaw it gives a southern European fashion-model face. Keep her wiry, long and bony, with the bump on the nose.

CHANGES: SHAPE (tested on the bare head, v_rest1.jpg). eth caucasian .50->.46, african .50->.54.
nose-width3-incr 0->.40; nose-width2-decr .10->0; nose-point-width-incr 0->.15; nose-scale-depth-decr 0->.10; keep nose-hump-incr .26 and nose-scale-vert-incr .22.
mouth-upperlip-volume-decr .06->0.
*eye-corner2-down .15->0 and NEW *eye-corner1-down .20.
COLOUR (not rendered). Lips ([.111,.043,.031],[.163,.066,.046]) -> ([.096,.037,.022],[.140,.057,.034]). Lid rim as Lina. Iris, brows and hair stay.

## ivo-reed : no
He reads as a dark North African man: deep brown skin, near-black eyes, straight low brows, full lips, dense hair. One weak spot: the nose is as narrow as Dara's (38 mm, 71 percent), and he is described with a broken nose. A small step sets him apart from her.

CHANGES: Optional, small. SHAPE (tested on the bare head, v_rest2.jpg). eth caucasian .50->.46, african .50->.54.
nose-width3-incr 0->.45; nose-width2-incr 0->.20; nose-point-width-incr 0->.20; keep nose-hump-incr .35 and nose-width1-incr .20.
*eye-corner2-up .18->0 and NEW *eye-corner1-up .20.
COLOUR (not rendered). Lips ([.091,.037,.028],[.131,.053,.040]) -> ([.078,.032,.019],[.112,.046,.028]); they show grey-mauve now. Lid rim as Lina. Iris stays.

## asha-wren : no
A round, warm, full-lipped face with dark brows and eyes: believable as an island woman. The nose is narrower than her own description (a short broad nose; it is 38 mm, 70 percent), and the very round, wide open eyes look doll-like.

CHANGES: Optional, small. SHAPE (tested on the bare head, v_rest2.jpg). eth stays .50/.50.
nose-width3-incr 0->.40; nose-point-width-incr 0->.25.
*eye-scale-incr .60->.40; *eye-corner2-up .20->0 and NEW *eye-corner1-up .30.
COLOUR (not rendered). Lips ([.133,.042,.030],[.200,.069,.049]) -> ([.115,.037,.023],[.168,.060,.037]): still dark rose, less pink. Lid rim as Lina. Iris stays.

## oren-clay : no
Heavy brow, almost joined black brows, brown eyes, a fleshy lowered nose tip and a full beard: he reads as Amazigh or Canarian. Two small faults: his kind eyes should fall at the outer corner and the inner corner was lowered instead, and the lower lip shows as a pale pink patch in the beard.

CHANGES: SHAPE (tested on the bare head, v_rest2.jpg). eth stays .46/.54.
*eye-corner2-down .45->0 and NEW *eye-corner1-down .50 (needed for his description).
Optional: nose-width3-incr 0->.35.
COLOUR (not rendered). Lips ([.107,.044,.033],[.152,.062,.045]) -> ([.092,.038,.023],[.130,.054,.032]). Lid rim as Lina. Iris, brows and hair stay.

## toma-fen : no
The most convincing face of the set: broad round head, soft wide nose with a round tip, tight black curls, brown eyes, dark brows. Do not rework him. The eyes should fall at the outer corner and do not (wrong corner moved), and a little more wing makes the family nose he shares with the new Lina.

CHANGES: SHAPE (tested on the bare head, v_rest2.jpg). eth stays .50/.50.
*eye-corner2-down .36->0 and NEW *eye-corner1-down .42.
Optional: nose-width3-incr .26->.45.
COLOUR (not rendered). Lips ([.120,.050,.039],[.172,.074,.056]) -> ([.103,.043,.026],[.147,.063,.038]); full_lips() takes its colour from SKIN lips and follows by itself. Lid rim as Lina. Everything else stays.

# player
## lina-fen : yes
Blind guess: an English or Irish grandmother in brown make-up. The mouth gives it away first: tiny, flat and pulled in, with almost no upper lip. Next the nose: long, high-bridged, narrow-winged and sticking far out in profile. Then olive-green eyes, a thin tidy white brow that lifts in the middle, and a long narrow face with a small pointed chin. The lf4 hair was a straight spiky pixie cut. Curls are right, but on this skull they look like a wig (bare scalp shows between fat ribbons).
The cause is in the recipe. The 50/50 mix is cancelled by her own shape targets. Measured on the raw shape, lip height over mouth width is 28%; the base's pure old 'caucasian' woman is 32% and the pure old 'african' one 47%. Her lips sit 3.9 mm behind the base of the nose (pure caucasian 1.5 mm behind). Her nose sticks out 29.6 mm (pure caucasian 27.4). So in mouth and profile she is more European than the European head. Toma, her kin, reads fine because he keeps a wide soft nose and full lips; she got his turned-up tip without his width.

CHANGES: eth caucasian .50 -> .35, african .50 -> .65.
MOUTH (most important): mouth-upperlip-volume-decr .95 -> .25; mouth-lowerlip-volume-decr 1.05 -> .25; mouth-upperlip-height-decr .50 -> .05; mouth-lowerlip-height-decr .62 -> .05; mouth-trans-backward .45 -> 0; mouth-scale-horiz-decr .20 -> 0; add mouth-scale-horiz-incr .08; mouth-angles-up .50 -> .25; mouth-laugh-lines-in .75 -> .60. Let lines and hollow cheeks show her age, not missing lips.
NOSE: nose-width3-incr .10 -> .40; add nose-width2-incr .25; add nose-flaring-incr .25; nose-point-width-incr .32 -> .60; add nose-volume-incr .15; add nose-scale-depth-decr .25; add nose-hump-incr .15; nose-scale-vert-incr .18 -> .05; nose-point-up .26 -> 0; nose-curve-concave .20 -> 0.
BONES: *cheek-bones-incr .55 -> .80; *cheek-volume-decr 1.05 -> .70; head-round .30 -> .40; head-invertedtriangular .30 -> .10; head-scale-horiz-decr .16 -> .04; forehead-scale-vert-incr .08 -> 0; chin-width-decr .60 -> .25; chin-bones-decr .45 -> .10.
BROW SHAPE: eyebrows-angle-up .30 -> 0; eyebrows-trans-up .20 -> 0; eyebrows-trans-backward .50 -> 0; add eyebrows-trans-forward .20.
Measured with all of the above: lip ratio 28 -> 38, nose width/length 70 -> 81, lips 3.9 mm behind -> 0.7 mm in front.
BROW PAINT (by eye, not tested): thick .62 -> .95, up .0004 -> -.0006, arch .0010 -> .0002, tilt -.0020 -> -.0006, n 260 -> 480, full .42 -> .65, hair [.400,.345,.265] -> [.250,.210,.160]; last three of LOOK tones .440,.380,.295 -> .280,.235,.180 (grey-white, not blond-white).
IRIS: [[.0260,.0185,.0082],[.0640,.0330,.0110]] -> [[.0130,.0072,.0045],[.0400,.0178,.0080]]. The outer red/green ratio is 1.4, which shows as green; everyone who reads right is at 1.6 to 1.95. cast.json says 'Hazel' (a proposed look): this is dark brown with amber, so tell Jessie.
Keep the curls, but make the rings finer and closer so no scalp shows.
CAUTION: her marks() draws the upper-lip lines at a fixed height (y 1.4494), so look at them again once the lips are fuller.
Raw-shape preview, old left, new right: /tmp/claude-0/s/205418869059/scratchpad/q/faces-check/lina-fen-oldnew.jpg

## willa-reed : somewhat
Blind guess: a tanned Andalusian or English character actress, and Lina's sister. If Lina got a 'yes' from Jessie, Willa is next. It is the same mouth: a thin flat line with no upper lip, pulled back under the nose. Add a thin plucked arched brow, eyes that look light against her dark skin, and silky parted hair. The skin colour, broad cheeks and square jaw do belong. The nose is wide enough from the front (77) but thin and pointed in three-quarter view.
Measured: lip ratio 30% against 32% for the pure old 'caucasian' head, lips 1.8 mm behind the nose base (pure 1.5). Same mistake as Lina: age was made by deleting the lips. Her brief does say 'narrow thin-lipped mouth', so keep her the thinnest of the women, just not thinner than a European head.

CHANGES: eth caucasian .52 -> .42, african .48 -> .58.
MOUTH: mouth-upperlip-volume-decr .66 -> .20; mouth-lowerlip-volume-decr .66 -> .20; mouth-upperlip-height-decr .32 -> .05; mouth-lowerlip-height-decr .22 -> 0; mouth-scale-vert-decr .20 -> 0; mouth-trans-backward .24 -> .05. Keep mouth-scale-horiz-decr .14 (her narrow mouth).
NOSE (the brief says broad and short): nose-width3-incr .28 -> .45; add nose-flaring-incr .20; nose-point-width-incr .20 -> .40; nose-scale-depth-decr .10 -> .25; nose-hump-incr .15 -> .05.
CHEEKS: *cheek-bones-incr .40 -> .65.
Measured: lip ratio 30 -> 39, nose width/length 77 -> 83, lips 1.8 mm behind -> 0.9 mm in front.
BROW PAINT (by eye, not tested): thick .70 -> .95, arch .0010 -> .0001, tilt -.0014 -> -.0006, n 300 -> 480, full .46 -> .65, hair [.270,.225,.170] -> [.200,.165,.125].
IRIS: [[.0165,.0088,.0050],[.0470,.0205,.0085]] -> [[.0110,.0063,.0042],[.0300,.0138,.0065]]. On skin this dark, a mid-brown iris looks hazel.
Preview: /tmp/claude-0/s/205418869059/scratchpad/q/faces-check/willa-reed-oldnew.jpg

## mira-vale : somewhat
Ralena at 50. Blind guess: a tanned southern Spanish woman, or a Swede back from a beach holiday when the platinum hair catches the light. In profile (ralena-braid.jpg, middle) the nose is short and straight with a small lifted tip and thin wings, the upper lip is thin, and the cheek is smooth and flat. The snow-white arched brow over a mid-brown eye does the rest. From the front, the cheekbones and lower lip save her.
Her younger self has almost the same bones and reads Canarian at once, because her heavy dark brows and fuller lips carry it. White hair takes that anchor away, so the nose and mouth must do more. Measured: lip ratio 37% (42 when young), nose width/length 72, tip lifted 36 degrees.

CHANGES: eth caucasian .50 -> .42, african .50 -> .58. Leave of=.60, so she still looks like Lisuna's mother.
NOSE (make hers the long one with a tip that has come down, unlike Lina's round one and Willa's broad short one): nose-width3-incr .10 -> .35; add nose-flaring-incr .15; nose-point-width-incr .12 -> .30; add nose-point-down .25; add nose-hump-incr .12. Keep nose-scale-vert-incr .08.
MOUTH: mouth-upperlip-volume-incr .08 -> .35; add mouth-upperlip-height-incr .25; mouth-lowerlip-volume-incr .20 -> .45.
Measured: nose width/length 72 -> 78, tip lift 36 -> 20 degrees, lip ratio 37 -> 41.
BROW PAINT (by eye, not tested): brows still partly dark under white hair, which would also give back her young self's look: hair [.520,.445,.340] -> [.180,.145,.108], arch .0006 -> -.0002, up -.0006 -> -.0014, thick 1.0 -> 1.15; last three of LOOK tones .520,.445,.340 -> .200,.162,.122. The white hair stays, that is Jessie's; the white brows were the recipe's own choice.
IRIS: [[.0175,.0092,.0050],[.0520,.0225,.0088]] -> [[.0135,.0073,.0045],[.0400,.0178,.0078]].
If these land, give ralena-young the same eth, nose-width3-incr .35 and nose-flaring-incr .15, because her recipe says her bones do not change. Leave out the droop and the hump, which come with age.
Preview: /tmp/claude-0/s/205418869059/scratchpad/q/faces-check/mira-vale-oldnew.jpg

## soren-moss : somewhat
Blind guess: Gandalf or Odin with a brown face. The face is mostly right (deep sockets, big hooked nose, an old Berber or Indian man). It is the pale blue-grey eyes plus poker-straight silk-white hair to the chest that say 'northern wizard'. In soren-moss-close.jpg the irises glow like ice.
The iris is almost neutral grey (red/green ratio 1.08, everyone else 1.4 to 2.4) and twice as bright as anyone's, so beside brown skin it looks blue. It also breaks the story: cast.json gives 'Grey eyes unusual on the island' as the sign that Linnet is a hybrid, so Soren is giving a false clue. The nose is pinched too: width/length 58, narrower than the pure old 'caucasian' man (61).

CHANGES: IRIS (most important): [[.0400,.0370,.0300],[.1000,.0930,.0740]] -> [[.0190,.0140,.0100],[.0440,.0300,.0200]]: dark smoky grey-brown, still the greyest eyes among the living Keilan. cast.json and the recipe both say 'Grey', so ask Jessie before going fully brown.
NOSE (keep it long, hooked and drooping, only stop the pinch): nose-scale-horiz-decr .30 -> .05; nose-width2-decr .18 -> 0; add nose-width3-incr .20; add nose-point-width-incr .20; nose-greek-incr .12 -> 0. Keep nose-hump-incr .28 and nose-point-down .32.
MOUTH: mouth-upperlip-volume-decr .30 -> .10.
Measured: nose width/length 58 -> 65, lip ratio 33.5 -> 34.
HAIR (style loose-long; by eye, not tested): keep it long and white, but give it a coarse wave from the ear down and rougher ends; root [.310,.275,.222] -> [.200,.172,.135] so it is iron grey at the scalp. Straight silk is what makes the wizard.
BROW PAINT hair [.500,.440,.350] -> [.300,.255,.195].
Preview: /tmp/claude-0/s/205418869059/scratchpad/q/faces-check/soren-moss-oldnew.jpg

## aulinai : somewhat
Judged on features only, since her pale skin is what Jessie asked for (newest picture: au8.jpg). Blind guess: a freckled Irish or American girl in grey zombie make-up. Reasons in order: a small nose with a scooped bridge and a lifted tip; freckles across it on pale skin; thin, high, arched brows; an amber eye; warm mid-brown hair. The full lips and wide cheekbones do say Keilan, but the nose and freckles win.
With the skin pale, everything else has to carry where she is from, so this is the wrong face for a button nose. Five targets push the same way: shorter, scooped, tip up, less volume, narrower bridge. The tip is lifted 44 degrees.

CHANGES: eth caucasian .48 -> .42, african .52 -> .58.
NOSE (most important): nose-point-up .26 -> 0; nose-curve-concave .20 -> 0; nose-scale-vert-decr .24 -> .10; nose-volume-decr .18 -> 0; nose-width1-decr .10 -> 0; add nose-width3-incr .25; add nose-point-width-incr .25. Still short and young, no longer a button.
BROWS: eyebrows-trans-up .16 -> 0; eyebrows-angle-up .10 -> 0. CHIN: chin-width-decr .60 -> .40. Leave the mouth and cheekbones alone, they are right (lip ratio 49).
Measured: nose width 35.7 -> 38.6 mm, width/length 76 -> 81. The tip angle does not drop on the measure (44 -> 46) because the wider base turns it, but the scoop and the button are gone in the profile preview. If it still looks turned up when rendered, add nose-point-down .15.
FRECKLES: SKIN freckles .30 -> .08, and in marks() M.spots(240, ... dark=.80) -> about 90 spots, dark=.45.
BROW PAINT (by eye, not tested): thick .80 -> 1.15, arch .0015 -> .0003, up .0006 -> -.0006, tilt .0008 -> .0002, n 600 -> 820, hair [.020,.0128,.0095] -> [.011,.0078,.0064].
IRIS: [[.0170,.0098,.0055],[.0480,.0240,.0105]] -> [[.0100,.0062,.0043],[.0260,.0125,.0065]]: near-black eyes in a chalk face are also more frightening.
HAIR: darken the temple-plaits colour to near black, about Dara's; it reads chestnut now.
aulinai-before (the brown one for flashbacks) uses the same shape. Its recipe says 'kept exactly as Jessie saw her', so ask before changing it, or the two will no longer be the same girl.
Preview: /tmp/claude-0/s/205418869059/scratchpad/q/faces-check/aulinai-oldnew.jpg

## ralena-young : no
Blind guess: Canarian, Moroccan or Mexican. Best face of the set. Heavy, straight, dark brows close over the eyes, broad cheeks, a soft nose with real width at the wings, a full lower lip and dark coarse hair. Use her as the yardstick for the older women. Only touch her to match mira-vale if that nose changes.

CHANGES: 

## asha-wren : no
Blind guess: Canarian, Mexican or south Indian. Full wide mouth, round nose wings, round cheeks, thick dark brows, dark braids. Measured lip ratio 47%, nose width/length 74. The brow is a little high and tidy, but nobody would call her white.

CHANGES: 

## oren-clay : no
Blind guess: Moroccan or Levantine, and the closest match to Jessie's own sheet. Heavy brows that nearly meet, a big fleshy nose with a lowered tip, a full lower lip, a dense dark beard. The man-bun is modern, but it is on the sheet.

CHANGES: 

## dara-wren : no
Blind guess: Sahrawi or mixed East African. High cheekbones over hollows, near-black eyes, dark thick curls, a proper mouth. The nose is on the narrow side and the brows are the thinnest of the young ones, but with these bones and eyes it reads as a North African face, not a European one.

CHANGES: 

## ivo-reed : no
Blind guess: Haratin, Somali or Afro-Latino. The darkest skin, full lips, a broken strong nose, low straight brows, near-black eyes. If anything he is the least typically Canarian of them, which is good variation, not a fault.

CHANGES: 

## toma-fen : no
Blind guess: Canarian, Dominican or Moroccan. A broad soft nose with a round tip, full cheeks, heavy brows, tight dark curls, a short beard. He proves a long nose with a slightly lifted tip works when it also gets width (nose-width2-incr .30, nose-width3-incr .26, nose-point-width-incr .52). That width is what his kinswoman Lina was not given.

CHANGES: 

