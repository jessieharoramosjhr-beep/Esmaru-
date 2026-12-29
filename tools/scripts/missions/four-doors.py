# A new opening. Jessie, 28 December 2026: "How can we level up the intro for the game where lisuna introduces the game?" She chose the walk home told
# with how each thing is known ("Let's do your pick", then "Perfect let's do it"). It would take the place of the film in tools/lisuna/film.js. Nothing is built.
M.unbuilt = True
M.all_in = 'all recorded by Jessie (21 files, 28 December 2026: 15 lines and 6 sounds). They are in game/audio/voice, and nothing plays them yet'
M.title = 'Four Doors'
M.folder = 'lisuna/day-01/four-doors'
M.sub = 'Lisuna, the evening she turns eighteen. The opening of the game. Playable screenplay, gameplay direction, build brief and voice lines for Lisuna, Ralena, Ivo and Asha'
M.status = '**Written, not built.** It would take the place of the opening film, *The Second Knock*, and lead straight into *A Place at Supper*. Jessie chose the idea and its six steps on 28 December 2026. She has recorded all 21. What is marked [P] is still a proposal.'
M.intro = [
    'Lisuna has been sitting on a rock watching the sea, and she is late for her own birthday supper. She walks home past three doors that nobody opens, and stops at one of them. Then she comes to the fourth, where the light is on and her mother is burning the bread. It takes about eighty seconds, and the player walks every step of it.',
    'Scene contract. ||[S Jessie] The walk, the four doors, the rule about how you know a thing, the two knocks, the burning bread and Asha humming before the title. [P] The wording, the things you can see at each door, Ivo and Ralena shouting inside, the four lines that only play if the player does something unusual, and all the gameplay direction and numbers.',
    'Why it opens this way. ||The film we have now tells the player about the birthday, the knocks, Aulinai and the ship, and then the player plays all four. This one stops before supper. The player learns the two knocks with their own hand, hears nobody answer, and hears Lisuna say Aulinai isn’t coming back. She is wrong before the meal is over.',
    'The rule. ||In Keilan the last piece of the verb says how you know: *-tha* I saw it, *-sen* I was told, *-ka* I worked it out, *-ruu* it came down from the dead. Here the voice catches for a moment just before that last piece, and the caption says it in words. That is all the explaining there is.',
    'Language rule. ||Everybody speaks Keilan. Each line gives the Keilan that is spoken, then the English in italics. Record only the Keilan; the English is the caption. No new words were needed.',
    'Who is in it. ||Lisuna Reed, 18. Inside the house, never seen: Ralena, 50, her mother; Ivo, 32; Asha, 32, humming. Aulinai, 19, is only a door.']
M.frame_note = 'No captures yet: nothing is built. The storyboard is written to be drawn.'
M.frames = []
M.voices = {
    'Lisuna': '18. The same voice as her other takes. She is talking to herself on a path she has walked every day of her life, so it is low and close, and nobody is being told a story. She is dry before she is sad. The only door she speaks to is Aulinai’s.',
    'Ivo': '32. The same voice as his supper takes. He is enjoying himself. Heard through a wall.',
    'Ralena': 'Lisuna’s mother. The same voice as her supper takes. Busy, happy, caught out and not admitting it. Heard through a wall.',
    'Asha': '32. The same voice as her supper takes. No words here: one laugh, and the harvest song without its last line.'}
M.L('''
lisuna_doors_01 | Lisuna | Si nen vaanasa molu lenu kei, si leve lenuruu: ne kaivo tensitha. | In my language you can’t just say a thing. You have to say how you know it. | low, dry, to herself, as if someone had asked | Not a lesson. She is thinking about something Dara would say, and half smiling at it. | If you say a thing in my language, you also say: how I know it. | low, dry | say=low, close, dry, half smiling
lisuna_doors_02 | Lisuna | Taaren tamoki nuvetha. | The sun’s going home. I saw it. | easy, the smallest shrug in it | The player is looking at the same sun. This is the whole lesson, so keep it plain. Catch before the last piece, *-tha*. | The sun goes to its house. I saw it. | easy | say=easy, quiet, plain
lisuna_doors_03 | Lisuna | Te tamosa kivoli aailsen. Venatamo aikilsen. | There were children in this house. A ship came. I was told. | level, not slowing down | It was before she was born and she has said it so often it has gone smooth. The last piece, *-sen*, is where it isn’t smooth. | In this house there were children. A ship came. I was told. | level | say=quiet, level, matter-of-fact
lisuna_doors_04 | Lisuna | Te tamon taloli thusan nuvilsen. Nera veesa ma kaalaruu. | The people in this one came home hungry. We don’t open the door. The dead told us. | quieter, not frightened, careful | She drops her voice going past, the way you would near somebody asleep. *-ruu* is long and low. | The people of this house came home hungry. We do not open the door. It came down from the dead. | quieter, careful | say=hushed, careful
lisuna_doors_05 | Lisuna | Tavi. Te: Ne tesa aatha. | Two knocks. It means I’m here. | warm, to the door | She has just done it. She says it the way she must have said it when they were six. | Two. This: I am here. | warm, to the door | say=soft, warm
lisuna_doors_06 | Lisuna | Aulinai? | Aulinai? | hardly any voice, already knowing | A question she doesn’t expect an answer to. Not a call. It must not sound like the one at supper. | Aulinai? | hardly any voice | say=whispering, gentle
lisuna_doors_07 | Lisuna | Tekaavi nen vikakaavi aatha. Si tesa ma aatha. | It’s my birthday today. You’re missing it. | teasing, and it doesn’t hold | The first half is a joke between friends. The second half was meant to be one too. | Today is my birthday. You are not here. | teasing, then not | say=teasing, soft
lisuna_doors_08 | Lisuna | Ta ma nuvonka. | She isn’t coming back. I worked it out. | plain, turned away from the door | Now she is talking about her and not to her. The longest catch in the scene comes before *-ka*. | She will not come home. I worked it out. | plain, about her | say=flat, quiet
ivo_doors_01 | Ivo | Ralena! Sin mavi volsetha! | Ralena! Your bread is burning! | shouting across a room, delighted | He has been waiting all evening for something to blame on her. | Ralena! Your bread burns, I see it! | inside, delighted | say=shouting, delighted, laughing
ralena_doors_01 | Ralena | Ma volsetha! | It is not! I’m looking right at it! | shouting back, indignant, lying | She puts “I saw it” on the end of something that isn’t so. It is only bread. | It does not burn, I see it! | inside, indignant | say=shouting back, indignant
lisuna_doors_09 | Lisuna | Tekaavi nen husuha meisilma meis aatha. Nen inu mavi volsetha. | I’m eighteen today. My mother is burning the bread. I saw it. | warm, a laugh held in | The first time tonight she has been glad about how she knows something. | Today my years are eighteen. My mother burns the bread, I see it. | warm, nearly laughing | say=warm, holding back a laugh
lisuna_doors_10 | Lisuna | Mana. Ko ma kaala. | No. Don’t open that one. | quick, low, sharp | Only if the player tries to knock at the tied door. She takes her hand back. | No. Do not open that. | only if you knock at the tied door | say=quick, sharp whisper
lisuna_doors_11 | Lisuna | Ne tan tamo eval kei, tavi nokutha. | I still knock when I pass her house. | a little ashamed of it | Only if the player walks straight past Aulinai’s door. It turns her round. | If I walk past her house, I make two. | only if you walk past | say=quiet, a little ashamed
lisuna_doors_12 | Lisuna | Tavi. Eto meis. | Two. Never three. | gently strict | Only if the player knocks a third time. It was their rule. | Two. Never three. | only if you knock again | say=soft, gently strict
lisuna_doors_13 | Lisuna | Nen inu tavutha. | My mother’s waiting. | light, guilty | Only if the player wanders off or stands still for a long time. | My mother waits, I saw it. | only if you wander off | say=light, a little guilty
''')
# The catch before the last piece of the verb. No space after the dots there: it is one word.
M.act = {
    'lisuna_doors_01': '[low, dry, half smiling] See nehn vaah-nah-sah moh-loo leh-noo kay... see leh-veh leh-noo-rooh: [quieter] neh kye-voh tehn-see-thah.',
    'lisuna_doors_02': '[easy, quiet, plain] Taah-rehn tah-moh-kee noo-veh...thah.',
    'lisuna_doors_03': '[quiet, level, matter-of-fact] Teh tah-moh-sah kee-voh-lee aah-eel-sehn. [short pause] Veh-nah-tah-moh... [quieter] eye-keel...sehn.',
    'lisuna_doors_04': '[hushed, careful] Teh tah-mohn tah-loh-lee thoo-sahn noo-veel-sehn. [short pause] [lower, slower] Neh-rah veeh-sah mah kaah-lah...rooh.',
    'lisuna_doors_05': '[soft, warm, almost smiling] Tah-vee. [short pause] Teh... neh teh-sah aah-thah.',
    'lisuna_doors_06': '[whispering, gentle, not expecting an answer] Ow-lee-nye?',
    'lisuna_doors_07': '[teasing, soft] Teh-kaah-vee nehn vee-kah-kaah-vee aah-thah. [long pause] [the smile gone from her voice] See teh-sah... mah aah-thah.',
    'lisuna_doors_08': '[slow breath out] [flat, quiet] Tah mah noo-vohn......kah.',
    'ivo_doors_01': '[shouting, delighted, laughing] Rah-leh-nah! Seen mah-vee vohl-seh-thah!',
    'ralena_doors_01': '[shouting back, indignant] Mah vohl-SEH-thah!',
    'lisuna_doors_09': '[warm, quiet] Teh-kaah-vee nehn hoo-soo-hah may-seel-mah mays aah-thah. [short pause] [holding back a laugh] Nehn ee-noo mah-vee vohl-seh...thah.',
    'lisuna_doors_10': '[quick, sharp whisper] Mah-nah. Koh mah kaah-lah.',
    'lisuna_doors_11': '[quiet, a little ashamed] Neh tahn tah-moh eh-vahl kay... [softer] tah-vee noh-koo-thah.',
    'lisuna_doors_12': '[soft, gently strict] Tah-vee. [short pause] Eh-toh mays.',
    'lisuna_doors_13': '[light, a little guilty] Nehn ee-noo tah-voo-thah.'}
M.sounds = [
    ('lisuna_doors_walk', 'Lisuna, climbing the path. Easy breathing, a girl who does this every day', '[breathing steadily, a little out of breath] Hah... hah... hah... [relaxed breath out] hooo... hah... hah.'),
    ('lisuna_doors_listen', 'Lisuna, at Aulinai’s door. She holds her breath to hear better, then lets it go', '[quick breath in] Hah. [long pause] [slow, shaky breath out] Haaaah...'),
    ('lisuna_doors_laugh', 'Lisuna, hearing her mother lie about the bread', '[surprised laugh through her nose] Hmf! [giggling quietly] heh heh heh.'),
    ('ivo_doors_laugh', 'Ivo, inside. Big, helpless', '[laughing loudly, helpless] Ha ha ha ha! [wheezing] hah... ha ha!'),
    ('asha_doors_laugh', 'Asha, inside, over the top of Ivo', '[bright, warm laugh] Ha ha ha! [catching her breath] ahh... heh heh.'),
    ('asha_doors_hum', 'Asha, inside, humming the harvest song. She stops before the last line', '[humming softly, warm, a slow work song] Mmm mmm-mmm... mmm mmm. [breathes in] Mmm mmm-mmm... mmm mmm. [breathes in] [humming slower, quieter] Mmm mmm-mmm... mmm...')]
M.setup = [('Model', 'Eleven v4. It has to be v4: older models don’t read exact sounds.'), ('Stability', 'Start near 45. Go lower, near 35, for the whisper at Aulinai’s door if it comes out flat.'), ('Similarity', 'Around 75.'),
    ('Voice', 'The same voice each person already has in your other takes.'), ('Save as', 'MP3, 44.1 kHz, mono, under the name in the box.')]
M.phone_sub = 'The new opening: Lisuna walks home.'

M.h('The rock')
M.d('EXT. THE SHORE BELOW THE VILLAGE. LAST LIGHT. This is the main menu. Lisuna sits on a rock with her back to us and the wind in her hair. The sun is a hand above the sea. We never see her face.')
M.cue('B00', 'The title screen and the opening are one shot. [S Jessie, 28 December, on the menu] “I want her to be sitting on a rock on the shore with the wind blowing on her hair.” [S Jessie] “These two tasks could coincide.” The buttons and the name sit to one side and never cover her. Only the sea and the wind.')
M.shot('C00 / The menu (storyboard 1)', 'Wide and still, a little behind her and to one side, with more sea than land. Her hair and the water are the only things that move. Now and then her thumb rubs her bare wrist.')
M.h2('Player action: choose The Story')
M.d('The buttons fade, and then the name. She lifts her head as if she has just noticed how late it is. She looks over her shoulder toward home, with her hair across her face. She gets up, brushes the sand off her skirt and starts for home.')
M.cue('B00a', 'Her walk home is the loading screen. [S Jessie, 28 December] “Her walking should be like the loading thing, but have it look natural.” There is no bar, no message and no spinner, and nothing that says the game is busy. The player watches her go along the shore until the island is ready, and then the next footstep is theirs.')
M.shot('C00a / Along the shore (storyboard 2)', 'One walk in four unhurried shots, about a minute long, and most players will only see the start of it. (1) She steps off the rock onto black sand, and her footprints begin. (2) Beside her, with the sea beyond. The foam comes up to her feet and she steps round it without looking. (3) Behind her and closer: hair, shoulders, her thumb on her wrist, a hand on a boulder as she climbs over the rocks. (4) Far off, she is small under the slope, and there is smoke above her.')
M.note('What makes it natural. ||She never takes the same step twice and nothing ever loops. She slows on soft sand and lengthens on hard. She looks at the sea once, at the smoke once, and at her feet on the rocks. Her feet press into the sand and stay where they land. Her skirt and hair answer the wind that the water answers. She is late, and she isn’t rushing.')
M.note('The hand-over. ||When the island is ready the walk doesn’t stop and doesn’t fade. It goes on to her next footfall, and the cut to the path lands on that same foot, at the same pace, with the sea and the wind running straight through. Never before she has taken six steps, however fast the phone is. It comes about 260 feet (80 metres) from home, before the first of the three doors, so the player walks past all of them. If a phone needs longer, she goes on walking in the far shots until it is ready. (Changed 29 December 2026 with Jessie.)')
M.cue('B00b', 'If the game starts to lag, she pauses. [S Jessie, 28 December] “If it’s starts lagging, she pauses naturally and the wind blow than she continues walking.” The pause always comes before the player can see a stutter. She slows over two steps, stops, and a gust comes in off the sea: hair first, then her skirt, then the grass behind her. When the game has caught up the gust drops, and she walks on.')
M.d('Each time she stops for a reason of her own. Once she turns her face to the water and listens. Once she catches her hair and holds it out of her eyes. Once she looks back at the rock, as if she had left something there.')
M.note('Rules for a pause. ||It is never the same one twice. It lasts as long as it has to: one gust, or two or three with a quiet moment between them, and never less than about three seconds, so it doesn’t look like a hitch. She breathes, shifts her weight and blinks the whole time. The wind and the sea never stop. On a fast phone there may be no pause at all.')
M.note('If a slow phone needs longer than the whole walk. ||The last pause is on the last of the sand, looking at the sea, and she can stand there as long as it takes. When it is ready she turns for home, and that turn is the cut.')
M.note('If the live menu is turned off, or the game starts from a replay. ||BLACK, with the sea and the wind, and then the path.')

M.h('The sun going home')
M.d('Bare feet on a path. The sea is behind her now, and goats are somewhere up the slope.')
M.cue('B01', 'The picture comes up with the player already in control and Lisuna already walking. No menu, no title, no “press to start”, no objective in the corner. A small stick shows at the bottom of the screen for two seconds and goes. The left stick walks her, the right stick looks. Pushing the stick all the way gives a quicker walk and not a run. She has no pole and no knife: they are at home, and she picks the pole up later tonight.')
M.shot('C01 / The path (storyboard 3)', 'Behind her, low, at walking pace. The village is ahead and above, round stone houses with grass on their roofs, with the last sun on their walls. Her own shadow goes up the path in front of her. Smoke stands over some of the roofs. Over most of them there isn’t any.')
M.d('EXT. THE PATH UP FROM THE SHORE. LAST LIGHT. Lisuna, eighteen today, has been watching the sea again and is late. Her hair stops at the middle of her back. One wrist is bare, with a paler band round it where she has worn a cord for years.')
M.note('Animation. ||A tired, easy walk uphill, leaning into it where it is steep. Now and then her thumb rubs the bare place on her wrist, looking for the cord that isn’t there. She does it three times before the end and nobody mentions it.')
M.note('Sound, no words. ||`lisuna_doors_walk` once, under the first steps.')
M.cue('B01a', 'The first line starts on its own after about six steps. If the player stops, she still says it. Nothing in this scene waits for a button except the knocks.')
M.say('lisuna_doors_01')
M.d('She looks back over her shoulder. Behind her the sun is touching the sea, and the shot turns with her to see it. She keeps walking.')
M.say('lisuna_doors_02')
M.shot('The caption', 'The words “I saw it” come up a moment after the rest, as her voice reaches the end of the word, and in the ochre of her cord. Every “I was told”, “the dead told us”, “I worked it out” and “I saw it” in this scene does the same. The game never explains the color.')
M.note('Implementation: ||the late words start when the take reaches its catch, not on a guess. The five times are measured from the recordings and kept beside each take.')

M.h('The first door')
M.cue('B02', 'The path narrows between two houses, so the player passes close to the first without being told to. Coming within about ten feet starts the line. There is no prompt. The door can still be knocked on, once or as often as they like, and nothing comes of it.')
M.shot('C02 / The open roof (storyboard 4)', 'From inside the ruin, looking out through the doorway as she goes by. The roof has fallen in and grass grows on the floor. On the ledge by the door, at the height a small child can reach, stands a goat made of clay. It has been there for a long time. Nobody has moved it.')
M.d('Lisuna’s fingers trail along the wall as she goes by. They lift over the goat without touching it.')
M.say('lisuna_doors_03')
M.note('Animation. ||The near hand reaches for the wall by itself when she is an arm’s length away, whichever side the player walks on. If they keep to the middle of the path, she only turns her head to the goat.')
M.note('If the player knocks here. ||A hollow sound that goes on a little too long, because there is no roof to hold it. She waits half a second and walks on.')

M.h('The second door')
M.shot('C03 / The rope (storyboard 5)', 'Beside her, with the door behind. This house is whole. Its door is tied shut from the outside, three turns of rope and a good knot. The boards are gray with age. The rope is new.')
M.d('She changes sides. She doesn’t hurry, but she crosses to the far edge of the path, and her hand comes off the wall.')
M.cue('B02a', 'The stick gets heavier toward the tied door and lighter away from it, so the player feels her not wanting to. They can push through it. The goats have gone quiet, and the wind drops with them.')
M.say('lisuna_doors_04')
M.d('Behind the door, nothing. Let the player listen for it anyway.')
M.note('Sound. ||Nothing is hidden in the silence. No breath, no scratch. A player who stands there for a minute hears a minute of nothing.')
M.h2('If the player goes up to the door to knock')
M.d('Her hand gets as far as the boards. She closes it and takes it back.')
M.say('lisuna_doors_10')
M.note('Memory: ||save that she reached for it. A second try moves her hand less, and she says nothing.')

M.h('The third door')
M.cue('B03', 'Lisuna slows down by herself and stops, facing the door. On the screen: the knock button, X, and nothing else. One press is one knock. The game waits for the second. It doesn’t ask for it and it doesn’t do it for them. A tap on the door does the same on a touch screen.')
M.shot('C04 / Aulinai’s door (storyboard 6)', 'Close on the door over her shoulder. In the wood, at the height of a child’s fist, are two worn dents side by side. There are two more higher up, and two more above those, as high as Lisuna’s hand is now.')
M.d('Swept step. No smoke. Somebody has kept the grass off the path here, and there is only one person it could be.')
M.h2('Player action: knock, and knock again')
M.d('Knuckles, then the same knuckles. They fit the dents. This is the same sound the player will hear at supper.')
M.note('Feel. ||A short tick in the controller for each knock, a third of a second apart if the player lets them be. If the second press takes longer, that is their knock, and the game keeps the gap.')
M.note('If they knock once and stop. ||Her hand stays up. After four seconds it knocks again by itself, softly. She has never once in her life knocked only one time on this door.')
M.say('lisuna_doors_05')
M.d('She waits. The controls are still the player’s: they can walk away. If they stay, there is wind, and there is the sea.')
M.note('Sound, no words. ||`lisuna_doors_listen`: she holds her breath to hear better. The wind and the sea drop by half while she does, and come back when she lets it go.')
M.say('lisuna_doors_06')
M.d('Nothing. She leans her forehead on the boards. She talks to the door.')
M.say('lisuna_doors_07')
M.d('She straightens up. Whatever she was going to say next, she says it to the path.')
M.say('lisuna_doors_08')
M.shot('C05 / From inside (storyboard 7)', 'The one shot nobody’s eyes could have. From inside the dark house, through the gap between two boards: Lisuna’s back, going away. Hold for three seconds on the empty path. Nothing moves, nothing breathes, nothing is there. The player can wonder.')
M.cue('B03a', 'If the player leaves early, she goes when they go. The lines they walked away from are not said, and they don’t come back. Only “She isn’t coming back” is always said, over her shoulder if it has to be. Supper needs it.')
M.h2('If the player walks straight past')
M.d('Six steps beyond the door she stops on her own and looks back at it.')
M.say('lisuna_doors_11')
M.d('She turns round. The player walks her back. This door can be reached late, but it can’t be left out.')
M.h2('If the player knocks a third time')
M.say('lisuna_doors_12')
M.h2('If the player wanders off, or stands still for a long time')
M.say('lisuna_doors_13')
M.note('Rules for that line. ||Once in the scene, after 25 seconds of standing still anywhere but Aulinai’s door, or when the player is 40 feet off the path. She turns her head toward home. No arrow and no wall.')

M.h('The fourth door')
M.cue('B04', 'The Reed House. Its door is open and the light comes out along the ground to meet her. The voices get clearer with every step, so the player hears the room before they see it. Ivo’s line starts about sixty-five feet out (20 metres), as the lit door comes into view, on its own. (Changed 29 December 2026 with Jessie: from his shout to the end of her last line is 18 seconds of recorded voice, and thirty feet is only 7 seconds of walking. Now she walks into the laughing.)')
M.shot('C06 / Home (storyboard 8)', 'Ahead of her, looking back up the path with the lit doorway at the edge of the frame, then behind her as she comes into the light. After three dark doors, a warm one. Shadows of people moving about. A good deal of smoke, and it isn’t coming out of the roof.')
M.say('ivo_doors_01', 'ralena_doors_01')
M.d('Ivo and Asha both go off laughing.')
M.note('Sound, no words. ||`ivo_doors_laugh`, `asha_doors_laugh`, one over the other. Then `lisuna_doors_laugh`, outside, close. The people inside are muffled by the wall and open up as she reaches the door.')
M.d('Lisuna has stopped just short of the light. For a moment she only listens to them. She wipes her face with the back of her bare wrist before anybody can see it.')
M.say('lisuna_doors_09')
M.d('She goes in. The player takes the last step.')
M.note('The last step. ||She stands there until the stick is pushed. If nobody pushes it, she stands there and the family goes on without her, for as long as it takes.')

M.h('The song that stops')
M.d('The light fills the frame and goes to BLACK. Inside, plates, somebody sitting down. Asha is humming while she works. It is the harvest song: the first line, the second, the third.')
M.note('Sound, no words. ||`asha_doors_hum`. She stops before the last line, as everybody always does. The take is 24.6 seconds, so it begins while Lisuna is still outside in the light, under the laughing, and only its end is heard over black.')
M.d('Silence, for as long as the last line would have taken.')
M.p('On the screen: “ESMARU. Those Who Come Home.”')
M.cue('B05', 'The title holds for five seconds and fades. The player is sitting at supper with her mouth full. A Place at Supper begins, and Ivo is telling Ralena to count the pieces.')

M.experience = 'A quiet walk in good light that keeps getting lonelier, and then a warm room. The player should want to go in as much as she does. By the time they sit down to eat they know what two knocks mean, they know nobody answered, and they have half learned a rule of a language without noticing. It takes about eighty seconds if they keep moving and as long as they like if they don’t.'
M.beats = [['B00', 'A girl on a rock, looking at the sea. She gets up and walks home, and stops once or twice when the wind blows.', 'Choose The Story. Then watch, until the next step is theirs.'], ['B01', 'Who she is, by how she talks. One thing we both can see: the sun.', 'Left stick walks, right stick looks. No running, nothing to press.'], ['B02', 'A house the sea emptied. A house somebody keeps tied.', 'Walk past, or knock. The stick is heavier toward the tied door.'],
    ['B03', 'Two dents in a door. Nobody comes.', 'X knocks. X again. Then wait, or go.'], ['B04', 'Light, smoke, family, and a lie about bread.', 'Walk in. She won’t take the last step for them.'], ['B05', 'A song with its end missing. The title.', 'Nothing. Listen.']]
M.frames = []
M.board = [['1 / B00', 'The menu. Lisuna on the rock, small, her back to us, hair in the wind, the sun above the sea. '], ['2 / B00a', 'Lisuna walking home along the black sand, sea beside her, a line of her own footprints behind. This is the loading screen. In the small picture beside it she has stopped, and the wind has her hair.'], ['3 / B01', 'Behind Lisuna, low. The path going up, the round roofs with the last sun on them. Smoke over three roofs out of a dozen.'], ['4 / B02', 'From inside the fallen house: her shape crossing the bright doorway, the clay goat on the ledge.'],
    ['5 / B02', 'Beside her. The gray boards, the new rope, and Lisuna on the far edge of the path.'], ['6 / B03', 'Over her shoulder: six dents in pairs, climbing the door, and her knuckles in the top two.'],
    ['7 / B03', 'Black, with one upright slit of evening. Her back in it, getting smaller.'], ['8 / B04', 'Warm light on the ground, smoke rolling out of the door, Lisuna stopped just short of it.'], ['9 / B05', 'Black. ESMARU. Those Who Come Home.']]
M.remembers = [['doors16.gap: the time between the two knocks', '[P] The knocks at supper come with the same gap. Nobody needs to notice.'], ['doors16.stayed: how long they waited at Aulinai’s door', '[P] If they waited to the end, the first page after supper opens with her hand on the mat, tapping twice.'],
    ['doors16.tied: reached for the tied door', '[P] Ivo has seen her do it: one look from him at supper, no words.'], ['doors16.done', 'The walk is over. Loading goes to supper. Skipping sets it too, with the gap at 0.34 s.']]
M.true = ['She doesn’t know. ||Lisuna says Aulinai isn’t coming back, and never says she is dead or Pale. She worked it out, and she worked it out wrong.',
    'Leave the family out of it. ||The twins, her father and the raids are not in this scene. Supper asks about her father, and it should be the first the player hears of him. The twins get two small cups at supper and nobody says why.',
    'The cord is missing. ||Asha gives it back to her at supper, so her wrist has to be bare here.',
    'No music. ||Nothing plays until Asha hums. The sea, the wind and the goats carry it. Skipping goes to supper, as skipping the film does now.',
    'No metal. ||Her people have none. No bells on the goats, no nails or hinges that show. The door is boards and rope.',
    'Her mother’s lie. ||Ralena puts “I saw it” on something untrue, and it is funny. At supper she does it again with “He left us.” (*Ta nasive toliltha*), and it isn’t.',
    'The word she can’t finish. ||In The Last Line she gets as far as *Aulinai hentil…* and the last piece never comes. These catches are what make that silence mean something, so don’t add any others.']

W3, W2 = [1500, 4300, 3560], [2700, 6660]
M.build = [
  ('Every way a player might play it', [
    ('t', W2, [['What they do', 'What happens'],
      ['Pushes the stick while she is on the shore', 'Nothing happens and nothing scolds them. The small picture of a stick comes up when control does.'],
      ['Leaves the game open on the menu', 'She sits there. Her hair moves, the sun stays where it is.'],
      ['Walks straight through', 'Every main line plays. About eighty seconds.'],
      ['Stands still', 'The world goes on. After 25 seconds she says her mother’s waiting, once.'],
      ['Tries to run', 'A quicker walk. No message about it.'],
      ['Leaves the path', 'Open ground is open. At 40 feet she says her mother’s waiting. At 90 feet she stops and turns back by herself.'],
      ['Goes home without passing the doors', 'The path is the only easy way up. If they find another, Aulinai’s door still turns her round before the light.'],
      ['Knocks once', 'Her hand finishes it after four seconds.'],
      ['Mashes the button', 'Two knocks count. The third gets “Two. Never three.” After that the button does nothing until she steps away.'],
      ['Walks away in the middle of a line at Aulinai’s door', 'The line fades in about 0.15 s. The rest are dropped except “She isn’t coming back.”'],
      ['Opens the pause menu', 'Voice, sea and captions stop together and go on from the same word.'],
      ['Skips', 'Hold Y, as at supper. Straight to supper. The title still shows.'],
      ['Turns voices off, or loads a line that didn’t arrive', 'The captions keep the same timing, taken from the length of the take.']])]),
  ('Runtime fields and state machine', [
    ('p', 'Saved fields. ||`story.doors16 = { done, gap, stayed, tied, third, back }`. All of it is optional: a save without it loads as before and starts where it always did.'),
    ('t', [1800, 7560], [['State', 'What it does, and what ends it'],
      ['ROCK', 'The menu. The Story: she gets up. Goes to SHORE.'],
      ['SHORE', 'She walks home while the island, her model, the three doors and the first six takes load behind the picture. Ready, and at least six steps taken: her next footfall goes to PATH. If the loading falls behind or a heavy part is coming, she goes to PAUSE. With the live menu off, this is BLACK with the sea under it, never less than 3 s.'],
      ['PAUSE', 'She stops, the wind blows, she breathes. Caught up, and at least 3 s: back to SHORE from the same foot. At the end of the sand she stays in PAUSE until everything is ready, then turns, and that goes to PATH.'],
      ['PATH', 'The walk has begun. Lines 01 and 02. Near the first house goes to RUIN.'],
      ['RUIN', 'Line 03. Near the second house goes to TIED.'],
      ['TIED', 'Line 04. Reaching for the door: line 10, tied = true. Past it goes to DOOR.'],
      ['DOOR', 'She stops. Two knocks, then lines 05 to 08. Six steps past it without knocking: line 11, back = true, and DOOR again. Leaving goes to SLIT, then HOME.'],
      ['SLIT', 'The shot from inside the house, 3 s. The player is not in control. Goes to HOME.'],
      ['HOME', 'Ivo, Ralena, the laughs, the hum begins, line 09. The stick at the edge of the light goes to TITLE.'],
      ['TITLE', 'Black, the end of the hum, silence, the title for 5 s. done = true, save, and supper starts.']])]),
  ('For whoever builds it', [
    ('h2', 'Before changing code'),
    ('p', 'Read ||docs/PERFORMANCE-MISTAKES.md, docs/CINEMATIC-PLAY.md and docs/SUPPER-ON-THE-GROUND.md. Everything named below was found by reading the code on 28 December 2026 (1.14.35), and nothing has been tried.'),
    ('t', W2, [['What', 'Where it is today'],
      ['The menu', '`DEMO94` in 023 runs a live village (seed 93093) behind the buttons, and `MENU_SCENES_94` in 025 films it. The rock is a new scene there. It is task 73.'],
      ['The hand-over', 'Today a new Story reloads the page, because the menu’s island is the small one (`hhResize` in 009). `__bootCover16` in index.html covers it with the painted loading picture, and on an iPhone it ends with “Tap to continue”, because a reload puts the sound to sleep. Both would break this shot. Best answer: no reload. The rock needs very little island, so the menu can already run at the Story’s size, or the size can change without a new page. If neither works, the film carries on from the same picture after the reload, silent until the first touch, and the tap is asked for on the menu and never in the middle.'],
      ['The question before the voyage', '“Do you own slaves?” (055zzr) comes between the menu and the island today. It is Mateo’s question and it breaks this shot. Asked whether it can move to where Mateo first appears, Jessie said “Yes I love it” (28 December). It has to be answered before Lisuna meets the sisters on day two, and today `SISTERS16.take()` spends the answer when the campaign is made, so that has to wait for it.'],
      ['The film it replaces', '`lisunaOpening()` in 055zzz4 plays `lisuna-opening.mp4` before the island is made. Its second call, from 052, starts her night on the island.'],
      ['Where her night starts', 'The end of `play()` in 055zzz6: with no saved leg it calls `HH.birthday16.start(...)`. The walk goes in front of that.'],
      ['Walking', '`island.travelTo(id, dest, o, done)` in 055zzzb: route, `tick`, `cast`, `noJump`, `noPin`, `tod`, `reach`.'],
      ['The shots', '`HH.shots16` in 055zzzzzz4. A walk is filmed only if it is in its PLANS list. It never cuts during a line, and Behind, Beside, Ahead, Held and Through already exist.'],
      ['The knock', '`knock()` in 055zzz6: two `island.mix.hit()` calls 340 ms apart. One press here is one hit.'],
      ['The end point', '`HH.birthday16.clearing(start)`, the ground by the Reed House where supper is laid.'],
      ['The ground in front of a door', '`doorFront(q, out, clear)` in 055zzzzp, which already allows for the earth bank round a round house.'],
      ['Voices and mouths', '`TAKES` in 055zzzzy. It finds a take by its English line, and “Aulinai?” is also a line in The Last Line, so this one needs a key of its own.'],
      ['Lines while walking', '`HH.lisunaTalk` in 055zzze: captions with no stop, a prompt on X, and cutting a line off cleanly.'],
      ['Time of day', 'Supper opens at `tod` .572. The walk ends on that number and starts a little before it, so the light never jumps.'],
      ['Restart and replay', '`CHAPTERS` and `SKIP` in 055zzzzx, and `island.checkpoint({leg, story})`.']]),
    ('h2', 'Build it in this order'),
    ('p', '1. Walk it bare. ||A new module, `HH.fourDoors16`, and a new leg `doors16`. Choose the path and three houses on island 905357006: 230 to 300 feet, uphill from the shore side, ending at the clearing. It doesn’t have to reach the water: the cut from the rock covers the rest. No resident loses a home: use houses nobody lives in, or raise empty ones. Then do the same on 4242 and two more islands. If an island has no such path, it starts nearer home with the doors closer together.'),
    ('p', '2. The three doors. ||The fallen roof, the grass inside and the clay goat; the rope; the dents. They stay in the world afterwards, so Aulinai’s door is there on every later day.'),
    ('p', '3. The knock and the states. ||The table above, with captions only and no voices. Play it on the pad until every row of “Every way a player might play it” is true.'),
    ('p', '4. Join it to the rock and the walk home ||(task 73). The menu, the walk along the shore, the pauses and the start without a reload are a task of their own, planned in docs/plans/ROCK-AND-WALK-HOME.md. This scene begins with her first step on the path. Section 8 of that plan says what the two hand each other at the cut. They can be built side by side.'),
    ('p', '5. The shots. ||C01 to C06 in PLANS. C05 can be two dark planes just inside the door with a slit between them. The room behind does not have to be built.'),
    ('p', '6. The voices. ||Bring in the 21 files as the README says, with their lengths, their loudness and the five catch times. Then the late words in ochre.'),
    ('p', '7. Her body. ||The hand on the wall, the hand that closes, the knuckles on the dents, the forehead on the boards, the thumb on the wrist. Pose layers through `poseBones:pose`.'),
    ('p', '8. The two small cups at supper ||(task 72). They have to be in before the film goes.'),
    ('p', '9. Take the film out. ||New games go to the walk. The file and its test stay in the repo until Jessie has played this and said yes.')]),
  ('Camera, light and sound', [
    ('p', 'One rule for the camera. ||It never shows the player something Lisuna is about to be surprised by. The only exception is C05, and it shows nothing.'),
    ('p', 'Her own eyes. ||View switches between the shots and first person, as on her other walks. In first person C02 and C06 are not used and C05 still is.'),
    ('p', 'Light. ||The menu and the walk are the last ten minutes of sun, and the menu’s sun is where the path’s sun will be. Warm on the first door, gone from the second, blue at the third. The fourth is the only fire in the picture, and it should look like the only warm thing on the island.'),
    ('p', 'It is not a haunted house. ||The three doors are sad and ordinary. Nothing jumps, nothing whispers. Fear comes later tonight, and it needs this to have been quiet.'),
    ('t', W3, [['Sound', 'What the player hears', 'Notes'],
      ['Ground', 'Sea far below, wind in trees and grass, goats up the slope.', '`surf-shingle`, `wind-trees`, `goats` in game/audio/amb. The goats stop at the second door.'],
      ['First door', 'A hollow knock with a tail.', 'Only if the player knocks.'],
      ['Third door', 'Two knocks on old board, close.', 'The same sound as supper, at the same loudness.'],
      ['Fourth door', 'A room heard through a wall, then not.', 'Muffled by distance and by the wall; clear at the door.'],
      ['Her voice', 'Close and centred the whole way.', 'Lines about -23 LUFS; the breath at the door stays quiet.'],
      ['Music', 'None.', 'The night score starts after the title, not before.']])]),
  ('It is done when', [
    ('t', [5400, 3960], [['Check', 'How it is shown']] + [
      ['A new game goes from the menu to the path as one shot: the rock, her walk, the path. No bar, no message, no “Tap to continue”, no black', '`tests/four-doors.cjs` from the title, as `tests/first-steps.cjs` does it'],
      ['The walk never stutters or loops, every stop looks like her own idea, and the sea is heard the whole time', 'Filmed off the screen of a real iPhone 13 and watched by Jessie'],
      ['The cut lands on her footfall, on the same foot and at the same pace', 'Within 0.05 s, ten loads in a row'],
      ['With the loading slowed down on purpose she pauses, the wind blows, and she walks on; made fast, she never stops', 'The test holds the loader back 0, 5 and 40 seconds'],
      ['The island is ready before the walk runs out on every target phone', 'Timed on an iPhone 13, written in the handoff'],
      ['Every row of “Every way a player might play it” happens', 'One pad run each, on the virtual controller'],
      ['The late words land within 0.1 s of the catch in her voice, all five', 'Measured from the take'],
      ['The knock gap comes back at supper', 'The test presses 0.34 s apart, then 1.1 s apart'],
      ['The sun, the sky, her clothes and her hair match between the menu and the path', 'Two pictures side by side'],
      ['The light, her place and her hair match on both sides of the title', 'Two pictures side by side'],
      ['Skip, pause, a hidden tab, voices off and Clean view all work', 'Part of the same test'],
      ['Old saves load, and a save made in the walk loads into the walk', '`tests/story-start.cjs`, `tests/story-replay.cjs`'],
      ['It plays on four islands', '905357006, 4242 and two picked at random'],
      ['30 frames a second on a phone, and nothing new made in a frame', '`tests/smooth-frame.cjs`'],
      ['Nothing else broke', '`story`, `eagle-eye`, `dragon-tree`, `supper-voices`, `first-steps`'],
      ['Jessie has played it on her phone', 'Her yes, in her words, in the tracker']])])]

M.how = ['Where three dots sit inside a word, that is one word with a small catch in it. The voice stops for less than a breath and then puts the end on. If it comes out as two words, make it again.',
    'The harvest song has no fixed tune yet. Whatever Asha hums in your recorded takes is the tune, so match it. If ElevenLabs won’t follow it, hum it yourself and use Voice Changer.',
    'Ivo, Ralena and the laughs are heard through a wall. Record them clean and close: the game does the wall.']
M.keilan_notes = ['Every line was run through the Keilan checker on 28 December 2026. It reads them as right, and asks for a second look at the first one, because the Keilan says “you also say: how *I* know it”, in the speaker’s own words.',
    'The catch. ||*Nuve…tha, aikil…sen, kaala…ruu, nuvon…ka, volse…tha*: the break always comes before the piece that says how she knows.',
    '“The dead told us.” ||*-ruu* is used for what comes down from the dead and for custom. The caption takes it at its word.']
M.readme = '''**Record from:** [Four Doors voice lines](https://claude.ai/artifact/T53Nvg6vBQvqRLM4xsyda9), Jessie's private page; another agent can't open it. It isn't needed: the 21 recordings are in `game/audio/voice/`, listed below.

## The recordings [G]

- Checked 28 December: 21 files, all whole, all open; nobody but Jessie has listened to them. 106 seconds in all, of which 81 belong to the voices and small sounds and 25 to Asha’s hum.
- **Asha’s hum is 24.6 s**, longer than the end of the scene was written for. Let it start before Lisuna is through the door and run under the black, or cut it at a breath. Its last note has to be followed by silence.
- `lisuna_doors_listen` is very quiet (-36 LUFS) and `ralena_doors_01` is the loudest (-16). Level them when they go in.

**Folders** in `game/audio/voice/`: Lisuna `lisuna/`, Ivo `ivo/`, Ralena `ralena-ptsd/`, Asha `asha/`. The file is the name below with `.mp3`.

### The 15 lines and their captions

Show the caption when the recording starts. The caption is the English; the Keilan is what is heard. Where there are late words, hold them back and bring them up at that time in the recording, in the ochre of her cord: it is where her voice stops and puts the ending on.

| Recording | Caption | Late words | When it plays | Heard in Keilan |
|---|---|---|---|---|
| `lisuna_doors_01` | In my language you can’t just say a thing. You have to say how you know it. |  | On the path, after about six steps | Si nen vaanasa molu lenu kei, si leve lenuruu: ne kaivo tensitha. |
| `lisuna_doors_02` | The sun’s going home. I saw it. | “I saw it.” at 2.04 s | She looks back at the sun | Taaren tamoki nuvetha. |
| `lisuna_doors_03` | There were children in this house. A ship came. I was told. | “I was told.” at 4.80 s | Passing the first door, roof fallen in | Te tamosa kivoli aailsen. Venatamo aikilsen. |
| `lisuna_doors_04` | The people in this one came home hungry. We don’t open the door. The dead told us. | “The dead told us.” at 5.37 s | Passing the second door, tied shut | Te tamon taloli thusan nuvilsen. Nera veesa ma kaalaruu. |
| `lisuna_doors_05` | Two knocks. It means I’m here. |  | Aulinai’s door, after the two knocks | Tavi. Te: Ne tesa aatha. |
| `lisuna_doors_06` | Aulinai? |  | Then a wait, then this | Aulinai? |
| `lisuna_doors_07` | It’s my birthday today. You’re missing it. |  | Forehead on the boards | Tekaavi nen vikakaavi aatha. Si tesa ma aatha. |
| `lisuna_doors_08` | She isn’t coming back. I worked it out. | “I worked it out.” at 2.98 s | Turned away from the door. Always said | Ta ma nuvonka. |
| `ivo_doors_01` | Ralena! Your bread is burning! |  | About 65 feet (20 m) from home, as the lit door comes into view, from inside | Ralena! Sin mavi volsetha! |
| `ralena_doors_01` | It is not! I’m looking right at it! |  | Straight after Ivo, from inside | Ma volsetha! |
| `lisuna_doors_09` | I’m eighteen today. My mother is burning the bread. I saw it. | “I saw it.” at 6.08 s | Just short of the light | Tekaavi nen husuha meisilma meis aatha. Nen inu mavi volsetha. |
| `lisuna_doors_10` | No. Don’t open that one. |  | Only if the player tries the tied door | Mana. Ko ma kaala. |
| `lisuna_doors_11` | I still knock when I pass her house. |  | Only if the player walks past Aulinai’s door | Ne tan tamo eval kei, tavi nokutha. |
| `lisuna_doors_12` | Two. Never three. |  | Only on a third knock | Tavi. Eto meis. |
| `lisuna_doors_13` | My mother’s waiting. |  | Only if the player wanders off or stands still 25 s | Nen inu tavutha. |

### The 6 sounds, no caption

| Recording | When it plays | Length |
|---|---|---|
| `lisuna_doors_walk` | Under her first steps on the path | 7.00 s |
| `lisuna_doors_listen` | Aulinai’s door, between “Two knocks” and “Aulinai?” | 3.79 s |
| `ivo_doors_laugh` | After Ralena’s line, from inside | 5.41 s |
| `asha_doors_laugh` | Over the top of Ivo’s laugh | 4.44 s |
| `lisuna_doors_laugh` | Right after theirs, outside, close | 3.79 s |
| `asha_doors_hum` | Begins while Lisuna is still outside, ends over black. She stops before the last line of the song | 24.61 s |

### Rows for the voice table

In the form `TAKES` has in `055zzzzy-supper-voices.js`: folder, file, speaker, length, where the voice ends, loudness, caption. “Aulinai?” is a caption in The Last Line too, and takes are found by their caption, so give this one its own key.

```js
['lisuna','lisuna_doors_01',4,5.72,5.38,-22.5,'In my language you can’t just say a thing. You have to say how you know it.'],
['lisuna','lisuna_doors_02',4,2.59,2.38,-21.6,'The sun’s going home. I saw it.'],
['lisuna','lisuna_doors_03',4,5.56,5.15,-25.3,'There were children in this house. A ship came. I was told.'],
['lisuna','lisuna_doors_04',4,6.11,5.83,-25.6,'The people in this one came home hungry. We don’t open the door. The dead told us.'],
['lisuna','lisuna_doors_05',4,3.24,2.99,-25.3,'Two knocks. It means I’m here.'],
['lisuna','lisuna_doors_06',4,1.15,0.91,-27.8,'Aulinai?'],
['lisuna','lisuna_doors_07',4,6.53,6.27,-24.1,'It’s my birthday today. You’re missing it.'],
['lisuna','lisuna_doors_08',4,3.63,3.31,-25.7,'She isn’t coming back. I worked it out.'],
['ivo','ivo_doors_01',2,4.05,3.77,-17.5,'Ralena! Your bread is burning!'],
['ralena-ptsd','ralena_doors_01',0,1.49,1.18,-16.3,'It is not! I’m looking right at it!'],
['lisuna','lisuna_doors_09',4,6.69,6.45,-20.6,'I’m eighteen today. My mother is burning the bread. I saw it.'],
['lisuna','lisuna_doors_10',4,1.80,1.57,-22.8,'No. Don’t open that one.'],
['lisuna','lisuna_doors_11',4,3.71,3.48,-25.4,'I still knock when I pass her house.'],
['lisuna','lisuna_doors_12',4,2.51,2.25,-21.4,'Two. Never three.'],
['lisuna','lisuna_doors_13',4,1.88,1.67,-17.8,'My mother’s waiting.'],
```

## Building it

The Word script is the brief: the scene, every way a player might play it, the states and saved fields, where everything is in the code, the order to build it in, camera and sound, and the list of checks that say it is done. The task is 71 on [the sheet](../../../../unfinished-work.md#planned-work). It includes 72, the two small cups at supper, and its first section, the rock and the walk along the shore, is built by task 73: [the plan](../../../../plans/ROCK-AND-WALK-HOME.md).

## If it replaces the film

- The film's 20 takes stay in `tools/lisuna/voice/`. “Two knocks”, “I still knock when I pass her house” and “I’m eighteen” are close to three of them; they are written again here so that the whole walk is one voice in one model.
- The film is where the player first hears of the raids, the elders' fifty years and the twins. **The twins are settled** (Jessie, 28 December: "Yes sure"): a silent moment at supper, two small cups Ralena fills by habit and puts away, and then the line already recorded for Crawl to the Trees, “They took my brother and sister.” The raids have the first door. The elders' fifty years can come from the elders themselves, in the valley.'''
