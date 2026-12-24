# The mechanics under it are POLE16 (the shepherd's pole), BONE16 (her carved bone knife) and DOSE16 (Pale flesh in water or food).
# Decisions: Jessie, 24 Dec 2026. Design record: docs/plans/LISUNA-POISON.md. Research: docs/SHEPHERDS-POLE.md, docs/COOKING.md.
M.unbuilt = True
M.title = 'The Hungry Men'
M.folder = 'lisuna/open/the-hungry-men'
M.sub = 'Lisuna, any open day, optional. Playable screenplay, shot sequence and voice lines for Oren, Diego, Gil, Battista, Samuel, Arkaitz, Nessa, Ivo, Ralena and Lisuna'
M.status = '**Not built. Approved in outline by Jessie on 24 December 2026; the script is for her read before anything is made.** The mechanics it needs are built and tested (the shepherd’s pole, her bone knife, and Pale flesh in water or food). In Settings → Story it would be “The hungry men”.'
M.intro = [
    'For three days Lisuna has been watching the men who came off the ship. On the path to the spring she hears two of them talking about food, and she understands one word of it. Her mother translates the rest at breakfast, and says something she did not mean to say. After that it is Lisuna’s choice: she can go down into the caves, cut flesh off a Pale One, cook it most of the way, and give it to men who are hungry enough to eat anything.',
    'Scene contract. ||Nothing here is built. The English is new and waits for Jessie. What the mission may do is fixed by three rules she gave on 24 December: only one person swallows it and turns; turning is dying, so nobody changes while they are alive; and where she puts it decides who gets it. Everything else in this script is a proposal.',
    'Language rule. ||The crew speak Castilian and Lisuna understands almost none of it: she catches single words, and the captions show only what she catches. Her own people speak Keilan. Record the Castilian and the Keilan; the English in italics is the caption. Every Castilian line is also spelled out by sound.',
    'It is optional, and it is hers. ||No marker sends her here. She finds it by listening, and the mission opens only after she has shadowed the water party at least once. A player can finish the three days and never know it existed.',
    'Who is in it. ||Lisuna Reed, 18. Ralena Reed, 50, her mother. Nessa Clay, 32, hide maker, who taught her the knife. Ivo Reed, 32, who taught her the pole. And ashore: Gil, 36; Battista, 42; Diego, 52; Samuel, 46; Arkaitz.']
M.frame_note = 'No captures yet: nothing is built. The storyboard in section 9 is written to be drawn.'
M.frames = []
M.voices = {
    'Gil': '36. The same voice as his other takes. Low, amused, pleasant while he says something ugly. Here he is half heard, walking, bored, complaining about food the way men complain about weather.',
    'Battista': '42. A merchant sailor from Genoa speaking Castilian. Practical, unsentimental, doing sums out loud. Half heard.',
    'Diego': '52, the oldest of the crew, a fisherman. Warm, tired, courteous to a girl who brings him food. He is the one it is worst to kill, and the script never says so.',
    'Samuel': '46. A converso physician from Toledo. Precise, quiet, frightened in a way he will not show. He is the only man on the island trying to understand the sickness, and this is the first case he has ever had in front of him.',
    'Arkaitz': 'The wall and the watch. Few words, Basque oaths under his breath. He does not want a Keilan girl near the fire and says so without heat.',
    'Oren': '32, of the Reed House, carrier and herder \u2014 Lisuna\u2019s own house. Low, careful, kind, and holding something down the whole time. He is the warmest man in the mission and the only one in it who has killed somebody. He never says so. When she asks how he knows what the flesh does, the answer has to be in his face and in how long he takes, not in the words: he gives her nothing, and the nothing is the answer.',
    'Crewman': 'Whoever ate it. Both lines are whispered, because a whisper hides whose voice it is and it could be any of the men. The first one is played twice, once when he is dying and once when he gets up, so keep it plain enough to be both.',
    'Nessa': '32, of the Hearth House, hide maker and keeper of secrets. She taught Lisuna to use a blade on a body. Dry, unhurried, and almost impossible to lie to. Her name comes from *silo*, to hear.',
    'Ivo': '32. The same voice as The Cliff Watch. He taught her the pole. Gentle, practical, proud of her in a way he would not say.',
    'Ralena': 'Lisuna’s mother. The same voice as her supper takes. At the breakfast she is doing something ordinary with her hands while she translates, and the sentence that matters slips out the way the hollow in the millstone did.',
    'Lisuna': '18. The same voice as her other takes. Her Castilian is one word wide. When she lies in it she says the word too carefully.'}

# ---------------- the crew, overheard on the spring path ----------------
M.L('''
gil_hungry_01 | Gil | Bizcocho para ocho días. Ocho. | Biscuit for eight days. Eight. | a bored man walking, low, half swallowed by distance | He is not frightened, he is annoyed. The number comes twice because he has been saying it all morning. |  | half heard, on the well path | lang=Castilian; say=bored, low, muttering; under=3 s
battista_hungry_01 | Battista | Entonces carne. Lo que sea. Cabra, pescado, perro. | Then meat. Anything. Goat, fish, dog. | an Italian speaking Spanish, flat, doing sums | A list, not a joke. “Perro” lands without any change in his voice, which is the horrible part. |  | half heard | lang=Castilian; say=flat, counting it off; under=4 s
gil_hungry_02 | Gil | Pues que cacen. O que recen. | Then let them hunt. Or let them pray. | dry, amused at his own line | A shrug in the voice. |  | half heard | lang=Castilian; say=dry, amused; under=3 s
battista_hungry_02 | Battista | La fe no se come, Gil. | You can’t eat faith, Gil. | flat, not looking at him | He has made this argument before and lost it. |  | half heard | lang=Castilian; say=flat, unimpressed; under=2 s
gil_hungry_03 | Gil | Yo me comería la bota izquierda. | I’d eat my left boot. | half laughing, genuinely hungry | This is the line the whole mission hangs on: they would eat anything. Let the laugh go a little thin at the end. |  | half heard; the word Lisuna catches is "comería" | lang=Castilian; say=laughing, then tired; under=3 s
''')

# ---------------- her mother translates ----------------
M.L('''
ralena_hungry_01 | Ralena | Kune. Taloli kune thasvatha. | Meat. They want meat. | plain, working, not looking up | She is grinding or mending. It is the least interesting thing anyone has asked her to translate. | Meat. The people want meat, I see it. | breakfast, after the shadowing | say=plain, unbothered
ralena_hungry_02 | Ralena | Thusan talo huse kuthetha. | A hungry man takes everything. | tired, certain, a warning she has earned | She means the Castilians will come for the goats. She does not hear what her daughter hears. Flat, then a stop. | A hungry person takes all, I see it. | the sentence that gives Lisuna the idea | say=tired, certain
ralena_hungry_03 | Ralena | Si tale thethel aailka. Hensi? Neki elve. | I want to know why you were close enough to hear it. | low, controlled, frightened | The caption is already in the game, with no recording yet, so this one take does both places. | You were near them. Why? Answer me. | if Lisuna admits where she heard it |
''')

# ---------------- the two who taught her ----------------
M.L('''
nessa_hungry_01 | Nessa | Heimes nala. Nute tulme. | Hold it quietly. Close your hand. | a flat teaching voice, hands busy | Remembered, from years ago, while Lisuna crouches over the body in the cave. No warmth and no cruelty: a trade being taught. | Hold quietly. Close the hand. | her voice in Lisuna's head, in the cave | say=flat, teaching
nessa_hungry_02 | Nessa | Sin ivuussa molu aatha. Ko keremi ma aatha. | There is something on your knife. That is not goat. | dry, unhurried, certain | She has scraped hides since she was a child. She is not guessing and she is not accusing. | On your knife there is a thing. That is not goat, I see it. | if Lisuna passes her with the knife unwashed |
nessa_hungry_03 | Nessa | Ne huse silotha. Ne ma lenutha. | I hear everything. I don’t speak. | quiet, even, and it is not a kindness | The keeper of secrets. It should sound like a door closing, not like mercy. | I hear all. I do not speak. | she keeps it, and it costs her | say=quiet, even, closing
nessa_hungry_04 | Nessa | Si aanve hokatha. | You are carrying a debt to the dead. | low, almost gentle, final | *Aanve* is a broken Keeping. The nearest thing her people have to a verdict. | You carry a broken Keeping, I see it. | once the man has died |
ivo_hungry_01 | Ivo | Tavi nutera nala. | Hold it with both hands. | easy, low, teaching | Oren says the same words to Oswin in another mission. This is Ivo, years earlier, putting the pole in her hands. | Hold with two hands. | her memory, the first time on the pole |
ivo_hungry_02 | Ivo | Luthe theke. Mave lotunsa nala. | Watch the ground. Keep the point behind you. | practical, patient, a little amused | He is teaching an eleven-year-old not to put the point through her own foot. | See the earth. Hold the mouth at your back. | her memory | say=patient, a little amused
''')

# ---------------- the man who takes her down ----------------
M.L('''
oren_hungry_01 | Oren | Si nuvetan thasvatha. Ne tensitha. | You want a Pale one. I know. | flat, no judgement, not a question | He worked out what she means to do before she said it, and he does not argue. The flattest line in the mission. | You want a Pale one, I see it. I know, I see it. | he finds her on the path | say=flat, no judgement
oren_hungry_02 | Oren | Nuvetanli humeiki ma henetha. Humenki henetha. | They don't hide at night. They hide in the dark. | low, correcting her, almost gentle | Two different words. The Pale are not a night thing, they are an underground thing, and she has it wrong. | The Pale do not hide at night, I see it. They hide in the dark, I see it. | before they go down | say=low, gentle, correcting
oren_hungry_03 | Oren | Neki lotunsa nala. Luthe theke. Ma lenu. | Stay at my back. Watch the ground. Don't talk. | quiet, practised, a man who has done this many times | The practice in it is the thing to hear. Nobody learns a cave this well by accident. | Hold at my back. See the earth. Do not speak. | going in | say=quiet, practised
oren_hungry_04 | Oren | Ko luthe nehus aatha. | That floor is bad. | immediate, no explanation | He does not point. He knows it the way you know your own stairs. | That earth is bad, I see it. | leading her down | say=quick, flat
oren_hungry_05 | Oren | Tavu. | Wait. | breathed, barely a word, an arm across her | He heard them first. | Wait. | the pack | say=whispers; under=1 s
oren_hungry_06 | Oren | Nuvetanli. Veken! | Pale ones. Fight! | the only time he raises his voice in the whole mission | Let it crack. He is not a fighter and he knows what is coming. | The Pale. Fight. | the pack | say=shouting, voice cracking; under=2 s
oren_poison_01 | Oren | Ne tavi netimolu nalatha. Si aan kuthe. | I have two tools. You take one. | plain, not a salesman, not kind | He lays out the choice the way he would lay out two knives. He does not recommend either and he does not explain what the second one costs. | I hold two tools, I see it. You take one. | the choice | say=plain, unsentimental
oren_poison_02 | Oren | Keremili ko ma molotha. | The goats don't eat that. | dry, a herder stating a fact about his animals | **This is the whole sourcing.** He does not name the plant and he does not need to: a man who keeps goats knows every green thing they refuse, and why. Cardon latex is caustic and almost ungrazed (docs/PLANTS.md). | The goats do not eat that, I see it. | the poison | say=dry, matter of fact
oren_poison_03 | Oren | Ta heimes ma hentonka. | He won't die quietly. | flat, and he makes sure she hears it | He will not let her take the poison thinking it is the gentle option. It is the deniable one, not the kind one. | He will not die quietly, I worked it out. | the poison | say=flat, deliberate
oren_poison_04 | Oren | Si neki remus. Keremili, ela, huse neti. | You help me. The goats, the water, all of it. | ordinary, almost bored, a man naming chores | The price is deliberately small. He is not extracting anything dramatic; he is quietly making her part of his days, and she will not notice what that means for weeks. | You help to me. The goats, water, all work. | the favour: chores | say=ordinary, almost bored
oren_poison_05 | Oren | Si ma lenu. Ko huse aatha. | You say nothing. That's the whole of it. | quiet, and he does not say what about | The other half of the price, and the worse one. He never specifies what she is keeping quiet about, which means she has to keep quiet about all of it. | You do not speak. That is all, I see it. | the favour: silence | say=quiet, flat
oren_cold_01 | Oren | Ne si ma hokonka. | I'm not carrying you. | flat, tired, no cruelty in it at all | Later, if she took the poison instead of going down with him, and a Pale One has her on the hill, and he is there. He is not punishing her. He never became the person who would. | I will not carry you, I worked it out. | the cost of the easy door | say=flat, tired, not unkind
oren_hungry_10 | Oren | Keroli aatha. Nuvetanli ma aatha. | They're ancestors. They aren't Pale ones. | quiet, correcting her, and it costs him | The worst sentence in the mission and the one that explains everything else. He is not warning her about monsters. He is telling her whose house she is about to walk into. | They are ancestors, I see it. They are not the Pale, I see it. | at the mouth of the cave | say=quiet, strained
oren_hungry_11 | Oren | Vastan hokatha. Taloli lutheki ma aikosen. | This is the Keeping. Nobody comes down here. | flat, and he is already going down as he says it | He says the rule out loud and breaks it in the same breath, without comment. Do not point at the irony; he has stopped hearing it. | The Keeping carries, I see it. People do not come into the earth, I was told. | going in | say=flat, offhand
oren_hungry_12 | Oren | Ainul theke. Ta aikonka. | Watch its eyes. It's coming. | low, fast, instructing | **The player's first lesson in Pale combat.** Nothing in his voice is excited. It is a man telling you where to stand. | See the eye. He will come. | the pack | say=low, fast, urgent; under=2.5 s
oren_hungry_13 | Oren | Aansa ma veken! Tavi veken! | Don't fight alone! Fight as two! | shouted across the chamber, over the noise | The second lesson: a Pale is fought by two people or not at all. This is also the only time either of them sounds frightened. | Do not fight alone. Fight two. | the pack | say=shouting, out of breath; under=2.5 s
oren_hungry_14 | Oren | Aho kesa. Mave ma kesa. | Cut the bone. Don't cut the mouth. | hard, practical, between breaths | The third lesson, and the one that gives him away. Nobody knows this. | Cut the bone. Do not cut the mouth. | the pack | say=shouting, hard, short of breath; under=2.5 s
oren_flinch_01 | Oren | Tavu. Ko aanve aatha. Si tensine? | Wait. That's a broken Keeping. Do you know that? | stopped, turned to her, the only time he looks straight at her | **His one flinch, and the player's last free exit.** A man who has killed somebody stops an eighteen-year-old at the mouth of the cave and names what she is about to do. He does not argue and he does not say it twice. If she turns back here nothing has happened yet and nobody is owed anything. | Wait. That is a broken Keeping, I see it. Do you know? | at the mouth, before they go in | say=level, quiet, serious
oren_cut_01 | Oren | Aan kuthe. Ko huse aatha. | Take one. That's all you need. | practical, already turning away | He has said what the body is for and considers the matter closed. | Take one. That is all, I see it. | over the body | say=practical, offhand
oren_cut_02 | Oren | Ne aan leniltha. | I said one. | quiet, behind her, not angry — something else | **The scene turns here.** He is the one reacting now. Let a little of the thing he keeps down come up into his voice: he knows exactly what taking more than you need looks like, because he has been the person doing it. | I said one, I saw it. | she takes a second cut | say=quiet, held down
oren_hungry_07 | Oren | Kune musen aatha. Talo ko moliltha. Ta hentilka. | The flesh is foul. A man ate it. He died. | after the fight, quiet, winded, not looking at her | Said while he cleans his hands on his coat. He gives her the thing she came for and takes no pleasure in it. | The meat is foul, I see it. A person ate that, I saw it. He died, I worked it out. | the aftermath | say=quiet, out of breath
oren_hungry_08 | Oren | Ne ma lenonka. | I'm not going to tell you. | a long wait first, then quiet, and final | **The line the mission turns on.** She has asked how he knows. Let the silence run long enough to be uncomfortable, four or five seconds of nothing, and then this, flat, with no anger in it. He is not refusing to protect himself. He is ashamed. Do not let him sound defensive and do not let him sound hard. | I will not speak. | she asked how he knows | say=quiet, flat, ashamed
oren_hungry_09 | Oren | Huseki ma lenu. Inuki ma lenu. | Don't tell anyone. Don't tell your mother. | almost a request, almost nothing | The last thing he says to her underground. | Do not speak to all. Do not speak to mother. | on the way out | say=almost a whisper
lisuna_hungry_q1 | Lisuna | Si hensi tensine? | How do you know that? | quiet, not accusing, already sorry she asked | She asks it the way you ask something you have half worked out. | Why do you know? | after the flesh | say=quiet, reluctant
''')

# ---------------- what she says out loud to him ----------------
M.L('''
lisuna_cut_01 | Lisuna | Ne tensitha. | I know. | flat, not looking up, still cutting | Four syllables and she does not stop. The coldest she is in the whole mission, and she is eighteen. | I know, I see it. | she takes the second cut anyway | say=flat, unhurried
lisuna_hungry_q2 | Lisuna | Si hensi tensine? Keremili ma tensitha. Si tensitha. | How do you know? The goats don’t know this. You do. | quiet, pressing him once, in daylight | The daylight twin of her question underground. She has worked out that the goats explain the plant and explain nothing else. | Why do you know? The goats do not know, I see it. You know, I see it. | the poison route | say=quiet, pressing
''')

# ---------------- the caves ----------------
M.L('''
lisuna_hungry_t1 | Lisuna | Ta huse molonka. | They would eat anything. | a quiet thought, working it out, cold | This is the moment the mission exists. No excitement in it at all. | They will eat all. | thought, on the path home | say=a quiet thought, cold
lisuna_hungry_t2 | Lisuna | Ko talo aailtha. | That was a person. | a quiet thought, flat, refusing to feel it | She says it to herself as a fact so that it stops being one. | That was a person, I saw it. | thought, over the body | say=a quiet thought, flat
lisuna_hungry_t3 | Lisuna | Ne kune hokiltha. Ne ko ma thekiltha. | I carried it down. I didn’t look at it. | a quiet thought, tight | Two short sentences and no air between them. | I carried the meat. I did not see it. | thought, the climb out |
lisuna_hungry_t4 | Lisuna | Ne sulo nomiltha. | I gave him a lie. | a quiet thought, after it is done | *Sulo* is a lie. She gave it the way you give food. | I gave a lie. | thought, after the bowl | say=a quiet thought
''', optional=True)
M.L('''
lisuna_hungry_t6 | Lisuna | Ne kero thunsiltha. | I killed an ancestor. | a quiet thought, afterwards, with nothing in it | Not horror. The flat voice of someone who will feel it later. | I killed an ancestor, I saw it. | thought, after the fight | say=a quiet thought, empty
lisuna_hungry_t7 | Lisuna | Ta ko nehus tensitha. Ne ko tavu tensitha. | He has done this before. So have I now. | a quiet thought | She understands him for one second and does not want to. | He knows that badly, I see it. I know that now, I see it. | thought, after the fight |
lisuna_hungry_t5 | Lisuna | Ta talo thunsilka. Ne ko tensitha. Ne ne ma tensitha. | He has killed somebody. I know that much. I don't know who. | a quiet thought, flat, no fear in it | The player learns exactly what she learns and no more. Nobody ever finds out who, here or anywhere else. | He killed a person, I worked it out. I know that, I see it. I do not know who, I see it. | thought, climbing out | say=a quiet thought, flat
''', optional=True)
M.optional_title = 'her thoughts in the caves and after'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. These are text on the screen unless you want to hear them.'

# ---------------- the three doors ----------------
M.L('''
gil_hungry_04 | Gil | Dame el agua. Me muero de sed. | Give me the water. I’m dying of thirst. | careless, already reaching | The jug, if he is the one who drinks first. He does not look at the jug or at her. |  | the jug on the spring path | lang=Castilian; say=careless, impatient
diego_hungry_01 | Diego | ¿Y esto? ¿Qué carne es? | And this? What meat is this? | surprised, friendly, turning it over | The bowl. He is pleased, and he is a fisherman: he checks things. |  | at the landing, taking the bowl | lang=Castilian; say=surprised, friendly
lisuna_hungry_c1 | Lisuna | Cabra. | Goat. | one word of Castilian, said too carefully | She has exactly one word for this. Say it a shade too clearly, the way you do when you are lying in a language you cannot lie in. |  | the lie | lang=Castilian; say=careful, too clear
diego_hungry_02 | Diego | Huele raro. | Smells odd. | mild, sniffing it, not suspicious | He says it and eats it anyway, because he is hungry. That is the whole scene. |  | he eats it anyway | lang=Castilian; say=mild, unsuspicious
diego_father_01 | Diego | Mi padre se quedó aquí. Hace cincuenta años. | My father stayed here. Fifty years ago. | easy, unprompted, a man filling a silence while he eats | He is not confiding. He says it the way old men say things, to whoever is standing there. **This is the line that makes the bowl unbearable**, and the player only hears it if they watched the landing long enough to learn who eats first. |  | the intel, and the knife in it | lang=Castilian; say=easy, unprompted
diego_father_02 | Diego | Seis hombres. Los dejaron. Yo vine a buscarlo. | Six men. They left them. I came to find him. | matter of fact, no self-pity at all | The six abandoned on Ash Vale are the first Pale. He has come to find a man who is one of them, and he does not know it. Nobody in the scene reacts. |  | the intel | lang=Castilian; say=matter of fact
diego_hungry_03 | Diego | Que Dios te lo pague, muchacha. | God repay you, girl. | warm, tired, kind | The worst line in the mission. Nothing in the voice knows anything. |  | he thanks her | lang=Castilian
diego_hungry_04 | Diego | Toma, Arkaitz. Come algo caliente por una vez. | Here, Arkaitz. Eat something hot for once. | generous, over his shoulder | If she has not learned who eats first, Diego gives the bowl away and the wrong man takes it. |  | the plan going wrong | lang=Castilian; say=generous, offhand
arkaitz_hungry_01 | Arkaitz | Agur. Vete a tu casa, niña. | Agur. Go home, girl. | flat, not unkind, a man on watch | The pot. He is not threatening her. He wants her away from the fire. |  | route C, the camp at night | lang=Castilian; say=flat, not unkind
arkaitz_hungry_02 | Arkaitz | Hay alguien en el humo. | There’s someone in the smoke. | low, alert, to himself | If she is seen at the pot. The mission fails from here. |  | caught at the pot | lang=Castilian; say=low, alert; under=2 s
''')

# ---------------- her mother, at the end ----------------
M.L('''
ralena_end_01 | Ralena | Sin nuteki vosa aatha. | There's blood on your hands. | quiet, even, stating a fact about her daughter | She is not accusing her. She has seen hands like that before, on herself, and she says it the way you would say someone's shoe was undone. | On your hands there is blood, I see it. | the night after | say=quiet, even
ralena_end_02 | Ralena | Ela kuthe. | Get some water. | the same voice, one beat later | **The whole scene is this line.** She changes the subject, and the change is the most frightening thing in the mission. The woman who watched her husband killed and put it somewhere she cannot reach has just decided, in one second, not to ask her daughter a question. | Take water. | she does not ask | say=quiet, even, unchanged
''')

# ---------------- the days after ----------------
M.L('''
samuel_hungry_01 | Samuel | No es fiebre de pantano. Esto no lo conozco. | This isn’t marsh fever. I don’t know this one. | quiet, careful, to himself over a sick man | A physician saying the most frightening sentence he knows how to say. |  | the fever takes hold | lang=Castilian; say=quiet, careful, low
samuel_hungry_02 | Samuel | ¿Qué comió? Decidme qué comió. | What did he eat? Tell me what he ate. | urgent, level, asking the whole camp | He gets there on his own. Nobody can answer him. |  | he starts asking | lang=Castilian; say=urgent, level
samuel_hungry_03 | Samuel | Alguien le dio de comer. | Somebody fed him. | flat, certain, and he is right | Only if Samuel is alive to work it out. From here the camp looks up the slope. |  | the camp turns toward the village | lang=Castilian; say=flat, certain
crew_hungry_01 | Crewman | Tengo frío en las manos. | My hands are cold. | weak, puzzled, almost conversational | The canon tell of the turning: cold hands. Say it like a man mentioning the weather. |  | the night he dies | lang=Castilian; folder=crew; say=whispers, weak
crew_hungry_02 | Crewman | No me dejéis aquí. | Don’t leave me here. | frightened, quiet, to anyone | Nobody is in the room. |  | the night he dies | lang=Castilian; folder=crew; say=whispers, frightened
''')

# ======================= the screenplay =======================
M.h('What she hears on the well path')
M.d('Before this: Lisuna has shadowed the water party at least once (055zzzt). Nothing marks this mission. It opens because she was close enough to hear it.')
M.cue('H01', 'On the stretch of the real spring path where the two men walk, within earshot and out of sight. The captions show only what she catches: single words in Castilian, the rest as “…”. Crouching holds her under their notice; the existing exposure rules apply, and being seen fails the activity as it does now.')
M.shot('C01 / Behind them', 'Over her shoulder, low, the two men small ahead of her on the path. SOUND: their boots, the goats far off, no music.')
M.say('gil_hungry_01', 'battista_hungry_01', 'gil_hungry_02', 'battista_hungry_02')
M.d('Gil laughs at his own line, and it is the laugh of a man who means it.')
M.say('gil_hungry_03')
M.say('lisuna_hungry_t1')
M.h('What her mother says without meaning to')
M.cue('H02', 'Breakfast at her mother’s hearth, the first morning after she heard them. She has one word to ask about.')
M.shot('C02 / The breakfast', 'Two-shot at the hearth, her mother’s hands busy and the light already up. She does not stop working to translate.')
M.say('ralena_hungry_01')
M.d('Then, because it is obvious to her and she is thinking about goats.')
M.say('ralena_hungry_02')
M.h2('Player action: say where she heard it')
M.p('She can tell her mother where she was, or say nothing. Telling is the honest answer and it costs her: Ralena knows she has been near them.')
M.say('ralena_hungry_03')
M.h('He finds her on the path')
M.p('[S Jessie, 24 Dec] One of the men tells her about the caves, takes her there, and goes in with her. He is **Oren Clay, 32**, of the Reed House — her own house. The cast file already made him this man: what he carries is *“what was really inside the coat at the church”*, his one goal is *“never have to say aloud what the coat held”*, his manner is written down as guarded, and he keeps Oswin fed from his own arm. He knows what the flesh does because he has done something, and the mission never says what. **His shame is the whole of the information: he has killed before, and you do not learn who.** Not here, not in another mission, not ever.')
M.cue('H03', 'Oren is on the goat path above the houses with a load on his back, from the morning after the breakfast until she has spoken to him. He speaks first.')
M.shot('C03 / On the goat path', 'Two-shot, morning, the goats behind them. He is carrying and does not put anything down for this conversation.')
M.say('oren_hungry_01')
M.d('She does not deny it. He does not ask her to.')
M.say('oren_hungry_02')
M.h('Two things he has')
M.p('[S Jessie, 24 Dec] “I want this to [be] a choice tho, he also has poison, so you could ask him for poison in exchange for a favour, or you could go down to the caves with him.” One man, two doors, and he gives her **one** of them per playthrough. He is not a shop.')
M.shot('C04 / Two tools', 'His hands, and what is in them. Keep her out of the frame for this shot.')
M.say('oren_poison_01')
M.h2('Door one: ask him for the poison')
M.cue('H04', 'The favour: his goats in, his water carried, and nothing said to anyone who asks.')
M.p('[S docs/PLANTS.md] It is cardon latex — *Euphorbia canariensis*, caustic, and the one green thing on the island that goats leave almost untouched. He never names the plant. He explains it the way a herder would.')
M.say('oren_poison_02')
M.say('oren_poison_03')
M.d('She asks what he wants for it. He has thought about this, and it is nothing much.')
M.say('oren_poison_04')
M.say('oren_poison_05')
M.p('**The shame happens on this route too.** She gets the same question and the same answer, in a doorway in daylight instead of underground with blood on both of them. Same information, different temperature — and `oren_hungry_08` is the same take, used twice.')
M.say('lisuna_hungry_q2')
M.say('oren_hungry_08')
M.h2('What the easy door costs, later')
M.p('[S Jessie, 24 Dec] “If you want to be lazy and skip the caves, you’re gonna have a much harder time when you have to go down again, combat with pale ones, you won’t be as close to Oren.” The cave sequence is not optional content a player misses. It is **deferred at interest**: it is where Lisuna learns to fight the Pale and where she and Oren become close, and the late story takes her underground whether she went with him or not (docs/THE-CALLING.md: the cave gives everyone back, and someone who loves you has to call you home).')
M.p('So a player who takes the poison arrives at the later descent having never fought a Pale with someone who knows how — no three rules, no second pair of hands, no idea which way a starving one breaks — and arrives with a man who stayed a neighbour. **Lisuna fights the Pale the way Mateo does**, and for the same reason: she never learned. Competence is not a trait of hers; it is something the player earns or does not.')
M.p('[S Jessie, 24 Dec] And none of this needs a scripted trip underground to collect on. The Pale are not only in the caves — they come to doors at night and they are on the upper slopes (open days 3.7, `055zj`). A player who took the poison simply meets their first one alone, in the dark, above ground, with nobody calling the rules. That is worse than meeting one in a cave with Oren.')
M.say('oren_cold_01')
M.h2('Door two: go down with him')
M.cue('H05', 'The mouth of the cave. Everything up to here can still be walked away from.')
M.h2('What going down means')
M.p('[S Jessie, 24 Dec] “Them being down there is very frowned upon because that is their ancestors.” The caves are where the island’s dead are, and the Pale sheltering in them *are* the ancestors — the ones who came home unnamed and uncalled (docs/CAVES.md, and the cave spine: the cave gives everyone back, and someone who loves you has to call you home by your true name). Going down is not dangerous-brave. It is a trespass, and the game should let the player feel that before a single blow is struck. Nobody in the village would do this. Two people are about to.')
M.shot('C05 / The mouth', 'Low and wide at the entrance, the dark taking the bottom third of the frame. Hold on it a beat too long.')
M.say('oren_hungry_10')
M.say('oren_hungry_11')
M.d('Then he stops, and turns round, and looks straight at her for the only time in the mission.')
M.say('oren_flinch_01')
M.p('**The last free exit.** If she turns back here nothing has happened, nobody is owed anything and the mission closes with no mark on her. He asks once, he does not argue, and he does not ask again.')
M.d('He goes in first. She follows him, and from here until they come out she is following, not leading.')
M.h('Following him down')
M.p('[S Jessie, 24 Dec] “You follow him, he knows the whole cave system or at least a lot of it.” He never hesitates, never looks for a landmark and never explains how he knows — and the player is meant to notice all three. The tubes are three stacked levels joined where a floor gave way (docs/CAVES.md §1), so following him is real navigation and not a corridor. **Her pole is how she gets down the drops** (POLE16) and his hand is how she gets up them.')
M.say('oren_hungry_03')
M.d('At the first drop he goes down hand over hand. She plants the pole and rides it, and Ivo is in her head while she does it.')
M.say('ivo_hungry_01', 'ivo_hungry_02')
M.say('nessa_hungry_01')
M.say('oren_hungry_04')
M.shot('C06 / The shaft of light', 'A jameo’s daylight falling into the dark ahead of them. The only clean light in the sequence, and nothing is in it.')
M.h('The pack')
M.cue('H06', 'A chamber on the lower level with three ways out and three of them in it.')
M.shot('C07 / The eyes', 'Past Oren’s shoulder into the black. Two eyes, then four, then six. Nobody moves for a full second.')
M.p('[S Jessie, 24 Dec] “They encounter a pack of feral pale ones and have to fight.” **This is the player’s introduction to real Pale combat** — not a scripted scare and not a single starving one lying in the sun. A pack, in the dark, in a space with three exits.')
M.p('[S Jessie, 24 Dec] “It\u2019ll be different because Lisuna and the man have experience fighting them.” So the lesson is taught by two people who are already good at it. Oren calls the three rules across the chamber while they are being used — watch the eyes, never alone, go for the bone — and every one of them is a thing he should have no way of knowing. **The tutorial is the evidence.** Lisuna is competent too: Ivo taught her, her pole has the longest reach in the game, and her bone knife is for what comes after. Neither of them is frightened of the fighting. They are frightened of where they are.')
M.say('oren_hungry_05')
M.say('oren_hungry_06')
M.say('oren_hungry_12', 'oren_hungry_13', 'oren_hungry_14')
M.d('It ends badly for the pack and not well for either of them. Nobody says anything for a while.')
M.say('lisuna_hungry_t6')
M.h('What the flesh does, and how he knows')
M.cue('H07', 'The body, the knife, and one question she can ask or leave alone.')
M.shot('C08 / After', 'Close. His hands, the coat, the cleaning. Her, waiting. Neither of them in the same frame until the last shot of the scene.')
M.say('oren_hungry_07')
M.d('She takes the meat the way Nessa taught her. The flesh is grey and cold and does not bleed the way meat should (COOK16’s own line).')
M.say('lisuna_hungry_t2')
M.say('oren_cut_01')
M.d('She does not stop. The knife goes back in.')
M.say('oren_cut_02')
M.say('lisuna_cut_01')
M.p('**This is the one place in the sequence where she drives and he reacts,** and it is deliberately the ugliest thing she does. Up to here she has been following him; from here he is following her. The second cut is not needed for the mission and the game should never tell her it is — she takes it because she has decided to, and because he told her not to. Hold the shot on him, not on her.')
M.d('Then she asks him, and she already half knows.')
M.say('lisuna_hungry_q1')
M.p('**Hold here.** Four or five seconds of nothing: he looks at his hands, at the coat, at the passage, anywhere but at her. There is no music, no cutaway and no prompt on screen. The player should start to feel they have done something rude. Then:')
M.say('oren_hungry_08')
M.say('lisuna_hungry_t5')
M.say('lisuna_hungry_t7')
M.h('Out')
M.say('lisuna_hungry_t3')
M.say('oren_hungry_09')
M.p('[G] He never brings it up again, in this mission or any other, and no later scene answers it. If the player goes looking — the church, the coat, the tally, Kellan\u2019s two counts — they find people who will not say. That is the intended end of the thread: **the shame is the information, and the name is not.**')
M.h('Three doors')
M.p('[S Jessie, 24 Dec] “I want lisuna to have multiple routes of poisoning and depending on where she chooses will decide on which crew member gets infected.” Each door reaches a different man’s mouth, and only one man ever swallows it (DOSE16: the first mouthful takes all of it and the thing is clean afterwards).')
M.h2('A. The jug on the spring path')
M.cue('H08a', 'The water party’s jug, where the dirt already goes (055zzzt). Wrung into the water, not dropped in: a sailor looking into a jug would see a piece of grey meat, and she knows it.')
M.say('gil_hungry_04')
M.h2('B. The bowl at the landing')
M.shot('C09 / The bowl', 'Low, at the height of the bowl, Diego’s hands round it. Her face out of focus behind them.')
M.cue('H08b', 'Cooked most of the way at any fire (COOK16: a fierce fire chars the outside and leaves it red at the bone) and carried down to the landing, where the trade already happens. This is the only door she has to stand in while they eat.')
M.say('diego_hungry_01')
M.p('[S Jessie, 24 Dec: "Yes the intel she picks up"] The watching that teaches her who eats first is the same watching that teaches her this, and a player who skipped it never hears it.')
M.say('diego_father_01', 'diego_father_02')
M.d('He turns it over. She has one word.')
M.say('lisuna_hungry_c1')
M.say('diego_hungry_02')
M.d('He eats. Then, with his mouth full, looking up at her.')
M.say('diego_hungry_03')
M.say('lisuna_hungry_t4')
M.p('[S Jessie, 24 Dec: "Yes the intel she picks up"] If she has not watched the landing long enough to learn who eats first, the bowl goes where she did not send it. Each door wants its own watching, so the three days of shadowing are what buy her aim — and a player who rushes this kills a man they did not choose.')
M.say('diego_hungry_04')
M.h2('C. The pot at night')
M.cue('H08c', 'The camp’s banked fire, after dark. The watch is on it. Getting to the pot is the stealth; being seen fails the mission and retries from the moment she was heard, with a skip after three.')
M.say('arkaitz_hungry_01')
M.say('arkaitz_hungry_02')
M.h('What a fever looks like from outside')
M.cue('H09', 'The sickness runs its own clock (DOSE16 on med71’s course). It happens whether anyone is watching or not.')
M.p('[S Jessie] Nobody turns while they are alive. Swallowed, it is faster than a bite (Jessie, 24 Dec: “yes ingestion is faster than a bite”): raw, about sixteen hours from the mouthful to the end; seared, red at the bone, about twenty-seven. The same stages as a bite, run through in less than a day — the arm held to the chest, red lines, shivers, keeping to bed (PALEBITE16, and the same stages now that a course taken by eating runs through the same scan). About nineteen in twenty die of it. Islanders would say *Kosla vosasa aaka*.')
M.shot('C10 / The sick man', 'Not her eyes: this plays in Mateo’s part of the game, if the player has switched over (WAKES16). The camera is in the camp.')
M.say('samuel_hungry_01', 'samuel_hungry_02')
M.d('The night he dies, to nobody.')
M.say('crew_hungry_01', 'crew_hungry_02')
M.p('[S canon] Six hours after he dies he gets up, from the body or from the grave (`rise72`), and the camp meets its first Pale One, which is one of their own. The first thing he says is the last thing he said: the same take, used twice.')
M.say('samuel_hungry_03')
M.h('What it costs her at home')
M.shot('C11 / Nessa on the path', 'She is scraping a hide and does not stop. The shot does not move.')
M.say('nessa_hungry_02', 'nessa_hungry_03')
M.d('Later, once the man is dead and the word has come up the hill.')
M.say('nessa_hungry_04')
M.h('Her mother, that night')
M.cue('H10', 'The first evening at home after he has eaten.')
M.shot('C12 / The hearth', 'Interior, late, one lamp. Ralena has her back to her and does not turn round for the first line.')
M.say('ralena_end_01')
M.d('A beat. Lisuna waits for the question.')
M.say('ralena_end_02')
M.p('**She does not ask.** That is the scene and there is nothing else in it. The woman who watched a Castilian cut her husband’s throat and put it somewhere she cannot reach has just decided, in one second, not to find out what her daughter has done. Play it flat and let the player work out what it means. No music, and do not cut to Lisuna’s face until after the line.')
M.cue('H11', '[S Jessie, 24 Dec] If she is not caught, the camp blames the village. `scapegoat72` and Four Men already do this: armed men come up the slope, Mira walks out alone, and they take Tobin, who did nothing. In this version Mateo cannot own up, because he did not do it. The player knows and no character they control can say so.')

M.experience = 'She overhears that the men are starving, and the game never once tells her what to do about it.'
M.beats = [
    ['H01', 'Two men complaining about food, half heard, in a language she does not have.', 'Shadow them; crouch; being seen fails it.'],
    ['H02', 'Her mother hands her the sentence without knowing it.', 'Tell her where she was, or say nothing.'],
    ['H03', 'Oren is on the goat path. He already knows, and he has two tools.', 'Ask for the poison, go down with him, or walk away.'],
    ['H04', 'His goats, his water, and somebody who asks what she is doing for him.', 'Do the work. Say nothing, or say something and lose him.'],
    ['H05', 'The mouth of the cave, and the one time he stops her. Then down, behind a man who never hesitates.', 'Go in or go home. Keep up: the pole takes the drops, his hand takes the climbs.'],
    ['H06', 'A pack in the dark: the first real fight with the Pale, beside someone who knows how.', 'Watch the eyes, stay by him, go for the bone.'],
    ['H07', 'The flesh, and the question she should not ask.', 'Take one or take more. Ask him how he knows, or let it go.'],
    ['H08', 'Three ways in, each reaching a different man.', 'The jug, the bowl, or the pot at night.'],
    ['H09', 'A fever in the camp, a death, and a rising before dawn.', 'None. It happens whether she watches or not.'],
    ['H10', 'Her mother sees the blood on her hands and changes the subject.', 'None. Being asked nothing is the punishment.'],
    ['H11', 'The camp comes up the slope for somebody.', 'As Mateo: everything Four Men already offers, minus the truth.']]
M.remembers = [
    ['which door she used', 'Which man took it, and so which of the crew’s threads closes.'],
    ['whether she was seen', 'Caught: the mission fails and retries. Not caught: the village is blamed.'],
    ['the knife unwashed', 'Nessa knows. She says nothing, and keeps it.'],
    ['whether she asked him how he knows', 'Asked: he closes, and he is colder with her for the rest of the act. Not asked: he offers it himself, much later, and still does not say who.'],
    ['that she killed an ancestor', 'Her own ledger, and the first thing the island would hold against her if it knew.'],
    ['a bite taken in the caves', 'Her own course starts, hidden, with no cure but a bearer eaten alive.'],
    ['the kill, in her own ledger', 'Her first Castilian deaths: the unraveling’s real start (Humen), plus a betrayal she did not intend.']]
M.true = [
    'One mouthful, one man. ||However much she makes, only the first person to swallow it takes the sickness. The mission is not a massacre and must never read as one.',
    'Turning is dying. ||Nobody changes while they are alive. He sickens, he dies, and then he comes home hungry.',
    'Cooking it properly ruins it. ||Through the fire the sickness burns out and the flesh heals instead. “Not fully” is the whole instruction.',
    'Swallowed kills faster than bitten. ||[S Jessie, 24 Dec] A bite takes four days. A mouthful takes about sixteen hours raw, twenty-seven half-cooked. Dosed at breakfast, dead by dark, and up before dawn. The jug kills fastest and the bowl takes a day longer, so the door changes the tempo as well as the man.',
    'Going down there is a trespass, not an adventure. ||[S Jessie, 24 Dec] \u201cThem being down there is very frowned upon because that is their ancestors.\u201d The feral Pale in the caves are the island\u2019s own dead, come home unnamed and uncalled. Nobody in the village would go down. The scene has to feel wrong before a blow is struck, and killing one has to feel like what it is.',
    'This is the player\u2019s first real Pale fight, and it is taught by two people who are good at it. ||[S Jessie, 24 Dec] \u201cIt will be different because Lisuna and the man have experience fighting them.\u201d Oren calls the three rules while they are being used \u2014 watch the eyes, never alone, go for the bone \u2014 and every one is a thing he should have no way of knowing. The tutorial is the evidence.',
    'Mateo\u2019s version of the same fight is harder, because he has never done it. ||[S Jessie, 24 Dec] \u201cMateo should have difficulty in his mission, it should be harder to show that he\u2019s never done it before.\u201d Same enemy, two difficulty profiles, and the difficulty is the characterisation: she is fluent and he is not. The player meets the Pale competent and then has to meet them clumsy.',
    'His shame is the information. The name is not. ||He has killed somebody. Nothing in this mission or any other says who, and no later scene answers it.',
    'The intel she picks up is the aim. ||[S Jessie, 24 Dec] Each door has one thing to learn — who drinks first, who eats first, who is first at the pot — and only watching buys it. Without it the roster decides and she kills a man she did not choose. This is what makes the three days of shadowing worth playing.',
    'Nobody tells her it is a good idea. ||Not her mother, not the game, not a marker. The only encouragement in the mission is a hungry man laughing about his boot.',
    'Diego is the worst one to choose, and the script never says so. ||He came here to find his father, who is one of the six men abandoned fifty years ago — which is to say, one of the Pale. The player works that out later or never.']
M.how = ['“Free” means the player moves on by hand, so length does not matter.',
         'The crew’s path lines are half heard and play one after another while they walk. The time beside each one is the longest it can run.',
         'Oren shouts three lines across a chamber over noise (`oren_hungry_06`, `13` and `14`). The rest of him is quiet and close. Record the two sets apart.',
         'The silence before `oren_hungry_08` is four or five seconds and must not be filled. Leave the handle on the take so it can be cut to length.',
         '`crew_hungry_01` is used twice: once the night he dies, and once when he gets up. Record it once.']
M.keilan_notes = [
    'Every Keilan line here needs Jessie and `node tools/keilan/check.cjs` before recording. Three of them are already in the game: Ralena’s “Si tale thethel aailka. Hensi? Neki elve.” and Ivo’s “Tavi nutera nala.” are existing takes, and the cave’s own sentence comes from docs/CAVE-DIALOGUE.md.',
    'Aanve. ||*Aanve* is a broken Keeping, a debt to the dead. Nessa’s last line is the nearest thing the Keilan have to a verdict, and it is four words long.',
    'The word she catches. ||Lisuna does not learn “hambre”. She catches *comería* out of Gil’s joke, and her mother gives her *kune*, meat. That is the whole of her Castilian in this mission, besides the one word she lies with.']
M.readme = '''## Status

Not built. The script is for Jessie\'s read. What is built and tested underneath it, on 24 December:

- `source/main/055zzzzzn-shepherds-pole.js` — POLE16, the lanza: crossing a barranco, riding a drop down the shaft, and the longest reach in the game with a point that kills.
- `source/main/055zzzzzo-bone-blade.js` — BONE16, her carved bone knife, a dagger-type blade so COOK16\'s `cutPale` takes it.
- `source/main/055zzzzzp-dosed-food.js` — DOSE16, Pale flesh in water or food: one mouthful, one person, by med71\'s flesh route.
- `node tests/pole-and-flesh.cjs` — 17 checks, passing. The controller run on the virtual pad is still to do.

## The three rules this script may not break [S Jessie, 24 Dec 2026]

1. **"Only one person ingest it and turns (canon)."** One mouthful, one man.
2. **"If it\'s put in water or food it\'s flesh so."** It travels by med71\'s existing flesh route, which is why a Pale body in the river still infects nobody.
3. **"Depending on where she chooses will decide on which crew member gets infected."** The door is the victim.

## Open, for Jessie

1. **Answered on 24 December: "Yes the intel she picks up."** The intel she has gathered decides whether the man she aimed at is the one who swallows it — one piece per door, and intel for one door buys nothing at another. Built into `DOSE16.whoTakes`; a thin plan kills somebody she did not choose.
2. Killing Gil closes the sisters\' branch, *What You Paid For*, and the heir\'s-time reveal of Mateo\'s real name. Jessie said yes to this on 24 December; the list is in docs/plans/LISUNA-POISON.md so she can see what it costs before it is built.
3. The Four Men variant where Mateo cannot own up.
4. Every Keilan line, and a native read of the Castilian.

Made with `python3 tools/scripts/voice_script.py the-hungry-men`. Change the mission file in `tools/scripts/missions/`, not these pages.'''
