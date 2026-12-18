# First encounter • live handoff

Work branch gameplay/first-light-landing, starting at 6a9ae6d. Scope is the scene in the existing campaign. No changes to main.

## Sources and decisions

- [S] Jessie’s Esmaru First Encounter & Aftermath v11, sections 01–11 and the three supplied nine-frame boards. Follow the side-on line of action from the low launch through the throw and loss of the bone. The third person enters from in front of Mateo. The story switches back on victory. No name or backstory is given to this Pale One.
- [S] docs/briefs/Esmaru-v1.10-Game-Bible.docx, 18 December update, and CINEMATIC-EMOTION.md on listening and reaction holds. Preserve the quiet after the fight. Castilian is provisional. Use the script's English performance text for private speech and silent thought pending the Language Brief review. No recordings accompanied v11.
- [S] Reference Art Brief, The Pale Ones, and LISUNA.md. Use the game's turned look, Lisuna's native rig and the founder, and the same mother entity as supper. See LISUNA-DAYS.md for the existing strand discovery. Preserve what the player knows.
- [S] Gameplay and Controller Brief and the more recent body controls in 055zzz1. Physical A jumps, RT strikes, Y reaches, B crouches, LT guards and shoulders evade.
- [G] Keep an optional entry at the three-night junction while chronology is open. A selectable encounter preserves the previous path and the founder's earlier inventory. Refuge coordinates are a proposal on the generated island. The stranger closes after a watching interval. Defeating it ends the encounter without declaring a permanent death in the earlier timeline.
- [G] Hand-posed animation from the boards, as in the fold. No new historical claims or motion capture files. The code uses the existing rig, travel, story checkpoint, cinema lighting and camera. See also https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#geometry for the face morph convention used by the Lisuna rig.

Working state • integration in progress. Test and capture the controller route before shipping.

## Playable checkpoint

[S] Jessie chose the deliberate push followed by fear of what it reveals, a fight after a watchful pause, Ralena stopping short of the father's history and all three refuge beats. The two taps are established in LISUNA-DAYS.md. [G] The daughter steps toward safety before returning to push. The mother leaves a sentence hanging. Lisuna sets down the blade and gives one tap. No second tap or invented answer.

- 055zzzg-first-encounter, the 055zzz6 director hook, 055zzzb travel and stage, 055zzzc junction and 055zzz7 facial shading. Enter through the second choice at Three nights. Pending legs are ambush, paleFight, flight, homeward and escape. A advances spoken captions. English thoughts never set talk. No audio dialogue track or timing data was supplied.
- ESBUILD=/tmp/buildtools/node_modules/.bin/esbuild python3 build.py and node --check game/hollow-hearth.js passed. Node checks passed for lisuna-days, lisuna-vigil, lisuna-route, lisuna-shore, lisuna-warning, first-strand, low-run, wild-voices, lisuna-talk and lisuna-cinema.
- First controller run on seed 905357006 passed the opening through Mateo's bone pickup, combat and Lisuna's return. Inspected three captures. Found a hidden contextual prompt and weak sunset lighting. A second build adjusts those and includes the new story directions. Run node tests/first-encounter.cjs for the longer test through the final signal, still in progress.
- Open checks include additional seeds, hardware, touch, continued saves and the general regressions. Preview animation is hand posed. The brief does not fix map coordinates or the precise timeline.

## Controller pass and continuity

At a55aa00 the full Xbox fixture passed with no page errors. It drove the stick to the Castilian, jumped and struck, caught the grip, advanced the scene, picked up the bone, defeated the stranger, ran to shelter, walked home, evaded Ralena and reached the refuge. It checked the founder was restored. The six qa/lisuna/encounter-* images are sampled renders on 905357006. Run one software browser at a time. This is a fixture from the ambush save, not a test of the entire preceding campaign.

The captures exposed an outfit swap while Lisuna is active, the ground solver pulling her down during the leap, the turn lag after a cut, and a low subject at the refuge. This checkpoint corrects those issues with a founder check in 055zy, the airborne and belt flags in 031 and shot positioning in 055zzzg. Build and syntax passed. Recapture after the changes. The coat asset includes a decorative dagger. Only the separate usable prop changes hands.

Next wave requested by Jessie: grounded combat throughout the game with late shoulder sidesteps and counters. Test the extra pad inputs, refresh the relevant briefs and document the findings here. Side branch only.
