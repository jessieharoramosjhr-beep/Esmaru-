# Built in source/main/055zzz6-lisuna-night.js (depart 'ridge', skyline, lookout, vigil) and 055zzzb-island-night.js.
M.title = 'The Cliff Watch'
M.folder = 'lisuna/day-01/the-cliff-watch'
M.sub = 'Lisuna, day one, before dawn. Playable screenplay, shot sequence and voice lines for Ivo, Lisuna and Gil'
M.status = '**Built and playable. No voices yet.** In Settings → Story it is “Reach Ivo below the skyline”. The English is the game’s own, word for word; the Keilan and the acting direction are new (23 December).'
M.intro = [
    'It is still dark. Lisuna has a cord that belongs to her missing friend, and Ivo is out on the cliff, watching the water. She goes to ask him one question. To reach him she has to stay low, because there are men in a boat right under the ridge. Somebody did pass Ivo in the dark. Then two knocks come up from the shore, and they are the wrong ones.',
    'Scene contract. ||This mission is already built. In Settings → Story it is “Reach Ivo below the skyline”. The English below is the game’s own, word for word, and nothing has been added to it. What is new is the Keilan, the acting direction, the scene notes and the voice list. None of these lines is recorded yet.',
    'Language rule. ||Ivo and Lisuna speak Keilan. Each line gives the Keilan that is spoken, then the English in italics so you know what it means. Record only the Keilan; the English is the caption. Gil’s one line is Castilian. No new Keilan words were needed.',
    'On the ridge. ||Lisuna, 18, awake since her birthday supper. Ivo Reed, 32, who watches the night paths and knows people by their footsteps. Down by the water: Gil, 36, and the man he calls Don Álvaro, who is Mateo.']
M.frame_note = 'Nine captures from the built mission, in story order. Numbers match the storyboard in section 5.'
M.frames = [('cliff/02-mid.png', 'The path before dawn, through Lisuna’s eyes. The sea shows between the trees.'),
    ('cliff/03-near-standing.png', 'The bend, standing. Ivo is a small shape on the left, against the sky. “Ivo signals down.”'),
    ('cliff/04-near-low.png', 'The same place, crouched. The hint turns to “approach Ivo quietly.”'),
    ('cliff/10-fail.png', 'The watch is found.'),
    ('cliff/05-ivo.png', 'Two people kneeling, side on. Ivo’s first line.'),
    ('cliff/06b-choice.png', '“Whoever it was stopped walking.” Then the choice.'),
    ('cliff/07-knot.png', 'Lisuna alone. She listens for the second knock.'),
    ('cliff/09-oar-1.png', 'Ne silotha. I hear it.'),
    ('cliff/09-oar-3.png', 'The shore below. Mateo in his hat, Gil beside him, the canoe tied up. “Don Álvaro?”')]
M.voices = {
    'Ivo': '32. The same voice as his supper takes, low and rough. At supper he was joking; here he is working. Everything is a whisper, because the men are close enough to hear. Short words, no wasted breath, eyes on the water.',
    'Lisuna': '18. The same voice as her other takes. She has not slept. Whispering, and trying to sound as if the answer doesn’t matter.',
    'Gil': '36. New voice, not chosen yet. Low, amused, pleasant when he is dangerous. Castilian from Castile.'}
M.line('ivo_watch_01', 'Ivo', 'Si lenil sanusa. Tale aiko ethonluu, ne elan taloli olvunki rosnuniltha.', 'Right where you said. I moved the water carriers before they came.',
    'whispering, low and rough, a man on watch, respect in it', 'A report, not praise. Stop after “sah-noo-sah.” He is proud of her and won’t say so. The last word goes down.', 'At the place you said. Before they came, I brought the water people uphill, I saw it.', 'whispering, a quiet respect')
M.line('ivo_watch_02', 'Ivo', 'Nera venatamon veel thekiltha. Mauhas tutho aa ethonluu, nera ma thekiltha.', 'We saw the sail. We didn’t see the little boat until it was under us.',
    'whispering, low and rough, angry with himself', 'The first sentence is flat. In the second he is owning up to a mistake. Lean on “mah” (not). “Mau” rhymes with “now.”', 'We saw the ship’s cloth, I saw it. Before the canoe was below, we did not see it.', 'whispering, angry with himself')
M.line('ivo_watch_03', 'Ivo', 'Si soroki tolilka. Sethelneeli kosa aatha: si kaunve tensine?', 'You were on the strand. How long have you known there were men out there?',
    'whispering, low and rough, hurt, holding his temper', 'He has worked it out and he waits a moment before saying so. Then the question, slow and quiet. Hurt more than angry.', 'You went to the shore, I worked it out. Men are there, I see them: since when do you know?', 'whispering, hurt, holding his temper')
M.line('lisuna_watch_01', 'Lisuna', 'Kivon lahe tesa tolilne?', 'Did a girl pass you?',
    'whispering, trying to sound calm, afraid to hope', 'Too casual. Let the breath catch before “toh-leel-neh.” It is the only thing she came for.', 'Did a young woman go by here?', 'whispering, trying to sound calm')
M.line('ivo_watch_04', 'Ivo', 'Ne tolmisa temes talo sililtha. Ne tavi huliltha. Ilu ta thotilka.', 'I heard someone on the path. I called out twice. Whoever it was stopped walking.',
    'whispering, careful, uneasy', 'He only says what he heard. Three sentences, a silence after each. The last one bothers him, so slow right down.', 'On the path I heard some person. I called two times. Then they stood still, I worked it out.', 'whispering, careful, uneasy')
M.line('lisuna_watch_02', 'Lisuna', 'Ne silotha.', 'I hear it.',
    'barely a breath, hope rising', 'Two words on one breath, already leaning toward the sound. She thinks it is Aulinai.', 'I hear it.', 'barely a breath, hope rising', under='under 2 s')
M.line('gil_watch_01', 'Gil', '¿Don Álvaro?', 'Don Álvaro?',
    'low, easy, a little amused, calling to a man a few steps away', 'Not a shout. Easy and friendly, as if he were being polite. The name lifts at the end.', '', 'low, easy, from the shore below', under='under 1.5 s', lang='Castilian')
M.optional_title = 'her thoughts'
M.optional_note = 'Lisuna, inside her own head, as in the opening film. In the game these four are text on the screen today and nobody says them. Record them only if you want to hear them.'
M.line('lisuna_watch_thought_01', 'Lisuna', 'Tan nute kauthes thotatha. Ne kuthetha.', 'His hand starts up again. I catch it.',
    'a quiet thought, tense', 'Flat, close to the microphone, no acting.', 'His hand stands again. I take it.', 'thought, not spoken', optional=True)
M.line('lisuna_watch_thought_02', 'Lisuna', 'Nen romatami nutesa kemautha. Ne tavi natau tavutha.', 'The fourth knot presses into my palm. I listen for the second knock.',
    'a quiet thought, holding her breath', 'Slow. She is counting. Leave the end hanging.', 'My knot presses in my hand. I wait for two knocks.', 'thought, if she kept the cord', optional=True)
M.line('lisuna_watch_thought_03', 'Lisuna', 'Ne inun nute tamisa losinthutha. Ta tensonka: hain romatami.', 'I picture Mother smoothing the cord across her knee. She’ll know whose knot it is.',
    'a quiet thought, tender, sad', 'Warm until the pause, then sad. “Hine” (whose) is the word that hurts.', 'I dream my mother’s hand on the cord. She will know whose knot.', 'thought, if she sent the cord home', optional=True)
M.line('lisuna_watch_thought_04', 'Lisuna', 'Kosura kosu. Ne thethel hulatha. Ilu venave kosu aikotha.', 'Wood against wood. I nearly call out. Then the blade of an oar comes out of the water.',
    'a quiet thought, hope turning to dread', 'The first two sentences are happy. Stop. The last one is cold.', 'Wood with wood. I nearly call. Then wood comes out of the sea.', 'thought', optional=True)

M.h('Below the skyline')
M.d('Before this: Asha has given Lisuna the cord and a warning. “Go low when you see Ivo. A man on the water can count every head on that ridge.” The cord is on Lisuna’s wrist, or on its way to her mother.')
M.cue('B01', 'The game saves here. The objective reads “Reach Ivo below the skyline,” and under it “Crouch before the bend. Ease the stick near the watch.” A gentle push on the stick walks slowly. A full push runs.')
M.shot('C01 / The path (storyboard 1)', 'LIVE POV, Lisuna’s eyes, no cuts. About half past five. SOUND: her steps, the surf getting closer.')
M.d('EXT. THE CLIFF PATH — BEFORE DAWN. The trees thin out. Past the bend there is only the ridge, a strip of sea and a pink sky. A man is kneeling where the path ends.')
M.h2('Player action: get low')
M.cue('B02', 'The last 14 metres count. Standing up or moving fast gets the watch seen after about a second and a half: “Ivo signals down · B / C crouch · ease the stick.” Low and slow brings the danger back down: “Stay below the skyline · approach Ivo quietly.”')
M.shot('C02 / The bend (storyboard 2–3)', 'LIVE POV. Ivo turns to face her as she comes. The horizon drops out of sight when she crouches, and so does she.')
M.h2('If the watch is found')
M.cue('B03', 'Text on the screen, no voice, because it repeats on every retry: “A voice carries up from the boat. Ivo drops flat. A second voice answers from directly below us. They’ve found the watch.” Choices: “Retry from Asha’s path.” After the third time, also “Let Ivo lead you under cover,” which goes straight to the next section (storyboard 4).')
M.h('The cliff watch')
M.shot('C03 / Two kneeling (storyboard 5)', 'Side-on two-shot, close to the ground, both of them on their knees and facing each other. The camera moves in a little. The men are below, so nobody raises their voice.')
M.cue('B04', 'Ivo has one of three first lines. It depends on what Lisuna told people when she got home from the landing.')
M.h2('If she told them where the boat would land')
M.say('ivo_watch_01')
M.h2('If she told them only about the ship')
M.say('ivo_watch_02')
M.h2('If she told nobody')
M.say('ivo_watch_03')
M.d('She doesn’t answer him.')
M.h2('Player action: ask him')
M.say('lisuna_watch_01', 'ivo_watch_04')
M.shot('C04 / His hand (storyboard 6)', 'His hand starts up again and she catches it. In the game this is text only; there is no animation for it yet.')
M.say('lisuna_watch_thought_01')
M.h2('Player action: who keeps the watch')
M.cue('B05', 'Two choices, and neither has a spoken line. “Take his place. Send him to the houses.” Or “Ask him to stay and guard the spring.”')
M.h('The first oar')
M.shot('C05 / Listening (storyboard 7)', 'Lisuna alone in the shot, kneeling, looking toward the water.')
M.cue('B06', 'What she thinks depends on the cord.')
M.say('lisuna_watch_thought_02', 'lisuna_watch_thought_03')
M.h2('Player action: listen')
M.cue('B07', 'Two knocks of wood on wood, a third of a second apart. It is the girls’ signal, the one she taught the table at supper: two quick ones mean it’s safe to come out.')
M.say('lisuna_watch_02', 'lisuna_watch_thought_04')
M.shot('C06 / The canoe (storyboard 8–9)', 'Stay on Lisuna for 3.4 seconds. Then cut to the shore below: Mateo in his hat, Gil beside him, the canoe already tied up. Same water, same light.')
M.say('gil_watch_01')
M.cue('B08', 'After six seconds the player can choose “Stay until first light.” The night ends here and Lisuna’s days begin.')

M.experience = 'A slow walk with one rule, then a short talk where nobody can speak up, then a sound that means the best thing in the world for about two seconds.'
M.beats = [['B01', 'A dark path, the surf getting closer.', 'Walk, look, run.'], ['B02', 'Ivo on the ridge, waving her down.', 'Crouch and ease the stick.'], ['B03', 'Voices from the boat. They’ve been seen.', 'Try again. After three tries, let Ivo help.'],
    ['B04', 'Ivo knows what she did, or didn’t do, when she got home.', 'Ask him about the girl.'], ['B05', 'Somebody was on the path. He doesn’t know who.', 'Take his place, or keep him there.'], ['B06–07', 'Two knocks.', 'Listen.'], ['B08', 'An oar, and a man’s voice.', 'Stay until first light.']]
M.remembers = [['post: she took his place', 'Mateo later finds one set of bare footprints: “She waited here long enough to wear two hollows in the ash.”'], ['post: Ivo stayed', 'Mateo finds two sets of prints: “One follows the water.” His film shows two shapes above the landing.'],
    ['cord: on her wrist', 'Mateo finds a thread of ochre wool caught on a thorn.'], ['cord: sent home', 'Ralena tells Mateo: “My daughter sent me a piece of cord this morning. It belongs to someone who is still missing.”'], ['ridgeFails', 'How many times the watch was found. After three, Ivo can lead her under cover.']]
M.true = ['Who walked past Ivo. ||It was not Aulinai. Lisuna finds out the next morning, so nothing here may give it away. Ivo says only what he heard.', 'Volume. ||Everybody on the ridge whispers. If a take sounds like normal talking, it is the wrong take.', 'The knocks. ||They sound exactly like the girls’ signal. Don’t make them sound like a boat until the oar comes out of the water.']
M.how = ['“Free” means the player moves on by hand, so length does not matter. The last two spoken lines have a limit because the picture cuts away.']
M.keilan_notes = ['Every line was run through the Keilan checker. All but one read as right. It questions “losinthutha” in the third thought because it lists “losinthu” as a noun, but you already recorded it as a verb at supper (“I try to picture him”).',
    'How they know. ||Keilan makes you say how you know a thing. When Ivo says “You were on the strand,” the ending is -ka: he worked it out. If you want him to have seen her there, the word is “toliltha” (toh-leel-thah).', 'No he or she. ||“Ta” is he or she. “Then they stood still” does not say who it was, so Lisuna can go on hoping.']
M.readme = '''## Hooking the voices up [G]

- `055zzzzy-supper-voices.js` already plays a quoted line that opens a page and a quoted choice, so Ivo's four lines and “Did a girl pass you?” only need rows in `TAKES`.
- “The first oar” needs its own cue. “Ne silotha” is not in quotation marks, and Gil's call would land on top of it. Try her line after the second knock and his at about 2.6 s, before the cut at 3.4 s.
- His hand starting up and her catching it is text only. It needs a pose.

## Pick by ear

- Ivo must sound like his supper takes (`game/audio/voice/ivo/`).
- Gil has no voice yet. Whoever is picked here also plays him in the later scripts.'''
