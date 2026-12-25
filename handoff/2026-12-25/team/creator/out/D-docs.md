## The photographs and the light

*Tools: `tools/creator/tiles.cjs`, `tiles-lab.js`, `tiles-words.json`, `plates.cjs`. Test: `tests/creator-tiles.cjs`. Files: `game/characters/parts/tiles-<row>.jpg`, `tiles.json`, `plate-<place>.jpg`, `plates.json`.*

**What the author asked for** (Jessie, 25 Dec 2026): "have the features like eyes, nose, mouth, jaw (with photos) that the character can pick and adjust using that of our existing models"; "kind of like how in The Sims 4 ... has like the photos of like the eyes, of the different noses, of like the jaw lines, of the face shapes, head shapes, all of that"; and "never gives anyone a full character model".

**How a photograph is taken**
- Everybody is their own young twin at 25, in nobody's skin and one middle brown, before the same doorway. So the photos differ by the feature and by nothing else, and what you saw is what you get. [G]
- With the game's own programs for skin, eyes, lashes and hair. What is added belongs to a photographer: a real lens opening of 26 mm (16 exposures from different places in it, put together in linear light), so what lies behind or in front of the feature goes soft. [S] for the method: Potmesil and Chakravarty 1981, "A lens and aperture camera model for synthetic image generation"; Haeberli and Akeley 1990, "The accumulation buffer". [G] for the numbers.
- The lens stands 1.2 m away and is narrow. A face photographed from about 30 cm shows its nostrils' base some 30 in a hundred broader than one photographed from 1.5 m. [S] Ward, Ward, Fried and Paskhover 2018, "Nasal Distortion in Short-Distance Photographs: The Selfie Effect", JAMA Facial Plastic Surgery, doi 10.1001/jamafacial.2018.0009 (read through [Rutgers' own report](https://www.rutgers.edu/news/selfies-drive-self-image-and-may-lead-many-seek-plastic-surgery), not the full paper). A letter in the same journal says that the distance one looks at the picture from plays its part. So: one distance for all, and never near.
- One scale for a whole row, on the size of the head it will sit on: what looks broader in the row is broader. [G]
- The person looks to the left of the picture in every photo, toward the light. [G]

**Never a whole person.** After each photograph every triangle that can be seen in it is counted. An eye together with a mouth, or more than 30 in a hundred of the face, and the picture is refused; the tool then ends with an error. [G] The rows "face shape" and "hair" and the shapes h1 to h8 of "head shape" are photographed on the averaged head, which is nobody; the face shape stands against the light, so its outline is seen and its features are not.

**The words.** Each photo has a line, written by hand by somebody looking at it; it is also what a screen reader says. It tells what is seen: no names, no praise, nothing that ranks one nose or one tone above another. The tool keeps eight numbers about the feature's points as they were when its line was written (sums with random signs, which keep distances: Johnson and Lindenstrauss 1984 [S]) and says "look again" when they have moved more than .8 mm. [G]

**The four rooms.** Pictures of real places in the running game on the second day of the story, put out of focus in linear light through a round opening, so that small bright things turn into discs as they do in a lens. The light stands still while the person turns: only so can a shape be read.
