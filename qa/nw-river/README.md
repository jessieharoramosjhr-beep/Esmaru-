# Studio checks, island 905357006

The fixed cameras are in shots/. Studio opens on the title island, before story updates seed the crossings. Run the normal placement once before either set.

    node tools/photo/shoot.cjs --open 8920
    node tools/photo/shoot.cjs --to 8920 --ev 'st116Fords(); ST116.rec.fords'
    node tools/photo/shoot.cjs --to 8920 qa/nw-river/shots/{ford,head,mouth}.json -w 420 -n 1 -o /tmp/river
    node tools/photo/shoot.cjs --close 8920

The registration point for the cameras is y 18. Compare each shot at the same hour. The additional bend and crossing views check the route between the headwall and the coast.
