# Follow Aulinai

[Word script](Esmaru_Follow_Aulinai_Playable_Scene_and_Voice_Lines.docx) · [ElevenLabs lines, laid out for a phone](Esmaru_Follow_Aulinai_ElevenLabs_for_iPhone.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable.** In Settings → Story it is “Follow Aulinai”. Two lines are recorded and playing. Still to do: one whispered word, a running breath, and Aulinai’s one line so far, “You cut it.” (new, 25 December).

**Voices:** 3 to record, 3 optional, 2 already recorded.

## Hooking the voices up [G]

- `lisuna_ravine_remember_01` and `_wait_01` play from `055zzzzy-supper-voices.js`.
- The whisper goes on the choice “Whisper her name.”, before the page with “Aulinai, wait.” opens; leave about 0.6 s between them.
- Aulinai's line goes on the page that opens after “Hold still.” (`cutIt()` in `055zzz6`), as `game/audio/voice/aulinai/aulinai_ravine_cut_01`; add its row to
  the takes in `055zzzzy-supper-voices.js` and raise the count its tests ask for (59).
- The breath loops under the chase (`mode === 'chase'` in `055zzzb`), faded with her speed.

Made with `python3 tools/scripts/voice_script.py follow-aulinai`. Change the mission file in `tools/scripts/missions/`, not these pages.
