# The supper voices: A Place at Supper, heard

Jessie, 23 Dec 2026: "On the branch gameplay/first-light-landing, read the README in
docs/scripts/lisuna/day-01/a-place-at-supper and hook up the voices."

Code: `source/main/055zzzzy-supper-voices.js` (`HH.supperVoice16`), with small hooks in `055zzzk-birthday.js` (the
table) and `055zzz6-lisuna-night.js` (after the table). Test: `tests/supper-voices.cjs` (virtual Xbox pad, shots in
`qa/lisuna-cinema/voices-*.png`). Tags: **[S]** sourced, **[G]** a game inference from sourced facts.

## The README's twelve points, and what was done

| # | The README | Done |
|---|---|---|
| 1 | Key takes by the English line | A table of the 57 takes, keyed by the caption's English. The whisper and the answer carry their Keilan in front ("Ena, inu.    Yes, Mama."); the English part after the gap is the key. |
| 2 | Hold each caption for the file length | `say()` holds the caption for the longer of its own time and the take's length. |
| 3 | Lisuna at 14 s to about 16 s, 62 s to about 62.5 s | Moved in `HH.birthday16.script` at load: 16 s and 62.5 s. |
| 4 | Optional talk waits, or fades a take talked over | A scripted line now waits for the line before it to finish (a take can run past its cue). When the player talks to someone (Y), the line being said fades in 0.18 s and the answer plays. |
| 5 | Nothing in the silence, 219.25-223.82 s | Nothing is keyed there. |
| 6 | Ralena's breath has no room | Back from the memory, the supper clock holds while she breathes (for all but the last 0.55 s of the breath's voice, about 2.6 s), then "Enough, Lisuna." |
| 7 | Mouths via `HH.ralenaMemory.mouth`; Lisuna has no mouth | Each guest's jaw reads their take's loudness track 0.1 s ahead (the same envelope 055zzzl uses), over any expression the memory left on Ralena's face. The breath opens her mouth a little (a third). |
| 8 | Pan each voice to the speaker's seat | A stereo panner per take, from the speaker's bearing as Lisuna turns her head (her look at the table). Lisuna's own voice is centred. |
| 9 | Level loudness in the game; keep the quiet lines quiet | Gain toward -20 LUFS, closing 60% of the gap, boost capped at 6 dB and cut at 3 dB. |
| 10 | Ralena 09 only after the kind answer; Lisuna 17/18 on the choice | Ralena 09 plays only when its words open the page ("I saved you the other end." is on the kind page only). Lisuna 15/16 open their pages. Ralena 10 plays a beat (1.05 s) after the two knocks. Lisuna 17/18 play as the choice is taken, by pad, tap or key. |
| 11 | Stop or hold on skip, pause, hidden tab, close; muted keeps captions | Skip to the memory fades the take; the pause (055zzzzx) suspends the audio, so the take holds where it is; a hidden tab stops it, and it picks up at the same word when the tab is back; close and the end of the meal stop it. Muted: no takes, the captions keep their own times. |
| 12 | Decode a few ahead | The first four and each face's first optional line at the start, then three ahead of each line as it is said, the breath during the memory, and the lines after the table once Lisuna answers. At most 12 decoded at once. |

The 16 Keilan words made for the supper (approved by Jessie, 22 Dec; `docs/KEILAN-DICTIONARY.md`) are added to the game's
dictionary (`KEILAN72`, `LEX72`) at load, at tier 2, with the stress rule of the language brief (second-last syllable,
unless the last has a long vowel or a diphthong).

## Research

- **[S]** Loudness in LUFS (EBU R128, measured by ITU-R BS.1770) is matched to how loud people hear a sound, so moving
  two takes to the same LUFS makes them sound equally loud. The gain needed is the target minus the measured value, in dB.
  EBU R128: <https://tech.ebu.ch/publications/r128>; ITU-R BS.1770: <https://www.itu.int/rec/R-REC-BS.1770>.
- **[G]** Closing all of the gap would make Asha's half-whispered "Leave that one." (-30.6 LUFS) as loud as Ivo calling
  across the table. Closing 60%, with a 6 dB cap, keeps the order of loud and quiet as Jessie recorded it.
- **[S]** The mouth starts to move 100-300 ms before the voice is heard, and the mouth's opening follows the voice's
  loudness at 2-7 Hz (Chandrasekaran et al. 2009, PLoS Comput Biol 5:e1000436), already used by 055zzzl.
- **[G]** A stereo pan from the speaker's bearing is the plain cue for where a voice is at a small table; no head-related
  filtering (HRTF), which would cost more on phones.

## Gaps
- No measure of how loud each line should be at the table: the levels are as Jessie made them, evened part way.
- Lisuna 17/18 play as she gets up to go; the chase starts at the same moment rather than after the line.
- Ralena 09/10 after the table drive no mouth (the after-table pages do not stage her face up close).
