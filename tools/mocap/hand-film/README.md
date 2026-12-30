# A hand from a film

Reads somebody's own hand from a video, joint by joint, 30 times a second, in the measure of the game's hands. Made for the film Jessie sent on 30 Dec 2026 (their right hand, 23 seconds). **The film itself is private and is neither here nor in the game: only joint angles are.**

1. `python track.py VIDEO hand.json` finds the 21 points of the hand in every picture (MediaPipe; put `hand_landmarker.task` in `model/`).
2. `python fit.py hand.json fit.npz` lays the game's own hand (joints and turning axes of `055v-body-hands.js`) into each picture.
3. `python both.py PART OF`, then `python both.py join`: a flat picture of a hand can be read two ways; both are worked out, then the line through them that moves least.
4. `python export.py` smooths it and writes the numbers for `source/studio/06e-hands.js`. The moments where one finger moves alone were timed by eye in this film (`ALONE`): for another film, change them.
5. `python look.py OUT.jpg 10,40,90 fit2.npz VIDEO` draws the found hand over the film, to look at. Always look.

What was found, and what a hand can do: [docs/HANDS.md](../../../docs/HANDS.md), "Every joint by itself".
