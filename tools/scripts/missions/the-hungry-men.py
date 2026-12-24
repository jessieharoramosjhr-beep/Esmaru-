# Not built. The mechanics under it are: POLE16 (055zzzzz4), BONE16 (055zzzzz5), DOSE16 (055zzzzz6).
# Decisions: Jessie, 24 Dec 2026. Design record: docs/plans/LISUNA-POISON.md. Research: docs/SHEPHERDS-POLE.md, docs/COOKING.md.
M.unbuilt = True
M.title = 'The Hungry Men'
M.folder = 'lisuna/open/the-hungry-men'
M.sub = 'Lisuna, any open day, optional. Playable screenplay, shot sequence and voice lines for Gil, Battista, Diego, Samuel, Arkaitz, Nessa, Ivo, Ralena and Lisuna'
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
    'Nessa': '32, of the Hearth House, hide maker and keeper of secrets. She taught Lisuna to use a blade on a body. Dry, unhurried, and almost impossible to lie to. Her name comes from *silo*, to hear.',
    'Ivo': '32. The same voice as The Cliff Watch. He taught her the pole. Gentle, practical, proud of her in a way he would not say.',
    'Ralena': 'Lisuna’s mother. The same voice as her supper takes. At the breakfast she is doing something ordinary with her hands while she translates, and the sentence that matters slips out the way the hollow in the millstone did.',
    'Lisuna': '18. The same voice as her other takes. Her Castilian is one word wide. When she lies in it she says the word too carefully.'}

# ---------------- the crew, overheard on the spring path ----------------
M.L('''
gil_hungry_01 | Gil | Biscocho para ocho días. Ocho. | Biscuit for eight days. Eight. | a bored man walking, low, half swallowed by distance | He is not frightened, he is annoyed. The number comes twice because he has been saying it all morning. | | half heard, on the well path | lang=Castilian
battista_hungry_01 | Battista | Entonces carne. Lo que sea. Cabra, pescado, perro. | Then meat. Anything. Goat, fish, dog. | an Italian speaking Spanish, flat, doing sums | A list, not a joke. “Perro” lands without any change in his voice, which is the horrible part. | | half heard | lang=Castilian
gil_hungry_02 | Gil | Pues que cacen. O que recen. | Then let them hunt. Or let them pray. | dry, amused at his own line | A shrug in the voice. | | half heard | lang=Castilian
battista_hungry_02 | Battista | No se come la fe, Gil. | You can’t eat faith, Gil. | flat, not looking at him | He has made this argument before and lost it. | | half heard | lang=Castilian
gil_hungry_03 | Gil | Yo me comería la bota izquierda. | I’d eat my left boot. | half laughing, genuinely hungry | This is the line the whole mission hangs on: they would eat anything. Let the laugh go a little thin at the end. | | half heard; the word Lisuna catches is "comería" | lang=Castilian
''')

# ---------------- her mother translates ----------------
M.L('''
ralena_hungry_01 | Ralena | Kune. Taloli kune thasvatha. | Meat. They want meat. | plain, working, not looking up | She is grinding or mending. It is the least interesting thing anyone has asked her to translate. | Meat. The people want meat, I see it. | breakfast, after the shadowing
ralena_hungry_02 | Ralena | Thusan talo huse kuthetha. | A hungry man takes everything. | tired, certain, a warning she has earned | She means the Castilians will come for the goats. She does not hear what her daughter hears. Flat, then a stop. | A hungry person takes all, I see it. | the sentence that gives Lisuna the idea
ralena_hungry_03 | Ralena | Si tale thethel aailka. Hensi? Neki elve. | I want to know why you were close enough to hear it. | low, controlled, frightened | The same line she uses about "al alba": already in the game. | You were near them. Why? Answer me. | if Lisuna admits where she heard it
''')

# ---------------- the two who taught her ----------------
M.L('''
nessa_hungry_01 | Nessa | Heimes nala. Nute tulme. | Hold it quietly. Close your hand. | a flat teaching voice, hands busy | Remembered, from years ago, while Lisuna crouches over the body in the cave. No warmth and no cruelty: a trade being taught. | Hold quietly. Close the hand. | her voice in Lisuna's head, in the cave
nessa_hungry_02 | Nessa | Sin ivuussa molu aatha. Ko keremi ma aatha. | There is something on your knife. That is not goat. | dry, unhurried, certain | She has scraped hides since she was a child. She is not guessing and she is not accusing. | On your knife there is a thing. That is not goat, I see it. | if Lisuna passes her with the knife unwashed
nessa_hungry_03 | Nessa | Ne huse silotha. Ne ma lenutha. | I hear everything. I don’t speak. | quiet, even, and it is not a kindness | The keeper of secrets. It should sound like a door closing, not like mercy. | I hear all. I do not speak. | she keeps it, and it costs her
nessa_hungry_04 | Nessa | Si aanve hokatha. | You are carrying a debt to the dead. | low, almost gentle, final | *Aanve* is a broken Keeping. The nearest thing her people have to a verdict. | You carry a broken Keeping, I see it. | once the man has died
ivo_hungry_01 | Ivo | Tavi nutera nala. | Hold it with both hands. | easy, low, teaching | Already one of Oren's recorded lines at the fold; here it is Ivo with the pole, years earlier. | Hold with two hands. | her memory, the first time on the pole
ivo_hungry_02 | Ivo | Luthe theke. Mave lotunsa nala. | Watch the ground. Keep the point behind you. | practical, patient, a little amused | He is teaching an eleven-year-old not to put the point through her own foot. | See the earth. Hold the mouth at your back. | her memory
''')

# ---------------- the caves ----------------
M.L('''
lisuna_hungry_t1 | Lisuna | Ta huse molonka. | They would eat anything. | a quiet thought, working it out, cold | This is the moment the mission exists. No excitement in it at all. | They will eat all. | thought, on the path home
lisuna_hungry_t2 | Lisuna | Ko talo aailtha. | That was a person. | a quiet thought, flat, refusing to feel it | She says it to herself as a fact so that it stops being one. | That was a person, I saw it. | thought, over the body
lisuna_hungry_t3 | Lisuna | Ne kune hokiltha. Ne ko ma thekiltha. | I carried it down. I didn’t look at it. | a quiet thought, tight | Two short sentences and no air between them. | I carried the meat. I did not see it. | thought, the climb out
lisuna_hungry_t4 | Lisuna | Ne sulo nomiltha. | I gave him a lie. | a quiet thought, after it is done | *Sulo* is a lie. She gave it the way you give food. | I gave a lie. | thought, after the bowl
''', optional=True)
M.optional_title = 'her thoughts in the caves and after'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. These are text on the screen unless you want to hear them.'

# ---------------- the three doors ----------------
M.L('''
gil_hungry_04 | Gil | Dame el agua. Me muero de sed. | Give me the water. I’m dying of thirst. | careless, already reaching | Route A, if he is the one who drinks first. He does not look at the jug or at her. | | the jug on the spring path | lang=Castilian
diego_hungry_01 | Diego | ¿Y esto? ¿Qué carne es? | And this? What meat is this? | surprised, friendly, turning it over | Route B. He is pleased, and he is a fisherman: he checks things. | | at the landing, taking the bowl | lang=Castilian
lisuna_hungry_c1 | Lisuna | Cabra. | Goat. | one word of Castilian, said too carefully | She has exactly one word for this. Say it a shade too clearly, the way you do when you are lying in a language you cannot lie in. | | the lie | lang=Castilian
diego_hungry_02 | Diego | Huele raro. | Smells odd. | mild, sniffing it, not suspicious | He says it and eats it anyway, because he is hungry. That is the whole scene. | | he eats it anyway | lang=Castilian
diego_hungry_03 | Diego | Que Dios te lo pague, muchacha. | God repay you, girl. | warm, tired, kind | The worst line in the mission. Nothing in the voice knows anything. | | he thanks her | lang=Castilian
diego_hungry_04 | Diego | Toma, Arkaitz. Come algo caliente por una vez. | Here, Arkaitz. Eat something hot for once. | generous, over his shoulder | If she has not learned who eats first, Diego gives the bowl away and the wrong man takes it. | | the plan going wrong | lang=Castilian
arkaitz_hungry_01 | Arkaitz | Agur. Vete a tu casa, niña. | Agur. Go home, girl. | flat, not unkind, a man on watch | He is not threatening her. He wants her away from the fire. | | route C, the camp at night | lang=Castilian
arkaitz_hungry_02 | Arkaitz | Hay alguien en el humo. | There’s someone in the smoke. | low, alert, to himself | If she is seen at the pot. The mission fails from here. | | caught at the pot | lang=Castilian
''')

# ---------------- the days after ----------------
M.L('''
samuel_hungry_01 | Samuel | No es fiebre de pantano. Esto no lo conozco. | This isn’t marsh fever. I don’t know this one. | quiet, careful, to himself over a sick man | A physician saying the most frightening sentence he knows how to say. | | the fever takes hold | lang=Castilian
samuel_hungry_02 | Samuel | ¿Qué comió? Decidme qué comió. | What did he eat? Tell me what he ate. | urgent, level, asking the whole camp | He gets there on his own. Nobody can answer him. | | he starts asking | lang=Castilian
samuel_hungry_03 | Samuel | Alguien le dio de comer. | Somebody fed him. | flat, certain, and he is right | Only if Samuel is alive to work it out. From here the camp looks up the slope. | | the camp turns toward the village | lang=Castilian
crew_hungry_01 | Crewman | Tengo frío en las manos. | My hands are cold. | weak, puzzled, almost conversational | The canon tell of the turning: cold hands. Say it like a man mentioning the weather. | | the night he dies | lang=Castilian; folder=crew
crew_hungry_02 | Crewman | No me dejéis aquí. | Don’t leave me here. | frightened, quiet, to anyone | Nobody is in the room. | | the night he dies | lang=Castilian; folder=crew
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
M.shot('C02 / The breakfast', 'Two-shot at the hearth, her mother’s hands busy and the light already up. She does not stop working to translate.')
M.say('ralena_hungry_01')
M.d('Then, because it is obvious to her and she is thinking about goats.')
M.say('ralena_hungry_02')
M.h2('Player action: say where she heard it')
M.p('She can tell her mother where she was, or say nothing. Telling is the honest answer and it costs her: Ralena knows she has been near them.')
M.say('ralena_hungry_03')
M.h('Down into the caves')
M.p('[G] The way down is the pole’s (POLE16): the drop into the barranco that has no path, ridden down the shaft. Her bone knife is the blade (BONE16). What she finds is not a fight she picked — a feral one lies in a shaft of morning sun at a skylight, where the daylight has already done the killing, which is the engine’s own rule. A player who wants the fight can have it, and most will lose it; a bite here starts her own course (PALEBITE16) and she hides it, as she hides the other one.')
M.shot('C02b / The lip', 'Her hands on the shaft at the edge of the barranco, the drop out of focus below. One beat before she steps off.')
M.say('ivo_hungry_01', 'ivo_hungry_02')
M.d('She steps off, and the pole takes her weight the way he said it would.')
M.shot('C03 / The shaft of light', 'Wide and still, the jameo’s light falling into the dark, the shape in it. Hold. No score.')
M.say('nessa_hungry_01')
M.d('She crouches. The knife goes in the way she was taught, and the meat is grey and cold and does not bleed the way meat should (COOK16’s own line).')
M.say('lisuna_hungry_t2')
M.d('From somewhere further in, a voice that is not hers and not Castilian says one sentence and stops. The game does not show who. (The Quiet Hearth’s own line, docs/CAVE-DIALOGUE.md: *Ne molilruu.* “I have eaten.”)')
M.say('lisuna_hungry_t3')
M.h('Three doors')
M.p('[S Jessie, 24 Dec] “I want lisuna to have multiple routes of poisoning and depending on where she chooses will decide on which crew member gets infected.” Each door reaches a different man’s mouth, and only one man ever swallows it (DOSE16: the first mouthful takes all of it and the thing is clean afterwards).')
M.h2('A. The jug on the spring path')
M.cue('H02', 'The water party’s jug, where the dirt already goes (055zzzt). Wrung into the water, not dropped in: a sailor looking into a jug would see a piece of grey meat, and she knows it.')
M.say('gil_hungry_04')
M.h2('B. The bowl at the landing')
M.cue('H03', 'Cooked most of the way at any fire (COOK16: a fierce fire chars the outside and leaves it red at the bone) and carried down to the landing, where the trade already happens. This is the only door she has to stand in while they eat.')
M.say('diego_hungry_01')
M.d('He turns it over. She has one word.')
M.say('lisuna_hungry_c1')
M.say('diego_hungry_02')
M.d('He eats. Then, with his mouth full, looking up at her.')
M.say('diego_hungry_03')
M.say('lisuna_hungry_t4')
M.p('[S Jessie, 24 Dec: "Yes the intel she picks up"] If she has not watched the landing long enough to learn who eats first, the bowl goes where she did not send it. Each door wants its own watching, so the three days of shadowing are what buy her aim — and a player who rushes this kills a man they did not choose.')
M.say('diego_hungry_04')
M.h2('C. The pot at night')
M.cue('H04', 'The camp’s banked fire, after dark. The watch is on it. Getting to the pot is the stealth; being seen fails the mission and retries from the moment she was heard, with a skip after three.')
M.say('arkaitz_hungry_01')
M.say('arkaitz_hungry_02')
M.h('What a fever looks like from outside')
M.p('[S Jessie] Nobody turns while they are alive. The man sickens over days, as a bite does: the arm held to the chest, red lines, shivers, keeping to bed (PALEBITE16, and the same stages now that a course taken by eating runs through the same scan). About nineteen in twenty die of it. Islanders would say *Kosla vosasa aaka*.')
M.shot('C04 / The sick man', 'Not her eyes: this plays in Mateo’s part of the game, if the player has switched over (WAKES16). The camera is in the camp.')
M.say('samuel_hungry_01', 'samuel_hungry_02')
M.d('The night he dies, to nobody.')
M.say('crew_hungry_01', 'crew_hungry_02')
M.p('[S canon] Six hours after he dies he gets up, from the body or from the grave (`rise72`), and the camp meets its first Pale One, which is one of their own. The first thing he says is the last thing he said: the same take, used twice.')
M.say('samuel_hungry_03')
M.h('What it costs her at home')
M.shot('C05 / Nessa on the path', 'She is scraping a hide and does not stop. The shot does not move.')
M.say('nessa_hungry_02', 'nessa_hungry_03')
M.d('Later, once the man is dead and the word has come up the hill.')
M.say('nessa_hungry_04')
M.cue('H05', '[S Jessie, 24 Dec] If she is not caught, the camp blames the village. `scapegoat72` and Four Men already do this: armed men come up the slope, Mira walks out alone, and they take Tobin, who did nothing. In this version Mateo cannot own up, because he did not do it. The player knows and no character they control can say so.')

M.experience = 'She overhears that the men are starving, and the game never once tells her what to do about it.'
M.beats = [
    ['H01', 'Two men complaining about food, half heard, in a language she does not have.', 'Shadow them; crouch; being seen fails it.'],
    ['H02', 'Her mother hands her the sentence without knowing it.', 'Tell her where she was, or say nothing.'],
    ['H03', 'The caves: the pole down, the knife, the thing in the light.', 'Go or not. Fight one, or take the one the sun killed.'],
    ['H04', 'Three ways in, each reaching a different man.', 'The jug, the bowl, or the pot at night.'],
    ['H05', 'A fever in the camp for days, a death, and a rising.', 'None. It happens whether she watches or not.'],
    ['H06', 'The camp comes up the slope for somebody.', 'As Mateo: everything Four Men already offers, minus the truth.']]
M.remembers = [
    ['which door she used', 'Which man took it, and so which of the crew’s threads closes.'],
    ['whether she was seen', 'Caught: the mission fails and retries. Not caught: the village is blamed.'],
    ['the knife unwashed', 'Nessa knows. She says nothing, and keeps it.'],
    ['a bite taken in the caves', 'Her own course starts, hidden, with no cure but a bearer eaten alive.'],
    ['the kill, in her own ledger', 'Her first Castilian deaths: the unraveling’s real start (Humen), plus a betrayal she did not intend.']]
M.true = [
    'One mouthful, one man. ||However much she makes, only the first person to swallow it takes the sickness. The mission is not a massacre and must never read as one.',
    'Turning is dying. ||Nobody changes while they are alive. He sickens, he dies, and then he comes home hungry.',
    'Cooking it properly ruins it. ||Through the fire the sickness burns out and the flesh heals instead. “Not fully” is the whole instruction.',
    'The intel she picks up is the aim. ||[S Jessie, 24 Dec] Each door has one thing to learn — who drinks first, who eats first, who is first at the pot — and only watching buys it. Without it the roster decides and she kills a man she did not choose. This is what makes the three days of shadowing worth playing.',
    'Nobody tells her it is a good idea. ||Not her mother, not the game, not a marker. The only encouragement in the mission is a hungry man laughing about his boot.',
    'Diego is the worst one to choose, and the script never says so. ||He came here to find his father, who is one of the six men abandoned fifty years ago — which is to say, one of the Pale. The player works that out later or never.']
M.how = ['“Free” means the player moves on by hand, so length does not matter.',
         'The crew’s path lines are half heard and play while they walk, so keep them under two seconds each.',
         '`crew_hungry_01` is used twice: once the night he dies, and once when he gets up. Record it once.']
M.keilan_notes = [
    'Every Keilan line here needs Jessie and `node tools/keilan/check.cjs` before recording. Three of them are already in the game: Ralena’s “Si tale thethel aailka. Hensi? Neki elve.” and Ivo’s “Tavi nutera nala.” are existing takes, and the cave’s own sentence comes from docs/CAVE-DIALOGUE.md.',
    'Aanve. ||*Aanve* is a broken Keeping, a debt to the dead. Nessa’s last line is the nearest thing the Keilan have to a verdict, and it is four words long.',
    'The word she catches. ||Lisuna does not learn “hambre”. She catches *comería* out of Gil’s joke, and her mother gives her *kune*, meat. That is the whole of her Castilian in this mission, besides the one word she lies with.']
M.readme = '''## Status

Not built. The script is for Jessie\'s read. What is built and tested underneath it, on 24 December:

- `source/main/055zzzzz7-shepherds-pole.js` — POLE16, the lanza: crossing a barranco, riding a drop down the shaft, and the longest reach in the game with a point that kills.
- `source/main/055zzzzz8-bone-blade.js` — BONE16, her carved bone knife, a dagger-type blade so COOK16\'s `cutPale` takes it.
- `source/main/055zzzzz9-dosed-food.js` — DOSE16, Pale flesh in water or food: one mouthful, one person, by med71\'s flesh route.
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
