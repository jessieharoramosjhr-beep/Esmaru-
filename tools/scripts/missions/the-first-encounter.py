# Built in source/main/055zzzg-first-encounter.js: ambush, confrontation, paleFight, flight, alone, homeward. From Jessie's screenplay v11.
M.title = 'The First Encounter'
M.folder = 'lisuna/day-03/the-first-encounter'
M.sub = 'Lisuna and Mateo, the third day at dusk. Playable screenplay, shot sequence and voice lines for Lisuna and Mateo'
M.status = '**Built and playable. No voices for the talking yet.** In Settings → Story it is “Approach the Castilian unseen” and then “Survive the Pale One”. The struggle and hurt sounds are already recorded.'
M.intro = [
    'Lisuna gets a man from the ship alone, with a knife at his neck, and asks him the only question she has. He laughs at her. Then something comes out of the trees, and she decides which of them it gets.',
    'Scene contract. ||You wrote this one: it is sections 1 to 8 of your “First Encounter & Aftermath” screenplay, put into the same layout as the others so you can record from it. It is already built. In Settings → Story it is “Approach the Castilian unseen”. The lines are the game’s own, word for word. What is new is the Keilan for her thoughts, the acting direction and the voice list. What happens afterwards with Ralena has its own script, Where Have You Been.',
    'Language rule. ||Lisuna only has a few words of Castilian. She speaks it broken, and falls back into Keilan when it isn’t enough. Mateo speaks Castilian. The Castilian and the Keilan are what you record; the English is the caption. No new Keilan words were needed.',
    'In the clearing. ||Lisuna Reed, 18. Mateo Arnal, 23, who will call himself Don Álvaro. One of the Pale, nobody she knows.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 7.'
M.frames = [('enc/approach.png', 'The man from the ship, alone, with his back to her.'), ('enc/grip.png', 'The knife at his neck. The question.'), ('enc/watch.png', '“Nuvetan…”'), ('enc/fight.png', 'Mateo and the Pale One. The player is Mateo now.'), ('enc/woods.png', 'Running.'), ('enc/night.png', 'Alone by the water. “I stood there.”')]
M.voices = {
    'Lisuna': '18. The same voice as her other takes. Her Castilian is a handful of words she has overheard, so she is slow and thick with it, and the anger is bigger than the grammar. When she goes into Keilan she is suddenly fluent, and that is where the danger is.',
    'Mateo': '23. The same voice as Álvaro’s takes. This is before the name and the good coat mean anything. Contempt first, because he thinks she is a joke. Then he sees what is behind her, and there is nothing left of it but fright and swearing.'}
M.L('''
lisuna_enc_01 | Lisuna | {Hensi…} ¿por qué tú venir aquí? ¿Qué queréis? | Why… why you come here? What do you want? | an island girl with very little Spanish, breathless, demanding, knife to his throat | The first word is Keilan. She hears herself, and starts again in his language. | Why (Keilan)… why you come here? What do you want? | breathless, demanding | lang=Castilian and Keilan
mateo_enc_01 | Mateo | ¿Y a ti qué te importa? | Wouldn’t you like to know? | a young Castilian man, scornful, unafraid, half laughing | He has a knife at his neck and he is still being rude. | And what is it to you? | scornful, half laughing | lang=Castilian
lisuna_enc_02 | Lisuna | {¡Elve!} ¡Los otros! ¿Dónde están? | Answer me! The others! Where are they? | furious, broken Spanish, close to his ear | “Elve” is Keilan, an order. She means her father and everyone who went with him. | Answer (Keilan)! The others! Where are they? | furious | lang=Castilian and Keilan
mateo_enc_02 | Mateo | Estúpida perra salvaje. | Stupid savage bitch. | low, contemptuous, spitting each word | Slow. He wants her to understand it. | Stupid savage bitch. | low, contemptuous | lang=Castilian
lisuna_enc_03 | Lisuna | {Nehus…} Tú decir a los tuyos. Venir más. {Mana…} yo no dejar. | Vile… You’ll tell your people. More will come. No… I won’t let you. | broken Spanish, thinking out loud, getting colder | She is working out what letting him go would mean. By the end she has decided. | Bad (Keilan)… You tell yours. More come. No (Keilan)… I not let. | broken, getting colder | lang=Castilian and Keilan
mateo_enc_03 | Mateo | ¿Ah, sí? ¿Y cómo piensas impedírmelo? | Oh, really? And how do you intend to stop me? | mocking, amused, daring her | He really doesn’t think she can. | Oh yes? And how do you plan to stop me? | mocking, daring her | lang=Castilian
lisuna_enc_04 | Lisuna | Yo matar a ti. | I kill you. | flat, quiet, broken Spanish, completely serious | The quietest line she has. No threat in it. She is telling him. | I to kill you. | flat, quiet | lang=Castilian
lisuna_enc_05 | Lisuna | Nuvetan… | The Pale… | a frozen whisper, looking past him | All the anger goes out in one breath. | The Pale… | a frozen whisper
mateo_enc_04 | Mateo | Hija de puta… | You fucking bitch… | winded, on the ground, in disbelief | She has thrown him down and run. He is trying to get air. | Daughter of a whore… | winded, in disbelief | lang=Castilian
mateo_enc_05 | Mateo | ¡Maldita seas! | Damn you! | shouting after someone, hoarse, frightened | He has seen what is walking towards him. | May you be damned! | shouting after her | lang=Castilian
mateo_enc_06 | Mateo | ¿Qué demonios eres tú? | What the hell are you? | low, shaking, backing away | To the Pale One. He really is asking. | What demons are you? | low, shaking | lang=Castilian
lisuna_enc_06 | Lisuna | Inu… | Inu… Mother… | a small broken voice, half a sob, alone | One word. She is eighteen, sitting in the dark by the water. The caption shows both languages. | Mother… | a small broken voice
''')
M.L('''
lisuna_enc_thought_01 | Lisuna | Ranol! Lotunki ma theke. | Run! Don’t look back. | a panicked thought, running, breathless | Already in the game in Keilan. | Run! Don’t look back. | thought, running
lisuna_enc_thought_02 | Lisuna | Tolmivaana aano aailtha. Ta ne theke kei, ta huthin molu thekiltha. | The stories were true. I saw it in his eyes. He looked at me as though I were nothing. | a shaken thought, running | “His” is Mateo. | The story was true. When he looked at me he saw only a thing. | thought, running
lisuna_enc_thought_03 | Lisuna | Kaivo olsu taloli aikonne? Tale neran tamo therin kei, tale hen nokonne? | How many more will come? What will they do when they find our homes? | a frightened thought, running, fast | | How many people will come? If they find our house, what will they do? | thought, running
lisuna_enc_thought_04 | Lisuna | Ne ta ma thunsiltha. | I should have killed him. | a bitter thought, out of breath | | I didn’t kill him. | thought, running
lisuna_enc_thought_05 | Lisuna | Ne ivuus naliltha. Ne ma nusmiltha. Ne lotunki toliltha. Ne ta nuvetanki nomiltha. | I had the knife. I didn’t run. I went back. I gave him to the Pale. | a horrified thought, piecing it together | Already in the game in Keilan. Four facts, slower each time. | I held the knife. I didn’t flee. I went back. I gave him to the Pale. | thought, slowing down
lisuna_enc_thought_06 | Lisuna | Ne Inuki te sisun ma nomontha. | Mother cannot see me like this. | an ashamed thought, wiping her face | | I will not give Mother this face. | thought, slowing down
lisuna_enc_thought_07 | Lisuna | Ta nasiki nehus nokonka. Ne tensitha. | He would have done worse to us. I know he would. | a thought, arguing with herself | She doesn’t believe the second part. | He will do bad to us. I know it. | thought, crying
lisuna_enc_thought_08 | Lisuna | Ne kosa thotiltha. Ne nuvetan ta kuthe thasviltha. | I stood there. I wanted the Pale to take him. | a confession, very quiet | Already in the game in Keilan. | I stood there. I wanted the Pale to take him. | thought, crying
lisuna_enc_thought_09 | Lisuna | Ne tamoki tole thasvatha. | I want to go home. | a child’s thought, exhausted | Already in the game in Keilan. | I want to go home. | thought, crying
lisuna_enc_thought_10 | Lisuna | Ne taki hen lenonne? Ta kulonka: si voi aailne? Ta nen sisun thekonka. | What am I going to tell her? She’ll ask where I was. She’ll see my face. | an anxious thought, walking home | | What will I say to her? She will ask: where were you? She will see my face. | thought, walking home
lisuna_enc_thought_11 | Lisuna | Ne tamoki ma toliltha. Ne Inu ma sililtha. | I should have gone home. I should have listened. | a regretful thought, walking home | | I didn’t go home. I didn’t listen to Mother. | thought, walking home
lisuna_enc_thought_12 | Lisuna | Osi huse taloli tavutha. | But someone had to do something. | a stubborn thought, walking home | There she is again. The next fight starts here. | But everybody waits. | thought, walking home
''', optional=True)
M.optional_title = 'her thoughts'
M.optional_note = 'Lisuna, inside her own head, on the run and on the way home. In the game these are captions today and her mouth doesn’t move. Record them only if you want to hear them.'

M.h('The approach')
M.d('Before this: Follow the Castilian. The men have been going up for water, and tonight one of them is on his own.')
M.shot('C01 / Behind him (storyboard 1)', 'LIVE POV, crouched, last light. He is standing at the edge of the trees. SOUND: her breathing, his boots.')
M.cue('B01', '“Approach the Castilian unseen.” Get close and jump. He hears her if she rushes.')
M.h('The question')
M.shot('C02 / The grip (storyboard 2)', 'Two-shot, side on. Her arm is round his neck and the knife is at it. She already has struggle sounds recorded, and they play here.')
M.say('lisuna_enc_01', 'mateo_enc_01', 'lisuna_enc_02', 'mateo_enc_02')
M.cue('B02', 'He throws her down. He puts his boot on her face. She gets the knife.')
M.say('lisuna_enc_03', 'mateo_enc_03', 'lisuna_enc_04')
M.h('The Pale')
M.shot('C03 / Behind him (storyboard 3)', 'She looks past him and stops. Somebody is standing between the trees. The shot waits longer than is comfortable.')
M.say('lisuna_enc_05')
M.d('She steps away to run. Then she comes back and pushes him towards it with both hands. Then she runs.')
M.say('mateo_enc_04', 'mateo_enc_05')
M.h('Mateo')
M.shot('C04 / Alone with it (storyboard 4)', 'The player is Mateo now. He has a piece of bone, or his fists.')
M.say('mateo_enc_06')
M.cue('B03', '“Survive the Pale One.” When it is over the game goes back to Lisuna.')
M.h('Running, and the water')
M.shot('C05 / The run (storyboard 5)', 'LIVE POV, running through the woods at night.')
M.say('lisuna_enc_thought_01', 'lisuna_enc_thought_02', 'lisuna_enc_thought_03', 'lisuna_enc_thought_04', 'lisuna_enc_thought_05', 'lisuna_enc_thought_06')
M.shot('C06 / Alone (storyboard 6)', 'She stops by the water and sits down in the dark. She washes. SOUND: her crying, which is already recorded, then nothing.')
M.say('lisuna_enc_06', 'lisuna_enc_thought_07', 'lisuna_enc_thought_08', 'lisuna_enc_thought_09')
M.h('Walking home')
M.d('Dawn. She gets up.')
M.say('lisuna_enc_thought_10', 'lisuna_enc_thought_11', 'lisuna_enc_thought_12')
M.cue('B04', 'Ralena is waiting. The next script is Where Have You Been.')

M.experience = 'You win. Then you find out what you are like when you win.'
M.beats = [['B01', 'One man, his back turned.', 'Crouch, close in, jump, strike.'], ['B02', 'He isn’t afraid of her.', 'Hold on. Get up. Get the knife.'], ['B03', 'It comes for him.', 'As Mateo: guard, dodge, hit.'], ['B04', 'She did that.', 'Run. Sit down. Go home.']]
M.remembers = [['what happened here', 'Ralena finds the marks on her face and the knife in her belt.'], ['the knife', 'Lisuna keeps it. She puts it down in her quiet place.'], ['Mateo', 'He lives. He has seen her face and she has seen his.']]
M.true = ['She pushes him. ||Nobody makes her. She had already stepped towards safety. The voice after that should know it.', 'He isn’t a villain with a speech. ||He is a frightened man being as foul as he can.', 'The Pale One has no name here. ||Nobody recognises them.']
M.how = ['For the lines marked “Castilian and Keilan”, the Keilan word is spelled by sound and the rest is ordinary Spanish. Set the language to Spanish and use Lisuna’s voice.', 'Mateo’s lines are plain Spanish. If his voice comes out modern or Latin American, ask for a Castilian accent from Spain.']
M.keilan_notes = ['Her thoughts were run through the Keilan checker and none was wrong. It asks for a second look at the ones where Keilan has no “should have”: “I should have killed him” becomes “I didn’t kill him.”', 'The Castilian. ||It is from your screenplay and hasn’t been checked by a Spanish speaker for the period.']
M.readme = '''## Hooking the voices up [G]

- `reel()` in `055zzzg-first-encounter.js` times each caption from its length (`1.35 + .054 per letter`). With takes, use the take's length plus about 0.5 s.
- Line numbers in the `lines` array: 0–6 the question, 7 “Nuvetan…”, 8–10 Mateo, 11–16 running, 17–20 at the water, 21–23 walking home.
- Source: Jessie's *Esmaru First Encounter & Aftermath v11*; see `docs/FIRST-ENCOUNTER.md`.'''
