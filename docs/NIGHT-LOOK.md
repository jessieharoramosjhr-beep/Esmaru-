# The night's look (NIGHTLOOK16, `055zzzzz3b-night-look.js`)

Work sheet task 41 · branch `claude/night-look-41` · started by a helper on 23 Dec, finished and tested 27 Dec.

**What Jessie asked (22–23 Dec):** "That scene should feel scary for the player"; "All of it should feel scary but in
its own way"; "The suspense should build up". And (v1.12.5) the world never goes black and white.

## What it does
Through Lisuna's night the picture is frightened with her. As NIGHT16's dread rises the colour drains and turns cold,
the world sinks darker, the fog comes closer, and the dark edges NIGHT16 already draws pulse with her heartbeat. Each
part has its own look (lo at its start, hi at the height of its fear):

| Part | When | The look |
|---|---|---|
| woods | after Aulinai | green-black murk closing in to the next trunks; the heart climbs with the chase |
| ravine | she sees her friend | pale colourless mist, everything still, a slow heavy heart |
| tide | the tide line | the sea and the foot of the sky go black |
| boat | the boat shows | the dark drops in, the heart jumps; the men's lamps are the only warm colour |
| crawl | the belly crawl | the nearer the light, the darker and greyer past it, the fog closer (the crawl beats its own heart) |
| caught | caught by the lamp | the dark shuts in round the lantern; the heart races |
| chase | seen, she runs, swims or climbs (24 Dec landing) | enough sight to run by; the heart at its top |
| safe / run | the trees, the way home | a cold blue-black that slowly lets go |

It lets go slower than it came (eyes take minutes to adjust to the dark again); a light undoes it at once.

## Research
- [S] In the dark the eye hands over from cones to rods, which see no colour (the Purkinje shift); full dark adaptation
  takes many minutes. Webvision, "Light and Dark Adaptation" (University of Utah).
- [S] Pictures of night read as night when they are darker, less saturated and bluer, the way painters and
  "day for night" film do it. Thompson, Shirley & Ferwerda (2002), "A Spatial Post-Processing Algorithm for Images of
  Night Scenes", Journal of Graphics Tools; Jensen et al., "Night Rendering" (University of Utah, 2000).
- [S] Fear narrows attention (Easterbrook 1959, Psychological Review 66) and favours coarse over fine vision
  (Bocanegra & Zeelenberg 2009, Psychological Science).
- [S] A fear signal is felt most at the heartbeat itself, at systole (Garfinkel et al. 2014, Journal of Neuroscience,
  "Fear from the heart").
- [S] Fear is enjoyed most when arousal rises and falls rather than staying flat (Andersen et al. 2020, Psychological
  Science, "Playing with fear: a field study in recreational horror"). This is why each part eases off.
- [S] Cold air pools and mists in hollows on clear, calm nights (US National Weather Service, radiation fog).
- [S] Flashes stay under three a second (WCAG 2.1, success criterion 2.3.1): the heart is capped at 150 a minute
  (2.5 Hz) and Reduce Motion stops the pulse altogether.
- Games: Silent Hill's fog hides what is near; Alien: Isolation lights a scene only from sources in it; Amnesia drains
  the picture in the dark and gives it back in the light. Taken: fog as fear, the lamp as the only warmth, the drain
  that comes back with light.
- [G] Every number in the table of looks (how much colour, how near the fog, the heart rates) is a game choice.

## How it hooks in (no new pass)
`setFogU` (fog near/far, then each program's `uSat` and `uLk`), `skyState` (horizon = fog colour, sky top, moonlight),
`NIGHT16.beat` (Reduce Motion), `SCORE16.mix` (the tick), `SCORE16.close` (reset). It reads NIGHT16, the landing's
phase and NIGHTEYES16's twigs (a startle). It never changes NIGHT16's dread, LOOK831 or a setting; the narrowing of the
view stays NIGHTEYES16's. True light (055zzzzzy) wraps `setFogU` after it and leaves the night's nearer fog alone.
Save: nothing. Frame rules: typed arrays only, nothing allocated per frame, idle unless her night is on.

## Test
`tests/night-look.cjs` (pad, seed 905357006): the tide line, the boat, the crawl at its height (the picture measurably
less colourful), caught (the heart pulses the edges, never past 150), Reduce Motion, the chase, letting go. Shots in
`qa/night-look/`.

## Tuned on the pad (27 Dec)
At first the crawl's height drained .62 of the colour, sank the world .50 and brought the fog to 2.6 m: next to the
same moment with the look off (`2b-crawl-without-the-look.png`), nothing showed past her hand and her own skin went
grey. It now stops at .45 / .24 / 4 m, and the test holds it to at least 60 % of the light and a third of the colour of
the game's own night at that moment (measured: 10.4 of 17.2 light, 3.6 of 8.6 colour). Pictures: `qa/night-look/`.

## Regressions (27 Dec)
- `tests/smooth-frame.cjs` on this branch: ALL PASS (people and animals kept thinking, no every-frame updates, no
  page errors).
- `tests/night-eyes.cjs`: the crawl and the called glance pass; after "caught" the page stops answering in this
  machine's software browser. The same happens on main without this module and on this branch with the look
  switched off (`NOLOOK=1`), so it is not the look. The test was brought up to date with main's new retry (back to
  the tide line). Open: why the caught scene stops the software browser (not seen on a real GPU yet).

## Gaps
- Jessie has not seen it yet: the height of the crawl may still be too dark, or not scary enough.
- The woods, the ravine and the run home are not reached by the test (they come before and after the landing); their
  looks are only checked by reading the code.
- Not measured on a real phone. It adds uniforms only, no pass, so it should cost nothing visible.
