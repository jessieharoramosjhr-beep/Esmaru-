# The Third Morning

[Word script](Esmaru_The_Third_Morning_Playable_Scene_and_Voice_Lines.docx) · [ElevenLabs lines, laid out for a phone](Esmaru_The_Third_Morning_ElevenLabs_for_iPhone.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is “Go home to Mother”.

**Voices:** 25 to record.

## Hooking the voices up [G]

- The whole scene is one page of text, built in `ending()` in `055zzzc-lisuna-days.js`. To voice it, it should be split into one page per speech, in the order above, so the captions follow the takes.
- `HH.lisunaTalk.coda('ending')` adds a line here after The Long Way.

Made with `python3 tools/scripts/voice_script.py the-third-morning`. Change the mission file in `tools/scripts/missions/`, not these pages.
