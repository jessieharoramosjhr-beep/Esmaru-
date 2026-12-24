# Her eyes at night: a cinematic first person (NIGHTEYES16)

Module: `source/main/055zzzzz3-night-eyes.js` (`HH.nightEyes16`). Hooks into: `055zzzb` (her first-person lens),
`055zzzzr` (her body in first person), `055zzzzz` (the crawl), `055zzzzz1` (the night's score and its dark edge) and
`055zzzzz2` (the crawl rig). Test: `tests/night-eyes.cjs`, with shots in `qa/night-eyes/`.

## What Jessie asked for (23 Dec 2026)
- "Is there any way to make it feel cinematic in first person? What do you think?"
- To the answer (a slight camera bob and breathing that follow her crawl; a narrow field of view and a soft vignette;
  short scripted head turns that pull her gaze toward something in the woods; hold back on cuts and let the music and
  sound design build the dread): "Yes. All of it."
- "I want you to research, build, and play at the same time, testing with controller."

## The rule we keep: the player never loses the pad
Half-Life 2 tells its whole story without a cutscene and never takes the camera away. [S] A BFI retrospective says
that across its 13 hours "players never have control wrested away from them"; GamesRadar says Valve "resists wresting
camera control from your hands to show you what's coming over the horizon"
([BFI](https://www.bfi.org.uk/features/half-life-2-20-years-valve-shooter),
[GamesRadar](https://www.gamesradar.com/why-half-life-2-still-greatest-fps-ever-made-10-years)).

So everything here sits on top of what the player does:
- The view's motion is a few millimetres to a few centimetres, never a turn.
- A glance is at most about 30° and lets go as soon as the right stick moves.
- Her body and the way the left stick moves her never turn with a glance.
- Reduce Motion turns all the motion off.

## What it does, and why each part
### Breath in the view
- [S] Anxiety raises the breathing rate and shortens the breath out. Masaoka and Homma (1997) found the rate rose with
  anticipatory anxiety; cited by Kato, Takahashi and Homma 2017
  ([PMC5984965](https://pmc.ncbi.nlm.nih.gov/articles/PMC5984965),
  [J Physiol Sci 2017](https://link.springer.com/doi/10.1007/s12576-017-0539-7)).
- [S] In healthy young men, higher trait anxiety went with a faster rate and a smaller breath (the same 2017 paper).
- [G] The view rises and falls with her breath: 15 breaths a minute calm, up to 34 at the height of the dread
  (`NIGHT16.dread`), about 6 mm of rise, shallower when afraid. After a hard run, 055zzzzr's blown breath takes over.

### The crawl in the view
- [S] Camera motions that follow the body's gait make moving through a scene feel real (Lécuyer et al., IEEE VR 2006).
  They can follow its state (walking, running, sprinting), its body, and the slope (Terziman, Marchal, Multon, Arnaldi
  and Lécuyer, "Personified and multistate camera motions for first-person navigation in desktop virtual reality",
  IEEE TVCG 19(4), 2013, [HAL](https://hal.archives-ouvertes.fr/hal-00823547)).
- Gap: we found no study of camera motion for crawling.
- [G] Each hand landing (the crawl rig's plants) is one stroke of 0.5 s: her weight comes down onto the hand (the view
  dips 14 mm), she pulls herself up to it (25 mm forward), and she leans toward it (12 mm and 0.012 rad). It is scaled by
  how fast she crawls (a creep is a third of a scramble).

### Held breath, her pulse, and letting go
- [S] Freezing is attentive immobility: the body goes still to avoid being seen, and the heart slows (Roelofs et al.
  2010, already in docs/NIGHT-SCORE.md; [review](https://pmc.ncbi.nlm.nih.gov/articles/PMC5332864)).
- Game: in Alien: Isolation you hold your breath as it comes close
  ([PC Gamer](https://www.pcgamer.com/alien-isolation-hands-on-pc-gamer-vs-the-monster)).
- Gap: no human study found that measures breath-holding under threat.
- [G] While she lies still for the lantern, her breath stops and the view goes still, except for her pulse: a 2.5 mm
  throb with each heartbeat the crawl already plays. When the light moves off, one long breath out (her recorded breath)
  sinks the view 12 mm over 1.4 s with a shake in it.

### Glances: her eyes go to a sound or a light
- [G] A sound or a light pulls her eyes toward it for a moment:
  - the man calling out "¿Quién anda ahí?", toward his voice;
  - the lantern's light first reaching her, toward the lantern;
  - the keel grinding onto the sand, toward the boat;
  - the chains;
  - a twig breaking in the woods.
- [G] Each glance comes in over 0.35 s (a quarter of a second after a sound), holds, and goes out over 0.7 s. It never
  goes more than 0.45-0.6 rad (26-34°) off where the player looks, and is given up within a fifth of a second once the
  right stick moves.
- Gap: the delay is a game choice, not a measured reaction time.

### The view narrows
- [S] Under deadly threat people report tunnel vision and dulled sound. Artwohl (2002, FBI Law Enforcement Bulletin)
  surveyed 157 officers after shootings: 84% heard sounds diminished. A 2009 study of 113 shootings found diminished
  sound in 82% of cases and tunnel vision in 51%
  ([OJP abstract](https://www.ojp.gov/ncjrs/virtual-library/abstracts/perceptual-and-memory-distortion-during-officer-involved-shootings)).
- [S] A soft-edged narrowing of the view while moving reduced discomfort, and most players did not notice it
  (Fernandes and Feiner, IEEE 3DUI 2016, best paper;
  [IEEE Spectrum](https://spectrum.ieee.org/dynamic-field-of-view-restriction-makes-virtual-reality-less-barfy)).
- [G] The view closes in by up to 11% as the dread rises from 0.25 to 0.9. The crawl narrows its own lens with how close
  she is to being seen; the two never add up past the narrower of them. The dark edge (055zzzzz1) already deepens with
  the dread and kicks with her heartbeat. The music already dips when the man calls (dulled sound).

### Something in the woods
- Game: in Amnesia you hear your own breath and heart as fear rises (reviews: PopMatters, Game Informer).
- [G] On the walk through the woods and the run home, now and then (first after 18-32 s, then every 45-75 s) a twig
  breaks 9-14 m off to her side in the dark. The music ducks for 1.3 s while she stops breathing to listen, and her eyes
  go to it.
- The sound is `audio/sfx/wood-break.mp3` ("broken twigs 1", Joseph Sardin, BigSoundBank, CC0), played a little higher
  or lower each time.
- What broke it is never shown.

### No cuts
- [G] The crawl's last two scenes used to cut. They now move on the game's clock from where her eyes were:
  - at the trees, she sits up against the trunk and turns to look back at the beach (1.6 s);
  - caught, a hand in her hair drags her head up to Álvaro (0.7 s).
- `glide.gap` in the crawl's trace is how far the first frame of the new scene is from her last view: 0 means no cut.
- With Reduce Motion they cut, as before.
- The night's two-shots at its halts (055zzzb: the lamp, Asha, Ivo) stay as they are. They are conversations, not her
  eyes.

## Reduce Motion
Off: the breath, the strokes, the pulse, the breath out, the glances and the narrowing. On: every sound, the dark edge.

## Frame rules
- A few dozen multiplies a frame while her eyes are the view, on fixed objects. Nothing is allocated per frame.
- One sound buffer is decoded once; one buffer source is made per twig, about once a minute.
- No post-processing. The narrowing is the projection's own angle; the edge is 055zzzzz1's one fixed layer.

## Tests (`tests/night-eyes.cjs`, Reduce Motion off, the virtual Xbox pad)
- The crawl: the view breathes (mm, Hz) and moves with each hand landing; the narrowing stays within the crawl's lens.
- Called: her eyes go to his voice (`glance.why` 'called', peak under 0.61 rad) while `P.yaw` stays put. Her breath is
  held, her pulse throbs, and she breathes out when the light moves off.
- Caught: `glide.gap` under 0.12 (no cut); the glide finishes.
- The trees: `glide.gap` under 0.12; she sits up.
- The walk home: a twig is scheduled; a twig pulls her eyes and `P.yaw` stays; the right stick makes the glance give
  way.
- Reduce Motion: no glance (`skipped`), no narrowing.
- No page errors.

## Gaps and next steps
- The glances are wired to the landing's beats and the twigs. The woods' own beats (Aulinai showing again after she
  was lost, the ravine) could pull her eyes the same way, through `HH.nightEyes16.glance(x, y, z, o)`.
- The camera has no roll (the view matrix is yaw and pitch only), so the crawl's lean is a sideways shift and a small
  turn.
- Not tried on a real iPhone.
