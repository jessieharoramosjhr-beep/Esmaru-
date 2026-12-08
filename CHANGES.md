# 1.12.4 — The heir's island is eighteen years on, and the controller reaches it (build `esmaru-1.12.4-202612081807`)

- **The Dark Path heir no longer starts at the landing.** Eighteen years on, the shore cargo still waited to be unloaded and first contact still watched from the trees. Every heir start (the Dark Path, A Life on the Island and First Light) now saves with the landing, first contact and the place at the fire lived, and loads that once, before the founder's fever and the handover. Worlds already in the heir's time pick it up the next time they are saved and loaded.
- **The heir questions work with a controller.** The panel sat above the title screen, so the d-pad kept moving through the title buttons underneath it. It now takes the d-pad and A like any menu. Checked with a controller through the whole start: title, every question, the years panels, the succession film (A skips it), Toma's question, then walking with the left stick.
- **Save points are in the pause menu again.** The pause menu Start and Escape open now is the newer hub, and the save points button had only been added to the old pause panel. It is in the hub now and opens the list of save points.
- The heir start could run twice when the save store was busy: the store's wait for writes now gives up after a few seconds (reads come from memory, so loading in the same page never needed it).
- **Installed copies update:** the cache name is `esmaru-v1.12.4-202612081807`.

# 1.12.3 — The Heir’s Time after First Light (build `esmaru-1.12.3-202612081559`)

- **The Heir’s Time can follow First Light.** Starting The Heir’s Time now asks first which story came before. The Dark Path start is unchanged. After First Light, you choose what became of the terms with the Keilan (they held, or they wore thin), what was spoken in the town, and who the heir is. The founder’s first chapters are set as lived (the landing, first contact, the first account and the place at the fire), the founder dies of the coast fever, and First Light’s own handover runs: eighteen years, the ships, the burials, and you play as the child. The years panel tells what the terms and the tongues came to, and how the Keilan regard you follows from it.
- The years panel names the child who was still at the breast, instead of always saying “his daughter”.
- Building in an heir’s world no longer brings the First Light “unasked ground” scene meant for the first days.
- Save points and world saves made in The Heir’s Time are named “The Heir’s Time”, whichever story came before.
- **Installed copies update:** the cache name is `esmaru-v1.12.3-202612081559`.

# 1.12.2 — Crews that build, First Light that remembers, save points (build `esmaru-1.12.2-202612081535`)

- **Crews build.** A hired crew now really builds, at normal time and through the night, until the building is finished. Villagers who have to walk a long way to a site no longer give up when the path is long: they walk it in stages. Villagers busy with the story (the landing company, a guide or a scout) are not hired away from it.
- **First Light remembers what you do before you ask.** If you start building on the shore before you have met the Originals, or before the housing talks have begun, an Original comes to ask what you are doing. You can stop, offer bread, or carry on. Each choice changes how they stand with you, whether their people will work on your crews, and what is said when you do meet. Drawing water from a well in their village before you have spoken to anyone is noticed: by a witness on the spot, or the next day. Amends can be made with bread.
- **More room for saves.** Big saves and pictures now live in the browser's larger store (IndexedDB), compressed, instead of the small one. Existing saves move over on their own. The worlds screen shows how much space is used and can back every world up to a file and restore it.
- **Save points.** Every save by hand keeps a save point: the whole game at that moment, with a picture of it. The worlds screen and the pause menu list them, and choosing one takes you back to that moment (where you were is kept as a save point first). There are 15 save points across all worlds; when they are all used, saving asks you to overwrite one, delete one, or not keep a point this time. Save points and world saves are named after the story chapter you are in (First Light · A place at the fire, The Dark Path · …, The Heir’s Time, A Life on the Island) or, with no story, after the mode.
- **Killing someone no longer overloads the game.** The heavy minute after a death drew a full-screen SVG blood filter and a CSS filter over the 3D canvas every frame for a minute, which could run phones out of graphics memory and reload the page. The colour now drains inside the renderer, and the blood is drawn once as a picture. It looks the same. Only one decoded music track is kept in memory.
- **Installed copies update:** the cache name is `esmaru-v1.12.2-202612081535`.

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
