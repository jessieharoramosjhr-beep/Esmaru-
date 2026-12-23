# A Place at Supper

[Word script, each recording named under its line](Esmaru_A_Place_at_Supper_Playable_Scene_and_Voice_Lines.docx) ·
[Dialogue and voice sheet](dialogue.md) · [Lines for making a take again](elevenlabs.md) ·
[The staging](../../../../LISUNA-FIRST-NIGHT.md) · [Ralena's memory](../../../../plans/RALENA-FLASHBACK.md)

**The scene is built. Its voices are recorded but not hooked up.** Jessie, 22 December: "Don't hook it up, just put all the
voice lines along the script, that way another agent can do it."

Lisuna's eighteenth birthday supper, her first day. Played as Lisuna. The code is `source/main/055zzzk-birthday.js` (the
table) and the start of `source/main/055zzz6-lisuna-night.js` (the crisp edge, two knocks). The game shows English captions
and nobody speaks, except Ralena's memory and her whisper, which already play.

## The voices

| Who | New takes | Folder | Notes |
|---|---|---|---|
| Lisuna | 20 | `game/audio/voice/lisuna/` | `lisuna_supper_01..20` |
| Ralena | 13 | `game/audio/voice/ralena-ptsd/` | `ralena_supper_01..12`, `ralena_breath_after_01` |
| Asha | 10 | `game/audio/voice/asha/` | `asha_supper_01..10` |
| Ivo | 7 | `game/audio/voice/ivo/` | `ivo_supper_01..07` |
| Dara | 7 | `game/audio/voice/dara/` | `dara_supper_01..07` |

## Decided by Jessie, 22 December

- They speak Keilan, not English. The English stays as the caption.
- They are not all related, but they survived together and they are family. Play them that close.
- Ivo says "Ralena", her true name, out loud on purpose.
- New Keilan words are welcome where the language has none: it helps the language grow.

## Hooking it up [G]

Suggestions from reading the code and measuring the files. Nothing here has been tried in the game.

1. **Where a line starts.** `say(id, line, duration)` in 055zzzk is the one door for the scripted lines, the optional talk,
   the bowl and the answers to Ralena. Key the takes by the English line (each is unique). [dialogue.md](dialogue.md) has the pairs.
2. **Hold each caption for its take.** `until` comes from the length of the English. Use the file's length when there is a
   take, or the words vanish and the mouth stops before the voice does. Sixteen takes outlast their caption today:
   ivo 02, 05, 06; asha 03, 04, 06, 08; lisuna 05, 06, 11; ralena 03, 06, 07, 11, 12; dara 07.
3. **Two takes run into the next line.** Ivo 02 (cue at 9 s) ends 1.8 s after Lisuna's cue at 14 s. Asha 03 (56 s) ends 0.14 s
   after Lisuna's cue at 62 s. Moving those two Lisuna cues to about 16 s and 62.5 s clears both and still ends before the
   following line. The other scripted takes fit.
4. **Optional talk.** A reply holds the next scripted cue back, but the clock runs on, so a late line can meet the one after
   it. Let a line wait for the take before it to finish. If the player talks over a scripted line, fade that take out.
5. **The silence is written.** From 219.25 s to the memory at 223.82 s nothing plays and Ralena does not blink. Lisuna 12 ends
   before it (its file is 0.03 s longer, silent).
6. **The breath has no room yet.** `ralena_breath_after_01` is 3.7 s, and "Enough, Lisuna" comes 0.18 s after the memory ends. Hold
   the supper clock for the breath, or for part of it, before 224 s. Listen to which feels right.
7. **Mouths.** `HH.ralenaMemory.mouth` turns a recording into jaw movement (`envelope`, `jaw`) and is already used in the memory
   (055zzzl, "Whoever is speaking opens their mouth"). The guests here use the generic `talk` wobble. Lisuna is the camera,
   so she has no mouth to move.
8. **Where the sound sits.** Each voice belongs at its speaker's seat (`guest` in 055zzzk). Lisuna's is her own, so close and
   centred.
9. **Loudness.** The takes run from about -17 to -31 LUFS as supplied (the last column of the sheet). Level them in the game,
   not in the files, and keep the quiet lines quieter than the rest.
10. **After the table.** Lisuna 15 to 18 and Ralena 09 and 10 belong to `scene(...)` in 055zzz6. Ralena 09 only plays when Lisuna gave
    the kind answer. Lisuna 17 and 18 are spoken when the player picks that choice, just before she runs.
11. **Stopping.** Skipping the supper (hold Y), the pause menu (055zzzzx holds `AC` suspended), a hidden tab and `close()` must all
    stop or hold the voice. Muted voices (`S.volume`) must leave the captions working as they do now.
12. **Phones.** Decode a few takes ahead and let them go afterwards, as 055zzzl does. Do not decode all 57 at once.

Tests that already cover the table: `tests/supper-controller.cjs`, `tests/supper-skip.cjs`, `tests/ralena-memory.cjs`,
`tests/lisuna-night.cjs`, and `PART=birthday` and `PART=memory` in `tests/lisuna-cinema-play.cjs`.

## Takes to listen to first

Flagged from measurements only. Jessie has not said whether she will redo them; a new take would keep the same file name.

- `ralena_supper_07`, "He left us": meant to be flat, but it is loud and higher than her usual voice.
- `lisuna_supper_17`, "It's her. Keep the lamp lit": meant to be a whisper, but it is her loudest take.
- `lisuna_supper_18`, "A branch": 3.6 s with a pause inside, for a quick lie.
- `asha_supper_05`, "Leave that one": much quieter than her others.
- `ivo_supper_02`, "I cut eight…": a 1.6 s pause in the middle. It may be the joke.

## Three lines with the words in the wrong order

Found by the sentence check on 22 December, after recording. By the Language Brief the doer comes first, so these say something
else. Jessie is recording them again under the same file names (22 Dec). Use the corrected Keilan; do not treat the old order as a rule. Details:
[KEILAN-CHECKER.md](../../../../KEILAN-CHECKER.md).

| File | Recorded | By the brief it says | Should be |
|---|---|---|---|
| `lisuna_supper_04` | Ko nehus romatami si vastiltha. | That awful knot kept you. | Si ko nehus romatami vastiltha. |
| `ralena_supper_08` | Te ne ma lenontha. | This will not speak me. | Ne te ma lenontha. |
| `ralena_supper_09` | Ko mavisel siki ne vastiltha. | That bread end kept me for you. | Ne ko mavisel siki vastiltha. |

## New Keilan words

Made for this scene and approved by Jessie on 22 December. They are in the dictionary (`tools/keilan/additions.json`,
[KEILAN-DICTIONARY.md](../../../../KEILAN-DICTIONARY.md)), and `tools/keilan/check.cjs` accepts them with their endings. They match nothing
in the game's word lists. They have not been checked against real languages. They are not in the list the player learns
words from in the game (`KEILAN72` in 011); add them there when the voices are hooked up.

| Word | Means | Made from |
|---|---|---|
| kesamolu | a piece, a slice | kesa (cut) + molu (thing) |
| mavisel | the end or crust of a loaf | mavi (bread) + sel, as in olvunsel, the edge of the woods |
| mavathi | a crumb | mavi (bread) + athi (seed): a bread seed |
| romatami | a knot | roma (bind) + tami (rope) |
| veeltami | a thread | veel (cloth) + tami (rope) |
| nutekatu | the wrist | nute (hand) + katu (neck): the neck of the hand |
| nutekosvu | the elbow | nute (hand) + kosvu (break): where the arm breaks |
| nutehula | to wave; a wave of the hand | nute (hand) + hula (call): a hand call |
| vumonsel | to smile; a smile | vumon (laugh) + sel (edge): the edge of a laugh |
| lumikitha | a footprint | lumi (foot) + kitha (mark) |
| elaveesa | a spring | ela (water) + veesa (door): the water’s door |
| kosunute | a branch | kosu (tree) + nute (hand): a tree’s hand |
| vikakaavi | a birthday | vika (be born) + kaavi (day) |
| theiru | fast, quick | new root |
| thilu | to twist | new root |
| temulo | to be stuck | new root |
