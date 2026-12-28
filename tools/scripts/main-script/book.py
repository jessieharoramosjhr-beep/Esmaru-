"""The order of the Main Script: parts, acts and chapters, and the card at the top of each chapter.

Only facts about the scripts live here. The words of the story are read from the scripts themselves (docs/scripts), from
the game's own story files (game/story) and from text/ (scenes that only existed inside the code).

A chapter is a dict:
  id      short name, used for links
  title   as printed
  kind    docx (a screenplay) | text (text/<file>.txt) | person (one of the Valley) | promises | people
  file    folder under docs/scripts, or the text file's name
  when, play, only   the card's lines
  live    what is in the game
  voice   what is recorded
  about   one or two sentences, only where the script has no opening of its own
"""

DATE = "27 December 2026"

S = "lisuna/"
D1, D2, D3 = S + "day-01/", S + "day-02/", S + "day-03/"
LIVE = "In the game."
OPEN = "In the game, optional."
TXT = "Text on the screen. No voices yet."
DRAFT = "Written, not built."


def doc(id, title, file, when, play, live, voice, only="", **k):
    return dict(id=id, title=title, kind="docx", file=file, when=when, play=play, only=only, live=live, voice=voice, **k)


def txt(id, title, when, play, about, live=LIVE, voice=TXT, only="", **k):
    return dict(id=id, title=title, kind="text", file=id, when=when, play=play, only=only, live=live, voice=voice, about=about, **k)


def here(target, text):
    """A signpost inside the story: an unfinished script belongs at this point."""
    return dict(kind="sign", target=target, text=text)


STORY = [
    dict(id="voyage", title="Before the First Night", play="Nobody yet",
         about="One question before the story starts, then the film: who Lisuna and Aulinai were to each other, and the night Aulinai comes back.",
         chapters=[
             txt("before-you-sail", "Before You Sail", "At the title, before anything else.", "You",
                 "One question, asked once. The answer decides what Hesa and Tavi are to the company, and with it a large part of the story.",
                 voice="None needed."),
             txt("second-knock", "The Second Knock", "The opening film.", "Nobody. A film.",
                 "Lisuna and Aulinai, from when they were small to the night one of them knocks twice.",
                 live="In the game.", voice="Lisuna's narration is recorded."),
             here("four-doors", "A new opening that would take this film's place: she walks home to her birthday supper, past three doors nobody opens."),
            here("what-did-he-say", "A memory of the voyage, from Mateo's side. Only if the letters of freedom were paid for."),
         ]),
    dict(id="day1", title="Lisuna: The Night of Her Birthday", play="Lisuna, 18",
         about="A supper, two knocks, and a girl who should not be alive. Lisuna follows her to the water, sees the boats come in, and gets home before the sun with a secret.",
         chapters=[
             doc("a-place-at-supper", "A Place at Supper", D1 + "a-place-at-supper", "Day one, evening.", "Lisuna, and Ralena in the memory", LIVE, "Recorded."),
             doc("follow-aulinai", "Follow Aulinai", D1 + "follow-aulinai", "Day one, night. Straight after the supper.", "Lisuna", LIVE, "2 recorded, 3 to record, 3 optional."),
             doc("crawl-to-the-trees", "Crawl to the Trees", D1 + "crawl-to-the-trees", "Day one, night. Where the prints end.", "Lisuna", LIVE, "12 recorded, 3 to record, 1 optional."),
             doc("a-light-to-come-home-to", "A Light to Come Home To", D1 + "a-light-to-come-home-to", "Day one, before dawn.", "Lisuna", LIVE, "13 recorded, 3 optional."),
             doc("a-broken-thread", "A Broken Thread", D1 + "a-broken-thread", "Day one, before dawn.", "Lisuna", LIVE, "Recorded."),
             doc("the-cliff-watch", "The Cliff Watch", D1 + "the-cliff-watch", "Day one, before dawn.", "Lisuna", LIVE, "Recorded."),
         ]),
    dict(id="day2", title="Lisuna: The Second Day", play="Lisuna",
         about="A dead man fed from a bowl, a secret to keep or to tell, and the men from the ship. Most of this day is open: she goes where the player goes.",
         chapters=[
             doc("follow-the-bare-prints", "Follow the Bare Prints", D2 + "follow-the-bare-prints", "The second morning.", "Lisuna", LIVE, "13 recorded, 5 optional."),
             doc("the-ferry-knot", "The Ferry Knot", D2 + "the-ferry-knot", "The second morning.", "Lisuna", LIVE, "7 recorded, 4 optional.", only="Lisuna tells Dara where her brother is."),
             txt("her-own-time", "Her Own Time", "Any time her days are open.", "Lisuna",
                 "Small scenes that belong to nobody's mission: the water party, the high goats, Aulinai's things, and what she thinks when she is alone.",
                 live=OPEN),
             txt("the-hunt", "The Hunt, and What It Does to Her", "Any open day, then the supper after.", "Lisuna",
                 "What she kills comes back: at the table, in her sleep, and in how her own people look at her.", live=OPEN),
             txt("her-clothes", "Her Clothes, and Who Sees the Blood", "Any day she is at home, from the morning after the supper.", "Lisuna",
                 "What hangs on her pegs, who notices the blood on it, and how she comes by a cape again after she gives her father's away.", live=OPEN),
             here("the-hungry-men", "Any open day, once she has listened to the men on the spring path. Optional."),
             here("her-people", "How the fourteen people of the valley talk to Lisuna on her open days."),
             doc("the-sisters", "The Sisters", D2 + "the-sisters", "The second day, at her hangout in the woods.", "Lisuna",
                 "In the game, optional. For now it plays for both answers at the title.", "Lisuna's reaction is recorded, the rest is captions.",
                 only="Written for the answer “Yes. They are mine.”"),
             here("the-sisters-free-on-paper", "The same meeting, if the letters of freedom were paid for."),
             txt("trade", "The Trade", "The second day.", "Lisuna",
                 "Something of theirs for something of hers. She can carry it home, to Dara's hearth, or down to the landing.", live=OPEN, voice="Captions. No voices yet."),
             here("trade-landing", "Who stands behind Diego at the landing, by what happened in the woods."),
             doc("the-last-line", "The Last Line", S + "open/the-last-line", "From the second day.", "Lisuna",
                 "In the game, optional. The second half waits for Jessie's read.", "39 to record.",
                 only="Lisuna goes back to the first strand."),
             doc("the-long-way", "The Long Way", D2 + "the-long-way", "The second evening.", "Lisuna", LIVE, "52 to record, 6 optional.", only="Lisuna kept Oren's secret."),
             doc("get-to-asha", "Get to Asha", D2 + "get-to-asha", "The second evening.", "Lisuna", LIVE, "5 to record, 3 optional.", only="Asha is left behind and takes the short way home."),
             txt("bite-night", "The Bite Night", "The night after she is bitten.", "Lisuna",
                 "She dreams what the bite wants, and wakes not knowing whether she did it.", only="Lisuna has been bitten."),
         ]),
    dict(id="day3", title="Lisuna: The Third Day", play="Lisuna",
         about="The village answers for Oswin. Then Lisuna gets a man from the ship alone, with a knife at his neck.",
         chapters=[
             doc("the-treeline", "The Treeline", D3 + "the-treeline", "Before the third sunrise.", "Lisuna", LIVE, "12 to record, 5 optional.", only="Lisuna told Dara."),
             doc("the-third-morning", "The Third Morning", D3 + "the-third-morning", "The third morning.", "Lisuna", LIVE, "25 to record."),
             doc("follow-the-castilian", "Follow the Castilian", D3 + "follow-the-castilian", "The open days before the encounter.", "Lisuna", LIVE, "47 to record, 2 optional."),
             doc("the-first-encounter", "The First Encounter", D3 + "the-first-encounter", "The third day, dusk.", "Lisuna", LIVE, "12 to record, 12 optional."),
             doc("where-have-you-been", "Where Have You Been", D3 + "where-have-you-been", "The next sunrise.", "Lisuna", LIVE, "44 to record, 5 optional."),
         ]),
    dict(id="ashore", title="Mateo Comes Ashore", play="Mateo Arnal, 23, called Don Álvaro de Lerma",
         about="The other side of the same nights. A man with a dead man's name unloads a canoe on an island his charter calls empty.",
         chapters=[
             txt("weight-of-a-name", "The Weight of a Name", "In five pieces, over his first days ashore.", "Mateo",
                 "Who he was before he was Don Álvaro. Each piece of the film comes back to him at a different place on the landing.",
                 voice="Told in words over the picture, with music."),
             txt("what-we-came-for", "What We Came For", "The first landing.", "Mateo",
                 "The company says out loud why it has come."),
             txt("first-contact", "First Contact", "The path above the landing.", "Mateo",
                 "Somebody is standing on the path. What they already know depends on what Lisuna did."),
             txt("two-women", "Two Women", "The first days ashore, at the camp and on the goat cliffs.", "Mateo",
                 "Hesa and Tavi, on the free road and on the held one, and the family that has been looking for them for fourteen years."),
             txt("unasked-ground", "Unasked Ground", "The first building.", "Mateo",
                 "A post goes into somebody's field. Somebody comes out to ask."),
             here("the-names-on-the-list", "The day after the opening chapter: the ship that got lost comes in."),
         ]),
    dict(id="account", title="The First Account", play="Mateo",
         about="Willa Reed opens her door to a man she does not trust. One supper, one night, and four people who each tell it differently.",
         chapters=[
             txt("the-door", "The Door", "The first day in the valley.", "Mateo", "Willa Reed reads the charter, and finds the word that is wrong."),
             txt("ivos-test", "Ivo's Test", "The first day.", "Mateo", "Ivo wants to know how the new man walks in the dark."),
             txt("first-supper", "The First Supper", "The first evening.", "Mateo", "The Reed house lays a place for the strangers."),
             txt("who-was-counted", "Who Was Counted", "After the first supper.", "Mateo", "Two counts of the same island do not agree."),
             txt("frays-account", "Fray Tomás's Account", "After the first supper.", "Mateo", "The friar wants to write the evening down. What goes in is up to Mateo."),
             txt("the-knock", "The Knock", "The first night, and the next dusk.", "Mateo", "Somebody outside is calling Willa by her name, in her dead sister's voice."),
             txt("the-morning-after", "The Morning After", "The next days.", "Mateo", "The bread, the count, and the extra place Amara always sets."),
             txt("the-margin", "The Margin", "The next days.", "Mateo", "The Book gets a margin, and four people get to say what belongs in it."),
         ]),
    dict(id="hunger", title="The Hunger, the Cure and the Ship", play="Mateo",
         about="People come home from the trees hungry. Samuel is looking for a cure, a Crown ship is looking for the island, and something at the tree line is willing to bargain.",
         chapters=[
             txt("the-hunger", "The Hunger", "After the first bowls go missing.", "Mateo", "Who is being fed, and by whom."),
             txt("the-cure", "The Cure", "Once Samuel starts asking.", "Mateo", "A cure needs a body. Everyone has a different word for that."),
             txt("the-ship", "The Ship", "When a Crown boat stands off the shore.", "Mateo", "They want to know who is on the island. So does everyone else."),
             txt("the-tree-line", "The Tree Line", "After the ship.", "Mateo", "The path wants a bargain."),
         ]),
    dict(id="sisters", title="Hesa, Tavi and the Land", play="Mateo, and Lisuna in Two Steps Out",
         about="What Mateo remembers, what he claims, and what happens to two sisters who only want to go home.",
         chapters=[
             txt("remember-the-ford", "Remember the Ford", "After the first days ashore.", "Mateo", "Somebody knocks, and he is back at the wagon."),
             txt("the-claim", "The Claim", "When the company claims ground.", "Mateo", "The words that take a field have to be read out loud to somebody."),
             txt("sisters-in-camp", "Hesa and Tavi in the Camp", "While the sisters live at the camp.", "Mateo", "They are teaching each other their own language back, a word at a time."),
             txt("their-own-life", "Each Person Speaks for Their Own Life", "While the company holds people, or after it frees them.", "Mateo", "Asked once, about something other than the worst thing."),
             here("what-she-said", "After the woods, on the freed route: Hesa's bargain and the wedding."),
             txt("table-of-their-own", "A Table of Their Own", "After the sisters are free.", "Mateo", "Hesa says what she wants. It is not much and it is everything."),
             here("what-you-paid-for", "Tavi is home, and Gil wants her back."),
             here("four-men", "Gil is dead, and the camp has decided who did it."),
             txt("kept-mark", "The Kept Mark", "When bodies are found and nobody owns up.", "Mateo", "Willa asks for something nobody has ever asked a Castilian for."),
             txt("a-page-in-the-book", "A Page in the Friar's Book", "When a child of two peoples is born.", "Mateo", "The Book has a column for what a child is."),
             doc("two-steps-out", "Two Steps Out", S + "later/two-steps-out", "The night the Moss family comes for the sisters.", "Lisuna", LIVE, "Not recorded.",
                 only="The player answered “Yes. They are mine.”"),
             here("the-page", "On the freed route, once Gil is gone: the page in the Book."),
             txt("the-days-after", "The Days After", "The days after Two Steps Out.", "Lisuna", "Grief, and what the island makes of it.", only="After Two Steps Out."),
         ]),
    dict(id="valley", title="The Valley, Person by Person", play="Mateo",
         about="The fourteen people of the valley, one chapter each: how they first meet Mateo, what they say about the land, the story that is theirs, and what they say as the town grows around them. These run alongside the other acts.",
         chapters=[dict(id="p-" + k, kind="person", key=k, live=LIVE, voice=TXT, when="Any day after he has met them.", play="Mateo", only="The company came in peace (First Light).") for k in
                   ["willa-reed", "ivo-reed", "toma-fen", "nessa-clay", "lina-fen", "amara-vale", "soren-moss", "dara-wren",
                    "oren-clay", "mira-vale", "tobin-moss", "asha-wren", "kellan-fen", "bram-vale"]] + [
             dict(id="gils-share", title="Gil's Share", kind="gil", live=LIVE, voice=TXT, when="From the sixth day.", play="Mateo", only="",
                  about="Gil knows the name under the name. He would like to be paid for it."),
             dict(id="promises", title="What the Valley Holds Him To", kind="promises", live=LIVE, voice="None needed.", when="From the first promise on.", play="Mateo", only="",
                  about="Every promise Mateo can make to somebody in the valley, and what counts as keeping it."),
             txt("himal", "Himal", "Whenever somebody is buried.", "Lisuna or Mateo", "The Keilan's own burial ground, and what is said there."),
             here("feet-to-the-sea", "The full script for burying somebody at Himal."),
         ]),
    dict(id="dark", title="The Dark Path", play="Mateo",
         about="The other road. The company takes the valley by force.",
         chapters=[
             txt("dark-path", "The Dark Path", "Instead of the valley's acts.", "Mateo", "What is said to the people it is done to, and what they say back.",
                 only="The company takes the valley by force."),
             dict(id="captives", title="The First Words of the Taken", kind="captives", live=LIVE, voice=TXT, when="After a house is taken.", play="Mateo", only="The Dark Path.",
                  about="What each of the fourteen says to the man who had them tied, and to each of the three things he can say back."),
         ]),
    dict(id="heir", title="The Heir's Time", play="Mateo's grown child",
         about="Eighteen years later. The founder is dead and the valley is a Castilian island with the Keilan pushed up into the wet woods. A whole further act, in the game now.",
         chapters=[
             txt("heir-years-between", "The Years Between", "Eighteen years on.", "The heir", "What the years made, and what Gil has been keeping in the other half of the chest."),
             txt("heir-whose-hand", "Whose Hand Is on the Book", "The heir's first days.", "The heir", "Under twenty-five, somebody else signs for you."),
             txt("heir-laurel-woods", "The Laurel Woods", "When Don Gonzalo files for the woods.", "The heir", "A lawsuit over a forest, and who may be a witness to it."),
             txt("heir-town", "What the Town Wants", "In Santa María de Lerma.", "The heir", "Six people, and the thing each of them has not said."),
             txt("heir-tavikeila", "Tavikeila", "In the hamlet of the mixed families.", "The heir", "Three stories about what can be shown on a shelf."),
             txt("heir-rosary-quarter", "The Rosary Quarter", "Below the mill, and above it.", "The heir", "The freed, the held, and the ones who were never counted."),
             txt("heir-new-name", "A New Name", "At the font, or at the notary's.", "The heir", "The heir can change their name. The people who gave them the old one hear about it."),
             txt("heir-quiet-hearth", "The Quiet Hearth", "In the woods of the Pale.", "The heir", "The Pale have a table of their own, and the first of them sits at its head."),
             txt("heir-kings-guests", "The King's Guests", "When the Pale begin to take orders.", "The heir", "Somebody in the town is feeding a king."),
             txt("heir-ships-and-fences", "Ships and Fences", "In the same years.", "The heir", "Other nations' ships, and the fence war at Olvunsa.", voice="Told, with no spoken lines yet."),
         ]),
    dict(id="end", title="How It Ends", play="You",
         about="Three ways an island can end, and who comes after.",
         chapters=[txt("endings", "How It Ends", "The end of a game.", "You", "The Pale, the islanders, the sickness, and the ones who come after.")]),
]

UNFINISHED = [
    dict(id="u-lisuna", title="Lisuna", chapters=[
        doc("four-doors", "Four Doors", D1 + "four-doors", "The opening, before the birthday supper. In place of the film.", "Lisuna", DRAFT, "21 to record: 15 lines and 6 sounds.",
            after="second-knock", need="Jessie's read of the words, then building. If the film goes, the raids, the elders' fifty years and the twins need a line somewhere later."),
        doc("the-sisters-free-on-paper", "The Sisters: Free on Paper", D2 + "the-sisters-free-on-paper", "Day two. In place of The Sisters.", "Lisuna", DRAFT, "Not recorded.",
            only="The letters of freedom were paid for.", after="the-sisters", need="To be built. Until then the original scene plays for both answers."),
        txt("trade-landing", "The Trade: At the Landing", "Day two, and the next morning.", "Lisuna",
            "The hardest of the three doors she can take a trade to. Who is behind Diego depends on what she did in the woods.",
            live=DRAFT, voice="Not recorded.", after="trade", need="Jessie to decide what pointing at somebody costs her."),
        doc("the-hungry-men", "The Hungry Men", S + "open/the-hungry-men", "Any open day. Optional.", "Lisuna", "Written, not built. The things it uses are built.", "53 to record, 9 optional.",
            after="the-hunt", need="Jessie's read of the English, then building."),
        dict(id="her-people", title="Her People, Day by Day", kind="people", when="Any open day. Optional.", play="Lisuna", only="", live=DRAFT, voice="Not recorded.",
             after="promises", need="Jessie to check every line.",
             about="How fourteen people greet Lisuna when they like her, when they don't, and when they are worried about her. What each of them asks her to help with, and what they say on the third day."),
    ]),
    dict(id="u-mateo", title="Mateo", chapters=[
        doc("what-did-he-say", "What Did He Say", "mateo/voyage/what-did-he-say", "A memory of the voyage.", "Mateo", DRAFT, "Not recorded.",
            only="The letters of freedom were paid for.", after="second-knock", need="Jessie's read, then building."),
        doc("the-names-on-the-list", "The Names on the List", "mateo/ash-vale/the-names-on-the-list", "The day after the opening chapter, and two scenes weeks later.", "Mateo", "A first draft, not built.", "119 to record.",
            after="unasked-ground", need="Jessie's yes to eleven new ideas, and names for the weaver and the woman from Pelu. They are listed in the script's own folder."),
        doc("what-she-said", "What She Said", "mateo/ash-vale/what-she-said", "After the woods, before What You Paid For.", "Mateo", DRAFT, "97 to record.",
            only="The freed route.", after="their-own-life", cut="7. Later: the page", need="Jessie's read, then building."),
        doc("what-you-paid-for", "What You Paid For", "mateo/ash-vale/what-you-paid-for", "Days or weeks after Tavi has gone home.", "Mateo", DRAFT, "Not recorded.",
            only="The freed route.", after="table-of-their-own", need="Jessie's read, then building."),
        doc("four-men", "Four Men", "mateo/ash-vale/four-men", "The day after somebody notices Gil's axe.", "Mateo", DRAFT, "Not recorded.",
            only="Mateo killed Gil, was not seen, and left Gil's things behind.", after="what-you-paid-for", need="Jessie's read, then building. The next two parts are only ideas (see the concepts)."),
        doc("the-page", "The Page", "mateo/ash-vale/what-she-said", "Once Gil is gone.", "Mateo", DRAFT, "Counted with What She Said.",
            only="The freed route, after the wedding.", after="four-men", take="7. Later: the page", need="Jessie's read, then building.",
            about="The last scene of What She Said. It plays later than the rest, so it has a chapter of its own here."),
    ]),
    dict(id="u-anyone", title="Anyone", chapters=[
        doc("feet-to-the-sea", "Feet to the Sea", "open/feet-to-the-sea", "Any day, any grave.", "Lisuna or Mateo", "A draft. The burying itself is in the game, with simpler words (see Himal).", "51 to record.",
            after="himal", need="Jessie's read of the lines."),
    ]),
]


def idea(id, title, file, about):
    return dict(id=id, title=title, kind="text", file=file, about=about, concept=True)


CONCEPTS = [
    dict(id="c-shape", title="The late story", chapters=[
        idea("c-late", "The Shape of the Late Story", "c-late-story", "Where the unwritten chapters go."),
        idea("c-herself", "Lisuna Losing Herself", "c-losing-herself", "How she can stop being who she was, who still sees her, and what cannot be undone."),
        idea("c-castile", "Route: With the Castilians", "c-route-castilians", "The worst she can become."),
        idea("c-people", "Route: With Her People", "c-route-her-people", "Lisuna helps drive them out."),
        idea("c-taking", "Mateo Goes to Take Lisuna", "c-taking-lisuna", "A big planned mission near the end."),
        idea("c-out", "Mateo's Road Out", "c-road-out", "The compliant man, and what it would take to stop being him."),
        idea("c-slope", "Somebody Up the Slope: Parts Two and Three", "c-up-the-slope", "What comes after Four Men."),
        idea("c-heir", "The Heir by Lisuna", "c-heir-of-lisuna", "A child who has to find out who their mother was."),
    ]),
    dict(id="c-pale", title="The Pale and the caves", chapters=[
        idea("c-calling", "Where the Pale Come Home From", "c-the-calling", "The one rule that ties the caves, the names and the hungry together."),
        idea("c-cave", "The Cave: Draft Lines", "c-cave-lines", "A first draft of what is said in and around the cave."),
        idea("c-children", "Castilian Men and the Children of the Pale", "c-pale-children", "What some of the men see when they look at a Pale woman."),
    ]),
    dict(id="c-others", title="People", chapters=[
        idea("c-name", "The Weight of a Name: Later Scenes", "c-name-later", "The present answers the past."),
        idea("c-diego-hand", "Diego", "c-diego", "His hand, and his father."),
        idea("c-peoples", "The Other Peoples", "c-other-peoples", "Settlers, enslaved people, and the three mainland peoples."),
    ]),
    dict(id="c-questions", title="Open questions", chapters=[
        idea("c-open", "Questions Only Jessie Can Answer", "c-open-questions", "Collected from every script and note."),
    ]),
]

# The choices that move the most story. id = the chapter where the choice is made; then what it decides and where it is felt.
CROSSROADS = [
    ("before-you-sail", "“Do you own slaves?”", "Whether Hesa and Tavi are held or free. Everything about the sisters follows from it.",
     ["the-sisters", "the-sisters-free-on-paper", "two-women", "what-she-said", "two-steps-out"]),
    ("follow-aulinai", "Break the bread, tap twice, or say her name", "What Aulinai gives back, and what Lisuna can tell her mother.", ["a-light-to-come-home-to", "the-last-line"]),
    ("a-light-to-come-home-to", "The lamp, and what she tells her mother", "Whether the village is ready when Mateo lands.", ["first-contact"]),
    ("follow-the-bare-prints", "Keep Oren's secret, or tell Dara", "Which second evening and which third sunrise she gets.", ["the-ferry-knot", "the-long-way", "the-treeline", "the-third-morning"]),
    ("the-sisters", "Walk away, stay, follow or step in", "Who trusts her later, and who has seen her face.", ["trade", "trade-landing", "two-steps-out"]),
    ("trade", "Who gets what she traded for", "Her standing with her own people, and with Diego.", ["the-third-morning", "trade-landing"]),
    ("the-hunt", "What she kills, and what she does with it", "How far she drifts from herself.", ["bite-night", "c-herself"]),
    ("the-first-encounter", "Which of them the Pale One gets", "Whether Mateo owes her his life.", ["where-have-you-been", "c-castile"]),
    ("what-we-came-for", "What the company came for", "Peace, or the Dark Path.", ["the-door", "dark-path"]),
    ("two-women", "Hold the sisters, free them, or send them home", "Which of the sisters' scenes are left.", ["sisters-in-camp", "table-of-their-own", "two-steps-out"]),
    ("the-margin", "What goes into the Book, and who may read it", "Whose account of the island survives.", ["the-hunger", "the-ship"]),
    ("the-tree-line", "Bargain with the Pale, or don't", "What the valley thinks he is.", ["endings"]),
    ("two-steps-out", "Carry Tavi out, or leave them", "Whether Tavi lives.", ["the-days-after"]),
    ("what-you-paid-for", "Help Gil, refuse him, or kill him", "Tavi's life with her family, and Mateo's own.", ["four-men", "the-page", "c-out"]),
]

# Who is in it. (name, who they are). The page of the first chapter they speak in is filled in by the builder.
CAST = [
    ("Lisuna's house and the people of her days", [
        ("Lisuna Reed", "18 on the first night. The player, until the third day is over."),
        ("Aulinai", "19. Her friend, missing for months, who comes back as one of the Pale."),
        ("Ralena Reed", "50. Her mother, keeper of names. In Mateo's chapters she is called Mira Vale."),
        ("Avela", "Her father. Killed on the strand before she was born."),
        ("The twins", "Her brother and sister, taken at twelve, before she was born."),
    ]),
    ("The valley", [
        ("Willa Reed", "74. Keeper of the Hearth House. She holds the rules of the door."),
        ("Ivo Reed", "32. Watches the night paths, and knows people by their feet."),
        ("Toma Fen", "32. Potter, with his father's glaze."),
        ("Nessa Clay", "32. Hide maker. Keeps other people's secrets."),
        ("Lina Fen", "81. Healer."),
        ("Amara Vale", "32. Host. She always lays one place too many."),
        ("Soren Moss", "86. The oldest voice, and the one who judges."),
        ("Dara Wren", "32. The witness. She only swears to what she saw. Asha's partner."),
        ("Oren Clay", "32. Carrier and goatherd. He is feeding a dead man he loves."),
        ("Mira Vale", "50. Keeper of names. In Lisuna's chapters she is Ralena, her mother."),
        ("Tobin Moss", "32. Roofer. Hiding his sister."),
        ("Asha Wren", "32. Singer and weaver."),
        ("Kellan Fen", "78. Counts the living and the dead, and keeps two counts."),
        ("Bram Vale", "50. Knows every road."),
        ("Linnet Moss", "27. Tobin's sister, whom nobody is supposed to know about."),
    ]),
    ("The company", [
        ("Mateo Arnal", "23. A thief with a dead man's name: Don Álvaro de Lerma."),
        ("Gil", "36. He knows the name, and what it is worth."),
        ("Fray Tomás", "45. The friar, who keeps the Book."),
        ("Battista", "42. Money, cargo and lists."),
        ("Inés", "31. Runs the stores, and most other things."),
        ("Arkaitz", "35. Soldier."),
        ("Samuel", "46. Physician, looking for a cure."),
        ("Diego", "52. Fisherman and boatman. His father was left on this island."),
    ]),
    ("The sisters", [
        ("Hesa", "24. Written down as Juana. Taken from this island at ten."),
        ("Tavi", "21. Written down as Ana. Taken at seven."),
    ]),
    ("The Pale", [
        ("Oswin Reed", "The ferryman. Dara's brother."),
        ("Sela Reed", "Willa's sister. Dead. Something outside uses her voice."),
        ("Elin Vale", "Amara's mother."),
        ("Corran Fen", "Toma's father."),
        ("Wenna Moss", "Mother of Tobin and Linnet."),
        ("Ruuvatan", "The first of them. He was Íñigo de Varela."),
    ]),
    ("The heir's time", [
        ("Don Gonzalo Pineda", "The landowner who wants the laurel woods."),
        ("Beatriz Pineda", "His daughter."),
        ("Rodrigo and Leonor Alcaraz", "The alcalde, and the keeper of the book of debts."),
        ("Tomé and Senara Fen", "Two sides of one family's shelf, in Tavikeila."),
        ("Juan Moss", "A chair-maker of both hearths, whom Beatriz wants to marry."),
        ("Hernán and Catalina Ortiz", "The hunter, and the midwife."),
        ("Andrés Mena", "The notary, who writes what a child is."),
        ("Ana Vale", "A mother in Tavikeila."),
        ("Antón Gbakadi", "Tálowe, freed. He drums for the Rosary."),
        ("Lambikor", "Taken off a ship of free men, and held at the mill."),
    ]),
    ("The second ship (unfinished)", [
        ("Ndambi", "24. Ndasaro. Written down as Catalina."),
        ("Yusuf", "31. From Granada. Written down as Miguel."),
        ("Nuño", "49. A farrier who knew the real Don Álvaro."),
        ("Cosme", "The ship's master."),
    ]),
]

LEFT_OUT = [
    ("Production pages", "Storyboards, camera references, ElevenLabs sheets, Keilan spelling tables, sounded-out Castilian and building notes stay in each script's own folder in docs/scripts."),
    ("Everyday talk", "Greetings, work chatter, shop talk and system messages that any neighbour can say. They are in the code, not in the story."),
    ("Love, charm and favours", "The lines of the courting and favour systems, which any of the people can have. They repeat by design and belong to a system, not to a chapter."),
    ("What was cut", "The two old marriage branches with Hesa and Tavi (cut 22 December), and the cave's visions, car chase and coins (cut 23 December)."),
    ("Older drafts", "The first Dark Path introductions and the old opening reels, replaced by the chapters in this book."),
    ("One secret", "Something about Tavi that nobody in the story knows. It is in section 14 of the Two Steps Out script and is kept out of here on purpose, because actors may read this."),
]
