# A new opening. Jessie, 28 December 2026: "How can we level up the intro for the game where lisuna introduces the game?" She chose the walk home told
# with how each thing is known ("Let's do your pick", then "Perfect let's do it"). It would take the place of the film in tools/lisuna/film.js. Nothing is built.
M.unbuilt = True
M.all_in = 'all recorded by Jessie (21 files, 28 December 2026: 15 lines and 6 sounds). They are on her page, not in the game yet'
M.title = 'Four Doors'
M.folder = 'lisuna/day-01/four-doors'
M.sub = 'Lisuna, the evening she turns eighteen. The opening of the game. Playable screenplay, shot sequence and voice lines for Lisuna, Ralena, Ivo and Asha'
M.status = '**Written, not built.** It would take the place of the opening film, *The Second Knock*, and lead straight into *A Place at Supper*. Jessie chose the idea and its six steps on 28 December 2026. She has recorded all 21. What is marked [P] is still a proposal.'
M.intro = [
    'Lisuna is late for her own birthday supper. She walks home past three doors that nobody opens, and stops at one of them. Then she comes to the fourth, where the light is on and her mother is burning the bread. It takes about eighty seconds, and the player walks every step of it.',
    'Scene contract. ||[S Jessie] The walk, the four doors, the rule about how you know a thing, the two knocks, the burning bread and Asha humming before the title. [P] The wording, the things you can see at each door, Ivo and Ralena shouting inside, and the four lines that only play if the player does something unusual.',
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

M.h('The sun going home')
M.d('BLACK. Sound first: the sea a long way down, a goat bell, wind in dry grass. Bare feet on a path.')
M.cue('B01', 'The picture comes up with the player already in control and already walking. No menu, no title, no “press to start”. The only thing on the screen is the stick, small, for two seconds. Lisuna walks; she can’t run yet and nothing asks her to.')
M.shot('C01 / The path (storyboard 1)', 'Behind her shoulder, low. The village is ahead and below, round stone houses with grass on their roofs, and the sun is touching the sea behind it. Smoke stands over some of the roofs. Over most of them there isn’t any.')
M.d('EXT. THE PATH ABOVE THE VILLAGE. LAST LIGHT. Lisuna, eighteen today, has been watching the sea again and is late. Her hair stops at the middle of her back. One wrist is bare, with a paler band round it where she has worn a cord for years.')
M.say('lisuna_doors_01')
M.d('The edge of the sun goes under. She has turned her head to watch it, and the player’s view has gone with her.')
M.say('lisuna_doors_02')
M.shot('The caption', 'The words “I saw it” come up a moment after the rest and in the ochre of her cord. Every “I was told”, “the dead told us”, “I worked it out” and “I saw it” in this scene does the same. The game never explains the color.')

M.h('The first door')
M.cue('B02', 'The path narrows between two houses, so the player passes close to the first without being told to. Walking past is enough to start the line. The door can be knocked on, once or as often as they like. It is a hollow sound, because there is nothing behind it.')
M.shot('C02 / The open roof (storyboard 2)', 'The roof has fallen in and grass grows on the floor. On the ledge by the door, at the height a small child can reach, stands a goat made of clay. It has been there for a long time. Nobody has moved it.')
M.d('Lisuna’s fingers trail along the wall as she goes by. They lift over the goat without touching it.')
M.say('lisuna_doors_03')

M.h('The second door')
M.shot('C03 / The rope (storyboard 3)', 'This house is whole. Its door is tied shut from the outside, three turns of rope and a good knot. The boards are gray with age. The rope is new.')
M.d('She changes sides. She doesn’t hurry, but she crosses to the far edge of the path, and her hand comes off the wall.')
M.say('lisuna_doors_04')
M.d('Behind the door, nothing. Let the player listen for it anyway. The goat bell has stopped.')
M.h2('If the player goes up to the door to knock')
M.d('Her hand gets as far as the boards. She closes it and takes it back.')
M.say('lisuna_doors_10')

M.h('The third door')
M.cue('B03', 'Lisuna slows down by herself and stops. On the screen: the knock button, and nothing else. One press is one knock. The game waits for the second. It doesn’t ask for it and it doesn’t do it for them.')
M.shot('C04 / Aulinai’s door (storyboard 4)', 'Close on the door over her shoulder. In the wood, at the height of a child’s fist, are two worn dents side by side. There are two more higher up, and two more above those, as high as Lisuna’s hand is now.')
M.d('Swept step. No smoke. Somebody has kept the grass off the path here, and there is only one person it could be.')
M.h2('Player action: knock, and knock again')
M.d('Two knocks, a third of a second apart if the player lets them be. They fit the dents. This is the same sound the player will hear at supper.')
M.say('lisuna_doors_05')
M.d('She waits. The controls are still the player’s: they can walk away. If they stay, there is wind, and there is the sea.')
M.note('Sound, no words. ||`lisuna_doors_listen`: she holds her breath to hear better.')
M.say('lisuna_doors_06')
M.d('Nothing. She leans her forehead on the boards. She talks to the door.')
M.say('lisuna_doors_07')
M.d('She straightens up. Whatever she was going to say next, she says it to the path.')
M.say('lisuna_doors_08')
M.shot('C05 / From inside (storyboard 5)', 'The only cut in the scene. From inside the dark house, through the gap between two boards: Lisuna’s back, going away. Hold for three seconds on the empty path. Nothing moves, nothing breathes, nothing is there. The player can wonder.')
M.h2('If the player walks straight past')
M.d('Six steps beyond the door she stops on her own and looks back at it.')
M.say('lisuna_doors_11')
M.d('She goes back. This door can be reached late, but it can’t be left out.')
M.h2('If the player knocks a third time')
M.say('lisuna_doors_12')
M.h2('If the player wanders off, or stands still for a long time')
M.say('lisuna_doors_13')

M.h('The fourth door')
M.cue('B04', 'The Reed House. Its door is open and the light comes out along the ground to meet her. The voices get clearer with every step, so the player hears the room before they see it.')
M.shot('C06 / Home (storyboard 6)', 'After three dark doors, a warm one. Shadows of people moving about. A good deal of smoke, and it isn’t coming out of the roof.')
M.say('ivo_doors_01', 'ralena_doors_01')
M.d('Ivo and Asha both go off laughing.')
M.note('Sound, no words. ||`ivo_doors_laugh`, `asha_doors_laugh`, one over the other. Then `lisuna_doors_laugh`, outside, close.')
M.d('Lisuna has stopped just short of the light. For a moment she only listens to them. She wipes her face with the back of her bare wrist before anybody can see it.')
M.say('lisuna_doors_09')
M.d('She goes in. The player takes the last step.')

M.h('The song that stops')
M.d('The light fills the frame and goes to BLACK. Inside, plates, somebody sitting down. Asha is humming while she works. It is the harvest song: the first line, the second, the third.')
M.note('Sound, no words. ||`asha_doors_hum`. She stops before the last line, as everybody always does.')
M.d('Silence, for as long as the last line would have taken.')
M.p('On the screen: “ESMARU. Those Who Come Home.”')
M.cue('B05', 'The title fades and the player is sitting at supper with her mouth full. A Place at Supper begins, and Ivo is asking who took the bread.')

M.experience = 'A quiet walk in good light that keeps getting lonelier, and then a warm room. The player should want to go in as much as she does. By the time they sit down to eat they know what two knocks mean, they know nobody answered, and they have half learned a rule of a language without noticing.'
M.beats = [['B01', 'Who she is, by how she talks. One thing we both can see: the sun.', 'Walk.'], ['B02', 'A house the sea emptied. A house somebody keeps tied.', 'Walk past, or knock.'], ['B03', 'Two dents in a door. Nobody comes.', 'Knock. Knock again. Wait, or go.'],
    ['B04', 'Light, smoke, family, and a lie about bread.', 'Walk in.'], ['B05', 'A song with its end missing. The title.', 'Nothing. Listen.']]
M.remembers = [['The timing of the two knocks', '[P] The knocks at supper come with the same gap the player left between theirs. Nobody needs to notice.'], ['How long they waited at Aulinai’s door', '[P] If they waited to the end, the first page of the night opens with her hand on the table, tapping twice.'], ['Knocked at the tied door', '[P] Ivo has seen her do it: one look from him at supper, no words.']]
M.true = ['She doesn’t know. ||Lisuna says Aulinai isn’t coming back, and never says she is dead or Pale. She worked it out, and she worked it out wrong.',
    'Leave the family out of it. ||The twins, her father and the raids are not in this scene. Supper asks about her father, and it should be the first the player hears of him. The twins get two small cups at supper and nobody says why.',
    'The cord is missing. ||Asha gives it back to her at supper, so her wrist has to be bare here.',
    'No music. ||Nothing plays until Asha hums. The sea, the wind and the goat bell carry it. Skipping goes to supper, as skipping the film does now.',
    'Her mother’s lie. ||Ralena puts “I saw it” on something untrue, and it is funny. At supper she does it again with “He left us.” (*Ta nasive toliltha*), and it isn’t.',
    'The word she can’t finish. ||In The Last Line she gets as far as *Aulinai hentil…* and the last piece never comes. These catches are what make that silence mean something, so don’t add any others.']
M.how = ['Where three dots sit inside a word, that is one word with a small catch in it. The voice stops for less than a breath and then puts the end on. If it comes out as two words, make it again.',
    'The harvest song has no fixed tune yet. Whatever Asha hums in your recorded takes is the tune, so match it. If ElevenLabs won’t follow it, hum it yourself and use Voice Changer.',
    'Ivo, Ralena and the laughs are heard through a wall. Record them clean and close: the game does the wall.']
M.keilan_notes = ['Every line was run through the Keilan checker on 28 December 2026. It reads them as right, and asks for a second look at the first one, because the Keilan says “you also say: how *I* know it”, in the speaker’s own words.',
    'The catch. ||*Nuve…tha, aikil…sen, kaala…ruu, nuvon…ka, volse…tha*: the break always comes before the piece that says how she knows.',
    '“The dead told us.” ||*-ruu* is used for what comes down from the dead and for custom. The caption takes it at its word.']
M.readme = '''**Record from:** [Four Doors voice lines](https://claude.ai/artifact/T53Nvg6vBQvqRLM4xsyda9), Jessie's private page, with the 15 lines as exact sounds and 6 little sounds. All 21 are there.

## The recordings [G]

- Checked 28 December: 21 files, all whole, all open; nobody but Jessie has listened to them. 106 seconds in all, of which 81 belong to the voices and small sounds and 25 to Asha’s hum.
- **Asha’s hum is 24.6 s**, longer than the end of the scene was written for. Let it start before Lisuna is through the door and run under the black, or cut it at a breath. Its last note has to be followed by silence.
- `lisuna_doors_listen` is very quiet (-36 LUFS) and `ralena_doors_01` is the loudest (-16). Level them when they go in.

## What it needs to be built [G]

- **Three houses dressed for it** on the way to the Reed House: one with its roof in, one tied shut, and one for Aulinai, which has to be chosen. Nothing in the game marks her house yet.
- **The walk** on the real island with the player in control, which no part of the opening does today. The film also hides loading: the supper's recordings load while it plays (docs/HANDOFF-LIVE.md), so the walk has to cover that.
- **The knock** on a button, one press for one knock, with the sound the supper uses.
- **Captions** that bring the last words up late and in the ochre of her cord.

## If it replaces the film

- The film's 20 takes stay in `tools/lisuna/voice/`. “Two knocks”, “I still knock when I pass her house” and “I’m eighteen” are close to three of them; they are written again here so that the whole walk is one voice in one model.
- The film is where the player first hears of the raids, the elders' fifty years and the twins. **The twins are settled** (Jessie, 28 December: "Yes sure"): a silent moment at supper, two small cups Ralena fills by habit and puts away, and then the line already recorded for Crawl to the Trees, “They took my brother and sister.” The raids have the first door. The elders' fifty years can come from the elders themselves, in the valley.'''
