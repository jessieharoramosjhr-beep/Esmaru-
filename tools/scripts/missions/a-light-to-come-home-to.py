# Built in source/main/055zzz6-lisuna-night.js: depart 'lamp', lamp(), depart 'home', hearth(), confide().
M.title = 'A Light to Come Home To'
M.folder = 'lisuna/day-01/a-light-to-come-home-to'
M.sub = 'Lisuna, before dawn. Playable screenplay, shot sequence and voice lines for Ralena and Lisuna'
M.status = '**Built and playable. Its thirteen spoken lines are recorded and hooked up; the three optional thoughts are still text.** In Settings → Story it is two short missions, “Reach the homecoming light” and “Go home to Ralena”. They are one scene split by a walk, so they share a script.'
M.intro = [
    'Lisuna has seen the ship. She walks home through the ravine to the kaisola, the small lamp that is kept burning for people who haven’t come back. She has to decide what to do with the light. Then she has to face her mother, who has been watching it from the door.',
    'Scene contract. ||This is already built. In Settings → Story it is “Reach the homecoming light” and then “Go home to Ralena”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. Its thirteen spoken lines are recorded and hooked up; the three optional thoughts are still text.',
    'Language rule. ||Ralena and Lisuna speak Keilan. Each line gives the Keilan that is spoken, then the English in italics so you know what it means. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'At the hearth. ||Lisuna Reed, 18. Ralena Reed, her mother. Lisuna’s father was taken years ago, and so were her twin brother and sister. They never came back, and the lamp is for them.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 6.'
M.frames = [('lamp/w00.png', 'The walk home, with the sea behind.'),
    ('qa/lisuna/lamp.png', 'The kaisola. Shield it, or put it out.'),
    ('lamp/s01.png', 'Before dawn. The Reed House, after she raised the alarm.'),
    ('lamp/s02.png', 'The missing. Ralena’s first line, and the choice.'),
    ('lamp/s03.png', '“Did she know you?”')]
M.voices = {
    'Ralena': 'Lisuna’s mother. The same voice as her supper takes (Lucy Fennek). She has been awake all night. She never raises her voice in this scene, and that is what makes it heavy. She says cruel, true things gently.',
    'Lisuna': '18. The same voice as her other takes. She has sand between her toes and she hasn’t slept. She wants to tell her mother everything and she can’t get it out.'}
M.L('''
ralena_home_01 | Ralena | Si kaisola nalonka. | You’ll be the one holding the lamp. | a mother’s soft low voice, tender, telling a small child a promise | This is a memory from years ago, when Lisuna was small. Younger and warmer than the rest. She believes it, or she wants to. | You will hold the homecoming light. | remembered, younger, tender | recorded
ralena_home_02 | Ralena | Aulin hentiltha, ne thekiltha. Ne neliltha: ne sin esen kithanomontha. | I saw the light go out. For a moment I thought I’d have to add your name. | very quiet, worn out, holding something terrible still | She keeps a list of the missing. The first sentence is plain. Stop. The second is the worst thing she has ever thought and she says it like a chore. | The lamp died, I saw it. I thought: I will write your name. | very quiet, worn out | recorded
ralena_home_03 | Ralena | Si aulin olvunki nomiltha. Si ta haiki vastane? | You turned the lamp inland. Who are you keeping it for? | quiet, watching her daughter’s face, already half knowing | She noticed. She isn’t angry. Wait before the question, and ask it as if any answer would be all right. | You gave the lamp uphill. Who do you keep it for? | quiet, half knowing | recorded
ralena_home_04 | Ralena | Ilu neki lenu. Si hen thekilne? Si ta voi thutasilne? | Then tell me what you saw. Where did you lose her? | steady, gentle, taking charge | Now she is a mother with something to do. Three short steps. The last one is the kindest. | Then tell me. What did you see? Where did you lose her? | steady, gentle | recorded
ralena_home_05 | Ralena | Ta si tensilne? | Did she know you? | barely a whisper, afraid of the answer | She has a reason to ask. If somebody comes back and doesn’t know you, they haven’t come back. | Did she know you? | afraid of the answer | recorded
ralena_home_06 | Ralena | Si neki kuliltha: ta ne tensonne? Osi si eto kuliltha: ne ta tensonne? | You asked me once if he’d know you. You never asked if you’d know him. | soft, tired, honest, not unkind | She is repeating what a little girl asked her about her father. Say the first question the way the child said it. Then the second in her own voice, lower. | You asked me: will he know me? But you never asked: will I know him? | soft, tired, honest | recorded
lisuna_home_01 | Lisuna | Huthin kosunute aailtha, inu. | It was only a branch, Mother. | too light, lying, nearly steady | It is the same lie as “A branch.” at the table, and it sounds worse the second time. | It was only a branch, Mother. | too light, lying | recorded
lisuna_home_02 | Lisuna | Ne nerethu nelotha: ta nuvonka. | I still think he might come home. | small, stubborn, embarrassed to still hope | She means her father. It comes out like something she was hoping nobody would ask. | I always think it: he will come home. | small, stubborn | recorded
lisuna_home_03 | Lisuna | Tolmi thilil sanusa. Ne theiru ma ranoliltha. | At the bend. I should have run faster. | breaking, blaming herself, very quiet | The first part answers the question. The second is what she has been saying to herself all the way home. | At the place where the path turns. I did not run fast. | blaming herself | recorded
lisuna_home_04 | Lisuna | Ta neki nesis kesamolu nomiltha. | She gave me the bigger piece. | wondering, close to tears, tender | It is the proof that it was really her. Lean on “neh-sees” (big). | She gave the big piece to me. | wondering, close to tears | recorded
lisuna_home_05 | Lisuna | Ta neki elviltha. | She answered me. | soft, certain, a small light in it | Three words, very sure. It is the best thing that happened tonight. | She answered me. | soft, certain | recorded
lisuna_home_06 | Lisuna | Ne ma tensitha. Ta ne tohilka. | I don’t know. I think I frightened her. | ashamed, very small | A gap between the two. The second one hurts more than the first. | I don’t know. She feared me, I worked it out. | ashamed, very small | recorded
lisuna_home_07 | Lisuna | Ne neliltha: si kosa aa, neki lenu. | I thought you’d be there to tell me. | quiet, a child’s hurt let out by accident | It sounds like an answer about her father, and it is about her mother. She hears it as she says it. | I thought it: you are there, tell me. | a child’s hurt | recorded
''')
M.L('''
lisuna_home_thought_01 | Lisuna | Talo venave neran aulin theke kei, ta tamoki nuvonka. | From the sea you can follow our lamps all the way home. | a quiet thought, comfort turning to dread | It was a comfort when she was small. Now there are men on the water. Let her hear it change halfway through. | If a person sees our lamp from the sea, they will come home. | thought, not spoken
lisuna_home_thought_02 | Lisuna | Ne veesa kauthes theketha. | I keep looking at the door. | a quiet thought, tired | Flat, close to the microphone. | I look at the door again. | thought, if she lost Aulinai
lisuna_home_thought_03 | Lisuna | Ne tan esen thethel lenutha. | I nearly say her name. | a quiet thought, held back | Stop short at the end, as if she caught herself. | I nearly say her name. | thought, if she frightened Aulinai
''', optional=True)
M.optional_title = 'her thoughts'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. In the game these are text on the screen today and nobody says them. Record them only if you want to hear them.'

M.h('Kaisola')
M.d('Before this: under the trees, Lisuna decided whether to warn the households or keep the trail secret.')
M.cue('B01', 'The game saves here. The objective reads “Reach the homecoming light,” and under it “Follow the path back through the ravine.”')
M.shot('C01 / The ravine (storyboard 1)', 'LIVE POV, no cuts. Dark, with a single small light above. SOUND: her steps, the sea getting further away behind her.')
M.shot('C02 / The lamp (storyboard 2)', 'A low stone table with one flame on it. Lisuna beside it, small in the frame, with the sea behind her.')
M.p('Text: “When I was small, I asked Mother how Father would know me if he came home.”')
M.say('ralena_home_01')
M.say('lisuna_home_thought_01')
M.h2('Player action: the light')
M.cue('B02', 'Two choices, and neither has a spoken line. “Shield the flame for Aulinai.” She turns it to face the land, so the men on the water can’t see it. Or “Pinch out the wick. Hide the path.”')
M.h('Before dawn')
M.cue('B03', '“Go home to Ralena.” The hint is “Take the warning to the Reed House,” or, if she is keeping it secret, “Get inside without waking the others.”')
M.shot('C03 / The Reed House (storyboard 3)', 'The front of the house, one warm doorway in the blue. If she raised the alarm, neighbours are standing outside it.')
M.h2('If she is keeping it secret, and lied about the branch at supper')
M.say('lisuna_home_01')
M.d('She washes the sand from between her toes before Mother can see it.')
M.h2('If she is keeping it secret, and told Mother it was Aulinai')
M.p('Text, no voice: “I tell Mother I lost the trail. I say nothing about the ship.”')
M.h2('If she tells them about the ship')
M.p('Text, no voice: “I tell them about the ship. The first shutters close before I finish.” Or, if she saw where the boat was going: “I draw the second landing in the ash. Mother sends runners to the spring.”')
M.cue('B04', 'One more line of text, depending on the ravine. If she lost Aulinai: “I keep looking at the door.” If she brought bread: “Mother turns the piece of bread over. She knows those little half-moons in the crust.” If she tapped: “I tap twice on the table. Mother puts down the bowl.” If she whispered: “I nearly say her name.”')
M.say('lisuna_home_thought_02', 'lisuna_home_thought_03')
M.h2('Player action: sit beside Mother')
M.h('The missing')
M.shot('C04 / Side by side (storyboard 4–5)', 'The same place, nearer the door. Lisuna has sat down by her mother. Hold it. Nobody moves much, and nobody in the doorway listens in.')
M.h2('If she put the light out')
M.say('ralena_home_02')
M.h2('If she kept it burning')
M.say('ralena_home_03')
M.h2('Player action: “I still think he might come home.”')
M.say('lisuna_home_02', 'ralena_home_06', 'lisuna_home_07')
M.cue('B05', 'The night goes on with “Wait until she sleeps. Find Asha.”')
M.h2('Player action: tell her about Aulinai')
M.p('This choice has no spoken line. Lisuna just starts talking. If she lost Aulinai in the woods:')
M.say('ralena_home_04', 'lisuna_home_03')
M.p('If she reached her, Mother asks one thing, and Lisuna has one of three answers.')
M.say('ralena_home_05')
M.h2('If she brought bread')
M.say('lisuna_home_04')
M.h2('If she tapped twice')
M.say('lisuna_home_05')
M.h2('If she whispered her name')
M.say('lisuna_home_06')
M.cue('B06', 'The night goes on with “Ask Mother to keep watch. Find Asha.” The next mission is A Broken Thread.')

M.experience = 'After the beach, somewhere warm. It should feel safe for a second, and then the player finds out that home is where the hard conversation is.'
M.beats = [['B01', 'One small light in the dark.', 'Walk to it.'], ['B02', 'The light leads people home. It could lead anyone.', 'Shield it, or put it out.'], ['B03–04', 'Home, and what she chose to say.', 'Sit beside Mother.'],
    ['B05', 'Mother talks about Father.', 'Hold on to the hope.'], ['B06', 'Mother asks about Aulinai.', 'Tell her the truth.']]
M.remembers = [['lamp: shielded', 'Asha: “Your lamp brought me home.”'], ['lamp: dark', 'Ralena thought Lisuna was gone. Asha lost the path in the dark.'], ['told Mother about Aulinai', 'Mother sends Asha to find her.'], ['kept it to herself', 'Lisuna waits until Mother sleeps. Asha sees through her anyway.']]
M.true = ['Two different people. ||In “I still think he might come home” she means her father. In “Did she know you?” Mother means Aulinai. Both women are really talking about both.', 'Nobody shouts. ||The big fight belongs to another night. Here they are both trying to be kind.', 'Ralena in the memory. ||The first line is from years ago. It should sound like the same woman before all of it.']
M.how = ['“Free” means the player moves on by hand, so length does not matter.']
M.keilan_notes = ['Every line was run through the Keilan checker. It read almost all of them as right. It asks for a second look at “I saw the light go out”, “I still think he might come home”, “At the bend” and “You asked me once”, only because the Keilan puts the thought in the person’s own words (“I thought it: he will come home”).',
    'No “should have”. ||Keilan has no word for it, so “I should have run faster” is “I did not run fast.” It is flatter, and it hurts more.', 'The lamp has its own word. ||“Kaisola” is the light kept for people coming home. Mother uses it once, in the memory. After that it is only “aulin”, a lamp.']
M.readme = '''## How the voices play [G]

- Jessie's thirteen takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`.
- “You’ll be the one holding the lamp.” comes two seconds into the page as a memory: softer, with the top taken off and a little room behind it. Nobody's mouth moves.
- In “The missing” Lisuna's answer waits for her mother to finish, then a silence: 0.65 s for “She answered me.”, up to 1.2 s for “I thought you’d be there to tell me.” Her words come up when she says them.
- “I still think he might come home.” is said out loud before Ralena answers.
- Ralena's mouth now moves here; it never did before.
- `tests/spoken-pages.cjs` plays every branch.'''
