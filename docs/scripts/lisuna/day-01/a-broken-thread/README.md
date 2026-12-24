# A Broken Thread

[Word script](Esmaru_A_Broken_Thread_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. Its six lines are recorded and hooked up.** In Settings → Story it is “Find Asha on the spring path”.

**Voices:** 0 to record, 6 already recorded.

## How the voices play [G]

- Jessie's six takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`.
- Her thought about the cord starts 0.6 s after Asha's line, and Asha's warning 0.6 s after her news. Each comes up on screen as it is said.
- `tests/spoken-pages.cjs` plays every branch.

Made with `python3 tools/scripts/voice_script.py a-broken-thread`. Change the mission file in `tools/scripts/missions/`, not these pages.
