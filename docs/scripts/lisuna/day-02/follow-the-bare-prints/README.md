# Follow the Bare Prints

[Word script](Esmaru_Follow_the_Bare_Prints_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable.** Oren’s ten lines are recorded and hooked up. Still to record: Oswin’s two and Lisuna’s one. In Settings → Story it is “Follow the bare prints”.

**Voices:** 3 to record, 5 optional, 10 already recorded.

## How the voices play [G]

- Jessie's ten Oren takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`.
- A line over the wall lasts as long as its voice (`reelLine()` in `055zzz6`). Calling out, stepping away or being seen cuts it off.
- `oren_bowl_04`, `_05` and `_06` lead into `_07` in the order he says them. Lisuna's thought under it waits until he has finished.
- At the peg the hammer comes first, then his voice; “Tami romatha.” comes after a breath.
- Later, when Oswin bites, he says “Tami romatha. Tami romatha.” in a panic. That is still text: this take is a murmur and would be wrong there.
- `tests/bowl-and-knot.cjs` plays the four ways through.

## Still to do

- Oswin needs a voice for `oswin_bowl_01` and `_02`. They need rows in `TAKES` and `PAGES`, one page each.
- `lisuna_bowl_01` (“Dara has to know. He’s her brother.”) is a quoted choice: a row in `TAKES` and its name in `ASK`.

Made with `python3 tools/scripts/voice_script.py follow-the-bare-prints`. Change the mission file in `tools/scripts/missions/`, not these pages.
