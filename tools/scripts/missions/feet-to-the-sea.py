# The general script for burying somebody. Jessie, 25 Dec 2026: "Write a general script for when you bury somone the same way the other scripts are written, let's discuss".
# The mechanics are BURY16 (055zzzzzzb) on HIMAL16 (055zzzzzz). Research and gaps: docs/BURIAL.md. Story: docs/THE-CALLING.md.
M.unbuilt = True
M.title = 'Feet to the Sea'
M.folder = 'open/feet-to-the-sea'
M.sub = 'For any day, any grave, as Lisuna or as Mateo. Playable screenplay, shot sequence and voice lines for burying somebody at Himal'
M.status = '**A draft to discuss with Jessie. No voices, and the lines are not in the game yet.** Carrying, laying down, the stones, the help and the choice of words are being built and tested as BURY16; what is only written here is marked “not built”.'
M.intro = [
    'Somebody has died and you have decided not to leave them there. You carry them up to Himal, you lay them with their feet to the sea, you find the stones and you build it with your hands. Then you have to say something, or not.',
    'What makes this one different. ||It is not a mission. It can happen on any day, for any person on the island, as Lisuna or as Mateo, and it will happen more than once. So nothing in it may name the dead, say “he” or “she”, or say how they died, and no line may be one the player gets tired of.',
    'Scene contract. ||Everything here is a proposal for Jessie except where a line says otherwise. The rules it may not break are Jessie’s own, 25 December: only somebody who dies with the sickness in them gets up; a name is not a cure; Himal is apart from the village and sacred.',
    'Language rule. ||The Keilan speak Keilan. Lisuna speaks Keilan. Mateo speaks Castilian, and one line of church Latin. Record those; the English in italics is the caption.',
    'What it is not. ||It is not for the deaths the story is about. Ralena, Avela, Oren, a child of yours: those need their own pages. This is for everyone else, and it is the least anyone gets.']
M.frame_note = 'Captures from the burial as it is being built. The storyboard in section 15 has the rest.'
M.frames = []
M.voices = {
    'Lisuna': '18. The same voice as her other takes. She has carried heavy things all her life and she talks to the dead the way she talks to a tired friend: short, plain, close. Never a whisper-for-effect.',
    'Mateo': 'The same voice as his other takes. A man in somebody else’s holy place, using somebody else’s name, and more careful with this than with anything he does for the living. He does not know the Keilan words and never pretends to.',
    'Kin, a woman': 'Whoever the dead belonged to: a wife, a mother, a sister, a daughter. 30 to 50. She is not weeping in these lines. She is getting through it, and her voice is a little too steady.',
    'Kin, a man': 'The same, a man, 30 to 60. Low. He says less than he means to and he uses his hands instead.',
    'Keilan neighbour': 'Somebody who has done this before. Dry, kind, practical. Not sad for you: busy, beside you.',
    'Keilan elder': '60 or older. Slow. This is the one voice in the script that is certain of anything.',
    'Settler': 'A Castilian man, 30 to 50. Awkward at a grave that is not a churchyard. He takes his hat off and then does not know where to put it.'}

# ---------------- you, as Lisuna ----------------
M.L('''
lisuna_bury_01 | Lisuna | Si hentiltha. Ne ko thekiltha. | You died. I saw it. | quiet, flat, close to them | Only if she was there when it happened. The ending on the verb is what says so. Give the second sentence no weight at all. | You died, I saw it. I saw that. | she was there | say=quiet, flat
lisuna_bury_02 | Lisuna | Si hentilsen. | You died, they told me. | quiet, a breath first | Only if somebody sent her. The same words, one ending different. | You died, I was told. | somebody told her | say=quiet, a breath first
lisuna_bury_03 | Lisuna | Si hentilka. | You died. I came too late to see it. | very quiet, sorry | If she found them herself. In Keilan it is two words, and the ending carries the rest. | You died, I worked it out. | she found them | say=very quiet, sorry
lisuna_bury_04 | Lisuna | Ne si hokontha. Ma tohu. | I’ll carry you. Don’t be afraid. | low, steady, already lifting | She means it. The effort starts on the last word. | I will carry you. Do not fear. | the lift | say=low, steady, with effort
lisuna_bury_05 | Lisuna | Si naurol aatha. Tavu. Kauthes. | You’re heavy. Wait. Again. | out of breath, shifting her grip | Three separate breaths. She sets her feet between them. | You are heavy, I see it. Wait. Again. | on the way up, once | say=out of breath
lisuna_bury_06 | Lisuna | Huse tesa aatha. | Everybody’s here. | quiet, warm, telling them where they are | At the gap in the wall. She is introducing them. Do not play it as eerie; it is the kindest line she has. | All are here, I see it. | the gap in the wall | say=quiet, warm
lisuna_bury_07 | Lisuna | Lumi venaki. Vena theke. | Feet to the sea. Look at the sea. | soft, practical, turning them | She is settling somebody into bed. | Feet seaward. See the sea. | laying them down | say=soft, practical
lisuna_bury_08 | Lisuna | Aan. Tavi. Meis. | One. Two. Three. | under her breath, one word to a stone | Leave two full seconds between each. Each word lands as a stone does. | One. Two. Three. | the first armful | say=under her breath, slow
lisuna_bury_09 | Lisuna | Ne si orilontha. | I’ll remember you. | plain, out loud, to the stones | Straight after the name. The name itself is not recorded: see section 10. | I will remember you. | after the name | say=plain, out loud
lisuna_bury_10 | Lisuna | Ne sin esen ma tensitha. Talo ko tensika. | I don’t know your name. Somebody knows it. | quiet, apologising | For a body nobody can put a name to. | I do not know your name. A person knows it, I worked it out. | a stranger | say=quiet, apologetic
lisuna_bury_11 | Lisuna | Ne si uthiltha. Osi ne si hokiltha. | I hated you. But I carried you. | level, no satisfaction in it | For somebody who hurt her. She is as surprised as anyone. | I hated you. But I carried you. | an enemy | say=level, quiet
lisuna_bury_12 | Lisuna | Ne si thunsiltha. | I killed you. | said once, clearly, to the stones | Three words. The ending means first hand. Nobody helps her with it, and she does not explain. | I killed you, first hand. | she did this | say=clear, quiet, once
''')

# ---------------- you, as Mateo ----------------
M.L('''
mateo_bury_01 | Mateo | Ya no respira. | They’re not breathing. | low, to himself, after listening for it | He has his ear down. A sailor’s check, done properly. |  | he finds them | lang=Castilian; say=low, to himself
mateo_bury_02 | Mateo | Ya está. Te tengo. | There. I’ve got you. | low, kind, lifting | What you would say to somebody who had fallen. |  | the lift | lang=Castilian; say=low, kind, with effort
mateo_bury_03 | Mateo | Pesas. Espera. Otra vez. | You’re heavy. Wait. Again. | out of breath | The same three breaths as Lisuna’s. |  | on the way up, once | lang=Castilian; say=out of breath
mateo_bury_04 | Mateo | Con permiso. | With your permission. | quiet, polite, head down | At the gap in the wall, to everyone already lying there. It is what you say coming into someone’s house. |  | the gap in the wall | lang=Castilian; say=quiet, polite
mateo_bury_05 | Mateo | Los pies al mar. Así lo hacen. | Feet to the sea. That’s how they do it. | careful, reminding himself | He has watched it done. He wants to get it right. |  | laying them down | lang=Castilian; say=careful, quiet
mateo_bury_06 | Mateo | Uno. Dos. Tres. | One. Two. Three. | under his breath, one word to a stone | Two full seconds between each. |  | the first armful | lang=Castilian; say=under his breath, slow
mateo_bury_07 | Mateo | Requiem aeternam dona eis, Domine. | Give them rest without end, Lord. | rough, by heart, half remembered | Church Latin the way a sailor has it: from standing at the back. He slows down on the last word because he is not sure he is allowed. |  | the prayer | lang=Latin; say=rough, low, by heart
mateo_bury_08 | Mateo | No se me va a olvidar. | I won’t forget. | plain, out loud | Straight after the name. |  | after the name | lang=Castilian; say=plain, quiet
mateo_bury_09 | Mateo | No sé cómo te llamas. Alguien lo sabe. | I don’t know your name. Somebody does. | quiet, apologising | A man living under a dead man’s name says this. Do not lean on it. |  | a stranger | lang=Castilian; say=quiet, apologetic
mateo_bury_10 | Mateo | No nos queríamos. Te he traído igual. | We didn’t like each other. I brought you anyway. | dry, tired | The nearest he gets to a joke up here, and it is not one. |  | an enemy | lang=Castilian; say=dry, tired
mateo_bury_11 | Mateo | Fui yo. | It was me. | said once, clearly | Two words. No reason given. |  | he did this | lang=Castilian; say=clear, quiet, once
''')

# ---------------- whoever they belonged to ----------------
M.L('''
kin_w_bury_01 | Kin, a woman | Mana. Thota. Ne tan sisun thekontha. | No. Stop. I’m going to see their face. | sudden, low, a hand out | She has stopped you on the path. It is not a request. | No. Stand. I will see their face. | on the path | say=sudden, low; folder=burial
kin_w_bury_02 | Kin, a woman | Ne silosen. Ne tesen rosnuniltha. | I heard. I brought stones. | too steady, out of breath from the climb | She says it so that she does not have to say anything else. | I heard, I was told. I brought stone. | she comes up with stones | say=too steady, out of breath; folder=burial
kin_w_bury_03 | Kin, a woman | Ne tithulontha. Si huva. | I’ll sit. You sleep. | tired, not to be argued with | The first night, if it is needed. | I will sit. You sleep. | the first night | say=tired, firm; folder=burial
kin_w_bury_04 | Kin, a woman | Aunsira nuve… Mana. Huva. Ma nuve. | Come home in the smoke… No. Sleep. Don’t come home. | the old words by habit, then a stop, then the new ones | **The line the script turns on.** She starts the blessing her grandmother used over graves. She hears herself. Leave the silence in the take, two seconds at least, and then the words they have now, which are the opposite. | With the warmth of the dead, come home. No. Sleep. Do not come home. | the words over the stones | say=soft, stops, then flat; folder=burial
kin_w_bury_05 | Kin, a woman | Ma nuve. Neki ma nuve. | Don’t come home. Don’t come home to me. | nearly nothing left of the voice | Only a husband’s or a wife’s grave. She wants the opposite of every word. | Do not come home. To me do not come home. | the one they slept beside | say=breaking, very quiet; folder=burial
kin_w_bury_06 | Kin, a woman | Ko tan esen aatha. Ena. | That’s their name. Yes. | steady, then not | After you say it. She has not heard anyone else say it since. | That is their name, I see it. Yes. | you said the name | say=steady, then breaking; folder=burial
kin_w_bury_07 | Kin, a woman | Vanu ma aatha. Kehi. | There aren’t any words. Good. | quiet, relieved | You said nothing. She is grateful for it. | Words there are not. Good. | you said nothing | say=quiet, relieved; folder=burial
kin_m_bury_01 | Kin, a man | Si voi ta therinilne? | Where did you find them? | low, afraid of the answer | On the path, if he is the one you meet. | You found them where? | on the path | say=low, afraid; folder=burial
kin_m_bury_02 | Kin, a man | Neki noma. Ta neran aatha. | Give it to me. They’re ours. | rough, a hand already out for the stone | He takes the stone from you. That is the whole of his grief in this scene. | Give to me. They are ours, I see it. | he takes the stone | say=rough, low; folder=burial
kin_m_bury_03 | Kin, a man | Si ta orililtha. Ne ko orilontha. | You remembered them. I’ll remember that. | slow, looking at you for the first time | It is a debt, and he means it as one. | You remembered them. I will remember that. | you said the name | say=slow, low; folder=burial
kin_m_bury_04 | Kin, a man | Ma ko vanu. Ma taki. | Not those words. Not for them. | tight, held down | The Castilian prayer, over his own dead. | Not those words. Not for them. | you prayed | say=tight, quiet; folder=burial
kin_m_bury_05 | Kin, a man | Tole. Tesave tole. | Go. Go away from here. | very quiet | You said you did it. If he raises his voice the take is wrong. | Go. Go from here. | you said you did it | say=very quiet, cold; folder=burial
''')

# ---------------- everybody else ----------------
M.L('''
neighbour_bury_01 | Keilan neighbour | Himalki kei, selara tole. | If it’s Himal, go round by the side. | plain, helpful | On the path. The straight way in goes over somebody. | If to the grave ground, go by the side. | on the path | say=plain, low; folder=burial
neighbour_bury_02 | Keilan neighbour | Tara heimes eval. | Walk quietly with them. | gentle, stepping off the path | Said while getting out of the way. | With them walk quietly. | on the path, another time | say=gentle, low; folder=burial
neighbour_bury_03 | Keilan neighbour | Si ta aansa hokiltha. Aansa ma othii. | You carried them alone. Don’t build alone. | dry, putting stones down | The first sentence is respect. The second is an order. | You carried them alone, I saw it. Do not build alone. | they come up with stones | say=dry, warm; folder=burial
neighbour_bury_04 | Keilan neighbour | Ko vanu sin taloliki aatha. Si kehi nokiltha. | Those words are for your own people. You made it well. | even, fair | You prayed. They are correcting you and thanking you in the same breath. | That word is for your people. You made well. | you prayed | say=even, dry; folder=burial
neighbour_bury_05 | Keilan neighbour | Vena lenutha. | The sea is talking. | quiet, easy | You said nothing, and so do they, nearly. | The sea speaks, I hear it. | you said nothing | say=quiet, easy; folder=burial
neighbour_bury_06 | Keilan neighbour | Si toliltha. Himal kaala aailtha. Nera tulmiltha. | You left. The grave was open. We closed it. | flat, no anger in it | The next day, if you walked away from a half-built grave. | You went. The grave was open. We closed it. | the day after | say=flat; folder=burial
elder_bury_01 | Keilan elder | Tavu. Tan kosla aatha. Te humei tara tithul. | Wait. They had the sickness. Sit with them tonight. | slow, a hand on your arm | Before the stones go on. The only thing in the script that is an instruction. | Wait. Sickness was theirs. This night sit with them. | they died with the sickness | say=slow, low, certain; folder=burial
elder_bury_02 | Keilan elder | Ta akolosve heimes aa kei, himal tulme. | If they’re quiet from dawn, close the grave. | slow, matter of fact | It has happened both ways, and the voice should know it. | If from dawn they are quiet, close the grave. | the first night | say=slow, matter of fact; folder=burial
elder_bury_03 | Keilan elder | Huva. Ma nuve. | Sleep. Don’t come home. | slow, out loud, certain | The words they have used since the sickness. This is the version everyone else is trying to manage. The others say it after them. | Sleep. Do not come home. | the words over the stones | say=slow, out loud, certain; folder=burial
elder_bury_04 | Keilan elder | Si aanve hokatha. Huse kaavi aan tesen hoka. | You’re carrying a debt to the dead. Every day, carry one stone. | slow, not kind and not cruel | You said you did it. It is a sentence being passed, and it is also a way back. | You carry a broken Keeping. Each day carry one stone. | you said you did it | say=slow, grave; folder=burial
elder_bury_05 | Keilan elder | Rimankul kauthes aiko. Aan tesen. | Come again tomorrow. One stone. | easy, walking away | The last thing anybody says. It is an invitation. | Tomorrow come again. One stone. | going down | say=easy, warm; folder=burial
settler_bury_01 | Settler | Dios le dé descanso. ¿Quién es? | God give them rest. Who is it? | low, hat off | He asks it as if he would rather not know. |  | on the path | lang=Castilian; say=low, uneasy; folder=burial
settler_bury_02 | Settler | Yo te ayudo. Esto no se hace solo. | I’ll help you. Nobody does this alone. | gruff, decided | He has already picked one up. |  | he comes with stones | lang=Castilian; say=gruff, kind; folder=burial
settler_bury_03 | Settler | Amén. | Amen. | low | After the prayer, or after the name if there is no prayer. |  | after the words | lang=Castilian; say=low; folder=burial; under=1 s
settler_bury_04 | Settler | ¿Qué has dicho? | What did you say? | very quiet, stepping back | You said you did it. |  | you said you did it | lang=Castilian; say=very quiet, shaken; folder=burial
settler_bury_05 | Settler | Vámonos. Se hace de noche. | Come on. It’s getting dark. | gentle, embarrassed | You said nothing and neither can he. |  | you said nothing | lang=Castilian; say=gentle, awkward; folder=burial
''')

# ======================= the screenplay =======================
M.h('You find them')
M.d('Any place, any hour. The body is as the island has left it: the wound, the days, the animals. Nothing is tidied for the scene.')
M.cue('F01', 'Standing over them, before the lift. One line, by how you come to know they are dead. A Keilan verb has to say how the speaker knows, so Lisuna’s one sentence has three endings and the game picks the true one.')
M.shot('B01 / Low', 'The ground, their hand, your feet stop. Your face is not in it. SOUND: whatever that place sounds like. No music here or anywhere in this script.')
M.p('Lisuna, one of three:')
M.say('lisuna_bury_01', 'lisuna_bury_02', 'lisuna_bury_03')
M.p('Mateo:')
M.say('mateo_bury_01')
M.d('You close their eyes with two fingers. It takes two tries. (Not built.)')
M.h('Picking them up')
M.cue('F02', 'Y lifts them. Your hands are full from here: no running, no tools, no fighting.')
M.shot('B02 / The weight', 'From the side, close. Knees, then back, then the head that has to be caught before it falls. The weight is what the shot is about.')
M.say('lisuna_bury_04')
M.say('mateo_bury_02')
M.h('The way there')
M.cue('F03', 'Any distance. Once on the way, on a slope, you have to stop and shift your grip.')
M.say('lisuna_bury_05')
M.say('mateo_bury_03')
M.d('People you pass stop what they are doing. They step off the path. Whoever is nearest speaks once, and the rest look at who it is.')
M.p('A neighbour, one or the other:')
M.say('neighbour_bury_01', 'neighbour_bury_02')
M.p('Family. They have to stop you, and you have to stand there:')
M.say('kin_w_bury_01')
M.say('kin_m_bury_01')
M.d('They look. A hand goes to the forehead, or does not. Then they stand aside or they walk with you.')
M.p('A settler:')
M.say('settler_bury_01')
M.h('Himal')
M.cue('F04', 'The gap in the wall. The path ends here and the wind starts.')
M.shot('B03 / The height', 'Behind you, wide, low sun if there is any: the wall, the old mounds black against the sea, and you with somebody in your arms. Hold it until you have walked out of the bottom of the frame.')
M.say('lisuna_bury_06')
M.say('mateo_bury_04')
M.h('Where they will lie')
M.cue('F05', 'You choose the place. It has to be clear, and not on top of anybody. Y lays them down, and you turn them until the feet are to the sea.')
M.shot('B04 / From above', 'Straight down: the body, your two hands under the shoulders, the turn.')
M.say('lisuna_bury_07')
M.say('mateo_bury_05')
M.h2('If they were a settler')
M.p('They lie outside the wall and the ground has to be opened. You dig on your knees with your hands. Nobody says anything about it being outside. Six stones hold the earth, and two sticks tied across stand at the head.')
M.h('If the sickness was in them')
M.cue('F06', 'Before the first stone, if they died with it, or if nobody can say what they died of. An elder comes up, or a neighbour if there is no elder. (The warning is in the game as a caption. Sitting the night with them is not built.)')
M.say('elder_bury_01')
M.say('elder_bury_02')
M.h2('Player action: sit with them, or close it now')
M.p('**Sit.** The night passes in four cuts: the last light, the stars, the cold, grey. If somebody of theirs has come, they offer to take the watch:')
M.say('kin_w_bury_03')
M.p('If they lie still, you build in the morning and nobody ever has to wonder. If they get up, you are the one who is there: section 14.')
M.p('**Close it now.** You are allowed to. Stones do not hold them.')
M.h('The stones')
M.cue('F07', 'Three at a time, off the ground round Himal. Black, and now and then a pale one or a red one. You kneel and set them: ten on edge round the body, then five across.')
M.shot('B05 / Hands', 'Close on the hands and the stone going down. Dust from under it. Never the face. SOUND: stone on stone, your breath, the sea. This is the score.')
M.p('The first armful only, one word to each stone:')
M.say('lisuna_bury_08')
M.say('mateo_bury_06')
M.p('After that nobody speaks. It takes as long as it takes, and the body goes out of sight a stone at a time, the face last.')
M.h('Somebody comes')
M.cue('F08', 'By day, one person who knew them walks up the path with stones. The game picks the closest one alive.')
M.shot('B06 / The path', 'Over the grave, from low: feet, then a load of stones, then who it is.')
M.p('Family:')
M.say('kin_w_bury_02')
M.d('He does not say hello. He holds his hand out.')
M.say('kin_m_bury_02')
M.p('A neighbour:')
M.say('neighbour_bury_03')
M.p('A settler:')
M.say('settler_bury_02')
M.p('**If nobody comes, nobody comes.** No voice, no message. The wind, and fifteen stones.')
M.h('The last stone')
M.cue('F09', 'The one that goes on top. It is the one people will see. The picture goes black for a breath, and it is an hour later: the small stones are in, the light has moved, and up to three people are standing there, looking at the stones and not at you.')
M.shot('B07 / An hour on', 'Your eyes. The mound, the sea past their feet, and the others at the edges of the frame.')
M.h('What you say')
M.cue('F10', 'Plain words in the bottom right corner. Three choices, or four if you killed them. There is no wrong one and the game never says which was best.')
M.h2('Player action: say their name')
M.p('**You never hear it.** Your mouth moves, the wind comes over the wall and the sound of everything else goes out. The name stands on the screen in plain letters for a breath, and then the sea comes back. A Keilan true name is only said inside the family ([S] the language brief), so if family is there it is theirs to say, not yours: you say the name you knew them by, and then they say the other one, and the screen shows nothing at all.')
M.p('It also means no name ever has to be recorded, for anyone on the island.')
M.say('lisuna_bury_09')
M.say('mateo_bury_08')
M.h2('Player action: a prayer')
M.p('Mateo only. Over a settler it is right. Over a Keilan it is well meant and it is out of place, and they tell him so.')
M.say('mateo_bury_07')
M.h2('Player action: say what you did')
M.p('Only if you killed them.')
M.say('lisuna_bury_12')
M.say('mateo_bury_11')
M.h2('Player action: say nothing')
M.p('You kneel and put a hand on the stones. Four breaths. Nothing is ever held against you for this.')
M.h2('Instead of the name')
M.p('If nobody knows who they were:')
M.say('lisuna_bury_10')
M.say('mateo_bury_09')
M.p('If they had hurt you:')
M.say('lisuna_bury_11')
M.say('mateo_bury_10')
M.h2('If it is a child')
M.p('There are no choices. If there is family they do all of it and you hold the last stone until somebody takes it from you. If there is nobody, you say the name and you stay until the light goes. No lines. No close shot of the body at any point.')
M.h('What the others say')
M.cue('F11', 'One of them answers you. Then the Keilan say the words they have for this.')
M.p('If you said the name:')
M.say('kin_w_bury_06')
M.say('kin_m_bury_03')
M.p('If you prayed:')
M.say('neighbour_bury_04')
M.say('kin_m_bury_04')
M.say('settler_bury_03')
M.p('If you said nothing:')
M.say('kin_w_bury_07')
M.say('neighbour_bury_05')
M.say('settler_bury_05')
M.p('If you said you did it:')
M.say('kin_m_bury_05')
M.say('elder_bury_04')
M.say('settler_bury_04')
M.h2('Sleep. Don’t come home')
M.p('[P] Before the sickness, the Keilan believed their dead came home as *aunsi*, the warmth in the hearth smoke ([S] language brief), and the blessing over a grave asked for it: come home. Then the sickness came, and people did come home, hungry. *Nuvetan*, the word for the Pale, means “those who come home”. So the blessing was turned round. It is three words long, and everybody over sixty remembers the other one.')
M.shot('B08 / Not you', 'Leave the player’s eyes for the only time: the line of them from the side, the sea behind, wind in the hide. Nobody looks up.')
M.say('elder_bury_03')
M.d('The others say it after him, not together.')
M.p('If family is there, she speaks instead of the elder, and gets it wrong first:')
M.say('kin_w_bury_04')
M.p('If the dead was her husband or her wife, that line is this one:')
M.say('kin_w_bury_05')
M.h('Going down')
M.cue('F12', 'They leave before you do. You can go with them or stay as long as you like.')
M.say('elder_bury_05')
M.p('It is also how the game tells you that you can: one stone a day, for as long as you want to.')
M.h('The smoke')
M.cue('F13', 'That evening, if you pass the house they came from. Not built.')
M.shot('B09 / The house', 'From outside, the door open, the fire. Whoever said “don’t come home” is sitting with their back to you, watching the smoke.')
M.p('No line and no prompt. They told the dead not to come. They are still looking.')
M.h('When it goes wrong')
M.h2('You walked away')
M.cue('F14', 'A half-built grave stays half built. Animals can get at a body that isn’t covered. After a night the Keilan finish it, and somebody tells you.')
M.say('neighbour_bury_06')
M.h2('They get up')
M.p('[S Jessie, 25 Dec] Only somebody who died with the sickness in them. It happens the first night, stones or no stones. If family is there, somebody says the name, and again the wind takes it. The Pale One stops. They know who they were. They do not come back, and they are not healed: they look, and they go over the wall into the dark, and from then on they keep away from whoever said it. In the morning there is an open ring of stones and nobody fills it. (The getting up and the ring are built. Stopping at the name is not.)')
M.p('There is no line for this. Everyone who was there has just told them not to come home.')

M.experience = 'You do something heavy with your hands for somebody who can’t thank you, and you find out who else cared.'
M.beats = [
    ['F01', 'Somebody is dead. One sentence, and its ending says how you know.', 'Look, or walk on.'],
    ['F02', 'The weight of them.', 'Y lifts. Hands full: no running, no tools.'],
    ['F03', 'People step off the path. Family stops you.', 'Stand still and let them look.'],
    ['F04', 'The gap in the wall, the old mounds, the wind.', 'Walk in. Go round, not over.'],
    ['F05', 'The place, and the turn: feet to the sea.', 'Choose where. Y lays them down. A settler: outside, and dig.'],
    ['F06', 'An elder asks you to wait one night.', 'Sit with them, or close it now.'],
    ['F07', 'Stones, three at a time, until you can’t see them.', 'Find, carry, kneel, set. The game never hurries you.'],
    ['F08', 'Somebody comes up the path with stones, or nobody does.', 'Keep building. Let them take the stone.'],
    ['F09', 'The last stone, black, an hour on.', 'Choose which stone goes on top.'],
    ['F10', 'They are waiting for you to speak.', 'The name, a prayer, what you did, or nothing.'],
    ['F11', '“Sleep. Don’t come home.”', 'None. It isn’t yours to say.'],
    ['F12', '“Come again tomorrow. One stone.”', 'Go down, or stay.'],
    ['F13', 'The one who said it, watching the smoke.', 'None.'],
    ['F14', 'An unfinished grave, or one that didn’t hold.', 'Come back and finish, or be told.']]
M.remembers = [
    ['who you buried, and where', 'The mound stays where you built it, with your last stone on top. The register says who carried them.'],
    ['what you said', 'Everyone who stood there remembers it. Family weighs the name most, a neighbour the work.'],
    ['a prayer over a Keilan', 'Remembered as kind and as wrong, both.'],
    ['“I killed you”', 'They have it from your own mouth. It costs you with everyone there, and it is the only thing that can start to be paid: one stone a day.'],
    ['that you left it half built', 'The Keilan know who finished it.'],
    ['how many you have buried', 'The third time, people say less and come sooner. By the tenth somebody is already at the wall with stones.']]
M.true = [
    'The dead can’t catch it. ||[S Jessie, 25 Dec] Only somebody who dies with the sickness in them gets up.',
    'The name is not a cure. ||[S Jessie, 25 Dec] It reminds them who they were. They stay Pale and keep away from you.',
    'Himal is apart, and it is sacred. ||[S Jessie, 25 Dec] It is on a height by the sea, never in the village.',
    'Nothing names the dead or calls them he or she. ||The same takes have to fit everybody on the island. The Keilan word *ta* already covers both.',
    'No music. ||Stone, breath, wind and sea. The one silence is under the name.',
    'It gets shorter, not longer. ||Each speaker has one line a burial, and a line does not come back until the others have been used. After the third burial the walk up and the first armful go quiet.',
    'Settlers are not mocked and the Keilan are not wise. ||They are people who have had to do this too often.',
    'What is history and what is ours. ||The box of stones round the body and the mound are [S]. The words, the help, the first night and the feet to the sea are ours: no source says what was said at a grave on these islands (docs/BURIAL.md).']
M.how = ['No name is recorded, ever. The wind takes it. Leave no gap for one in any take.',
         'Record `kin_w_bury_04` in one go, with the silence in it. It must not be two takes joined.',
         'The counting lines are cut into single words. Leave two seconds of nothing between them.',
         'Lifting, breathing and setting down want a few takes of effort with no words, for Lisuna and for Mateo.']
M.keilan_notes = [
    'One sentence, three endings. ||*Hentiltha*, *hentilsen*, *hentilka*: you died and I saw it; and I was told; and I worked it out. English needs a sentence for each. Keilan needs a syllable.',
    'Ma nuve. ||*Nuve* is to come home, and it is the root of *nuvetan*, the Pale. “Don’t come home” is the kindest thing they can wish anybody now.',
    'Aunsi. ||The warmth of the dead in the hearth smoke. The old blessing uses it, and nobody under fifty has heard it said over a grave.',
    'Every Keilan line passed the sentence checker. That means it breaks no written rule. It still needs Jessie.']
M.readme = '''## Status

A draft for Jessie, 25 December 2026: "Write a general script for when you bury somone the same way the other scripts are written, let's discuss".

**In the game or being tested** (`source/main/055zzzzzzb-bury.js`): lifting and carrying, people stopping you, choosing the place, feet to the sea, digging for a settler, the stones, somebody coming to help, the hour's cut, the choice of words, who remembers, an unfinished grave, and somebody who died with the sickness getting up out of one. Its lines are captions in English and not yet these ones.

**Only written here:** closing the eyes, sitting the first night, family saying the true name, the wind taking a name, "Sleep. Don't come home", the smoke, the counting, Lisuna's side, and every voice.

## To discuss

1. **"Sleep. Don't come home."** The blessing turned round because of the Pale. The script stands or falls on it.
2. **Nobody hears the name.** The wind takes it, and only family says the true one. It keeps the Keilan rule about names, and it means no names to record.
3. **Whose voices.** Written for five voices that are nobody in particular. The other way is to give the lines to people who have a voice already (Ralena, Oren, Nessa, Ivo, Samuel, Diego) and leave everyone else as words on the screen.
4. **The first night.** Do you sit it out as the player, or does the game cut to morning?
5. **Which deaths are too big for this** and need their own pages.
'''
