# Follow the Bare Prints

[Word script](Esmaru_Follow_the_Bare_Prints_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet**, and Oren and Oswin have no voice picked. In Settings → Story it is “Follow the bare prints”.

**Voices:** 13 to record, 5 optional.

## Hooking the voices up [G]

- The lines over the wall come from `perform()` in `055zzz6`, one page per line with a fixed time (4.2, 4.8, 4.6, 3.8 s). Either keep each take under its time or let the page wait for the take.
- `oren_bowl_04`, `_05` and `_06` open the same page as `_07`, so they need to queue.
- Oren and Oswin need voices. Oren is also in The Treeline, Get to Asha and Two Steps Out; pick one voice for all of them.

Made with `python3 tools/scripts/voice_script.py follow-the-bare-prints`. Change the mission file in `tools/scripts/missions/`, not these pages.
