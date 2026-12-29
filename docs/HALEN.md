# Halen Reed

For whoever makes his model, his clothes or his scenes. Part 1 is how he looks and what Jessie decided about it. Part 2 is Jessie's own page about him, as they sent it.

**What may be built now: his model only.** His story, his brother Joss, the house and the scenes wait until Jessie says so (29 Dec 2026: "Let's begin making his model").

## 1. How he looks

### Jessie's words, 29 Dec 2026

- "Let's begin making his model."
- "He should for his people, but he also shouldn't. Like, you should read the document that I had sent you because it literally explains his backstory. He has been not around them."
- "Make sure to add his beard style, his hairstyle, his eyebrows, his facial features. And even his like little details on his face, like the freckles and stuff, add that to the character customization as something that is interchangeable."
- "Obviously, his character model is going to be set, but like the way that everybody else's models in there as well."
- "Make sure to give extra attention to his eyes and nose. I really don't want him to look like white or Spanish."
- That the reference was made from research on archaeological finds of the Canary Islands, and: "maybe you should do some research on that and also kind of like, add that into this." The research: [the faces of the first islanders](research/FIRST-ISLANDERS-FACES.md).

Later that morning, about pictures of the model:

- "His neck and body don't look right to me, his nose is still wrong and jawline, he should look exactly like in the photos, compare from every angle in the photos I provided."
- Asked whether a body like the photos' was likely, and offered his size and outline from the photos with a somewhat flatter chest and a stomach that is lean and firm instead of deeply cut, a body got from work and not from a gym: "Ok let's do your pick." The face stays exactly as in the photos.
- "Also the skin tone seems a bit off as well."
- "Do you see how you had the bodies aligned side by side? You need to match that more closely, the way that you did with the face." Then a fifth picture: his whole build from the front, arms out, on white.

### What that means

- **He is a Reed**: brown, near Ivo and Willa, dark hair, near-black eyes. Never white, never Spanish-looking.
- **He is not of the village any more.** Ten years alone beside the caves: more sun and salt than anyone (copper hair ends, freckles, a browner nose and forehead), hair he ties himself without a mirror, a beard nobody trims, scars, mended things. No village ornament on him that somebody else would have had to give him. [G]
- 27 years, 171 cm (his sheet), lean and strong from climbing, hauling and splitting wood.
- **Scars:** a thin one across the right breast from the collar bone, both upper arms, the left side of the belly (his sheet); and on the inside of the left forearm, where he fed his brother once ([J] page: Joss "looked at the arm, and then at his throat. Halen has the scar and doesn't explain it"). None at the throat: Joss only looked at it.

### His pictures

[Face](concepts/halen/face.jpg) · [whole figure, night watch](concepts/halen/night-watch.jpg) · [arms out, and close](concepts/halen/whole.jpg) · [plain hide tunic](concepts/halen/plain-tunic.jpg) · [his build, on white](concepts/halen/build.jpg)

**How the model is held against them:** the same view, the same size, laid over each other, and the distance read off in millimetres (`tools/people/photofit.py`): face, neck and jaw first, then the outline of trunk, arms and legs. Colours are read off the picture and the screen in the same places, in the same light.

They show the look to aim for. They are never put in the game (Jessie, 29 Dec 2026: "I didn't want you to use the AI reference").

### Clothes on the pictures

- **Plain:** a sleeveless knee-length tunic of goat hide with the short hair on, whip-stitched at neck, armholes, hem and side; a plaited belt with a knot and two ends; laced hide sandals.
  Made: `tools/wear/sets/halen-plain.py`. His skirt stands off his legs like thick hide does and does not cling to them (docs/CLOTHING.md, `S.cone`). He owns one tunic and sleeps in it.
- **Night watch:** a cloak of long black goat hair over the left shoulder down to the calf, torn and stitched, with a red-ochre patch and a bone toggle; a broad stitched strap across the chest; a dark sash; a plaited rush belt; a coil of cord, a netting needle and a piece of net at the right hip; a pouch at the left; a dark hide wrap with a stitched ochre band and bone bars over a torn, mended under-skirt; plaited wrist cuffs; laced sandals; a carved bone fish and a shell on a dark cord.
  Made (1.14.50): `tools/wear/sets/halen-night.py`, everything on the picture, only that two splinters of bone hang where it has a shell. Gone over once more in 1.14.51, colours measured on both pictures in the same places: hide, sash and skirt darker, the mane a thick collar that stands up, the red piece twice, seen from the front and from behind, with a seam across, a belt of twisted rope, folds in the skirt, real grain on bag and strap, and the long goat's hair drawn as hair. Only a scene puts it on him, by name (`dna.wear16 = 'halen-night'`); taken away again, he has his tunic. That he keeps the tunic for every day is a small default of ours: Jessie's to change.
- No metal, wool, linen or cotton: hide, rush, palm, plant cord, sinew, bone, shell, red and yellow earth.

### How far he is (29 Dec 2026)

- **In the game's files since 1.14.49 (tunic) and 1.14.50 (night-watch clothes), and nowhere in the story.** Nobody meets him until Jessie gives him his place. Anyone whose `castId` is `orig.halen-reed` is drawn as him.
- **What he starts from:** the head and body every person made here starts from, a free one in the public domain (MakeHuman, CC0, `tools/leads/base`), then reshaped, fitted to Jessie's pictures, sculpted and painted. His build stands on the bones and muscles worked out for Mateo.
- **Measured against the pictures:** outline of the body with the arms out .8 mm off on average, front .9 mm, back 3 mm. Dressed: chest .267 of his height across (picture .272), hem .224 (.237).
- **Hair on his body (1.14.51):** 30,000 hairs, each drawn as itself: forearms, shins and calves as on the pictures, brown with sun in it, fewer on the thighs, armpits and a little under the navel; his chest is bare, as on the pictures. `BODYHAIR` in his cast file, grown with `tools/hair/body.py halen-reed`.
- **Hair, eyes and lips once more (1.14.51),** measured on Jessie's portraits: the hair is 1.9 times as wide as his face (on the picture 1.86; it was 1.5), with a bigger knot and round, open curls; nearly black, with copper in about one lock of seven. The whites of his eyes are warm and lie in shade (on the picture 160/130/115; they stood out white). His lips are dull and dry with fine creases: their colour had been right, only the wet shine was wrong. From his eyes to where his lips meet is 69.7 mm on the model and 70.3 on the face sheet; a picture taken from close by makes it look longer, so measure on the model, not on a close-up.
- **Mouth and lids (1.14.51):** the lining of the mouth had stood .8 mm off his lips at the corners, and 71 points of the lids lay a little inside the eyeball, because the last steps of his face moved only the skin. `close()` and `clear()` in `cast/halen-reed.py` put both right; `tools/creator/check.py` (row 15) finds such things on anybody.
- **His face from a hand's breadth away (1.14.52),** beside Jessie's portrait in the same light: a white gloss on lip, chin and nose had made him look like plastic. `dry` in his cast file (0 to 1) takes the skin's own grease off (`uDry16`, `055zzz7a`), with a soft shine left on brow and nose. Brows near black; the moustache painted hair by hair with a border that thins out (on both pictures 93/65/45); freckles fewer and paler, one has to look for them; two light creases between the brows (`frown()`); more shade under the eyes; fine relief in skin and lips, because colour alone looked painted. The shape of his face was not touched. What still differs: the portrait's skin has more coarse, uneven colour on the cheeks, and its stubble runs on under the chin.
- **His head (open):** Jessie, 29 Dec 2026, on the pictures of 14:01: "I think the head is too, like, it's not wide enough" and "It's not long enough, and it also doesn't come out long enough from the side". Measured and being changed for the next version. When comparing, stand the lens where the pictures' lens stood (about two metres): the lab's head view stands 68 cm from his face and makes any head look some five percent narrower.
- **Not done:** shoulders as finely worked out as Mateo's for arms above the head, his beard, hair, brows and marks as parts in the character customization. His sheet says 171 cm; the model is about 173.
- The patches on his arms in the game's pictures are the game's own dirt. It washes off.

### Where he is made

| What | Where |
|---|---|
| face, skin, beard, scars, build | `tools/people/cast/halen-reed.py` |
| body: Mateo's bones and anatomy, his own build on top | `tools/people/mateo_body.py` |
| hair, for anyone to wear | `tools/hair/styles/half-tied-curls.py` |
| the plain tunic, belt and sandals | `tools/wear/sets/halen-plain.py` |
| hair on arms and legs | `tools/hair/body.py`, `055zzz7r-body-hair.js` |
| the night-watch clothes; net, bag, cord, shaggy hide | `tools/wear/sets/halen-night.py`, `tools/wear/gear.py` |
| both outfits standing, walking, running, kneeling | `tests/skirt-over-legs.cjs`, pictures in `qa/skirt-over-legs/` |
| him on the island: day, dusk, fire, beside his family | `tests/halen-look.cjs`, pictures in `qa/halen-look/` |

## 2. Jessie's page

*[J] is what Jessie decided on 28 December. [C] is canon already in the game files. Everything else on this page is a proposal.*



### Who Halen is

Halen Reed is 27 and lives alone beside the Pale Ones’ caves, because his brother is in there. [J] He is a possible love interest for Lisuna, who is now 20. [J]

He grew up in the Reed household, the people who teach the island how to keep its doors shut at night. Ten years ago he opened one. The village has a word for that, aanvetan, a breaker of the Keeping. [C, the word] They stopped using his name and use that, when they mention him at all.

Manner: quiet, dry, out of practice with people. He always sits facing the door.

Hands: never still. He mends net, scrapes hide, splits kindling. They stop when he hears something.

What he knows: the Pale, up close. Which ones still answer, which ones hum, which ones you never turn your back on.

What he wants: one more night when his brother is his brother.

What he fears: that he will get it.

How he gives himself away: he talks about his brother in the past tense, then goes to see him every day.

Lisuna was ten when he left. She remembers a door that people walked past quickly, and nothing of him. They meet as strangers.

### His brother

Joss was the older one. He died at 19, and the Pale do not age. [C] Halen was 17 that night. He is 27 now, and his big brother is still 19.

The night of the door. Joss didn’t come back from fishing. The household said he was only late, and hope is what breaks a Keeping. [C] After dark somebody whistled outside, the call the brothers used between boats. Halen lifted the bar. Two people in that house died.

What he is now. Joss has been feral for a very long time. [J] Halen watches him. It is his brother and it is not the same person, and he knows both. [J] He won’t kill anyone to feed him, and he can’t let him go. [J]

The half whistle. Now and then the thing in the cave makes the first half of that call. It isn’t memory. It is only left in the body. Halen has never once answered it.

### When he comes to the house

Sometimes Joss comes to visit, a little sharper, because he has eaten someone. It doesn’t last, because the islanders know how to fight the Pale and there is little to eat. The Pale only start getting clever once the settlers come. [J]

The game already has three states for a Pale mind: feral, speaking and whole. [C] Joss moves through them as the settlement grows.

| When | Joss | What Halen gets |
|---|---|---|
| Before the ships | Feral. Speaking for a night, perhaps once a year | Half a whistle. Once, half his name |
| First settlers | Speaking, for a night or two at a time | Short sentences. A joke he had forgotten |
| The settlement grows | Speaking most weeks | Whole evenings by the fire |
| The town | Whole | His brother back, and he knows the price |

So every good visit means a death. Halen’s first thought is never “he’s back.” It is “who was it?”

Eating a person carries some of their memories over. [C] So Joss sometimes says things that were never his.

### The house by the caves

It is a small dry-stone house on the far shore, close enough to a cave mouth that anything coming out has to pass it. [J, by the caves] Daylight burns the Pale, so they come at night. [C] The player should be able to read Halen from the house before he says a word.

Two bars on the door, one inside and one outside. The outside one is for the nights he doesn’t trust himself to stay in.

Goat bones and shells on a cord across the path. They rattle when something passes. He knows by the sound how heavy it is.

A lamp that never goes out. The island says that where there is a lamp, a person comes home. [C] He tells people it is for seeing by.

Two stools. One is worn. The other is clean, because he wipes it.

Two fishing lines on the wall. One has rotted through. He hasn’t taken it down.

A flat stone outside, ten paces from the door, rubbed smooth. That is where Joss stops.

### Halen and Lisuna

He is the one person who won’t judge her for following Aulinai into the dark. She is the first person in ten years to sit on the other stool. All of this comes after Aulinai is dead, and it goes slowly.

The fire. She finds his light on the far shore. “Knock first.” “There’s no door.” “I know.”

The lesson. He teaches her the Pale: how a hungry one stands, how to back away, when to be still. He never says how he learned it.

The half whistle. It comes from the cave while they are mending net. His hands stop. She asks what it was. He says, “Nothing,” and goes out to look.

The door. She hears the story from Ivo first, told hard. Then she asks Halen. He doesn’t defend himself. The player can stay or walk home.

What it was like for her. Lisuna asks what Aulinai felt at the end. He tells her the truth, and it is kinder than what she had imagined.

The visit. Joss walks up to the fire. This is the scene below.

The morning after. They look for whoever died and carry them home. It is the first time he has gone near people in years, and he does it because she is on the other end.

The ships. More settlers land. The visits come closer together. Halen starts to look better, and that frightens her.

The name. He has to decide. See the endings.

### Set against Oren

Oren keeps his own Pale partner fed from his forearm. [C] Halen doesn’t feed Joss at all. Lisuna can meet both men and see two answers to the same love, and neither one is clean.

Halen tried it once, in the first winter. Joss came back sharper, looked at the arm, and then at his throat. Halen has the scar and doesn’t explain it.

### Scene: The Other Stool

Played as Lisuna, at night, by Halen’s fire. No music. The lines are in English for now; the Keilan is still to be written and checked.

1. Before. They are eating limpets. It is an easy evening, and the first time we have seen him laugh. The player can eat, feed the fire, or ask about the second fishing line.

Lisuna: Whose is that one?

Halen: It was my brother’s. He was terrible at it.

2. The cord. The bones rattle once. Not a stumble, a brush. Someone has lifted the cord to step under it. Halen puts his bowl down very slowly.

Halen: Don’t get up.

3. The whistle. From the dark comes the whistle. She has heard the first half before. This time it doesn’t stop. It is the whole call.

Halen shuts his eyes. That is the only close shot of him in the scene.

4. Joss. He comes to the edge of the light and stops on the flat stone. He is nineteen. He stands straight. Somebody else’s blood has dried down his front, and he has tried to wipe his mouth.

Joss: You got old.

Halen: You’re late.

Joss: Is there a stool?

Halen looks at the clean one. Lisuna is sitting on it.

The player chooses: stand up and give it to him, or stay where she is. If she stays, Joss sits down on the stone. He doesn’t mind. That is worse.

5. Almost normal. He asks about the boat. He makes fun of the net. For a minute it is two brothers and a guest, and Halen answers too fast, like a man trying to get everything in.

6. The wrong word. Joss looks at the fire. His face goes soft.

Joss: Mi madre me espera.

Halen leans forward. He doesn’t know the words, but he heard the voice. He thinks his brother is remembering something.

Halen: What did he say?

Lisuna has a little Castilian. She understood it: my mother is waiting for me. It isn’t a memory of theirs. It belongs to whoever he ate.

The player chooses:

Tell him. “He said his mother is waiting for him.” Then: “That’s not Keilan, Halen.” He understands before she finishes.

Lie. “I didn’t catch it.” He lets her. He finds out in the morning, and he knows that she knew.

Ask Joss. “Whose mother?” Joss looks down at his own hands for a long time.

7. Going. Joss stands up. For the first time he looks at Lisuna the way the Pale look at people. He sees himself do it.

Joss: I should go before I stop being good at this.

He goes back under the cord. It doesn’t rattle.

8. After. Halen picks up Joss’s bowl, which nobody used, and washes it. Lisuna helps him or lets him do it alone. Neither of them says anything until the fire is low.

Halen: That was the best he’s been in ten years.

She doesn’t answer. Hold on the lamp. Cut to morning.

### How it can end

Halen has never said Joss’s true name aloud since that night. In the game, a Pale One who hears their name knows who they were, stays Pale, and keeps away from whoever said it, out of guilt. [C] So Halen has always had a way to let him go without killing him. He hasn’t used it, because it would work.

He says the name. Joss understands all of it. He walks into the dark and never comes to the house again. Some mornings there is a fish on the flat stone.

He ends it. On a feral night, when it is almost a stranger. Lisuna can be there, or do it for him, or refuse.

He bars the door and keeps watching. Nothing is solved. She can stay with him in that or leave.

He stops warning people. The visits are so good now. Lisuna works out that he heard someone on the path and said nothing. This is his dark ending, and it ends the romance.

### Still open

- [ ] Is Joss the right name, and what is his true name?
- [ ] Who died in the house that night? Someone the village still talks about would make their anger easier to feel.
- [ ] Does Ivo hate Halen, or miss him? They grew up in the same household.
- [ ] When does Lisuna first find the fire? Her three days are nearly full, so it may belong after them.
- [ ] Does the village still count him? Kellan’s count of the living has no Halen in it. Leaving him off could be deliberate.
- [ ] Who did Joss eat in the scene? A settler the player has met would hit hardest.
- [ ] Does Linnet meet Joss? She is part Pale and doesn’t need flesh. He would be what Halen is afraid she is.
