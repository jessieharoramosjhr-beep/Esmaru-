# Crawl to the Trees

[Word script](Esmaru_Crawl_to_the_Trees_Playable_Scene_and_Voice_Lines.docx) · [Dialogue and voice sheet](dialogue.md) · [ElevenLabs lines](elevenlabs.md)

**Built and playable.** In Settings → Story it is “Crawl to the trees”. The crawl itself is recorded and playing. Three lines at the very end are still to do.

**Voices:** 3 to record, 1 optional, 12 already recorded.

## Hooking the voices up [G]

- The three lines open the page “The way home” (`decide()` in `055zzz6`), so they only need rows in `TAKES` in `055zzzzy-supper-voices.js`.
- `lisuna_crawl_rage_01` was never recorded; the rage cue in the score carries that moment.

Made with `python3 tools/scripts/voice_script.py crawl-to-the-trees`. Change the mission file in `tools/scripts/missions/`, not these pages.
