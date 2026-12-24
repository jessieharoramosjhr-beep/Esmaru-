# A Broken Thread

[Word script](Esmaru_A_Broken_Thread_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is “Find Asha on the spring path”.

**Voices:** 5 to record, 1 optional.

## Hooking the voices up [G]

- `asha_thread_01` to `_04` open their pages, so they need rows in `TAKES` in `055zzzzy-supper-voices.js`.
- `asha_thread_05` is the second quoted line on its page. It needs a delay, the first line's length plus about 0.6 s.

Made with `python3 tools/scripts/voice_script.py a-broken-thread`. Change the mission file in `tools/scripts/missions/`, not these pages.
