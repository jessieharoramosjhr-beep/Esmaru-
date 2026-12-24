# Built in source/main/055zzzc-lisuna-days.js: daraLeg, account; walking thoughts 055zzze.
M.title = 'The Ferry Knot'
M.folder = 'lisuna/day-02/the-ferry-knot'
M.sub = 'Lisuna, the second morning, if she tells. Playable screenplay, shot sequence and voice lines for Dara and Lisuna'
M.status = '**Built and playable. Its seven spoken lines are recorded and hooked up; the four optional thoughts are still text.** In Settings → Story it is “Find Dara at the Potter’s House”. It only happens if Lisuna decides to tell her.'
M.intro = [
    'Dara’s brother went out on his ferry and the ferry came back empty. She has tied a ferry knot every day since. Now Lisuna has to walk to her door and tell her where he is.',
    'Scene contract. ||This mission is already built. In Settings → Story it is “Find Dara at the Potter’s House”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. The spoken lines are recorded; the thoughts are not.',
    'Language rule. ||Dara and Lisuna speak Keilan. Each line gives the Keilan that is spoken, then the English in italics so you know what it means. Record only the Keilan; the English is the caption. No new Keilan words were needed.',
    'At the door. ||Lisuna Reed, 18. Dara Wren, 32, the witness. She is the one people come to when something has to be told truthfully, and she says how she knows everything she says.']
M.frame_note = 'Captures from the built mission, in story order. Numbers match the storyboard in section 4.'
M.frames = [('qa/lisuna/days-dara.png', 'The door of the Potter’s House. “Say it the way you saw it.”')]
M.voices = {
    'Dara': '32. The same voice as her supper takes. Dry, exact, unhurried. She already knows something is wrong from Lisuna’s face. She holds herself together by being precise, and the more it hurts, the more precise she gets.',
    'Lisuna': '18. The same voice as her other takes. She is trying to do it right. She was taught from a small child that you say only what you saw.'}
M.L('''
dara_knot_01 | Dara | Lisuna. Lakesu sive aa kei, taloli te sisun te veesaki rosnunruu. | Lisuna. You have the face people bring to this door when the count is wrong. | dry, level, already bracing for it | The name first, and a look. Then very even. She has had this conversation with many people and never been the one it was about. | Lisuna. When the count is false, people bring this face to this door. | dry, already bracing | recorded
dara_knot_02 | Dara | Si hen thekiltha, ko lenu. Huthin ko lenu. | Say it the way you saw it. Only what you saw. | quiet, firm, precise, asking for the truth | It is what she says to everybody. This time it is the only thing holding her up. | What you saw, say that. Only that say. | quiet, firm | recorded
lisuna_knot_01 | Lisuna | Ne tesensa ta thekiltha. Oren tara aailtha. Ne huthin ko naletha. | I saw him at the post. Oren was with him. That’s all I can swear to. | careful, low, choosing each word, hands held still | Three facts. No comfort in them. She wants to say more and she stops herself. | I saw him at the stone. Oren was with him. I swear only that. | careful, choosing each word | recorded
dara_knot_03 | Dara | Akolossa ne tan esen lenontha. Aulin rosnun. | At first light I’ll say his name. Bring a lamp. | very controlled, almost no voice, a decision | She has just pulled the knot tight with her teeth. It is an order, and it is the end of him. Flat, then “ow-leen” a little softer. | At dawn I will say his name. Bring a lamp. | very controlled | recorded
lisuna_knot_02 | Lisuna | Ta siki kuliltha. | He asked for you. | gentle, kind, not quite true | It is a kindness and it is a lie. Too quick. | He asked for you. | gentle, not quite true | recorded
dara_knot_04 | Dara | Ta te lenilka: si thekilne? Momau si te thasvane? | Did you see him say it, or do you want him to have said it? | quiet, exact, not looking up, no anger | She isn’t punishing her. She needs to know whether it is real, and it nearly breaks her to ask. | He said it: did you see? Or do you want it? | quiet, exact, not looking up | recorded
dara_knot_05 | Dara | Ko ma nesis aatha. Akolossa ne tan esen lenontha. Aulin rosnun. | It doesn’t matter. At first light I’ll say his name. Bring a lamp. | quieter, tired, letting the lie go | It matters a great deal. She lets Lisuna off. Then the decision, the same words as the other version and a lot more alone. | That is not big. At dawn I will say his name. Bring a lamp. | quieter, letting it go | recorded
''')
M.L('''
lisuna_knot_thought_01 | Lisuna | Ne huthin ko lenontha: ne hen thekiltha. Dara huthin ko kuthonka. | Only what I saw. Dara won’t take anything else. | a quiet thought, rehearsing | She is practising on the way. | I will say only that: what I saw. Dara will take only that. | thought, walking
lisuna_knot_thought_02 | Lisuna | Ne kumo thekiltha. Oren, tan nutesa veel uhuun aailtha. Oswin moliltha. | I saw the bowl. I saw the cloth on Oren’s arm, wet through. I saw Oswin eat. | a quiet thought, listing facts, sickened | A list. The last one is hard to say. | I saw the bowl. Oren, the cloth on his arm was wet. Oswin ate. | thought, if she noticed the cloth
lisuna_knot_thought_03 | Lisuna | Ne tesensa Oswin thekiltha. Oren tara aailtha. | I saw Oswin at the post. I saw Oren beside him. | a quiet thought, listing facts | The same list, shorter. | I saw Oswin at the stone. Oren was with him. | thought, if she didn’t notice
lisuna_knot_thought_04 | Lisuna | Ta taki ma kuliltha. Hai ma sililtha. Ne sulo kei, Dara lenkee aaonka. | He never asked for her. Nobody heard him ask for anything. It would be kinder to say he did. | a quiet thought, tempted to lie | Two facts, a stop, and then the temptation. | He did not ask for her. Nobody heard. If I lie, Dara will be glad. | thought, near the door
''', optional=True)
M.optional_title = 'her thoughts on the way down'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. In the game these are text on the screen today and nobody says them. Record them only if you want to hear them.'

M.h('The walk down')
M.d('Before this: Lisuna found Oswin alive, or something like it, in Oren’s goat fold. She told Oren that Dara has to know, or she slipped away without a word.')
M.cue('B01', 'The game saves here. The objective reads “Find Dara at the Potter’s House,” with “She will be at the door with the ferry knots. She always is, at this hour.” Her thoughts come one at a time as she walks.')
M.shot('C01 / Down the hill', 'LIVE POV, early sun. SOUND: the goats behind her, getting fainter.')
M.say('lisuna_knot_thought_01', 'lisuna_knot_thought_02', 'lisuna_knot_thought_03', 'lisuna_knot_thought_04')
M.p('Text only, not in the voice list, because it is a list of grammar endings: “Seen, -tha. Heard, -sen. Worked out, -ka. Mother made me say them before I could say my own name.”')
M.h('The ferry knot')
M.shot('C02 / The door (storyboard 1)', 'Two-shot across the doorway. Dara is tying a rope and doesn’t stop.')
M.say('dara_knot_01')
M.d('She holds up the knot she is tying.')
M.say('dara_knot_02')
M.h2('Player action: tell it with -tha')
M.p('If Lisuna saw the wet cloth on Oren’s arm she doesn’t speak. Text: “I show her how the cloth was tied. She reaches for her own wrist.” If she didn’t see it:')
M.say('lisuna_knot_01')
M.d('Dara finishes the knot. Pulls it tight with her teeth.')
M.say('dara_knot_03')
M.h2('Player action: “He asked for you.”')
M.say('lisuna_knot_02')
M.d('Dara doesn’t look up.')
M.say('dara_knot_04')
M.d('Then, quieter.')
M.say('dara_knot_05')
M.cue('B02', '“Leave her with the knots.” The day is open until dusk. The next mission of this branch is The Treeline.')

M.experience = 'A very short scene where the kind answer is the wrong one.'
M.beats = [['B01', 'The walk, practising what to say.', 'Walk.'], ['B02', 'Dara asks for only what she saw.', 'The truth, or a kindness.']]
M.remembers = [['told it as she saw it', 'Dara tells Ralena that she used the right endings. “From Dara that is a great deal.”'], ['said he asked for her', 'Dara remembers it: nobody saw that. Ralena asks, “Did he?”']]
M.true = ['The endings matter. ||In Keilan the end of the verb says how you know. “He asked for you” has to end in -tha, “I saw it”, and Dara hears that it is a lie in the last syllable. Say that “-thah” a little too clearly.', 'Dara does not cry. ||She ties a knot.']
M.how = ['“Free” means the player moves on by hand, so length does not matter.']
M.keilan_notes = ['Every line was run through the Keilan checker. It read the spoken lines as right and only asks for a second look at the last thought, because it is worded around Dara (“if I lie, Dara will be glad”).', 'Dara’s question. ||“Did you see him say it” becomes “He said it: did you see?” Seeing is the word that carries the whole scene.']
M.readme = '''## How the voices play [G]

- Jessie's seven takes (23 December) are rows in `TAKES` and `PAGES` in `055zzzzy-supper-voices.js`.
- Dara's second line comes 1.1 s after her first, while she holds up the knot.
- After Lisuna's account there are 2.8 s for the knot to be finished and pulled tight. Then Dara says it.
- “He asked for you.” is said out loud before Dara answers. She takes 1.6 s to answer, and 1.5 s before she lets it go.
- If Lisuna saw the cloth on Oren's arm she shows it with her hands and doesn't speak, so only Dara is heard.
- `tests/bowl-and-knot.cjs` plays both answers.'''
