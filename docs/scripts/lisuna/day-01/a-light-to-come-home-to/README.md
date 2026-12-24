# A Light to Come Home To

[Word script](Esmaru_A_Light_to_Come_Home_To_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is two short missions, “Reach the homecoming light” and “Go home to Ralena”. They are one scene split by a walk, so they share a script.

**Voices:** 13 to record, 3 optional.

## Hooking the voices up [G]

- Most of these open their page or are a quoted choice, so they need rows in `TAKES` in `055zzzzy-supper-voices.js`.
- In “The missing” the page holds Ralena's line and Lisuna's answer together. The answer needs a delay, Ralena's length plus about 0.7 s.
- `ralena_home_01` sits in the middle of a page. Play it about 2 s after the page opens, quieter and with a little room on it, as a memory.

Made with `python3 tools/scripts/voice_script.py a-light-to-come-home-to`. Change the mission file in `tools/scripts/missions/`, not these pages.
