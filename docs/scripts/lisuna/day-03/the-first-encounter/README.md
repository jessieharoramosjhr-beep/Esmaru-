# The First Encounter

[Word script](Esmaru_The_First_Encounter_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices for the talking yet.** In Settings → Story it is “Approach the Castilian unseen” and then “Survive the Pale One”. The struggle and hurt sounds are already recorded.

**Voices:** 12 to record, 12 optional.

## Hooking the voices up [G]

- `reel()` in `055zzzg-first-encounter.js` times each caption from its length (`1.35 + .054 per letter`). With takes, use the take's length plus about 0.5 s.
- Line numbers in the `lines` array: 0–6 the question, 7 “Nuvetan…”, 8–10 Mateo, 11–16 running, 17–20 at the water, 21–23 walking home.
- Source: Jessie's *Esmaru First Encounter & Aftermath v11*; see `docs/FIRST-ENCOUNTER.md`.

Made with `python3 tools/scripts/voice_script.py the-first-encounter`. Change the mission file in `tools/scripts/missions/`, not these pages.
