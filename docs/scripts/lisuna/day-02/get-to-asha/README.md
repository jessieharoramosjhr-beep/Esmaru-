# Get to Asha

[Word script](Esmaru_Get_to_Asha_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable. No voices yet.** In Settings → Story it is “Get to Asha”. It only happens if the player loses Asha on the walk home.

**Voices:** 5 to record, 3 optional.

## Hooking the voices up [G]

- `asha_fold_01` opens the page “The short way”; play it far off and quiet, behind the player.
- `oren_fold_01` comes after about 4 s on its page, under the struggle.
- `asha_fold_02` and `_03` share a page with her checking Lisuna's hands between them; leave about 2.5 s.

Made with `python3 tools/scripts/voice_script.py get-to-asha`. Change the mission file in `tools/scripts/missions/`, not these pages.
