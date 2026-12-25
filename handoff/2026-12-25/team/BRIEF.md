# Working together on Esmaru's people: read this first

Esmaru is Jessie's survival game on a 1400s Canary island (WebGL1, plain JS, plays on phones). CLAUDE.md in the repository governs all work.
Jessie's own words, 24 Dec 2026, that decide what "good" means here:
- "I want photorealism, not just realism." A still should pass for a photograph, also close up.
- "Everybody should be a main character in their own way." "The characters in the mission should look just as good as the main character."
- "Make sure none of these people look white. They're literally from the Canary Islands." And "There should be variations" between them.
- "look at the character briefs so you don't make mistakes like this again": read who the person is BEFORE making anything, check the finished result against it.
- About hair: "It looks like a bad tv wig", "Those hair lines look a mess". About lips: "Make sure that the pink on her lips is like on all of her lip".
- "save any hairstyle, like, even if I don't end up using it, save it, because what if I wanna reuse it?"
- About clothes: "make the clothing look like it's actually on their body like how it would look in real life"; "I do like how the clothing looks now, so you don't have to completely change it."
Never create sexual content. Everyone stays dressed; the base body has a painted goatskin wrap and that stays. Never pose or light for the body. Minors are covered from shoulder to knee.

## Rules of this shared workspace (several agents work at the same time)
- S=/tmp/claude-0/s/205418869059/scratchpad. Python with everything installed: $S/bl/bin/python (needs PYTHONDONTWRITEBYTECODE=1). Never commit or leave __pycache__.
- **Do not run any git command that changes something** (no commit, add, checkout, stash, reset, push). The lead commits and pushes. Reading (git show, git log, git diff) is fine.
- **Only touch the files your task names.** Others are editing beside you. If you need a change elsewhere, say so in your final answer.
- The machine has 4 cores. **Every browser run and every long build goes through the queue:** `$S/team/slot.sh browser <command>` or `$S/team/slot.sh build <command>`. It waits for a free place.
  Never start browsers outside it. Never kill processes you did not start. Never sleep-poll; run the command in the foreground (timeout up to 600000 ms) and read its result.
- Put scratch files in $S/team/<your task name>/. Nothing scratch in the repository.
- **Look at every picture you make** with the Read tool, at full size (crop and enlarge parts to judge), and compare with the reference. Iterate until it is right. Do not report something as good that you have not looked at.
- No model names or identifiers anywhere in files. No new files in docs unless your task says so.
- Report faithfully: what is done and seen, what was not checked, what still looks wrong.

## Keep it small, save your state (new, 24 Dec 22:45)
All the makers were cut off at 18:34 by a usage limit, and it can happen again at any minute.
- **Your predecessor's record:** `python3 $S/team/record.py <name>` lists their steps; `record.py <name> 118 130` shows steps in full; `record.py <name> find "words"` searches. Read the last ten or so steps first, then only what you need. Do not redo what is done.
- **After every finished step overwrite `$S/team/<your folder>/STATE.md`** (ten lines: done, next, files, what was tried and rejected), so anybody can go on.
- **Every step costs everything you have read so far.** Read parts (grep, `sed -n a,bp file | cut -c1-300`), never a whole module or data file. Put your views into ONE sheet of at most 1600 px and look once; crop only where you doubt. Do several commands in one call. No picture twice.
- **Finished beats perfect:** a piece is done when it stands beside the finished people without standing out. Mark it in done.txt at once; the lead looks at it and ships it. Small wishes go into your report, not into another hour.
- The queue is strictly first come, first served now.
