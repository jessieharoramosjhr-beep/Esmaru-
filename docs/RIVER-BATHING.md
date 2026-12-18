# River bathing and natural body motion

**Maintenance — [Art Brief](briefs/current/ART-BRIEF.md), [Gameplay Brief](briefs/current/GAMEPLAY-BRIEF.md).** Keep motion source, pose derivation, actual water/contact behavior and test evidence together. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

The supplied 29.952-second PS5 reference supplies the visible scrub rhythm and upper-body coordination. The game's river scene uses its own character, river, lighting and period bathing wrap. The art target is the reference brief's **painted realism, muted earth colours, real weight and wear**. This is a pass within Esmaru's renderer, not a claim to match the reference game's asset or rendering quality.

## Play

While standing in water with the head above it, choose **Bathe in the river**. Xbox standard mapping:

| Input | Action |
| --- | --- |
| Hold RT | Scrub |
| Left stick | Move the scrubbing contact |
| Tap B | Leave in the bathing wrap |
| Hold B, 0.7 seconds | Leave and dress |
| Menu | Pause |

Space and WASD also scrub/move; tap or hold Q to leave/dress. The four bottom-right controls support touch. The washing camera and studio preview show only the back. Preview: `/index.html?charlab&bath`.

Six body areas need coverage. Holding the scrub in one place does not complete a bath. Leaving early retains blood/remains. Completing coverage calls the existing full water wash and clears persistent evidence. Bagging or cooking portions never clears it. Clothes and first-person sleeves/hands use the same dirt/blood state: work, off-road travel, combat and handling remains leave visible stains. Full washing immediately clears both the clothing materials and fallback sleeve colors. Wading and wardrobe changes do not erase the persistent residue. Basins/wells retain their existing partial-wash behavior. Existing full tubs/steam washes also count.

The world continues during a bath; damage interrupts it. Leaving without dressing persists the wrap across saves. Dressing restores the previous outfit; later wardrobe choices take precedence. Motion and scene state are transient.

After four game days without a full bath, dirt/odor reaches the existing noticeable-smell range. NPCs use the player's existing **disgust** capture (`CAPF.disgust`, IMG_2405), rather than a new invented expression. Repeated daily baths trigger Castilian vanity/lust gossip; other language groups appreciate a clean player. These are fictional social responses. Visible blood/remains separately provoke remembered fear and a run home, using the existing frightened capture and navigation.

## Capture and body deformation

`build-bath-take.py` retargets two visible upper-body windows: 0.8–8.8 seconds (121 samples) and 17–24 seconds (106 samples). The rear-view crop was sampled at approximately 15 Hz. Tracking returned a pose on 153/449 samples and 306 usable arm observations. Hidden wrists, fingers, feet and skin motion were not measured. Missing data uses bounded interpolation/rest; it is not full anatomical or muscle capture.

The captured elbow direction guides a two-link contact solve using each character's actual arm lengths and torso depth. This authors the unseen hand contact, clamps reach and biases elbows clear of the ribs. The other hand braces at a separate contact. Torso/head motion retains the reference. Exponential input easing, upper/lower motion blending and a 450 ms loop overlap avoid abrupt stops and seams.

The body's existing MakeHuman shape and skeleton measurements supply height, shoulder width, torso and limb lengths. Saved body choices remain intact. The extended rig previously discarded the original shoulder/elbow/hip skin blends; it now preserves those weights. Forearm and wrist transitions meet the preceding bone continuously, fixing visible gaps during bends. These rig fixes also benefit other character poses.

The close bath actor uses full mesh detail while surrounding actors retain phone budgets. Wet skin receives restrained darkening/highlights, small pose-dependent fold correction and shading, and the existing world lighting/shadow pass. Wetness resets on every actor draw and dries afterward. This is authored shading and skinning, not simulated skin layers, measured muscle activation or a full fluid simulation. The existing hand topology/mitten rig still limits close-up fidelity.

## Verification

`tests/river-bath.cjs` uses Chromium WebGL and a simulated standard Xbox Gamepad API device. It checks RT/left-stick/B, incomplete versus full washing, evidence retention, daily/four-day timing, the existing disgust capture, loop continuity, body-relative hand contact, wrist-weight continuity and per-actor wetness isolation. `tests/pale-performance.cjs` checks the feeding/cooking/provenance loop and the body/face/phone renderer. `tests/river-world.cjs` starts First Light, enters actual shallow water, checks the back camera stays above the surface, renders the scene and verifies outfit restoration. No physical Xbox controller or Apple GPU is attached to this environment; those devices are not certified by these checks.

Raw video, tracking landmarks and tracking models remain outside the repository. Build with `ESBUILD=/path/to/esbuild python build.py`; run `node tests/river-bath.cjs` with Playwright and Chromium installed.
