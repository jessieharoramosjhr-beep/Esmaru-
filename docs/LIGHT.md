# Light: how the island is lit

Jessie, 25 December 2026: "Level up the lighting system in the game in general so we can get that hyper/photo realism". "Make sure the lighting hits all
the objects extremly well to capture the realism, the rocks, plants, homes, skin, etc". "Make sure the lighting, shadows, physics, gravity, are amazing. It
should feel like looking at recorded footage". "Make sure the fog also gets that lighting update as well". "Also the water, make sure the lighting looks
extremely photo realistic on the water".

[S] is from a source, [G] is a game choice made from it. "Summary" means only a search summary of the source could be read from here, not the source itself.

**LIGHT work branch and comparisons** · light in the shade and at night, [LIGHT-IN-SHADE.md](LIGHT-IN-SHADE.md).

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
- **Under plants.** Crowns and bushes keep some sky off the ground below them, and green light comes through the leaves (docs/PLANTS.md, "Light, shadow, weight and water").

## What it costs

Two or three extra texture reads for each pixel, one texture of the island (320 by 328), no pass over the screen and no second shadow map. The old top-down shadow
picture is no longer rebuilt while this light is on. Phones on Performance get two fires with shadows, others four. Nothing here has been tried on a real phone.

## LIGHT · Shade and night, 28 December 2026

- [S] The daylight values above put open shade near one sixth of direct sun in incident light. A camera adapts, and the reflectance of grass differs from skin. [G] Compare the same cheek across shots and check nearby grass separately. A sixfold pixel ratio is not a target.
- [S] [Endler, 1993](https://doi.org/10.2307/2937121) distinguishes blue-grey woodland shade from yellow-green forest shade. Under clouds those spectra converge. [G] Keep the open sky cool and let the canopy cut its strength. The island's sky opening does not measure the species or spectrum of leaves overhead.
- [S] [Shirley, SIGGRAPH course notes, p. 13](https://www.inf.ed.ac.uk/teaching/courses/cg/2017/c05IntroShirley.pdf#page=13) illustrates indirect colour from a neighbouring surface in the Cornell box. [G] A shaded wall can return coloured light but cannot send the same warm sun back as an exposed bank.
- [S] [Night-time lookout duty, §1.1](https://www.cambridge.org/core/journals/journal-of-navigation/article/nighttime-lookout-duty-the-role-of-ambient-light-levels-and-dark-adaptation/6EA9B79C787F32DA9978A095701CD654) describes the shift from cones to rods in low light. [G] Retain the shared night adaptation and let a nearby flame restore local colour. A firelit cheek and the unlit path need different contrast. No local measurements of Canarian moonlight or flame spectra.

### Which way the light comes from

[G] In `lsLight` the maximum for each channel previously chose between an attenuated sky and a minimum independent of cover. The lower hemisphere also received the sunlight built into `l116State().G` even when the upper hemisphere saw only a patch of sky. On a synthetic brown surface with 65% sky opening, the shader gave the underside more red than the top (60 vs 51, square-root encoded bytes before grading). Removing only ground reflection cut that 60 to 31. Removing the minimum alone left 60. With 35% sky, the top barely differed from the underside.

[G] The minimum now follows sky opening with a small residual for scattered light. In shadow, bound the lower hemisphere by a warm fraction of the available sky. Blend back to the original under direct light with the existing sun or moon visibility. This is a local estimate of nearby ground, without tracing another ray. In the same probe the underside reads 32 against 47 above. The directly lit samples were identical. The camera, world exposure, fear grade and path visibility are unchanged.

### At the hearth

[G] The material's lamp loop used its own distance and colour response, but skipped the wall and blocker tests in `l116pts`. Use the same `l116wall` and `l116stand` before adding up light colours and directions. The supper's close hand and body shadows keep precedence. The nearest two or four lights use the existing table, with no new sampler or screen pass. This adds a shadow lookup per eligible light on the affected materials. Physical phone performance remains unmeasured.

[G] `tests/light-in-shade.cjs` compiles the actual character shader and world light header with both budgets. Its five pixels represent upward and downward skin, cheek, fold and a neutral ground reference. The reference is synthetic. The test exercises the shader before camera grading and cannot certify how a whole scene looks.

[G] Camera follow-up on seed 905357006. In very deep shade the first change reduced the red cast but left the dark cheek hard to read. Keep some sky on upward-facing surfaces in shadow as the ground does in 031. The extra sky share rises from 14% to 30% at low light. In the test strip the top now reads 54 against 33 underneath and the moonlit top reads 22 against 12. The remaining shadow is important under the jaw.

### Cost of the sky table · LIGHT branch

The shade controller check on seed 905357006 matched 97.3% and 97.9% of the 1,500 sampled positions. The measured CPU time for the light update was 10.77 ms against a 6 ms limit. This includes shading the whole island when its heights change. [G] Precompute the 32 integer offsets for the horizon search, use direct indices in the interior and keep boundary checks near the edges. Compute the squared footprint of each plant and house directly. The radius and weighting are unchanged. A local comparison on 33 × 27, 320 × 320 and 320 × 328 synthetic terrains gave identical packed lighting tables. A warmed full 320 × 320 recomputation in that test took about half the original time. This is separate from the in-game frame measurement.

### Finishing a sky update on slow frames

The profile on 1.14.31 showed the world version changing between frames while the count of completed sweeps stayed at one for more than 30 frames. A refresh after six seconds could cancel a sweep and reset the sky row before the last rows were ever reached. [G] Finish the active rows and sweep, then read the latest version. Keep the first full update and six-second minimum interval. No new table or draw pass is needed. The slow-frame test in `tests/light-in-shade.cjs` changes the world every seven seconds during two consecutive updates. Before the fix the last height byte stayed at 41. It now reaches 67 and then 105 as the two snapshots finish.
