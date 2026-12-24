# Built in source/main/055zzzc-lisuna-days.js: dawn, knot, treeline, edge, after; walking talk 055zzze.
M.title = 'The Treeline'
M.folder = 'lisuna/day-03/the-treeline'
M.sub = 'Lisuna, before the third sunrise, if she told Dara. Playable screenplay, shot sequence and voice lines for Dara, Oren and Oswin'
M.status = '**Built and playable. No voices yet.** In Settings → Story it is “Meet Dara at the fold” and then “Lead Oswin to the treeline”. It only happens if Lisuna told Dara.'
M.intro = [
    'Before it is light, four people walk up to the woods. Lisuna goes in front with a lamp, because he follows a light. Behind her are a man on a rope, the man who loves him, and his sister, who is going to say his name.',
    'Scene contract. ||This is already built. In Settings → Story it is “Meet Dara at the fold” and then “Lead Oswin to the treeline”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. “Nuvetan olvunsa toliltha” was already in the game in Keilan. None of these lines is recorded yet.',
    'Language rule. ||Everyone speaks Keilan. Each line gives the Keilan that is spoken, then the English in italics so you know what it means. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'On the path. ||Lisuna Reed, 18. Dara Wren, 32. Oren Clay, 32, with a bitten arm. Oswin Reed, Dara’s brother, the ferryman. He doesn’t speak. He hums.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 6.'
M.frames = [('qa/lisuna/days-dawn.png', 'The fold before first light.'), ('qa/lisuna/days-treeline.png', 'The edge of the trees.'), ('qa/lisuna/days-bowl.png', 'Oren’s bowl, left on a root.')]
M.voices = {
    'Dara': '32. The same voice as her supper takes. Dry, exact, and holding on by a thread. She hasn’t slept. She gives plain orders because plain orders are something she can do.',
    'Oren': '32. The voice of his recorded takes in Follow the Bare Prints. He talks to Oswin the whole way up, low, like someone walking a frightened animal through a gate. At the end there is nothing left in it.',
    'Oswin': 'The voice of his recorded takes in Follow the Bare Prints. Only a hum.'}
M.L('''
dara_tree_01 | Dara | Aulin hoka. Nera sin lotunsa evalontha. | Walk in front with the lamp, | low, plain, an order | Practical. She is not looking at her brother. | Carry the lamp. We will walk behind you. | low, plain, an order
dara_tree_02 | Dara | Ta aulinki toleruu. Nuvetan huse ko nokuruu. | He follows a light. They all do. | low, dry, forcing out the second part | “They” is the hard word. It puts him with the others. | He goes to a lamp. All the Pale do that. | low, dry
oren_tree_01 | Oren | Tesa. Aulin theke, Osi. Kehi. | Here. Watch the light, Osi. That’s it. | soft, coaxing, walking backwards with him | Each word is a step. | Here. See the lamp, Osi. Good. | soft, coaxing
oren_tree_02 | Oren | Si neki lenuruu: ne kaivo keremi evaltha. Teku siki theke. | You used to tell me I walked like a goat on a wall. Look at you now. | soft, teasing him, breaking a little | He is flirting with someone who can’t answer. A smile, and then it goes. | You always told me: I walk like a goat. Now look at you. | soft, teasing, breaking
dara_tree_03 | Dara | Ta ilo lotunsa ne hokiltha. Ne kivo ma aailtha. | He carried me across the landing on his shoulders. I was older than you are. | dry, telling it straight, remembering | She is telling Lisuna, not the others. The second sentence is nearly funny. | He carried me on his back. I was not a child. | dry, remembering
oren_tree_03 | Oren | Ne letheen vastiltha, Osi. Huse humei. Ne letheen vastiltha. | I kept it dry, Osi. Every night. I kept it dry. | very quiet, promising, close to tears | He is answering the question from the bowl, three mornings late. He says it twice because he isn’t sure it got through. | I kept it dry, Osi. Every night. I kept it dry. | very quiet, close to tears
dara_tree_04 | Dara | Lisuna. Kosusa ne hen lenontha, ko ma silo. | Lisuna. Whatever I say at the trees, you didn’t hear it. | low, close, serious | She is about to say his true name, and nobody else may know it. | Lisuna. What I will say at the trees, don’t hear that. | low, close, serious
dara_tree_05 | Dara | Lisuna, ma ranol. Ta teku theiru ma evaltha. | Slower, Lisuna. He can’t keep your pace any more. | low, firm, over the creak of the rope | If the player rushes. | Lisuna, don’t run. Now he doesn’t walk fast. | low, firm
oren_tree_04 | Oren | Kehi, kehi, Osi. Ta sive ma tolonka. | Easy, easy, Osi. She’s not leaving you. | soothing, quick, straining on a rope | If the player rushes. The rope is tight and he has one good arm. | Good, good, Osi. She will not go from you. | soothing, straining
oren_tree_05 | Oren | Nuvetan olvunsa toliltha. | Nuvetan olvunsa toliltha. | flat, empty, to the trees | In the game the Keilan is the caption. “He went to the woods. I saw it.” The proper ending, said by somebody who wishes he hadn’t seen it. | The Pale one went to the woods, I saw it. | flat, to the trees
oren_tree_06 | Oren | Si aano leniltha. | You told it right, | tired, honest, looking at his arm | Kind. That is what makes the next one hurt. | You said it true. | tired, honest
oren_tree_07 | Oren | Ne ko uthutha: si aano leniltha. | I hate that you told it right. | low, bitter, not at her | He isn’t blaming her. | I hate it: you said it true. | low, bitter, not at her
''')
M.L('''
oswin_hum_01 | Oswin | mm-mm… … mm-mm… | Oswin hums. Two notes, a pause, two more: the ferry call. | a man humming absent-mindedly, gentle, tuneless, a little hoarse, two notes, a pause, two notes, no words | The same two notes each time. It has to match the taps: two, a gap, two. You may want to pick the notes yourself. | | hums | lang=Sound; under=about 6 s
lisuna_tree_thought_01 | Lisuna | Ma ranol. Ta aulinki toleruu. Huse ko nokuruu. | Don’t hurry. He follows a light. They all do. | a quiet thought, steadying herself | Dara’s words, repeated under her breath. | Don’t run. He goes to a lamp. They all do that. | thought, walking
lisuna_tree_thought_02 | Lisuna | Ta aulin theke kei, tami hulatha. | The rope creaks every time he stops to look at the lamp. | a quiet thought, listening | | When he looks at the lamp, the rope calls. | thought, walking
lisuna_tree_thought_03 | Lisuna | Rimankul, akolossa. Dara leniltha: aulin, tami, huthin nera. | Tomorrow, before light. Dara said a lamp, a rope and nobody else. | a quiet thought, dreading it | During the open day before. | Tomorrow at dawn. Dara said: a lamp, a rope, only us. | thought, the day before
lisuna_tree_thought_04 | Lisuna | Dara tekaavi kivon romatami ma romiltha. | Dara hasn’t tied a new knot today. | a quiet thought, noticing | During the open day before, at Dara’s door. | Today Dara tied no new knot. | thought, the day before
''', optional=True)
M.optional_title = 'the humming and her thoughts'
M.optional_note = 'The thoughts are Lisuna, inside her own head, as in the opening film. In the game all of these are text on the screen today. Record them only if you want to hear them.'

M.h('The day before')
M.d('Before this: Lisuna told Dara that her brother is in Oren’s fold. Dara said, “At first light I’ll say his name. Bring a lamp.” The day is open until then.')
M.say('lisuna_tree_thought_03', 'lisuna_tree_thought_04')
M.h('Before first light')
M.shot('C01 / The gap in the wall (storyboard 1)', 'Four people in the dark at the fold, one lamp. Nobody talks at first. SOUND: a rope, breathing, and one of them humming.')
M.p('Text, no voice: “Dara is already at the wall. She hasn’t slept.” “He holds out the other end and his good wrist. He can’t knot it with one hand.”')
M.cue('B01', 'Lisuna ties the ferry knot on Oren’s wrist: the stick round twice, then pull. He tests it and nods.')
M.say('dara_tree_01', 'dara_tree_02')
M.h2('Player action: take the lamp')
M.h('The walk')
M.shot('C02 / In front', 'LIVE POV, walking. Lisuna is in front with the lamp, so the player hears the other three and has to look back to see them. Hurrying pulls the rope tight.')
M.say('oren_tree_01', 'lisuna_tree_thought_01', 'oren_tree_02', 'oswin_hum_01', 'dara_tree_03', 'lisuna_tree_thought_02', 'oren_tree_03', 'dara_tree_04')
M.h2('If the player hurries')
M.cue('B02', 'Two warnings, one from each of them. If the rope stays tight for too long: “Oswin sits down in the path and won’t move. When Oren pulls, he pulls back, and Oren goes down on the stones with the rope round his wrist.” Then retry from the fold, and after three tries, “Let Oren set the pace.”')
M.say('dara_tree_05', 'oren_tree_04')
M.h('The treeline')
M.shot('C03 / The edge (storyboard 2)', 'Wide, still, first grey light. Dara takes the rope off him herself and stands close.')
M.p('Text, no voice: “She says his true name. I’m not meant to hear it, so I don’t.” “He stops humming. He looks at the lamp, then at Oren, then he walks into the trees as if someone called him for supper.”')
M.note('Do not record his name. ||The game keeps it secret on purpose. In the take there should be nothing there but wind.')
M.h2('Player action: leave the bowl at the trees')
M.shot('C04 / The bowl (storyboard 3)', 'Lisuna kneels and sets Oren’s bowl on a root. Oren watches her do it and says nothing for a long moment.')
M.say('oren_tree_05')
M.h2('Player action: take Oren home')
M.d('She takes his good arm. Halfway down he stops, unties the cloth and looks at what is under it, as if it belongs to somebody else.')
M.say('oren_tree_06', 'oren_tree_07')
M.cue('B03', '“Go home to Mother.” The next mission is The Third Morning.')

M.experience = 'A funeral for somebody who is walking to it.'
M.beats = [['B01', 'Oren holds out his wrist.', 'Tie the knot.'], ['B02', 'They talk to him the whole way.', 'Walk slowly. Keep the light where he can see it.'], ['B03', 'He goes.', 'Leave the bowl, or take Oren home.']]
M.remembers = [['left the bowl', 'There is food at the treeline for him.'], ['took Oren home', 'Oren said it out loud: “I hate that you told it right.”'], ['Oswin was named', 'His voice stops coming to the doors at night.'], ['Oren', 'He walks past Lisuna’s house without stopping for a while.']]
M.true = ['It isn’t a horror scene. ||Nobody is afraid of him this morning.', 'Oren talks because silence would be worse. ||His lines aren’t speeches. They are what you say to keep someone walking.', 'Dara never breaks. ||The closest she comes is “They all do.”']
M.how = ['Lines on the walk play by themselves. Keep them natural. The game can wait for the take.', '`oren_tree_06` and `_07` are one speech with a breath in the middle.']
M.keilan_notes = ['Every line was run through the Keilan checker and none was wrong. It asks for a second look at “He carried me across the landing”, because Keilan has no word for shoulders and it says “on his back”.',
    'Osi. ||In Keilan the word “osi” means “but”. So “Watch the light, Osi” could be heard as “Watch the light, but…”. It works as a pet name said on its own with a pause in front of it. If it bothers you, we can change the nickname; it is only in Oren’s lines.', 'He went to the woods. ||The ending is -tha, I saw it. There is no other ending he could honestly use.']
M.readme = '''## Hooking the voices up [G]

- The walking talk is `055zzze-lisuna-talk.js`, leg `treeline`. Oren, Dara and Oswin walk behind Lisuna, so place the sound there.
- `oswin_hum_01` can loop quietly under the whole walk and stop at the name.
- The pages at the fold and the trees need rows in `TAKES` in `055zzzzy-supper-voices.js`.'''
