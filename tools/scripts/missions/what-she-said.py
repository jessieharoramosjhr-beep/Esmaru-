# Hesa's bargain: the missing scene between The Sisters: Free on Paper and What You Paid For. Played as Mateo, freed route only.
# Decisions by Jessie: 22 Dec 2026 (freed, Hesa is forced to marry Gil; she marries him so that he lets Tavi go home, and he breaks it; she is autistic)
# and 25 Dec 2026 ("in the story Hesa is autistic and is taken advantage of and chosen for marriage because of how she looks"; yes to writing this scene).
# Research: docs/research/two-sisters.md (the marriage and the law), docs/research/CASTILIAN-DRESS.md (the toca), docs/plans/OPEN-DAYS-SOURCES.md (the whistle).
M.unbuilt = True
M.title = 'What She Said'
M.folder = 'mateo/ash-vale/what-she-said'
M.sub = 'Mateo, the freed route, after the woods and before What You Paid For. Playable screenplay, shot sequence and voice lines for Hesa, Tavi, Gil, Inés, Fray Tomás, Battista and Mateo'
M.status = '**Not built. Do not build it until Jessie has read and approved it.** It opens only if the player freed the sisters at the title.'
M.intro = [
    'Tavi can walk again. Hesa goes to Gil with three things to say: her sister goes home, and when she is home, Hesa will marry him. She has asked the friar what a priest needs, so she knows her yes is the one thing Gil cannot take. She makes him say the bargain out loud, in front of Don Álvaro. She gets everything she asked for. In the next mission he breaks it.',
    'Scene contract. ||Nothing here is built. The bargain, and Gil breaking it, are Jessie’s (22 December). So is the reason Gil chose her: how she looks, and that she is easy to take advantage of (25 December). The staging, the lines and the last part are proposals.',
    'She does nothing wrong. ||Hesa is not fooled. She finds the only thing she has to sell, sells it for the right price, sets the order, gets a witness, and waits for proof before she pays. It fails because Gil does not keep his word and nobody makes him. The player should come out of it angry at the table, not sorry for her.',
    'Language rule. ||They speak Castilian here, so Mateo understands every word. Two lines are Keilan: the word Tavi has lost, and the last thing Hesa says to her.',
    'Who is in it. ||Mateo, called Don Álvaro. Hesa, 24, baptised Juana. Tavi, 21, baptised Ana. Gil, 36. Inés, 31. Fray Tomás, 45. Battista, Diego and Arkaitz in the camp. Somebody up the slope, who is only heard.']
M.frame_note = 'No captures yet: nothing is built. The storyboard is written to be drawn.'
M.frames = []
M.voices = {
    'Hesa': '24. Clear, level, every word in its place, because she has practised it. Level is not cold: the feeling is in how carefully she sets the words down, and in where she stops. She does not plead and she does not hint. She says “usted” to everyone but her sister.',
    'Tavi': '21, just over a fever. Quick, warm, used to doing the talking for both of them. The voice is thin and she hates that it is.',
    'Gil': '36. The same voice as his other takes. Low, amused, pleasant. He is in a good mood in every line of this. He never threatens anybody and he never raises his voice.',
    'Fray Tomás': '45. The company’s friar and the keeper of its Book. Gentle, exact, tired. He knows what this is before anyone else does, and he is the one who writes it down.',
    'Inés': '31. Brisk, not unkind. She is doing somebody’s hair and talking the way people talk while they do that.',
    'Battista': '42. A merchant sailor from Genoa speaking Castilian. Flat, practical.',
    'Mateo': 'The same voice as his other takes. Very few words, and none of them brave for long.'}

# ---------------- the three things ----------------
M.L('''
hesa_said_01 | Hesa | Tengo tres cosas que decir. Las digo seguidas. | I have three things to say. I’m going to say them all in a row. | prepared, standing very straight | She has walked over to him already saying it in her head. Give each word the same weight. |  | to Gil, at the woodpile | lang=Castilian; say=level, rehearsed
gil_said_01 | Gil | A ver. | Let’s hear them. | setting the axe down, amused | A man being shown something by a child. |  | | lang=Castilian; say=amused, easy
hesa_said_02 | Hesa | Una. Mi hermana ya anda. Dos. Cuando mi hermana esté en su casa, me caso con usted. | One. My sister can walk now. Two. When my sister is at home, I’ll marry you. | counting on her fingers, against her apron | No drop in the voice on “me caso con usted”. It is number two on a list. That is what makes it hard to hear. |  | | lang=Castilian; say=level, counting
gil_said_02 | Gil | ¿Y la tercera? | And the third? | enjoying this | |  | | lang=Castilian; say=amused
hesa_said_03 | Hesa | La tercera es el orden. Primero ella. Después yo. | The third is the order. First her. Then me. | exact | This is the clever part, and she knows it. A very small satisfaction. |  | | lang=Castilian; say=level, exact
gil_said_03 | Gil | ¿Y si me caso contigo igual? | And what if I marry you anyway? | friendly, really asking | Not a threat. He is curious what she will say. |  | | lang=Castilian; say=friendly, curious
hesa_said_04 | Hesa | Entonces le digo al cura que no. Cada vez que me pregunte. | Then I tell the priest no. Every time he asks me. | the answer she practised most | Same level voice. Lean a little on “cada vez”. |  | | lang=Castilian; say=level, firm
gil_said_04 | Gil | ¿Quién te ha enseñado eso? | Who taught you that? | the first time he has looked at anything but her face | The amusement stops for one second and comes back. |  | | lang=Castilian; say=quieter, then amused
hesa_said_05 | Hesa | Se lo pregunté al fraile. Él no me preguntó por qué. | I asked the friar. He didn’t ask me why. | a fact, both halves of it | She is not accusing the friar. She noticed, and it goes on the list. |  | | lang=Castilian; say=plain
gil_said_05 | Gil | Hecho. | Done. | cheerful, as if over a goat | |  | | lang=Castilian; say=cheerful; under=1 s
hesa_said_06 | Hesa | Dígalo entero. | Say all of it. | before he can pick the axe up | |  | | lang=Castilian; say=quick, firm; under=2 s
gil_said_06 | Gil | Primero ella. Después tú. | First her. Then you. | indulgent | He finds it charming. He has no idea he has just been made to swear. |  | | lang=Castilian; say=indulgent, slow
hesa_said_07 | Hesa | Don Álvaro lo ha oído. | Don Álvaro heard that. | without turning round | She has known he was there since before she started. |  | with her back to Mateo | lang=Castilian; say=plain, clear
gil_said_07 | Gil | Claro que lo ha oído. | Of course he did. | grinning at Mateo over her head | |  | | lang=Castilian; say=warm, grinning
hesa_said_08 | Hesa | La otra vez no dijo nada. Esta vez lo ha oído. | Last time you said nothing. This time you heard it. | to Mateo, as she passes | She is not angry with him. She is telling him what he is for. |  | to Mateo, looking at his hands | lang=Castilian; say=quiet, exact
mateo_said_01 | Mateo | Lo he oído. | I heard it. | answer 1 | |  | answer 1 | lang=Castilian; say=low; under=2 s
hesa_said_09 | Hesa | Bien. | Good. | after answer 1 | |  | after answer 1 | lang=Castilian; say=plain; under=1 s
mateo_said_02 | Mateo | No lo hagas. | Don’t do it. | answer 2; low, and he means it | |  | answer 2 | lang=Castilian; say=low, urgent; under=2 s
hesa_said_10 | Hesa | ¿Tiene otra cosa? | Do you have something else? | after answer 2; a real question | She waits for the answer. If he had another way she would take it. |  | after answer 2 | lang=Castilian; say=open, waiting; under=3 s
''')

# ---------------- the goodbye ----------------
M.L('''
tavi_said_01 | Tavi | No me voy. | I’m not going. | holding on to the goat pen | |  | | lang=Castilian; say=stubborn, weak; under=2 s
hesa_said_11 | Hesa | Sí. Ya está pagado. | Yes, you are. It’s already paid for. | tying the bundle, four things in order | |  | | lang=Castilian; say=plain
tavi_said_02 | Tavi | ¿Con qué? | With what? | she knows before she has finished asking | |  | | lang=Castilian; say=slowing, afraid; under=2 s
hesa_said_12 | Hesa | Me caso con él. Cuando estés en casa. | I’m marrying him. Once you’re home. | she finishes the knot first | She could have waited to be asked twice. She does not lie to her sister, so she says it and keeps her hands on the knot. |  | | lang=Castilian; say=quiet, level
tavi_said_03 | Tavi | Déjame hablar a mí con él. | Let me do the talking with him. | fast; what she has said in every house for fourteen years | |  | | lang=Castilian; say=fast, frightened
hesa_said_13 | Hesa | Ya he hablado yo. | I’ve done the talking. | gentle, a little proud | The proudest line she has. Do not play it sad. |  | | lang=Castilian; say=gentle, proud
tavi_said_04 | Tavi | Siempre hablo yo. | I’m the one who always talks. | trying to win it | It starts as an argument and ends as something else. |  | | lang=Castilian; say=voice breaking
hesa_said_14 | Hesa | Ya lo sé. Por eso lo he ensayado. | I know. That’s why I practised. | dry; still tying | It is true, and it is funny, and Tavi laughs, and then she is crying. |  | | lang=Castilian; say=dry, fond
hesa_said_15 | Hesa | En el tercer árbol, a la izquierda. Sube hasta que huela a humo. Si alguien te llama por tu nombre, es de los nuestros. | At the third tree, go left. Climb until you smell smoke. If somebody calls you by your name, they’re one of ours. | instructions, one finger for each | She has checked every part of it. The last part is the only one that cannot be checked. |  | Mateo hears this | lang=Castilian; say=careful, one by one
tavi_said_05 | Tavi | ¿Cómo se decía casa? | What was the word for home? | small, ashamed of having lost it | She was seven when she last needed it. |  | | lang=Castilian; say=small, ashamed; under=3 s
hesa_said_16 | Hesa | Tamo. | Home. | giving it back to her | One word, slowly, as you would hand somebody a full bowl. | House. | | say=soft, slow; under=2 s
tavi_said_06 | Tavi | Tamo. | Home. | trying it in her mouth | | House. | | say=soft, unsure; under=2 s
hesa_said_17 | Hesa | Cuando estés dentro, silba. El de las cabras. | When you’re inside, whistle. The one for the goats. | her proof, and she has thought of it | |  | | lang=Castilian; say=exact, low
hesa_said_18 | Hesa | Tamoki tole, Tavi. | Go home, Tavi. | their own language, and her own name | Low. It is the only thing in the scene she did not practise. | House-ward go, Tavi. | | say=low, warm
tavi_said_07 | Tavi | Cuide de ella. | Look after her. | to Mateo, as she passes | She does not think much of him. He is who there is. |  | to Mateo | lang=Castilian; say=hoarse, direct; under=2 s
mateo_said_03 | Mateo | Sí. | Yes. | optional answer; too easy | |  | answer | lang=Castilian; say=quick, easy; under=1 s
tavi_said_08 | Tavi | Hasta aquí, señor. | That’s far enough, sir. | if he follows her to the third tree | Polite, and it is a door closing. |  | if the player follows her | lang=Castilian; say=polite, firm; under=2 s
''')

# ---------------- the cloth ----------------
M.L('''
ines_said_01 | Inés | Te voy a tocar el pelo. | I’m going to touch your hair. | she has learned that much on the ship | |  | heard through the canvas | lang=Castilian; say=brisk, kind enough; under=3 s
hesa_said_19 | Hesa | Sí. Gracias por avisar. | Yes. Thank you for saying. | holding very still for it | She means the thanks. Hardly anybody says. |  | | lang=Castilian; say=quiet, sincere; under=3 s
ines_said_02 | Inés | Con este pelo y esa cara, hija, ¿qué esperabas? | With this hair and that face, girl, what did you expect? | combing | Said to be nice. She thinks it is a compliment. |  | | lang=Castilian; say=chatty, fond
hesa_said_20 | Hesa | No esperaba nada. Estaba sentada. | I wasn’t expecting anything. I was sitting down. | the exact answer | She was asked what she expected, on a bench in Seville. That is the answer. Do not play it as a joke or as a wound. |  | | lang=Castilian; say=plain, exact
hesa_said_21 | Hesa | Todos sabían lo del abrigo. | All of you knew about the coat. | after the comb has stopped | |  | | lang=Castilian; say=level
ines_said_03 | Inés | Creí que lo sabías. | I thought you knew. | smaller | |  | | lang=Castilian; say=smaller; under=2 s
hesa_said_22 | Hesa | Podía haberme preguntado. | You could have asked me. | no heat in it | No heat at all. |  | | lang=Castilian; say=level, quiet; under=3 s
ines_said_04 | Inés | Las casadas lo llevan tapado. Es la costumbre. | Wives keep it covered. It’s the custom. | pinning the cloth; changing the subject | |  | | lang=Castilian; say=brisk again
hesa_said_23 | Hesa | Pesa. | It’s heavy. | after a moment | |  | | lang=Castilian; say=plain; under=1 s
''')

# ---------------- waiting ----------------
M.L('''
gil_said_08 | Gil | ¿Empezamos, padre? | Shall we start, Father? | in a clean shirt | |  | | lang=Castilian; say=cheerful; under=2 s
hesa_said_24 | Hesa | Todavía no. | Not yet. | looking at the slope | |  | | lang=Castilian; say=plain, sure; under=2 s
battista_said_01 | Battista | ¿A qué esperamos? | What are we waiting for? | after a long while | |  | | lang=Castilian; say=bored, flat; under=2 s
gil_said_09 | Gil | Déjala. Cosas suyas. | Leave her. It’s just her way. | indulgent, proud of his patience | |  | | lang=Castilian; say=indulgent, low
hesa_said_25 | Hesa | Sigue ahí. | He’s still there. | to nobody; the second whistle | Somebody taught her that whistle when she was nine. This is the only time her voice shakes. |  | to nobody | lang=Castilian; say=breath, shaking; under=2 s
hesa_said_26 | Hesa | Ya. | Now. | level again | |  | | lang=Castilian; say=level; under=1 s
''')

# ---------------- the question ----------------
M.L('''
fray_said_01 | Fray Tomás | Hija. Tu hermana está en casa. Ahora puedes decirme que no. | Daughter. Your sister is home. You can tell me no now. | leaning over the Book, very low | He has just understood what they were waiting for. He is offering her a way out, and he believes in it. |  | | lang=Castilian; say=low, urgent, kind
hesa_said_27 | Hesa | Si digo que no, sube a por ella. | If I say no, he’ll go up and get her. | not low at all | She does not whisper it, because it is not a secret. |  | | lang=Castilian; say=level, clear
gil_said_10 | Gil | Lista sí que es. | She’s a clever one, all right. | proud, as of a horse | |  | | lang=Castilian; say=proud, fond; under=2 s
fray_said_02 | Fray Tomás | ¿Te lo ha preguntado él alguna vez? | Has he ever asked you himself? | not letting go of it | |  | | lang=Castilian; say=quiet, exact
hesa_said_28 | Hesa | En Sevilla me miró la cara. No me preguntó el nombre. Luego pagó. | In Seville he looked at my face. He didn’t ask my name. Then he paid. | three things, in the order they happened | It is the whole story of why it is her. No bitterness: she is giving evidence. Leave a beat before “Luego pagó”. |  | | lang=Castilian; say=level, giving evidence
fray_said_03 | Fray Tomás | Así no puedo casaros. | I can’t marry you two like this. | he closes the Book | The bravest he gets. |  | | lang=Castilian; say=quiet, firm; under=3 s
gil_said_11 | Gil | Con cura o sin cura, padre. A mí me da lo mismo. A usted no. | With a priest or without one, Father. It’s all the same to me. It isn’t to you. | kind; pointing out something helpful | It is a lie, and Mateo knows it is. Play it completely relaxed. |  | | lang=Castilian; say=pleasant, reasonable
fray_said_04 | Fray Tomás | Don Álvaro. Diga usted algo. | Don Álvaro. Say something. | | He has one person left to ask. |  | to Mateo | lang=Castilian; say=quiet, asking; under=3 s
mateo_said_04 | Mateo | Cáselos, padre. | Marry them, Father. | answer 1 | |  | answer 1 | lang=Castilian; say=low, flat; under=2 s
mateo_said_05 | Mateo | Pregúntele. Y escriba lo que diga. Palabra por palabra. | Ask her. And write down what she says. Word for word. | answer 2 | Careful. He is trying to find the biggest thing he can do that costs the least. |  | answer 2 | lang=Castilian; say=careful, low
mateo_said_06 | Mateo | No. | No. | answer 3 | It surprises him. |  | answer 3 | lang=Castilian; say=low, sudden; under=1 s
gil_said_12 | Gil | Lea usted el evangelio, padre. El de San Mateo. A Don Álvaro le gusta mucho. | Read us the gospel, Father. Saint Matthew’s. Don Álvaro is very fond of it. | after answer 3; warm, looking only at Mateo | Nobody else at the table hears anything in it. It has to be possible to miss. |  | after answer 3 | lang=Castilian; say=warm, unhurried
fray_said_05 | Fray Tomás | Gil, ¿quieres a esta mujer por esposa? | Gil, do you want this woman for your wife? | opening the Book again; formal | |  | | lang=Castilian; say=tired, formal
gil_said_13 | Gil | Sí, quiero. | I do. | easily, the way he would order supper | |  | | lang=Castilian; say=easy; under=1 s
fray_said_06 | Fray Tomás | Juana, ¿quieres a este hombre por marido? | Juana, do you want this man for your husband? | looking at her, not at the page | |  | | lang=Castilian; say=slow, hoping
hesa_said_29 | Hesa | Quiero que mi hermana esté en su casa. | I want my sister to be at home. | she was asked what she wants | The truest sentence in the scene, and it is not a yes. Same level voice as the first line. Do not lean on it. |  | | lang=Castilian; say=level, true
gil_said_14 | Gil | Eso es que sí. | That’s a yes. | after a breath; helping | |  | | lang=Castilian; say=cheerful, helping; under=2 s
''')

# ---------------- what goes in the Book ----------------
M.L('''
fray_said_07 | Fray Tomás | “Quiero que mi hermana esté en su casa.” Así lo ha dicho. | “I want my sister to be at home.” That is how she said it. | writing it, saying each word as it goes down | |  | if Mateo gave answer 2 | lang=Castilian; say=slow, writing
hesa_said_30 | Hesa | Así está bien. | That’s right. | | She has checked it. It is the only thing today that is right. |  | if Mateo gave answer 2 | lang=Castilian; say=quiet, satisfied; under=2 s
gil_said_15 | Gil | Qué cosas se te ocurren, muchacho. | The things you think of, lad. | to Mateo, low, smiling | He has noticed, and he is not going to say so. |  | if Mateo gave answer 2 | lang=Castilian; say=low, smiling; under=3 s
fray_said_08 | Fray Tomás | “Ha dicho que sí.” | “She said yes.” | writing it, not looking up | |  | any other answer | lang=Castilian; say=low, ashamed; under=2 s
hesa_said_31 | Hesa | No he dicho eso. | That isn’t what I said. | | A correction. A wrong thing has been written down. |  | any other answer | lang=Castilian; say=plain, clear; under=2 s
fray_said_09 | Fray Tomás | Ya lo sé, hija. | I know, daughter. | he shuts the Book | The worst line he has in the game. Say it gently. |  | any other answer | lang=Castilian; say=gentle, ashamed; under=2 s
gil_said_16 | Gil | ¿Veis? Como una malva. | See? Good as gold. | his coat round her shoulders; she has gone completely still | He is telling them she is happy. He believes it. |  | to the crew | lang=Castilian; say=proud, fond; under=3 s
''')

# ---------------- does he keep his word ----------------
M.L('''
hesa_said_32 | Hesa | ¿Cumple lo que dice? | Does he keep his word? | not looking at him | She is asking the only person who would know. |  | to Mateo, at the edge of the camp | lang=Castilian; say=quiet, direct; under=3 s
mateo_said_07 | Mateo | Sí. | Yes. | answer 1; the lie | |  | answer 1 | lang=Castilian; say=a beat late; under=2 s
hesa_said_33 | Hesa | Ha tardado en contestar. | You took a while to answer. | after answer 1 | |  | after answer 1 | lang=Castilian; say=level; under=2 s
mateo_said_08 | Mateo | No lo sé. | I don’t know. | answer 2 | |  | answer 2 | lang=Castilian; say=low; under=1 s
hesa_said_34 | Hesa | Gracias. Eso me sirve. | Thank you. I can use that. | after answer 2 | |  | after answer 2 | lang=Castilian; say=sincere, quiet; under=3 s
hesa_said_35 | Hesa | Eso es que no. | That’s a no. | after silence | Gil’s own sentence from the wedding, turned round. She reads a silence better than he reads a sentence. |  | after silence | lang=Castilian; say=level, certain; under=2 s
gil_said_17 | Gil | ¡Juana! ¡Que hace frío! | Juana! It’s cold out! | off, from the huts; good-humoured | |  | off-screen | lang=Castilian; say=calling, good-humoured; under=2 s
''')

# ---------------- later: the page ----------------
M.L('''
hesa_said_36 | Hesa | Busque la página, padre. | Find the page, Father. | later; standing at the table | |  | after Gil is gone | lang=Castilian; say=level, ready; under=3 s
fray_said_10 | Fray Tomás | “Quiero que mi hermana esté en su casa.” | “I want my sister to be at home.” | reading | He hears it properly this time. |  | if the Book has her words | lang=Castilian; say=reading, slower
hesa_said_37 | Hesa | ¿Dónde dice que sí? | Where does it say yes? | | |  | if the Book has her words | lang=Castilian; say=plain, asking; under=2 s
fray_said_11 | Fray Tomás | En ningún sitio. | Nowhere. | he has looked twice | |  | if the Book has her words | lang=Castilian; say=quiet, amazed; under=2 s
hesa_said_38 | Hesa | ¿Lo dije? | Did I say it? | her finger under the word “sí” | |  | if the Book says yes | lang=Castilian; say=level; under=1 s
fray_said_12 | Fray Tomás | No. | No. | | |  | if the Book says yes | lang=Castilian; say=low; under=1 s
hesa_said_39 | Hesa | Pues escríbalo. | Then write that. | | |  | if the Book says yes | lang=Castilian; say=firm; under=2 s
hesa_said_40 | Hesa | Y ahí pone Juana. | And it says Juana there. | her finger moves one line up | |  | | lang=Castilian; say=level; under=2 s
fray_said_13 | Fray Tomás | Hesa. | Hesa. | saying it as he writes it, for the first time | |  | | lang=Castilian; say=slow, writing; under=2 s
fray_said_14 | Fray Tomás | Esto lo tiene que decir un obispo. | A bishop has to say this. | honest; he owes her that | |  | | lang=Castilian; say=honest, sorry; under=3 s
hesa_said_41 | Hesa | Yo ya lo he dicho. | I’ve already said it. | taking out the first pin | |  | | lang=Castilian; say=calm; under=2 s
fray_said_15 | Fray Tomás | ¿Y adónde vas a ir? | And where will you go? | he puts the pen down | Nobody has ever asked her this. |  | | lang=Castilian; say=quiet, asking; under=2 s
hesa_said_42 | Hesa | A casa. Andando. | Home. On foot. | after as long as she needs | |  | if Tavi is at home | lang=Castilian; say=sure, light; under=3 s
hesa_said_43 | Hesa | A buscar a mi hermana. | To find my sister. | after as long as she needs | |  | if Tavi was taken and never brought back | lang=Castilian; say=sure, hard; under=3 s
hesa_said_44 | Hesa | Hasta aquí. | This far. | if he follows her to the third tree | What Tavi said to him, without the “sir”. |  | if the player follows her | lang=Castilian; say=level; under=1 s
''')

M.h('Three things to say')
M.d('EXT. THE CAMP, THE WOODPILE — DUSK. Two days after the woods. Gil is splitting wood, well and without hurry. Hesa stands in front of him, one step outside the reach of the axe. Her hand is flat on her apron and three fingers are out.')
M.cue('B01', 'Starts when Mateo walks into earshot, with his controls free. He can stop, come closer or keep walking; the talk goes on at its own pace and is heard as far as it carries. Nothing marks it.')
M.shot('C01 / The list', 'LIVE POV, wide enough for the axe, both of them and the ground between. Her fingers fold down one at a time as she speaks. No push-in on her face when she says she will marry him.')
M.say('hesa_said_01', 'gil_said_01', 'hesa_said_02', 'gil_said_02', 'hesa_said_03', 'gil_said_03', 'hesa_said_04')
M.d('He stops smiling and looks at her. He has looked at her a great deal since Seville. This is the first time he has wondered what she is thinking.')
M.say('gil_said_04', 'hesa_said_05', 'gil_said_05', 'hesa_said_06', 'gil_said_06', 'hesa_said_07', 'gil_said_07')
M.d('He goes back to his wood, whistling. He was always going to marry her. She has just offered him, for nothing he wanted, the one part he thought he would have to fight a friar for. He is delighted.')
M.cue('B02', 'She walks back past Mateo and stops an arm’s length further off than other people do. A speak prompt, five seconds. Two answers; silence is the third.')
M.say('hesa_said_08', 'mateo_said_01', 'hesa_said_09', 'mateo_said_02', 'hesa_said_10')
M.d('He has nothing else. He has a name, a chest of money and a man who would hang him, and none of those is something he is offering. She gives him time to think of it, and then she goes.')
M.d('On silence she nods, as if that were an answer too, and goes.')

M.h('The third tree')
M.d('EXT. THE GOATS, THE EDGE OF THE CAMP — DAWN. Tavi is on her feet, one hand on the pen. Hesa is tying a bundle: bread, a cup, a shawl, the shoes. In that order.')
M.cue('B03', 'Mateo can be here or not. If he is, he is mending something within earshot; nobody asks him to leave. If he stays away he misses all of it, and later he does not know what Hesa told her about names.')
M.shot('C02 / Four hands', 'Keep to their hands and the bundle until the word for home. Two faces, one frame, the same height. Neither of them is lit better than the other.')
M.say('tavi_said_01', 'hesa_said_11', 'tavi_said_02', 'hesa_said_12', 'tavi_said_03', 'hesa_said_13', 'tavi_said_04', 'hesa_said_14')
M.d('Tavi laughs. Then she is crying, and still laughing. Hesa waits for both to finish.')
M.say('hesa_said_15')
M.note('GAMEPLAY CUE B03a — ||If he heard it, save heardTheName. In What You Paid For he gets Tavi out of her grandfather’s house by saying her real name in the dark. This is where he learned that it would work.')
M.say('tavi_said_05', 'hesa_said_16', 'tavi_said_06', 'hesa_said_17')
M.d('Hesa crouches and runs her thumb along the left hem of the red gown until the paper crackles. Still there. She stands up. Tavi holds her arms out and does not close them. She waits. Hesa steps in. It is the only embrace in the sisters’ story, and it is Hesa who starts it.')
M.say('hesa_said_18')
M.cue('B04', 'Tavi goes by Mateo on her way out. One answer, or none. Then he can walk behind her. At the third tree she stops him. Past that the player may try, and loses her in the trees within a minute: this mission must not show where she lives.')
M.say('tavi_said_07', 'mateo_said_03', 'tavi_said_08')

M.h('The cloth')
M.d('EXT. INÉS’S AWNING — MORNING. A stool, a comb, eight pins in a row on a board. Hesa’s hair is loose and uncovered, as an unmarried woman’s may be. Inés has a *toca* over her arm, clean and much mended.')
M.cue('B05', 'Optional. Mateo hears it through the canvas as he passes. He can stop, or walk on.')
M.shot('C03 / Putting it away', 'Inés’s hands, the pins, the cloth. Hesa’s hands in her lap. **This is not a bride being made pretty.** It is something being put away. No glow, no music, no turn to camera.')
M.say('ines_said_01', 'hesa_said_19', 'ines_said_02', 'hesa_said_20')
M.d('The comb stops.')
M.say('hesa_said_21', 'ines_said_03', 'hesa_said_22')
M.d('Inés does not answer. She combs the same piece again.')
M.say('ines_said_04', 'hesa_said_23')
M.d('Inés takes out one pin and puts it back looser. It is a small thing, and it is all she does.')

M.h('Not yet')
M.d('EXT. THE FRIAR’S SAIL — NOON. A sail for a roof, a plank for an altar, the company’s Book. Gil has washed. His coat has been brushed. Everybody has come, because there will be wine.')
M.cue('B06', 'Free look, small free movement. A real wait: forty seconds of wind and goats, never less than twenty-five. No prompt says what it is for. A player who was at the goats this morning knows. Anyone can be spoken to; they shrug.')
M.shot('C04 / Everybody waiting', 'LIVE POV. Eight people round a plank, looking at a woman who is looking at a hill. Hold it past the point where it is comfortable.')
M.say('gil_said_08', 'hesa_said_24')
M.d('Wind. A goat. Somebody coughs.')
M.say('battista_said_01', 'gil_said_09')
M.d('Then, a long way up and very thin, a whistle: two long and one short. Tavi is inside. Hesa shuts her eyes. A second whistle, lower, finishes the call. That one is not Tavi.')
M.say('hesa_said_25')
M.d('She opens her eyes, and folds one finger down.')
M.say('hesa_said_26')

M.h('What she said')
M.say('fray_said_01', 'hesa_said_27', 'gil_said_10', 'fray_said_02', 'hesa_said_28')
M.d('Nobody looks at Gil. Battista looks at the wine. Diego looks at the sea.')
M.say('fray_said_03', 'gil_said_11')
M.p('It is a bluff. ||Gil needs the priest more than anyone at that table, and he told Mateo why on the ship: “A bishop can take a slave off you. Not a wife.” Mateo knows. A player who remembers the ship knows. Nobody else does, and the game does not point it out. Not a prompt, not a journal line, not a look.')
M.say('fray_said_04')
M.cue('B07', 'Three answers; silence is the fourth. They are listed flat, in the order below, with no colour or icon to say which is the good one. None of them stops the wedding. Six seconds.')
M.say('mateo_said_04', 'mateo_said_05', 'mateo_said_06')
M.d('If he says no: Gil is not angry. He smiles at him the way he smiled at him on the ship, when he put the coat round him.')
M.say('gil_said_12')
M.d('Fray Tomás starts looking for the place. Mateo closes his mouth. That was his name, said out loud, in front of everyone, and only one man heard it.')
M.d('If he says nothing: the friar waits for him. Then he opens the Book by himself.')
M.shot('C05 / The question', 'Hesa from the side, at her own eye level, with the Book and the pen in the same frame. When she answers, hold on the pen. It does not move.')
M.say('fray_said_05', 'gil_said_13', 'fray_said_06', 'hesa_said_29')
M.d('The wind gets under the sail and lets it go.')
M.say('gil_said_14')
M.h2('If Mateo said: write down what she says')
M.say('fray_said_07', 'hesa_said_30', 'gil_said_15')
M.h2('Any other answer')
M.say('fray_said_08', 'hesa_said_31', 'fray_said_09')
M.d('Either way, Gil takes his coat off and puts it round her shoulders, over the new cloth. She goes completely still.')
M.say('gil_said_16')
M.d('Somebody opens the wine. Mateo is given the first cup.')

M.h('That’s a no')
M.d('EXT. THE GOATS — EVENING. She is standing where Tavi stood. The cloth is on, straight, every pin in its place. She is humming: two steps out, one step home.')
M.cue('B08', 'Mateo can go to her or not. If he does not, she asks nobody, and the scene ends on her from wherever he is. Two answers; silence is the third.')
M.say('hesa_said_32', 'mateo_said_07', 'hesa_said_33', 'mateo_said_08', 'hesa_said_34', 'hesa_said_35')
M.d('Up the slope there are three fires. She counts them. The whistle comes again, small. She does not answer it, because people here have ears.')
M.say('gil_said_17')
M.d('She goes in by herself. She takes the coat off at the door, before he can, and carries it in at arm’s length. The scene ends outside. Nothing after that is shown, heard or hinted at.')

M.h('Later: the page')
M.p('Decided, 26 December. ||Every road the sisters have now ends in something done to Hesa. This is the one thing she does for herself, and nobody helps her with it.')
M.cue('B09', 'Opens some days after Gil is dead or gone and the camp knows it, and only after Four Men has ended if that mission opened. Mateo is at the friar’s table about something else. She does not ask him to leave, and she does not ask him for anything.')
M.shot('C06 / The plank', 'The same table, the same sail, a different light. Her finger on the page.')
M.say('hesa_said_36')
M.h2('If the Book has her words')
M.say('fray_said_10', 'hesa_said_37', 'fray_said_11')
M.h2('If the Book says yes')
M.d('He finds it. He does not want to read it out. She puts her finger under the word.')
M.say('hesa_said_38', 'fray_said_12', 'hesa_said_39')
M.d('He strikes the line out, so that it can still be read, and writes the true one under it.')
M.h2('Both')
M.say('hesa_said_40', 'fray_said_13', 'fray_said_14', 'hesa_said_41')
M.d('Eight pins, in a row, on the edge of the plank. She folds the cloth in four and leaves it next to them for Inés. Her hair comes down, the wind puts it straight in her mouth, and she spits it out and pushes it back with her wrist.')
M.shot('C07 / Not a reveal', 'From behind her shoulder. She is looking up the slope, so we are too. The camera has never looked at her the way Gil does, and it does not start now.')
M.say('fray_said_15')
M.d('She thinks about it. It is a real question, and she takes as long as she needs.')
M.say('hesa_said_42', 'hesa_said_43')
M.cue('B10', 'She walks. The player can go after her. At the third tree she stops him.')
M.say('hesa_said_44')
M.d('She whistles: two long, one short. If all is well, two whistles answer. If Tobin is dead, one does. She knows what that means before he does.')

M.experience = 'The player watches somebody do everything right and lose anyway, and has a chance to do one small true thing about it, which costs him.'
M.beats = [
    ['B01', 'Hesa bargains with the only thing Gil cannot take from her.', 'Listen from anywhere, or walk past.'],
    ['B02', 'She makes Mateo her witness.', 'I heard it; Don’t do it; or nothing.'],
    ['B03', 'Two sisters, a bundle, and a word one of them has lost.', 'Be there or not. What he hears here he uses later.'],
    ['B04', 'Tavi asks him to look after her.', 'Answer; follow her as far as the third tree.'],
    ['B05', 'A married woman’s cloth, through the canvas.', 'Stop or walk on.'],
    ['B06', 'Everybody waits and only she knows for what.', 'Look about. The wait is real.'],
    ['B07', 'The friar has one person left to ask, and it is the player.', 'Four answers, silence included. The wedding happens on all four.'],
    ['B08', 'She asks if Gil keeps his word.', 'Yes; I don’t know; or nothing.'],
    ['B09–B10', 'Later. The page, the pins, the slope.', 'Only watching. She does this one.']]
M.remembers = [
    ['heardTheBargain, answerAtWood', 'If he said he heard it, Hesa holds him to it when Gil breaks it: she looks at him first.'],
    ['heardTheName', 'What You Paid For: he already knows that her real name will bring Tavi to the door. If he never heard it, he has to learn it in the vale.'],
    ['saidHeWouldLookAfterHer', 'Tavi’s “You came to see how I was” is a little colder.'],
    ['theBook: her words, or yes', 'What Hesa finds on the page later. Her words: the friar’s trust up, Gil’s down a little, and he says nothing about it. Yes: the friar’s trust in Don Álvaro goes down, and so does his trust in himself.'],
    ['saidNo', 'The largest loss with Gil in the scene, though he never mentions it. Hesa and the friar both remember that somebody said it.'],
    ['wordKept', 'What he told her about Gil: yes, don’t know, nothing. If he said yes and Gil then takes Tavi back, Hesa never asks him anything again.'],
    ['theToca', 'Hesa’s hair is covered from the wedding on, in every scene, until she takes the cloth off herself.']]
M.true = [
    'Chosen for how she looks. ||[S Jessie, 25 Dec 2026] “In the story Hesa is autistic and is taken advantage of and chosen for marriage because of how she looks.” It is Gil’s eye and Inés’s that say so, never the game’s. No camera, light, music or line of ours agrees with them, and nobody says or implies that Tavi is the plain one. Hesa’s skin is a little lighter than her sister’s. If that is part of why Gil chose her, it is his ugliness, and no text of ours calls the lighter one the pretty one.',
    'She is autistic, and that is not why it goes wrong. ||[S Jessie, 22 and 25 Dec] Nobody here has a word for it. She says what she means, answers the question she was asked, practises, and puts things in order. That is how she gets a good bargain out of a bad man. What is used against her is other people’s: Gil takes her going still for calm and calls it a yes; the crew knew about the coat and none of them told her. [S, search only] Autistic people and those who work with them describe exactly that: a shutdown can look like calm from outside, and quiet should not be taken for consent. Sources in docs/research/two-sisters.md.',
    'Her yes was worth something. ||[S, search only] By church law a marriage needed the free consent of both, and one made by force or fear could be undone. Castile’s own code, the *Siete Partidas* (Partida IV, title II, law XV), says so, unless the one who was forced agrees to it afterwards. The first synod of the Canary diocese, in 1497, included measures to protect the Canarians’ freedom to choose whom they married. [G] The need for such a rule two years after this scene suggests how often it went otherwise.',
    'Why the friar does it. ||[G] He believes Gil’s “without a priest”. He thinks a bad marriage in the Book protects her more than no marriage and no Book. He may even be right. He is still the one who writes it.',
    'The wedding always happens. ||[S Jessie, 22 Dec] Freed, she is forced to marry Gil. The answers change what is written, who is trusted and what comes later. They do not change that.',
    'Nothing happens on screen, or is suggested, after the wedding. ||No line, sound, fade or joke. The scene ends outside.',
    'The Book is the one that is already in the game. ||In the built chapter *Words Kept* (`055m-sisters-story.js`) Hesa reads the company’s Book with the player and cannot leave a false line standing. The page in this script is the same Book and the same Hesa.',
    'The whistle is hers from childhood. ||In Four Men she says it: “He’s my cousin. He taught me to whistle. I was nine.” Until then nobody in the camp knows who answered. [S, docs/plans/OPEN-DAYS-SOURCES.md] A whistle carries more than a kilometre on these slopes.']
M.how = ['“Free” means the player moves on by hand, so length does not matter.',
         'Hesa has the most lines. Record her in one sitting, in order: the voice should stay on one level from the woodpile to the last page, and the listener should hear it mean more each time.',
         '`hesa_said_29` and `fray_said_07` / `fray_said_10` are the same sentence from two people. Record hers first, and let the friar listen to it.',
         '`gil_said_14` and `hesa_said_35` are a pair: “Eso es que sí.” and “Eso es que no.” The same words, the same rhythm.',
         'The whistles are sound effects, not voice takes: two long and one short, once high and thin, once lower.']
M.keilan_notes = [
    'Two Keilan lines, both from words the game already has. ||*Tamo* is house. *Tamoki tole* is in the game already, said to Asha: go home. Jessie approves the Keilan before recording.',
    'Why Tavi has lost the word. ||She was seven when she was taken, and nobody has needed the word since. docs/research/two-sisters.md: “We spoke our own tongue at night so we would not lose it. I lost some anyway.”']
M.readme = '''## Where it sits

[The Sisters: Free on Paper](../../../lisuna/day-02/the-sisters-free-on-paper/README.md) (the woods) → **What She Said** → [What You Paid For](../what-you-paid-for/README.md) (Gil breaks his word) → [Four Men](../four-men/README.md) → *Later: the page*, the last part of this script. The voyage memory that sets it up is [What Did He Say](../../voyage/what-did-he-say/README.md).

| Beat | What the player can do |
|---|---|
| B01–02 | Overhear the bargain. Tell her you heard it, tell her not to, or say nothing. |
| B03–04 | Be there for the goodbye, or not. What Mateo hears here is how he can take Tavi later. |
| B05 | Hear Inés cover Hesa’s hair, or walk on. |
| B06 | Wait, with everybody else, for something only Hesa knows about. |
| B07 | The friar asks Don Álvaro to say something. Four answers, silence included. |
| B08 | Hesa asks if Gil keeps his word. |
| B09–10 | Later, with Gil gone: Hesa makes the friar read her the page. |

## Decided by Jessie

- 22 Dec 2026: Hesa marries Gil so that he will let Tavi go home, and he breaks it. Freed, she is always forced to marry him. She is autistic.
- 25 Dec 2026: “in the story Hesa is autistic and is taken advantage of and chosen for marriage because of how she looks.” And yes to writing this scene.
- 26 Dec 2026, “I like these ideas”, of these three:
  1. Hesa tells Tavi that whoever calls her by her real name is one of theirs. Mateo can overhear it, and it is how he takes her later.
  2. Inés covers Hesa’s hair for the wedding, and it stays covered in every scene until Hesa takes the cloth off herself.
  3. *The page*: once Gil is gone, Hesa makes the friar correct what he wrote, and walks home. If Tavi was taken, she goes to find her instead.

## New here, and needs Jessie’s yes

1. Hesa sets the terms herself: first Tavi goes, then the wedding.
2. The whistle that says Tavi is home, and the second one that answers.
3. “I want my sister to be at home.” “That’s a yes.”
4. Mateo knows Gil is bluffing about the priest, and the game never says so.
5. Gil’s threat with Saint Matthew’s gospel.

## Open, for Jessie

1. Should there be a road where Mateo really helps her? It would start here: he tells the friar that Gil needs a priest. It would cost him his name. The script leaves the place open and does not offer it.
2. How Hesa is written. Jessie reviews that.
3. A native read of the Castilian, and a yes to the two Keilan lines.

## Sources

Consent, force and fear, the synod of 1497 and what autistic people say about being taken for calm: `docs/research/two-sisters.md`, “The marriage and the law”. The head cloth: `docs/research/CASTILIAN-DRESS.md`. All of these were read as search summaries; the pages themselves could not be opened.'''
