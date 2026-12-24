# The Ferry Knot

[Word script](Esmaru_The_Ferry_Knot_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is “Find Dara at the Potter’s House”. It only happens if Lisuna decides to tell her.

**Voices:** 7 to record, 4 optional.

## Hooking the voices up [G]

- Dara's lines open their pages; “He asked for you.” is a quoted choice. Rows in `TAKES` in `055zzzzy-supper-voices.js` cover them.
- Two lines share a page in each version (`dara_knot_01` + `_02`, `lisuna_knot_01` + `dara_knot_03`, `dara_knot_04` + `_05`), so the second needs a delay.

Made with `python3 tools/scripts/voice_script.py the-ferry-knot`. Change the mission file in `tools/scripts/missions/`, not these pages.
