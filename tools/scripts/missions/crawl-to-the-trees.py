# Built in source/main/055zzzzz-landing-crawl.js (docs/LANDING-CRAWL.md) and 055zzz6-lisuna-night.js decide().
M.title = 'Crawl to the Trees'
M.folder = 'lisuna/day-01/crawl-to-the-trees'
M.sub = 'Lisuna, the night the ship comes. Playable screenplay, shot sequence and voice lines for Lisuna and Álvaro'
M.status = '**Built and playable.** In Settings → Story it is “Crawl to the trees”. The crawl itself is recorded and playing. Three lines at the very end are still to do.'
M.intro = [
    'Aulinai’s prints go into the sea. Then there are lamps on the water. Lisuna has heard all her life what happens to people when the boats come, and now she is lying on the sand with one landing behind her.',
    'Scene contract. ||This mission is already built. In Settings → Story it is “Crawl to the trees”. The English below is the game’s own, word for word, and nothing has been added to it. Your crawl takes from 23 December are in the game. What is left is what she says once she is under the trees, and there are three versions, because it depends on what happened to her on the sand.',
    'Language rule. ||Lisuna speaks Keilan. Record only the Keilan; the English is the caption. Álvaro’s two shouts are Castilian and already recorded. No new Keilan words were needed.',
    'On the sand. ||Lisuna Reed, 18. The man in the hat, whom the crew call Don Álvaro, who is Mateo. Gil, 36, with the lantern. Samuel and Diego at the bow of the boat.']
M.frame_note = 'Seven captures from the built mission, in story order. Numbers match the storyboard in section 6.'
M.frames = [('qa/landing-crawl/1-lamps.png', 'The tide line. Lamps, then a boat under them. “They’re here.”'),
    ('qa/landing-crawl/2-drop.png', '“Down. Belly to the sand.”'),
    ('qa/landing-crawl/3-crawl.png', 'The crawl, at the height of the sand, her own hands pulling.'),
    ('qa/landing-crawl/5-held.png', 'Somebody has heard her. “Don’t move.”'),
    ('qa/landing-crawl/6-caught.png', 'If they catch her.'),
    ('qa/landing-crawl/7-trees.png', '“Bark at my back. My hands won’t stop shaking.”'),
    ('qa/landing-crawl/8-way-home.png', 'The way home. Her line, then the choice.')]
M.voices = {'Lisuna': '18. The same voice as your crawl takes. She is under the trees with her back to the bark, shaking, and she is thinking fast. Whispering. She is talking to herself.', 'Álvaro': 'Recorded.'}
M.L('''
lisuna_landing_01 | Lisuna | Tale mauhas rosnuntha. Ne taloliki sanu lenontha. | They’re moving the boat. I can show the others where. | whispering, still shaking, a plan arriving, almost fierce | The first sentence is out of breath. In the second she finds something she can do. Lean on “sah-noo” (the place). | They bring the canoe, I see it. I will tell people the place. | still shaking, a plan arriving
lisuna_landing_02 | Lisuna | Tale ne tesensa sililka. Ne temi kei, tale tolmi therinonka. | They heard me on the stones. If I stay, they’ll find the path. | whispering, frightened, blaming herself | Fast and low. She did this, and she knows it. “Tohl-mee” (the path) is what she is afraid for. | They heard me on the stones, I worked it out. If I stay, they will find the path. | frightened, blaming herself
lisuna_landing_03 | Lisuna | Ne teku tole kei, tale aiko ethonluu ne nuvontha. | I can get home ahead of them. If I go now. | whispering, catching her breath, making herself get up | She is talking her legs into it. Take a breath before the last word, then go. | If I go now, before they come I will be home. | making herself get up
lisuna_crawl_02 | Lisuna | Tale tesa aatha. | They’re here. | a shocked whisper, the stories were true, fear turning to disbelief | | They are here, I see it. | shocked whisper | recorded
lisuna_crawl_01 | Lisuna | Ma theke. Ma theke. | Don’t look. Don’t look. | whispering to herself, terrified, voice shaking, lying flat on the sand | | Don’t look. Don’t look. | terrified, to herself | recorded
lisuna_crawl_04 | Lisuna | Tale ne romonka. | They’ll chain me. | a terrified whisper, her breath catching | | They will chain me. | terrified whisper | recorded
lisuna_crawl_03 | Lisuna | Tale nen selenli kuthilsen. | They took my brother and sister. | whispered through clenched teeth, bitter and furious, close to tears | | They took my siblings, I was told. | through clenched teeth | recorded
lisuna_crawl_05 | Lisuna | Tale ne ma kuthonka. | They won’t take me. | low and furious, a whispered vow, shaking with anger | | They will not take me. | a whispered vow | recorded
lisuna_crawl_07 | Lisuna | Keroli… | Ancestors… | a desperate whispered plea | | Ancestors. | a plea | recorded
lisuna_crawl_06 | Lisuna | Inu… | Mama… | a tiny frightened whimper, barely a breath | | Mother. | barely a breath | recorded
lisuna_crawl_08 | Lisuna | Tole. Tole. | Go. Go. | an urgent whisper, pushing herself on | | Go. Go. | pushing herself on | recorded
lisuna_crawl_breath_01 | Lisuna | hh… hhh… hh… | (crawling, no words) | shaky breaths, no words | | | under the crawl | recorded; lang=Sound
lisuna_crawl_hold_01 | Lisuna | mm… … hhhhh… | (a man’s voice turns toward her) | holding her breath, then letting it out, no words | | | held breath | recorded; lang=Sound
quien-anda-ahi | Álvaro | ¿Quién anda ahí? | (Who’s out there?) | a shout along the beach | | | a shout along the beach | recorded; lang=Castilian; folder=alvaro
adonde-vas | Álvaro | ¿Adónde vas? | (Where are you going?) | running up the sand | | | if she is caught | recorded; lang=Castilian; folder=alvaro
''')
M.L('''
lisuna_landing_thought_01 | Lisuna | Tale ne ma thekiltha. | They didn’t see me. | a quiet thought, not believing it yet | Say it as if she is checking. | They did not see me. | thought, after the crawl
''', optional=True)
M.optional_title = 'her thought under the trees'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. In the game this is text on the screen today and nobody says it. Record it only if you want to hear it.'

M.h('The tide line')
M.d('Before this: Lisuna followed Aulinai through the woods, and either reached her or lost her.')
M.cue('B01', 'The game saves here. Text, no voice. If she reached Aulinai: “Her prints go into the water. They don’t come out.” “The tide is already filling them. The sea is black.” If she lost her: “I lost her in the trees. The surf brought me out here.” “The sand is cold, and empty, and the sea is black.”')
M.shot('C01 / Lamps (storyboard 1)', 'LIVE POV, standing at the water. Nothing but black sea for a few seconds. Then lamps. Then a boat under them. MUSIC: the tide cue is cut off and the boat’s sting comes in. SOUND: wood creaking, a long way out.')
M.p('Text: “Lamps. Out on the water. Then a boat under them, rowing in.” “Men.”')
M.say('lisuna_crawl_02')
M.h2('Player action: get down')
M.cue('B02', 'If the player waits too long she goes down anyway: “My legs fold before I tell them to. Sand in my mouth.”')
M.shot('C02 / The drop (storyboard 2)', 'LIVE POV. The view falls to the sand and turns away from the sea.')
M.say('lisuna_crawl_01')
M.h('The crawl')
M.shot('C03 / On her belly (storyboard 3)', 'LIVE POV, a hand above the sand. Her hands come into view one after the other. Behind her the boat lands, and Gil walks the beach with a lantern held up. SOUND: sand under her, her breath, her heart, oars, chains.')
M.cue('B03', '“Left stick · crawl to the trees · lie still when the light comes near.” Moving close to the men makes noise. Moving inside the lantern light is seen at once. Lying still lets it pass. The lines come as she gets nearer the trees.')
M.say('lisuna_crawl_breath_01', 'lisuna_crawl_04', 'lisuna_crawl_03', 'lisuna_crawl_05', 'lisuna_crawl_08')
M.h2('When the light nearly has her')
M.say('lisuna_crawl_07')
M.h2('If they hear her')
M.cue('B04', '“Don’t move.” She has to keep still for about four and a half seconds. A crossbow is being wound.')
M.shot('C04 / Still (storyboard 4)', 'LIVE POV, face down. The view narrows. Her heart slows right down.')
M.say('quien-anda-ahi', 'lisuna_crawl_hold_01')
M.d('“The light hangs over me. Then it goes back down the beach.”')
M.say('lisuna_crawl_06')
M.h2('If she lies still and watches them')
M.cue('B05', 'After four seconds she sees where they mean to go. If they have landed: “Álvaro points along the shore, past the headland. They mean to bring the boat round the point. I can show Mother where.” If they are still rowing: “The boat turns along the shore before it comes in: they know the point past the headland. I can show Mother where.” This decides which line she says at the end.')
M.h2('If they catch her')
M.shot('C05 / Caught (storyboard 5)', 'The man in the hat stands over her with the moon behind him.')
M.say('adonde-vas')
M.cue('B06', '“I moved. The lantern swings round onto me. Álvaro is already running up the sand, and the bow is wound.” Or: “The light stops on me and stays. Boots in the sand, fast. A hand in my hair.” Then “Retry from the tide line.” After three tries, also “Skip the crawl · get to the trees.”')
M.h('The way home')
M.shot('C06 / The trees (storyboard 6)', 'She sits up against a trunk, looking back at the lights on the beach. MUSIC: the safe sting, then nothing.')
M.p('Text: “Bark at my back. My hands won’t stop shaking.” “They didn’t see me.”')
M.say('lisuna_landing_thought_01')
M.cue('B07', 'She says one of three lines, depending on what happened on the sand (storyboard 7).')
M.h2('If she watched where the boat was going')
M.say('lisuna_landing_01')
M.h2('If they heard her')
M.say('lisuna_landing_02')
M.h2('If she got away clean and saw nothing')
M.say('lisuna_landing_03')
M.h2('Player action: who to tell')
M.cue('B08', 'Two choices, and neither has a spoken line. “Warn the households.” Or “Keep the trail secret. Go home alone.” The next mission is A Light to Come Home To.')

M.experience = 'Being hunted while lying down. You can hear them and you can’t look, and moving at the wrong moment ends it.'
M.beats = [['B01', 'The prints stop at the water. Then lamps.', 'Look. Get down.'], ['B02', 'She falls to the sand.', 'Nothing yet.'], ['B03', 'The boat lands behind her.', 'Crawl, and stop when the light comes.'], ['B04', 'Somebody shouts.', 'Let go of the stick.'],
    ['B05', 'They point along the shore.', 'Lie still and watch, if you dare.'], ['B06', 'Caught.', 'Try again.'], ['B07–08', 'The trees, shaking.', 'Warn everyone, or tell nobody.']]
M.remembers = [['watched the boat', 'She can tell the village where they will land. Ivo: “Right where you said.”'], ['was heard', 'The men know someone was there.'], ['told the households', 'Runners go to the spring, or the shutters close.'], ['told nobody', 'Ivo works it out: “You were on the strand.”']]
M.true = ['Your takes set the voice. ||The three new lines come seconds after “Go. Go.”, so match that breath and that volume.', 'She doesn’t know their names. ||She has never seen these men. “Álvaro” and “Gil” are only in the text on the screen.', 'Fear, then anger. ||You asked for “scared, but also a little bit mad.” The first of the three lines is where the anger turns into a plan.']
M.how = ['“Free” means the player moves on by hand, so length does not matter.']
M.keilan_notes = ['Every line was run through the Keilan checker and read as right.', 'How they know. ||“They heard me” ends in -ka: she worked it out from the shout. “They’re moving the boat” ends in -tha: she is watching it.']
M.readme = '''## Hooking the voices up [G]

- The three lines open the page “The way home” (`decide()` in `055zzz6`), so they only need rows in `TAKES` in `055zzzzy-supper-voices.js`.
- `lisuna_crawl_rage_01` was never recorded; the rage cue in the score carries that moment.'''
