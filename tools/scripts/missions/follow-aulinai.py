# Built in source/main/055zzz6-lisuna-night.js (woods, friend, recognition) and 055zzzb-island-night.js (chase, reveal16).
M.title = 'Follow Aulinai'
M.folder = 'lisuna/day-01/follow-aulinai'
M.sub = 'Lisuna, the night of her birthday. Playable screenplay, shot sequence and voice lines for Lisuna and Aulinai'
M.status = '**Built and playable.** In Settings → Story it is “Follow Aulinai”. Two lines are recorded and playing. Still to do: one whispered word, a running breath, and Aulinai’s one line so far, “You cut it.” (new, 25 December).'
M.intro = [
    'Two taps on wood, close together. It is the signal Lisuna and Aulinai have had since they were small, and Aulinai has been gone. Lisuna leaves her birthday supper and runs into the dark after her.',
    'Scene contract. ||This mission is already built. In Settings → Story it is “Follow Aulinai”. The English below is the game’s own, word for word, and nothing has been added to it. Your two takes from 23 December are already playing. What is left is small: her name, whispered; Lisuna’s breath as she runs; and, new on 25 December, one line from Aulinai, two words in Keilan.',
    'Language rule. ||Lisuna speaks Keilan. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'In the woods. ||Lisuna Reed, 18 tonight. Aulinai, 19, the friend who disappeared. She tries to speak and only air comes out. Then she sees Lisuna’s hair, and one thing gets through: “You cut it.”',
    'Why it matters. ||Lisuna’s hair used to reach her feet. Her people cut their hair when someone dies or goes missing, and she cut hers the day Aulinai went missing. Aulinai found the cut braid and has worn it since. Now she sees where it came from. She isn’t finding out: she is telling Lisuna she knows. The game doesn’t explain it here.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 5.'
M.frames = [('chase/s02.png', 'Two taps on wood, at the table.'),
    ('chase/w00.png', 'Aulinai at the edge of the light.'),
    ('chase/w01.png', 'The run begins. She is already ahead.'),
    ('chase/w04.png', 'The woods. “Keep her in sight.”'),
    ('chase/s03.png', 'The ravine. She looks at the water.')]
M.voices = {'Aulinai': '19. She went missing and came back as one of the Pale: starving, chalk-pale, still herself. She hasn’t used her voice in a long time. This is her only line in the game so far, so choose a voice you would want for her whole story. Young, low, almost all breath.',
    'Lisuna': '18. The same voice as her other takes. She has run from the table into the woods. Out of breath, barefoot, and so careful with her voice, because Aulinai might bolt.'}
M.L('''
aulinai_ravine_cut_01 | Aulinai | Si kesilka. | You cut it. | a starving nineteen-year-old girl forcing two words out of a throat she hasn’t used in months, almost all breath, no crying | Air first, then the words on top of it. She isn’t blaming her. She has carried the braid all this time, and now she sees the place it came from. She isn’t finding out. She is telling Lisuna that she knows it was for her. Then nothing more will come. | You cut it, I can see that you did. | almost all breath | say=hoarse, whispering, barely any voice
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
M.cue('B03', 'Text on the screen, no voice: “Aulinai. Her wrists are thinner than the knots on her ochre wrist cord. She tries to speak. Only air comes out.” Then: “There’s rope round her other arm. She keeps looking past me, towards the water.” It isn’t rope. It is the braid Lisuna left at her door, and a player who goes back to the shore and finds her learns it. One choice: “Hold still.”')
M.say('lisuna_ravine_thought_01', 'lisuna_ravine_thought_02')
M.h2('Player action: hold still')
M.shot('C04 / Her hair', 'Aulinai’s eyes leave the water for the first time. They stop where Lisuna’s hair stops, then go down to her feet. SOUND: the air in her throat, then the words.')
M.shot('C04b / Close on Lisuna’s hair. A note for later: not built yet', 'On the words “You cut it”, a cinematic close-up of Lisuna’s hair. We hear Aulinai; we see only the hair. Start where it is cut: the ends are blunt, with moonlight along them, and they move a little with her breathing. Aulinai is a pale blur behind. Then the camera drifts down, past the ends, into the empty space where the hair used to be, all the way to her bare feet. Hold there until the last word has gone quiet. SOUND: everything drops away except her words and Lisuna’s breath.')
M.cue('B04', 'Text: “She’s looking at my hair. At where it stops. Then at my feet, where it used to.” Aulinai says it. Then: “That’s all she can get out.” The choices open here: the bread, two taps, or her name.')
M.say('aulinai_ravine_cut_01')
M.h2('If Lisuna wrapped half the bread for her')
M.cue('B05', 'An extra choice: “Put the bread where she can reach it.” Text: “She breaks it exactly in half. She puts the larger piece back on the stone for me. She can’t eat hers.”')
M.say('lisuna_ravine_thought_03')
M.h2('Player action: tap twice on the bark')
M.shot('C05 / Two taps', 'SOUND: the two taps from the supper table, this time Lisuna’s.')
M.say('lisuna_ravine_remember_01')
M.d('Two soft taps answer. Then she runs.')
M.h2('Player action: whisper her name')
M.say('lisuna_ravine_whisper_01', 'lisuna_ravine_wait_01')
M.d('She flinches at Lisuna’s voice. Lisuna loses her among the trunks.')
M.cue('B06', 'Either way there is one choice left: “Follow her tracks to the tide line.” The next mission, Crawl to the Trees, starts there.')

M.experience = 'You run as hard as you can after someone you love, and when you finally reach her you have to be the quietest you have ever been.'
M.beats = [['B01', 'Two taps, and a shape at the edge of the firelight.', 'Get up and run.'], ['B02', 'She is always just ahead.', 'Keep her in sight.'], ['B03', 'It is her, and only air comes out.', 'Hold still.'], ['B04', 'She sees the cut hair, and says so.', 'Bread, two taps, or her name.'],
    ['B05', 'She still gives Lisuna the bigger half.', 'Choose how to call her.'], ['B06', 'She runs, toward the water.', 'Follow the tracks.']]
M.remembers = [['bread: offered', 'At home, “She gave me the bigger piece.”'], ['tapped twice', 'At home, “She answered me.” In the morning Lisuna can knock on Oren’s gatepost the same way.'], ['whispered her name', 'At home, “I don’t know. I think I frightened her.”'], ['lost her', 'At home, “At the bend. I should have run faster.”']]
M.true = ['She frightens easily. ||The two taps work and the voice doesn’t. So the whisper has to be good enough that the player believes it might work.', 'Aulinai says that one line, two words in Keilan, and no more. ||Don’t add a breath of anything else. Everything else she tells with her hands and her eyes.', 'Which way she looks. ||She keeps looking at the water. That is the boat, and Lisuna doesn’t know it yet.']
M.how = ['For Aulinai, take several and keep the one with the least voice in it. If it sounds like a monster, it is wrong: she is a girl with a dry throat.', 'The running breath has no words, so paste the direction and the sounds as they are.']
M.keilan_notes = ['Every line was run through the Keilan checker and read as right.', '“Si orilitha” ends in -tha: Lisuna saw it happen. She isn’t guessing any more.', '“Si kesilka” ends in -ka: Aulinai worked it out from the braid she found in the woods. She wasn’t there when it was cut.']
M.readme = '''## Hooking the voices up [G]

- `lisuna_ravine_remember_01` and `_wait_01` play from `055zzzzy-supper-voices.js`.
- The whisper goes on the choice “Whisper her name.”, before the page with “Aulinai, wait.” opens; leave about 0.6 s between them.
- Aulinai's line goes on the page that opens after “Hold still.” (`cutIt()` in `055zzz6`), as `game/audio/voice/aulinai/aulinai_ravine_cut_01`; add its row to
  the takes in `055zzzzy-supper-voices.js` and raise the count its tests ask for (59).
- The breath loops under the chase (`mode === 'chase'` in `055zzzb`), faded with her speed.'''
