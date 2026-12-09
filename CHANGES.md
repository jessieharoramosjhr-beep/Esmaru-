# Unreleased — Time caves (easter egg, part 1)

- **Eight time caves.** Each island has eight caves cut into its cliffs at fixed places for its seed. If the island has too few cliffs, a small basalt knoll is raised on open ground and the cave is cut into that. No cave sits in the founding vale, and trees in a cave's way are cleared. Inside, rough basalt bulges from the walls and roof, with drips. Near a cave, fog thickens, a pale mist drifts at the edges of sight, and a faint hum comes up. Walk deep inside and the cave gives a six second vision, usually of the spot you stand on, sometimes of somewhere else on the island. Then it hands you back where you were. Once the vision has shown, it will not show again until you leave the cave and come back.
- **Three times.** *Now (2026):* the modern city from the reference photographs of Canary cities, with slab towers with balcony bands, the twin grey towers, the round tower with its blue crown, seafront hotels, beach umbrellas, palms, roads, cars, buses, people with phones and suitcases, a turning crane and a plane. The buildings carry the vision's own sun: lit and shaded faces, dark undersides on balconies and rings, glass that reflects the sky, framed windows with sills and mullions, and shopfronts with doors, sign bands and striped awnings that shade the glass. The sea runs out to a hazy horizon. At night windows light up at random, shopfronts glow and street lamps throw warm pools on the ground. *Two million years ago:* pine and laurel woods, dragon trees, a giant tortoise and a giant lizard, and a smoking volcanic cone. *Far future:* you are swimming in open sea with the island gone, among dolphins, a whale and shearwaters.
- **A vision is its own place.** The island's sun shadows, night dread fog and sea-fog weather stay out of it, so a vision is never drowned by the weather you left behind.
- **Story and mechanics unchanged.** Visions do not change the story, inventory or time. The count of visions seen is saved (`timeCaves112`); old saves load unchanged.

# 1.12.1 — Animal life, sounds and building shifts together (build `esmaru-1.12.1-202612081338`)

One release holding three lines of work that had been apart: the 1.12 recorded sounds, the 1.11.2 building shifts and plant life from `main`, and animal life 1.11 with its fixes.

- **Animal life:** ship cats, ship rats and rabbits arriving by era; real sizes, ages and families; island balance; pets and the four strays redrawn; staged skinning by each animal's real method, and what the carcass is used for.
- **Fixes:** sleeping on a controller reaches the morning instead of dropping to a menu. Castilian houses no longer get a second, old roof and empty window frames. Stone walls, terraces and ruins are drawn as rubble with ragged tops and broken ends instead of blocks. Path junctions and bends are drawn smooth, and a walked path carries straight on from the end of an old one.
- **One closing file:** the main script now closes in `source/main/056-close-and-service-worker.js`, loaded last, so plant life, recorded effects and animal life all run inside the game.
- **Installed copies update:** the cache name is `esmaru-v1.12.1-202612081338`.

# 1.12.0 — Recorded effects and menu feedback

- Add 50 researched, locally bundled recordings (102 slices, about 1.28 MB) for wildlife, movement, water, insects, material/weapon contact and menus. Individual source descriptions, licenses and historical limits are in `docs/AUDIO-RESEARCH.md` and `game/audio/sfx/MANIFEST.json`.
- Connect nearby cats, dogs, pigs, hens, donkeys and vocal wildlife to positioned audio. Rabbit movement and rat feeding have state/distance checks; nocturnal species stay time-gated. Unsupported/extinct exact voices are not invented.
- Terrain selects grass, stone, timber, sand, gravel/picón, mud, leaves and wading; quiet/crouched and sprinting contacts have different levels, with a separate grass running recording. Actual hand splashes support swim strokes; recorded sea bubbles support dives.
- Preserve weapon identity through combat events, separating soft-body, wood, pottery and metal contact. Add recorded woodworking, stone impacts and weapon swishes.
- Add separate quiet focus and selection sounds for pointer, keyboard and controller menus; deduplicate global/local click handlers. Respect master mute and work on the paused/title menus.
- Add two-at-a-time loading and a 12 MiB decoded-sample LRU; retain immediate existing fallbacks while samples load. No delayed replay of world actions. Precache the compact effects for offline play and update the PWA build tag.
- Restore readable soundscape source under `source/soundtrack/`, built by `build.py`; reproducible asset cuts and checksums live in `tools/`. Sound credits and research are linked from Sound balance in Settings.

# Esmaru changes

## 1.11.2 · Building shifts (build `esmaru-1.11.2-202612080422`)

- **Building shifts: with a crew, the crew supplies the materials.** On any building site (not only homes), in every survival world (all story modes, and Empty Sandbox with Creative off), Y offers a shift panel. An eight-hour shift fast-forwards the real world simulation the way sleeping does. Your hired crew works the shift with you at any hour: crew members far across the island meet you at the site, everyone walks out to fell trees or cut stone, and they haul it back and build. Each haul brings enough to keep pace with the shift's work, so a crew shift never needs materials from your bag. Felled trees and quarry pits stay in the world. While you work, villagers walking past no longer accuse you of following them or take offence at being stared at, and a scuffle between two villagers nearby no longer stops your shift; anyone actually fighting you, or any damage you take, still does. If there are no trees or stone within reach, the end-of-shift message says so. Outside your shifts the crew keeps its usual hours (6:30 to 18:00). Helping in normal time, or building by yourself, still uses real materials. Homes keep their one-game-day rule. Creative is unchanged.

## 1.11.0 · Plants (build `esmaru-1.11.0-202612072032`)

- **Each island plant moves like itself.** Dragon tree and cardón stay stiff. Pine needles and palm fronds take the gust. Laurel leaves flutter. Heath, rush and wheat whip. The bend is in the existing instanced shader, and it follows the wind and storms the game already has. People and animals still push through the low plants.
- **The woods sow themselves.** Pine on the wind, laurel and dragon and palm and sabina and fig by birds, cardón and tabaiba by bursting capsules, heath and tajinaste by dust, bracken by a short rhizome, darnel from the wheat. Seedlings are small at first and grow over game years. They will not take roads, buildings, fields, or ground you have cleared. Goats eat the palatable seedlings; a goat shut in the pen does not. Old saves have no `plantLife11` field and load unchanged.
- **Nothing from after 1492.** Prickly pear, agave, tree tobacco, fountain grass and eucalyptus are not in the game. Notes and sources: `docs/PLANTS.md`, `docs/INVASIVES.md`.
- **Installed copies update.** Cache name is `esmaru-v1.11.0-202612072032`.

## 1.10.2 · Faster start (build tag `esmaru-1.10.2-…`)

- **First visit uses about 40% less data.** Measured on a fresh browser: the server sent 14.8 MB before, 8.6 MB now. The offline install used to download the two biggest game files a second time (`cache: 'reload'`); it now reuses the copies the page just downloaded and only re-checks everything else.
- **Faster to the title screen.** The 13 opening-story pictures (780 KB) now download just after the title screen appears instead of competing with the game files during startup (title needs 5.5 MB instead of 6.3 MB). If First Light is started immediately, they start downloading straight away.
- **Installed copies now update.** The offline copy only refreshes when the build tag changes, so the earlier loading-screen change never reached home-screen installs. `python build.py --release 1.10.2` now stamps a new tag everywhere; do this for every published change.
- **Removed 53 KB of code that could never run.** 55 functions had been completely rewritten later in the file without the rewrite ever calling the earlier version. Each was removed only after three checks agreed: code analysis showed nothing could reach it; a recording of the game running all five modes showed it never ran; and its final rewrite always takes effect at load. Each emptied function keeps a one-line note saying where the working version lives. Kept on purpose: `toast`, `panel70` and four others whose early versions do run during loading, nine whose rewrites only happen in some situations (mostly sound fallbacks), and nine that other code holds on to.
- **One-command test:** `node tests/smoke.cjs` starts the game in a real browser in all five modes and fails on any error.

- **Loading screen.** While the game downloads (about 6 MB on a first visit), players see one of four new island pictures (`game/images/loading/`, chosen at random; only that one downloads) with the title and a moving bar. After 8 seconds it explains that the first visit is the slow one; after a minute it suggests reloading. It fades out when the title menu or the "can't run 3D" message appears.

## 1.10.1 · Tidy (build `esmaru-1.10.1-tidy1`)

No gameplay changes. Saves are untouched.

- **One start page.** `game/index.html` is the game. `play-esmaru-v1.html` and `play-esmaru-v110.html` are now tiny redirects to it (they were full duplicate copies). The installed-app start page is `index.html`.
- **Removed 14 old redirect pages** (`play-esmaru-v13.html` … `v191`, `play-v1204` … `v1207`). Bookmarks to those old version links will no longer open the game.
- **Smaller install on phones.** The offline cache no longer pre-downloads the soundtrack listening/research pages or the photo-face library (`vendor/face-*`, about 1 MB). The face library still loads and caches the first time someone uses "Make me from a photo".
- **Phone audio integrated.** The smaller mobile audio is in `game/audio/`; `soundtrack/recorded-manifest.js` is regenerated from `audio/music/current/manifest.json` (only hashes/encoding notes changed; same files and playlist).
- **New cache name** `esmaru-v1.10.1-tidy1`, so installed copies drop old cached files (including original-quality music) and pick up the above.

To build: `npm i -g esbuild` (or set `ESBUILD`), then `python build.py`.
