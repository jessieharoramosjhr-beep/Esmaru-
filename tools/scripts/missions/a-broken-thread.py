# Built in source/main/055zzz6-lisuna-night.js: depart 'weaver', weaver().
M.title = 'A Broken Thread'
M.folder = 'lisuna/day-01/a-broken-thread'
M.sub = 'Lisuna, before dawn. Playable screenplay, shot sequence and voice lines for Asha'
M.status = '**Built and playable. Its six lines are recorded and hooked up.** In Settings → Story it is “Find Asha on the spring path”.'
M.intro = [
    'Still dark. Lisuna goes to find Asha, who weaves, and who can read a piece of cord the way other people read a face. Asha has already found something on a thorn under the lamp. Three knots, and a fourth that Lisuna tied with her own teeth.',
    'Scene contract. ||This mission is already built. In Settings → Story it is “Find Asha on the spring path”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. Its six lines are recorded and hooked up. Only Asha speaks.',
    'Language rule. ||Asha speaks Keilan. Each line gives the Keilan that is spoken, then the English in italics so you know what it means. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'On the spring path. ||Lisuna Reed, 18. Asha Wren, 32, singer and keeper of the Weaver’s House, who lives with Dara.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 4.'
M.frames = [('weaver/w00.png', 'The spring path, before sunrise.'),
    ('lamp/s04.png', 'Asha has found something below the lamp.'),
    ('lamp/s05.png', 'Her warning, then the cord.')]
M.voices = {'Asha': 'The same voice as her supper takes. At supper she was teasing. Here she is awake too early and she is scared, and she hides it by being practical. She talks low because people are asleep in the houses behind them.'}
M.L('''
asha_thread_01 | Asha | Ne humensa tolmi thutasiltha. Ne nutera tesen naliltha, ilu evaliltha. | I lost the turn in the dark. I had to feel my way along the wall. | low, shaken, making little of it | She was frightened and she isn’t going to say so. She doesn’t know Lisuna put the light out. | In the dark I lost the path. I held the stones with my hand, then I walked. | low, shaken | recorded
asha_thread_02 | Asha | Sin aulin ne tamoki rosnuniltha. Tan tuthosa te kesumisa temuliltha. Theke. | Your lamp brought me home. Look what caught on the thorn below it. | low, warm, then curious | Warm first, a thank you. Then she holds something out. “Theh-keh” (look) is almost a whisper. | Your lamp brought me home. Under it, this got stuck on a thorn. Look. | low, warm, then curious | recorded
asha_thread_03 | Asha | Sin inu ne hunsoiniltha: si therin. Ivo tolmisa aatha. Temes talo kehel lumira ta thethel tolilsen. | Your mother sent me to find you. Ivo’s on the cliff path. Someone went by him barefoot. | low, quick, passing on a message, uneasy at the end | Three pieces of news, each one worse. Slow down for “barefoot.” She is watching what it does to Lisuna. | Your mother sent me: find you. Ivo is on the path. Some person with bare feet went near him, I was told. | passing on a message, uneasy | recorded
asha_thread_04 | Asha | Si tensika: hain te. Si nen nute theketha, nen sisun ma theketha. | You know whose it is. You’re doing that thing where you look at my hands instead of my face. | low, gentle, catching out a friend who is lying | Fond and certain. She has known Lisuna all her life. She is not accusing her. She wants to be told. | You know whose this is. You look at my hands, you don’t look at my face. | gentle, catching out a friend | recorded
asha_thread_05 | Asha | Si Ivo theke kei, tutho tole. Venasa sethelnee huse keske lakesonka. | Go low when you see Ivo. A man on the water can count every head on that ridge. | low, serious, a warning | No fuss. It is an order from somebody who loves her. The second sentence is very matter of fact, and that makes it frightening. | If you see Ivo, go low. A man on the sea will count every head. | low, serious, a warning | recorded
''')
M.L('''
lisuna_thread_thought_01 | Lisuna | Meis romatami, ilu kathu. Ne ko lakara romiltha. | Three knots and a fourth pulled tight against them. I tied that one with my teeth. | a quiet thought, her stomach dropping | She is counting them. When she gets to four she knows. Stop. Then the last sentence, very soft. | Three knots, then four. I tied that one with my teeth. | thought, not spoken | recorded
''', optional=True)
M.optional_title = 'her thought about the cord'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. In the game this is text on the screen today and nobody says it. Record it only if you want to hear it.'

M.h('The spring path')
M.d('Before this: Lisuna sat with her mother. She either told her about Aulinai or kept it to herself.')
M.cue('B01', 'The game saves here. The objective reads “Find Asha on the spring path.” The hint is “Ask her about the ochre cord,” or, if Lisuna told her mother nothing, “Get past the houses before Mother wakes.”')
M.shot('C01 / Out of the house (storyboard 1)', 'LIVE POV, no cuts. Blue before the sun. SOUND: water a long way off, one bird.')
M.h('A broken thread')
M.shot('C02 / Asha (storyboard 2)', 'Over Lisuna’s shoulder, among the trees. Asha is standing with something small in her fingers, and Lisuna looks at that instead of at her.')
M.h2('If Lisuna put the lamp out')
M.say('asha_thread_01')
M.h2('If Lisuna kept it burning')
M.say('asha_thread_02')
M.p('Text, both ways: “A short length of ochre cord. Three knots and a fourth pulled tight against them. I tied that one with my teeth.”')
M.say('lisuna_thread_thought_01')
M.h2('Player action: ask which way the tracks went')
M.p('Lisuna’s question is not spoken in the game. Asha answers it.')
M.shot('C03 / Which way (storyboard 3)', 'The same place, held on Asha.')
M.h2('If Mother knows about Aulinai')
M.say('asha_thread_03')
M.h2('If Lisuna kept it to herself')
M.say('asha_thread_04')
M.h2('Both ways')
M.say('asha_thread_05')
M.h2('Player action: the cord')
M.cue('B02', 'Two choices, and neither has a spoken line. “Give Asha the cord for Mother.” Or “Tie it around your wrist.” The next mission is The Cliff Watch.')

M.experience = 'A quiet minute with a friend who can tell you are lying.'
M.beats = [['B01', 'The path before sunrise.', 'Walk.'], ['B02', 'A piece of cord, and a friend who already knows.', 'Ask about the tracks. Keep the cord, or send it home.']]
M.remembers = [['cord: on her wrist', 'It presses into her palm while she listens on the cliff. Mateo later finds a thread of ochre wool on a thorn.'], ['cord: sent home', 'Ralena tells Mateo: “My daughter sent me a piece of cord this morning. It belongs to someone who is still missing.”']]
M.true = ['Who went by barefoot. ||Asha doesn’t know. She is repeating what Ivo said, and both of them hope it was Aulinai. It wasn’t, but nobody finds that out until morning.', 'She lost the path because of Lisuna. ||If the lamp was out, Asha has no idea that Lisuna did it. She must not sound as if she is blaming her.']
M.how = ['“Free” means the player moves on by hand, so length does not matter.', '`asha_thread_05` follows straight on from the line before it, so keep the same breath and volume.']
M.keilan_notes = ['Every line was run through the Keilan checker. It read all but one as right, and it only asks for a second look at “You know whose it is,” because the Keilan says “you don’t look at my face” where the English says “instead of”.',
    'How they know. ||In “Someone went by him” the ending is -sen: Asha was told. She did not see it.', 'Kesumi. ||The word for thorn is the sea urchin’s word. It covers anything that leaves spines in you.']
M.readme = '''## How the voices play [G]

- Jessie's six takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`.
- Her thought about the cord starts 0.6 s after Asha's line, and Asha's warning 0.6 s after her news. Each comes up on screen as it is said.
- `tests/spoken-pages.cjs` plays every branch.'''
