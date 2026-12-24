# Follow the Castilian

[Word script](Esmaru_Follow_the_Castilian_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is “Follow the Castilian from the first landing”. Everything in it is optional and can be done in any order.

**Voices:** 47 to record, 2 optional.

## Hooking the voices up [G]

- The mill and the limpets have their own `say(who, line, seconds)` in `055zzzr` and `055zzzu`; pass the take and use its length.
- Oren's rock, the door and “al alba” are pages and need rows in `TAKES` in `055zzzzy-supper-voices.js`.
- Gil and Battista are placed sounds. They must get quieter with distance and stop when the player is seen.

Made with `python3 tools/scripts/voice_script.py follow-the-castilian`. Change the mission file in `tools/scripts/missions/`, not these pages.
