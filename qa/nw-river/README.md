# Studio checks, island 905357006

The fixed cameras are in shots/. Studio opens on the title island, before story updates seed the crossings. Run the normal placement once before either set.

    node tools/photo/shoot.cjs --open 8920
    node tools/photo/shoot.cjs --to 8920 --ev 'st116Fords(); ST116.rec.fords'
    node tools/photo/shoot.cjs --to 8920 qa/nw-river/shots/{ford,head,mouth}.json -w 420 -n 1 -o /tmp/river
    node tools/photo/shoot.cjs --close 8920

The registration point for the cameras is y 18. Compare each shot at the same hour. The additional bend and crossing views check the route between the headwall and the coast.

| View | Before | After |
|---|---|---|
| Ford near 109,77 | ![Stacked props](before/ford.jpg) | ![Worn basalt](after/ford.jpg) |
| Headwall | ![Headwall before](before/head.jpg) | ![Spray plants](after/head.jpg) |
| Lower reach | ![Mouth before](before/mouth.jpg) | ![Waterline gravel and rush](after/mouth.jpg) |

Recorded on software WebGL. Same camera and hour, single exposures at 420 px before and 540 px after. Quality 0, reduced effects. Running waves and the build state of distant trees vary. Let the terrain load before judging a shot. For the stick test use `node tools/photo/shoot.cjs --to 8920 --page tests/nw-river-pad.cjs` after setting the fords. Results are in pad.json and crossings.json.
