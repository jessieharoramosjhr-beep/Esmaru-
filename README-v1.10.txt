Esmaru: Those Who Come Home
Version 1.10: Neighbours and Common Ground

Extract code and audio ZIPs into the same location. They share esmaru/game/.
Serve esmaru/game over HTTP or HTTPS; open play-esmaru-v110.html.
Start a new First Light, Dark Path or Empty Sandbox world.
Current Save/Continue works. Old-world conversion is not a release target.
Browser saves are not automatically deleted.

Edit the files in source/main/ (see source/main/INDEX.md); run python build.py.
Install esbuild on PATH or set ESBUILD to its executable.
The new pure neighbourhood model is source/neighbourhood-stories.js.
Run node check-assemblies.cjs for its model checks.
No frozen main-source base or duplicate override bundle is needed.

Controller: Menu pauses; hold Menu for Creative tools.
D-pad Down: Build Book; hold Down: Inventory. A selects, B leaves/cancels, Y interacts.
Neighbourhood assemblies are reached from Menu after the first settlement chapter
or ordinary Survival. Creative pauses their decisions and deadlines.

Source commit: 3041d88fa3b7ddd22b2313cbc8c302f016111f9c
Main JS SHA256: c2d648587d6094482f6157b9301c084b03c15f7a0ac142510b360fc9aaa2c092
All 101 current recordings plus the complete existing ambience/audio collection
are in the separate audio ZIP; every audio byte is unchanged in this pass.

Briefs and screenshots are in the separate briefs ZIP, not the code ZIP.
See HANDOFF-Esmaru-v1.10.md and validation/ for checks and limits.
Testing uses real Chromium WebGL with a simulated Xbox controller, not physical
iPhone 13, Safari, Chromebook or controller certification.


ARCHIVE / maintenance: This is the 1.10 package README, not the current story. Start at README.md and docs/INDEX.md for the living briefs. Keep this historical release record intact; new release instructions go in current development and a dated handoff.
