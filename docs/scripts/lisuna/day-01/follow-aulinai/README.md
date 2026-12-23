# Follow Aulinai

[Word script](Esmaru_Follow_Aulinai_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable.** In Settings → Story it is “Follow Aulinai”. Two lines are recorded and playing; one whispered word and a running breath are still to do.

**Voices:** 2 to record, 3 optional, 2 already recorded.

## Hooking the voices up [G]

- `lisuna_ravine_remember_01` and `_wait_01` play from `055zzzzy-supper-voices.js`.
- The whisper goes on the choice “Whisper her name.”, before the page with “Aulinai, wait.” opens; leave about 0.6 s between them.
- The breath loops under the chase (`mode === 'chase'` in `055zzzb`), faded with her speed.

Made with `python3 tools/scripts/voice_script.py follow-aulinai`. Change the mission file in `tools/scripts/missions/`, not these pages.
