# Built in source/main/055zzzc-lisuna-days.js (spring, escort, longway, home) and 055zzze-lisuna-talk.js (the walking talk).
M.title = 'The Long Way'
M.folder = 'lisuna/day-02/the-long-way'
M.sub = 'Lisuna, the second evening, if she keeps Oren’s secret. Playable screenplay, shot sequence and voice lines for Asha and Lisuna'
M.status = '**Built and playable. No voices yet.** In Settings → Story it is “Meet Asha at the spring” and then “Walk Asha home the long way”.'
M.intro = [
    'Asha fetches water at dusk, and the short way home goes right under Oren’s wall. Lisuna promised him she would keep her off it and not say why. So she walks a friend home the long way round, while the friend talks, asks, teases, and slowly works out that something is wrong.',
    'Scene contract. ||This is already built. In Settings → Story it is “Meet Asha at the spring” and then “Walk Asha home the long way”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. None of these lines is recorded yet.',
    'Language rule. ||Asha and Lisuna speak Keilan. Each line gives the Keilan that is spoken, then the English in italics so you know what it means. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'On the path. ||Lisuna Reed, 18. Asha Wren, 32, a singer, who lives with Dara. Dara’s brother is the man behind the wall, and Asha doesn’t know he is there.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 6.'
M.frames = [('qa/lisuna/days-spring.png', 'The spring at dusk.'), ('qa/lisuna-talk/talk-line.png', 'The walk. The talk is on the screen while the player walks.'),
    ('qa/lisuna-talk/talk-prompt.png', 'A question left open. Answer it, or say nothing.'), ('qa/lisuna/days-home.png', 'Asha’s door.')]
M.voices = {
    'Asha': '32. The same voice as her supper takes. A singer: musical, ironic, quick. It is a long walk and she fills it. Most of this is easy and funny, said over her shoulder with a heavy jar on her hip. When she talks about Aulinai or the ferry the music goes out of it.',
    'Lisuna': '18. The same voice as her other takes. She is lying to somebody she loves, and she is bad at it.'}
M.L('''
asha_long_01 | Asha | Si kaunve tesa tavune? Dara lenutha: si neki laume rosnunruu. Ne taki leniltha: si eto vumontha. | How long have you been waiting here? Dara says you’re courting me. I told her you’re too serious to court anyone. | teasing, warm, delighted with herself | Straight into a joke. The last part very dry. | Since when do you wait here? Dara says: you always bring me songs. I told her: you never laugh. | teasing, warm
lisuna_long_01 | Lisuna | Si ne tolmisa kula. | You can ask me on the way. | light, too quick, taking the jar from her | She wants to get moving before Asha asks anything. | Ask me on the road. | light, too quick
asha_long_02 | Asha | Ilu. Si leniltha: Asha, tolmisa neki kula. Nasi hensi tano tolmira evalne? | So. You said I could ask on the way. Why are we going the long way? | playful, patient, circling her | “So” on its own, then a wait. She has been saving this one. | So. You said: Asha, ask me on the road. Why do we walk by the long road? | playful, circling her
asha_long_03 | Asha | Nasi hensi tesenra evalne? | Why are we going round by the stones? | puzzled, light, a little out of breath | Just a question. She is not suspicious yet. | Why do we walk by the stones? | puzzled, light
lisuna_long_02 | Lisuna | Te tolmi tutho kosviltha. Lisu selasa kuthiltha. | The path under the fold is washed out. The rain took the edge. | flat, too detailed, lying | One detail too many. The second sentence is where she gives herself away. | The road below broke. The rain took it at the side. | flat, lying
asha_long_04 | Asha | Aano? Ne lisu ma sililtha. | Is it. I didn’t hear any rain. | dry, pleasant, not believing a word | “Aah-noh” (true?) long and sweet. Then plain. | True? I heard no rain. | dry, not believing a word
asha_long_05 | Asha | Ko elve ma aatha. Ko lahe kuleno hokatha. | That’s not an answer. That’s a girl carrying a jar. | dry, amused | Lisuna has said nothing. Deadpan. | That is not an answer. That is a girl carrying a pot. | dry, amused
asha_long_06 | Asha | Ko mana aaka. Momau: ma teku. Ne tavu tensitha. | That’s a no. Or a not-yet. I can wait. | easy, kind, letting her off | She means it. The last three words are a small promise. | That is a no. Or: not now. I know how to wait. | easy, kind
asha_long_07 | Asha | Si taki ko nerethu nokiltha. Si naurol hokiltha: ta huthin ranoliltha. | You always did that for her. Carried the heavy end and let her win. | soft, fond, remembering | “Her” is Aulinai. She says it to the path and doesn’t look at Lisuna. | You always did that for her. You carried the heavy end. She only ran. | soft, remembering
asha_long_08 | Asha | Ta siki ensu kuleno nomiltha, ilu sira olvunki ranoliltha. | She’d hand you the empty jar and race you up the hill. | smiling, fond | She can see it. A little laugh in the middle is fine. | She gave you the empty pot, then ran uphill with you. | smiling, fond
asha_long_09 | Asha | Nen nute henta kei, Lisuna, ko leve si tamoki hokonka. | My arms are going to fall off, Lisuna. If they do, you’re carrying them home as well. | complaining, comic, out of breath | Big, silly complaint. | If my hands die, Lisuna, you will carry those home too. | comic complaining
asha_long_10 | Asha | Dara huse lirelsa tesensa mauhas romatami romaruu. Ta nuve kei. | Dara still ties a ferry knot on the landing post every evening. In case. | quiet, private, careful | The voice drops. “In case” stands alone, and she doesn’t say in case of what. | Dara ties a boat knot at the stone every dusk. If he comes home. | quiet, private
asha_long_11 | Asha | Dara silo ma thasvatha: ta hentilsen. Kithatamo lenutha: mauhas ensu nuvilsen. Ta lenutha: kitha ko suliltha kei, ta huse suliltha. | She won’t let anyone say he’s dead. The ledger says the ferry came back empty. She says if it lied about that, it lied about everything. | quiet, loving, worried about her | She loves Dara for this and she is frightened by it. The last part is Dara’s own stubborn voice coming out of Asha’s mouth. | Dara doesn’t want to hear: he died. The book says: the boat came home empty. She says: if the marks lied about that, they lied about all of it. | quiet, loving, worried
asha_long_12 | Asha | Si kastila tohu kei, tale vaalusa aaka. Tale tesa ma aaka. | If this is about the Castilians, they’re down on the beach. Not up here. | gentle, guessing, trying to help | She is offering Lisuna a way to say it. | If you fear the Castilians, they are on the sand. They are not here. | gentle, guessing
asha_long_13 | Asha | Si le Aulinai. Ne theke ethonluu ne sile nerethu sililtha. Kathu lumi, aan vumon. | You and Aulinai. I used to hear you both before I saw you. Two sets of feet and one laugh. | warm, wistful | The last three words are the point, so give them room. | You and Aulinai. Before I saw you I always heard you. Four feet, one laugh. | warm, wistful
asha_long_14 | Asha | Ne ulunsa ta kauthes siloka. | I keep thinking I hear her on the terraces. | low, uneasy, half embarrassed | She has not told anyone this. | In the fields I hear her again, I think. | low, uneasy
lisuna_long_03 | Lisuna | Ta voi aa kei, ta… Aulinai aane? Si hen nelone? | Do you think she’s still… herself? Wherever she is. | hesitant, very quiet, frightened to ask | The gap after “tah” is her looking for the word. | Wherever she is, is she… Aulinai? What do you think? | hesitant, frightened to ask
asha_long_15 | Asha | Ne nelotha: olvun kuthe kei, olvun vastaruu. Olvun hen nomaruu, ne ma tensitha. | I think the woods keep what they take. I don’t know what they give back. | slow, serious, honest | Not a spooky voice. She has thought about this a lot. | I think: if the woods take, the woods keep. What the woods give, I don’t know. | slow, serious
asha_long_16 | Asha | Si ta theke kei, taki ma lason. Laumen mavisel ma lason. Neki nale. | If you ever see her, don’t sing to her. Not the last line. Promise me. | urgent, low, making her promise | The jokes are gone. Lisuna already has seen her, and says nothing. | If you see her, don’t sing to her. Don’t sing the end of the song. Swear it to me. | urgent, low
asha_long_17 | Asha | Si ma lenu kei, ko kehi aatha. Ne huthin silen vumon thasvatha. | You don’t have to talk about her. I just miss the noise. | gentle, backing away from it | She leaves the door open and walks on. | If you don’t say, that is good. I only want your two laughs. | gentle, backing off
asha_long_18 | Asha | Si thasva kei, ne siki nesas laume hetiontha. Laume mavisel ma heti. Taloki ko ma nomatha. | I’ll teach you the harvest song, if you like. Not the last line. Nobody gets the last line. | brighter, playful, a rule behind it | A present, with a rule attached. She smiles through the first part only. | If you want, I will teach you the harvest song. The end of the song is not taught. I give that to nobody. | brighter, a rule behind it
asha_long_19 | Asha | Nen inu lenuruu: olvun siki lason kei, thota. | My mother used to say: if the woods sing back, stop. | quiet, passing on a warning | Her mother’s voice for the second half. Stop dead on the last word. | My mother always said: if the woods sing to you, stand still. | quiet, a warning handed down
asha_long_20 | Asha | Aulinai ela hoka kei, ta nerethu ithiltha, ilu leniltha: miholo ithiltha. | When Aulinai carried it, she always drank the first mouthful and blamed the hill. | fond, nearly laughing, tired | The joke is in the last two words. | When Aulinai carried water she always drank, then said: the hill drank it. | fond, nearly laughing
asha_long_21 | Asha | Ithe. Ne ma lenontha. | Go on. I won’t tell. | conspiring, kind | She is holding the jar out. A gift, made small. | Drink. I will not say. | conspiring, kind
asha_long_22 | Asha | Teku lenu: miholo ithiltha. | Now blame the hill. | dry, tender | Nearly nothing. It is Lisuna’s turn to be the one who drinks. | Now say: the hill drank it. | dry, tender
asha_long_23 | Asha | Rimankul nasi kauthes aikontha. Si nera tolonka. | We’ll have to come back in the morning. You’re coming with me. | practical, tired, not angry | She is weighing an almost empty jar. The second sentence isn’t a question. | Tomorrow we will come again. You will go with us. | practical, tired
asha_long_24 | Asha | Himal selasa taloli ko kaivo evalruu. Ne humeisa ma kulontha. | You walked me round that wall like it was a grave. I’m not going to ask tonight. | quiet, exact, worried for her | She has noticed everything. Leave a long gap in the middle. | Beside a grave people walk like that. Tonight I will not ask. | quiet, exact
asha_long_25 | Asha | Rimankul si neki lenonka. | Tomorrow you’re going to tell me. | calm, certain, kind | A deadline from somebody who loves her. | Tomorrow you will tell me. | calm, certain
asha_long_26 | Asha | Le Lisuna. Tolmi tutho ma kosviltha. Ne tekaavi kosave te ela hokiltha. | And Lisuna. The path under the fold isn’t washed out. I filled this jar from that side this morning. | gentle, letting her know she knows | Thrown back from the doorway. No triumph in it at all. | And Lisuna. The road below did not break. Today I carried this water from there. | from the doorway, gentle
asha_long_27 | Asha | Rimankul tesaki aiko. Ne siki nesas laume hetiontha. | Come by tomorrow. I’ll teach you the harvest song. | warm, a peace offering | Normal life. She means to be alive tomorrow. | Come here tomorrow. I will teach you the harvest song. | warm
asha_long_28 | Asha | Ne laumen mavisel ma lasonontha. | Not the last line. | nearly smiling | The smile is only in the breath. | I will not sing the end of the song. | nearly smiling
asha_walk_01 | Asha | Ne muhaa tolmira tolontha! | I’m taking the short way! | calling out from behind, fed up, not joking | Called across nine metres. This is the danger in the mission. | I will go by the short road! | calling, fed up
asha_walk_02 | Asha | Lisuna! Tavu. | Lisuna! Wait for me. | calling out from behind, out of breath | Called from about seven metres. | Lisuna! Wait. | calling, out of breath
asha_walk_03 | Asha | Lisuna! Rimankul nera ko ithontha. | Lisuna! That’s our water for tomorrow. | sharp, alarmed | The jar is slopping. | Lisuna! Tomorrow we will drink that. | sharp, alarmed
asha_walk_04 | Asha | Huse ela aailtha. Rimankul neran ela aailtha. | That was all of it. That was our water for tomorrow. | quiet, disappointed | Not shouting is worse. | That was all the water. That was our water for tomorrow. | quiet, disappointed
asha_walk_05 | Asha | Ne tera ma ranolontha. Si thasva kei, si ranol. | I’m not running with this. You run, if you like. | flat, unmoved, balancing a jar | She does not change pace. | I will not run with this. If you want, you run. | flat, unmoved
asha_walk_06 | Asha | Si hensi henene? Thota. Kaumoti heme theke kei, ko kaivo evalruu. | Why are you creeping? Get up. You look like a fox at a hen house. | amused, baffled | The player is crouching for no reason. | Why do you hide? Stand. When an ash wolf sees a hen it walks like that. | amused, baffled
asha_walk_07 | Asha | Nasi hen tavune? | Are we waiting for something? | polite, puzzled | After five seconds of standing still. | What are we waiting for? | polite, puzzled
asha_walk_08 | Asha | Si huse humei tesa nen ela nalonne? | Are you going to stand there holding my water all night? | teasing, impatient | If Lisuna has the jar. | Will you hold my water here all night? | teasing, impatient
asha_walk_09 | Asha | Nen nute, Lisuna. | My arms, Lisuna. | suffering, comic | If Asha has the jar. | My hands, Lisuna. | suffering, comic
asha_walk_10 | Asha | Oren tesen vastatha, ilu si kauthes ko theketha. | You keep looking up at Oren’s wall. | casual, watching her | Lightly. She is not being light. | Oren keeps stones, and you look at that again. | casual, watching her
lisuna_walk_01 | Lisuna | Keremi. Ne neliltha: ne keremi sililtha. | The goats. I thought I heard the goats. | caught, grabbing the first thing | “Goats” too fast, then a repair. | Goats. I thought I heard goats. | caught out
asha_walk_11 | Asha | Keremi nerethu hularuu. Ko keremin neti. | Goats always scream. It’s what they’re for. | dry, dropping it, for now | Deadpan. | Goats always call. That is a goat’s work. | dry
asha_walk_12 | Asha | Kehi. | …All right. | slow, not all right | One word with a whole breath in front of it. | Good. | slow, not all right
asha_back_01 | Asha | Si tesa aatha. Ne siki lenutha. | There you are. As I was saying. | unruffled, picking up where she left off | Lisuna ran ahead and has come back. | You are here. I am telling you. | unruffled
asha_back_02 | Asha | Si nen vanu ma sililka. | You didn’t hear a word of that, did you. | fond, resigned | Flat. It isn’t a question. | You heard no word of mine, I think. | fond, resigned
asha_back_03 | Asha | Ne kauthes lenontha. Si tihun aailtha, olvunki. | I’ll start again, since you were halfway up the hill. | patient, pointed | Sweetly. | I will say it again. You were far, uphill. | patient, pointed
asha_back_04 | Asha | Ne lenutha, Lisuna. | I was talking, Lisuna. | mild, a raised eyebrow | | I am speaking, Lisuna. | mild
asha_back_05 | Asha | Lisuna. Ne siki lenutha. | Lisuna. I was talking to you. | firmer, still kind | | Lisuna. I am speaking to you. | firmer
asha_back_06 | Asha | Ilu. | Anyway. | brisk, moving on | One word. | Then. | brisk
asha_back_07 | Asha | Ne hen lenilne? | Where was I. | to herself, finding her place | | What did I say? | to herself
asha_back_08 | Asha | Ma ko. Ne ko vastontha. | Never mind. It’ll keep. | giving up on it lightly | She has been cut off twice. A small hurt under it. | Not that. I will keep that. | giving up on it
''')
M.L('''
asha_hum_01 | Asha | mm… mm-mm… mm… mm-mm-mm… | Asha hums under her breath: the barley song, the one you work to. | humming softly while walking uphill with a load, a slow work song, no words | Eight to ten seconds. You need a tune before you can do this one, so leave it if there isn’t one yet. | | hums | lang=Sound; under=about 8 s
lisuna_long_thought_01 | Lisuna | Ta kosa aatha, tesen lotunsa. Oren tan tami vastatha. | He’s up there. Behind the wall. Oren has a peg through his rope. | a quiet thought, guilty | While Asha talks about Dara’s knots. | He is there, behind the stone. Oren keeps his rope. | thought, walking
lisuna_long_thought_02 | Lisuna | Taki lenu. Ne taki lenu kei, nera veesaki aiko ethonluu Dara tensonka. | Tell her. Tell her, and Dara will know before we reach the door. | a quiet thought, torn | An order to herself, then the reason she can’t. | Tell her. If I tell her, Dara will know before we come to the door. | thought, walking
lisuna_long_thought_03 | Lisuna | Nasi thethel aatha. Lotunki ma theke. | Nearly there. Don’t look back at the wall. | a quiet thought, holding on | | We are near. Don’t look back. | thought, near the door
lisuna_long_thought_04 | Lisuna | Inu huva ma tensitha. Ilu tureen kosvuruu. | Mother is grinding. She grinds when she can’t sleep, and she hasn’t slept. | a quiet thought, worried | During the open day, near the house. | Mother doesn’t know how to sleep. Then she breaks millet. | thought, open day
lisuna_long_thought_05 | Lisuna | Aulinai sisun elaveesasa nomaruu, ilu vumonruu. Tan thauto uhuun aailtha. | Aulinai used to put her whole face in the spring and come up laughing with her hair full of water. | a quiet thought, tender | During the open day, at the spring. | Aulinai always gave her face to the spring, then laughed. Her hair was wet. | thought, open day
''', optional=True)
M.optional_title = 'the humming and her thoughts'
M.optional_note = 'The thoughts are Lisuna, inside her own head, as in the opening film. In the game all of these are text on the screen today. Record them only if you want to hear them.'

M.h('The spring')
M.d('Before this: in the morning Lisuna found Oswin in Oren’s fold and promised to keep it quiet. The day is open until dusk, and the player can go anywhere.')
M.say('lisuna_long_thought_04', 'lisuna_long_thought_05')
M.shot('C01 / Dusk at the spring (storyboard 1)', 'Two-shot, orange light going blue. Asha lifts a full jar onto her hip. SOUND: water.')
M.say('asha_long_01')
M.h2('Player action: take the jar')
M.cue('B01', 'If Lisuna carries it she has to go gently or it spills. If she says nothing Asha carries it, and walks slower. Each way has some lines of its own.')
M.say('lisuna_long_01')
M.h('The walk')
M.shot('C02 / Side by side (storyboard 2)', 'LIVE POV, no cuts. Asha walks beside her if Lisuna keeps her pace, and falls behind if she doesn’t. The lines come as they walk. If Lisuna gets too far ahead Asha stops talking, and starts again when she is back.')
M.h2('If Lisuna carries the jar')
M.say('asha_long_07', 'asha_long_08', 'asha_long_02')
M.h2('If Asha carries it')
M.say('asha_long_03')
M.h2('Player action: lie')
M.shot('C03 / The question (storyboard 3)', 'LIVE POV. The question stays open for five seconds. Say something, or let it pass.')
M.say('lisuna_long_02', 'asha_long_04')
M.h2('If she says nothing')
M.p('The first one if Lisuna has the jar, the second if Asha does.')
M.say('asha_long_05', 'asha_long_06')
M.h2('Further on')
M.say('asha_long_09', 'asha_hum_01')
M.cue('B02', 'The next two only come if Lisuna has walked right beside her for a few seconds.')
M.say('asha_long_10', 'lisuna_long_thought_01', 'asha_long_11', 'lisuna_long_thought_02')
M.p('If Asha is still carrying the jar:')
M.say('asha_long_12')
M.h2('Past the fold')
M.say('asha_long_13', 'asha_long_14')
M.h2('Player action: ask about Aulinai')
M.say('lisuna_long_03', 'asha_long_15', 'asha_long_16')
M.h2('If she doesn’t ask')
M.say('asha_long_17')
M.h2('Nearly home')
M.say('asha_long_18', 'asha_long_19', 'lisuna_long_thought_03')
M.h('What Asha says about how you walk')
M.cue('B03', 'These can come at any time and depend on what the player does.')
M.h2('Falling behind, or running ahead')
M.say('asha_walk_02', 'asha_walk_01')
M.cue('B04', 'If Lisuna doesn’t come back, Asha really does take the short way, and the mission turns into Get to Asha.')
M.h2('Spilling the water')
M.say('asha_walk_03', 'asha_walk_04')
M.h2('Running, creeping, standing still')
M.say('asha_walk_05', 'asha_walk_06', 'asha_walk_07', 'asha_walk_08', 'asha_walk_09')
M.h2('Looking up at the wall')
M.say('asha_walk_10', 'lisuna_walk_01', 'asha_walk_11', 'asha_walk_12')
M.h2('Starting again after she was cut off')
M.say('asha_back_01', 'asha_back_02', 'asha_back_03', 'asha_back_04', 'asha_back_05', 'asha_back_06', 'asha_back_07', 'asha_back_08')
M.h('Asha’s door')
M.shot('C04 / The door (storyboard 4)', 'Two-shot at the doorway, warm light from inside. The jar goes down on the stones.')
M.h2('If Lisuna carried it and hardly spilled')
M.say('asha_long_20', 'asha_long_21')
M.d('Lisuna drinks. Asha takes the jar back and doesn’t.')
M.say('asha_long_22')
M.h2('If Lisuna carried it and spilled a lot')
M.say('asha_long_23')
M.h2('If Asha carried it herself')
M.say('asha_long_24', 'asha_long_25')
M.h2('If Lisuna lied about the path')
M.say('asha_long_26')
M.h2('If Lisuna asked about Aulinai')
M.say('asha_long_27', 'asha_long_28')
M.cue('B05', '“Go home to Mother.” The night is open. The next mission is The Third Morning.')

M.experience = 'A nice walk with a friend. The whole time, you are steering her past something and hoping she doesn’t look up.'
M.beats = [['B01', 'Asha, a full jar, the sun going.', 'Carry it for her, or walk beside her.'], ['B02', 'She talks. The closer you stay the more she says.', 'Keep her pace. Lie, answer, or say nothing.'], ['B03', 'She notices everything.', 'Don’t run, don’t spill, don’t stare at the wall.'], ['B04', 'She loses patience.', 'Go back to her.'], ['B05', 'Her door.', 'Drink. Go home.']]
M.remembers = [['lied about the path', 'Asha knows by the time they reach the door. Ralena hears about it in the morning.'], ['asked about Aulinai', 'Asha offers to teach her the harvest song.'], ['how much water was left', 'A shared drink, or another trip in the morning.'], ['walked her home', 'Asha remembers that Lisuna wouldn’t say why.'], ['lost her', 'Asha takes the short way, under the fold.']]
M.true = ['Asha is funny. ||If the walk isn’t fun the ending doesn’t land.', 'The last line of the song. ||Asha is serious about not singing it. She never explains why, and neither should the take.', 'She already loves Dara’s knots. ||Everything she says about the ferry, she says about somebody she goes home to.']
M.how = ['It is a long list because the walk changes with what the player does. If you want to split it, do `asha_long_01` to `_28` first. The `asha_walk` and `asha_back` lines are the small reactions.', 'Lines on the walk play by themselves. Keep them natural. The game can wait for the take.']
M.keilan_notes = ['Every line was run through the Keilan checker. It read most of them as right, and none as wrong. It asks for a second look at the ones where the Keilan says the thing another way, such as “since when do you wait here” for “how long have you been waiting”.',
    'The end of the song. ||“The last line” is “laumen mavisel”, the end piece of the song. Mavisel is the crisp end of the loaf from the birthday supper.', 'The fox. ||There is no fox in Keilan, so Asha uses the ash wolf.', 'The woods. ||What the woods do ends in -ruu, the ending for how things always are.']
M.readme = '''## Hooking the voices up [G]

- The walking talk is `055zzze-lisuna-talk.js`. `show(l)` puts a line up for `dur(l)` seconds; use the take's own length plus about 0.6 s when there is one, and place the sound at Asha (`c117` cast position) so she is quieter when she falls behind.
- A line that is cut off (`cutOff`) must fade its take in about 0.15 s, and play from the start when she says it again.
- The spring and the door are pages; their lines need rows in `TAKES` in `055zzzzy-supper-voices.js`.'''
