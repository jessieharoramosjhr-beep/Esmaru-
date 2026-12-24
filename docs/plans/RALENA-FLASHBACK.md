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
   throat, cut to Ralena's face). ~~No wound on screen.~~ Changed 24 Dec: the blood is seen now, see "The blood" below.
5. Ralena's whisper at supper, right after "He left us." (230 s): "Veiso si." (Because of you.) Lisuna hears it as
   "he left because of me"; the player knows Ralena stopped fighting because she was carrying Lisuna. Then the answer
   choice (Ena, inu / You never tell me anything / silence), then Aulinai appears behind Ralena (supper doc).
   Both words pass tools/keilan/check.cjs.

## The blood, 24 Dec (built)

[S] Jessie, 24 Dec: "make sure that in the scene that Avela dies that you can see the blood mechanics shown". This replaces "No wound on screen"
in decision 4. One low shot was added (9.5 to 11.55 s, on the sand beside him, her lamp beyond, his face turned away), taken from the end of the shot on her
face. The strand the scene looks for now has to let her see a man lying down: a bank used to hide him in every wide shot.

- The cut at 3.98 s is a real wound (`source/main/055zzzzzj-avela.js`), so everything after it follows from the shared blood systems: the beats, his hands
  closing on it, the runs down his chest and cloak, the dark wet shine growing on the black sand.
- The raider carries it on his hands and arm and drips as he walks off. The Pale get it on their hands, then their mouths.
- It weakens while Ralena runs to him and stops before the Pale arrive.
- The hotspot at 38.9 s is the first moment again, clean and fresh, at its slowed pace.
- It runs on the scene's own clock. Nothing of it is saved or left on the strand afterwards.
- He lies along the slope of the strand now, with his cloak on him. His legs used to hang in the air and the cloth stood up beside him.
- Research and sources: docs/WOUNDS.md, "Avela: one cut across the throat". Test: `tests/avela.cjs`, pictures `qa/avela/`.

## He rows away, 24 Dec (built)

[S] Jessie, 24 Dec: "You should be able to see the man who killed avela rowing away as the pale ones come".

- **His boat** lies afloat off the strand from the first frame of the night, a little along from Avela's canoe. [S*] A ship's own small boat (the batel) carried
  people to and from a beach where the ship could not come in. It is the game's longboat at about three quarters of its size, 4.5 m, with one pair of oars.
  [G] One man alone in it, and the lantern on its stern bench.
- **What he does.** He walks off with the steel in his hand, wades out, puts his weight on the stern and shoves it off (he is at it when the run begins), and takes
  the oars. His blade is put away. His hands are red from it.
- **He faces her.** A man at the oars sits with his back to where he is going. So he rows off looking at the strand, and his head turns to it as the boat swings.
- **The stroke.** Legs braced, back bent at the catch, the pull through legs and back, arms last, then slowly forward. About 21 a minute and 0.95 m/s (under two
  knots). [S*] Rowers of light boats report about three knots at an easy pace; [G] slower here, one man in a boat built for more, starting from rest.
- **What we see.** He goes along the shore past Avela and bends out to sea, so in her wide shots he is on the water behind him while the Pale come. One new shot,
  26.9 to 29.4 s, cut into the shot of her family catching her: over Avela, past the first of the Pale, the man at his oars. Her sister's "They'll kill you" is
  heard over it. At her last look (69 s) his lamp is a speck far out.
- **What we hear.** The creak of the oars and the blades going in, over water that has gone quiet, fainter with every pull, gone by 38 s.
- The night's mist is at half its strength in this scene (`marine16.veil`), or he would be lost in it by 15 m.
- On a strand with no water deep enough beside it he walks on along the water as he used to.
- Tests: `tests/ralena-memory.cjs` (he is there in every frame, faces the stern, gets away, the shot has both), `tests/avela.cjs` (in the game, with pictures).
- Sources (known only from search summaries; the pages were not opened, and which rowing page said which figure was not checked): the batel <https://armada.defensa.gob.es/archivo/ohycn/navegaciones/comun/Buques%20epoca%20descubrimiento%20y%20exploracion%20Rev.pdf>;
  rowing speeds <https://forum.clcboats.com/t/what-is-the-speed-capability-of-a-ne-dory/44962>, <https://smallcraftadvisor.substack.com/p/row-slow-then-ease-up>.
  Not found: a source for how many men went in such a boat on a raid, or for strokes a minute in one.

## Level 2, 22 Dec: the broken memory and the sound pass (built)

[S] Jessie, 22 Dec: "keep leveling up the Ralena flashback scene". Built from the two proposals above, in the doc's order.
- **Research.**
  - [S] Intrusive trauma memories are mostly brief sensory fragments, felt as happening now (Ehlers & Clark 2000,
    Behaviour Research and Therapy 38:319–345; summary: <https://pmc.ncbi.nlm.nih.gov/articles/PMC3072671>).
  - [S] They repeat the moments of peak distress, the "hotspots" (Holmes, Grey & Young 2005, J Behav Ther Exp
    Psychiatry 36:3–17, doi 10.1016/j.jbtep.2004.11.002; Grey & Holmes 2008 found about 80% of intrusions match a
    hotspot).
  - [G] So the memory repeats only her hotspot, cuts to the present once, and stays mostly in order: the seven takes
    are the spine and are never cut.
- **The hotspot returns.**
  - At 38.9 s, just after "He's right there! Right there!", the blade cuts back in for half a second: the steel, the
    raider's arm, Avela's hand going to his throat, nobody else.
  - It is louder than the first time, and the voices and surf drop away under it.
- **The present cuts in.**
  - Half a second at the supper, from Ralena's seat: Lisuna's face across the fire, worried. The supper fire comes up
    under it.
  - When: 2.75 s after she lets go (right after her hand goes to her belly), or at 64.9 s if she fights to the end.
  - [G] Only the player can read whose eyes these are, so Lisuna learns nothing (canon guardrail).
- **Edges and fog close in.**
  - Each cut darkens the edges (one fixed overlay; opacity 0 → .3 → .48 → .6 at the last look).
  - The fog draws in (far 24 → 21.8 → 19.6 m).
  - No post-processing pass, no canvas filter: cheap on phones.
- **Sound.**
  - Bare feet on shingle, one footfall per stride (`sfx/step-gravel`, onsets measured from the file).
  - The heartbeat is now heard as well as felt: a two-beat pulse built once in Web Audio, with an upper partial so
    phone speakers carry it.
  - One blade sound at the cut (`sfx/blade`), and again in the hotspot.
  - The surf falls away when the Pale come (20.5–24.5 s) and returns for the last look.
  - The supper fire (`amb/fire`) bleeds in under the sea on the way in, in the present cut, and on the way back.
- **Code and tests.**
  - Code: 055zzzl (`present`, `trace().flash/level/heard/edge/far`); 055zzzk draws the present when
    `memory.present`.
  - `tests/ralena-memory.cjs` checks the cut order and timing on both branches, the edges and fog, the overlay's
    removal, and the sound on a recording audio graph.
  - PART=memory captures `memory-blade-again` and `memory-present`.
- **Ties to the night (built).**
  - Back at the table, as Ralena whispers "Veiso si.", her hand goes to her stomach for about 3 s (pose
    `supperBelly16` in 055zzzk, the same reach as the memory's cradle).
  - Watching her while she says it (gaze within about 18° for 0.8 s) saves `story.belly16`, optional so old saves load.
  - The next afternoon (the second day's free interval, about 15:00), at home, Lisuna thinks: "“Because of you.” And her hand went to her stomach
    when she said it. Like I was still in there." (055zzze; once, only if she watched).
  - [G] This feeds Lisuna's misreading, that he left because of her. She still never learns what Ralena saw.
  - Jessie to check the wording.
  - Tests: PART=memory checks the pose and the flag; `tests/lisuna-talk.cjs` checks the thought: shown only if she
    watched, and only once, in the free afternoon (not at dusk).

## Level 3, 22 Dec: trauma on screen, the plain choice, and the night remembers it (built)

[S] Jessie, 22 Dec: "use cinematic techniques to really show the trauma"; "when she's fighting back ... tap A and have
the controller vibrate"; "you pick a button on whether or not you want to save him, or let him go. Either way, you
can't"; "have the later scenes remember the choice"; "find ... free sound effects"; "the perpetrator basically just
disappears"; "it's daytime, and then it randomly goes night"; "keep it time accurate".

- **Research.**
  - [S] Under extreme threat people report tunnel vision (82%), diminished sound (84%) and slow motion (62%): Artwohl
    2002, FBI Law Enforcement Bulletin 71(10):18–24.
  - [G] Built from that: edges that close in with her effort and pulse with her heart; her sister's and
    brother-in-law's voices muffled while she fights; the blade hotspot in slow motion (0.4 s over 0.7 s).
  - Film grammar, no period claim: a handheld camera that kicks on each heartbeat; a dolly zoom in the run, driven by
    how hard you push, so the strand stretches away the harder she runs.
  - Left out on purpose: the ringing ears of war films. That ring follows gunfire and blasts, and there is no blast on
    this strand in about 1477.
- **The struggle is A taps.** Each tap is a blow against their arms, a strong rumble in the hands, and an effort in her
  voice once the last has finished. Keyboard: tap W. Touch: tap the button.
- **The choice is plain.** From 29 s, when they have hold of her, two buttons: "Tap A · Save him" and "B · Let him go"
  (keyboard W and S; touch, two buttons). B lets go at once. Never pressing B means she never let go: 'fought'. He dies
  either way. A B press is latched until the next step that moves the clock, so it can never be lost.
- **Later scenes remember it** (`story.ralena16`, already saved, optional):
  - At supper, as before: colder face and a bitter whisper if she held on; softer and guilty if she let go.
  - That night (055zzz6, "The crisp edge"): held on, "Mother scrubs the bowls long after they’re clean. Her knuckles
    are white on the rim." Let go, "Mother touches my hair every time she passes, the way she did when I was small. She
    doesn’t seem to know she’s doing it."
  - The third morning (055zzzc): held on, "“Stay off the shore after dark.” Mother says it to the fire, not to me.
    “Whoever calls your name.”" Let go, "“You kicked so hard, before you were born,” Mother says, out of nowhere. “I
    never told you that.” She doesn’t say why she’s telling me now."
  - [G] All four lines are mine; Jessie to check the wording. Lisuna sees only how her mother acts; Ralena never says
    what happened (she blocked it out: docs/LISUNA.md section 1).
- **Continuity fixes.**
  - The raider no longer vanishes at 12.8 s. He walks away down the waterline at 1.15 m/s with the steel in his hand
    until the sea fog takes him, and is drawn until he is past the fog's far edge. [G] Raiders came and went by sea.
    (Since 24 Dec he rows away instead: see "He rows away" above.)
  - One night, start to end. The warm opening was lit as 17:00 sun; now it is the same night sky, warmed by the clay oil
    lamp (aulin, KEILAN72) she carried down. She sets it on the sand; it burns there for the whole memory.
  - The canoe and the lamp stay put for the whole memory (the canoe used to vanish after the opening). Both sit clear of
    every path.
- **Movement and staging (22 Dec, Jessie: "they're sliding"; "they're not really moving that much"; the run "gets
  stuck. And then it like glitches"; plus a nine-frame reference board for the struggle).**
  - Feet follow the ground: every person's gait phase advances by the distance they actually moved, at the rig's own
    stride for that speed, backwards when they move backwards. It used to run on the clock whatever the body did.
  - The run moves: the stick carries her down the strand, 1.3 m/s at first, tiring to about 0.25 m/s at her mark
    (9.28 m, where her sister reaches her, clear of the Pale), still moving while you push. She used to run on the spot,
    then jump 9 m in 2.5 s. Her body runs in slow motion, 2.6 times slower than real, like the blade ([S] Artwohl 2002,
    time slowing); the legs match the ground, so no foot slides.
  - The struggle, from the board: she lunges at him, her left arm straining out, her head up; her sister's husband has
    her round the ribs from behind, his head at her shoulder; her sister hauls her right arm back with both hands; both
    sit back into it, knees bent. They haul her back in tugs (about one every 1.6 s): each heave straightens her and drags
    them all a step; each A tap throws her forward. Their faces play the captured fear and grief too.
  - When she lets go, they back away steadily with her held between them, her knees gone, a hand to her belly.
  - New shots: over her shoulder, her hand straining toward his body and the Pale over it (31 to 37 s); close on the
    three faces (55.85 to 63.4 s). [G] The board is set in a pine wood; the memory stays on the strand (canon).
- **Sound, all CC0** (game/audio/sfx/CREDITS.md and MANIFEST.json, reproducible from tools/audio-sources.json):
  - sand and pebble steps for her run (replacing gravel); his steps in the wash as he walks off, fading;
  - a recorded heartbeat (Heartbeat #1, DenisChardonnet, BigSoundBank), the synthetic one kept as fallback;
  - goatskin creak in their grip (Leather, Vendarro, Freesound): they wear hide, the tamarco, so leather, not cloth;
  - punches, quieter, for her fists.
- **Tests.** `tests/ralena-memory.cjs` (taps, rumble per tap, the choice, the latched B, dolly zoom, muffling,
  slow motion, the raider never blinking out, one night, canoe and lamp every frame, every new sound);
  `tests/lisuna-days.cjs` (the third morning both ways); `tests/supper-controller.cjs` (the night line; its stale page
  stub repaired); PART=memory in `tests/lisuna-cinema-play.cjs` (taps on the pad, B at 30.2 s, the choice buttons,
  the raider in the fall and rush shots, all seven sounds).

## Her body, 22 Dec (built)

Jessie: "Improve animations for Ralena too." Ralena is Lisuna's mother; this is her memory. Layered on whatever her body
is doing (witnessing, running, held) by two poseBones hooks keyed to her memory body (uid 991700), so her run keeps the
walk system's hips and shoulders (`055zzzl`, `ralenaBody`).

- **Freeze.** [S] Shown a horror, people go still: body sway drops and the heart slows (Azevedo et al. 2005,
  Psychophysiology, 48 volunteers on a stabilometric platform viewing mutilation pictures; Roelofs et al. 2010,
  Psychological Science, angry faces; Roelofs 2017, "Freeze for action", Phil Trans R Soc B; summaries at
  https://pmc.ncbi.nlm.nih.gov/articles/PMC5332864 and https://www.eurekalert.org/news-releases/789298).
  [G] Between "Avela?" and "No. No..." (0.5 to 2.2 s) she holds her breath and nothing moves.
- **Startle at the blade.** [S] The startle pattern (Landis & Hunt 1939) begins within 100 ms; reported latencies: eye
  blink 20-40 ms, head 60-120 ms, shoulders 100-121 ms, arms 125-195 ms, legs 145-395 ms (https://www.wikipedia.org/wiki/Startle,
  https://apps.dtic.mil/sti/pdfs/AD1058975.pdf; secondary summaries, the 1939 paper itself not read).
  [G] The cut lands at 3.72 s; she flinches at 3.8 s: head down at +0.09 s, shoulders +0.11, arms in +0.16, knees +0.25.
- **Breath.** [G] A gasp in the 0.38 s before each of her lines (their cue times), the air spent through the line; fast
  shallow breaths between lines once she has seen. [S] Running, one breath to each pair of strides: runners lock
  breathing to their stride, often 2:1 (Bramble & Carrier 1983, "Running and breathing in mammals", Science 219:251-256).
- **Tremor.** [S] Physiological tremor sits around 8-12 Hz; adrenaline makes it bigger, visible to the eye
  (https://en.wikipedia.org/wiki/Physiologic_tremor; Am Fam Physician 2003;68:1545, https://www.aafp.org/afp/2003/1015/p1545.html).
  No evidence that fear changes the frequency. [G] Her elbows and shoulders shake at 8.6-11.3 Hz after the blade and
  again once she has let go.
- **Sobbing.** [S] "A rapid series of convulsive inspiratory efforts, causing but little air to enter the chest, followed
  by one long expiration" (Yeo, Manual of Physiology, https://chestofbooks.com/health/physiology/Manual/Modified-Movements-Of-The-Respiratory-Muscles.html;
  an old text). [G] Four catches of breath, then one long breath out, every 2.3 s, after she lets go and on her last
  line ([sobbing] at 80.6 s).
- **No snaps.** The witnessing pose fades into the run over 0.65 s (it used to jump in one frame, about 1 rad at the
  arms); the run's swinging arms fade into the struggle over 1.1 s.
- **Test:** `tests/ralena-memory.cjs` "PASS Ralena's body" (frozen chest, flinch time, gasp before a line, tremor
  frequency, sob catches, largest change in a frame across both pose changes, the canoe prelude untouched).
- **Gaps:** no source for breathing while screaming lines; the startle latencies are from secondary summaries.

## Mouths and eyes, 22 Dec (built)

Jessie: "I like the new ideas, add those." Ralena is Lisuna's mother.

- **Mouths from the recordings (memory, 055zzzl).** [S] The mouth-opening area follows the voice's loudness
  envelope, both modulated at 2-7 Hz, and the visible mouth starts moving 100-300 ms before the voice
  (Chandrasekaran et al. 2009, "The natural statistics of audiovisual speech", PLoS Comput Biol 5:e1000436,
  https://pmc.ncbi.nlm.nih.gov/articles/PMC2700967). [S] Louder speech opens the jaw further, but far from in proportion
  to the sound pressure (Schulman 1989, "Articulatory dynamics of loud and normal speech", JASA 85:295; abstract only).
  [G] Each decoded line is measured once into a 60-a-second loudness track in decibels (30 dB below her loud parts is
  closed), so "Avela?" whispered still moves her mouth and "Avela!" screamed opens it widest; the speaker's jaw reads
  it 0.1 s ahead. The face eases its jaw at 7 a second (010), which flattened syllables to about a third; the target
  now carries the slope over 7, so the eased jaw lands on the loudness itself (test error 6.1 against 23.5). Works for
  Ralena, her sister and her sister's husband. No track (test stubs, a failed decode): the old wobble stays.
- **Eyes at the supper (055zzzk).** [S] Listeners look at the speaker most of the time, about 75% against the
  speaker's 40% (Argyle 1975, via https://www.frontiersin.org/articles/10.3389/fpsyg.2016.01582); listeners hold long
  looks broken by short glances away, and over 70% of utterances begin with the speaker looking away and end with
  the speaker looking at the listener (Kendon 1967, via the same review and PMC4550266). [S] Blinks: about 17 a minute
  at rest, 26 in conversation (Bentivoglio et al. 1997, https://pubmed.ncbi.nlm.nih.gov/9399231/); speaking raises it
  further (Brych et al. 2021, https://pmc.ncbi.nlm.nih.gov/articles/PMC8500445); listeners' blinks gather near the
  end of the speaker's turn (Hömke, Holler & Levinson 2018, PLoS ONE). [G] The guests watch whoever talks (79% in the
  test), glance at the fire or their bowl, the speaker looks at the fire as a line starts and at Lisuna as it ends,
  the eyes move first and the head follows at about 8 a second, half the listeners blink as a line ends, blinks run at
  about 24 a minute (speaking: faster), and Ralena does not blink while frozen at Lisuna's question.
- **Gaps:** Kendon 1967 and Argyle 1975 read through reviews, not the originals; no source for blink suppression
  under fear (inferred). Ralena's supper lines are captions only, so her mouth there still uses the generic wobble
  (recordings asked of Jessie, 22 Dec: her eight supper lines and a shaky breath after the memory).
- **Tests:** ralena-memory "PASS Ralena's mouth"; supper-controller "PASS eyes at the table".

## Four more, 22 Dec (built)

Jessie said yes to four ideas raised on the voice call (Ralena is Lisuna's mother; this is her memory):

- **The world comes back one sound at a time.** [S] Under extreme threat most people report diminished sound
  (Artwohl 2002, FBI Law Enforcement Bulletin 71(10):18-24: diminished sound 84%), already used for the muffled pleas.
  [G] The order of return is ours: once she lets go, the surf returns over 0.4-2.4 s, the night insects in the scrub
  behind the strand (amb/night-insects.mp3, a second spatial layer) over 2.4-4.4 s, and her family's voices clear
  from a 900 Hz muffle over 4.4-6.4 s. If she never lets go, the surf and insects come back at the last look
  (67.5 s on) and the voices stay clear for her own last lines. No source found for the order sound returns in.
- **Her reaching hand shakes.** [S] Fatigue, effort and anxiety enlarge physiological tremor (Am Fam Physician 2003).
  [G] While they hold her, her reaching (left) arm shakes at about 9-10 Hz, less while she heaves. The rig has no
  finger joints, so the hand and forearm shake together. Found and fixed on the way: a comment had swallowed the line
  that straightens that elbow, so her reach kept a bent elbow.
- **The camera.** [G] A new shot, `freeze`: from 1.15 s to the blade her face, the camera creeping 0.5 m closer
  while she stands frozen. At the blade (3.74 s) the handheld camera takes a jolt that dies away over about a second.
  Both off with reduced motion where the handheld already is.
- **The colour drains.** [G] As she gives in to their arms (from 0.5 s after letting go) or as the last look takes him
  (69-78 s), saturation falls to 40%, through the same canvas filter the cinema grades use; the present cut stays in
  full colour, and the filter clears when the memory ends or is skipped. Off when grades are off (`S.grade117`).
  Phones skip the canvas filter (frame rules); on every device the sea fog greys with it, which costs nothing.
- **Tests:** ralena-memory "PASS surfacing" (both routes: surf, then insects, then voices; the colour at 40, 64 and
  79 s), the body check now includes the shaking reach, 17 shots with `freeze`; lisuna-cinema-play cuts at `witness`
  (0.3 s) and `freeze` (2.1 s).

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
