# The Treeline

[Word script](Esmaru_The_Treeline_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is “Meet Dara at the fold” and then “Lead Oswin to the treeline”. It only happens if Lisuna told Dara.

**Voices:** 12 to record, 5 optional.

## Hooking the voices up [G]

- The walking talk is `055zzze-lisuna-talk.js`, leg `treeline`. Oren, Dara and Oswin walk behind Lisuna, so place the sound there.
- `oswin_hum_01` can loop quietly under the whole walk and stop at the name.
- The pages at the fold and the trees need rows in `TAKES` in `055zzzzy-supper-voices.js`.

Made with `python3 tools/scripts/voice_script.py the-treeline`. Change the mission file in `tools/scripts/missions/`, not these pages.
