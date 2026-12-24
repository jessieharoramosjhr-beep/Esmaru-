# Built in source/main/055zzzc-lisuna-days.js: shortWay, rescue, attack, ferry, bitten; walking thoughts 055zzze.
M.title = 'Get to Asha'
M.folder = 'lisuna/day-02/get-to-asha'
M.sub = 'Lisuna, the second evening, if Asha takes the short way. Playable screenplay, shot sequence and voice lines for Asha, Oren and Lisuna'
M.status = '**Built and playable. No voices yet.** In Settings → Story it is “Get to Asha”. It only happens if the player loses Asha on the walk home.'
M.intro = [
    'Lisuna got too far ahead, and Asha has gone home the short way, under the fold. The goats are screaming. The peg has come out.',
    'Scene contract. ||This mission is already built. In Settings → Story it is “Get to Asha”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. “Tami romatha” was already in the game in Keilan. None of these lines is recorded yet.',
    'Language rule. ||Everyone speaks Keilan. Each line gives the Keilan that is spoken, then the English in italics so you know what it means. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'Under the fold. ||Lisuna Reed, 18. Asha Wren, 32. Oren Clay, 32. Oswin Reed, who is Pale, and doesn’t speak in this scene.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 5.'
M.frames = [('qa/lisuna-cinema/cine-peg.png', 'The peg is in the grass.'), ('qa/lisuna/days-attack.png', 'Three people on the ground, close and quick.')]
M.voices = {
    'Asha': '32. The same voice as her supper takes. First she is far off and fed up. After the attack she is shaking and very, very clear. She isn’t shouting at Lisuna. It would be easier if she were.',
    'Oren': '32. New voice, not chosen yet, and the same one as in Follow the Bare Prints. He is hauling on a rope with one good arm and talking the way he talks to his goats.',
    'Lisuna': '18. The same voice as her other takes.'}
M.L('''
asha_fold_01 | Asha | Si tohu kei, ne huse miholo ma evalontha. | I’m not walking round the whole hill for your nerves. | calling back from a long way off, irritated, not afraid | Far away. She has turned her back. It is the last ordinary thing she says that night. | If you are afraid, I will not walk the whole hill. | from far off, irritated
oren_fold_01 | Oren | Tami romatha. Tami romatha. | Tami romatha. Tami romatha. | hauling on a rope, out of breath, soothing, desperate, saying it over and over | The same words as in the morning. This time he is begging. It isn’t true any more. | The rope holds. The rope holds. | hauling, soothing, desperate
asha_fold_02 | Asha | Si tensilka: ta hen elvonka. | You knew what he’d answer. | shaking, very quiet, working it out | She has just been saved. She is looking at Lisuna’s hands for blood. The “-kah” is where it lands. | You knew what he will answer, I see now. | shaking, very quiet
asha_fold_03 | Asha | Si tensilka: ta tesa aatha. Ilu ne ko tolmira evaliltha. | You knew he was here when you let me walk that way. | low, stunned, stepping away from her | She steps back before she says it. No tears. Two facts, one after the other. | You knew: he is here. And I walked by that road. | low, stunned
lisuna_fold_01 | Lisuna | Ena. Ne tensiltha. | Yes. I did. | flat, ashamed, not defending herself | Two sentences with air between them. She doesn’t explain. | Yes. I knew. | flat, ashamed
''')
M.L('''
lisuna_fold_thought_01 | Lisuna | Tihun. Ta meirin tihun toliltha. | Too far. I let her get too far. | a panicked thought, running | Between breaths. | Far. She went very far. | thought, running
lisuna_fold_thought_02 | Lisuna | Keremi. Keremi hensi hulane? | The goats. Why are the goats screaming. | a panicked thought, running, dread | She knows why. | Goats. Why do the goats call? | thought, running
lisuna_fold_thought_03 | Lisuna | Lotunki ma theke. Ta tara aansa aatha. | Don’t fall. If you fall she’s alone with him. | a panicked thought, talking herself on | An order, then the reason. | Don’t look back. She is alone with him. | thought, running
''', optional=True)
M.optional_title = 'her thoughts as she runs'
M.optional_note = 'Lisuna, inside her own head. In the game these are text on the screen today and nobody says them. Record them only if you want to hear them.'

M.h('The short way')
M.d('Before this: Lisuna was walking Asha home the long way, and left her behind. Asha had already warned her: “I’m taking the short way!”')
M.shot('C01 / Behind her', 'Lisuna alone on the path, turning round. SOUND: Asha’s voice, small, from a long way back. Then goats.')
M.say('asha_fold_01')
M.p('Text, no voice: “She’s taken the path under the fold. The goats are screaming.”')
M.cue('B01', 'One choice: “Run.” The objective reads “Get to Asha,” with “The path under the goat fold. Run.”')
M.shot('C02 / Running', 'LIVE POV, flat out, getting dark. SOUND: her breath, her feet, the goats getting louder.')
M.say('lisuna_fold_thought_01', 'lisuna_fold_thought_02', 'lisuna_fold_thought_03')
M.h('The peg')
M.shot('C03 / On the ground (storyboard 1–2)', 'Very close, low, handheld. Oswin is on her. Lisuna already has screams and struggle sounds recorded, and they play here.')
M.p('Text, no voice: “The peg is in the grass. Oswin is on her.” “Asha isn’t screaming. She’s saying his name, his house name, over and over, the way you’d wake someone.”')
M.note('Question for Jessie. ||The game doesn’t say which name Asha uses. Oren calls him “Osi”. If Asha should say it out loud here, tell me the name and I’ll add the line.')
M.h2('Player action: pull Asha clear, or put your arm between them')
M.p('Text, no voice: “I drag her back by her cloak. Not fast enough. His teeth close on her forearm and let go.” Or: “I put my arm in his mouth. It doesn’t hurt yet. Then it does.”')
M.d('Oren comes over the wall with the rope. He gets it round Oswin’s chest and pulls him back against the post, talking, talking.')
M.say('oren_fold_01')
M.cue('B02', '“Bind Asha’s arm. Take her to Lina.” Or, if it was Lisuna: “Hide your arm. Take Asha home.”')
M.h2('Player action: risk the ferry call')
M.cue('B03', 'Only if Lisuna tapped the signal in the morning and he answered. Two taps for the ferry, then wait for him to turn. “One back. He’s looking at me. Pull her clear now!” Too soon or too late and somebody is bitten.')
M.shot('C04 / One back', 'He stops, with his head up, listening. For a second he is a ferryman again.')
M.d('Asha is out. She checks Lisuna’s hands for blood before she lets go. Then she steps away from her.')
M.say('asha_fold_02', 'asha_fold_03')
M.h2('Player action: “Yes. I did.”')
M.say('lisuna_fold_01')
M.cue('B04', 'The night ends here. The next mission is The Third Morning.')

M.experience = 'The secret you kept has its teeth in your friend.'
M.beats = [['B01', 'She has gone the other way.', 'Run.'], ['B02', 'He is on her.', 'Pull her, or put your own arm in the way.'], ['B03', 'He still answers the ferry.', 'Two taps, wait, pull.'], ['B04', 'She knows you knew.', 'Say yes.']]
M.remembers = [['Asha was bitten', 'Lina treats her arm. Asha won’t say who did it. The bite can kill her later.'], ['Lisuna was bitten', 'She hides it, and Mother smells the cloth.'], ['nobody was bitten', 'Asha remembers that Lisuna saved her arm, and that she knew he was there.']]
M.true = ['Asha isn’t angry, she is awake. ||“You knew” is two flat facts.', 'Oren’s words. ||“The rope holds” is a prayer in the morning and a lie at night. It should be the same voice with the breath knocked out of it.']
M.how = ['“Free” means the player moves on by hand. `oren_fold_01` can be long; let him say it four or five times and cut it later.']
M.keilan_notes = ['Every line was run through the Keilan checker and none was wrong. It asks for a second look at Asha’s lines, because the Keilan keeps the thing Lisuna knew in the present: “You knew: he is here.”', 'Don’t fall. ||Keilan has no word for falling yet, so the last thought says “Don’t look back.”']
M.readme = '''## Hooking the voices up [G]

- `asha_fold_01` opens the page “The short way”; play it far off and quiet, behind the player.
- `oren_fold_01` comes after about 4 s on its page, under the struggle.
- `asha_fold_02` and `_03` share a page with her checking Lisuna's hands between them; leave about 2.5 s.'''
