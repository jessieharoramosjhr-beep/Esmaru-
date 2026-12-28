# 57 · Music for Aulinai

[Tracker](unfinished-work.md) · [The Last Line](scripts/lisuna/open/the-last-line/README.md) · [Emotion research](CINEMATIC-EMOTION.md)

[S] The script preserves the beach from discovery through the end of the scene. The path home and burial branches are still incomplete. The existing mix in 055zzzzzzz1 uses HearthSoundtrack.hush while the scene plays. The harvest song’s final line is awaiting a decision in D2.

## Checkpoints

**2026-12-28 15:10 UTC** · gameplay/aulinai-music-57 from 1e1f11c · Claimed 57 on main 1e1f11c. Read script and checked D2. Inspecting the soundtrack and the transition out of the beach. No audio or code changes yet.

## Two Taps

[S] In the [playable screenplay](scripts/lisuna/open/the-last-line/Esmaru_The_Last_Line_Playable_Scene_and_Voice_Lines.docx), L02 keeps music off the beach. In L06 Lisuna taps twice and waits, and leaves a gap where Aulinai would sing. F08 lets the player choose when to get up. The [Music brief](briefs/Esmaru-v1.10-Music-Brief.pdf) describes quiet plucked strings. Jessie left timing and theme to the needs of the scene on 28 December.

[G] Let the player carry the silence as long as they stay. Only on leaving, suggest the two unanswered taps with plucked strings and space. This is an original score outside the world. It makes no claim about historical instruments and sets no words or melody for the harvest song. The cue is the same whether Ralena came or Lisuna was alone.

**2026-12-28 15:13 UTC** · gameplay/aulinai-music-57 from 47a4828 · Read the playable script through the walk home. Jessie delegated both choices. Preparing Two Taps for the walk away only. Next verify audio and hook the exit, untested.

## Recording

Original instrumental created for Esmaru with Sound. Two soft plucks, a pause, a descending phrase. A low bowed part comes in late. No sung line or recorded game speech. The 52-second master stays outside the runtime. The listening copy in chat is raised 7 dB for the phone. The game's [AAC](../game/audio/music/night/two-taps.m4a) uses the master raised 2 dB, 48 kHz stereo, 128 kb/s AAC-LC with fast start. Measured after decoding at −22.6 LUFS integrated and −10 dBTP. This is a separate recording in the [night manifest](../game/audio/music/night/manifest.json), preserved when render-night.py renders the other cues.

**2026-12-28 15:15 UTC** · gameplay/aulinai-music-57 from 88fbcf5 · Two Taps recorded and listened through. Phone MP3 delivered, AAC decodes at −22.6 LUFS. Next connect the one-shot to leaving after Get up and test the pad.

## In the game

[G] Only the first Get up in 055zzzzzzk arms the current free interval in 055zzzc. No save field. Reloading and returning for the cape do not arm it. HH.openAir16.walk in 055zzzzzzz1 checks four times a second during that walk. The player must be at least 16 m from the site, off sand, above the tide and at least 15 m from the water in the island’s shore survey. These are tuning choices. The existing score players stay quiet while she waits. NIGHT16 plays one stream through MUSICPOOL16 and the master gain. The cue fades on turning back within 9 m, changing scene or turning off music. The carry and burial branches of task 59 are still unbuilt. When those branches exist, use the same exit only when control returns to the walk, leaving the new dialogue clear.

Run node tests/two-taps.cjs for boundaries. Run PART=music ISLAND_SEED=905357006 OUT=qa/two-taps node tests/last-line.cjs for the virtual controller. The latter moves the fixture to dry ground after Get up, then uses the stick and checks the audio element.

**2026-12-28 15:18 UTC** · gameplay/aulinai-music-57 from 9c85987 · Connected first Get up to the inland walk. Bundle, syntax and node tests/two-taps.cjs pass. Controller run started on seed 905357006. Next verify stream playback and publish the brief pages.

**2026-12-28 15:21 UTC** · gameplay/aulinai-music-57 from aa0f0f6 · Verified all four brief updates. Controller passed the approach, song, Get up and silence while standing. Capturing the beach now. Next check inland playback and mute.

## Review on the side branch

[Draft PR 16](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/16) · [Controller log](../qa/two-taps/controller.txt) · [Standing on the beach](../qa/two-taps/01-on-the-beach.jpg) · [Inland](../qa/two-taps/02-away.jpg)

On build aa0f0f6, the virtual Xbox run in Chromium on island 905357006 passed 29 checks including the live audio probe, with no page errors. In the LIVE harness the player ran down, tapped slowly, turned the hand, tapped the stone, heard Lisuna finish the song, covered Aulinai with leaves and chose Get up. No music cue there. After moving the fixture inland and walking with the stick, the survey put the water 27 m away. One stream advanced at gain 0.16 with looping off. A separate live check on the same island attached an analyser to the cue gain, measured peak 0.0293 and switched music off before the end. The level fell below 0.004 and stayed down when re-enabled. Both pictures inspected. Build, syntax, boundary tests and all four brief text checks passed.

Next review on a physical iPhone 13 with the surf and footsteps at normal settings. Try the sitting choice too. The full release regression wave and that second route were not run on this branch. No change to main.

**2026-12-28 15:23 UTC** · gameplay/aulinai-music-57 from 398dab0 · Review in PR 16. Controller, stream and live mute checks passed, 29 passes and no page errors. Pictures reviewed. Next listen on iPhone 13 and check the sitting route. Claim released.
