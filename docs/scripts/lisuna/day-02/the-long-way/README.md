# The Long Way

[Word script](Esmaru_The_Long_Way_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is “Meet Asha at the spring” and then “Walk Asha home the long way”.

**Voices:** 52 to record, 6 optional.

## Hooking the voices up [G]

- The walking talk is `055zzze-lisuna-talk.js`. `show(l)` puts a line up for `dur(l)` seconds; use the take's own length plus about 0.6 s when there is one, and place the sound at Asha (`c117` cast position) so she is quieter when she falls behind.
- A line that is cut off (`cutOff`) must fade its take in about 0.15 s, and play from the start when she says it again.
- The spring and the door are pages; their lines need rows in `TAKES` in `055zzzzy-supper-voices.js`.

Made with `python3 tools/scripts/voice_script.py the-long-way`. Change the mission file in `tools/scripts/missions/`, not these pages.
