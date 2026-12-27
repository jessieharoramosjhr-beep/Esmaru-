# The second ship: overdue, lost, and in. Played as Mateo the day after the opening chapter, with a later part between Ndambi and Yusuf.
# Decisions by Jessie, all 27 Dec 2026: a ship comes right behind Mateo's; it got lost "but they eventually reached there"; it arrives the day after;
# it brings the first settlers and about four enslaved people who are characters; Hesa and Tavi are not among them; Yusuf's family held somebody
# enslaved in Granada and Ndambi finds out later; "start writing a draft script for the second ship arrival"; "As you write the scripts for the mainland
# people, make sure to like develop their languages as you do that."
# Research: docs/research/NDAMBI-AND-YUSUF.md, docs/SECOND-SHIP.md, docs/SETTLER-SHIPS.md. Languages: docs/languages/, checked with
#   node tools/tongues/check.cjs --script the-names-on-the-list
M.unbuilt = True
M.title = 'The Names on the List'
M.folder = 'mateo/ash-vale/the-names-on-the-list'
M.sub = 'Mateo, the day after the opening chapter: the ship that got lost comes in. Playable screenplay, shot sequence and voice lines for Ndambi, Yusuf, the two who came with them, the ship’s master, a farrier called Nuño, the crew, Lina, Ivo and Mateo'
M.status = '**A draft. Not built. Do not build or record it until Jessie has read and approved it.**'
M.intro = [
    'A ship that should have been here first comes in last, from the wrong side, with six fewer people than its list. Mateo carries water. Who drinks first is up to him, and everybody on the beach sees it. Four people in the bow are on another paper. One of them, who has had as little water as anyone, will not take the cup until she and Mateo have greeted each other properly. And a man who shod the real Don Álvaro’s horses for fourteen years is lying in the shade, looking at him.',
    'The later part. ||Some weeks on, Yusuf is telling Ndambi about home, and she finds out who carried the water in his father’s house.',
    'Scene contract. ||Nothing here is built. From Jessie, 27 December: the second ship, that it got lost and got here, the day it comes, the four who are characters, and that Yusuf’s family held somebody in Granada and Ndambi finds out later. Everything else is a proposal, listed in the README.',
    'What it is about. ||A name on a paper is not a name. Ndambi is Catalina on one, Yusuf is Miguel, Mateo is Don Álvaro, a dead woman is “a woman”, and a girl in Granada was called Mubaraka by the man who owned her. Nobody in the scene says this.',
    'Language rule. ||The crew, the settlers, Yusuf and Ndambi speak Castilian. Ndambi greets, thanks and mourns in Saro. The weaver speaks Tálo and the woman from Pelu speaks Hiromb, and at first nobody understands either of them. Lina and Ivo speak Keilan. The caption gives the words they say and then the English, as the game does now.',
    'Who is in it. ||Mateo, 23, called Don Álvaro. Ndambi, 24, written down as Catalina. Yusuf, 31, written down as Miguel. The weaver, a Tálowe man, and the woman from Pelu, a Hirombe woman: Jessie names them. Cosme, the ship’s master. Nuño, 49, a farrier. A child of six. Gil, Battista, Diego, Inés, Samuel and Fray Tomás. Lina, 81, and Ivo, 32, if they are alive.']
M.frame_note = 'No captures yet: nothing is built. The storyboard is written to be drawn.'
M.frames = []
M.voices = {
    'Ndambi': '24. Ndasaro. Formal, upright, unhurried even with no spit in her mouth. Her Castilian is correct and short: she learned it by listening, and she does not waste it. No broken grammar and no put-on accent. In Saro she is a different size: longer lines, more music. On the beach the voice is dry and cracked. In the later part it is her own.',
    'Yusuf': '31. From Granada. Arabic is his first language, and ten years among Castilians have made his Castilian easy, with its own tune. Warm, observant, used to making himself useful before anyone asks. He makes light of things. In the later part he stops.',
    'The weaver': 'A Tálowe man, middle-aged, from the forest towns of Asunde. Two lines, in Tálo. A courteous voice that has kept its music. The high syllables are given beside each line. Jessie names him.',
    'The woman from Pelu': 'A Hirombe woman, about forty. Three lines, in Hiromb. Quiet, level, final. She says what she saw. Jessie names her.',
    'Cosme': 'The ship’s master, fifties, from Moguer. Hoarse from three weeks of shouting and little water. Not a monster. He has done sums he does not want to be asked about.',
    'Nuño': '49. A farrier from the north, half dead of thirst. A whisper with the consonants missing at first. If he lives he is dry in the other sense: slow, exact and not frightened of anybody.',
    'The child': 'Six. Hoarse, curious, not sad. A real child’s voice, one line.',
    'Gil': '36. The same voice as his other takes. Low, amused, kind. In this one he is at his kindest at dusk.',
    'Battista': '42. A merchant from Genoa. Numbers before names. He is not cruel in tone. He is adding up.',
    'Diego': '52. Old-sailor plain. He reads the ship out loud the way other people read a letter.',
    'Inés': '31. Direct, impatient, already carrying something.',
    'Samuel': '46. A physician. Careful, dry, kind in a way he hides.',
    'Fray Tomás': '45. The company’s friar and the keeper of its Book. Gentle and exact.',
    'Lina': '81. The Keilan’s healer. Slow and clinical. One line, to somebody whose head she is holding.',
    'Ivo': '32. The Keilan’s watcher. Spare. He says “again” more than any other word. This time it isn’t a lesson.',
    'Mateo': '23. The same voice as his other takes. Quick, plain, a little too charming until he has nothing to say.'}

# ---------------- a sail from the wrong side ----------------
M.L('''
diego_list_01 | Diego | Vela. | Sail. | not loud; he does not trust it yet | He says it the way you’d say a name you had given up saying. |  | on his feet, a net in his hands | lang=Castilian; say=quiet, disbelieving; under=1 s
gil_list_01 | Gil | Te lo dije, Battista. Un barco. | I told you, Battista. A ship. | delighted | |  | | lang=Castilian; say=delighted, easy; under=3 s
battista_list_01 | Battista | Salió nueve días antes que nosotros. Lo di por perdido. | It left nine days before we did. I’d written it off. | already counting | A loss he had entered, and now has to take out again. |  | | lang=Castilian; say=dry, counting
diego_list_02 | Diego | Viene del oeste. De Castilla no se viene del oeste. | It’s coming from the west. Nobody comes from Castile from the west. | reading it | |  | | lang=Castilian; say=slow, puzzled
mateo_list_01 | Mateo | ¿Y eso qué quiere decir? | What does that mean? | if he asks | |  | answer | lang=Castilian; say=quick; under=2 s
diego_list_03 | Diego | Que pasaron de largo. Y llevan días volviendo contra el viento. | That they went right past. And they’ve been days coming back against the wind. | the smile has gone | He is thinking about water. He doesn’t say it. |  | | lang=Castilian; say=low, grave
''')

# ---------------- twenty-three ----------------
M.L('''
child_list_01 | The child | ¿Ésta es la isla? | Is this the island? | to the first person on the beach, who is Mateo | Really asking. They have been told “tomorrow” for two weeks. |  | carried ashore on somebody’s back | lang=Castilian; say=hoarse, curious; under=2 s
cosme_list_01 | Cosme | Agua. | Water. | before hello | |  | the first thing any of them says | lang=Castilian; say=cracked, dry; under=1 s
ines_list_01 | Inés | Los niños primero. Después, el que no se tenga en pie. Usted, maestre, el último. | Children first. Then anyone who can’t stand. You, master, last. | already pouring | |  | | lang=Castilian; say=brisk, ordering
gil_list_02 | Gil | Don Álvaro de Lerma. Es a él a quien hay que dar las gracias. | Don Álvaro de Lerma. He’s the one to thank. | presenting Mateo, enjoying it | |  | to the master, a hand on Mateo’s shoulder | lang=Castilian; say=warm, showing off
cosme_list_02 | Cosme | Veintiún días. Llevábamos agua para doce. | Twenty-one days. We carried water for twelve. | to Don Álvaro; not an excuse yet | |  | | lang=Castilian; say=hoarse, flat
battista_list_02 | Battista | Aquí pone veintitrés. Yo cuento diecisiete. | It says twenty-three here. I count seventeen. | the list in his hand | |  | | lang=Castilian; say=even, exact
cosme_list_03 | Cosme | Están apuntados. | They’re written down. | he puts his thumb on the first of six small crosses | |  | | lang=Castilian; say=flat, tired; under=2 s
battista_list_03 | Battista | ¿Y los del otro papel? | And the ones on the other paper? | the same voice as before; that is the point | |  | | lang=Castilian; say=even; under=2 s
cosme_list_04 | Cosme | Cinco. | Five. | | |  | | lang=Castilian; say=quick; under=1 s
cosme_list_05 | Cosme | Cuatro. | Four. | correcting himself | It takes him as long as it takes. |  | | lang=Castilian; say=lower, after a pause; under=1 s
''')

# ---------------- water ----------------
M.L('''
samuel_list_01 | Samuel | Despacio. A sorbos. Si beben de golpe, lo echan. | Slowly. In sips. If they gulp it, it’ll come straight back up. | going from one to the next | |  | | lang=Castilian; say=calm, firm
diego_list_04 | Diego | Faltan los de la proa. | There’s still the ones in the bow. | if Mateo hasn’t looked that way | |  | if the player hasn’t gone to them | lang=Castilian; say=low; under=2 s
battista_list_04 | Battista | Ésos pueden esperar. Están acostumbrados. | They can wait. They’re used to it. | without looking up from the list | |  | | lang=Castilian; say=absent, even; under=3 s
samuel_list_02 | Samuel | Nadie se acostumbra a eso. | Nobody gets used to that. | not looking up either | |  | | lang=Castilian; say=dry, quiet; under=3 s
cosme_list_06 | Cosme | Don Álvaro. Ésos no están en la lista. | Don Álvaro. Those aren’t on the list. | as Mateo passes him with the water | He thinks he is being helpful. |  | if Mateo walks to the bow | lang=Castilian; say=hoarse, helpful; under=3 s
lina_list_01 | Lina | Thinlis. Thinlis. | A little. A little. | a gourd in one hand, somebody’s head in the other | What Samuel has just said, in her own language. Neither of them knows it. | A little. A little. | | say=slow, soft; under=2 s
''')

# ---------------- how it is done ----------------
M.L('''
ndambi_list_01 | Ndambi | Ndoli baa? | Are you at peace? | she looks at the water, and then at him | Dry as paper, and complete. She is not refusing the water. She is not an animal at a trough. | At-peace (question)? | to Mateo | lang=Saro; say=dry, formal; under=2 s
yusuf_list_01 | Yusuf | Lo está saludando. Se contesta. | She’s greeting you. You’re supposed to answer. | helping; a little amused, with split lips | |  | beside her in the bow | lang=Castilian; say=hoarse, helpful
mateo_list_02 | Mateo | ¿Qué digo? | What do I say? | answer 1 | |  | answer 1 | lang=Castilian; say=low; under=1 s
yusuf_list_02 | Yusuf | {Saro:Ndoli dé}. | Ndoli dé. | teaching him | Two words, slowly. He got them wrong himself for a week. |  | | lang=Castilian; say=slow, teaching; under=2 s
mateo_list_03 | Mateo | Ndoli dé. | Peace indeed. | badly | Clumsy, careful, and not joking. | At-peace indeed. | the first Saro he ever says | lang=Saro; say=careful, unsure; under=2 s
ndambi_list_02 | Ndambi | Nyaasa ka wo duu ndoli baa? | Is your mother at peace? | the next question; there is always a next question | |  Mother of you in peace (question)? | | lang=Saro; say=dry, formal; under=3 s
yusuf_list_03 | Yusuf | Pregunta por su madre. | She’s asking after your mother. | | |  | | lang=Castilian; say=gentle; under=2 s
mateo_list_04 | Mateo | No lo sé. | I don’t know. | it is out before he can stop it | The only true thing he has said since he put the coat on. |  | | lang=Castilian; say=caught out, quiet; under=2 s
yusuf_list_04 | Yusuf | Se dice que sí. Siempre se dice que sí. | You say yes. You always say yes. | kindly | |  | | lang=Castilian; say=kind, low
mateo_list_05 | Mateo | Ndoli. | At peace. | | | At-peace. | | lang=Saro; say=quiet; under=1 s
ndambi_list_03 | Ndambi | Mbari. | Thank you. | she takes the cup, and gives it to the woman next to her | | Thanks. | | lang=Saro; say=dry, exact; under=1 s
yusuf_list_05 | Yusuf | Todas las mañanas. Con el agua contada. Nos saludaba uno por uno. | Every morning. With the water measured out. She greeted us one by one. | watching her, once he has drunk | |  | to Mateo | lang=Castilian; say=low, admiring
yusuf_list_06 | Yusuf | Primero ellos. Luego las cabras. Luego nosotros. | First them. Then the goats. Then us. | if Mateo asks about the water | An order of things, told as an order of things. No anger. Leave the same gap after each. |  | if Mateo asks | lang=Castilian; say=level, plain
yusuf_list_07 | Yusuf | Ndoli dé, Ndambi. | Peace indeed, Ndambi. | if Mateo doesn’t answer her: somebody has to | He says it so she can drink. It is the first time Mateo hears her name, and nobody has told him it is one. | At-peace indeed, Ndambi. | if Mateo gives no answer | lang=Saro; say=hoarse, gentle; under=3 s
mateo_list_06 | Mateo | Quíteles eso. | Take that off them. | the rope | |  | if he wants the rope off | lang=Castilian; say=short, low; under=1 s
battista_list_05 | Battista | Si echan a correr, los paga usted. | If they run, you’re paying for them. | he is already untying it; it is Don Álvaro’s money | |  | after “Take that off them” | lang=Castilian; say=even; under=3 s
''')

# ---------------- the Book ----------------
M.L('''
fray_list_01 | Fray Tomás | Los nombres. Los de los vivos y los de los otros. | The names. The living, and the others. | opening the Book on a cask | |  | | lang=Castilian; say=quiet, exact
fray_list_02 | Fray Tomás | Miguel. ¿Así te bautizaron? | Miguel. Is that how you were baptised? | reading it off the other paper | |  | to Yusuf | lang=Castilian; say=gentle, checking; under=3 s
yusuf_list_08 | Yusuf | Así, padre. | It is, Father. | the linen is off his head and in his fist | Quick. A different man from the one in the bow. |  | | lang=Castilian; say=quick, careful; under=2 s
fray_list_03 | Fray Tomás | Cúbrete, hombre. Que te vas a quemar. | Cover your head, man. You’ll burn. | he has seen the cloth | He means it. Yusuf cannot tell, and waits to see. |  | | lang=Castilian; say=mild, meaning it; under=3 s
fray_list_04 | Fray Tomás | Catalina. | Catalina. | | |  | to Ndambi | lang=Castilian; say=gentle; under=1 s
ndambi_list_04 | Ndambi | Catalina, dice el papel. | Catalina, the bill says. | neither yes nor no | |  | | lang=Castilian; say=level, dry; under=3 s
fray_list_05 | Fray Tomás | Aquí pone cinco. | It says five here. | his finger on the other paper | |  | to the master | lang=Castilian; say=quiet; under=2 s
cosme_list_07 | Cosme | Una mujer. El día quince. | A woman. Day fifteen. | | |  | | lang=Castilian; say=low, flat; under=2 s
fray_list_06 | Fray Tomás | ¿Cómo se llamaba? | What was her name? | | |  | | lang=Castilian; say=quiet, pen ready; under=2 s
cosme_list_08 | Cosme | No lo pone. | It doesn’t say. | he turns the paper over, in case | |  | | lang=Castilian; say=flat, ashamed; under=1 s
ndambi_list_05 | Ndambi | Sakuna. | Sakuna. | the first thing she has said without being asked | It means “born when the rains came”. She does not explain it. |  | | lang=Saro; say=clear; under=1 s
fray_list_07 | Fray Tomás | ¿Cómo se escribe? | How do you write it? | | |  | | lang=Castilian; say=honest question; under=2 s
ndambi_list_06 | Ndambi | Se dice. Dígalo. | You say it. So say it. | an order, politely | |  | | lang=Castilian; say=firm, polite; under=2 s
fray_list_08 | Fray Tomás | Sakuna. | Sakuna. | he says it properly | |  | | lang=Castilian; say=careful; under=1 s
battista_list_06 | Battista | En ese libro van los cristianos. | That book is for Christians. | a point of order | |  | | lang=Castilian; say=even; under=3 s
fray_list_09 | Fray Tomás | Don Álvaro. ¿La pongo? | Don Álvaro. Do I put her in? | the pen is wet | |  | to Mateo | lang=Castilian; say=quiet, asking; under=2 s
mateo_list_07 | Mateo | Póngala. | Put her in. | answer 1 | |  | answer 1 | lang=Castilian; say=short; under=1 s
mateo_list_08 | Mateo | En una hoja aparte. | On a separate sheet. | answer 2 | He thinks he has found the way to please everybody. |  | answer 2 | lang=Castilian; say=quick, smoothing; under=2 s
''')

# ---------------- that isn't him ----------------
M.L('''
nuno_list_01 | Nuño | ¿Don Álvaro está aquí? | Don Álvaro’s here? | eyes shut | He has held on for this. |  | on a hatch cover, in the shade | lang=Castilian; say=whisper, cracked; under=3 s
gil_list_03 | Gil | Aquí lo tiene, hombre. | Right here, man. | bringing Mateo closer by the elbow | |  | | lang=Castilian; say=warm; under=2 s
nuno_list_02 | Nuño | Ése no es. | That isn’t him. | he looks for a long time first | No accusation. A man correcting a mistake. |  | | lang=Castilian; say=whisper, certain; under=2 s
samuel_list_03 | Samuel | Delira. Tiene la lengua como un corcho. | He’s raving. His tongue’s like a cork. | feeling his neck for the pulse | |  | | lang=Castilian; say=dry, busy
nuno_list_03 | Nuño | Catorce años le herré los caballos. Era zurdo. | I shod his horses for fourteen years. He was left-handed. | | Mateo is holding the cup in his right hand. |  | | lang=Castilian; say=whisper, slow
gil_list_04 | Gil | Pobre hombre. | Poor man. | after a breath | All the kindness in the world. |  | | lang=Castilian; say=soft, kind; under=2 s
gil_list_05 | Gil | Yo me quedo con él esta noche. Váyase a dormir, Don Álvaro. | I’ll sit up with him tonight. You go and sleep, Don Álvaro. | dusk; a blanket over his arm | Play it as the nicest thing he has ever offered to do. |  | | lang=Castilian; say=soft, kind
mateo_list_09 | Mateo | Gracias, Gil. | Thank you, Gil. | answer 1 | |  | answer 1 | lang=Castilian; say=low; under=1 s
mateo_list_10 | Mateo | Que se quede Samuel. | Let Samuel stay. | answer 2 | |  | answer 2 | lang=Castilian; say=careful; under=2 s
mateo_list_11 | Mateo | Me quedo yo. | I’ll stay. | answer 3 | |  | answer 3 | lang=Castilian; say=low, sudden; under=1 s
gil_list_06 | Gil | Como quiera. Yo lo decía por usted. | As you like. I was only thinking of you. | after answer 2 or 3; he hands over the blanket | |  | after answer 2 or 3 | lang=Castilian; say=pleasant; under=3 s
samuel_list_04 | Samuel | Anoche bebía solo. | Last night he was drinking by himself. | morning, if Gil sat with him | He looks at the blanket, and then at nobody. |  | if Gil sat with him | lang=Castilian; say=quiet, flat; under=3 s
nuno_list_04 | Nuño | ¿Y usted quién es? | And who are you? | the middle of the night; clearer | |  | if Mateo sat with him | lang=Castilian; say=hoarse, curious; under=2 s
mateo_list_12 | Mateo | Don Álvaro de Lerma. | Don Álvaro de Lerma. | answer 1 | |  | answer 1 | lang=Castilian; say=by rote; under=2 s
mateo_list_13 | Mateo | ¿Cómo era? | What was he like? | answer 2 | It is the first time he has wondered. |  | answer 2 | lang=Castilian; say=low; under=1 s
nuno_list_05 | Nuño | Pagaba tarde. Y se sabía el nombre de todos los caballos. | He paid late. And he knew the name of every horse. | after answer 2 | He leaves out what else he knew the names of. |  | after answer 2 | lang=Castilian; say=dry, slow
nuno_list_06 | Nuño | Deme agua, y será usted quien usted quiera. | Give me some water, and you can be whoever you like. | after any of the three | Not a bargain. He is thirsty and he does not care. |  | after any answer | lang=Castilian; say=dry, tired
''')

# ---------------- the ridge ----------------
M.L('''
ivo_list_01 | Ivo | Kauthes. | Again. | looking at the masts | He has seen one ship. A mistake comes once. | Again. | on the ridge, to himself | say=low, flat; under=1 s
ivo_list_02 | Ivo | Hen olsu kauthes? | How many more? | to Mateo, who has come up for more water | | What much again? | to Mateo | say=level, asking; under=2 s
''')

# ---------------- three greetings ----------------
M.L('''
ndambi_list_07 | Ndambi | Ndoli baa? | Are you at peace? | night; to the woman who carried nothing off the ship but her own hair | Slower than on the beach. She can afford to. | At-peace (question)? | to the woman from Pelu | lang=Saro; say=low, slow; under=2 s
pelu_list_01 | The woman from Pelu | Malon. | Calm. | she does not know the word; she knows what it is for | | Calm. | | lang=Hiromb; say=quiet, level; under=1 s
pelu_list_02 | The woman from Pelu | Malon do? | Is the water calm? | passing it on | | Calm (question)? | to the weaver | lang=Hiromb; say=quiet, level; under=2 s
weaver_list_01 | The weaver | Àlóbe gbà. | I came through it. | the answer to a different question, and the right one | High: *ló*. The rest is low or level. | Day-through truly. | | lang=Tálo; say=courteous, tired; under=2 s
ndambi_list_08 | Ndambi | Sakuna ka Lamba. Saroma nde teeli le. | Sakuna, Lamba’s daughter. The river mother can’t see her. | to the fire | Her river’s mother keeps the drowned, but not the ones taken by ships. That is what she is saying: nobody has her. | Sakuna of Lamba. Saroma not sees her. | | lang=Saro; say=low, bare
weaver_list_02 | The weaver | Osàme fénù yè si. | The sea mother has seen her. | after a while | He caught one word of that, the name. High: *fé*. Osàme keeps everyone who crosses water. She is not Ndambi’s to call on, so he does it. | Osàme sees her already. | | lang=Tálo; say=gentle, certain; under=3 s
pelu_list_03 | The woman from Pelu | Ambaru abënetën ay. | The tide saw her. So did I. | last, and flat | The ending on the verb says that she was there and saw it herself. It is why hers is the one that counts. | Tide she-saw-I-saw-it her. | | lang=Hiromb; say=level, final; under=3 s
ndambi_list_09 | Ndambi | Mbari. | Thank you. | to both of them | | Thanks. | | lang=Saro; say=quiet; under=1 s
ndambi_list_10 | Ndambi | Usted también tiene dos nombres. | You’ve got two names too. | to Mateo, as he sets the wood down | She was three steps away with a cup in her hands. |  | to Mateo, at the edge of the light | lang=Castilian; say=low, level; under=3 s
mateo_list_14 | Mateo | No sé de qué me habla. | I don’t know what you mean. | answer 1 | |  | answer 1 | lang=Castilian; say=quick, light; under=2 s
ndambi_list_11 | Ndambi | Yo tampoco, cuando me llaman Catalina. | Neither do I, when they call me Catalina. | after answer 1 | |  | after answer 1 | lang=Castilian; say=dry; under=3 s
mateo_list_15 | Mateo | ¿Se lo va a decir a alguien? | Are you going to tell anyone? | answer 2 | |  | answer 2 | lang=Castilian; say=low; under=2 s
ndambi_list_12 | Ndambi | ¿A quién? | Who? | after answer 2; she looks round the camp for him | |  | after answer 2 | lang=Castilian; say=plain; under=1 s
ndambi_list_13 | Ndambi | Buenas noches, Don Álvaro. | Good night, Don Álvaro. | after silence | She gives every word of it its full weight. |  | after silence | lang=Castilian; say=level, polite; under=3 s
''')

# ---------------- later: the girl who brought the water ----------------
M.L('''
yusuf_list_09 | Yusuf | En mi casa el agua se oía de noche. En el patio. Mi madre decía que era para dormir. | At home you could hear the water at night. In the courtyard. My mother said it was there for us to sleep. | wringing a shirt; happy | The happiest he is in the whole story. |  | at the spring | lang=Castilian; say=warm, far away
ndambi_list_14 | Ndambi | ¿Y quién la traía? | And who brought it in? | a woman who has carried water | An ordinary question from somebody who knows what a jar weighs. |  | | lang=Castilian; say=easy, interested; under=2 s
yusuf_list_10 | Yusuf | Mubaraka. | Mubaraka. | smiling | Fond. The name comes with a face. |  | | lang=Castilian; say=fond; under=1 s
ndambi_list_15 | Ndambi | ¿Tu hermana? | Your sister? | | |  | | lang=Castilian; say=easy; under=1 s
yusuf_list_11 | Yusuf | No, no. Una de la casa. | No, no. A girl we had. | still smiling | He has said this sentence all his life. |  | | lang=Castilian; say=light; under=2 s
ndambi_list_16 | Ndambi | ¿De dónde era? | Where was she from? | her hands have stopped | |  | | lang=Castilian; say=even; under=2 s
yusuf_list_12 | Yusuf | De lejos. Del otro lado del desierto. | A long way off. From across the desert. | he hears it as he says it | Let “desierto” run out of breath. |  | | lang=Castilian; say=slowing down; under=3 s
ndambi_list_17 | Ndambi | ¿Quién le puso Mubaraka? | Who called her Mubaraka? | | |  | | lang=Castilian; say=quiet, exact; under=2 s
yusuf_list_13 | Yusuf | Mi padre. | My father. | | |  | | lang=Castilian; say=low; under=1 s
ndambi_list_18 | Ndambi | ¿Y su madre? | And her mother? | what did her mother call her | |  | | lang=Castilian; say=quiet; under=1 s
yusuf_list_14 | Yusuf | No lo sé. | I don’t know. | | |  | | lang=Castilian; say=low; under=1 s
ndambi_list_19 | Ndambi | ¿Preguntaste? | Did you ask? | | |  | | lang=Castilian; say=quiet; under=1 s
yusuf_list_15 | Yusuf | Era un niño. | I was a child. | | |  | | lang=Castilian; say=small; under=2 s
ndambi_list_20 | Ndambi | ¿Y ella? | And what was she? | not raised at all | It is not a blow. She wants to know if he has ever thought of it. |  | | lang=Castilian; say=very quiet; under=1 s
yusuf_list_16 | Yusuf | A mí me llaman Miguel. | They call me Miguel. | the only thing he has | He is asking to be let off, and he knows it. |  | after a long time | lang=Castilian; say=pleading, low; under=3 s
ndambi_list_21 | Ndambi | Yo no. | I don’t. | standing up with her jar | She never has. On the first morning, in the dark, she asked him. |  | | lang=Castilian; say=level; under=1 s
ndambi_list_22 | Ndambi | En mi lengua, señor y amo son la misma palabra. Nunca me pareció raro. | In my language lord and master are the same word. It never struck me as strange. | not to him; to the water | This one is about her, not him. Lords at home sold people for horses, and she grew up saying the word. |  | | lang=Castilian; say=slow, thinking
mateo_list_16 | Mateo | Él no tuvo la culpa. | It wasn’t his fault. | if the player speaks up | |  | if the player speaks | lang=Castilian; say=quick; under=2 s
ndambi_list_23 | Ndambi | Se lo he preguntado a él. | I was asking him. | after “It wasn’t his fault” | |  | after that | lang=Castilian; say=cool; under=2 s
yusuf_list_17 | Yusuf | Vaya con ella. Eso pesa. | Go with her. That’s heavy. | if Mateo goes to him instead | |  | if Mateo stays with him | lang=Castilian; say=hoarse; under=2 s
ndambi_list_24 | Ndambi | Puedo. | I can manage. | if Mateo tries to take the jar | |  | if Mateo reaches for it | lang=Castilian; say=short; under=1 s
''')

# ---------------- later: what he had ----------------
M.L('''
yusuf_list_18 | Yusuf | Quiero que apunte a alguien, padre. | I want you to write somebody down, Father. | at the friar’s table | |  | some days later | lang=Castilian; say=low, resolved; under=3 s
fray_list_10 | Fray Tomás | ¿Nombre? | Name? | | |  | | lang=Castilian; say=ready; under=1 s
yusuf_list_19 | Yusuf | No lo sé. Traía el agua. Era del otro lado del desierto. Tendría ocho años. Póngalo así. | I don’t know. She brought the water. She was from across the desert. She’d have been about eight. Put it like that. | everything he has; there isn’t any more | One fact at a time, each checked before he lets it go. |  | | lang=Castilian; say=slow, one by one
fray_list_11 | Fray Tomás | ¿Vive? | Is she alive? | | |  | | lang=Castilian; say=gentle; under=1 s
yusuf_list_20 | Yusuf | No lo sé. | I don’t know. | | The third time he has said it. This time he is not defending himself. |  | | lang=Castilian; say=plain; under=1 s
yusuf_list_21 | Yusuf | Ndoli baa? | Are you at peace? | the next dawn, to Ndambi | She has greeted everybody but him for days. He goes first. | At-peace (question)? | | lang=Saro; say=low, careful; under=2 s
ndambi_list_25 | Ndambi | Es poco. | It isn’t much. | she has heard what he did; everybody has | |  | | lang=Castilian; say=level; under=1 s
yusuf_list_22 | Yusuf | Es lo que tengo. | It’s what I have. | | |  | | lang=Castilian; say=level; under=2 s
ndambi_list_26 | Ndambi | Ndoli. | At peace. | one word, not the two she gives other people | It is not forgiveness. It is what you say to somebody you have to live beside. She does not ask after his mother. | At-peace. | | lang=Saro; say=short, even; under=1 s
''')

M.h('A sail from the wrong side')
M.d('EXT. THE LANDING — MORNING. The day after the opening chapter. Diego sits on an upturned boat with a net over his knees. He looks up, and does not look down again. The net slides off.')
M.cue('B01', 'Starts when Mateo comes within earshot of the landing, with his controls free. The sail is really there, far out to the west, and can be seen from anywhere on that side of the island before anybody says a word.')
M.shot('C01 / Wrong side', 'LIVE POV. No cut to the ship. The player finds it by looking where Diego looks. A thin white shape, badly set, with a hole in it.')
M.say('diego_list_01', 'gil_list_01', 'battista_list_01', 'diego_list_02', 'mateo_list_01', 'diego_list_03')
M.d('Inés has already picked up two buckets. She holds one out to Mateo without a word. If he takes it, the first load of water is waiting when the boat lands. If he doesn’t, she goes alone, and there is less of it.')

M.h('Twenty-three')
M.d('EXT. THE LANDING — LATE MORNING. The ship’s boat grounds. Nobody jumps out. They are let down one at a time, holding on to each other. Lips split and black at the edges. Salt has dried white in the folds of their clothes. A woman kneels at the edge of the water and has to be stopped from drinking it.')
M.cue('B02', 'Free movement. A dozen people come up the sand in the clothes that say who they are: a freed prisoner’s borrowed coat, a soldier’s mended hose, a woman travelling under a licence with everything she owns on her. Nobody explains any of it.')
M.shot('C02 / The count', 'Battista and the master, the paper between them, and people passing behind them up the beach. The player can count too. There are seventeen.')
M.say('child_list_01', 'cosme_list_01', 'ines_list_01', 'gil_list_02', 'cosme_list_02', 'battista_list_02', 'cosme_list_03')
M.d('There are six crosses, small and very neat. Somebody had a steady hand for them.')
M.say('battista_list_03', 'cosme_list_04', 'cosme_list_05')

M.h('Who drinks first')
M.d('EXT. THE BEACH — NOON. The spring is up the path. A full skin is enough for three people. There are seventeen on the sand and four in the bow of the boat.')
M.cue('B03', 'The player carries the water, and chooses. Hold to pour: a light press gives a sip, a hard one makes them choke and wastes it. Three trips, more if he runs. The crew work too, and follow Inés’s order. The child, Nuño on his hatch cover, the master with his hand out, and the four in the bow are all in sight from the top of the path. Nothing marks any of them. No one dies of being second. Everyone remembers.')
M.shot('C03 / Hands', 'Hands, cups, throats. The first swallow is always the hardest to watch. Hold on it once, on whoever the player chose first, and never again.')
M.say('samuel_list_01', 'battista_list_04', 'samuel_list_02', 'diego_list_04', 'cosme_list_06')
M.d('An old woman is coming down the path with a gourd in each hand. Nobody sent for her. She passes the master, who holds out his cup, and Battista, and Gil, and kneels by the first person she finds who has not drunk.')
M.say('lina_list_01')
M.note('GAMEPLAY CUE B03a — ||If the player has not reached the bow by his second trip, it is the four that Lina finds. Nobody has told her there is an order.')

M.h('How it is done')
M.d('EXT. THE BOW — THE SAME. Four people sit on the boards. One line goes round all of them and is made fast to a thwart. A woman of twenty-four with her back straight. A man in a dark coat cut for somebody wider, with a strip of white linen round his head. An older man, who has taken hold of the edge of the torn sail and is looking at how it is woven. A woman of about forty who keeps one hand flat on her hair.')
M.cue('B04', 'The player offers the water. Ndambi does not take it. She speaks to him first. He can ask what to say, or stand there, or push the cup at her. The four are never shown from above, and the rope is never what the camera is looking at.')
M.shot('C04 / Level', 'Mateo has to crouch to hold the cup out, so they are eye to eye. Two faces, the same height, the same light. She can see him deciding.')
M.say('ndambi_list_01', 'yusuf_list_01', 'mateo_list_02', 'yusuf_list_02', 'mateo_list_03', 'ndambi_list_02', 'yusuf_list_03', 'mateo_list_04', 'yusuf_list_04', 'mateo_list_05', 'ndambi_list_03')
M.d('The cup goes along the bow. The woman from Pelu drinks with her hand still on her hair. The weaver drinks, and turns the cup over to see how it was made. Yusuf’s lips move before he touches it: two words, not for anybody here. Ndambi is last. She drinks slowly and all the way down, and she hands the cup back the right way up.')
M.say('yusuf_list_05', 'yusuf_list_06')
M.note('GAMEPLAY CUE B04a — ||If Mateo gives no answer, Yusuf gives it for him, and she drinks. If he pushes the cup at her, she takes it and passes it on, and looks at Mateo while the others drink. From now on her greeting is offered every morning. Each time he answers it whole, she adds one more question. That is how the player learns Saro.')
M.say('yusuf_list_07')
M.cue('B05', 'The rope. A prompt, only while he is close enough to touch it. If the player chose at the title to hold people, there is no prompt, and the rope stays.')
M.say('mateo_list_06', 'battista_list_05')

M.h('The Book')
M.d('EXT. A CASK FOR A TABLE — AFTERNOON. Fray Tomás has the company’s Book and both papers, one under each hand. The people off the ship stand in a line. The four stand at the end of it.')
M.cue('B06', 'Mateo stands beside the friar, because that is where Don Álvaro stands. Small free movement and free look. He can walk off. If he does, the friar decides without him, and writes “a woman”.')
M.shot('C05 / Two papers', 'Look down at the page. One paper has names with trades beside them. The other has names with prices.')
M.say('fray_list_01', 'fray_list_02', 'yusuf_list_08', 'fray_list_03')
M.d('Yusuf waits. The friar has gone back to his page. Slowly, watching him, Yusuf winds the linen on again.')
M.say('fray_list_04', 'ndambi_list_04', 'fray_list_05', 'cosme_list_07', 'fray_list_06', 'cosme_list_08', 'ndambi_list_05', 'fray_list_07', 'ndambi_list_06', 'fray_list_08')
M.d('Ndambi shuts her eyes when he says it.')
M.say('battista_list_06', 'fray_list_09', 'mateo_list_07', 'mateo_list_08')
M.d('Put her in: he writes it under the last name on the page, the same size as the rest. On a separate sheet: he finds one, writes it and puts it in his sleeve. Silence: he waits, dips the pen again and writes two words, and she watches how short they are.')

M.h('That isn’t him')
M.d('EXT. THE SHADE OF THE ROCKS — LATE AFTERNOON. Nuño lies on a hatch cover. Samuel is beside him. Ndambi is three steps away with a cup, on her way to somebody else.')
M.cue('B07', 'Starts when Mateo brings him water, or when Gil fetches Mateo to him. The cup is in Mateo’s right hand. The player can put it down, or change hands. If he changes hands after the last line, Nuño sees it, and so does she.')
M.shot('C06 / Upside down', 'From above Nuño’s head, so that Mateo’s face is the wrong way up. Ndambi is in the frame and out of focus. She does not turn round. She stops walking.')
M.say('nuno_list_01', 'gil_list_03', 'nuno_list_02', 'samuel_list_03', 'nuno_list_03', 'gil_list_04')

M.h('Again')
M.d('EXT. THE PATH TO THE SPRING — BEFORE SUNSET. Ivo stands on the ridge with his staff, where he stood for the first ship. Down on the sand there are fires where there was only one yesterday.')
M.cue('B08', 'Heard in passing, on Mateo’s last trip for water. He can stop. He has a few words of Keilan by now, or he hasn’t.')
M.say('ivo_list_01', 'ivo_list_02')
M.d('Mateo has no answer in any language. Ivo shifts his feet, and settles, like somebody who is going to be there for a long time.')

M.h('Who sits with him')
M.d('EXT. THE SHADE OF THE ROCKS — DUSK. Gil has washed. He has a blanket over one arm and a cup in his hand.')
M.cue('B09', 'A speak prompt. Three answers; silence is the first. The player has every reason to say thank you.')
M.say('gil_list_05', 'mateo_list_09', 'mateo_list_10', 'mateo_list_11', 'gil_list_06')
M.note('GAMEPLAY CUE B09a — ||Gil sits with him: Mateo sleeps, if the player likes, and in the morning the blanket is over Nuño’s face. Nobody says anything about it except Samuel’s one line, and the friar draws a seventh cross. Samuel sits with him: he lives, says nothing, and watches Mateo use his right hand. Mateo sits with him: play the night.')
M.say('samuel_list_04')
M.d('NIGHT, IF MATEO STAYS. Stars. Nuño’s breath catches, and evens out. His eyes are open.')
M.say('nuno_list_04', 'mateo_list_12', 'mateo_list_13', 'nuno_list_05', 'nuno_list_06')

M.h('Three greetings')
M.d('EXT. A SMALL FIRE BY THE BOAT — NIGHT. The four sit round it. Nobody else has come over. They have been twenty-one days in the same few feet of a ship, and three of them have no language in common.')
M.cue('B10', 'Mateo is bringing wood, or he is on his way to Nuño, and hears it from the dark. If he walks into the light too soon they stop. If he waits, he gets all of it.')
M.shot('C07 / Round the fire', 'One slow turn, person to person, at the pace the greeting goes round. Nobody is lit from below.')
M.say('ndambi_list_07', 'pelu_list_01', 'pelu_list_02', 'weaver_list_01')
M.d('It has gone round. The fire settles. Yusuf knows only the first of the three languages, a little of it, and is smiling into his knees.')
M.say('ndambi_list_08', 'weaver_list_02', 'pelu_list_03', 'ndambi_list_09')
M.d('The woman from Pelu takes her hand off her hair for the first time today. She looks at her palm. Then she puts it back.')
M.cue('B11', 'Mateo sets the wood down. If he was not near enough that afternoon for Ndambi to have heard Nuño, this does not play.')
M.say('ndambi_list_10', 'mateo_list_14', 'ndambi_list_11', 'mateo_list_15', 'ndambi_list_12', 'ndambi_list_13')
M.note('GAMEPLAY CUE B11a — ||She never uses it. It is there every time she says “Don Álvaro”.')

M.h('Later: the girl who brought the water')
M.d('EXT. THE SPRING — AFTERNOON, SOME WEEKS ON. Washing on the stones. Ndambi and Yusuf work side by side, fast and without looking, like people who have done it often. Two jars stand full in the shade. Mateo is mending the channel a few steps up.')
M.cue('B12', 'Opens once Ndambi has told Mateo her name, and she and Yusuf have shared work for ten days. The player goes on working. The channel needs both hands, and the talk goes on whether he stops or not. No prompt until she stands up.')
M.shot('C08 / Her hands', 'Her hands in the water, his voice. When the hands stop, stay on them. Then his face. Do not cut to hers until “And what was she?”')
M.say('yusuf_list_09', 'ndambi_list_14', 'yusuf_list_10', 'ndambi_list_15', 'yusuf_list_11', 'ndambi_list_16', 'yusuf_list_12')
M.d('Only the spring.')
M.say('ndambi_list_17', 'yusuf_list_13', 'ndambi_list_18', 'yusuf_list_14', 'ndambi_list_19', 'yusuf_list_15', 'ndambi_list_20')
M.d('He opens his mouth. There is a long time in which he could say something. The linen has come loose and he doesn’t fix it.')
M.say('yusuf_list_16', 'ndambi_list_21', 'ndambi_list_22')
M.d('She lifts one jar onto her head. The other is his. She has carried both for him before. She leaves it where it is.')
M.cue('B13', 'The player can speak, go to him, or go after her. None of it mends anything. Doing nothing is not a mistake.')
M.say('mateo_list_16', 'ndambi_list_23', 'yusuf_list_17', 'ndambi_list_24')

M.h('Later: what he had')
M.d('EXT. THE CAMP — THE DAYS AFTER. Every morning Ndambi goes round with her greeting. The player hears it go from one to the next, and hears the gap where Yusuf is.')
M.cue('B14', 'Three mornings at least. Nobody mentions it. Then Yusuf is at the friar’s table, with his head covered.')
M.say('yusuf_list_18', 'fray_list_10', 'yusuf_list_19', 'fray_list_11', 'yusuf_list_20')
M.d('The friar writes. Where he puts it depends on where Sakuna is: under her in the Book, or on the same loose sheet. If Sakuna was only ever “a woman”, he turns back to that page first, looks at it, and holds the pen over it for some time. Then he puts her name in.')
M.d('EXT. THE BOAT — DAWN. Ndambi is on her way round. Yusuf is standing where she has to pass.')
M.cue('B15', 'Watched from wherever the player is. No prompt.')
M.shot('C09 / Two people and a boat', 'Wide, and from a distance. Leave them room. The sea behind them is the one they came over.')
M.say('yusuf_list_21')
M.d('She could walk on. The whole camp is up, and busy with other things.')
M.say('ndambi_list_25', 'yusuf_list_22', 'ndambi_list_26')
M.d('She goes on to the next person. Behind her we hear the greeting start again, the long one.')

M.experience = 'The player works, on a hot beach, with not quite enough water, and finds that everyone has been watching the order he did it in. Then he learns that a name can be the most expensive thing on a paper.'
M.beats = [
    ['B01', 'A ship that everybody had given up on, coming from the wrong side.', 'Look for it; ask Diego; take the bucket or not.'],
    ['B02', 'Twenty-three on the list and seventeen on the sand.', 'Free movement. Counting is possible.'],
    ['B03', 'Thirst, close to.', 'Carry water and choose who drinks. Pour gently or they choke.'],
    ['B04–B05', 'A woman who greets him before she drinks.', 'Ask what to say; answer; give no answer; have the rope taken off.'],
    ['B06', 'Two papers, and a fifth person nobody wrote down.', 'Put her in; on a separate sheet; or nothing.'],
    ['B07', 'Somebody knew the real one.', 'Which hand he uses.'],
    ['B08', 'What a second ship means from up here.', 'Stop or walk on.'],
    ['B09', 'Gil offers to help.', 'Thank you; let Samuel; I’ll stay. If he stays, the night plays.'],
    ['B10–B11', 'Three languages that ask the same thing.', 'Wait in the dark, or walk in on it. Two answers and silence.'],
    ['B12–B13', 'Later. She finds out who carried the water in Yusuf’s house.', 'Go on working; speak; follow one of them.'],
    ['B14–B15', 'Later. All he has of her.', 'Only watching.']]
M.remembers = [
    ['firstWater', 'Who drank first: the child, Nuño, the master, or the four. The settlers talk about it for weeks. Ndambi never does. If it was the four, Battista does.'],
    ['answeredTheGreeting', 'Whole, half or not at all. Every morning after, her greeting is one question longer if he keeps answering, and stops at *Ndoli baa* if he doesn’t. This is the road to “She said Ndambi.”'],
    ['theRope', 'If he had it taken off, Battista writes the four down against Don Álvaro’s account. They don’t run. There is nowhere yet to run to.'],
    ['sakuna: the Book, a sheet, or “a woman”', 'What is on the page when Yusuf comes to the table later. Ndambi’s trust follows it. So does the friar’s.'],
    ['nuno: dead, alive, or alive and talked to', 'Dead: a seventh cross, and Samuel stops drinking with Gil. Alive with Samuel: he knows, and Mateo knows that he knows. Alive with Mateo: he keeps the horses, and calls him “señor” and never “Don Álvaro”.'],
    ['ndambiKnows', 'She knows that he is not Don Álvaro. She does not know who he is. She never uses it.'],
    ['theSecondShip', 'Ivo’s count. The Keilan’s wariness goes up whatever the player did. It goes up less if Lina found people already drinking.'],
    ['theGirlWhoBroughtTheWater', 'Her line in the Book. Yusuf and Ndambi work apart from then on, and near each other in time.']]
M.true = [
    'It got lost, and it got here. ||[S Jessie, 27 Dec 2026] “It’s uncertain because they got lost, but they eventually reached there.” [S, search only] A sailing guide puts the crossing from the mouth of the Guadalquivir to the islands at about six days. [S, search only] Pilots of the time reckoned their place by course and speed, the error grew until they sighted land, and fog was common near the islands. [G] So a ship can pass them in the night and find out days later. The trade wind that took it past is the one it then has to beat back against. That it left nine days before Mateo is new, and explains why the crew thought no ship would come.',
    'Thirst, not spectacle. ||[S, search only] Cracked lips, a swollen tongue, sunken eyes and confusion are signs of it, and somebody that dry has to be given water a little at a time. Show it in lips, hands and how people walk. No open sores in close-up, no crawling, nobody begging.',
    'What was done to the four is said once, in a list. ||“First them. Then the goats. Then us.” That is all anyone tells of the voyage. [G] No source was found for how water was shared out on a ship like this one. The game never shows the hold, and there is no memory scene of it.',
    'They are people first. ||A straight back, a joke, a weave that has to be looked at, a hand on somebody’s own hair. The rope is there and the camera is not interested in it. No one looks away in shame, and no one is lit as a victim. Clothes cover them, and have been mended.',
    'She does not give her name. ||[S, the game and the Mainland Peoples brief] A Ndasaro gives a name to somebody who has earned it. At the cask she gives Sakuna’s, and keeps her own. If the player hears it, it is because Yusuf uses it. The game’s own lines, “you are the first here to ask what she said” and “She said Ndambi”, still come later, and are still hers to say.',
    'Why the long greeting. ||[S, search only] Greetings that ask after the family, one by one, are common across Senegal’s peoples. The Ndasaro are invented and this is theirs. It is never played as quaint, and nobody laughs at it. It is what she kept.',
    'Three goodbyes. ||In the game Ndambi’s people say “Saroma keeps the drowned. Not the ones taken by ships.” So Ndambi has nobody to give Sakuna to. The other two each lend her theirs. This is where Ma Osaro begins, the sea mother their children will pray to: Tálo *Osàme* and Saro *saro*, in one name. Nobody says so.',
    'Granada held people too. ||[S, search only] Enslaved women brought from across the Sahara worked in the houses of Nasrid Granada, from the 1200s to the 1400s, and mostly did housework. [S, search only] The names on record for enslaved women in al-Andalus were often words with a plain, pleasant meaning. [G] *Mubaraka*, “blessed”, is our choice of one. [S Jessie, 27 Dec 2026] Yusuf’s family held somebody, and Ndambi finds out later.',
    'Neither of them is let off, and neither is the villain. ||He was a child, and it was his father’s house, and he never asked. She comes from a country whose lords sell people for horses, and had never noticed the word. What was done to him does not cancel it, and it does not make what was done to him any less. Nobody in the scene says who is worse, and the game doesn’t either.',
    'It is not forgiven. ||She answers him because they live beside each other. The word she leaves off is the measure of it.',
    'His head cloth. ||He takes it off for the friar because he has learned to. The friar’s “cover your head” is meant kindly. The scene does not tell Yusuf so.',
    'Gil. ||Nobody ever says what he did that night, or that he did anything. There is a blanket.']
M.how = ['“Free” means the player moves on by hand, so length does not matter.',
         'Everyone off the ship is dry until the third trip for water. Record those lines before you have had a drink, or ask for “cracked, dry” in the brackets. Do not play them weak.',
         'Record Ndambi’s Saro first, all of it in one go, and then her Castilian. She should sound like somebody at home, and then like the same person being careful.',
         '`ndambi_list_01` and `ndambi_list_07` are the same words. The first has no water in it.',
         '`yusuf_list_14`, `yusuf_list_19` and `yusuf_list_20` all have “No lo sé” in them, and so does `mateo_list_04`. Keep Mateo’s in mind for the last one.',
         'Tálo has tones. The syllables to lift are given beside the weaver’s two lines. The rest stay low or level.']
M.keilan_notes = [
    'Three Keilan lines, all from words the game has. ||*Kauthes* is again. *Thinlis* is a little. *Hen olsu* is how many. Jessie approves the Keilan before recording.']
M.tongue_notes = {
    'Saro': ['Ndambi’s language. ||Every line was read word by word against the Saro dictionary (docs/languages/saro.pdf). *Ndoli baa*, *Ndoli dé* and *Mbari* are the game’s own. *Nyaasa ka wo duu ndoli baa*, is your mother at peace, is built from words in the dictionary, and so is *Saroma nde teeli le*. It turns the saying for the dead, *Saroma taa teeli leyo*, the river mother has seen them, into its opposite.',
             'New for Saro. ||The long greeting: after *Ndoli baa* you ask for the mother, the children, the field, one by one, and every answer is *Ndoli*. And one word that was always there: *kooru* is a lord and it is also a master.'],
    'Tálo': ['The weaver’s language. ||*Àlóbe gbà* is the game’s own answer to the greeting. *Osàme fénù yè si* is the game’s saying for the dead, for one person instead of many.'],
    'Hiromb': ['The language of the woman from Pelu. ||*Malon* and *Malon do* are the game’s own. *Ambaru abënetën ay*: the game’s saying ends in *-um*, the ancestors say so, which only elders may use. She ends it in *-ën*, I saw it.']}
M.readme = '''## Where it sits

The opening chapter (the canoe, the first words, the supper) → **The Names on the List**, the next day → *Later: the girl who brought the water* and *Later: what he had*, some weeks on, once Ndambi has told Mateo her name. What the briefs hold about this ship is in [SECOND-SHIP.md](../../../../SECOND-SHIP.md). Who Ndambi and Yusuf are is in [NDAMBI-AND-YUSUF.md](../../../../research/NDAMBI-AND-YUSUF.md).

| Beat | What the player can do |
|---|---|
| B01–02 | See the ship before anyone says so. Take a bucket. Count. |
| B03 | Carry water and choose who drinks first. |
| B04–05 | Learn how a greeting is answered. Have the rope taken off. |
| B06 | Say whether a dead woman goes in the Book. |
| B07 | Give water to a man who knew the real Don Álvaro. |
| B08 | Meet Ivo on the ridge. |
| B09 | Say who sits with that man tonight. |
| B10–11 | Listen in the dark. Answer Ndambi, or don’t. |
| B12–13 | Later: hear her find out. |
| B14–15 | Later: watch what he does about it. |

## Decided by Jessie, 27 December 2026

- A ship comes in right behind Mateo’s, with the first settlers and about four enslaved people who are characters.
- “It’s uncertain because they got lost, but they eventually reached there.”
- It comes the day after the opening. Ndambi and Yusuf are on it. Hesa and Tavi are not.
- Yusuf’s family held somebody enslaved in Granada, and Ndambi finds out later.
- “Start writing a draft script for the second ship arrival.” And: “As you write the scripts for the mainland people, make sure to like develop their languages as you do that.”

## New here, and needs Jessie’s yes

1. The ship left nine days **before** Mateo’s, and the crew had given it up. Twenty-one days at sea, with water for twelve.
2. Twenty-three on the list and seventeen ashore. Five on the other paper and four ashore.
3. The player carries the water and chooses who drinks first.
4. Ndambi won’t drink until she has been greeted. Yusuf teaches Mateo the answer.
5. Sakuna, who died on the fifteenth day, and whether her name goes in the Book.
6. Nuño, who shod the real Don Álvaro’s horses, says “That isn’t him.” Gil offers to sit up with him. The left hand is from *What Did He Say*, which Jessie has not approved yet.
7. Ndambi hears it, so she knows that Mateo is not Don Álvaro. She never uses it.
8. The three goodbyes for Sakuna, which is where Ma Osaro starts.
9. The girl in Granada: called Mubaraka by Yusuf’s father, about eight years old, carried the water. Yusuf never knew her real name.
10. Ndambi on her own language: lord and master are one word.
11. Yusuf has the girl written down with what little he knows. It isn’t forgiven.

## Open, for Jessie

1. Who are the weaver and the woman from Pelu? They need names and a past.
2. Who holds the four, if the player chose to hold nobody? Here Battista has them on Don Álvaro’s account until it is settled.
3. Does Nuño have to be able to live? If he does, somebody in the camp knows for the rest of the story.
4. The faces: is the woman labelled Ndambi her, and the man labelled Yusuf him?

## Still to be done before it is built

- A native read of the Castilian.
- Somebody from a Senegalese or Gambian community, and somebody Muslim, should read Ndambi and Yusuf.
- A better source for how water was shared at sea in the 1490s. None was found.

## Sources

Read as search summaries, not in full: the crossing of about six days ([a sailing guide in the Coloquio de Historia Canario-Americana](https://revistas.grancanaria.com/index.php/CHCA/article/download/8050/7049/8260)); dead reckoning, landfall and fog near the islands ([Itinerario, Cambridge](https://www.cambridge.org/core/product/3A9B0C906F4E18DB298987802D0072B6/core-reader)); signs of thirst ([Kaiser Permanente](https://healthy.kaiserpermanente.org/hawaii/health-wellness/healtharticle.10-warning-signs-of-dehydration), [WebMD](https://www.webmd.com/a-to-z-guides/dehydration-adults)); greetings that ask after the family ([Five Colleges, Senegal](https://www.langmedia.fivecolleges.edu/resources/senegal/basic-communications/greetings-and-partings)); enslaved women from across the Sahara in Nasrid Granada ([Patronato de la Alhambra](https://www.alhambra-patronato.es/wp-content/uploads/2025/05/AL-EN-FEM_Esclavas-negras.pdf)); names of enslaved women in al-Andalus ([a list drawn from Manuela Marín’s work](https://s-gabriel.org/names/juliana/alandalus/femism.html)). Everything about Ndambi’s and Yusuf’s countries: [NDAMBI-AND-YUSUF.md](../../../../research/NDAMBI-AND-YUSUF.md).'''
