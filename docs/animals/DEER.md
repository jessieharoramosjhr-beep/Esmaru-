# The deer (research for the new model, 30 Dec 2026)

Work sheet 95. **[S]** sourced, **[G]** a game inference. Most lines come from search extracts, not from the whole page; that is said where it matters.

## 1. What the island really had
- **No wild deer ever lived on the Canaries** ([WILD-ARRIVALS-RESEARCH.md](WILD-ARRIVALS-RESEARCH.md): "Wild deer have no historical basis on the Canaries") **[S]**. Jessie asked for the deer to stay and get a new model. Tell Jessie this plainly when the deer is shown.
- The nearest wild red deer is the **Barbary stag** (*Cervus elaphus barbarus*) of Algeria, Tunisia and Morocco **[S]** ([range](https://earth.com/endangered-species/cervus-elaphus-barbarus-2)). The game's deer is modelled on it: if any deer had been brought over, this is the likeliest **[G]**.

## 2. The look
- Smaller than other red deer, dark brown, with some white spots on flanks and back; the antlers lack the bez (second) tine **[S]** ([Barbary stag](https://en.wikipedia.org/wiki/Barbary_stag), search extract).
- Its near relative, the Corsican deer: hinds 75–90 cm at the shoulder **[S]** ([Wikipedia](https://en.wikipedia.org/wiki/Corsican_red_deer)); males 105–120 kg, females 70–80 kg, shorter legs, simple antlers of about two to three tines **[S]** ([Cervo sardo](https://issuu.com/cicitalia/docs/cervosardo_digitale-eng)).
- Red deer in general: stags 105–130 cm, hinds 95–115 cm **[S]** ([Zenodo](https://zenodo.org/records/6514513)).
- **Chosen [G]:** stag 1.10 m at the shoulder; antlers about 65 cm with brow, middle and a top fork (5 points a side), no bez tine; pale rump patch, dark line down the back, dark spot at the lower lip, the gland slit before the eye, a brush of hair on the hind shank, a mane on the stag. Coat numbers in `tools/animals/deer/fur.py`: `stag` and `hind`.

## 3. How it lives
- Feeds and ruminates in turns of five to nine hours; stags hardly feed in the rut; stags outside the rut keep in bachelor groups **[S]** ([activity](https://www.wildlifeonline.me.uk/animals/article/red-deer-activity), [groups](https://www.wildlifeonline.me.uk/animals/article/red-deer-behaviour-social-structure), search extracts: the site is not open to this environment).
- Lies about a third of the time without flies, 71 % on bad fly days; hinds graze 79 % of the time before calving, 39 % after **[S]** ([Durham thesis](https://etheses.durham.ac.uk/id/eprint/5860/1/5860_3275.PDF)).
- On the watch it stands with the head upright **[S]** ([Durham](https://durham-repository.worktribe.com/OutputFile/1210606)); more so where it is disturbed and far from cover **[S]** ([Jayakody 2008](https://researchonline.jcu.edu.au/42540/1/42540%20Jayakody%20et%20al%202008.pdf)).
- Black-tailed deer, another species, hold the tail up in flight **[S]** ([AGRIS](https://agris.fao.org/search/en/records/65dfe7ac4c5aef494fe68aec)).

## 4. Gaps and what the game makes of them
- **The game's own [G]:** antlers fall in early spring, grow through the summer and are whole from autumn on (red deer in general do so; no page read for the Barbary kind's months). A few hinds follow one of them; a calf goes with them from spring to autumn. They see somebody at 26 m, run from a runner at 18 m and from a walker at 11 m, at about 7 m/s, all when one goes; then they stop and look back. The big stag roars in autumn.
- No measured stride or gait numbers for red deer, no flight distance, no good source for the alarm bark and the stiff-legged bounce, no shoulder height for the Barbary stag itself.

## 5. In the game
`source/main/055zzzzzzzzzz-deer.js` (`DEER16`), made with `tools/animals/deer` (README there), tested by `tests/deer-look.cjs` and `tests/deer-world.cjs`.
