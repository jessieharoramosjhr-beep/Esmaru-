# Built in source/main/055zzz6-lisuna-night.js (woods, friend, recognition) and 055zzzb-island-night.js (chase, reveal16).
M.title = 'Follow Aulinai'
M.folder = 'lisuna/day-01/follow-aulinai'
M.sub = 'Lisuna, the night of her birthday. Playable screenplay, shot sequence and voice lines for Lisuna'
M.status = '**Built and playable.** In Settings → Story it is “Follow Aulinai”. Two lines are recorded and playing; one whispered word and a running breath are still to do.'
M.intro = [
    'Two taps on wood, close together. It is the signal Lisuna and Aulinai have had since they were small, and Aulinai has been gone. Lisuna leaves her birthday supper and runs into the dark after her.',
    'Scene contract. ||This mission is already built. In Settings → Story it is “Follow Aulinai”. The English below is the game’s own, word for word, and nothing has been added to it. Your two takes from 23 December are already playing. What is left is small: her name, whispered, and Lisuna’s breath as she runs.',
    'Language rule. ||Lisuna speaks Keilan. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'In the woods. ||Lisuna Reed, 18 tonight. Aulinai, 19, the friend who disappeared. Aulinai has no voice in this scene. She tries to speak and only air comes out.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 5.'
M.frames = [('chase/s02.png', 'Two taps on wood, at the table.'),
    ('chase/w00.png', 'Aulinai at the edge of the light.'),
    ('chase/w01.png', 'The run begins. She is already ahead.'),
    ('chase/w04.png', 'The woods. “Keep her in sight.”'),
    ('chase/s03.png', 'The ravine. She looks at the water.')]
M.voices = {'Lisuna': '18. The same voice as her other takes. She has run from the table into the woods. Out of breath, barefoot, and so careful with her voice, because Aulinai might bolt.'}
M.L('''
lisuna_ravine_whisper_01 | Lisuna | Aulinai… | Whisper her name. | an eighteen-year-old girl whispering in the dark woods, out of breath, careful, calling a friend who might run | One word, let go very gently, and the end hangs open. She is asking if it is still her. | Her name. | whispering, careful
lisuna_ravine_remember_01 | Lisuna | Si orilitha. | You remember. | breathless, barely above a whisper, relief and grief breaking through | Relief first, and the grief gets in before the word is over. | You remember, I see it. | relief and grief | recorded
lisuna_ravine_wait_01 | Lisuna | Aulinai, tavu! Ne si ma tohutha. | Aulinai, wait. I’m not afraid of you. | out of breath, urgent but gentle, trying not to scare her away | Quick on the name, then she makes herself slow down. | Aulinai, wait. I do not fear you. | urgent but gentle | recorded
lisuna_chase_breath_01 | Lisuna | hah… hah… hh-hah… hah… hh… hah-hah… hah… | (running after her, no words) | a teenage girl running hard barefoot through dark woods at night, ragged frightened breathing through the mouth, no words | About ten seconds, so it can loop under the run. No words and no crying. | | loops under the run | lang=Sound; under=about 10 s
''')
M.L('''
lisuna_ravine_thought_01 | Lisuna | Tan nutekatu tasin aatha. Ta thosustha: huthin hauli aikotha. | Her wrists are thinner than the knots on her ochre wrist cord. She tries to speak. Only air comes out. | a quiet thought, shocked, holding still | She is looking, not telling. The first sentence is almost flat. Stop. Then smaller. | Her wrist is small. She tries: only breath comes. | thought, not spoken
lisuna_ravine_thought_02 | Lisuna | Ta venaki theketha. | She keeps looking past me, towards the water. | a quiet thought, uneasy | Short. The fear starts here, but she doesn’t know why yet. | She looks toward the sea. | thought, not spoken
lisuna_ravine_thought_03 | Lisuna | Ta mavi tavi kesamoluki kosviltha. Nesis kesamolu neki nomiltha. Ta ilo mavi ma molotha. | She breaks it exactly in half. She puts the larger piece back on the stone for me. She can’t eat hers. | a quiet thought, tender, then sad | Tender for the first two. The last one is where it hurts. | She broke the bread into two pieces. She gave the big piece to me. She does not eat her own bread. | thought, if she brought bread
''', optional=True)
M.optional_title = 'her thoughts'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. In the game these are text on the screen today and nobody says them. Record them only if you want to hear them.'

M.h('Two knocks')
M.d('Before this: her birthday supper. Two taps on wood at the edge of the firelight. Mother’s hand closed over hers: “Lisuna. Who’s out there?” Lisuna either told her the truth or said it was a branch. Those lines are in the supper script and are already playing.')
M.note('In the Story list the mission starts back at the table, with the bread and the two knocks.')
M.cue('B01', 'The view turns from the table and finds Aulinai standing at the edge of the light. The control comes back to the player and the marker reads “Follow Aulinai,” with “Run after her. Keep her in sight.”')
M.shot('C01 / The edge of the light (storyboard 1–2)', 'LIVE POV, Lisuna’s eyes, one take from her seat at the table to the trees. SOUND: the two taps, then the fire falling away behind her.')
M.h('The chase')
M.d('EXT. THE WOODS ABOVE THE RAVINE — NIGHT. Blue dark, tree trunks, roots. A pale shape goes between them, always a little ahead.')
M.shot('C02 / After her (storyboard 3–4)', 'LIVE POV. Aulinai keeps about nine metres ahead. If Lisuna gets close she pulls away. If Lisuna falls behind she slows, and looks back.')
M.h2('Under the run')
M.say('lisuna_chase_breath_01')
M.h2('If the player loses her')
M.cue('B02', 'She is lost only when she has been out of sight for three seconds or more. The marker changes to “Find the coast” and the hint to “She slipped away. Listen for the surf.” The rest of this script is skipped and the next mission starts at the tide line.')
M.h('The smaller piece')
M.shot('C03 / The ravine (storyboard 5)', 'Aulinai has stopped above the water. A few steps between them and neither of them moves.')
M.cue('B03', 'Text on the screen, no voice: “Aulinai. Her wrists are thinner than the knots on her ochre wrist cord. She tries to speak. Only air comes out.” Then: “She keeps looking past me, towards the water.”')
M.say('lisuna_ravine_thought_01', 'lisuna_ravine_thought_02')
M.h2('If Lisuna wrapped half the bread for her')
M.cue('B04', 'An extra choice: “Put the bread where she can reach it.” Text: “She breaks it exactly in half. She puts the larger piece back on the stone for me. She can’t eat hers.”')
M.say('lisuna_ravine_thought_03')
M.h2('Player action: tap twice on the bark')
M.shot('C04 / Two taps', 'SOUND: the two taps from the supper table, this time Lisuna’s.')
M.say('lisuna_ravine_remember_01')
M.d('Two soft taps answer. Then she runs.')
M.h2('Player action: whisper her name')
M.say('lisuna_ravine_whisper_01', 'lisuna_ravine_wait_01')
M.d('She flinches at Lisuna’s voice. Lisuna loses her among the trunks.')
M.cue('B05', 'Either way there is one choice left: “Follow her tracks to the tide line.” The next mission, Crawl to the Trees, starts there.')

M.experience = 'You run as hard as you can after someone you love, and when you finally reach her you have to be the quietest you have ever been.'
M.beats = [['B01', 'Two taps, and a shape at the edge of the firelight.', 'Get up and run.'], ['B02', 'She is always just ahead.', 'Keep her in sight.'], ['B03', 'It is her, and she can’t speak.', 'Bread, two taps, or her name.'],
    ['B04', 'She still gives Lisuna the bigger half.', 'Choose how to call her.'], ['B05', 'She runs, toward the water.', 'Follow the tracks.']]
M.remembers = [['bread: offered', 'At home, “She gave me the bigger piece.”'], ['tapped twice', 'At home, “She answered me.” In the morning Lisuna can knock on Oren’s gatepost the same way.'], ['whispered her name', 'At home, “I don’t know. I think I frightened her.”'], ['lost her', 'At home, “At the bend. I should have run faster.”']]
M.true = ['She frightens easily. ||The two taps work and the voice doesn’t. So the whisper has to be good enough that the player believes it might work.', 'Aulinai never makes a sound. ||Don’t record a voice for her here.', 'Which way she looks. ||She keeps looking at the water. That is the boat, and Lisuna doesn’t know it yet.']
M.how = ['The running breath has no words, so paste the direction and the sounds as they are.']
M.keilan_notes = ['Every line was run through the Keilan checker and read as right.', '“Si orilitha” ends in -tha: Lisuna saw it happen. She isn’t guessing any more.']
M.readme = '''## Hooking the voices up [G]

- `lisuna_ravine_remember_01` and `_wait_01` play from `055zzzzy-supper-voices.js`.
- The whisper goes on the choice “Whisper her name.”, before the page with “Aulinai, wait.” opens; leave about 0.6 s between them.
- The breath loops under the chase (`mode === 'chase'` in `055zzzb`), faded with her speed.'''
