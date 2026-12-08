# Hesa and Tavi: the two sisters on the boat

Jessie's requests (8 Dec 2026), in order:

- Two enslaved women on the landing boat: freed by the founder in First Light, slaves and/or "wives" on the Dark Path.
- They are sisters, 24 and 21, enslaved since childhood. They speak their own tongue and a little Castilian, and dress as Castilians.
- "Do what you think has the best hook."
- The Keilan should recognise them as cousins who went missing.
- Reactions, gameplay and story should depend on whether they are enslaved, married to the player, or freed.

The code is `source/main/055l-two-women.js`.

## Who they are, and why

**Hesa (24, baptised Juana) and Tavi (21, baptised Ana).** They are granddaughters of Soren Moss, the pathfinder, and cousins of Tobin Moss.

- **How they were taken:** A ship out of Lanzarote took them from this island's goat cliffs fourteen summers ago. That was before the raid that took the eleven, which the Keilan tell you about at first contact.
- **Where they grew up:** In the lord's kitchen on Lanzarote, with other island captives. Then they were sold on to Seville.
- **Why they are on the boat:** The founder bought them in Seville as interpreters ("islanders") without knowing which island they were from. They realise it's home the first time they hear the Keilan speak.

### Why from this island, not another

First I made them from another island (Gran Canaria) whose tongue is a cousin of Keilan. Then Jessie asked for the Keilan to recognise them as cousins. That only works if the families were in contact. The evidence says they weren't:

- A 2023 genome study of the islands' first peoples found almost no gene flow between islands, and isolation until European ships arrived in the 14th century.
- Popular and museum accounts hold that the islanders had no boats.

So cousins across islands isn't believable. Cousins taken from this island's own coast and brought back by strangers fits the history exactly:

- **Raids on the unconquered islands were routine.** Captures of Gran Canaria's people appear in the earliest sources, from 1402. Raids sailed from Lanzarote and Fuerteventura under their lords.
- **Captives were brought back as interpreters.** Béthencourt's 1402 expedition to Lanzarote arrived with two islander interpreters, Alfonso and Isabel.
- **The first-contact scene already speaks of raids.** The game's first contact (055h) says ships have come before. This is an earlier one.

## Their language and dress

| Brief | How it fits |
|---|---|
| Their own tongue | Keilan, but a child's Keilan, rusty after fourteen years. "We spoke our own tongue at night so we would not lose it. I lost some anyway." It comes back after two days among their own people. |
| A little Castilian | They grew up in a kitchen among island captives, so they have only "a kitchen's Castilian". |
| Castilian dress | Fourteen years as servants in Castilian households. They wear the settlers' clothes, and they have the islanders' looks (055k). |
| Baptised Juana and Ana | Pope Eugene IV's bulls *Creator omnium* (Dec 1434) and *Sicut dudum* (Jan 1435) ordered baptised Canary islanders freed within fifteen days, on pain of excommunication. The lords of Lanzarote ignored them. Fray Tomás knows the bulls. |
| Their names | Hesa and Tavi come from the game's island-name list (030 `ST115_ISLAND_NAMES`), because the Keilan language is the game's own. |

## How the story branches

The state lives in their `society72.enslaved` records, so the game's existing systems for held and freed people apply.

### Freed (First Light start, or freed later)

- **Their first scene:** "We will talk for you, for wages. We will not lie for you." Battista sneers at the notary's paper.
- **Teaching:** three Keilan words a day, four once you're married.
- **Interpreting:** after two days, they interpret when they stand near you and the person you're talking to (052 `bridge`).
- **The reunion** (Tobin or Soren Moss sees them). "Grandfather has set two bowls at the treeline every winter since." You answer:
  - "They are free. Their home is wherever they choose." Originals +6. They eat at their grandfather's fire every night and still work for wages.
  - "They work off their passage first." Originals −3, and the sisters' trust drops. "We owe you work. Not our lives."
  - "I did not know. I swear it." Originals +3. "Then the sea did it."

### Held (Dark Path start)

- **No teaching.** "Make her speak to the islanders for you today" works for one day. She loses trust, you lose −1 Originals, and she says "I will say your words. I cannot make them mean anything."
- **Fray Tomás and the bull** (after two days):
  - "Write the letters." Both freed, Fray's trust goes up.
  - "The bull is for the lords of Lanzarote." Fray withholds the sacrament.
  - Walk away.
- **The family:** "You bring them home in a stranger's dress and call them yours?" You answer:
  - "They are mine." Originals −6 (−10 if you called one your wife). Their family will come for them.
  - "Then take them home." Both freed and gone to their family. Originals +6, settlers −2.
  - Walk away. Their family will come for them.
- **While they're held** after the family knows, the Originals' standing drains by 1 a day, up to 8.
- **The night rescue,** two nights later:
  - With no taken house, the family takes them home. The settlers call it theft.
  - With a taken house, the door holds. Two bowls of barley are left on the step, Originals −2, and the family tries again two nights later.

### "Wife" while held

- **The choice:** "You are my wife. Act like it." ("maid" for a woman steward.) It costs trust and is remembered.
- **What she says:** "Your paper says I am yours. It does not say I am anything else."
- **What changes:** Every later reaction is harsher, including the family's −10 instead of −6.

### Married for love

- **When:** She must be free, trust you (friendship 40 or more), and it must be at least four days after landing.
- **She answers for herself.** "Fourteen years nobody asked me anything. Now you ask me this." Before the reunion she asks for the friar, and her people too if they are ever found. After it, "before your friar, and before my grandfather's fire. Both, or neither."
- **Reactions:**
  - Originals +6, and the Moss hearth sets a bowl for you.
  - Fray: "She said yes in her own voice."
  - Battista and prejudiced settlers turn on you a little.
- **Uses the game's family system** (`FAM.partner`).

### Married as a bargain (Dark Path)

- **The offer:** "Marry me, and I will write your sister's letter of freedom." She accepts for her sister. Fray Tomás won't marry a man to a woman he owns, so both letters are written first and both sisters are free.
- **Her trust drops:** "It is done. Tavi is free. Do not ask me to be glad."
- **To the Keilan it is "a price, not a marriage":** Originals −3.
- **Children wait on her trust,** the same rule as the existing forced wives (`st116FamilyGate`).

None of these branches has sexual content, and none implies consent where there is none.

## Sources

- Isolation of the islands' first peoples (2023 ancient-genome study, Nature Communications): https://www.nature.com/articles/s41467-023-40198-w.pdf
- Origin of the islands' first peoples and the absence of boats (University of Edinburgh, 2017): https://www.ed.ac.uk/biomedical-sciences/news/archives/2017/study-reveals-origin-canary-island-aboriginals
- Gran Canaria 1402–1478, captures routine from the earliest sources: https://mdc.ulpgc.es/files/original/9510709a84238399cd5a13488a55404324745a11.pdf
- Raids sailing from Lanzarote and Fuerteventura under their lords: https://www.sociedadesprecapitalistas.fahce.unlp.edu.ar/article/view/SPe096/22703
- Enslaved Canary islanders in Valencia and Seville, 1450–1530: https://heiup.uni-heidelberg.de/catalog/view/355/492/82308
- Seville and Lisbon as the peninsula's main slave markets: https://revistas.um.es/medievalismo/article/download/50751/48751/216541
- Sicut dudum and Creator omnium: https://en.wikipedia.org/wiki/Sicut_dudum and https://en.wikipedia.org/wiki/Creator_Omnium
- *Le Canarien* and Béthencourt's islander interpreters: https://archive.org/details/canarianorbookof00inbont and https://en.wikipedia.org/wiki/Jean_de_B%C3%A9thencourt
- Cartas de alhorría in Seville: https://revistas.usc.gal/index.php/ohm/article/view/8741/13090
- Siete Partidas, Partida IV, Title V, "Slave Marriages": https://muse.jhu.edu/book/21374
