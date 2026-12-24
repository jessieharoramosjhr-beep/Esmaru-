# The Cliff Watch

[Word script](Esmaru_The_Cliff_Watch_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is “Reach Ivo below the skyline”. The English is the game’s own, word for word; the Keilan and the acting direction are new (23 December).

**Voices:** 7 to record, 4 optional.

## Hooking the voices up [G]

- `055zzzzy-supper-voices.js` already plays a quoted line that opens a page and a quoted choice, so Ivo's four lines and “Did a girl pass you?” only need rows in `TAKES`.
- “The first oar” needs its own cue. “Ne silotha” is not in quotation marks, and Gil's call would land on top of it. Try her line after the second knock and his at about 2.6 s, before the cut at 3.4 s.
- His hand starting up and her catching it is text only. It needs a pose.

## Pick by ear

- Ivo must sound like his supper takes (`game/audio/voice/ivo/`).
- Gil has no voice yet. Whoever is picked here also plays him in the later scripts.

Made with `python3 tools/scripts/voice_script.py the-cliff-watch`. Change the mission file in `tools/scripts/missions/`, not these pages.
