# The Cliff Watch

[Word script](Esmaru_The_Cliff_Watch_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. Its eleven lines are recorded and hooked up.** In Settings → Story it is “Reach Ivo below the skyline”. The English is the game’s own, word for word; the Keilan and the acting direction are new (23 December).

**Voices:** 0 to record, 11 already recorded.

## How the voices play [G]

- Jessie's eleven takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`. Each paragraph of a page comes up when its voice starts.
- “Did a girl pass you?” is said out loud before Ivo answers.
- Her thought about his hand is acted: his hand starts up again, she closes hers on it and brings it down (`catch16`, `handUp16` in `055zzzb`).
- “The first oar”: a slow push in on her while she listens, then the cut to the shore on Gil's call. Mateo turns his head to him.
- With the sound off, everything keeps its old timing.
- `tests/cliff-watch.cjs` plays it on the controller. Files and lengths are in the CREDITS.md beside each voice.

## Pick by ear

- Ivo must sound like his supper takes (`game/audio/voice/ivo/`).
- Gil's voice here is his voice in the later scripts too: use the same one for Four Men, What You Paid For and Two Steps Out.

Made with `python3 tools/scripts/voice_script.py the-cliff-watch`. Change the mission file in `tools/scripts/missions/`, not these pages.
