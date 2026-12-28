# Skin over bone: the starved bodies

Makes the starved and half-starved man and woman for the creator's shared body (task 81). Method, sources and what is still wrong: `docs/plans/BODY-TYPES.md`.

They run in a working folder outside the repository (`ESMARU_WORK`, with these files in `$ESMARU_WORK/st`), with Blender's `bpy`, numpy and scipy.

1. `fit_full.py` lays Jessie's sculpt (`source/characters/{man,woman}-base/*.blend`) on the game's body at its full number of points.
2. `bake.py <m|f> <starved|mid|fat> <folder of step 1> 1024` takes the flesh off (`waste.py` the legs, `overbone.py` hips, back, ribs, shoulders, arms), moves the shared body's points and bakes the relief. Do the man first: the woman's front ribs are his.
3. `half.py m f` makes the half-starved bodies: half way between `bake.py <m|f> mid` and the starved one.
4. `show.py out.jpg <m|f> <state> <views> <px> <centre,height> <0 old, 2 new>` draws it in clay.

`bones.py` and `lay.py` read the skeleton of OpenSim's Rajagopal 2016 model (`OPENSIM_MODELS`, github.com/opensim-org/opensim-models, CC BY 3.0). It is measured by only; none of it goes into the game.
