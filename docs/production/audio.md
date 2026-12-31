# Audio, voice and music

[Production library](README.md) · [Story](story.md)

## Voice recordings and character notes

**[Free on Paper](../scripts/lisuna/day-02/the-sisters-free-on-paper/README.md)** has 65 takes across the branches. The credits list the cue, language, delivery and duration for [Hesa](../../game/audio/voice/hesa/CREDITS.md), [Tavi](../../game/audio/voice/tavi/CREDITS.md), [Lisuna](../../game/audio/voice/lisuna/CREDITS.md) and [Gil](../../game/audio/voice/gil/CREDITS.md). When replacing a file keep the cue stem, change its seconds in the credits and in [the controller](../../source/main/055zzzm-sisters-wood.js), then rebuild and run `node tests/sisters-voices.cjs`. The game adds silence after the take. Leave it out of the recording.

- [game/audio/voice/alvaro](../../game/audio/voice/alvaro)
- [game/audio/voice/asha](../../game/audio/voice/asha)
- [game/audio/voice/dara](../../game/audio/voice/dara)
- [game/audio/voice/ivo](../../game/audio/voice/ivo)
- [game/audio/voice/lisuna](../../game/audio/voice/lisuna)
- [game/audio/voice/ralena-ptsd](../../game/audio/voice/ralena-ptsd)
- [docs/ALVARO-VOICE.md](../../docs/ALVARO-VOICE.md)
- [docs/LISUNA-VOICE-LINES-HANDOFF.md](../../docs/LISUNA-VOICE-LINES-HANDOFF.md)
- [docs/plans/RALENA-FLASHBACK.md](../../docs/plans/RALENA-FLASHBACK.md)
- [source/main/055zzo-alvaro-combat-voice.js](../../source/main/055zzo-alvaro-combat-voice.js)
- [source/main/055zzt-alvaro-life-voice.js](../../source/main/055zzt-alvaro-life-voice.js)
- [source/main/055zzz9-lisuna-voice.js](../../source/main/055zzz9-lisuna-voice.js)
- [source/main/055zzzj-lisuna-voice.js](../../source/main/055zzzj-lisuna-voice.js)

## Music, score and recording tools

- [Two Taps](../../game/audio/music/night/two-taps.m4a) · [Task 59 integration notes](../GOING-HOME.md#two-taps)

- [game/audio/music](../../game/audio/music)
- [game/audio/music/sisters](../../game/audio/music/sisters)
- [source/soundtrack](../../source/soundtrack)
- [game/soundtrack](../../game/soundtrack)
- [game/soundtrack/listen.html](../../game/soundtrack/listen.html)
- [tools/music/render-sisters.cjs](../../tools/music/render-sisters.cjs)
- [docs/briefs/Esmaru-v1.10-Music-Brief.pdf](../../docs/briefs/Esmaru-v1.10-Music-Brief.pdf)

## Sound effects, ambience and fauna

- [game/audio/sfx](../../game/audio/sfx)
- [game/audio/amb](../../game/audio/amb)
  - Outdoor wind and tree canopy recordings, mix and licensing in [Wind in the open](../ISLAND-WIND.md) and [the ambience manifest](../../game/audio/amb/MANIFEST.json).
- [game/audio/fauna](../../game/audio/fauna)
- [tools/audio-sources.json](../../tools/audio-sources.json)
- [tools/build-sfx.py](../../tools/build-sfx.py)
- [source/sfx-bank.js](../../source/sfx-bank.js)
- [source/sfx-catalog.js](../../source/sfx-catalog.js)
- [docs/AUDIO-RESEARCH.md](../../docs/AUDIO-RESEARCH.md)
- [tools/README.md](../../tools/README.md)

Keep credits, runtime URLs, manifests, cache lists and recording IDs in step. Raw masters are not interchangeable with compressed exports. Review the script and voice ID before recording or replacing any take.
