# Her people: how they see her (Kaisola) · design doc, not built

Jessie, 21 Dec 2026:
- "how the player plays within the 3 days to really affect how her people see her";
- "her people could absolutely hate her, but it's not black and white";
- "make sure that her people are doing shit… they all have roles";
- then: "just write a doc, and then we'll go off of that for now".

This is that doc. Nothing here is in the game yet. The research for the trades is in docs/ISLAND-PEOPLE-1495.md.
The rules for what she can do to her own people are in docs/plans/LISUNA-OPEN-DAYS.md §2d: words, a thrown thing, at
most a shove, never a fight.

## How they see her: three things, not one

**Jessie, 21 Dec: they start out thinking well of her.** At the beginning of her three days, her people's view of her is
already high. It drops only if the player is cruel to them. A player who is at least decent keeps it high, and someone
whose view is high enough is someone she can confide in (docs/plans/LISUNA-UNRAVELING.md, question 4).

Each of the fourteen keeps three numbers about Lisuna, from −5 to 5:
- **Warmth:** do they like her.
- **Trust:** do they believe her, and would they trust her with something.
- **Respect:** does she pull her weight; is she brave or only reckless.

So it is never black and white:
- **Hates her but respects her** (warmth −2 or less, respect 2 or more): a grudging line. Kellan: "Seven things I don't
  like about you. One I do. It's a good one."
- **Loves her but can't trust her** (warmth 2 or more, trust −2 or less): a worried line. Dara: "I believe what I saw you
  do. I don't believe what you say."
- **Hate** (warmth −3 or less, without respect): they turn their back and won't talk. She can still say she's sorry, and
  it counts (+1.2 warmth). It doesn't fix it.
- **Each person remembers what she did to them** (the last six things). They bring it up: "You walked off while I was
  talking."
- **Word gets round:** a third of each change reaches the rest of that person's house.

### What moves them

From the story so far, read from the save:

| Who | What | Warmth | Trust | Respect |
| --- | --- | --- | --- | --- |
| Everyone | she whistled with the Castilians ashore (`flags.heard16`) | | | −0.5 |
| Everyone | she spoiled the shore party's water | | | +0.5 |
| Oren | the fold kept / told | +1 / −2 | +2 / −2 | |
| Oren | caught watching over the wall | | −1 | |
| Oren | three or more goats penned | | | +1 |
| Oren, Ivo, Ralena | their family reply (kind +1, sharp −1) | ±1 | | |
| Dara | told with the right ending / the wrong one | | +2 / −1 | +1 / 0 |
| Asha | walked her home safe / took the bite for her / let her be bitten | +2 / +3 / −2 | +1 / 0 / −3 | 0 / +2 / 0 |
| Asha | lied about the path; warned her with the whistle | | −1 / +1 | |
| Lina | Asha bitten | | −1 | |
| Ralena | sharp at the supper | −1 | | |
| Amara | sat up with her at the door | +1 | | +1 |
| Willa, Kellan | ground the grain with Ralena | | | +0.5 |

From what she does with each of them:

| Act | Warmth | Trust | Respect |
| --- | --- | --- | --- |
| Helps with their trade, first time / after | +1 / +0.6 | +0.3 | +1.5 / +0.8 |
| Refuses when asked ("Do it yourself.") | −1 | −0.3 | −1 |
| A kind word | +1 | +0.3 | |
| A sharp word | −1.5 | −0.5 | |
| Walks off while they talk | −1 | −0.3 | −0.5 |
| Says sorry to someone who hates her | +1.2 | +0.3 | |
| Still to design: spreads something she overheard; throws something; shoves | | | |

### Where it shows

- **A line as she passes:** chosen by the three numbers, from four greetings plus a grudging and a worried one. A
  Keilan word may come first: warm "Kehi, Lisuna." (Good, Lisuna.); hate "Tole." (Go.).
- **The talk:** their greeting, what they remember, then what they ask of her. Five choices: help, refuse, a kind
  word, a sharp word, walk off. Helping takes 40 minutes and costs her body (055zzzx). Amara feeds whoever helps.
- **Ralena on the third morning:**
  - "Toma left something on our step for you." (the warmest person);
  - "Kellan won't come to the door. What did you do?" (someone who hates her);
  - or "People are talking about you. Not kindly. Not all of it untrue." (three or more cold).
- **Remembered into Mateo's time** (remember68), and **the island's record** (event71 'people16').

### Saves (optional)

`prep16.people16`:
- `op`: changes per person, as [warmth, trust, respect];
- `mem`: the last things she did to each;
- `help`: times she helped each;
- `met`: who she has met.

### Building it

- **Draft code:** a draft module was written on 21 Dec and taken back out before it was wired or tested. Build from
  this doc.
- **People in the world:** drawn as cast actors (c117Cast) in Lisuna's island, the nearest six within 48 m.
- **Movement:** they walk between their places on findPath. Anyone more than 70 m away is simply where the hour puts
  them.
- **Talking:** Y within 2.4 m, dispatched through 055zzzc like the other open-day scenes.
- **Out of the routine when the story has them** (they are not drawn):
  - Oren during the goats; Ivo at the pool; Ralena at the mill;
  - Asha at the spring from 17:18 on Day 2;
  - Dara at the fold before 09:00 and after 17:24.

## Their days [G]

Hours are the clock. "home" is inside. Everyone goes home when it gets dark (after about 19:48) except Ivo.

| Person | Keilan name | Trade | Day 2 | Day 3 |
| --- | --- | --- | --- | --- |
| Willa Reed | Vastarei | the Keeping | 06:30 door (watch); 09:00 work (kneel); 12:00 table (sit); 13:00 work (kneel); 18:00 rounds (watch); 19:36 home | 06:30 door (watch); 17:30 rounds (watch); 19:00 home |
| Ivo Reed | Vaanel | the watch | 06:18 ridge (watch); 12:00 table (sit); 12:48 ridge (kneel); 19:30 ridge (watch) | 05:48 ridge (watch) |
| Toma Fen | Kumelan | the pots | 07:00 work (kneel); 12:00 table (sit); 13:00 work (kneel); 19:24 home | 07:30 work (kneel); 10:00 home |
| Nessa Clay | Silonai | the hides | 07:00 work (kneel); 14:30 store (carry); 15:30 work (kneel); 19:12 home | 07:00 store (carry); 09:00 home |
| Lina Fen | Samelin | the smoke | 08:00 work (kneel); 18:30 home | 08:00 work (kneel); 17:00 home |
| Amara Vale | Anaimo | the table | 06:48 table (kneel); 11:30 table (carry); 13:30 table (kneel); 19:48 home | 07:00 table (kneel); 12:00 home |
| Soren Moss | Olvukos | the inland path | 08:30 path (sit); 17:00 home | 07:00 ridge (sit); 16:00 home |
| Dara Wren | Thelasi | the ledger | 09:00 work (knot16); 12:00 table (sit); 13:00 work (knot16); 17:24 home | 08:00 work (knot16); 11:00 home |
| Oren Clay | Hokalen | the goats | 06:30 fold (watch); 11:30 work (kneel); 13:00 fold (herd16); 19:00 home | 06:30 fold (watch); 09:30 home |
| Mira Vale | Ralena | the names | 06:30 work (kneel); 19:30 home | 07:00 door (watch); 09:00 home |
| Tobin Moss | Humelis | the roofs | 07:30 roof (reach); 12:00 table (sit); 13:00 roof (reach); 19:00 home | 07:00 roof (watch); 11:00 home |
| Asha Wren | Laumeni | the cord | 07:00 work (sit); 12:00 table (sit); 13:00 work (sit); 17:18 home | 08:00 work (sit); 10:00 home |
| Kellan Fen | Lakemon | the count | 08:00 work (sit); 18:00 home | 08:00 door (sit); 12:00 home |
| Bram Vale | Hovenas | the paths | 07:00 path (carry); 12:00 table (sit); 13:00 path (kneel); 19:00 home | 06:30 ridge (watch); 17:00 home |

## Their lines [G, for Jessie to check]

Greetings, from warmest to coldest: warm, neutral, cold, hate. "Grudging" is for someone who dislikes her but respects her. "Worried" is for someone who loves her but can't trust her.

### Willa Reed (Willa)

- **Warm:** “Lisuna. What did you bring?” She doesn’t wait for an answer. “Good. Sit.”
- **Neutral:** “What did you bring?”
- **Cold:** “Bring something, or keep walking.”
- **Hate:** Willa looks at me, counts something, and looks away.
- **Grudging:** “I don’t like how you talk. I like how you work. Count yourself lucky I do the counting.”
- **Worried:** “You’re a good girl with bad feet. They take you where they shouldn’t.”
- **Day 3:** “Every door barred. Every cord tied. Go home, child.”
- **Asks:** “My knees won’t take the slope. Carry this water round to Lina.”
  - She helps, the first time: “Every door has a cord. Every cord is tied by someone who means to open it in the morning. That is the Keeping. Now you know.”
  - She helps, after that: “Same doors. Same cords. Good.”
  - She refuses (“Do it yourself.”): “Then go. I’ll remember which door you didn’t carry to.”
- **Kind:** Lisuna: “You look tired, Willa. Sit. I’ll take it.”
  - Willa: “…Fine. Two trips, not one. You’re not as strong as you think.”
- **Sharp:** Lisuna: “Count your own doors, old woman.”
  - Willa: “I have counted them for sixty years. I will count yours when you’re gone, if you keep that tongue.”

### Ivo Reed (Ivo)

- **Warm:** “Again?” He holds out the staff. He means it as hello.
- **Neutral:** “Lisuna.”
- **Cold:** He watches my feet, not my face.
- **Hate:** Ivo steps off the path so he won’t have to pass me.
- **Grudging:** “I don’t want you near me. But you’re quiet on the stones. Quieter than me.”
- **Worried:** “Stay off the cliff path today. I mean it. I can’t count you and them both.”
- **Day 3:** “Not today. Today you stay where I can count you.”
- **Asks:** “Hold the ridge while I eat. Whistle twice if anything moves on the water.”
  - She helps, the first time: “Heel, then the outside of the foot. Again. The stones talk if you let them.”
  - She helps, after that: “Again.”
  - She refuses (“Do it yourself.”): “Then I eat standing.”
- **Kind:** Lisuna: “Thank you for the shell. For keeping it.”
  - Ivo: He nods once. “Again tomorrow.”
- **Sharp:** Lisuna: “You see everything from up here and you still lost her.”
  - Ivo: He looks at the sea for a long time. “Yes.”

### Toma Fen (Toma)

- **Warm:** “Look—this one rang true.” He holds up a pot without looking at me.
- **Neutral:** “Mind the pots.”
- **Cold:** Toma talks to the clay instead of me.
- **Hate:** Toma turns the pot so his back is to the path.
- **Grudging:** “You’re hard to like, you know that? Hand me the pebble anyway. You burnish better than I do.”
- **Worried:** “Your hands are good. It’s your mouth I’d put in the fire.”
- **Day 3:** “I’m wrapping the good ones. If they come, they won’t get the good ones.”
- **Asks:** “Bring me red earth from the gully. The good red, not the brown.”
  - She helps, the first time: “Red earth first, thin, then the pebble. Round and round until your arm’s asleep and the pot shines. That’s all a pot wants.”
  - She helps, after that: “Round and round. There.”
  - She refuses (“Do it yourself.”): “Fine. I’ll get my own earth.”
- **Kind:** Lisuna: “Your pots are the only things on this island that don’t leak.”
  - Toma: “My father said that. Word for word.” He laughs, and stops.
- **Sharp:** Lisuna: “It’s a pot, Toma. It doesn’t need you to talk to it.”
  - Toma: “It listens better than you.”

### Nessa Clay (Nessa)

- **Warm:** “You’re out early. Where have you been?” She smiles. She already knows.
- **Neutral:** “What do you need?”
- **Cold:** “I hear a great deal about you lately.”
- **Hate:** Nessa keeps scraping. She says nothing at all.
- **Grudging:** “I don’t trust you. I trust what you do. Those are not the same thing, are they?”
- **Worried:** “Who have you been talking to? Never mind. Don’t tell me. I’d have to remember it.”
- **Day 3:** “The bread is where they won’t think to look. Don’t ask where. You might be asked.”
- **Asks:** “Hold the hide. Tight. Tighter. Do you want it to tear?”
  - She helps, the first time: “The inside soft, the outside hard. Like most people. Hold it there while I scrape.”
  - She helps, after that: “Tighter. Good.”
  - She refuses (“Do it yourself.”): “Then I’ll hold it with my teeth.”
- **Kind:** Lisuna: “You always know before anyone. Thank you for not saying.”
  - Nessa: “And what makes you think I know anything?” But she lets me sit.
- **Sharp:** Lisuna: “You hear everything because you never stop listening at doors.”
  - Nessa: “And you’d like to know what I heard at yours.”

### Lina Fen (Lina)

- **Warm:** “Come and breathe the smoke. It does nothing for you, but it’s nice.”
- **Neutral:** “Cloth. Smoke. Sleep apart.”
- **Cold:** “You’re not sick. Go away.”
- **Hate:** Lina closes her eyes until I leave.
- **Grudging:** “You’re unkind, Lisuna. You’re also the only one who brings me the herb without being asked.”
- **Worried:** “Something’s eating you. Not the sickness. Worse.”
- **Day 3:** “If they come, I stay. Someone has to keep the smoke going.”
- **Asks:** “My eyes are going. Pick the sameli from the weeds. The weeds make you cough.”
  - She helps, the first time: “Burn it slow. Too fast and it’s just smoke. Slow and it’s medicine. I promise nothing either way.”
  - She helps, after that: “Slow. Slower.”
  - She refuses (“Do it yourself.”): “Then I’ll cough. I’m good at it.”
- **Kind:** Lisuna: “Sit down, Lina. I’ll keep it going.”
  - Lina: “I’ve sat down for eighty years. It’s overrated.” She sits.
- **Sharp:** Lisuna: “You’ve never cured anyone in your life.”
  - Lina: “No. I’ve kept them alive. You should try it.”

### Amara Vale (Amara)

- **Warm:** “There she is! Sit, eat, and tell me something useful.”
- **Neutral:** “Bring something useful to the table.”
- **Cold:** “There’s food. Not for everyone.”
- **Hate:** Amara puts the bowls away when she sees me.
- **Grudging:** “I don’t like you today. But you’re thin. Eat. Then go.”
- **Worried:** “You eat like someone who isn’t sure she’ll be back.”
- **Day 3:** “I’ve cooked for twenty and the door’s barred. Eat. Someone has to.”
- **Asks:** “Grind this for me? My wrist’s bad.”
  - She helps, the first time: “Fill the bowls before the bellies. Someone always comes late. Keep a place.”
  - She helps, after that: “A place for the late ones. Good.”
  - She refuses (“Do it yourself.”): “Then eat with dirty hands.”
- **Kind:** Lisuna: “Your mother’s place is still set. I noticed.”
  - Amara: She stops stirring. “Most don’t notice.”
- **Sharp:** Lisuna: “You feed everyone so nobody asks you anything.”
  - Amara: “And you starve so everyone asks you everything.”

### Soren Moss (Soren)

- **Warm:** “Child of the names. Sit with an old man.”
- **Neutral:** “Daughter of Mira.”
- **Cold:** “The daughter of the interpreter.”
- **Hate:** He looks past me, at the path, as if I were already gone.
- **Grudging:** “I do not like you. That is mine to carry. You walk well. That is yours.”
- **Worried:** “You go where the paths go thin. I went there once. Come back from it.”
- **Day 3:** “The ridge is quiet. Quiet ridges lie.”
- **Asks:** “Walk ahead of me to the bend. Tell me if the stones have moved.”
  - She helps, the first time: “A path is a promise made by everyone who walked it. When the stones move, someone has broken one.”
  - She helps, after that: “They have not moved. Good.”
  - She refuses (“Do it yourself.”): “Then I will go slower.”
- **Kind:** Lisuna: “Tell me what it was like before.”
  - Soren: He weighs it. Then he does, slowly, for a long time.
- **Sharp:** Lisuna: “You remember everything and do nothing.”
  - Soren: “I remember what doing cost.”

### Dara Wren (Dara)

- **Warm:** “I saw you on the path at first light. Good morning.”
- **Neutral:** “I saw you. That’s all I’ll say.”
- **Cold:** “I have heard things about you. I didn’t see them. Yet.”
- **Hate:** Dara ties a knot in her cord while she looks at me.
- **Grudging:** “I don’t like you. I saw you work. I’ll say both.”
- **Worried:** “I believe what I saw you do. I don’t believe what you say.”
- **Day 3:** “I’m counting doors. Yours was the last to bar.”
- **Asks:** “Hold the cord. Count the knots with me. Out loud.”
  - She helps, the first time: “One knot for each one who goes out. One for each who comes back. If they don’t match, someone lied.”
  - She helps, after that: “They match. Today.”
  - She refuses (“Do it yourself.”): “I’ll remember that. I saw it.”
- **Kind:** Lisuna: “Your knots are the only true thing about the ferry.”
  - Dara: “They are. I tied them myself.”
- **Sharp:** Lisuna: “You only believe what you see. You must be lonely.”
  - Dara: “I saw you say that.”

### Oren Clay (Oren)

- **Warm:** He holds out a hand for whatever I’m carrying.
- **Neutral:** “Lisuna.”
- **Cold:** Oren keeps his eyes on the goats.
- **Hate:** Oren walks the goats the long way round so he won’t pass me.
- **Grudging:** “You hurt me. You also came up the slope. Both.”
- **Worried:** “You’ve been where you shouldn’t. I know the look. I wear it.”
- **Day 3:** “The goats are in the cave. I counted them twice. I counted you once.”
- **Asks:** “Carry this kid down. Her leg’s bad. She likes you.”
  - She helps, the first time: “Slow. Let them see you before they hear you. They’ll come to you.”
  - She helps, after that: He nods at the goats. They nod back.
  - She refuses (“Do it yourself.”): “I’ll carry her. I always do.”
- **Kind:** Lisuna: “You don’t have to carry everything.”
  - Oren: He laughs, a short one, and gives me the lighter end.
- **Sharp:** Lisuna: “You carry everyone else so you don’t have to look at yourself.”
  - Oren: He sets the bundle down. Then picks it up again and leaves.

### Mira Vale (Ralena)

- **Warm:** “My daughter. Come here, there’s flour on your face.”
- **Neutral:** “Lisuna.”
- **Cold:** “So you’re home. For now.”
- **Hate:** Mother says something in Castilian. She doesn’t translate it.
- **Grudging:** “I can’t talk to you today. You did well. Both things are true.”
- **Worried:** “You lie to me the way I lied to my mother. I know what that costs.”
- **Day 3:** “Stay inside. I don’t care what you heard. Inside.”
- **Asks:** “Help me with the stone. Your arms are younger.”
  - She helps, the first time: “Your father’s hollow. Thumb there. Turn with me.”
  - She helps, after that: “Turn with me.”
  - She refuses (“Do it yourself.”): “Then I’ll do it alone. I always have.”
- **Kind:** Lisuna: “Let me do it today, Mother.”
  - Ralena: She lets me. She watches my hands, not the flour.
- **Sharp:** Lisuna: “You keep the island’s names and you can’t say Father’s.”
  - Ralena: She answers in Castilian. Then, very quietly, in Keilan: “Mana.” No.

### Tobin Moss (Tobin)

- **Warm:** “Lisuna! Up here! Catch!” He doesn’t throw anything. He never does.
- **Neutral:** “Hand me the slab? Or don’t. It’s a nice day either way.”
- **Cold:** “Mind your head. Mind your mouth too.”
- **Hate:** Tobin starts whistling the moment he sees me, loud, so he won’t have to talk.
- **Grudging:** “You’re a pain. You’ve got good hands though. Up you come. Not to the loft.”
- **Worried:** “You look like someone looking for a loft to hide in. There is no loft.”
- **Day 3:** “I can see the water from up here. Don’t ask me what’s on it.”
- **Asks:** “Pass me up the slabs. Flat side up. And the clay after.”
  - She helps, the first time: “Slabs on the beams, clay on the slabs, and pray at the first rain. That’s roofing.”
  - She helps, after that: “Flat side up. Lovely.”
  - She refuses (“Do it yourself.”): “I’ll jump down for them myself. Ow, in advance.”
- **Kind:** Lisuna: “The roof didn’t leak once last winter. I noticed.”
  - Tobin: “Course it didn’t. Except the—” He stops and looks up. “It didn’t.”
- **Sharp:** Lisuna: “You joke because you’re scared of something in that roof.”
  - Tobin: His hands stop. “There is no loft.”

### Asha Wren (Asha)

- **Warm:** “Lisuna,” she sings it, three notes. “Sit, hold the end.”
- **Neutral:** “Lisuna.”
- **Cold:** “You again.”
- **Hate:** Asha stops singing when I come near.
- **Grudging:** “I don’t forgive you. I won’t sing you anything. You walked me home, though.”
- **Worried:** “You lie to me sweetly. I know. I sing that way too.”
- **Day 3:** “I’m not singing today. Not even inside.”
- **Asks:** “Hold the end of the cord. Don’t pull. Just hold.”
  - She helps, the first time: “Three strands. Over, under, over. The song keeps the count so your hands don’t have to.”
  - She helps, after that: “Over, under. You’re better than you were.”
  - She refuses (“Do it yourself.”): “I’ll tie it to my foot.”
- **Kind:** Lisuna: “Sing the one about the rain. Not the last line.”
  - Asha: She sings it. She stops before the last line, every time.
- **Sharp:** Lisuna: “You sing so you don’t have to hear anyone.”
  - Asha: “I sing so I don’t have to hear you.”

### Kellan Fen (Kellan)

- **Warm:** “Two things you did for this house. I counted. Sit.”
- **Neutral:** “Do not congratulate yourself. Just bring bread.”
- **Cold:** “Three things this week. None good.”
- **Hate:** Kellan cuts a mark in a tally stick while I stand there. I don’t ask what it counts.
- **Grudging:** “Seven things I don’t like about you. One I do. It’s a good one.”
- **Worried:** “You promise more than you can count.”
- **Day 3:** “Fifteen doors. Fourteen barred. Count which one.”
- **Asks:** “Count the bowls on the shelf. Out loud. My eyes cheat.”
  - She helps, the first time: “One cut for a promise, two for a promise kept. A stick that’s all single cuts is a liar’s stick.”
  - She helps, after that: “Correct. Two cuts.”
  - She refuses (“Do it yourself.”): “One cut.”
- **Kind:** Lisuna: “Your sticks remember better than people.”
  - Kellan: “Sticks don’t forgive. That’s why.”
- **Sharp:** Lisuna: “You count everything because you can’t do anything else.”
  - Kellan: He cuts a single mark. He doesn’t say what for.

### Bram Vale (Bram)

- **Warm:** “The road walks better with two.” He hands me a stone.
- **Neutral:** “Lisuna.”
- **Cold:** “Ah. The other interpreter’s daughter.”
- **Hate:** Bram says something in Castilian, and laughs, and doesn’t share it.
- **Grudging:** “You’re a little viper. Help me with this stone.”
- **Worried:** “You and your mother both. Too many languages, not enough truth.”
- **Day 3:** “They’ll come up the stream bed. They always do.”
- **Asks:** “Help me set this stone on the edge. The rain took the last one.”
  - She helps, the first time: “A road is a wall that lies down. Set the big ones on the downhill side. Water’s always looking for a way.”
  - She helps, after that: “Downhill side. Good.”
  - She refuses (“Do it yourself.”): “Then I’ll set it crooked and blame you.”
- **Kind:** Lisuna: “The paths are better since you’ve been on them.”
  - Bram: “The paths were better before anyone was on them.” But he smiles.
- **Sharp:** Lisuna: “You tried to leave. The path brought you back. Maybe it knew.”
  - Bram: “Maybe it did.” He doesn’t look at me again.
