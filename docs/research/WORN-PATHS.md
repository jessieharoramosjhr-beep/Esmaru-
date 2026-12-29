# How feet wear a path (for the way from Lisuna's rock to her house)

29 Dec 2026, work sheet 73. Jessie: "Make sure that the path is realistic too. Like it shouldn't just like go uphill and like have her defying physics. [...] she wouldn't just be able to walk up. She would have to climb and I don't know.
I feel like a path wouldn't really be like that."

**[S]** sourced, **[G]** a game inference. The papers themselves could not be opened from the work machine (their hosts are outside its network); what is tagged [S] here was read in the search summaries of the pages linked, not in the full text.

## What was found
- **[S]** Walking costs least on the level and more the steeper it gets. The authors put the best gradients for mountain paths at about 0.20 to 0.30, measured on ten people on a tilted treadmill, slopes from -0.45 to +0.45.
  Minetti and others, *Energy cost of walking and running at extreme uphill and downhill slopes*, J Appl Physiol 93:1039 (2002). [Record](https://air.unimi.it/handle/2434/14705)
- **[S]** Past a critical slope people stop going straight ahead and take the hill at an angle; turning back towards where they were going makes zigzags. Llobera and Sluckin, *Journal of Theoretical Biology* (2007).
  [University of Washington](https://www.washington.edu/news/2008/02/21/zigzag-not-the-shortest-route-but-often-the-most-efficient/)
- **[S]** For walkers that critical slope is at about 25 %, up and down. [Internet Archaeology 36](https://intarch.ac.uk/journal/issue36/5/5-1-3.html)
- **[S]** In the Canaries the old herding ways from the sea to the heights stayed in use after the conquest; the newcomers used the ways they learnt from the islanders. [elDiario.es](https://www.eldiario.es/1_c88780)
- **Gap:** no source was found that says how the islanders' own paths took a slope (bends, steps, width). Claudio Moreno Medina's work on the old ways of Gran Canaria is the place to look
  ([ULPGC](https://accedacris.ulpgc.es/handle/10553/58707?locale=en)).

## What the game does with it
- **[G]** `HH.herShore16.worn` (055zzzzzzzm) searches the island for the way that costs a walker least, there and back, over the ground as it is drawn: a metre at slope g costs 1 + 20.8 g² - 23.5 g⁴ of a level one, written after Minetti's
  walking curve from memory (the numbers were not checked against the paper; they put the best slope for gaining height at 0.22, inside the range above). Over 0.3 it costs much more: she is barefoot, and people carry water, fish and children here.
- **[G]** Turning costs a little, so it bends where a person would and does not wriggle. Feet keep half a step from a trunk, a wall or an edge.
- Measured on 12 islands. Before: each had a stretch over 30 degrees; the worst climbed 8.9 m within 8 m of path. After: 18 to 28 degrees at the steepest 3 m, at most 2.7 m within 8 m.
- Test: `tests/her-shore.cjs` (never steeper than 31 degrees over 3 m, never more than 3.3 m up within 8 m).
