# Water and wild food in Lisuna's open days (055zzzzu, HH.waterFood16)

Jessie approved it on 22 Dec 2026, as "Days 4": "she gets thirsty and drinks at the spring. She can gather wild food or
steal from the shore party, and day two's evening gets a meal."

The day-two supper already existed when this was built: 055zzzy (her hunting) tells it on the third morning ("Last night
Mother skinned the goat…", or "Supper was gofio and water and nothing in it"). So nothing here adds a second meal. The
wild food and the stolen biscuit go into that supper.

## What it does

| Part | In the game |
| --- | --- |
| Thirst | Litres short, in her open-day save (`prep16.body16.water`, optional; old saves start at 0.35 L because she went out before breakfast). Runs on the game clock: 0.042 L per MET per game hour, times a heat factor from the WEB16 cell she stands in (+5% per °C over 20). Waiting and sleep cost 0.055 and 0.035 L per hour. |
| Stages | thirsty above 0.5 L; parched above 1 L (stamina ceiling 85%, refill 85%, breath and sway 1.2× heavier in first person); dry above 2 L (ceiling 65%, refill 60%, 1.5×). Her thought at each worse stage says where water is. |
| The spring | Y within 2.4 m of the spring (`L.spring`). She kneels: the first-person view goes down to the water and comes back. She scoops (water-hand.mp3) until she has had enough, 1.4–5.5 s. Not while the Castilian water party is within 24 m of the spring. |
| Meals | Gofio with water at the quern −0.35 L, Oren's milk −0.45, limpets −0.05, the morning bread −0.35, supper −0.6. |
| Ralena | Lisuna at the quern more than 1 L short: "Ela ithe, kivo." (Drink water, child.) Mother holds out the water jar before anything else. |
| Fern root | Y at bracken from the field (036 floraPlan119, within 260 m of the houses): she digs about 4 s (step-mud.mp3), gathering METs. Raw it is not food; she carries up to three roots home. |
| Dates | Y at a young palm (picks) or under a tall palm (the fallen ones), only in the game's spring and summer. She eats a handful there (70 kcal) and keeps one for home. Out of season the bunches are green and hard. |
| Each plant | gives once a day. |
| The biscuit | The water party's bundle (055zzzt "One hand free") now holds a ship's biscuit. Very hungry (empty or weak), she eats it on the way: 330 kcal, and 0.2 L thirstier because it is so dry. Otherwise she takes it home. |
| The supper (third morning) | Fern root: "Mother roasted the fern root in the embers and pounded it into the last of the barley. It was black and bitter. Nobody left any." (replaces the empty supper; with meat, it is kept for the morning), 110 kcal a root. Dates: Tobin eats them and lines the stones up. The biscuit: Mother breaks it into the pot and says nothing until it is empty. "Don't bring their bread into this house again." 200 kcal. |

## Research

### Water
- **[S]** EFSA sets the adequate intake of total water for women, and for girls from 14 years old (treated as adults), at
  2.0 L a day, for moderate temperatures and moderate activity; 20–30% of it comes from food. The US IOM gives 2.3 L a day
  for girls 14–18. ([EFSA via the EU knowledge gateway](https://knowledge4policy.ec.europa.eu/health-promotion-knowledge-gateway/defining-water-recommendations-3_en);
  [comparison table, PMC4473081](https://pmc.ncbi.nlm.nih.gov/articles/PMC4473081))
- **[S]** Thirst starts with fluid losses of about 1–2% of body mass, driven by a 1–2% rise in plasma osmolality; it is
  less sensitive during exercise. ([PMC6893511](https://pmc.ncbi.nlm.nih.gov/articles/PMC6893511/); [PMC7551505](https://pmc.ncbi.nlm.nih.gov/articles/PMC7551505))
- **[S]** Hypohydration of 2% body mass or more impairs endurance performance, most clearly in the heat and when little
  or no fluid is drunk; field studies with free drinking are mixed. ([Sports Med 2019](https://link.springer.com/article/10.1007/s40279-019-01188-5);
  [Fluid balance and endurance, PubMed 12834575](https://pubmed.ncbi.nlm.nih.gov/12834575/))
- **[S]** Before wells and galleries, springs and rain were the islands' water, and where the springs were decided where
  people lived and herded. ([ULL, Agua y vida](https://www.ull.es/eventos/agua-y-vida/el-agua-como-don-de-la-naturaleza/))
- **[G]** Her 50 kg (docs/LISUNA.md, 055zzzx) puts thirst at 0.5 L, the endurance loss at 1 L and the dry stage at 2 L.
  The loss rate per MET and the heat factor are game numbers fitted to those sources: about 1.3 L a day at rest and
  about 0.4 L an hour running.

### Wild food
- **[S]** In hungry years the islanders ate fern-root (*Pteridium aquilinum*) bread and gofio, roasted and ground; it was
  poor food (docs/BODY-SHAPE.md §6, with ULL, RAE and ULPGC links).
- **[S]** Bracken rhizomes carry ptaquiloside (highest in the rhizome and young fronds) and thiaminase; cooking destroys
  the thiaminase; traditional preparation (boiling, ash) is used where the starch is eaten. Raw rhizome is advised
  against. ([MSD Veterinary Manual](https://www.msdvetmanual.com/toxicology/bracken-fern-and-other-fern-poisoning/bracken-fern-and-other-fern-poisoning-in-animals);
  [PMC8379286](https://pmc.ncbi.nlm.nih.gov/articles/PMC8379286); [PMC12899388](https://pmc.ncbi.nlm.nih.gov/articles/PMC12899388))
- **[S]** *Phoenix canariensis* flowers February to April; its fruit ripens and is gathered in May–June. The fruit is
  2.5–9 cm, yellow-orange turning reddish brown, with one very hard seed and a little sweet pulp.
  ([MITECO genetic resources sheet](https://www.miteco.gob.es/es/biodiversidad/temas/recursos-geneticos/mfr_Phoenix%20canariensis_caract_MFR_tcm30-139474.pdf))
- **[G]** The game's spring and summer stand for the months around May–June. Each date season gives a handful a palm a
  day; 70 kcal a handful, 110 kcal a roasted root, three roots a load.

### The biscuit
- **[S]** Biscuit (bizcocho) was the main item of ship's stores, with salted meat or fish, cheese, wine and water; a
  daily ration of biscuit was promised to sailors. Medieval Castilian law required masters to stock it.
  ([Universidad de Sevilla, HID](https://revistascientificas.us.es/index.php/HID/article/download/4166/3614);
  [INAH, Historias](https://revistas.inah.gob.mx/index.php/historias/article/download/13815/14911/27644);
  [Medievalistas](https://medievalistas.es/wp-content/uploads/attachments/00146.pdf))
- **[G]** One piece a hand across, about 330 kcal; so dry it costs 0.2 L of water to get down.

## Gaps
- No source found that the islanders ate Canary palm dates, or for how much a palm gives.
- No source for the energy in a fern root, or for whether roasting removes ptaquiloside.
- No source for the 1490s weight of a biscuit ration.
- Sweat rates for a 50 kg girl doing herding work in island heat: the per-MET rate is a game number.

## Hooks (no parallel systems)
- 055zzzx (her body): `body16.water`; `meal`, `pass` and `offer('ralena')` are wrapped for water.
- 055zzzp (open days): starts it with the body and the water party, calls `drain` after the body tick, and `tick` after
  the hunt (it returns while she kneels).
- 055zzzzr (first-person body): the lens goes down while she kneels; thirst weighs on her breath and sway.
- 055zzzt (water party): "Take a ship's biscuit" in the bundle.
- 055zzzy (the supper): `supper` is wrapped to add what she brought home.
- WEB16: the season (dates) and the cell temperature (sweat).

## Tests
- `ISLAND_SEED=905357006 PART=drink node tests/lisuna-cinema-play.cjs`. Results are in docs/HANDOFF-LIVE.md.
