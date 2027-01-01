# North-west river · row 101
**Review on [PR 20](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/20)** · gameplay/northwest-river integrates e2652128. [Before and after views](../qa/nw-river/README.md). [Second survey and controller route](../qa/nw-river/walk/README.md). Row 100 now belongs to the village tube. No release tag or main push.

2026-12-31 23:04 UTC · Reconciled with c489c4c. Row 99 now belongs to parts 9 and 10. Studio launch retried with acorn and system Chromium. Checking fords and the river head against the spring and shore passes next.

## Comparison and choices

Row 96's spring uses a supported surface, damp stone, spray vegetation and audible feedback. Row 97 checks roots against sloping ground and colour against neighbouring materials. Use the same instanced drawing, local light, actual ground samples and played tests here. See [research](research/NW-RIVER.md). In 030, the ford has box parts (also interpreted by the generic carpentry pass), a flat central support and support even at bare corners. Deep water takes the player and shallow water remains for washing. Keep that distinction.

Frame questions 1–10, before implementation. Use the existing incremental prop builder for three reusable ford shapes. Limit nearby scatter to the stream, gate it on terrain changes and camera distance, reuse buffers, and keep ordinary movement free of new allocations. No graphics readback, shared clock changes or render-time physics. Stable placement in reflection and on pause. Measure support and placement cost and inspect matched shots before review.

2026-12-31 23:06 UTC · Reviewed 96 and 97, recorded sources for wet rock and maidenhair. Found square support beyond visible ford rims. Studio loading for baseline. Next verify the actual prop heights, then share one profile between drawing and support.

2026-12-31 23:10 UTC · Studio loaded on 905357006. st116Fords produced 3, 10, 5 and 10 stones at 135/135, 121/120, 110/103 and 109/77. Capturing baseline. Shared mesh and support draft syntax checked outside live source. Next inspect first shot and exercise the new surfaces.

2026-12-31 23:14 UTC · Four brief leads added. First full-size capture stalled and was stopped, smaller Studio retry loading. In isolated draft tests the rim gap failed at 5.6 cm. Reduced upper roughness, now 3.1 cm worst with real hash. All three meshes finite, moveBody crossed flat trial bed 400 steps. Next compare in-game shots and integrate the tested draft.

2026-12-31 23:18 UTC · River source and bundle built and checked in a separate build directory while Studio holds the unchanged island for comparison. Mesh, foot rig, moveBody and two spline tests passed. First photo shows tiered stones but missing bank chunks. Waiting for the head and mouth, then verify the new profile in Studio and sync checkout.

## First in-game results · 4319ce8

Studio on the title island seeded with st116Fords, clear at 14 h. The two fresh 420 px baseline views needed a second exposure after terrain chunks loaded. All 28 prop centres matched terrainSupport111. The ten-stone crossing at 109,77 passed 432 body solver steps with the virtual Xbox stick axes in both directions (tests/nw-river-pad.cjs, Studio --page). This checks deadzone and physics directly, outside the story input loop. No page, photo or carpentry error. 10,000 point queries took 5.9 ms in one run. [Pad](../qa/nw-river/pad.json) · [Support](../qa/nw-river/support.json).

Look again at the rock. In the first version the shoulders looked cylindrical and two colours selected a non-rock material. At the downstream ford the bed is as low as y 14.4. Extend the stone below that bed. The first wider skirt folded under the rim (max difference 27 cm), corrected by keeping its radius beyond the crown. The foot surface is unchanged.

2026-12-31 23:22 UTC · Studio at 4319ce8 passed all 28 centres and a 432-step Xbox axes trial both ways. Matched baseline saved. Reviewing flared stone bases and mineral shading, then checking bank visibility and the waterfall.

## Result · 31 December

030 uses the existing prop grid. 055zzzzzzzzv supplies a worn profile, textured rock to below the bed, matching foot placement, step sound, local wet gravel, seasonally tinted rushes that yield under a leg and hanging maidenhair. The first cliff-only sampling found zero suitable roots. The arch ends just short of the fall. Check the cave's own lit vertices and the sloped ground beside the spray separately. On 905357006 that gave 21 arch and 32 slope anchors. The waterfall still flows up.

The final Studio body solver check reached every stone at all four crossings in both directions with no missed centres or page errors ([evidence](../qa/nw-river/crossings.json)). The high resolution capture stalled. See QA for the reduced settings. The final source was checked with node tests/nw-river.cjs, python3 build.py and node --check game/hollow-hearth.js. The changes were tested in the loaded Studio in stages. No full story or mobile regression, cold-start playthrough, old save playthrough or visual check on the second island. Seed 136008427 was used for the spline test only.

Next review the route from dry ground to each end of each crossing under player control, inspect the thin blue gaps at the cave threshold and check the lower tube with a torch. The older entrance geometry, animals and the deep cave were not changed. Keep the project release tag and offline manifest generation for the full release checkout.

2026-12-31 23:27 UTC · **Review, part 4 released.** Reworked ford stones, footing, plants and light. All four crossings passed both ways in Studio. Build and targeted tests pass. [Views](../qa/nw-river/README.md). Next check dry approaches, cave seams and the lower tube. No main release.

Final gameplay checkpoint f9c2ba4 pushed to gameplay/northwest-river. Catalog rebuilt from the GitHub tree plus staged changes (sparse checkout). No other place claimed.

2027-01-01 01:56 UTC · Part 4 claimed. First pass f9c2ba4. Rechecking plants and animals against evidence for 1495. Studio opening for a fixed walk and close-ups, including the time cave and the lower tube. Row 100 owns the shared tube and dead, 99 the Pale. Integrate main after the survey.

2027-01-01 01:59 UTC · Second survey. Fifteen cameras for the head, cave, fords, coast and tube. Native plant and animal sources in research/NW-RIVER.md. Next inspect placement and walk.

### Survey at eye level, in order of impact
1. The middle valley at 108,92 and 109,77 has a near-continuous exposed two-metre cut. Keep crossings and travel corridors, feather the edge with young sao and roots. The first Xbox survey aimed in a straight line from independently grounded starts on both sides. 45 of 60 legs finished within 60 cm, several collided with the steep cut or vegetation. Treat them as obstacles and check a route around them.
2. Head at 131.5,139.5. Sky below the floor, up the jambs and through the crown. A bright horizontal band encircles the smooth interior. Keep the passage 19 m above datum. Both directions worked. Close the rock, break up the band, darken the wet foot and inspect the ferns.
3. Lower tube, spring at 145,138 to 121,120. The walking floor is lower than the supplied centreline. Recheck where the tube descends. Use shallow roof roots only if there is a source above.

2027-01-01 02:04 UTC · Studio Xbox survey, 5592 movement steps in 66 separate legs. Time cave centre works both ways. Visible daylight under the sill. Ranking and follow-ups in handoff.

2027-01-01 02:08 UTC · Added period evidence for willow charcoal at La Cerera and Gallotia, matched baselines to bend 108,92. Testing a continuous basalt sill after separate stones left a slit. First willow and darter meshes in Studio only.

2027-01-01 02:12 UTC · Integrated main 5b9f9cd0 locally. Added willow switches, root fans, maidenhair, darter and wet rock. First Studio macro 16-darter. Bundle and ford tests passed. Still checking arch lighting, tube, movement and weather.

2027-01-01 02:16 UTC · Continuous controller replay passed 103.2 m from 135,129 to 85,54 in 2490 steps, dry and grounded. Mesh scale, approach, recovery, weather and terrain edit tests passed. Next address tube water and arch planting.

2027-01-01 02:20 UTC · Integrated the continuous sill, fracture shading, exposed fern pockets and lower freshwater skin. Main build and water continuity tests passed. Repeated pad test at 109,77 passed all 432 steps. Checking the inside view back out and new close views.

2027-01-01 02:24 UTC · Fixed the stretched roof quad (z139) confirmed with the matched inside and outside views. Retested the spring grid across chunks. Updated art, controller, plant and development briefs over 5b9f9cd0. Next finish the weather and outlet plates.

### What came out and what went in

| Place | Remove or avoid | Add or retain |
|---|---|---|
| Four fords | The overlapping box and rock interpretation, square walking corners and the submerged foot target | A worn, flared basalt profile shared with the surface solver. Gravel, a stone footfall and clearance round the landings |
| 131,139 | Stretched terrain across the centre, sky below the floor and a continuous bright stripe around the interior | An undercut sill, a returning arch, broken wall edges, dark chips and an acoustic change as rock comes between the ear and the fall |
| 127,139 | Plant roots hidden behind the rebuilt cliff | Fern pockets on the exposed face, divided fans on fine alternating stalks. Keep the story's climbing fall |
| 108,92 | A uniform bare cut. Avoid rows of identical trees | Irregular groups of young sao, roots and trapped fines, a contact response with recovery, and darters hunting from stems |
| 91,64 to 81,61 | Freshwater shrubs extending out to sea | The more open rush and gravel margin. The last views check that the foreground stays clear |
| 145,138 and 121,120 | The hard-sided spring sheet, blown-out lamp response, imported marine plants | Keep the shared spring water, rock and light from the tube pass on main. See the integrated views for the current treatment. No flowers or green leaves underground |

### How to verify
Use the Studio guide and the setup in [the camera folder](../qa/nw-river/README.md). Load 905357006 and run st116Fords() once when testing on the title island. Use --page with tests/nw-river-pad.cjs for the return crossing, tests/nw-river-walk.cjs for independent probes, and tests/nw-river-route.cjs for the connected replay. The latter uses the gamepad dead zone and moveBody with a 0.28 m half-width and 1.70 m height. Start 135.04,129.47, end 83.86,57.34 on 1.14.98. 47 of 60 direct bank probes reached within 0.60 m of their targets. The other 13 fell short or drifted outside tolerance. The replay found a dry route around the cut. The test is a simulated stick and movement solver, without the story camera or a physical controller.

The first lower-tube probe ran into the flooded section and ended 3.31 m from its goal. Its centreline descends to the submerged bed and is not a dry walking path. Water cell occupancy, swimming and the story triggers stay unchanged. Check a full swim on hardware. The ends of the sump and some strata still read as angular in close-up. The shared dead and the upper village tube remain with row 100. The shared placement system now exists. Leave the centre of the entrance and the ford line free.

The captures came from the open Studio on this branch with changes loaded in place. The integrated main bundle was rebuilt and syntax-checked separately. A full playthrough, physical controller, listening test and phone frame profile are outstanding. No release.

2027-01-01 18:06 UTC · All 42 screenshots captured and the offline gallery assembled. Resumed after the environment restarted. Reconcile cave changes with 1.14.98 on main and recheck.

2027-01-01 18:10 UTC · Review on branch. Integrated 1.14.98. Rechecking the shared water, light, wildlife and dry route in Studio before retiring the earlier spring treatment.


### Replay after integrating 1.14.98

[Grounded route](../qa/nw-river/walk/route-1.14.98.json) · [Lower ford](../qa/nw-river/walk/ford-1.14.98.json) · [All 66 independent probes](../qa/nw-river/walk/probes-1.14.98.json)

The terrain changed under the route. The new search found a 98.94 m walk with 2,386 grounded steps, all dry. The earlier 103.20 m route remains in route.json for comparison. The lower crossing passed all 432 steps with no stalls, loss of contact or submersion. The separate probes total 5,592 movement steps, including successful entry and exit through the time cave and four attempts along the flooded tube. Their targets are independent. They do not constitute a swim test.

2027-01-01 18:14 UTC · Replayed 98.94 m dry and the lower ford both ways on 1.14.98. Capturing the integrated cave and river with the interim spring disabled. Retire the duplicate surface after Studio closes.

2027-01-01 18:16 UTC · River pass ready for review on the work branch. The first 42 captures document the two earlier passes. The last six use 1.14.98 with the experimental spring wrapper disabled in Studio. The final bundle removes the wrapper and leaves the shared spring water, lamp and geology in place. Views 14 and 15 in the earlier gallery are historical. The shared lower tube is very dark, with a small bright patch at the edge of the spring view that still needs inspection in a full swim. The time cave is passable from both sides. No release. The wider north-west remains available.
