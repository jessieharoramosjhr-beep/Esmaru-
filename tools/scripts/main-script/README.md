# How the Main Script is made

`python3 tools/scripts/main_script.py` reads every script and writes the book (Word and PDF) into
[docs/scripts/main-script](../../../docs/scripts/main-script/). It takes about half a minute.
`python3 tools/scripts/main_script.py --check` builds nothing: it says whether any script is missing from the book, and
lists every line that isn't word for word in its source.

Never edit the book itself. Change the script it came from, then make the book again.

| To change | Edit |
|---|---|
| The words of a screenplay | its own Word file in `docs/scripts/`. Only the playable part goes into the book |
| The words of a scene that only exists in the code | the code, and its copy in `text/` |
| The words of the valley's people | `game/story/dialogue/`, `game/story/quests/` |
| The order, a chapter's card, the cast, the big choices, what was left out | `book.py` |
| How the pages look | `main_script.py`, from "Styles and page furniture" on |

## A new script

Add one line to `book.py`, where the scene plays:

- **Finished and in the game:** a `doc(...)` (screenplay) or `txt(...)` (a file in `text/`) line in `STORY`.
- **Unfinished:** a line in `UNFINISHED`, and a `here("its-id", "one sentence")` line in `STORY` where it will play. That
  makes the "Not finished yet" signpost in the story and the "Belongs after" line on the script.
- **An idea for later:** an `idea(...)` line in `CONCEPTS` and a file in `text/` that starts with `c-`.

When an unfinished script gets built, move its line from `UNFINISHED` to `STORY` and take the signpost out.
Numbers, contents, page numbers, links, the cast's pages and the lists at the back are worked out each time.

## The marks in text/*.txt

The first line says where the words come from: `source: path, path`.

| Mark | What it is |
|---|---|
| `== The question` | a scene |
| `-- If she knocked` | a branch |
| `> She stops.` | what somebody does |
| `@ WILLA \| quietly \| Sit.` | a line. The middle part can be left out |
| `@@ LISUNA \| Keilan \| quietly \| Nen romatami. \| My knot.` | a line in another language, with its English |
| `? Leave the bowl` | a choice |
| `~ TO SETTLE \| ...` | a shaded note. Notes about something to settle are also listed at the back |
| `\|\| a \| b` | a table row. The first one is the header |
| `+ ` / `* ` / `o ` | Decided / Proposed / Open, for the concepts |
| anything else | words on the screen |

Needs python-docx, pypdf, Pillow and LibreOffice.
