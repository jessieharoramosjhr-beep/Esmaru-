# Finding Aulinai dead on the shore. A script to discuss, 25 December 2026: Jessie's answers to eleven questions are marked [S], what is proposed is marked [P].
# In the game since 26 and 28 December 2026: source/main/055zzzzzze, 055zzzzzzk (the beach), 055zzzzzzz3 and 055zzzzzzz4 (going home). docs/GOING-HOME.md.
M.unbuilt = True
M.all_in = 'all recorded by Jessie (62 files, 28 December 2026), and all of them can be heard in the game'
M.title = 'The Last Line'
M.folder = 'lisuna/open/the-last-line'
M.sub = 'Lisuna, from the second day, optional. If she goes back to the first strand and finds Aulinai. Playable screenplay, shot sequence and voice lines for Lisuna, Asha, Oren, Dara, Ralena and two from the village'
M.status = '**In the game to try, all of it**: the beach, taking her home, the wall at Himal, the stones, burying her on the shore, and Asha (28 December, `docs/GOING-HOME.md`). **From 26 December nothing in it is narrated:** Jessie: “You should be able to see it from what they\'re doing, and then the caption should only be what they\'re saying.” Jessie, 25 December 2026: “I want when Lisuna finds Aulinai dead to be super emotional, she runs over there screaming and breaks down”.'
M.intro = [
    'Nobody sends you here. Gulls are going round over the beach where the boat came in, and one of Lisuna’s own knots is caught on a rock. You go down to see. Then you see her, and you run.',
    'Scene contract. ||What Jessie decided on 25 and 26 December is marked [S]. The words under the picture are only ever words somebody is saying; everything else on these pages is something you see or hear. What is my idea is marked [P] and waits for a yes or a no: the words of the song, what its last line means, what is in her hand, and who says what at the wall.',
    'Language rule. ||Everybody in it is Keilan. Each line gives the Keilan that is spoken, then the English in italics. Record only the Keilan; the English is the caption. Her word for Mom is *Inu*. *Mana* is no.',
    'Who is in it. ||Lisuna Reed, 18. Aulinai, 19, who does not speak. Ralena Reed, 50, her mother, who says nothing on the beach. Asha, Oren and Dara, if they have a reason to stand up. Two people from the village who are afraid.',
    'It is optional, and it can be missed. ||[S Jessie] Signs, no marker. A player can finish the three days and never know she was there. Then Mateo finds her.']
M.frame_note = 'No captures yet: nothing is built. The storyboard is written to be drawn.'
M.frames = []
M.voices = {
    'Lisuna': '18. The same voice as her other takes. This is the most that voice is ever asked for. She starts as a girl calling a friend. She ends with almost no voice at all, and then she has to sing with what is left.',
    'Asha': '32. The same voice as her supper takes. She taught them both the song. Here there is no music in her at all.',
    'Oren': '32. The same voice as his other takes. He says he will carry stones. He does not say why, and he does not look at Dara when he says it.',
    'Dara': 'The same voice as her supper takes. Dry, tired, done with being told who is dead and who isn’t.',
    'Ralena': 'Lisuna’s mother. The same voice as her supper takes. One line, at the wall, and none on the beach.',
    'Keilan neighbour': 'The same voice as in Feet to the Sea. Here they are frightened, and ashamed of it.',
    'Keilan elder': 'The same voice as in Feet to the Sea. Slow, certain.'}

# ---------------- the signs and the run ----------------
M.L('''
lisuna_last_01 | Lisuna | Nen romatami. | My knot. | quietly, puzzled, nearly pleased | She has found something of hers. She doesn’t know yet what it means that it is here. | My knot. | quietly, puzzled
lisuna_last_02 | Lisuna | Aulinai? | Aulinai? | calling across a beach to a friend, light, hopeful | The way she would have called any morning for ten years. Whoever it is, they are lying down. | Aulinai? | calling, hopeful | say=calling out, light, hopeful
lisuna_last_03 | Lisuna | Aulinai! | Aulinai! | screaming it, running, the breath already going | [S Jessie] She screams her name. The name breaks on the third part. | Aulinai! | screaming, running | say=screaming, running, breathless
lisuna_last_04 | Lisuna | Mana… mana, mana, mana! | No… no, no, no! | screaming, out of breath, each one closer to crying | [S Jessie] “no no no”. They come with her steps. It is not an argument yet. | No, no, no, no! | screaming, running | say=screaming, out of breath, crying
''')

# ---------------- the breakdown: one cry for each tap ----------------
M.L('''
lisuna_last_05 | Lisuna | Aulinai… mimi. Mimi. | Aulinai… wake up. Wake up. | shaking her; as loud as you tap | The first thing she says to her. | Aulinai, wake. Wake. | low, close, shaking | say=low, close, pleading
lisuna_last_06 | Lisuna | Ta ma mimonka. Inu, ta ma mimonka. | She won’t wake up. Mom, she won’t wake up. | as loud as you tap | She is telling somebody who isn’t there. | She will not wake. Mother, she will not wake. | rising, frightened | say=rising, frightened
lisuna_last_07 | Lisuna | Inu! Inu! | Mom! Mom! | as loud as you tap | [S Jessie] The first time she asks for her mother. | Mother! Mother! | shouting, cracking | say=shouting, voice cracking
lisuna_last_08 | Lisuna | Inu, neki remus! Ta Aulinai! | Mom, I need help! It’s Aulinai! | as loud as you tap | [S Jessie] She is still being clear, because if she is clear enough somebody will come. | Mother, help to me! She is Aulinai! | screaming, far off | say=screaming, far away
lisuna_last_09 | Lisuna | Mana! Mimi, Aulinai! Neki te ma noku! | Nooo! Please wake up! Don’t do this to me! | crying; as loud as you tap | [S Jessie] This one is not for the village. It is for Aulinai. | No! Wake, Aulinai! Do not do this to me! | screaming, crying
lisuna_last_10 | Lisuna | Inu! | MOM! | one word on the whole breath until the voice breaks | The loudest thing in the act. It has no end: the voice gives out before she does. | Mother! | full scream, breaking | say=screaming, voice breaking
lisuna_last_11 | Lisuna | Inu… | Mom… | hardly any voice, air with a word in it | After the yelling, whether anybody is coming or not. | Mother. | hardly any voice | say=whispering, hardly any voice
lisuna_last_12 | Lisuna | Aulinai hentil… | Aulinai is… | trying to say it properly and stopping | A Keilan verb is not finished until its ending says how you know. The ending she needs is *-tha*: I saw it. She can’t put it on. The word just stops. | Aulinai died… (the ending is missing) | trying, stopping | say=choking up, stopping
''')

# ---------------- after ----------------
M.L('''
lisuna_last_13 | Lisuna | Inu. Ta silvu aatha. | Mom. She’s cold. | hoarse, small, to the arms round her | Only if Ralena came. She says it as if it were something her mother could fix. | Mother. She is cold. | hoarse, small | say=hoarse, small, shivering
lisuna_last_14 | Lisuna | Ne nuviltha. Si… mana. | I got home. You… didn’t. | slow, worn out, working it out | Only if she is alone. The night they were both on this beach, one of them went home. | I came home. You, no. | slow, worn out | say=slow, rough from crying
lisuna_last_15 | Lisuna | Ne tesa ma aailtha. | I wasn’t here. | flat, no tears | Only if she is alone, some time later. Leave a long silence before it. | I was not here. | flat
lisuna_last_32 | Lisuna | Ne ma tolontha. | I’m not going. | quiet, stubborn, a child’s sentence | Only with her mother there, after the last stone. Her mother doesn’t answer. | I will not go. | quiet, stubborn | say=hoarse, quiet, stubborn
lisuna_last_33 | Lisuna | Ne si ma hokontha. | I can’t carry you. | ashamed of it, low | Only if she is alone. She has just put the stones down. | I will not carry you. | low, ashamed | say=hoarse, low
lisuna_last_34 | Lisuna | Ne nuvontha. | I’ll come back. | a promise, no breath behind it | Straight after the one before. | I will come home. | almost no voice | say=whispering, hoarse
lisuna_last_35 | Lisuna | Mauhas aailtha. Ne ma toliltha. | There was a boat. I didn’t follow it. | telling her what happened, plainly | If she sits with her. The light has moved. | There was a canoe. I did not go. | slow, worn out | say=slow, rough from crying
lisuna_last_36 | Lisuna | Ne teku tesa aatha. | I’m here now. | to her, close, nothing after it | The last thing she says on the sand if she sits. | I am here now. | worn out, close | say=worn out, very soft
''')

# ---------------- what is round her arm ----------------
M.L('''
lisuna_last_30 | Lisuna | Nen thauto. | That’s my hair. | very quiet, stopped in the middle of something else | In the ravine she took it for rope. She has turned the arm over and she can see what it is. | My hair. | very quiet, stopped | say=very quiet, stopping
lisuna_last_31 | Lisuna | Si ko vastiltha. | You kept it. | nearly no sound, and the end of it doesn’t come out clean | She cut it off in the woods the day Aulinai went missing, and left it on the ground. | You kept that. | quiet, breaking | say=almost no voice, breaking
''')

# ---------------- the song ----------------
M.L('''
lisuna_last_16 | Lisuna | Kesa, kesa. Taaren thotatha. | Cut, cut. The sun’s still up. | singing, hardly any voice, slow, out of tune and not caring | [P words] The harvest song, the first line. It is a song for working to, and she sings it at the wrong speed. | Cut, cut. The sun is standing. | singing, almost no voice | say=singing softly, hoarse, slow
lisuna_last_17 | Lisuna | Roma, roma. Ne sira evaltha. | Tie, tie. I’m right beside you. | singing, a little steadier, rocking | [P words] The second line. This is where Aulinai always came in, so leave the place where she would. | Bind, bind. I walk with you. | singing, steadier
lisuna_last_18 | Lisuna | Hoka, hoka. Humei aikotha. | Carry, carry. The dark’s coming. | singing, slower, knowing what is next | [P words] The third line, and everybody always stops here. | Carry, carry. Night is coming. | singing, slowing
lisuna_last_19 | Lisuna | Ulun ensu. Tamoki tole. Ne aulin rosnunontha. | The field’s empty. Go home. I’ll bring the light. | singing it for the first time in her life, very quietly, right to the end | [S Jessie] She finishes it. [P words] A breath between each of the three parts. *Aulin* is a lamp, and it is the first half of her friend’s name: she hears that as she sings it. Nothing after the last word. | The field is empty. Go home. I will bring the lamp. | singing, very quiet, to the end | say=singing very softly, hoarse, slow
''')

# ---------------- her hand ----------------
M.L('''
lisuna_last_20 | Lisuna | Aulinai. Sin nute kaala. | Aulinai. Open your hand. | gently, hoarse, prying one finger at a time | The same four words Dara said to her at the birthday supper, when there was cake in it. | Aulinai. Open your hand. | gently, hoarse | say=gently, hoarse
lisuna_last_21 | Lisuna | Veelsun. | Castilian cloth. | flat, reading it | [P] One word. It is an insult for the clothes the strangers wear, and she says it like a fact. | Stinking rag. | flat
''')

# ---------------- the three ways to leave ----------------
M.L('''
lisuna_last_22 | Lisuna | Si koro aatha. | You don’t weigh anything. | straining to lift, then finding she doesn’t need to | [S Jessie] Take her home. The shock is how easy it is. | You are light. | surprised, breathless | say=straining, then surprised
lisuna_last_23 | Lisuna | Si nerethu ranolruu. Ne naurol hokaruu. | You always ran ahead. I always got the heavy end. | walking, out of breath, talking to her | Halfway. The nearest thing to a smile in the scene, and she can hear it herself. | You always ran. I always carried the heavy. | walking, out of breath | say=out of breath, hoarse, fond
lisuna_last_24 | Lisuna | Si leniltha: ne keremi aatha. | You said I look like a goat. | fond, wrecked, tucking the corners in | [S Jessie] Cover her face and go. Only if she is wearing her father’s cape. It is already in the game that Aulinai laughed at it. | You said: I am a goat. | fond, hoarse
lisuna_last_25 | Lisuna | Tesa. Ma kosvu. | Here. Hold on. | to herself, hands bleeding, one stone at a time | [S Jessie] Bury her here, with your hands. She is telling the stones to stay, or herself. | Here. Do not break. | to herself, straining | say=straining, crying quietly
''')

# ---------------- at the houses ----------------
M.L('''
lisuna_last_26 | Lisuna | Inu. | Mom. | barely a whisper | If she carried her home alone. An hour ago she screamed this word and nobody came. Now her mother is four steps away and it hardly comes out. | Mother. | barely a whisper
neighbour_last_01 | Keilan neighbour | Ta nuvetan aatha. Tamoki ma hoka. | She’s one of the Pale. Don’t bring her to the houses. | frightened, not shouting, one hand on a child | Ashamed of saying it before it is out. | She is Pale. Do not carry to the houses. | frightened, low | say=frightened, low; folder=neighbour
neighbour_last_02 | Keilan neighbour | Himal nasin aatha. | Himal is for our own. | quieter, to the ground | Not cruel. He has people up there. | The grave is ours. | quiet, ashamed | folder=neighbour
lisuna_last_27 | Lisuna | Tan esen Aulinai aatha. | Her name is Aulinai. | hoarse, not loud, and it stops everybody | She has no voice left to argue with. This is the whole argument. | Her name is Aulinai. | hoarse, level | say=hoarse, level
elder_last_01 | Keilan elder | Nuvetan henta kei, ta ma nuvonka. | When the Pale die, they don’t come back. | certain, kind | [S Jessie] The dead can’t rise and can’t catch it. She says it to the frightened one, not to Lisuna. | If a Pale dies, she will not come home. | certain, kind | folder=elder
oren_last_01 | Oren | Ne tesen hokontha. | I’ll carry the stones. | low, quick, before he can think better of it | If you kept his secret. He looks at the ground, and Dara looks at him. | I will carry stones. | low, quick | say=low, quick
asha_last_01 | Asha | Ne taki laume hetiltha. Ta nen aailtha. | I taught her to sing. She was mine too. | no music in it, stepping over the wall | If you walked her home the long way. | I taught her song. She was mine. | plain, moving | say=flat, plain
dara_last_01 | Dara | Ta nerethu nasin aailtha. | She was ours first. | dry, tired, final | If you told Dara the truth. She has had enough of ledgers. | She was always ours. | dry, final
ralena_last_01 | Ralena | Sela tesa. Ne sira hokontha. | Here, then. I’ll carry with you. | quiet, already kneeling | If nobody stands up for her. She puts her hand on the ground just outside the wall. | The side here. I will carry with you. | quiet, kneeling
''')

# ---------------- Asha finds out ----------------
M.L('''
asha_last_02 | Asha | Si te lasonilka. | You sang it to her. | not a question, very quiet | *-ka*: nobody told her. She has worked it out from Lisuna’s voice. | You sang this, I think. | very quiet
lisuna_last_28 | Lisuna | Huse. | All of it. | hoarse | One word. She doesn’t say sorry. | All. | hoarse
asha_last_03 | Asha | Ko laume taki aatha. Ta kauthes ma nuvonka. | That’s who it’s for. She isn’t coming home. | after a long time, letting go of being angry | [P] What the last line is, and why nobody sings it. | That song is for her. She will not come home again. | slow, letting go | say=slow, softening
lisuna_last_29 | Lisuna | Ne te lasoniltha, Asha. | I already did, Asha. | quietly, not looking up | If you found her before the walk home. Asha has just asked her to promise never to sing the last line. | I sang it, Asha. | quietly | say=quietly
asha_last_04 | Asha | Ilu si tensitha. | Then you know what it’s for. | stopped walking, all the teasing gone | The jar comes down off her hip. | So you know. | stopped, plain | say=plain, quiet
''')

# ---------------- that evening: her voice is gone ----------------
M.L('''
asha_last_05 | Asha | Ne si ma sililtha. Kauthes lenu. | I didn’t hear you. Say it again. | walking, half turned back, not worried yet | That evening, at the start of the long way, if she knows nothing. | I did not hear you. Say it again. | easy, half turned away | say=easy, light
asha_last_06 | Asha | Sin vuha ma aatha. Si hai hulilne? | Your voice is gone. Who were you calling? | she has stopped, and now she looks | She guesses at a quarrel or a goat. | You have no voice. Who did you call? | stopped, quieter | say=quieter, worried
lisuna_last_37 | Lisuna | Vena. | The sea. | no voice at all, only breath | A true answer that tells her nothing. | The sea. | almost no voice | say=whispering, hoarse
asha_last_07 | Asha | Ta elvilne? | Did it answer? | gently teasing, then not | Lisuna says nothing to this. | Did it answer? | gentle
asha_last_08 | Asha | Kehi. Eval. Ne lenontha. | All right. Walk. I’ll talk. | letting it go | If you stay silent. | Good. Walk. I will do the talking. | kind, plain
asha_last_09 | Asha | Ma lenu. Ne lenontha. | Don’t talk. I’ll talk. | low, close beside her | If the village stood at the wall that day. She knows why the voice is gone. | Do not speak. I will speak. | low, close
dara_last_02 | Dara | Sin vuha ma aatha. Ne ma kulontha. Aulin nala. | You’ve no voice left. I won’t ask. Hold the lamp. | dry, tired, already working | At the treeline at night. For Dara this is tenderness. | You have no voice. I will not ask. Hold the lamp. | dry, tired | folder=dara; say=dry, tired
''')

# ======================= the screenplay =======================
M.h('Signs')
M.d('Lisuna’s open time, from the second day. Nobody mentions the beach. The boat has gone, the prints have been through two tides, and the player has other things to do.')
M.cue('F01', '[S Jessie] Signs, no marker. Three things, and each is only something you might notice: gulls going round and round in one place, seen from the slope above; a loop of ochre cord on a rock, tied the way Lisuna ties; one line of bare prints going down to the sand, and none coming back.')
M.shot('L01 / Birds', 'From far off, wide, long lens: the black beach small under a white sky, and the birds. They don’t cry. They are busy.')
M.p('If you stop at the cord:')
M.say('lisuna_last_01')
M.d('She puts it in her belt. Then she looks at the prints, and where they go.')
M.h('The run')
M.cue('F02', 'Something pale is lying where the weed stops. From here it could be a person asleep.')
M.say('lisuna_last_02')
M.d('The gulls lift, all at once, and don’t go far.')
M.cue('F03', '[S Jessie] You run her. The stick stays yours the whole way. She goes faster than she has ever gone, and the sand takes it back: she stumbles, goes down on both hands, and is up again before you have let go. There is nothing to fail. If you stop, she walks. If you turn away, she keeps turning her head back.')
M.say('lisuna_last_03', 'lisuna_last_04')
M.shot('L02 / Her side', 'Low, beside her, running with her, never ahead. The body stays out of focus until she reaches it. SOUND: breath, feet, the name. No music from here to the end of the beach.')
M.h('Aulinai')
M.cue('F04', 'She drops on her knees and slides the last of it. The game takes the camera here and nowhere before.')
M.shot('L03 / Once', '[S Jessie] Nothing held back. Lisuna turns her over, and we see all of it, for as long as it takes to see it: the knife wound and the older hunger under it, chalk pale, in her own torn dress, the one that is the twin of Lisuna’s; the blood gone brown and into the sand, the crabs going, the salt in her hair, what the gulls have done to her face. She was lying on that side, so the skin there is dark. Four seconds. Then the camera goes to Lisuna’s face, and it does not go back.')
M.p('[P] That is why it is shown once and in full. It is the only honest way to do it, and a second look would be for us and not for her.')
M.p('[P] **If Lisuna came down in the other dress.** They cut the two side by side. If she put hers on that morning (the pegs in her house), they are dressed alike on that beach. Nobody says so. Ralena sees it.')
M.h('How loud')
M.cue('F05', '[S Jessie] You tap, and each tap is one cry. How fast and how long you keep it up is how much she gives. Bottom right corner, plain: “Scream.” It is there for the first breath and then it is gone.')
M.p('[S Jessie, 25 Dec] She is not close to the village. **She has to yell to be heard.** It is a bit over a hundred metres in a straight line, uphill, with the surf behind her. Before the first cry the camera shows it once: over her shoulder, the slope, and the smoke of the houses, small.')
M.p('**You tap a little.** She talks to her. It doesn’t get past the waves.')
M.say('lisuna_last_05', 'lisuna_last_06')
M.p('**You keep on.** The cries stop being words for Aulinai and start being words for somebody else. If she is loud she turns towards home for them.')
M.say('lisuna_last_07', 'lisuna_last_08', 'lisuna_last_09')
M.shot('L04 / The boat', '[S Jessie] The crew hear, and they are already far away. From the beach, over her head: the boat, very small, a long way out along the coast. The oars come up out of the water and stay up. One breath. Two. Then they go back in. Nobody says anything, and we can’t see who they are.')
M.p('**You give it everything.** As fast as you can, for as long as you can. Her voice gets rougher with every one, then it splits.')
M.say('lisuna_last_10')
M.d('The sound of the sea goes out under the last one. When her voice breaks off, the sea comes back.')
M.p('**You don’t tap at all.** She doesn’t make a sound. She puts her forehead down on Aulinai’s, and stays there. It is not less, and the game never says that anything was missed.')
M.p('[S Jessie, 28 Dec] **How fast you tap is how loud she is.** The words come in the same order whatever you do. Slowly, she whispers all of it to her and nobody else ever knows. Steadily, she shouts it and the boat hears. As fast as you can, she screams it, and only then does the last cry come. Change speed and her voice changes on the next one.')
M.p('[S Jessie, 28 Dec] **The yelling is to get her mother’s attention. Once that is over it stops mattering.** Whether her mother is there or nobody came, everything she says from then on is said one way, however you tapped.')
M.p('There is no bar, no number and no “too quiet”. If you hold the button instead of tapping, that counts the same; there is a setting that makes it always work that way.')
M.h('Nobody, or your mother')
M.cue('F06', 'The cries stop when you do. Then the long silence: twenty seconds of waves, whatever you did.')
M.say('lisuna_last_11', 'lisuna_last_12')
M.d('She can’t finish the sentence. In Keilan it has to say how she knows.')
M.h2('If you were loud enough')
M.d('Feet on stones, a long way up. It takes her most of a minute to get there, and you hear her the whole way down. Ralena has flour to the elbows. She doesn’t call out.')
M.p('[S Jessie] **She holds her and says nothing.** She goes down behind Lisuna and puts both arms round her and holds on. When Lisuna fights it, she holds on. She looks once at Aulinai, over her daughter’s shoulder, and we see that she has seen this before.')
M.say('lisuna_last_13')
M.d('Lisuna fights her, both arms, with everything she has left. The arms round her don’t open. Then she stops, and her head goes back against her mother’s. Ralena comes forward on her knees, reaches down with the hand that is nearest and closes Aulinai’s eyes. She keeps it there. She knows how long that takes.')
M.shot('L04a / The way they went', 'From above: boot prints and the groove of a keel, going down into the water. Nobody says anything about them.')
M.h2('If you weren’t')
M.d('Nobody comes. A wave gets as far as Lisuna’s feet and goes back. The gulls have come down again, a little way off, and she throws sand at them. It is the only fast thing she does.')
M.say('lisuna_last_14')
M.d('She closes the eyes. She takes her hand away and they open again. She does it again, and holds them, and holds them.')
M.say('lisuna_last_15')
M.p('[P] Being alone has to be as strong as being held, or the mother becomes a prize for tapping fast. It gets more silence, and Lisuna has to do the thing herself.')
M.h('What is round her arm')
M.cue('F07', '[S Jessie, 25 Dec: “yes to her wearing the braid”; “She cut her hair in the woods and alunai found it”] On the left wrist is the ochre cord with Lisuna’s two knots. You turn the other hand over. What is round that arm, five times, from the wrist up, is hair. It has been tied off at the end with a good knot.')
M.shot('L05 / Five times round', 'Close. She lifts the arm up into the light by the wrist, and there it is between them. Lisuna’s fingers go along it and stop at the end. Then they go to her own hair, over her shoulder, and hold that.')
M.say('lisuna_last_30')
M.d('In the ravine Aulinai looked at her and said “You cut it.” (*Si kesilka.*) Lisuna hears it now.')
M.say('lisuna_last_31')
M.d('She lays the arm down across her, slowly, with both hands. The braid stays on it. It goes with Aulinai, whichever way you choose.')
M.h('The last line')
M.d('If you tap twice on the stone, she waits, and nothing answers (this is in the game). Then she starts to hum. You don’t choose this.')
M.shot('L06 / The song', 'One shot, no cut, from the start of the song to the end. Both of them, from the sea side, the height of somebody sitting. Light going. If Ralena is there she stops rocking when she hears which song it is.')
M.say('lisuna_last_16')
M.say('lisuna_last_17')
M.d('She leaves the gap where Aulinai came in.')
M.say('lisuna_last_18')
M.d('Everybody stops here. All her life everybody has stopped here. She breathes in.')
M.say('lisuna_last_19')
M.p('[S Jessie] **She finishes it. That is her goodbye.** Nothing plays under it and nothing plays after it.')
M.p('[P] **What the line is.** It is the harvest song, and the last line is what you sing when the field is empty and the last one of you can go home. Sung to a person, it means you have stopped waiting for them. That is why nobody sings it, and why Asha is afraid of it. *Aulin*, the lamp, is also the start of Aulinai’s name.')
M.h('What do you do with her')
M.cue('F08', '[S Jessie] Three plain lines in the bottom right corner. “Take her home.” “Cover her face.” “Bury her here.”')
M.p('[P] **Whichever it is, you have to move her arm, and that is when you see that one hand is shut.** It does not come before this. The breakdown gets to be about her and not about a clue.')
M.shot('L07 / The hand', 'Close, from above. The left, under the cord with the two knots. A fist, sand in the knuckles, stiff. Lisuna’s fingers opening it, one, and one, and one.')
M.say('lisuna_last_20')
M.d('A strip of red wool as long as a finger, torn off a sleeve, the stitches still in it ([S Jessie] a clue she keeps; [P] what it is). She holds it up in front of her face and it hangs there and turns in the wind.')
M.say('lisuna_last_21')
M.d('She puts it in her belt. She doesn’t know whose it is. We might.')
M.h2('Player action: take her home')
M.say('lisuna_last_22')
M.p('You carry her, up the slope, in your arms. It is the same lift as in Feet to the Sea, and it is slower because of what it is. If Ralena came she walks behind with one hand under Aulinai’s head. Halfway:')
M.say('lisuna_last_23')
M.p('If you are alone, the first person you reach is your mother, outside the house, grinding.')
M.say('lisuna_last_26')
M.d('The stone stops.')
M.cue('F09', '[S Jessie] They argue, then yes. At the wall of the burial ground. Lisuna stands there with her in her arms the whole time, and her arms start to shake.')
M.say('neighbour_last_01', 'neighbour_last_02')
M.say('lisuna_last_27')
M.say('elder_last_01')
M.p('Then one person moves. Which one depends on the last two days, and only the first that is true speaks:')
M.say('oren_last_01')
M.say('asha_last_01')
M.say('dara_last_01')
M.p('The others look at their feet, and one after the other they bend down for a stone. From here it is Feet to the Sea, and you build it.')
M.p('**If nobody has a reason to:** it stays quiet for too long. Then her mother goes past everybody and kneels down on the wrong side of the wall.')
M.say('ralena_last_01')
M.p('The mound is a pace outside the ring. On the third day somebody has put a stone on it, and it wasn’t you.')
M.h2('Player action: cover her face')
M.say('lisuna_last_24')
M.p('**If she is wearing the cape.** It was her father’s. It is too big for her, and it is the last thing of his in the house. A stone on each corner. She walks up the beach cold and doesn’t look round, and that night its peg is empty. She is cold until somebody gives her theirs, or she makes one, or she goes back and takes it off Aulinai’s face ([S Jessie, 25 Dec] all three).')
M.p('**If she isn’t.** The widest palm leaves she can pull down, a stone on each corner, and the wind still wants them. She says nothing, because the line is about the cape.')
M.p('**When the stones are down and her mother is there:**')
M.say('lisuna_last_32')
M.d('Ralena turns her face into Lisuna’s hair and shuts her eyes, and waits. She has no words for this and doesn’t look for any. You press “Get up.” when you are ready to. It is the only answer there is.')
M.p('**When she is alone:**')
M.say('lisuna_last_33', 'lisuna_last_34')
M.p('In the game now there is one more way beside these: **sit with her until the tide turns.** From far off, the two of them, and the light going round.')
M.say('lisuna_last_35', 'lisuna_last_36')
M.p('Nobody tidies this up. What she used stays there, the gulls work at a corner of it, and Mateo finds it (in the game).')
M.h2('Player action: bury her here')
M.p('Above the line of weed, or the sea will open it. You choose the place, you dig in black sand that runs back in, and you carry stones until your hands are bad. Feet to the sea. If you build too low, a tide takes the top stones, and you can come back and put them up again.')
M.say('lisuna_last_25')
M.h('What it changes')
M.cue('F10', 'That evening, whatever you chose. Her voice is gone until the next morning: everything she says is hoarse, and everybody hears it.')
M.d('A shout comes out as air. Her hand goes to her throat, and stays there a moment. She can still whistle.')
M.p('**Asha, at the start of the long way, if she knows nothing yet.** You can answer her or say nothing:')
M.say('asha_last_05', 'asha_last_06', 'lisuna_last_37', 'asha_last_07', 'asha_last_08')
M.p('**If the village stood at the wall that day,** Asha does the talking for both of them:')
M.say('asha_last_09')
M.p('**Dara, at the treeline that night:**')
M.say('dara_last_02')
M.p('**The bowl.** When she comes home that evening her mother is still up, on her knees beside a lamp, with a bowl of warm goat’s milk and dark honey. If her mother was not on the beach there is a choice: **tell her,** or **say nothing.**')
M.d('Tell her: “Mom…” comes out, and then her mouth moves and nothing comes. Her mother looks at the sand on her knees, and up at her face again, and asks nothing. She holds out the bowl.')
M.d('You drink it. Hold the button and she lifts it; three swallows, and every one of them hurts. Let go and she lowers it. Then her mother comes close on her knees and lays her palm against her cheek, and Lisuna’s eyes close.')
M.p('**Asha. If you had already promised her** (The Long Way) not to sing the last line:')
M.say('asha_last_02', 'lisuna_last_28')
M.d('Asha puts the jar down, and the lamp she came with. It takes her a long time.')
M.say('asha_last_03')
M.p('**If you find Aulinai first, and Asha asks for the promise afterwards**, there is a third answer beside yes and saying nothing:')
M.say('lisuna_last_29', 'asha_last_04')
M.p('**Ralena.** On the third morning she moves Aulinai’s name from the missing to the dead (in the game). If she was on the beach she has done it before you wake up.')
M.p('**The red cloth.** When Lisuna follows the Castilians on the third day, one of them has a red sleeve mended with the wrong thread. The camera does not go to it. It is only there, and her hand goes to her belt.')
M.p('**Why she ran at them.** [S Jessie] Never answered. She was hungry, or she was between them and Lisuna. Nobody says either one, and no line in this script may lean to one side.')

M.experience = 'You run because you hope. Then you decide how loud to be, and somebody comes or nobody does, and then it is quiet and you still have to do something with her.'
M.beats = [
    ['F01', 'Birds over the beach, a knot that is yours, prints that only go down.', 'Notice, or don’t. Nothing points.'],
    ['F02', 'Somebody asleep on the sand.', 'Go and see.'],
    ['F03', '“Aulinai! No, no, no!”', 'You run her. She falls. She gets up.'],
    ['F04', 'She turns her over. We see it once.', 'None.'],
    ['F05', 'The houses are a long way off.', 'Tap: one cry each. A little, a lot, everything, or nothing.'],
    ['F06', 'Your mother’s arms, or the waves.', 'None. It is long on purpose.'],
    ['F07', 'Her own braid, round Aulinai’s arm. Then the song, all of it.', 'Turn her other hand over. Tap twice on the stone if you want to. Nothing answers.'],
    ['F08', 'The shut hand, and red wool in it.', 'Open it. Take her home, cover her face, or bury her here.'],
    ['F09', '“Her name is Aulinai.”', 'Stand there holding her until somebody moves.'],
    ['F10', 'Asha hears your voice and knows.', 'Say it, or say nothing.']]
M.remembers = [
    ['how loud you were', 'Ralena was there or she wasn’t. If she was, neither of them ever speaks of it. If she wasn’t, she sees the sand on Lisuna’s knees and asks nothing.'],
    ['that you made no sound', 'Nobody ever knows. Lisuna sounds that evening the way she would have anyway.'],
    ['where Aulinai lies', 'At Himal, outside the wall, on the shore under stones, or with a goatskin or palm leaves over her face and a stone on each corner. Each stays where you left it, and each can be visited.'],
    ['who stood up for her', 'It is remembered on both sides: by the one who moved, and by the ones who didn’t.'],
    ['the last line', 'Asha knows. After this she hums the song without stopping where she used to stop.'],
    ['the braid', 'It stays on her arm. In the ground at Himal, under the stones on the shore, or where Mateo can see it.'],
    ['her father’s cape', 'Gone from its peg, if she left it there. Ralena sees the empty peg before she sees anything else.'],
    ['the red cloth', 'It stays in her belt. It costs nothing and does nothing until she sees the sleeve.']]
M.true = [
    'She is dead, and she was Pale. ||The dead don’t rise and can’t catch it ([S] Jessie, 25 Dec). Nobody in this scene hopes she’ll get up except Lisuna, for about a minute.',
    'A scream is rough. ||[S, by search, not opened] What makes a scream sound like one is a fast roughness in the voice, 30 to 150 beats a second, that normal speech does not have, and rougher ones frighten people more (Arnal and others 2015). So the takes must be real screams and not loud lines.',
    'How far it carries. ||[S, by search, a newspaper column] A man’s shout can be made out at about 180 metres in good conditions and heard at about twice that (Canberra Times). [G] With surf behind her and a slope in the way, a hundred-odd metres takes all she has. No source found for a scream over surf.',
    'Shouting into the wind. ||[S, by search] It isn’t harder to be heard, it is harder to hear yourself (Aalto University). [G] So in a wind she thinks she is not loud, and shouts more.',
    'A closed hand. ||[S, by search] Bodies are fully stiff by about half a day and loosen again after a day or two (docs/BURIAL.md), so on the second day the hand is stiff and has to be opened. Whether a hand can lock on something at the moment of death is argued over (for and against), so nobody in the script says that is what happened.',
    'The gulls. ||[S, by search] Gulls go for the eyes: kelp gulls do it to seal pups (National Geographic). The crabs and how fast are [G]: no source was found for the first two days on a beach.',
    'The song is ours. ||[G] The words, the tune and what the last line means are made up for the game. Work songs in turns are common everywhere; no Canarian harvest song from the 1490s has come down to us that we have found.',
    'It is black sand.',
    'Links. ||Every source named here has its link in docs/LISUNA-DAYS.md, “Finding Aulinai”.']
M.how = [
    'Make one line first, number 01, and hold it against one of her takes that is already in the game. ElevenLabs says v4 can sound quite different from v3. If she is not the same girl, make her lines in v3: the same text works there.',
    'Only the yelling comes in several takes: 05 to 09 have four each, a whisper, her own voice, a shout and a scream, and 10 has two. The yelling is there to bring her mother.',
    'Everything after it is one recording each. Her voice is rough there from crying, so the same take fits whether her mother came or not.',
    'If a scream comes out polite, act it yourself. Voice Changer in ElevenLabs keeps the cry, the breath and the timing of your own recording and puts them in her voice. Turn Expressive on for the screams and the song.',
    'The song once, one line after the other at the same tempo. No tune is fixed yet: whatever Asha hums in the recorded takes is the tune.',
    'Ralena on the beach: breath only. One sharp one when she sees who it is.']
# The words of each line are its Keilan by sound; voice_script.py stops if anything but tags, dots, capitals and held letters is added.
M.act = {
    'lisuna_last_01': '[soft, puzzled voice] Nehn... [warmer, almost smiling] roh-mah-tah-mee.',
    'lisuna_last_02': '[calling out loudly, bright, hopeful voice] Ow-lee-NYE?',
    'lisuna_last_03': '[gasping for breath] [screaming, terrified, voice breaking] Ow-lee-NYYYE!',
    'lisuna_last_04': '[panting, frightened] Mah-nah... [voice cracking] mah-nah, mah-nah, [screaming, crying] MAH-NAAAH!',
    'lisuna_last_10': '[deep gasp] [long, agonized scream, voice tearing] EE-NOOOOOO!',
    'lisuna_last_11': '[small, broken whisper, rough from crying] Ee-noo... [sobs quietly]',
    'lisuna_last_12': '[shaky breath] [soft voice, rough from crying] Ow-lee-nye... [choking up, voice failing] hehn-teel... [stifled sob]',
    'lisuna_last_13': '[hoarse, small, lost voice] Ee-noo. [sniffs] [shivering, begging] Tah SEEL-voo aah-thah.',
    'lisuna_last_14': '[slow, empty voice, rough from crying] Neh noo-veel-thah. [long pause] See... [voice cracks] mah-nah.',
    'lisuna_last_15': '[long, slow exhale] [flat, numb voice] Neh teh-sah MAH aah-eel-thah.',
    'lisuna_last_32': '[worn-out, quiet, stubborn, close to tears] Neh MAH toh-lohn-thah.',
    'lisuna_last_33': '[strained groan] [worn-out, ashamed, out of breath] Neh see mah... hoh-KOHN-thah.',
    'lisuna_last_34': '[barely audible, trembling whisper] Neh noo-vohn-thah. [shaky exhale]',
    'lisuna_last_35': '[slow, worn-out, voice rough from crying] Mau-hahs aah-eel-thah. [long pause] [guilty, voice thinning] Neh mah toh-leel-thah.',
    'lisuna_last_36': '[worn-out, very soft, tender] Neh teh-koo... TEH-sah aah-thah. [quiet sob]',
    'lisuna_last_30': '[very quiet, confused, rough from crying] Nehn... [breath catches] thow-toh.',
    'lisuna_last_31': '[whispers, voice breaking] See koh... [starts crying] vahs-teel-thah.',
    'lisuna_last_16': '[sings very softly and slowly, voice worn out from crying] Keh-sah, keh-sah... taah-rehn thoh-tah-thah.',
    'lisuna_last_17': '[sings softly, a little steadier, like a lullaby] Roh-mah, roh-mah... neh see-rah eh-vahl-thah.',
    'lisuna_last_18': '[sings slower, voice trembling] Hoh-kah, hoh-kah... [breath catches] hoo-may eye-koh-thah.',
    'lisuna_last_19': '[sings almost in a whisper, slow, broken] Oo-loon ehn-soo... [shaky breath] tah-moh-kee toh-leh... [long pause] [sings, barely holding on] neh ow-leen... rohs-noo-nohn-thah.',
    'lisuna_last_20': '[gentle, worn-out, coaxing voice] Ow-lee-nye. [softer, tender] Seen noo-teh... kaah-lah.',
    'lisuna_last_21': '[flat, cold, worn-out voice] VEEHL-soon.',
    'lisuna_last_22': '[straining, grunt of effort] See KOH-roh... [stunned, voice dropping] aah-thah.',
    'lisuna_last_23': '[out of breath, worn-out, fond] See neh-reh-thoo rah-nohl-rooh. [weak laugh, close to a sob] Neh NOW-rohl hoh-kah-rooh.',
    'lisuna_last_24': '[tender, smiling through tears] See leh-neel-thah... [soft, broken laugh] neh keh-REH-mee aah-thah. [sniffs]',
    'lisuna_last_25': '[straining, crying quietly] Teh-sah. [trembling, firm] Mah KOHS-voo.',
    'lisuna_last_26': '[exhausted, barely audible whisper] Ee-noo.',
    'lisuna_last_27': '[worn-out, low, steady, holding back anger] Tahn EH-sehn... Ow-lee-NYE aah-thah.',
    'lisuna_last_28': '[worn-out, flat, unashamed voice] HOO-seh.',
    'lisuna_last_29': '[worn-out, quiet, gentle] Neh teh lah-soh-neel-thah... Ahs-hah.',
    'asha_last_01': '[flat, plain voice, holding it in] Neh tah-kee low-meh heh-teel-thah. [voice catches] Tah NEHN aah-eel-thah.',
    'asha_last_02': '[very quiet, stunned] See teh... [low, certain] lah-soh-NEEL-kah.',
    'asha_last_03': '[long exhale] [slow, tired, softening voice] Koh low-meh TAH-kee aah-thah. [quiet, giving in] Tah kow-thehs mah noo-vohn-kah.',
    'asha_last_04': '[quiet, plain, heavy voice] Ee-loo... see tehn-see-thah.',
    'oren_last_01': '[low, quick, gruff voice] Neh TEH-sehn hoh-kohn-thah.',
    'dara_last_01': '[dry, tired, final] Tah neh-REH-thoo nah-seen aah-eel-thah.',
    'ralena_last_01': '[soft, steady, warm voice] Seh-lah teh-sah. [short pause] [low, certain] Neh SEE-rah hoh-kohn-thah.',
    'neighbour_last_01': '[frightened, low, hurried voice] Tah noo-VEH-tahn aah-thah! [ashamed, almost whispering] Tah-moh-kee mah hoh-kah.',
    'neighbour_last_02': '[quiet, ashamed, muttering] Hee-mahl... nah-seen aah-thah.',
    'elder_last_01': '[slow, kind, certain old voice] Noo-veh-tahn hehn-tah kay... tah MAH noo-vohn-kah.',
}
# How fast you tap is how loud she is. Jessie, 28 Dec 2026: "the amount of times that you tap is supposed to affect how loud you are, so you should also reflect
# that in the voice lines that need it", and "can you make the takes differently or describe them differently so that it doesn't come out the same?" So every cry has
# a take for each loudness, and each take has its own thing going on inside her. (name, text or None for M.act, what it is, file ending if not b c d).
# Only the yelling: "the yelling is supposed to get the moms attention if she's already there it should stay the same" (Jessie, 28 Dec). What she says afterwards has one take.
# The game picks the take: LOUD in source/main/055zzzzzze-last-line.js. The two quiet ones reach nobody, a shout reaches the boat, a scream the houses.
_L = ('barely tapping, a whisper', 'tapping slowly, her own voice', 'tapping steadily, a shout', 'tapping as fast as you can, a scream')
def _loud(*rows): return [(_L[k], t, how) for k, (t, how) in enumerate(rows)]
M.takes = {
    'lisuna_last_05': _loud(
        ("[whispering, very close, shaking] Ow-lee-nye... [quick breath in] mee-mee. [whispering faster] Mee-mee.", 'Into her ear. No voice in it at all, only air.'),
        ("[low, trembling voice, pretending nothing is wrong] Ow-lee-NYE... mee-mee. [small nervous laugh] [laugh fading, scared] Mee-mee?", 'She pretends. This is how she has woken her a hundred times. The laugh is what gives it away.'),
        ("[raising her voice, scolding, scared] Ow-lee-NYE! MEE-mee! [louder, voice cracking] MEE-mee!", 'Cross with her, the way you are with somebody who is playing dead.'),
        ("[screaming, hysterical, crying] OW-LEE-NYYYE! [gasps] MEE-MEE! [screaming louder, voice tearing] MEE-MEEEE!", 'Right in her face. She already knows.')),
    'lisuna_last_06': _loud(
        ("[whispering, dazed, confused] Tah mah mee-mohn-kah. [long pause] [barely audible, starting to shake] Ee-noo... tah mah mee-mohn-kah.", 'Something she doesn’t understand yet. The slowest of the four.'),
        ("[crying, gulping for air between words] Tah... mah... mee-mohn-kah. [hiccuping sob] Ee-noo... [high, squeaking, crying] tah mah... mee-MOHN-kah.", 'The crying gets in front of every word.'),
        ("[shouting, panicked, talking very fast] Tah mah mee-MOHN-kah! [gasps] EE-noo, tah mah mee-MOHN-kah! [panting]", 'No room between the words, as if somebody could still get here in time.'),
        ("[screaming, desperate, sobbing] TAH MAH MEE-MOHN-KAH! [gasps] EE-NOOO! [screaming, voice breaking] TAH MAH MEE-MOHN-KAAAH!", 'She isn’t telling her mother any more. She is telling everybody.')),
    'lisuna_last_07': _loud(
        ("[tiny, frightened whisper] Ee-noo. [swallows hard] [whispering, pleading] Ee-noo...", 'A small child in the dark who doesn’t want to be heard asking.'),
        ("[small, shaky voice, close to tears] Ee-noo? [sniffs] [calling weakly, voice wobbling] Ee-nooo?", 'Two questions. She looks up at the second one.'),
        ("[calling out, long and loud, towards somebody far away] Ee-nooooo! [panting] [calling again, higher, afraid] EE-NOOOOO!", 'Long, held notes, the way you call somebody in from the far slope.'),
        ("[screaming, frantic] EE-NOOO! [sob bursting out] [screaming louder, wailing] EE-NOOOOOO!", 'The first is for her mother. The second is because nobody came.')),
    'lisuna_last_08': _loud(
        ("[whispering, voice trembling] Ee-noo... neh-kee reh-moos. [shaky breath] [barely any voice] Tah Ow-lee-nye.", 'She asks for help the way you say it when you know there isn’t any.'),
        ("[tearful, trying to speak clearly] Ee-noo, neh-kee REH-moos. [sniffs] [voice collapsing] Tah... Ow-lee-NYE.", 'She holds it together for the asking and can’t get the name out whole.'),
        ("[shouting slowly, every word separate and loud] EE-noo! [gasps] Neh-kee! [gasps] REH-moos! [gasps] Tah! [gasps] Ow-lee-NYE!", 'A breath before each word, so it carries. She has thought about how far away they are.'),
        ("[screaming as loud as she can, words tumbling out] EE-NOO! NEH-KEE REH-MOOS! [gasps] [voice breaking, sobbing, screaming] TAH OW-LEE-NYYYE!", 'All of it on one breath, and still every word is there.')),
    'lisuna_last_09': _loud(
        ("[crying under her breath, shaking] Mah-nah... [whispering, begging] mee-mee, Ow-lee-nye. [whispering, broken] Neh-kee teh mah noh-koo.", 'No anger in it. She would give anything.'),
        ("[pleading, high voice, crying hard] Mah-nah. [gasps] Mee-mee, Ow-lee-NYE... [begging through sobs] neh-kee teh mah NOH-koo.", 'She bargains with her.'),
        ("[growling through clenched teeth] Mah-nah! [shouting, hurt, betrayed] Mee-mee, Ow-lee-NYE! [shouting louder, voice cracking] Neh-kee teh mah NOH-koo!", 'It starts held in and gets away from her. She is angry with her.'),
        ("[screaming, furious, crying] MAH-NAAAH! [sobbing hard, screaming] MEE-MEE, OW-LEE-NYYYE! [voice shredding] NEH-KEE TEH MAH NOH-KOOO!", 'Everything she has, at her and nobody else.')),
    'lisuna_last_10': [
        ('flat out from the first tap', None, 'Only ever a full scream. The whole breath at once.'),
        ('you built up to it', "[trembling breath in] [low moan rising slowly into a full-voiced scream, voice cracking] Ee-noooOOOOOO! [choked, strangled gasp]", 'It begins as a moan and doesn’t stop going up. Her voice goes before the breath does.')]}
M.wait = {k: 'Wait for this one until you have said yes to its words: it is the last line of the song.' for k in ('lisuna_last_19',)}
M.setup = [('Model', 'Eleven v4. ElevenLabs recommends it over v3. The same text works in v3.'),
           ('Stability', 'Low. Start near 30 for the screams and the crying, near 45 for the rest. Lower gives more emotion, and more takes you will throw away.'),
           ('Similarity', 'Around 75.'),
           ('Voice', 'The same voice each person already has in your other takes.'),
           ('Save as', 'MP3, 44.1 kHz, mono, under the name in the box.')]
M.sounds = [
    ('lisuna_last_run', 'Running on sand, out of breath · hard and fast', '[running, panting hard, frightened breaths] Hah... hah... hah... [gasps] hah... hah...'),
    ('lisuna_last_runb', 'Running on sand · whimpering as she goes', '[running, breath jolting with every step, whimpering] Hah, ah, hah, ah... [whimpers] hah, ah...'),
    ('lisuna_last_runc', 'Running on sand · a stitch, almost no air left', '[exhausted, wheezing, dragging breaths] Hahh... [coughs] hahh... [gulps air] hahh...'),
    ('lisuna_last_fall', 'She falls, and gets up again', '[sharp grunt as she falls] Uh! [gasps] [straining, frantic breaths] hah... hah...'),
    ('lisuna_last_sob', 'Crying that she can’t stop · out loud', '[sobbing uncontrollably] Hah... ah... [gasping for air] ah... [sobs] ah...'),
    ('lisuna_last_sobb', 'Crying that she can’t stop · a long, low moan', '[low, moaning, rocking sobs] Mmm... ohh... [shuddering breath in] mmm...'),
    ('lisuna_last_sobc', 'Crying that she can’t stop · stuck, then the breath', '[choking, breath stuck in her throat] Hh... hh... [sudden, loud, gasping breath in] Hahh! [high, broken sobs] ah... ah... ah...'),
    ('lisuna_last_hush', 'Trying to stop', '[stifled sobs] Mm... [shaky breath in] hm... [slow, trembling exhale] hah...'),
    ('lisuna_last_breath', 'Only breathing, about ten seconds · hoarse', '[slow, hoarse, trembling breaths] Hah... [long pause] hah... [long pause] hah...'),
    ('lisuna_last_breathb', 'Only breathing · through her nose, stuffed from crying', '[slow breathing through a blocked nose, sniffling] Hm... [sniffs] [long pause] hm... [shaky sigh] hah...'),
    ('ralena_last_gasp', 'Ralena, when she sees who it is', '[one sharp, horrified gasp] Hah!')]
M.phone_sub = 'Voice lines for ElevenLabs. Finding Aulinai on the black beach. How fast the player taps is how loud she is, so each cry has a whisper, a voice, a shout and a scream.'
M.keilan_notes = [
    'The missing ending. ||*Aulinai hentil…* A Keilan sentence says how you know: *-tha* I saw it, *-sen* I was told, *-ka* I worked it out. Leaving it off is not a short sentence, it is a broken one. Lisuna knows which one it has to be.',
    'Si te lasonilka. ||Asha uses *-ka*. Nobody told her, and she didn’t hear it.',
    'Sin nute kaala. ||“Open your hand.” Dara says it at the birthday supper. It is the same sentence.',
    'Aulin, Aulinai. ||*Aulin* is a kept lamp. The likeness to her name is in the word list already; making something of it is [P].',
    'The true name. ||Everybody calls her Aulinai. Her true name is only said inside her family, and nobody says it here. If there is anybody left who should, that is a story for later.',
    'Every line went through the sentence checker. That means it breaks no written rule. It still needs Jessie.']
M.readme = '''## Status

A draft for Jessie, 25 December 2026: "I want you to work on a script for a side quest, for if you find aluinai dead on the shore", "I want when lisuan finds alunai dead to be super emotional, she runs over there screaming and breaks down".

**In the game to try** (`source/main/055zzzzzze-last-line.js`): the signs that lead down to her in Lisuna's free time (gulls, one line of bare feet, the cord on a rock; the Eagle Eye picks them out, `docs/FOLLOWING-HER.md`), and the mission begins only when she sees her; she sees somebody lying there, runs on a light push of the stick, falls once, and is on her knees with her hands on her; A tapped to scream, louder the faster you tap; who hears (her mother, the boat, or nobody); then everything on the sand, acted and not narrated (`055zzzzzzk-last-line-acted.js`): her mother holding her until she stops, the eyes, the boot prints, the braid lifted into the light, the two taps, the song to its last line, the strip of red wool; covering her face with a stone on every corner, or sitting with her. The older parts stay: the two knots, Ralena moving her name, Mateo finding what she was covered with.

**The second half** (28 December 2026, `source/main/055zzzzzzz3-going-home.js`, `055zzzzzzz4-going-home-played.js`, `docs/GOING-HOME.md`): the lift; carrying her on the stick while the weight sinks in Lisuna's arms; her mother at her head, or at the quern ("Mom."); the wall at Himal and the one who moves; the stones, carried and set by hand; a grave dug in the black sand and what one tide does to it; Asha with the jar at dusk; the third answer on the long way home ("I already did, Asha."); the third morning; and the mound Mateo can walk up to. The song is Two Taps (`docs/GOING-HOME.md`), Jessie's choice of 28 December 2026.

The clue on Gil's sleeve (3 below) is built too (`055zzzzzzz5-red-sleeve.js`). Her voice is gone that evening too (`055zzzzzzzg-no-voice.js`): no computer effect, only the parts of Jessie's own recordings that are breath and no tone. **Seven short lines for it, approved by Jessie on 28 December 2026, are not recorded yet** (`asha_last_05` to `09`, `dara_last_02`, `lisuna_last_37`); until then they are captions. The other 62 recordings are in the game's files. The beach sounds like a beach, and her cries come back off that island's own cliffs (`docs/OPEN-AIR-SOUND.md`).

## What Jessie decided (25 December 2026)

| Question | Answer |
|---|---|
| Who controls the run | You run her |
| What she screams | "to scream her name and then just be like no no no, mom, mom I need help it's alunai, nooooo please wake up don't do this to me" |
| After | "Player chooses to take her home, cover her face and leave, or to bury her there on the shore where she died" |
| How you find her | Signs, no marker |
| Who hears | "tap, depending on how much you tap the bigger the reaction, if you're not loud enough ralena will not come, the crew will hear but they will already be far away" |
| How far | "she's not supposed to be close to her village so she has to yell to be heard" |
| Why Aulinai ran at the men | Never answered |
| Her body | Nothing held back |
| What follows | A clue she keeps |
| If Ralena comes | Holds her, says nothing |
| Her grave, if carried home | They argue, then yes |
| The harvest song | She finishes it |
| What is round her arm (asked separately, same day) | "yes to her wearing the braid"; "She cut her hair in the woods and alunai found it" |
| Whose cape | Her father's |
| If she gives it away | All three ways back to one: somebody gives her theirs, she makes one, or she takes it off Aulinai's face |

## To discuss

1. **The last line.** Settled, 28 December 2026. Jessie: "You pick what you think is best for both, and begin". It stays: "The field's empty. Go home. I'll bring the light." It is what Lisuna then does.
2. **Asha.** Settled the same way. She lets it go, as written and as recorded: "That's who it's for. She isn't coming home."
3. **What is in the hand.** A strip of red wool off Gil's sleeve. The mended sleeve is on his arm from the morning after (28 December).
4. **Nothing in the corner of the screen says it matters how loud you are.** The only hint is the picture of the houses, small and far up. I think that is right, and it means many players will be alone on that beach.
5. **The same dress.** If Lisuna is wearing hers when she finds her, they are dressed alike and nobody says so. Is that right, or should Ralena say something?
6. **At night.** One of the open times is after dark. Should the Pale hear her too? Not in the script.
'''
