# Built in source/main: 055zzzp (the open day), 055zzzr (mill), 055zzzu (limpets), 055zzzv (goats), 055zzzs (lamp), 055zzzt (water party),
# 055zzzy (hunt), 055zzzzu (water), 055zzzc ("al alba").
M.title = 'Follow the Castilian'
M.folder = 'lisuna/day-03/follow-the-castilian'
M.sub = 'Lisuna, the open days before the encounter. Playable screenplay, shot sequence and voice lines for Ralena, Ivo, Oren, Amara, Lisuna, Gil and Battista'
M.status = '**Built and playable. No voices yet.** In Settings → Story it is “Follow the Castilian from the first landing”. Everything in it is optional and can be done in any order.'
M.intro = [
    'There is a ship in the bay and nobody knows what the men want. Lisuna has the day to herself: she can watch them, follow them, or go home and be useful. Each person on the island has one small scene with her, and each of them is missing somebody.',
    'Scene contract. ||This is already built. In Settings → Story it is “Follow the Castilian from the first landing”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. A few lines already had their Keilan in the game. None of these lines is recorded yet.',
    'Language rule. ||The island speaks Keilan: the Keilan is what you record and the English in italics is the caption. The two sailors speak Castilian. No new Keilan words were needed.',
    'One person at a time. ||This is a set of small separate scenes, so you can record one person and stop. Ralena has the most.',
    'On the island. ||Lisuna Reed, 18. Ralena Reed, 50. Ivo Reed, 32. Oren Clay, 32. Amara Vale, 32, and the voice of her mother, Elin. And ashore: Gil, 36, and Battista, sailors.']
M.frame_note = 'Captures from the built mission. Numbers match the storyboard in section 9.'
M.frames = [('open/open-stone.png', 'The worn handle. Two pairs of hands on the millstone.'), ('open/open-lamp.png', 'Amara at the bar of the door.'), ('open/open-watch.png', 'Watching the ship from the skyline.'), ('open/open-approach.png', 'Going down towards the men.')]
M.voices = {
    'Ralena': 'Lisuna’s mother. The same voice as her supper takes (Lucy Fennek). At the millstone she is as relaxed as we ever hear her, because her hands are busy. Then she mentions Lisuna’s father, by accident.',
    'Ivo': '32. The same voice as in The Cliff Watch. On the rocks with a bowl, teaching someone who already knows how. Gentle. He was on watch the night Aulinai went, and he can’t put that down.',
    'Oren': '32. New voice, not chosen yet, and the same one as in Follow the Bare Prints. Practical and short, eyes on the slope. He doesn’t look at the fold.',
    'Amara': '32, who keeps the Potter’s House. New voice, not chosen yet. Warm, a hostess, always setting places. Tonight her dead mother is calling her from the other side of the door, and she won’t open it.',
    'Elin': 'New voice, not chosen yet. Amara’s mother, a healer who kept a lamp for the sick. She is one of the Pale. A tired, sweet, patient voice coming through wood. She sounds exactly like herself. That is what is wrong with it.',
    'Lisuna': '18. The same voice as her other takes.',
    'Gil': '36. New voice, not chosen yet. Castilian, low and amused. He should sound like the man in Follow the Sister to the Trees. Here he is only half heard.',
    'Battista': '42. New voice, not chosen yet. A merchant sailor from Genoa, speaking Castilian. Half heard.'}
M.L('''
ralena_open_01 | Ralena | Sin nute neki noma. Kosusa tasin sanu aatha. Si ko nalane? | Give me your hand. Feel the little hollow in the wood? | soft, inviting, showing her | If the supper ended kindly. She puts Lisuna’s hand where hers was. | Give me your hand. In the wood is a small place. Do you hold it? | soft, inviting
ralena_open_02 | Ralena | Ne neliltha: si kauthes thihalonka. Tesa. Nen sela kuthe. | I thought you’d still be angry. Here. Take my side. | surprised, careful, making room | If Lisuna was sharp at supper. The last two bits are an apology that never says so. | I thought: you will be angry again. Here. Take my side. | surprised, careful
ralena_open_03 | Ralena | Si thusantha, kivo. Neki remus. Ko thilu. Ilu si molonka. | You’re hungry, child. I can see it. “Turn it with me. Then you eat.” | plain, motherly, not fussing | If Lisuna is hungry. The first sentence is already in the game in Keilan. | You are hungry, child. Help me. Turn it. Then you will eat. | plain, motherly
ralena_open_04 | Ralena | Ela ithe, kivo. | Drink, child. | quick, worried, before anything else | If Lisuna is thirsty. Already in the game in Keilan. | Drink water, child. | quick, worried
ralena_open_05 | Ralena | Teku sin nute kehi aatha. Si tasin aa kei, si tavi nutera ko nalaruu. | Your thumb fits it now. You used to have to put both hands round it. | fond, amused, working in rhythm | In time with the stone. | Now your hand is good. When you were small you held it with two hands. | fond, in rhythm with the stone
ralena_open_06 | Ralena | Sin atho ko sanu nokiltha. | Your father wore that hollow in it. | very quiet, it slips out | She never talks about him. The stone slows down on it. | Your father made that place. | very quiet, slipping out
lisuna_open_01 | Lisuna | Ta kaivo netilne? Neki heti. | Show me how he did it. | careful, hopeful | The kind answer. She is afraid her mother will stop. | How did he work? Teach me. | careful, hopeful
ralena_open_07 | Ralena | Ko nutera ma neti. Tan sasil nute keivun selasa aailtha. | The other way round. He was left-handed. | tender, moving her hands for her | She is nearly happy for four seconds. | Don’t work with that hand. His strong hand was on the heart’s side. | tender
lisuna_open_02 | Lisuna | Ilu teku si ta orilitha. | So now you remember him. | sharp, hurt, too fast | The unkind answer. She regrets it before it is finished. | So now you remember him. | sharp, hurt
ralena_open_08 | Ralena | Ne sin mavi noku kei, ne ta orilitha. | I remember him every time I make your bread. | level, wounded, still working | No raised voice. The hands go on turning. | When I make your bread, I remember him. | level, wounded
ralena_open_09 | Ralena | Akolossa. | At first light. | translating, then going still | Lisuna has brought her the words “al alba”. She works it out as she says it, then asks to hear it again. | At dawn. | translating, going still
ralena_open_10 | Ralena | Si tale thethel aailka. Hensi? Neki elve. | I want to know why you were close enough to hear it. | low, controlled, frightened | This one isn’t a translation lesson any more. | You were near them. Why? Answer me. | low, controlled
ralena_open_11 | Ralena | Keremi thunsiltha. Kehi, kivo. | Keremi thunsiltha. Kehi, kivo. | proud, formal, weighing the goat in her eyes | “A goat, killed. I see it. Good, child.” Said over the first kill Lisuna brings home. Already in the game in Keilan. | A goat was killed, I see it. Good, child. | proud, formal
ralena_open_12 | Ralena | Sin selen lotun thasvonka. | Your brother will want the tail. | dry, fond | Over an ember lizard, turning it in her hand. | Your brother will want the back end. | dry, fond
ralena_open_13 | Ralena | Suun tesen kuthe. | Take the flint. | brisk, not looking up | She is putting it in Lisuna’s hand while she does something else. | Take the fire stone. | brisk | joined
ralena_open_14 | Ralena | Tami kuthe. | Take the cord. | brisk, not looking up | The same, with a cord. | Take the cord. | brisk | joined
ralena_open_15 | Ralena | Rimankul leve aan tamoki rosnun. | Bring the next one home too. | brisk, pleased, hiding it | Follows either of the two above. | Tomorrow bring one home too. | brisk, pleased
ralena_open_16 | Ralena | Huse ensu aatha, kivo. Rimankul. | There is nothing to spare, kivo. Next time. | sorry, looking at an empty shelf | “Kivo” is “child”. It is soft. | Everything is empty, child. Tomorrow. | sorry
ivo_open_01 | Ivo | Tesenkaili tesensa aatha. | There are limpets on the stones. I have seen them. | easy, low, making room on the rock | Already in the game in Keilan. It is how he says hello. | There are limpets on the stones, I have seen them. | easy, low
ivo_open_02 | Ivo | Si molilne? | Did you eat? | looking at her properly, concerned | If she is hungry. Already in the game in Keilan. | Did you eat? | concerned
ivo_open_03 | Ivo | Ela lotunki tole kei, ko kuthe. Theiru, ko nala ethonluu. | As the water goes back. Quickly, before they grip. | quiet teaching voice, watching the water | Say it in time with a small wave: wait, then quick. | When the water goes back, take it. Fast, before it holds. | quiet, teaching
lisuna_open_03 | Lisuna | Si nerethu lenuruu: tasin tesenkai lotunki noma. | You always made us put the little ones back. | smiling at an old memory | “Us” is her and Aulinai. | You always said: give the small limpets back. | smiling at an old memory
ivo_open_04 | Ivo | Ne orilitha. Sile nen vavu nerethu thekiltha. | I remember. You two used to check my basket. | warm, amused, then not | It gets quieter at the end. | I remember. You two always looked in my basket. | warm, amused
ivo_open_05 | Ivo | Si aan thasviltha. Ne ko vastiltha. Si ko tensitha. Tasin. | I kept the one you wanted. You know. The little one. | shy, careful, holding something out | A shell with a hole in it. Aulinai used to string them in her hair. | You wanted one. I kept it. You know it. The small one. | shy, careful
lisuna_open_04 | Lisuna | Si neki remusonne? Ne ko veeltamisa romontha. | Can you help me thread it? | small, thick voice | The kind answer. | Will you help me? I will tie it on a thread. | small, thick voice
lisuna_open_05 | Lisuna | Ko humeisa si vastiltha, Ivo. | You were the one on watch, Ivo. | flat, cruel, quiet | The unkind answer. She says his name to make it hurt. | That night you kept watch, Ivo. | flat, cruel
oren_open_01 | Oren | Keremili, tamoki tole. | Goats, go home. | calling to goats, singsong, loud enough to carry | Already in the game in Keilan. Two or three times, with a click of the tongue if you can get one. | Goats, go home. | calling to goats
oren_open_02 | Oren | Teku tale kosaki ma tolonka. Tale tan sunu silotha. | They won’t go in there now. They can smell him. | flat, not looking at the fold | He says it to the slope. | Now they will not go there. They smell his smell. | flat, not looking
oren_open_03 | Oren | Sethelneeli venave tale thekonka. Taaren sika aa ethonluu, ne tale tesen tuthosa thasvatha. | From the water, the men can see them. I want them under the rock before noon. | practical, worried, lifting his chin at the slope | A plan. He is glad to have one. | The men will see them from the sea. Before the sun is on top, I want them under the stone. | practical, worried
oren_open_04 | Oren | Talen lotunsa eval, ilu tale neki rosnun. Eval. | Go round above them and walk them down to me. Walk. | instructing, patient, firm on the last word | Lift the last word. That is the whole trick of it. | Walk behind them, then bring them to me. Walk. | instructing, patient
oren_open_05 | Oren | Si ranol kei, tale tihun tolonka, ilu ne tale huse kaavi therinontha. | If you run, they split, and I lose the day finding them. | dry, from experience | | If you run they will go far, then I will look for them all day. | dry, from experience
lisuna_open_06 | Lisuna | Ne talen lotunsa evalontha. | I’ll go round behind them. | ready, simple | | I will walk behind them. | ready
oren_open_06 | Oren | Huse. | All of them. | relieved, a little amazed | If every goat came in. He is counting them with his hand. | All. | relieved
oren_open_07 | Oren | Meis. Temes miholo tensitha, venatamo ko ma tensitha. | Three. The others know the cliff better than the ship does. | dry, accepting it | If three came in. | Three. Some know the hill, the ship doesn’t know it. | dry, accepting | joined
oren_open_08 | Oren | Tavi. Temes miholo tensitha, venatamo ko ma tensitha. | Two. The others know the cliff better than the ship does. | dry, accepting it | If two came in. Keep the gap after the first word. | Two. Some know the hill, the ship doesn’t know it. | dry, accepting | joined
oren_open_09 | Oren | Ilu venatamo kehi molonka. | Then the ship eats well. | bleak, quiet, not angry | If one or none came in. Not angry is worse. | Then the ship will eat well. | bleak, quiet
oren_open_10 | Oren | Si taleki ranoliltha. | You ran at them. | flat disappointment | The way a mother says your full name. | You ran at them. | flat disappointment
oren_open_11 | Oren | Roluu ithe. Si thusantha. | Drink the milk. You’re hungry, I can see it. | gruff, kind, holding out a gourd | If she is hungry. Already in the game in Keilan. | Drink milk. You are hungry, I see it. | gruff, kind
lisuna_open_07 | Lisuna | Si aansa ma neti. Ne tesa aatha. | You shouldn’t have to do this alone. | gentle, meaning more than goats | The kind answer. | Don’t work alone. I am here. | gentle
oren_open_12 | Oren | Ne aansa ma aatha. Tekaavi ne aansa ma aatha. | I’m not alone. Not today. | surprised, warm, small | He pulls a burr out of her hair straight after. | I am not alone. Today I am not alone. | surprised, warm
lisuna_open_08 | Lisuna | Ne neliltha: Aulinai tolmisa aatha. Si neki ma leniltha. | You let me think it was her on the path. | hurt, controlled | The unkind answer, about the bare prints. | I thought: Aulinai is on the path. You didn’t tell me. | hurt, controlled
oren_open_13 | Oren | Ne tensitha. | I know. | tired, agreeing | He has nothing to put against it. | I know. | tired, agreeing
elin_open_01 | Elin | Amara. Aulin hentiltha. Thuthu taloliki aulin volse, tasin. | Amara. The lamp has gone out. Light it for the sick, little one. | a mother, sweet, patient, tired, a little hoarse, calling through a closed door | She asks as if she has asked a hundred times. No menace at all. | Amara. The lamp died. Burn a lamp for the sick people, little one. | sweet, tired, through a door
amara_open_01 | Amara | Ta nerethu neki lenuruu: tasin. Ne ta huvelve hoka kei, leve. | She always called me little one. Even when I had to lift her out of bed. | whispering, tender, holding a door shut | She is smiling and crying and has all her weight on the bar. | She always said to me: little one. Even when I carried her from bed. | whispering, tender
amara_open_02 | Amara | Teku kehi. Aulin ma hoka. | You can put it down now. | quiet, spent, kind | The voice outside has stopped. Lisuna is still holding up the lamp. | Now it is good. Don’t carry the lamp. | quiet, spent
gil_open_01 | Gil | …agua… antes… | …agua… antes… | a Spanish sailor talking low as he walks, bored, half swallowed by distance | “…water… before…” Record a mumbled sentence around it if you like. Only these two words need to come through. | …water… before… | half heard | lang=Castilian
battista_open_01 | Battista | …la cuerda… al alba. | …la cuerda… al alba. | an Italian sailor speaking Spanish, low, businesslike | “…the rope… at first light.” “Al alba” has to be clear, because Lisuna learns it by ear. | …the rope… at first light. | half heard | lang=Castilian
''')
M.L('''
lisuna_open_thought_01 | Lisuna | Tale neran ela kuthetha. | They’re taking our water. | a quiet thought, angry | | They take our water. | thought, watching the men
lisuna_open_thought_02 | Lisuna | Ela. Tami. Ne Inu temes ko kulontha. | Water. Rope. I’ll ask Mother about the last part. | a quiet thought, holding on to the sounds | She knows two of the words. | Water. Rope. I will ask Mother about some of that. | thought, following the men
''', optional=True)
M.optional_title = 'her thoughts'
M.optional_note = 'Lisuna, inside her own head. In the game these are text on the screen today and nobody says them. Record them only if you want to hear them.'

M.h('Home: the worn handle')
M.d('Before this: The Third Morning. She has stepped outside, and the day is hers.')
M.shot('C01 / The millstone (storyboard 1)', 'Close on two pairs of hands on one wooden handle. The player turns it. SOUND: stone on stone, in rhythm.')
M.h2('How it opens')
M.p('One of these, depending on supper and on how Lisuna is doing.')
M.say('ralena_open_01', 'ralena_open_02', 'ralena_open_03', 'ralena_open_04')
M.h2('While they turn it')
M.say('ralena_open_05', 'ralena_open_06')
M.h2('Player action: “Show me how he did it.”')
M.say('lisuna_open_01', 'ralena_open_07')
M.h2('Player action: “So now you remember him.”')
M.say('lisuna_open_02', 'ralena_open_08')
M.h2('If Lisuna asks her what “al alba” means')
M.say('ralena_open_09', 'ralena_open_10')
M.h2('If she brings home something she killed')
M.say('ralena_open_11', 'ralena_open_12', 'ralena_open_13', 'ralena_open_14', 'ralena_open_15', 'ralena_open_16')
M.h('The shore: limpets with Ivo')
M.shot('C02 / On the wet rocks', 'Close, low, both kneeling over the same stone. The player waits for the water to draw back and lifts three. SOUND: wash and suck of small waves.')
M.say('ivo_open_01', 'ivo_open_02', 'ivo_open_03', 'lisuna_open_03', 'ivo_open_04', 'ivo_open_05')
M.p('Text, no voice: “He turns the empty shell over with a fingernail. There is a hole through the top. Aulinai used to string them on her hair.”')
M.h2('Player action: ask him to help, or blame him')
M.say('lisuna_open_04', 'lisuna_open_05')
M.h('The hill: Oren’s goats')
M.shot('C03 / The high goats', 'Two-shot at the rock, with the slope behind and the fold in the distance. He never looks at it.')
M.say('oren_open_01', 'oren_open_02', 'oren_open_03', 'oren_open_04', 'oren_open_05')
M.h2('Player action: “I’ll go round behind them.”')
M.say('lisuna_open_06')
M.cue('B01', 'She walks the goats down. How many come in, and whether she ran, decides what he says.')
M.say('oren_open_06', 'oren_open_07', 'oren_open_08', 'oren_open_09', 'oren_open_10', 'oren_open_11')
M.h2('Player action: “You shouldn’t have to do this alone.”')
M.say('lisuna_open_07', 'oren_open_12')
M.h2('Player action: “You let me think it was her on the path.”')
M.say('lisuna_open_08', 'oren_open_13')
M.h('The Potter’s House: the lamp')
M.shot('C04 / The door at night (storyboard 2)', 'Close, side on, a barred door with one lamp. Something knocks from outside. SOUND: two soft knocks.')
M.say('elin_open_01', 'amara_open_01')
M.h2('Player action: stand with Amara and hold the lamp')
M.p('Text, no voice: “I turn my face away so she can say it.” Amara says her mother’s true name. The game never shows it.')
M.note('Do not record the name. ||Leave it as silence, the same as in The Treeline.')
M.say('amara_open_02')
M.h('The water party')
M.shot('C05 / Behind them (storyboard 3–4)', 'LIVE POV, crouching, about nine metres behind two men on the spring path. Their voices come and go.')
M.say('lisuna_open_thought_01', 'gil_open_01', 'battista_open_01', 'lisuna_open_thought_02')
M.cue('B02', 'When the player is ready the day moves on. The next mission is The First Encounter.')

M.experience = 'A whole island getting on with its day under a ship. You can be a daughter, a friend, a neighbour or a spy, and there isn’t time for all of it.'
M.beats = [['B01', 'Everybody has something for her to do.', 'Grind, gather, herd, hunt, hold a lamp.'], ['B02', 'And two strangers are walking up the spring path.', 'Crouch. Listen. Learn three words.']]
M.remembers = [['kind or unkind to Ralena, Ivo or Oren', 'A different small thing at the house next morning.'], ['stood with Amara', 'Amara tells her mother. Elin’s voice stops coming to that door.'], ['heard “al alba”', 'Lisuna can ask what it means. It is when the men are coming back.'], ['the goats', 'How many are left for the ship.']]
M.true = ['Nobody says who they miss. ||Ralena’s husband, Ivo’s two girls, Oren’s Oswin, Amara’s mother. They talk about a handle, a basket, some goats and a lamp.', 'The unkind answers are fair. ||She isn’t being a brat. She is right, and it doesn’t help.', 'Elin isn’t a monster. ||She wants a lamp lit for sick people.']
M.how = ['The list is by person, so you can do Ralena one day and Oren another.', 'Amara, Elin, Oren and the two sailors need voices choosing first.']
M.keilan_notes = ['Every line was run through the Keilan checker and none was wrong. It asks for a second look at several, because the Keilan says things a different way.',
    'Left-handed. ||Keilan has no word for left, so his strong hand was “on the heart’s side”.', 'Before noon. ||“Before the sun is on top.”', 'The tail. ||There is no word for a tail, so it is “the back end”.', '“You shouldn’t have to.” ||Keilan has no “should”. Lisuna says, “Don’t work alone. I am here.”', 'Tasin. ||Elin’s “little one” is just the word for small.']
M.readme = '''## Hooking the voices up [G]

- The mill and the limpets have their own `say(who, line, seconds)` in `055zzzr` and `055zzzu`; pass the take and use its length.
- Oren's rock, the door and “al alba” are pages and need rows in `TAKES` in `055zzzzy-supper-voices.js`.
- Gil and Battista are placed sounds. They must get quieter with distance and stop when the player is seen.'''
