# The Ferry Knot

[Word script](Esmaru_The_Ferry_Knot_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. Its seven spoken lines are recorded and hooked up; the four optional thoughts are still text.** In Settings → Story it is “Find Dara at the Potter’s House”. It only happens if Lisuna decides to tell her.

**Voices:** 0 to record, 4 optional, 7 already recorded.

## How the voices play [G]

- Jessie's seven takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`.
- Dara's second line comes 1.1 s after her first, while she holds up the knot.
- After Lisuna's account there are 2.8 s for the knot to be finished and pulled tight. Then Dara says it.
- “He asked for you.” is said out loud before Dara answers. She takes 1.6 s to answer, and 1.5 s before she lets it go.
- If Lisuna saw the cloth on Oren's arm she shows it with her hands and doesn't speak, so only Dara is heard.
- `tests/bowl-and-knot.cjs` plays both answers.

Made with `python3 tools/scripts/voice_script.py the-ferry-knot`. Change the mission file in `tools/scripts/missions/`, not these pages.
