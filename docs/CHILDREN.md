# Children: whose face they have, and how a face grows up

Started 29 December 2026. For everybody who works on children, heirs, families and settlers in Esmaru.

Jessie, 29 Dec 2026: "make sure that this system is like amazing so that when you begin having children in the game or when there is children in the game that it can actually look like both parents and not look crazy." And on how much a child takes after each of the two: "I don't mind if it looks more like one parent, it should be random, and sometimes kids do look more like one parent."

**[S]** stands in a source. **[G]** is the game's own choice, drawn from sourced facts. **[J]** is Jessie's word. Where only the summary of a paper could be read from here (the full pages were out of reach), it says so.

## 1. What the research says

| What | Number | Tag |
|---|---|---|
| The skull is ahead of the face. At one year the head is 87.1 % as long as a grown one and its circumference is 87.5 %; both are close to grown at five | Farkas and others 1992, 1,594 people from 1 to 18 years (summary read) | **[S]** |
| The lower jaw is behind. At one year it has 80.2 % of its grown width and 66.6 % of its grown height | the same | **[S]** |
| So a small child has a high, round forehead, and eyes, nose and mouth crowded into the lower half of the head; the chin is short and lies far back | follows from the two rows above | **[G]** |
| The nose grows for a long time. In girls it is about grown at 12, in boys at 15; it stops at about 18 | study of nose size from 1 to 18 years (summary read) | **[S]** |
| The eyeball is large from the start: 20.6 mm long at one year, 21.4 to 21.8 at three, about 22.4 at six, 23.1 at ten, 23.7 at eighteen. That is why a child's eyes look big: 87 % of the grown size in a face that is only two thirds as high | three studies of the length of the eye (summaries read) | **[S]** |
| The change of the head's outline with the years can be drawn as one smooth bending of the whole shape ("cardioidal strain"), and people see the same person getting older in it | work on the growth of faces since the 1970s (summaries read) | **[S]** |
| A face runs in the family, but not wholly. In 762 pairs of a father and his child, parts of the face followed the father by 34 to 82 % in sons and 32 to 72 % in daughters, depending on the part | Hoskens and others 2018 (summary read) | **[S]** |
| Brown eyes come through more often than blue ones, but two people with one brown and one blue pair can have children with either | common knowledge of inheritance; no source was read for the numbers the game uses | **[G]** |

**Gaps.** The tables of the AnthroKids study (children's head height, stature and shoulders by age, 1977) could not be read from here, so the size of the head between one and five years and from five to sixteen is drawn through the points above and is **[G]**. No study of Canary Islanders' or Castilians' children was found. Nothing was found that measures how one child leans to one parent as a whole; the spread in the game is **[G]**, wide on purpose because Jessie wants it random.

## 2. What the game does

**A child's face is made of its parents' parts, and only of those.** Every made face in the game is nine parts (forehead, brows, eyes, nose, cheeks, mouth, jaw, chin, ears) on a skull, all taken from the models of our own people. A child's skull lies between its parents' skulls. Each of the nine parts leans to one of the two, by 60 to 95 of a hundred, and takes the rest from the other (`MADE16.born`, 055zzz7f). **[G]**

**How much of each is chance.** The child draws one number for its whole face, mostly near the middle and sometimes far to one side. From it follows how many parts lean to the mother: at least two, at most seven of nine. So most children are plainly a mixture, some are "all their mother", and none is a copy. **[J]**, the spread **[G]**

**Brows, jaw and chin** go seven times in ten with the parent of the child's own sex, so that a daughter of a heavy-jawed father is not always given his jaw. **[G]**

**Skin and eyes** lie between the parents' real tones: one of our finished people gives the tone their model has, a made person the tone of their face. Eyes are the browner parent's three times in four. Among the Keilan nobody gets grey or blue eyes from nowhere. **[J]** for the Keilan, the odds **[G]**

**The head grows.** The shape lines of a baby and of an eleven-year-old are used only for what *changes* with the years, never as a face: the change is laid on the child's own grown face. At one year less than half of what makes the face its own can be seen, and more each year until sixteen. Brows, nose, jaw and mouth come later than skull and eyes, as they do in life. **[S]** for the order, the curve **[G]**

**Boys grow longer.** Up to ten both sexes run the same. From then on a boy's face is a little younger than he is, and it is done at eighteen, two years after a girl's, because nose and jaw go on that long in boys. **[S]** for the order, the pace **[G]**. So a daughter at fourteen already looks much like herself at twenty-four, and a son does not yet.

**What is small stays soft.** Brows are thin and light, lips pale, freckles and moles come with the years, the throat is smooth, milk teeth are small. **[G]**

**The rest of the child:** the game's own growing body carries them (it knows every height from the first year on), dressed in the same sewn clothes as grown people, cut to their size.

**When nobody knows the parents** (settlers' children, old saves), the child gets a face from its people's lists. A child in an old save who still has the old look gets its new face the first time it is met; the look of the grown player is never changed that way.

**When the child is grown and played,** the water shows the face the child grew up with. Nothing is drawn again.

**From the first moment.** The child has its face at birth. The older marks (the ones the first-person arm, people far off and the next generation read) are set to match it.

**On the prompt** the player's own child is "Your daughter" or "Your son" instead of "Stranger". **[G]**, two small words of ours, open to change.

## 2b. What playing it on the pad found (29 Dec 2026)

- A number called `PEOPLE16.near` had taken the place of the function of the same name that loads whoever stands near. In the creator all was well; in play nobody of our models would have loaded. It is `fineAt` now. **Never give a setting the name of a function on the same object; search for the name first.**
- A birth in play mixes inside `LIN119` and never passed the hook on `LIN119.mix`: the face came a second later. Now also at `processEnt`.
- Skin that is wholly under cloth, and linen that is wholly under wool, is not drawn any more on people we dress (`cover` and `layers` in 055zzz7x). With an arm swinging it came through on a child of seven.
- The short hair under long locks (Lisuna's own style) ended in straight cuts like paper at the nape. `tools/hair/tips.py` gave it tips.
- **No heir could reach the water at all.** `run()` in 055zzz7j called `parentIds`, a name that only exists in the module's first half (`H.parentIds`); the error was caught, written to `HEIRFACE16.err`, and the story went on. The tests with a stand-in page had been made before that line. A caught error is still an error: a test that opens the real page has to print `HEIRFACE16.err`.
- The page at the water had 14 seconds to appear and its files 6; then the story went on without it. It is 40 and 30 now.
- After the water she stood in the old wardrobe in rags until her clothes had been sewn a second time: the copy at the water became her, but its clothes were thrown away. `WEAR16.rename` now takes them along.
- A skirt used to hang from a shorter waist at its full length and lay on the ground, with the shoes through it. `carry()` in 055zzz7x now first makes everything smaller by as much as the waist sits lower. The saya ends a hand above the ground, as country women wore it (`docs/research/CASTILIAN-DRESS.md`, **[S]**).
- Toes came through a child's shoes, and a scrap of the shoulder seam stood up in the collar (`tools/wear/fins.py` took it out of both sets).
- A new world resets the settings: `S.made16 = true` has to be set after `startGame`, and in a free world one is Mateo only by choice (`asFounder16`).

## 3. How to try it

- `node tests/children.cjs f1,f2,m1,m2,parents 7,14,24 front,side,whole` makes children of Lisuna and Mateo and photographs them as a child, half grown and grown. The number is the child: `f1` is always the same daughter. **Kept as a test only** (Jessie: "Use it as a test tho ... save it just in case it does become part of the story").
- It also measures them: of all 666 possible pairs of our 37 people, Lisuna and Mateo have to be among the first seven that explain the child's face, with both of them in it.
- `node tests/children-pad.cjs daughter` (or `son`) plays it on the virtual Xbox pad: born in the game, walked up to at seven and at fourteen, grown, played, a new hairstyle in the water.

## 4. Sources

- Farkas LG and others, "Growth patterns of the face: a morphometric study", 1992: https://pubmed.ncbi.nlm.nih.gov/1643058/ ; on the head's size at one and five years also https://pmc.ncbi.nlm.nih.gov/articles/PMC8754034
- Growth of the nose, 1 to 18 years: https://pubmed.ncbi.nlm.nih.gov/3579170/
- Length of the eye by age: https://eye.hms.harvard.edu/publications/axial-length-and-corneal-curvature-normal-eyes-first-decade-life , https://pubmed.ncbi.nlm.nih.gov/30339640/ , https://pubmed.ncbi.nlm.nih.gov/34116120/
- The outline of a growing head: https://eprints.whiterose.ac.uk/185518/ , https://www.semanticscholar.org/paper/Modeling-Age-Progression-in-Young-Faces-Ramanathan-Chellappa/e55ed786324f0893d560c80ed40bc3faa5cf13f6
- Hoskens H and others, 2018, "Spatially Dense 3D Facial Heritability and Modules of Co-heritability in a Father-Offspring Design": https://www.frontiersin.org/journals/genetics/articles/10.3389/fgene.2018.00554/full
