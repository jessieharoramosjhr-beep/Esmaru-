# Built in source/main/055zzzc-lisuna-days.js: morning, search, inspect, prints, bowl, walker1, peg, tell; walking thoughts 055zzze.
M.title = 'Follow the Bare Prints'
M.folder = 'lisuna/day-02/follow-the-bare-prints'
M.sub = 'Lisuna, the second morning. Playable screenplay, shot sequence and voice lines for Oren, Oswin and Lisuna'
M.status = '**Built and playable.** Every spoken line is recorded and hooked up; Lisuna’s five thoughts on the way up are still text. In Settings → Story it is “Follow the bare prints”.'
M.intro = [
    'Ivo heard bare feet on the path in the night, and Lisuna is sure whose they were. She follows the prints in the ash, uphill, away from the sea, to Oren’s goat fold. It isn’t Aulinai behind the wall. It is a dead man, tied to a post, being fed from a bowl by somebody who still loves him.',
    'Scene contract. ||This mission is already built. In Settings → Story it is “Follow the bare prints”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. The one exception is “Tami romatha”, which was already in the game. The spoken lines are recorded; the thoughts are not.',
    'Language rule. ||All three speak Keilan. Each line gives the Keilan that is spoken, then the English in italics so you know what it means. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'At the fold. ||Lisuna Reed, 18. Oren Clay, 32, who carries things for people and keeps the goats. Oswin Reed, the ferryman, Dara’s brother, who came back as one of the Pale. Oren loved him, and calls him Osi.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 6.'
M.frames = [('search/w00.png', 'Following the prints up the hill.'),
    ('search/s00.png', 'Where the goats sleep. Somebody is eating behind the wall.'),
    ('search/s02.png', 'The bowl. “Your hand’s shaking.”'),
    ('search/s06.png', '“Oren. Did you keep it dry?”'),
    ('search/s09.png', 'The peg. Oren asks for a promise.')]
M.voices = {
    'Oren': '32. The voice of his recorded takes here; use the same one in The Treeline, Get to Asha and Two Steps Out. Few words, kind, and he changes the subject when it gets close to him. He talks to Oswin the way you talk to a frightened animal, soft and slow. With Lisuna he is tired and caught out. He is never angry.',
    'Oswin': 'The voice of his recorded takes here; use the same one in The Treeline. He is Pale. He was a ferryman, easy and good with ropes, and there are pieces of that man left. He sounds as if he has just woken up somewhere and thinks it is an ordinary evening. Gentle, a little late on every word. Not a monster.',
    'Lisuna': '18. The same voice as her other takes. Everything here is low. She is behind a wall, and then she is trying to talk to Oren without setting Oswin off.'}
M.L('''
oren_bowl_01 | Oren | Lisuna, veesa sin lotunsa tulme. | Lisuna. Shut the gate behind you. Slowly. | very soft, calm, not turning round, careful of a frightened animal | He knew her knock. Leave a gap where “slowly” would be and stretch the last word. | Lisuna, close the door at your back. | very soft, not turning round | under=4.2 s;recorded
oren_bowl_02 | Oren | Kehi. Tesa. Tavi nutera nala. | Easy. Here. Hold it with both hands. | soft, patient, feeding someone who shakes, tender | He has done this every night. Each word waits for the hands to do what it says. | Good. Here. Hold with two hands. | soft, patient, feeding him | under=4.2 s;recorded
oswin_bowl_01 | Oswin | Sin nute tohutha. Neki noma. Ne nerethu roma tensitha. | Your hand’s shaking. Give it here. I can still tie it. | gentle, slow, a little lost, kind, waking from sleep | He means Oren’s bandage. For a moment he is completely himself. The last part has pride in it. | Your hand is afraid. Give it to me. I always know how to tie. | gentle, a little late | under=4.8 s;recorded
oren_bowl_03 | Oren | Ne mauhassa sin sanu vastiltha. Huse kosa ma tithultha. | I kept your place in the boat. Nobody sits there. | very quiet, loving, holding back tears | It is a love letter, and he says it like news about the boat. | I kept your place in the boat. All do not sit there. | very quiet, loving | under=4.6 s;recorded
oswin_bowl_02 | Oswin | Oren. Si letheen vastilne? | Oren. Did you keep it dry? | soft, hopeful, worried about a small thing | He says the name as if he has only now recognised him. Then a ferryman’s question. | Oren. Did you keep it dry? | soft, recognising him | under=3.8 s;recorded
oren_bowl_04 | Oren | Ne si theketha, Lisuna. Si kaivo olsu talo rosnunilne? | I can see you, Lisuna. How many people did you bring? | low, frightened, keeping it level for the man beside him | He isn’t threatening her. He is terrified of who is behind her. | I see you, Lisuna. How many people did you bring? | low, frightened | recorded
oren_bowl_05 | Oren | Heimes lenu. Ta si silotha. | Keep your voice down. He can hear you. | a quick whisper, urgent, not unkind | Quick. He glances at Oswin in the middle of it. | Speak quietly. He hears you. | a quick whisper | recorded
oren_bowl_06 | Oren | Si tolmisa tavi natau nomiltha. Ta siki elviltha. Tavi mauhaski, aan lotun. Talo ma aiko kei, ta tavuruu. | You tapped twice on the path. He answered you. Two on the gunwale, one back. He used to hold the ferry for a late passenger. | quiet, wondering, remembering someone, nearly smiling | He is amazed that it worked. The last sentence is a small good memory. | On the path you gave two knocks. He answered you. Two on the boat, one back. If a person had not come, he always waited. | quiet, wondering | recorded
oren_bowl_07 | Oren | Olme aiko sailautho, kosu tesenve aikiltha. Ne Ivo tutho ta theriniltha: si kosa tithultha. Ta si lotunsa evalilka. | The peg came out of the post after moonrise. I found him above the landing, below Ivo, sitting where you’d been. I think he was following you. | low, confessing, ashamed, trying to stay calm | A confession in three parts. He is watching her face for the third. | After the moon came, the wood came out of the stone. I found him below Ivo: he sat where you had been. He walked behind you, I worked it out. | low, confessing | recorded
oren_bowl_08 | Oren | Asha lirelsa tesa ela hokaruu. Tara tano tolmira tamoki eval. Temes kaavi. Hensi: taki ma lenu. | Asha takes the water down past this wall at dusk. Walk her home the long way. A few days. Don’t tell her why. | low, pleading, hating that he has to ask | He is asking an eighteen-year-old to lie for him. “A few days” isn’t true, and he knows it. | At dusk Asha carries water here. Walk home with her by the long road. Some days. Why: don’t tell her. | low, pleading | recorded
oren_bowl_09 | Oren | Tami romatha. | Tami romatha. | a murmur, like a prayer, reassuring himself | In the game the Keilan is the caption. Lisuna says it means “the rope holds” and that he says it like a prayer. | The rope holds, I see it. | a murmur, like a prayer | recorded
oren_bowl_10 | Oren | Ilu si taki lenu. Sin inu ma lenonka. Willa ma lenonka. Si. Hen si thekiltha, huthin ko lenu. Dara kaivo thasvatha. | Then you tell her. Not your mother. Not Willa. You. And you tell it the way Dara wants things told: only what you saw. | quiet, beaten, making it a condition | He has looked at her for a long time before this. “See” (you) stands alone. He is giving Oswin up and he wants it done properly. | Then you tell her. Your mother will not tell. Willa will not tell. You. What you saw, only that say, how Dara wants it. | quiet, beaten | recorded
lisuna_bowl_01 | Lisuna | Dara tensi thasvatha. Ta tan selen aatha. | Dara has to know. He’s her brother. | low, firm, sorry for him | She knows what this costs him. She doesn’t raise her voice to win. | Dara wants to know. He is her sibling. | low, firm, sorry | recorded
''')
M.L('''
lisuna_prints_thought_01 | Lisuna | Tan lumi selasa evalruu. Ta aaka. | Outside edge of the foot. That’s her. That’s how she always walked. | a quiet thought, hopeful, eager | Hope. She is nearly running. | On the side of her foot she always walks. It is her. | thought, walking
lisuna_prints_thought_02 | Lisuna | Tan lumi meirin naurol aatha. Ta eto te naurol aailtha. | The heel goes in too deep. She never weighed that much. Not even before. | a quiet thought, doubt creeping in | The first doubt. Slow down. | The foot is very heavy. She was never this heavy. | thought, walking
lisuna_prints_thought_03 | Lisuna | Olvunki. Venave tihun. Aulinai venave ma toleruu. | Uphill. Away from the sea. She would never walk away from the sea. | a quiet thought, uneasy | Two short words, a stop, then the thing that doesn’t fit. | Uphill. Far from the sea. Aulinai doesn’t go away from the sea. | thought, walking
lisuna_prints_thought_04 | Lisuna | Keremi. Ne theke ethonluu ne ko sunu silotha. | Goats. I can smell the fold before I can see it. | a quiet thought, wary | One word, then a breath in through the nose. | Goats. Before I see it, I smell it. | thought, walking
lisuna_prints_thought_05 | Lisuna | Tolmisa ta ma aailtha. Eto. | It wasn’t her on the path. It was never her. | a quiet thought, all the hope going out | This is the bottom of the scene. Almost no voice. | On the path it was not her. Never. | thought, after Oren tells her
''', optional=True)
M.optional_title = 'her thoughts on the way up'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. In the game these are text on the screen today and nobody says them. Record them only if you want to hear them.'

M.h('First light')
M.d('Before this: Lisuna spent the end of the night on the cliff with Ivo, listening to the oars.')
M.cue('B01', 'Text on the screen, no voice: “The boat is drawn up under the cliff. The men sleep in a row beside it like fish on a rack.” Then either “I put the lamp out last night. If she came home, she found the house dark.” or “The lamp burned all night. Mother kept it. Nobody came to it.” And: “Ivo heard bare feet on the path. She always walked on the outside edge of her feet.” Choice: “Look for her prints in the ash.”')
M.h('The prints')
M.shot('C01 / In the ash (storyboard 1)', 'LIVE POV, walking, looking down. A line of bare footprints going up the hill. The player can stop and crouch by one to study it. SOUND: wind, then goat bells far off.')
M.cue('B02', 'As she climbs, her thoughts come one at a time.')
M.say('lisuna_prints_thought_01', 'lisuna_prints_thought_02', 'lisuna_prints_thought_03', 'lisuna_prints_thought_04')
M.h2('If she stops to study a print')
M.cue('B03', 'She brushes the ash out of the heel with her thumb. “Her heel always fitted inside mine. This one goes a thumb past it.” She can “Tap our signal on a stone.” One hollow knock comes back down the hill, and a man humming. Or she can “Leave the print untouched.” No voice in this section.')
M.h('Where the goats sleep')
M.shot('C02 / The wall (storyboard 2)', 'The fold from outside, low. A round stone wall, and voices behind it.')
M.cue('B04', '“Inside the wall someone is eating. Someone else is humming to him, the way you hum to a child with a fever.” She can look over the wall or knock twice on the gatepost.')
M.h('The bowl')
M.shot('C03 / Over the wall (storyboard 3–4)', 'One long take over the top of the wall. The player can lean, look and duck while the two men talk. Oren’s arm is wrapped in cloth, and the cloth is wet. The lines play by themselves and don’t wait.')
M.h2('If she knocked')
M.say('oren_bowl_01')
M.h2('If she looked over the wall')
M.say('oren_bowl_02')
M.h2('Then, both ways')
M.say('oswin_bowl_01')
M.p('Text, no voice: “Oswin Reed. I was nine when Dara let me put the first stone on his grave.”')
M.say('oren_bowl_03', 'oswin_bowl_02')
M.p('Text, no voice: “He wipes the rim with his thumb before he hands it back.” If she gave Aulinai bread last night: “He pushes the bigger piece back to Oren. I have to look away.”')
M.cue('B05', 'The player can stop this at any time: X calls out, Y steps back from the wall. Leaning too far for too long gets her seen.')
M.h('What Oren did')
M.shot('C04 / At the wall', 'Oren standing now, between her and the post. Oswin sits behind him and hums.')
M.h2('If he spotted her')
M.say('oren_bowl_04')
M.h2('If she called out')
M.say('oren_bowl_05')
M.h2('If she tapped the signal on the way up')
M.say('oren_bowl_06')
M.h2('Then, every time')
M.say('oren_bowl_07')
M.say('lisuna_prints_thought_05')
M.h2('Player action: keep his secret')
M.shot('C05 / The peg (storyboard 5)', 'Two people driving a wooden peg with a stone. SOUND: wood on wood. Oswin hums each blow back to them.')
M.say('oren_bowl_08', 'oren_bowl_09')
M.cue('B06', '“Promise him.” The rest of the day is open, and at dusk she meets Asha at the spring.')
M.h2('Player action: “Dara has to know. He’s her brother.”')
M.say('lisuna_bowl_01', 'oren_bowl_10')
M.cue('B07', '“Go to the Potter’s House.” The next mission is The Ferry Knot.')

M.experience = 'You follow hope up a hill and find somebody else’s grief at the top. And then you have to decide what to do with a secret that could get someone killed.'
M.beats = [['B01', 'The men are asleep on the beach.', 'Go and look for her.'], ['B02', 'Footprints that are almost right.', 'Follow them.'], ['B03', 'A heel that is too big.', 'Tap the signal, or leave it.'], ['B04', 'Someone being fed behind a wall.', 'Look, or knock.'],
    ['B05', 'Oren and Oswin.', 'Listen, lean, duck, call out, or step away.'], ['B06', 'The peg.', 'Promise.'], ['B07', 'Dara doesn’t know.', 'Tell her.']]
M.remembers = [['kept Oren’s secret', 'Asha walks past the fold at dusk, and doesn’t know what is in it.'], ['told Dara', 'Dara says his name at first light and they take him to the trees.'], ['tapped the signal', 'Lisuna knows he answers the ferry call. It can save Asha later.'], ['how he found out she was there', 'Oren remembers whether she was spying, called out, or knocked.']]
M.true = ['Oswin is not scary here. ||He is polite, and he is worried about Oren’s hand. The danger is that the player likes him.', 'Oren’s arm. ||Under the wet cloth is a bite. Nobody says so. Oswin notices the hand is shaking and not why.', 'It is love. ||Oren loved Oswin. Play every line to him as if they were alone.']
M.how = ['The lines over the wall play by themselves, so they have a limit. The last half second is a gap. “Free” means the player moves on by hand.']
M.keilan_notes = ['Every line was run through the Keilan checker. It read all but one as right, and asks for a second look at “Then you tell her”, because the Keilan puts “your mother will not tell” where the English says “not your mother”.', 'Fear in the hands. ||“Your hand’s shaking” is “your hand is afraid”. Keilan had no word for shaking and this one fits.', 'How they know. ||“He was following you” ends in -ka: Oren worked it out from where he found him. “He used to hold the ferry” ends in -ruu, the ending for old habits and for the dead. Oren says it without noticing.']
M.readme = '''## How the voices play [G]

- Jessie's ten Oren takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`.
- A line over the wall lasts as long as its voice (`reelLine()` in `055zzz6`). Calling out, stepping away or being seen cuts it off.
- `oren_bowl_04`, `_05` and `_06` lead into `_07` in the order he says them. Lisuna's thought under it waits until he has finished.
- At the peg the hammer comes first, then his voice; “Tami romatha.” comes after a breath.
- Later, when Oswin bites, he says “Tami romatha. Tami romatha.” in a panic. That is still text: this take is a murmur and would be wrong there.
- `tests/bowl-and-knot.cjs` plays the four ways through.

- Oswin's two and Lisuna's one (24 December): he answers half a second after Oren, a little late on everything. “Dara has to know. He’s her brother.” is said out loud, and the page waits for her before Oren looks at her for a long time.'''
