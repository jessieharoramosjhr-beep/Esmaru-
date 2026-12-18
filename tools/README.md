# Recorded sound assets

`audio-sources.json` is the reviewed specification: original URLs, original SHA-256 values, author/license evidence, individual research decisions, cuts, filters and cue bindings. Do not silently replace a source when its checksum changes. Review its recording description, material/species fit and license first.

Rebuild the compact local MP3s and runtime catalog with:

```sh
python tools/build-sfx.py --raw-dir /path/to/source-cache
ESBUILD=/path/to/esbuild python build.py
CHROMIUM_PATH=/usr/bin/chromium node tests/audio.cjs
```

Use a user-owned source cache outside the repository; original recordings are not shipped. Some originals are MP3/preview exports; these are not represented as lossless masters. `build-sfx.py` pins the reviewed source bytes and cuts and writes per-file SHA-256 values in the shipped manifest.

`docs/AUDIO-RESEARCH.md` and the in-game Sound credits and research page explain living-species/material analogues and gaps. Keep those prose notes in step with source changes. The credits page can play the complete sprite for review; gameplay selects one listed slice and applies its scene's gain/position.

Source licenses remain attached to each adapted audio file. CC BY-SA recordings keep their original license version and attribution; the manifest and credits include links and the changes made. CC0 and public-domain sources are distinguished.

For an installed PWA release, run `build.py --release VERSION` and keep the explicit `EFFECTS` precache list in `game/sw.js` synchronized with the audio manifest. The test checks every expected cached file and a network-offline sample fetch.


## Other tooling and maintenance

This older audio-focused README remains the source for audio rebuild instructions. For other generators, see [tool catalog](../docs/catalog/tools.md) and the [language tools](keilan/README.md). Keep input/output paths and provenance, command, parameters and tests documented; generated outputs must be regenerated rather than edited by hand.

Run `python3 tools/check-docs.py` after staging changes to documentation or tracked paths. This read-only checker verifies catalog coverage, counts, maintenance notes and the current navigation links.
