# Opening music · task 89

29 December 2026 · Jessie approved both songs · [PR 18](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/18) · [Tracker checkpoint](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/98e51ef96cae6e28139e17209804e3d610d763d5)

[Listen to the transition](../qa/opening-music/Shore-to-Village.mp3) · 1 min 38 s. Start at 0:40 to hear the handover.

Jessie asked for two songs under one task. The first replaces the familiar music when the game opens. The second grows out of it as Lisuna walks into the village. **Both play in the game now** (`HH.opening16`, 055zzzzzzzt), on the branch of work-sheet task 73, and go live with the new opening.

## The two songs

1. [On the Rock](../qa/opening-music/On-the-Rock.mp3) · 52 seconds · [73, the shore](plans/ROCK-AND-WALK-HOME.md). Four plucked notes, then enough space to hear the sea. The flute takes up the question as Lisuna sits facing the water.
2. [The Worn Path](../qa/opening-music/The-Worn-Path.mp3) · 50 seconds · [71, Four Doors](scripts/lisuna/day-01/four-doors/README.md). The flute carries a longer line over a steadier pulse. A few high plucked notes are left on their own at the end.

## Where they meet [G]

The preview starts the walk at 0:48 and lets the menu fade out by 0:52 with an equal-power crossfade. In play, follow her getting up after The Story is chosen. The player can leave the menu early or stay on it. Carry the walk through the cut on her footfall without retriggering it. Leave the sea, wind and feet in the scene mix. Fade clear before the first knock or line, whichever comes first. Keep Asha’s hum and the silence after it clear.

## In the game (29 December 2026, `source/main/055zzzzzzzt-opening-music.js`)

- **On the Rock** plays once on the menu. Then forty seconds of sea alone, then once more.
- **The Worn Path** takes over as she gets up after The Story, over four seconds, both at equal power. It goes on through every cut and into the player's hands without starting again. Whoever presses The Story in the first second and a half hears only the second song.
- It is gone before her first word. From there to Asha's hum there is no music, and none after it.
- The sea, the wind and her feet stay in the scene's own mix. The game's other music keeps quiet meanwhile.
- The second file is 2.6 dB softer than the first (−26.5 and −23.9 LUFS, measured), so it plays that much louder. Off with "Island soundtrack", silent at volume 0, still while the page is hidden or the game is paused.
- Test: `tests/opening-music.cjs` (a long wait on the menu, a start at once, the handover, gone before the first word, a pause, volume 0).

## Checks on the files

Listened through both drafts and compared the join with and without the overlap. All three WAVs and MP3s decode. The WAVs run 52, 50 and 98 seconds. The preview peaks at −6.7 dBFS. These review files contain music alone.

**Not checked:** the speakers of a real iPhone.
