# Esmaru mission and gameplay checks

**Maintenance — [Gameplay Brief](briefs/current/GAMEPLAY-BRIEF.md), [Story Script](briefs/current/STORY-SCRIPT.md).** Record scene-design criteria, choices, action and retry behavior, tests and limits. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

These are proposed Esmaru tests [G] drawn from published reporting and playing guides. Rockstar's internal acceptance criteria are private. No unreleased game is used as evidence.

## What the sources support [S]

- In [Variety's interview with Rob Nelson and Michael Unsworth](https://variety.com/2018/gaming/features/red-dead-redemption-2-narrative-interview-1202992401/), the camp has short exchanges which acknowledge the player stopping to pay attention. The authors adjusted dialogue and sometimes scenes to keep the protagonist’s behavior consistent with earlier play.
- [Rockstar North technology director Phil Hooker, interviewed by VG247](https://www.vg247.com/2018/12/12/red-dead-redemption-2-physics-ai-euphoria-phil-hooker-interview/), describes contextual reactions, small gestures accompanying speech and the interplay of animation, AI and dialogue.
- The published walkthrough of [The First Shall Be Last](https://www.powerpyx.com/red-dead-redemption-2-the-first-shall-be-last-walkthrough/) documents a rescue moving from observation to a coordinated approach and a change in tactics as terrain narrows.
- [A Quiet Time](https://www.powerpyx.com/red-dead-redemption-2-a-quiet-time-walkthrough/) changes how the player searches for a familiar person. A meeting with someone injured earlier is optional. The outcome of escaping affects where the character wakes.

## How to test a Lisuna mission [G]

1. Give the player one personal reason to start. On the search, the pattern of a childhood walk should tell the player why the shape of a heel matters. Check the lost, bread and ordinary variants.
2. Change the action when knowledge changes. Running after a friend becomes reading a trail, listening at a gate and deciding whose confidence to break. A player who runs past the prints can still finish. A player who studies them can learn a rescue technique.
3. Test attention as an input. Compare a full listen with looking away, leaning into sight, speaking and leaving. A later witness statement should distinguish evidence from a guess. Keep the player in the same island and avoid clicks between ordinary lines.
4. Watch with sound muted. There must be enough time to read each line. Hands, gaze and body orientation should tell the player who has the bowl and who turns toward the call. Check shoulders from the side as well as behind. With headphones, turn the view around the same stationary sound source and walk away.
5. Test the companion as a person. Walking beside Asha, racing away, turning back and arriving too late must feel different. Her condition should be legible in movement, the mother's response and the memory carried forward. A mistake that can become a story should continue. Reserve hard retries for a mission becoming impossible, with a skip after three failures.
6. Check the price of the best physical outcome. Even if neither arm is bitten, Asha learns Lisuna knew the risk. Never equate saving her with earning her trust.
7. Test the whole sequence on a fresh and a resumed save. Include a generated island with water and one with steep terrain. Verify gamepad, keyboard and touch, frame stability, no hidden choices firing, no replay after a completed checkpoint, no founder corruption and no premature reveal of Aulinai. Record exceptions in LISUNA-HANDOFF.md.

## Hearing a moving source [G]

A speaker or danger has to be audible over the background. For short animal calls, turn the camera while the sound is playing and watch the source cross the listener. The call should move to the appropriate ear. Check again behind a wall, during a conversation, and beyond its range. A pack must not play the same sample in unison. The game already uses four as its limit in 054. Test saturation and reuse of the slots after completion. See tests/wild-voices.cjs for the control logic and tests/lisuna-audio.cjs for offline stereo samples.
