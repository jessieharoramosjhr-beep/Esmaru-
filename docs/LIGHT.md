# Light: how the island is lit

Jessie, 25 December 2026: "Level up the lighting system in the game in general so we can get that hyper/photo realism". "Make sure the lighting hits all
the objects extremly well to capture the realism, the rocks, plants, homes, skin, etc". "Make sure the lighting, shadows, physics, gravity, are amazing. It
should feel like looking at recorded footage". "Make sure the fog also gets that lighting update as well". "Also the water, make sure the lighting looks
extremely photo realistic on the water".

[S] is from a source, [G] is a game choice made from it. "Summary" means only a search summary of the source could be read from here, not the source itself.

**Next, open for whoever Jessie gives it to:** light in the shade and at night, [LIGHT-IN-SHADE.md](LIGHT-IN-SHADE.md).

## What was wrong

1. Shadows ended 44 m from the eye. Past that, every slope, wood and house was lit the same on all sides.
2. A fire shone straight through people, trunks and stones, and was nearly as bright at four metres as at one.
3. Haze turned far things into one colour. Nothing glowed in it.
4. Nights were painted blue three times over: the sky's colour, the moon's colour and the last colour step.
5. The eye saw the floor of a wood and a noon beach alike. A camera does not.
6. Water threw back the sun and the sky, but no fire, and no light came through a wave.
7. The land faded into the haze between about 50 and 165 m, but everything standing on it between 40 and 78. A village at 80 m was a white cut-out in front of a clear hill.
8. (Found and fixed 26 Dec.) Since 25 Dec every modelled person, and the clothes on them, stood in shade in full sun. The picture that holds the island's shade was on the same slot as
   the picture of the skin's own relief, so a person read their shade out of their own skin. It now has slot 15 to itself (see "Skin in the light" below), and `tests/true-light.cjs`
   checks in every part that neither shadow picture shares a slot with anything.

## What the real thing does

| What | Source | Used for |
|---|---|---|
| Full sun is about 120,000 lux, open shade under a clear sky about 20,000: roughly 5 or 6 to 1 | [S, summary] https://en.wikipedia.org/wiki/Daylight | sun and shade |
| Twilight ends at about 3.4 lux; a candle gives about 1 candela | [S, summary] visualexpert.com/Resources/twilightcriterion.html, bristol.ac.uk/drama/jacobean/research3.html | dusk, lamps |
| Light from a small flame falls with the square of the distance | physics | fires |
| The light a lamp throws along a line of sight through mist has a closed form, and glows round the lamp | [S, summary] Sun, Ramamoorthi, Narasimhan and Nayar 2005, https://www.cs.columbia.edu/~bosun/sig05.htm | fires in fog |
| Haze takes light away and adds the sky's; it should be blue away from the sun and yellow toward it | [S, opening read] https://iquilezles.org/articles/fog/ | haze |
| A leaf throws back about 9% of visible light and lets about 6% through | [S, summary] University of Idaho, https://www.webpages.uidaho.edu/ecophysiology/optics.htm | leaves (built 24 Dec) |
| Rough basalt glass throws back about 9% | [S, summary] https://arxiv.org/pdf/2008.02789 | rock |
| Dry sand throws back 18%, the same sand wet 9% | [S, summary] Ångström's table, in Lekner and Dorf, https://www.wgtn.ac.nz/scps/staff/pdf/darkerwhenwet.pdf | wet sand and rock (built before) |
| The slopes of the sea's wavelets grow in step with the wind: about (tan 16°)² at 14 m/s | [S, summary] Cox and Munk 1954, https://data-ww3.ifremer.fr/BIB/Cox_Munk_JOSA1954.pdf | sun, moon and fire on the sea |
| Wave tops that are thin and leaning let light through; Sea of Thieves tints them by the sun, the view and how steep the wave is | [S, summary] https://history.siggraph.org/wp-content/uploads/2022/09/2018-Talks-Ang_The-Technical-Art-of-Sea-of-Thieves.pdf | green light in the waves |
| Saharan dust (calima) turns the sky orange and can cut sight to tens of metres | [S, summary] NASA, naturalhazards.nasa.gov/images/149342 | not built yet |

**Gaps:** no figure found for black beach sand, for white petals, or for haze on the Canaries. Nothing here was measured on the islands.

## What is built (055zzzzzy, TLIGHT16, with the sums in 031)

- **Far shade.** One small picture of the island says how high the shadow of the sun or moon stands over every metre of ground, for the hills alone and with
  houses and trees. It is one sweep away from the light, a few rows a frame. Beyond the sharp shadow map it is the shadow. Inside it, it adds the shade of far hills.
- **Open sky.** How much sky the slopes leave open at each place. The foot of a cliff is darker than the ridge, for the ground and for whoever stands there.
- **Fire shadows.** The four nearest fires each have a turning table: at each angle, how far off somebody stands and how high. Shadows of people, trunks, stones
  and posts lie away from the fire and move as it flickers.
- **Fires.** Strong beside the flame and falling with distance. The screen works in the eye's own scale, where the square becomes about 1 over the distance.
- **Air.** Haze is blue away from the sun and bright toward it, thicker at dawn, dusk, in rain and in fog. Fires glow in damp air and more in fog. The ground mist of the screen pass (014) takes light from the three nearest fires itself (`TLIGHT16.mist`): a small soft ball round the flame that is gone at six tenths of the fire's reach. The glow in the haze itself (`l116air` in 031, and the sky's copy) ends at the same reach: without an end it veiled the whole view orange and piled up into a disc at the lamp. Before 25 Dec the dark night mist swallowed the glow. No figure was found for how thick such mist is, so the strength is judged by eye [G].
- **Night.** Dim things lose colour instead of turning blue. What a fire lights keeps its colour however dark the night round it, for land, plants, people and stone alike; mist by night is dark, not bright blue. The last colour step (`post`, 000) takes the blue out of people, cloth, water and the first-person hand too, so nobody glows blue beside grey stone.
- **Firelight on the ground.** Grass and rough soil stand up, so they catch a low flame from the side: ground takes more of it than a flat floor would. By night and in caves it gets all of it; under an open day sky only a little, because the eye is stopped down then and a hearth at noon hardly shows on the grass [G, from the photographs one sees of camp fires by day]. People throw these shadows in play as well as in scenes (until 25 Dec only in scenes: every drawn frame counts as a scene of depth 1, so the test has to be `C117.stage` or `CM117.on`).
- **Bounce.** Sunlit ground throws a little of its light back up, so the underside of a chin, a cape or an eave is not grey.
- **Mist.** Ravine mist and river mist are lit by the sun's direction and stand dark where a hill shades them; at night they glow round a fire. Shafts of
  sun start each pixel a little further along, so they are fine grain and not blocks, and add little to a sky that is already bright.
- **Leaves.** In shade a leaf gets the open sky's light, as the ground beside it does. Far trees stay solid to the end of the view, so a wood does not
  fade to ghosts.
- **Homes' turf banks.** The cut upright face is lit as an upright face and shows its earth.
- **The eye.** Opens in deep shade, closes in full sun, over about a second, and closes further when you look toward a low sun.
- **People in a room.** Whoever stands inside a round house is lit by what the room is lit by: what they see of the open door and what comes back off the walls, the same sum as for the walls
  (`HH.rooms16.within`, 055zzzzzzh), and the fire on top of that. Before, they had the sky outside and shone beside the hearth. A scene that sets its own light keeps it.
- **A home's fire** burns in its hearth: the light of a round house stands in the flame, so posts, pots and people throw their shadows away from it. (It used to stand a step toward the door, and the hearth itself shaded the far wall.)
- **Skin in the light (26 Dec).** For a day everybody with a model of their own stood out of doors flat and orange. Two causes:
  - *The slot.* The table of far shade and open sky lay in texture slot 1, where every skin, eye, sewn garment and leaf puts its own relief picture while it is drawn. So they read the bumps of their own skin as the shade of the hills: no sun on them at noon in the open, only light thrown back by the
    ground. Now it has slot 15 to itself (`TLIGHT16.SLOT`), and the photograph on a made face (042), which was there, uses slot 0 and gives it back. `PART=skin node tests/true-light.cjs` looks at every draw and fails if any program finds another picture there. **Taken:** 0 to 8, paths 9, ground 10 to 12, sea mist 13 and 14, this
    table 15. A new picture on a lit program must not take one of the last seven.
  - *The eye.* `lsOut` (055zzz7a) hands `post()` a colour already bent for the screen. Multiplied by the opened eye after that, red ran into its ceiling while green and blue went on up: brown skin of (117,76,50) came out as (161,124,96). Now the light itself is raised first, by the power that brightens grey ground as much, and
    the factor is divided out again: (168,112,85), the same brown in more light. And the open sky (`l116open`) dims the sky's light on people under trees and cliffs as it does on the ground. The sums: `python tools/leads/colour_fit.py eye`.
  - *Left:* where only bounced light reaches skin (under a chin, hands low down) it is still a little ochre.
- **Water.** Fires and lamps draw a broken path on it. Waves leaning toward you against a low sun glow green. Nets of light move over a shallow bed.

- **One haze.** Homes, walls, stones, trees and people fade at the same distances as the ground they stand on.
- **Far land is darker than the sky over it (1 Jan 2027).** On a clear day land no longer fades to the pale of the horizon but to a bluer, darker haze (`l116fog` in 031, for what goes through `post()`): with the dark sea behind it, it stood there like a
  white cut-out. How much comes from the sky itself (`uL116ST`, overhead against the horizon): under a grey lid, in fog and in dust both are one colour and nothing changes. **[G]** from photographs of ridges on the islands; no figure for haze there was found.
- **Evening mist from a height (1 Jan 2027).** The ground mist of 014 is a layer a few metres thick at the village's height. Seen from above it was reckoned over the whole line of sight down to the sea, so at sundown shore and water lay under an orange soup. Now only the part of the line that runs in the layer counts (`pl`). It also counted everything lower than the village as deep in the mist, so the whole shore drowned every evening and morning; from 1 m to 9 m below the layer's foot it now thins to a sixth, as the breeze off the sea would do it [G]. Seen from the beach it hangs as a band along the slope.
- **The sea from a height (1 Jan 2027).** The floor sheet of the open sea (038 `seaFloor`) shows its colour only under water or within 45 m; elsewhere it gives its depth alone. Shelf and wind shelter run out 30 m before the island's square border (055zzzzz2 `out16`), so teal goes over into deep blue as at a real drop-off.
- **The sea mirrors only what stands behind it (1 Jan 2027).** The mirror picture's fourth number is how far off a thing stands (leaves 055zzzzz5, ground 038; 1 for the sky). Water farther away than the thing leaves it out (055zzzzz2): the open sea was full of dark specks of the
  tree that stood on the beach in front of it. Whoever adds a new shader that is drawn in the mirror picture should write `uL116Rf>.5 ? min(.996, distance/255.) : 1.` as its alpha; without it the thing counts as far away, which is how it was before.
- **Under plants.** Crowns and bushes keep some sky off the ground below them, and green light comes through the leaves (docs/PLANTS.md, "Light, shadow, weight and water").

## What it costs

Two or three extra texture reads for each pixel, one texture of the island (320 by 328), no pass over the screen and no second shadow map. The old top-down shadow
picture is no longer rebuilt while this light is on. Phones on Performance get two fires with shadows, others four. Nothing here has been tried on a real phone.

**28 Dec 2026 (1.14.35).** Three things on the performance page touch this light:
- The tables for far shade and open sky are made a little in every picture instead of all at once every six seconds, and only rows whose ground changed are looked at again.
- Near water, on computers, the sharp shadow map lost its reach picture by picture (44 m to 10 cm within a minute), because each mirrored picture of the water shortened it and never gave it
  back. It keeps its 44 m now (`039`; `PART=reach node tests/true-light.cjs`).
- A fire's clock only goes forward (`055zzj`), and a lamp whose numbers are none never reaches a shader (`031`): it made black light for everything near it.

## The light where you stand (28 Dec 2026, ONELIGHT16, 1.14.48)
Jessie, 24 Dec 2026: *"for some reason, the hands are like black"*. `source/main/055zzzzzzzj-one-light.js`, off with `HH.oneLight16.on = false`.

**What was wrong.** How much daylight reaches somebody was asked of the one square of ground they stand on: all of it, .62 under leaves, nothing at all under anything solid. The earth roof of a round
house hangs a step out over the ground. So along the wall, behind the house and in its doorway the hand and what it held went black, a step from grass in full sun. The sleeve was drawn with a light of
its own, noon at any hour and in any cave, so it shone beside the black hand. People who came to a door went dark at one step, and stood in a room as black shapes.

**What real light does**
- **[S, geometry]** Whoever stands at the foot of a long wall sees half of the sky; the other half is wall. No source with that number was found on 28 Dec, it follows from the shape alone.
- **[S, summary]** How much day a room gets is counted as a share of what falls outdoors under a clouded sky. Under 2 of a hundred a room looks dim
  ([Daylight factor](https://www.wikipedia.org/wiki/Daylight_factor), after CIBSE Lighting Guide 10; [VELUX](https://www.velux.com/deic/daylight/daylight-calculations-and-measurements)).
  A house with one door and a smoke hole lies under that.
- **[S, summary]** By moonlight red is gone and shades of grey are left ([NASA, *Strange Moonlight*](https://phys.org/news78681683.html);
  [Purkinje effect](https://en.wikipedia.org/wiki/Purkinje_effect)). Nothing is painted blue.
- **[G]** An eye takes less light as about its square root, the rule the rooms were set by. Half the sky and the lit ground come to two thirds.
- "Summary" means that only a search summary could be read from here.

**What the game does now.** One question, `HH.oneLight16.at(x, y, z)`, for the hands, what they hold, the sleeve and everybody who walks the island:
- by a round house it goes by how far under the roof a place lies, down to two thirds at the wall;
- in a round room it is what the door lets in there, with the warmth the clay sends back of the fire;
- under any other roof or rock it goes by how much of the ground round it is covered: nothing left deep in a cave, half at its mouth;
- under leaves as before, but over the width of a square and .8 m of height;
- the sun itself is traced to the hand separately, so shade and sun stay apart. It counts only as far as open sky reaches her, all of it from a third of the sky on: deep in a cave the line to the sun
  sometimes finds a way out, but the rock isn't lit by it there, and the hand shone (`HH.oneLight16.sun`);
- The eye that opens in the dark opens for the hands too, and by night hand and pole are grey-brown like everything else.

| Measured **[M]** | Before | Now |
|---|---|---|
| Walks of 3 m, 4,000 at random, in which the light on a person jumps by more than a twentieth | 1,157 | 24 |
| Largest jump within 5 cm on the way to a round house and in | all of it | .02 |
| Cost for one person | .1 millionth of a second | about 1 |

**Gap:** a house built by the player has corners, and its light is as coarse as its squares (.2 in 5 cm at the worst place found).

## Two mistakes in who gets the shade (1 Jan 2027, work sheet row 99)
- **People on the old body stood in full sun in every shade, from 24 Dec 2026 on.** The shade is written into every shader whose last line is `gl_Position=uVP*...` (`031`). That day the old body got a condition in front of it, to
  put away the parts that are covered, so the line no longer fitted and nobody noticed: a dead man shone at a cave mouth. `031` now reads past such a condition. **Whoever changes the line that sets `gl_Position` looks at the thing
  once in the shade of a cliff by day.**
- **A dark band with black patches, eight metres wide, lay on the sea along the whole south edge.** The table of the shade ends at the island's last row, and the rows of the fires lie right under it; the sea beyond the edge read those.
  The reading now stops at the island's last row (`L116ZE`).

## The clouds (31 Dec 2026)
Until today the sky had twenty-two smooth lenses about sixty metres up, just over the pines, and scraps of the cloud sea (039) that showed as three or four stripes from below.

**What the real ones do**
- The trade wind's cumulus stands between about 500 and 2000 m; the inversion holds its top down **[S]** ([Trade wind cumulus](https://en.wikipedia.org/wiki/Trade_wind_cumulus_cloud)).
- That inversion lies at about 1300 m on average over the Canary Islands, and the sea of cloud under it lies against the northern coasts **[S]** ([site study for the Teide observatory](https://arxiv.org/pdf/1307.4989)).
- Foot and top of that layer have come down in recent years **[S]** ([ULL, 2025](https://www.ull.es/portal/noticias/en/2025/11/11/un-estudio-de-la-ull-evidencia-el-descenso-del-mar-de-nubes-en-la-macaronesia-central-por-el-cambio-global/)). For the 1400s we therefore keep the older height **[G]**.
- How much of the sky they cover month by month: no source found yet. The amounts in the game are **[G]**: about six tenths of the clouds stand in a trade wind, a quarter in still air, nearly none at the height of a calima, all of them at a front.

**How they are made.** `tools/sky/bake-clouds.py` grows eight clouds in three dimensions (bubbles on bubbles, a flat foot, skin pushed about by noise), lets light into each along six sides and looks through it once. The
picture (`game/images/sky/clouds.jpg`, 390 KB; half size on phones, 150 KB) holds, per cloud: light from the right, the left, above, in front, behind, and how solid it is. The shader weighs these by where the sun stands. So one picture
does for noon, for a low sun, for a bright rim against the light and for the moon. `055zzzzzzzzk7-clouds.js` sets sixty of them out, one to thirty kilometres off, feet at a thousand metres.

**Under a closed sky (1 Jan 2027).** When the top of the sky has lost its blue (grey weather, rain, storm) no sun falls on what drifts below it: the clouds are grey and darker than the lid. The cloud atlas of the World Meteorological Organization calls them *pannus*: ragged shreds under rain cloud, dark or grey against the lighter grey of the cloud base above **[S\*]** ([pannus](https://cloudatlas.wmo.int/en/clouds-accessory-pannus.html), [nimbostratus](https://cloudatlas.wmo.int/en/clouds-genera-nimbostratus.html); read as extracts in a search, not the pages themselves). How dark here is **[G]**. In the studio the weather of a shot lasts one picture, so the clouds take their amount at once there; in the game they gather and go by the minute. A cloud that is forming is whole, small and faint; until then only its thickest specks stood in the sky, as smears high up.

**Cost.** One draw, no new objects in a frame. Test: `tests/clouds.cjs`.

**Not done.** Nothing stands straight overhead (a side view cannot be seen from below). Their shadows on the land are 039's and do not yet belong to the clouds one sees.

- **The cloud of the heights from below (1 Jan 2027).** The cloud sea (FOG119, 039 and 055zzl) is a few flat sheets. Somebody on the shore looked up at them from underneath, and a scrap of it stood in the sky as white brush strokes, in a storm as well. From below it now shows where it lies within some fifteen metres of the ground it hangs on, or where it is a closed lid **[G]**. Before you blame a sky, switch its drawers off one at a time: `HH.clouds16.on`, `FOG119.on`, `S.clouds`.
