# Where Have You Been

[Word script](Esmaru_Where_Have_You_Been_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** It follows The First Encounter without a break.

**Voices:** 44 to record, 5 optional.

## Hooking the voices up [G]

- `reel('home', …)` in `055zzzg-first-encounter.js` plays the lines in this order; the numbers are positions in the `lines` array (24–64, then 71 and 72).
- With takes, start each shouted line about 0.15 s before the one before it ends.

Made with `python3 tools/scripts/voice_script.py where-have-you-been`. Change the mission file in `tools/scripts/missions/`, not these pages.
