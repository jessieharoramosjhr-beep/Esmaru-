# Finding Aulinai in free play: birds, feet, the cord, and the Eagle Eye

Jessie, 28 December 2026: "Make it so that the eagle eye can help you find her dead body in the mission", then: "So not necessarily in the mission, but like in gameplay, and then the mission would start once you find the body."
Jessie, 25 December: "Signs, no marker".
Code: `source/main/055zzzzzzz2-signs-down.js` (`HH.signs16`), `055zzzzzzz-her-knot.js` (`HH.herKnot16`), and Lisuna's own Eye, `055zzzz-stalk-eye.js`.

## How it plays
1. **Lisuna's free time, from the second day.** Nothing says that anything is wrong. The whole of it can be missed.
2. **Five gulls** go round and round over one place on the shore. They can be seen from the slope without any help. They don't cry.
3. **One line of bare feet** goes from near the houses down to her. None comes back. On bare sand anybody can see it; on grass and rock only the Eye does.
4. **Her cord on a rock**, 24 to 44 m from her, beside that line. Stop at it: "My knot."
5. **The Eagle Eye** (L3 + R3, or V):
   - the gulls stand out however far away they are;
   - near the line every print shows, white like all her own people's, with a slow brightening that runs the way the feet went;
   - the cord on the rock is outlined;
   - from as far as she sees, so is somebody lying on the ground, in the shape of a person lying.
   - The first time she stands over the feet with the Eye open she knows whose they are: "Aulinai's feet."
6. **The mission starts when she sees her** (within 24 m, with a clear line), and not before. The Eye shuts by itself.

## Rules it follows
- White is family, red is an enemy (Jessie, 21 December). Aulinai is white.
- Captions are only words and small thoughts. "Aulinai's feet." is a thought; **it has no recording yet.**
- The way is a real one: the easiest walk over that island's own ground, round trees and rocks, searched once and spread over frames (6 ms at most in one step).

## Real world
- **[S, by search]** Prints in sand last hours to a few days; wind and drying take the edges first. In one set of experiments people's prints kept their fine detail 1.3 days on average ([Strehlau and others, 2026](https://eprints.bournemouth.ac.uk/41821/1/Strehlau_et_al_2026_taphonomy_footprints_estuaries.pdf); [KNAU, Earth Notes](https://www.knau.org/knau-and-arizona-news/2022-11-02/earth-notes-ephemeral-footprints)). Two days old is the edge of what can be believed. **[G]** that a tracker can still follow them over grass.
- **[S, by search]** Gulls find food by watching where other gulls gather ([ScienceAlert on the herring gull studies](https://www.sciencealert.com/you-re-not-imagining-it-seagulls-definitely-prefer-your-food)). **Gap:** no source was found for gulls circling over a body on a beach.

## Found while testing
On island 19072573 she lies under a ledge, and Lisuna could stand 2 m from her without the scene ever starting, because all of Aulinai had to be in view. Now any part of her is enough within 11 m, and within 4 m nothing hides her (`finds()` in `055zzzzzze`).

## Not built
- The gulls coming down again a little way off while she kneels there, and working at a corner of the cape afterwards (script, L04).
- The same signs for Mateo, who can find her later.
- A line in the pages that teaches the Eye by this trail; it isn't mentioned anywhere on purpose.

Test: `PART=signs node tests/last-line.cjs`, played on islands 19072573 and 905357006.
