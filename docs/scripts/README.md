# The scripts

**The whole story in one book: [the Main Script](main-script/)** ([PDF](main-script/Esmaru_Main_Script.pdf),
[Word](main-script/Esmaru_Main_Script.docx)). Every script in playing order, with numbered pages and a full contents, the
unfinished scripts in Part Two and the concepts for later story in Part Three. It is made from the folders below, so change a
script in its own folder and [make the book again](../../tools/scripts/main-script/README.md).

## One folder per mission

Jessie, 23 December: "get the scripts formatted for the other missions that don't have scripts yet ... don't put it all in
one document, separate it so that I can do the voiceovers on separate occasions."

Each folder has the Word script, `elevenlabs.md` (what to paste), `dialogue.md` (every line in order) and a `README.md`.
The new ones are made by `tools/scripts/voice_script.py` from `tools/scripts/missions/`.

## Lisuna, in story order

| Mission | In the game's Story list | Voices |
|---|---|---|
| [Four Doors](lisuna/day-01/four-doors/) | The opening, in place of the film. **Not built**: the script came first (Jessie, 28 Dec) | recorded (21, 28 Dec); the files are in `game/audio/voice`, nothing plays them yet: [task 71](../unfinished-work.md#planned-work) |
| [A Place at Supper](lisuna/day-01/a-place-at-supper/) | The birthday supper | recorded, playing |
| [Follow Aulinai](lisuna/day-01/follow-aulinai/) | Follow Aulinai | 2 recorded, 3 to record, 3 optional |
| [Crawl to the Trees](lisuna/day-01/crawl-to-the-trees/) | Crawl to the trees | 12 recorded, 3 to record, 1 optional |
| [A Light to Come Home To](lisuna/day-01/a-light-to-come-home-to/) | Reach the homecoming light; Go home to Ralena | 13 recorded and hooked up, 3 optional |
| [A Broken Thread](lisuna/day-01/a-broken-thread/) | Find Asha on the spring path | 6 recorded and hooked up |
| [The Cliff Watch](lisuna/day-01/the-cliff-watch/) | Reach Ivo below the skyline | 11 recorded and hooked up |
| [Follow the Bare Prints](lisuna/day-02/follow-the-bare-prints/) | Follow the bare prints | 13 recorded and hooked up, 5 optional |
| [The Ferry Knot](lisuna/day-02/the-ferry-knot/) | Find Dara at the Potter’s House | 7 recorded and hooked up, 4 optional |
| [The Long Way](lisuna/day-02/the-long-way/) | Meet Asha at the spring; Walk Asha home the long way | recorded (48, 28 Dec), not in the game yet: [task 66](../unfinished-work.md#planned-work). The other 21 lines stay captions |
| [Get to Asha](lisuna/day-02/get-to-asha/) | Get to Asha | 5 to record, 3 optional |
| [The Treeline](lisuna/day-03/the-treeline/) | Meet Dara at the fold; Lead Oswin to the treeline | 12 to record, 5 optional |
| [The Third Morning](lisuna/day-03/the-third-morning/) | Go home to Mother | 25 to record |
| [Follow the Castilian](lisuna/day-03/follow-the-castilian/) | Follow the Castilian from the first landing | 47 to record, 2 optional |
| [The First Encounter](lisuna/day-03/the-first-encounter/) | Approach the Castilian unseen; Survive the Pale One | 12 to record, 12 optional |
| [Where Have You Been](lisuna/day-03/where-have-you-been/) | plays straight after The First Encounter | 44 to record, 5 optional |
| [The Hungry Men](lisuna/open/the-hungry-men/) | Optional, any open day. **Not built**: the script came first | 53 to record, 9 optional |
| [The Last Line](lisuna/open/the-last-line/) | If she goes back to the first strand and finds Aulinai. **In the game: the beach, going home with her, the wall, the stones, Asha** | recorded (69), all playing |

## Any day, as Lisuna or Mateo

| Script | When | Voices |
|---|---|---|
| [Feet to the Sea](open/feet-to-the-sea/) | Whenever you bury somebody at Himal. **A draft to discuss** (Jessie, 25 Dec) | 51 to record |

## Mateo, whichever route

| Script | When | Voices |
|---|---|---|
| [The Names on the List](mateo/ash-vale/the-names-on-the-list/) | the day after the opening chapter: the ship that got lost comes in, with Ndambi and Yusuf. Two later scenes between them. **A draft to discuss** (Jessie, 27 Dec) | 119 to record, laid out for a phone; Castilian, Saro, Tálo, Hiromb and Keilan |

## Mateo, the freed route, in story order

Scripts only; none of these is built, and each waits for Jessie's read.

| Mission | When | Voices |
|---|---|---|
| [What Did He Say](mateo/voyage/what-did-he-say/) | a memory of the voyage | dialogue sheet |
| [What She Said](mateo/ash-vale/what-she-said/) | after the woods: Hesa's bargain and the wedding. Its last part, *the page*, plays once Gil is gone | 97 to record, laid out for a phone |
| [What You Paid For](mateo/ash-vale/what-you-paid-for/) | Gil wants Tavi back | dialogue sheet |
| [Four Men](mateo/ash-vale/four-men/) | the camp looks for whoever killed Gil | dialogue sheet |

Played on either road, and built (1.14.69). The story in it waits for Jessie's yes:

| Part | When | Voices |
|---|---|---|
| [The Horses](mateo/ash-vale/the-horses/) | from the day the first settlers' ship is in: the dead man's horses come ashore | dialogue sheet, nothing recorded |

## Writing for ElevenLabs

Jessie, 28 December: "make sure to look at 11 Labs, like, just like guidelines so that you know how to best write these lines out. I really
want the emotion to really like come out", and "sound out phonetically the way that anyone is talking". What their own guide says, read that
day, and what we do with it ([best practices](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices),
[Eleven v4](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4),
[Voice Changer](https://elevenlabs.io/docs/eleven-creative/playground/voice-changer)):

| Their guide | What a line looks like here |
|---|---|
| **[S]** They recommend Eleven v4 over v3. The same tags work in both. v4 can sound quite different from v3 on the same voice. | Make one line in v4 and hold it against an old take before making the rest. |
| **[S]** Put a tag in square brackets **where the delivery changes**, not only at the front. Tags can be stacked. | `[shouting, voice cracking] Ee-noo! [gasps] [screaming, desperate, crying] EE-NOOO!` |
| **[S]** A tag has to describe something you can **hear**. A vague one can be read as a sound effect. No `[standing]`, no `[grinning]`. | `[hoarse, small, lost voice]`, never "she looks at her hands" |
| **[S]** Dots add a pause and weight. Capitals add emphasis. Marks give the rhythm. Pauses are `[short pause]` and `[long pause]`; the old break tags don't work. | `Neh teh-koo... TEH-sah aah-thah. [quiet sob]` |
| **[S]** The voice matters most. A voice that has never shouted can follow `[shouting]`, but less reliably. | If a scream comes out polite, Jessie acts it and Voice Changer puts it in her voice. It keeps cries, breaths and timing; turn Expressive on. |
| **[S]** Lower stability gives more emotion and more misses. v4 has only Stability and Similarity, no Style or Speed. | Near 30 for screams and crying, near 45 for the rest **[G]**: our numbers to start from, not theirs. |
| **[G]** Asking for the same text twice gives two of nearly the same thing. Jessie, 28 December: "can you make the takes differently or describe them differently so that it doesn't come out the same?" | A line that needs takes has them in `M.takes`: the same words, each take with a name, its own acting and its own first direction. The script stops if two takes open the same way. |
| **[S]** Jessie, 28 December: "the amount of times that you tap is supposed to affect how loud you are, so you should also reflect that in the voice lines that need it." | A line you tap has one take for each loudness, named by the tapping: *barely tapping, a whisper* (no letter), *tapping slowly, her own voice* (`b`), *tapping steadily, a shout* (`c`), *as fast as you can, a scream* (`d`). The game picks between them. |
| **[S]** Jessie, 28 December: "the yelling is supposed to get the moms attention if she's already there it should stay the same." | Only the yelling has a take for each loudness. Everything said after it has one, whoever heard her. |
| **[S]** v4 reads exact sounds (IPA) between slashes. | The phone page has them on a second button, for a word that comes out wrong: `/auliˈnai/`. |

Every spoken word is **spelled by sound**: Keilan with `say.py`, Castilian with `castilian_sound.py`. A mission can carry its own acted lines
in `M.act`; `voice_script.py` stops if one of them says anything but the line, and warns when a capital leans on the wrong syllable.

**A page to copy from on a phone.** `python3 tools/scripts/copy_page.py the-last-line OUT.html` makes it: one line at a time, one tap to copy
the line, one tap for the file name, a tick when it is done. Every take is an entry of its own, with its own file name (`lisuna_last_05`, `_05b`, `_05c`, `_05d`). It is put on claude.ai as a private page for Jessie
([The Last Line](https://claude.ai/artifact/H6Z95iHhrdKHUEyEJtZSeC), 28 December). Not tried on a real iPhone, only on an emulated iPhone 13.

**Recordings go in on the same page.** Jessie, 28 December: "Can you make the artifact so I can just drop the file within the artifact and you can access it from there?" **Add recording** takes
the file for the line on the screen, whatever the file is called; **Choose recordings** takes many at once and files them by name. The page's file store doesn't take sound, so each file goes into
its database in pieces: `takes/NAME` says what is there, `parts/NAME~0`, `~1` … hold it. To bring them into the game: read the collection `parts` as a file, then
`python3 tools/scripts/take_in.py PARTS.txt`, `python3 tools/scripts/voice_table.py last source/main/055zzzzzzx-last-voice.js`, build, test, and make the page again so the lines are ticked.

## Castilian, sounded out

Jessie, 23 December: "For the Castilian lines, can you also sound them out phonetically?" The sheets with Castilian in them
(The First Encounter, Follow the Castilian) give each line both ways. Scripts without a sheet have a `castilian-sounds.md`:
[The Trade](lisuna/day-02/the-trade/castilian-sounds.md), [The Sisters, free on paper](lisuna/day-02/the-sisters-free-on-paper/castilian-sounds.md),
[Two Steps Out](lisuna/later/two-steps-out/castilian-sounds.md), [What Did He Say](mateo/voyage/what-did-he-say/castilian-sounds.md),
[What You Paid For](mateo/ash-vale/what-you-paid-for/castilian-sounds.md), [Four Men](mateo/ash-vale/four-men/castilian-sounds.md).
The Hungry Men has its Castilian both ways in its own ElevenLabs sheet: a sounded-out table per voice, under the real spelling.
Made by `tools/scripts/castilian_sound.py`. The rules are for modern Castile, like Mateo's recorded takes; no Spanish speaker
has checked them yet.
