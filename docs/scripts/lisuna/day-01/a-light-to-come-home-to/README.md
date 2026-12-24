# A Light to Come Home To

[Word script](Esmaru_A_Light_to_Come_Home_To_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. Its thirteen spoken lines are recorded and hooked up; the three optional thoughts are still text.** In Settings → Story it is two short missions, “Reach the homecoming light” and “Go home to Ralena”. They are one scene split by a walk, so they share a script.

**Voices:** 0 to record, 3 optional, 13 already recorded.

## How the voices play [G]

- Jessie's thirteen takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`.
- “You’ll be the one holding the lamp.” comes two seconds into the page as a memory: softer, with the top taken off and a little room behind it. Nobody's mouth moves.
- In “The missing” Lisuna's answer waits for her mother to finish, then a silence: 0.65 s for “She answered me.”, up to 1.2 s for “I thought you’d be there to tell me.” Her words come up when she says them.
- “I still think he might come home.” is said out loud before Ralena answers.
- Ralena's mouth now moves here; it never did before.
- `tests/spoken-pages.cjs` plays every branch.

Made with `python3 tools/scripts/voice_script.py a-light-to-come-home-to`. Change the mission file in `tools/scripts/missions/`, not these pages.
