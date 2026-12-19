# Handoff: Lisuna's Keilan reaction lines (18 Dec 2026)

- **Branch:** `claude/lisuna-keilan-voice-lines` (from `main` at aa09897)
- **Purpose:** file Jessie's 30 ElevenLabs recordings (pain, combat, fear, muttering, mocking, angry reactions, screams) with their beats.
- **Files:** `game/audio/voice/lisuna/*.mp3` and `game/audio/voice/lisuna/CREDITS.md` (beat and input for each file).
- **Decisions:** the folder is `lisuna` because she is the only voiced Keilan speaker; rename if the lines belong to
  another character. Files are kept as supplied (44.1 kHz mono MP3, no processing).
- **Last working state:** files and credits only. No game code changed, so `build.py` and the tests were not run.
- **Known gaps:** nothing plays these yet. Two files (`lisuna_soft_01`, `lisuna_fearful_01`) have no beat. The
  Keilan words still need Jessie's check (`docs/LISUNA.md`).
- **Next steps:** add a module (owner `claudeA`, `claudeB`, `sol`, `bea`, `codex`, `mantecas`, `claude1`, `claude2` or
  `lead`) that loads and routes them like `055zjv` does for Álvaro; add its row to `source/main/INDEX.md`; add a test in
  `tests/` on the virtual Xbox pad.
