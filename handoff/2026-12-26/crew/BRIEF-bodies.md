# The six bodies, and life in everybody's eyes (26 Dec 2026, from the lead)

Read in this order: this file; `$S/crew/NOTES.md` from 12:51 on; `$S/crew/COMPANY.md` parts 1, 2, 5, 5b; the sheet of each person you touch (`$S/crew/<slug>.md`); `tools/people/README.md`. S = $S.

**What Jessie asked (say "they"):** new models for the crew as good as Lisuna's people; "photorealism, not just realism"; "Everybody should be a main character in their own way"; and today of Mateo: "Fix his body model (s) to fit that photo realism". What they turned down on Mateo's body: too much of a bodybuilder; clothes that make him look huge. Movements "extremly natural", no arms sticking out. Clothes must rest on the skin, so a body has to be right before anything is sewn on it.

**The tree:** `$S/wCrew` (`. $S/crew/env.sh`). Nothing in it is committed; do not commit, do not push. Six heads are done in it: nobody changes a face, except where this file says so.
**The computer has four cores and three other pieces are being finished on it.** Heavy steps only through `$S/crew/person.sh` (one at a time, low priority). A browser only through `exec 9>$S/tmpjs/qC.lock; flock 9; nice -n 12 ...; 9>&-`. Never two browsers of ours at once. Rebuild the game (`python3 build.py`) only when nobody's browser run is going on in this tree: take the same lock for it.
**Disk:** 9 GB left. Delete your own temporary pictures.

## Facts to start from
- Heights and weights: COMPANY.md, "Bodies and clothes". As they stand: Arkaitz 180, Battista 170, Samuel 168 (171 straight), Diego 166, Tomás 164, Inés 163. The old models are 172 to 182 cm. Gil 177 is right.
- The game works out everybody's bones from `dna` (`cast.json`, embedded in `029`): `bodyDims` in `006:558`, then `011:332` measures them on the shared body, `055zzi-body-composition.js` changes `dna` with food and work, `055v` shortens the lower arm. Mateo stands on bones of his own instead: `characters/don-alvaro/model.json`, `055zzz7l:91` (`Object.assign(D, e.dims)`), and his dump gets his own body from `tools/people/mateo_body.py`.
- **Wrong today:** the dumps of Gil, Fray Tomás and Battista (`$S/people2`) have trunk .41 m and leg .96 m; the game now gives them .34 and 1.04. Inés has .377 and .954 in both. Arkaitz, Samuel and Diego have .35 and 1.03 in both. A real man of 1.77 has his hip joint about .92 to .94 m above the ground (measure it against a source: look for body segment tables, e.g. Drillis and Contini, or Winter), so the .96 bodies are the natural ones and the game is stretching legs and squeezing trunks. **Find out what does it, and since when, before you mend it.** Gil is live in the game with clothes sewn on the .96 body: whatever is decided must leave him right, dressed.
- The far figure (beyond 22 m, 10 m on a phone) is drawn by the game from the same `dna`. If height and build are changed there, far and near agree by themselves. Its colours and clothes come with the clothes round.

## Files
Write only what your task names. If you need something shared changed, say so in `$S/crew/NOTES.md` (time, who, what). Pictures: `$S/crew/bodies/<slug>-*.jpg`. LOOK at every picture with Read before you go on, as somebody who has never seen the person.
No names of AI models anywhere, no scratch paths as defaults in files that go into the repo, `HH.on` owners only from the list in CLAUDE.md.
