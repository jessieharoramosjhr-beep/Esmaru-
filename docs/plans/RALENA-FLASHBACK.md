# Ralena's flashback, level up: build plan (decided 21 Dec 2026)

Implemented on gameplay/first-light-landing. See [verification and release status](../LISUNA-OPEN-HANDOFF.md). Live discussion copy: the Claude
doc "Esmaru: levelling up Ralena's flashback". Code: source/main/055zzzl-ralena-memory.js (the memory),
source/main/055zzzk-birthday.js (the supper). Canon: docs/LISUNA.md section 1.

## Decisions [S] Jessie, 21 Dec

1. The player is Ralena in the run (11.6–24.4 s) and the struggle (25–69 s).
   - Run: the stick runs her at Avela; the strand stretches, he never gets closer. Pad rumbles with her heartbeat.
   - Struggle: the sister and brother-in-law hold her. Pushing the stick toward him fights (rumble, louder efforts).
     Stopping lets the sister tap her shoulder twice (the "safe" signal); her hand goes to her belly and she lets them
     pull her away. Ends at the same moment either way (the takes are fixed length).
2. Fighting counts later: fought to the end, Ralena is colder at "He left us." and her whisper is bitter; gave in
   early, softer and the whisper is guilty. Save an optional flag (old saves load).
3. Warm opening (my call, approved "whatever feels right"): about 6 s, silent, before "Avela?": Avela laughing by the
   canoe, her hand on her belly.
4. The blade: a brief glimpse so the player knows (the steel catches light, the raider's arm, Avela's hand to his
   throat, cut to Ralena's face). No wound on screen.
5. Ralena's whisper at supper, right after "He left us." (230 s): "Veiso si." (Because of you.) Lisuna hears it as
   "he left because of me"; the player knows Ralena stopped fighting because she was carrying Lisuna. Then the answer
   choice (Ena, inu / You never tell me anything / silence), then Aulinai appears behind Ralena (supper doc).
   Both words pass tools/keilan/check.cjs.

Also proposed and not yet confirmed by Jessie: the broken-memory edit (a repeated shot, half-second flashes of the
supper fire, darker edges and thicker fog each time; lens and grade only, cheap on phones) and the sound pass (bare
feet on shingle, breath, heartbeat, one blade sound, silence when the Pale arrive, the supper fire bleeding in).

## Audio delivered (game/audio/voice/ralena-ptsd/, see its README)

08-ralena-hum (warm opening), 09-ralena-gasp (blade), 10-ralena-run-breath (loop), 11-ralena-struggle (cut into
efforts, one per push), 12-ralena-give-in, 13-avela-laugh, ralena_supper_whisper (bitter), ralena_supper_whisper_soft
(guilty). Optional, not delivered: 14-ralena-supper-hum.

## Canon guardrails

Ralena's memory, never Lisuna's. The raider cut his throat, the Pale consumed his body, he never turned: no shot may
suggest he rises. No spectacle. Lisuna learns nothing from it; Ralena still refuses to tell. Aulinai is not in it.

## Controller acceptance criteria

Extend tests/lisuna-cinema-play.cjs (PART=memory, PART=wave): drive the run and the struggle on the virtual Xbox pad,
both branches (fight to the end, give in early); check the saved flag and the whisper take chosen; the hold-Y skip
still works inside the memory; desktop and DEVICE=iphone; no page errors; shots in qa/lisuna-cinema/.
