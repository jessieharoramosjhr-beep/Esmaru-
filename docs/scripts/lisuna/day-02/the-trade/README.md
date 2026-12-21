# The Trade

[Dialogue sheet](dialogue.md) · [Design reference: Castilian trade and Keilan sharing](../../../../reference/trade-ui-codex.png) ·
[The Sisters, which this follows](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts/lisuna/day-02/the-sisters) ·
[Losing herself: why a sale counts](../../../../plans/LISUNA-UNRAVELING.md) · [Hunting handoff](../../../../LISUNA-OPEN-HANDOFF.md)

![Castilian trade and Keilan sharing, the proposed screens](../../../../reference/trade-ui-codex.png)

[Playable scene: the trade screens](../../../../../source/main/055zzzzd-trade.js) · [The hunt that brings the kill](../../../../../source/main/055zzzy-open-hunt.js) ·
[What it does to her](../../../../../source/main/055zzzzc-unravel.js) · [The sisters in the woods](../../../../../source/main/055zzzm-sisters-wood.js) ·
Controller test: `PART=unravel` in [tests/lisuna-cinema-play.cjs](../../../../../tests/lisuna-cinema-play.cjs) · Gallery: `qa/lisuna-cinema/trade-*.png`

Day 2, her own time. Lisuna has killed a goat on the high slope and carries it down. Three doors are open, and only one is
her own people's way:
- **Home.** Her mother and Willa cut a kill for the hearths.
- **Dara's hearth.** A Keilan barter that goes around them.
- **The Castilians' landing.** A man with coins does not care whose island it is.

The island is not hers to sell (Jessie, 21 Dec: "animals in nature is not property"). Any sale counts against her,
whoever buys. Sharing is their own system, and it does not.

**Why the landing is the hardest door.** The crew keep Hesa and Tavi at the watch beside the landing (The Sisters,
`site.watch`, "They keep them by the watch"). Selling there means selling food to the men who hold them, in front of
them. After the woods Tavi is not happy with Lisuna; if Lisuna grabbed Hesa, Tavi hates her:
- Lisuna called them stupid foreigners.
- She pulled Hesa by the arm and nearly got them beaten.
- Now she walks up free, sells the men a goat and walks away with their coins.

Only Tavi ever returns to her people and meets Ralena (the sisters' brief, locked outcome). Whatever Tavi sees here
goes home with her one day.

## 1. Carrying it down

| Beat | What the player can do |
|---|---|
| T01 | Carry the kill down. The hint names what Y would do at each door: give it to Mother, trade it to Dara, trade it to the Castilians. Any door, or none. |

## 2. Branch A: home

| Beat | What the player can do |
|---|---|
| T06 | Keilan sharing. Give it to the hearth for no payment, or ask for supplies (the hunter's right in their own system, a debt to the house). Or leave. |
| T06b | Giving or asking pulls her back a little, if something is already pulling at her. |

## 3. Branch B: Dara's hearth

| Beat | What the player can do |
|---|---|
| T05 | The same goat buys a coil of her good cord. Dara does not haggle. Asking for more gets a flat no. |
| T05b | Dara keeps the goat. On the third morning she brings milk "for the goat", and Mother learns it never reached the flat stone. |

## 4. Branch C: the landing

| Beat | What the player can do |
|---|---|
| T02 | Diego looks up from the crates. The Castilian trade opens: choose how many bundles (‹ ›), coin or goods. |
| T03 | Make an offer, counter, or leave. He gives a little once, maybe twice. Push a third time and he waves her off, and that kill will not sell to him. |
| T04 | Coin (each with their king on it), or a small knife for two bundles or more. Keep a bundle back and carry the rest home. |

Who is at the watch depends on what happened in the woods. Read it from `story.wood` (the sisters' ledger), never from
a new flag:

**C1. She hasn't met them yet, or walked past** (`terminalReason` none, `walked-past`, `passed`, `day-ended`,
`skipped`).
- Two girls in servant clothes carry water behind the crates; one leans on a barrel, sick. Neither looks up.
- If Lisuna says anything at all, Hesa's head turns at the Keilan. Nothing more. The woods come later.

**C2. She listened** (Tavi remembers `listened`, never `danger`). Tavi told her to go, and she went.
- Tavi sees the goat on her shoulders and gives one small shake of the head: not here.
- Hesa looks at the goat, not at her.
- The trade runs as normal.
- If Lisuna walks toward them, Tavi hisses "¿Estás loca? Vete." She is afraid, not angry.

**C3. She grabbed Hesa** (Tavi remembers `danger`). Tavi hates her.
- Tavi is carrying water past the crates when Diego asks his price. She speaks to him without being asked: "Esa carne
  lleva días al sol, señor." She risks a slap for it, only to send Lisuna away.
- Diego: "¿Y a ti quién te ha preguntado?" It is the woods' "No te he preguntado a ti" again. He sniffs the meat all
  the same.
- His first offer drops by a bundle, and he will not be pushed: one counter and he waves her off.
- Lisuna catches *carne* and the look, not the rest. Thought: "The one who hit me. She wants me gone from here more
  than he does."
- If Hesa looks at Lisuna, Tavi turns her away by the sleeve: "No la mires. Por ella casi nos matan."

**C4. The crew saw her with them, and Tavi denied her** (Tavi remembers `denied`).
- The crewman from the clearing is at the watch. He knows her face: "Tú. Te vi en el bosque, con estas."
- He turns to Tavi: "¿Y dices que no la conoces?" Tavi answers "No, señor", too quickly, again.
- If Lisuna says one Keilan word to the sisters here, Tavi's lie is caught, and Tavi pays for it later, out of sight.
  No spectacle; the next time Lisuna sees her, she moves stiffly.
- If Lisuna only trades and goes, the lie holds.

**C5. She followed them and found the watch** (`holding` true). Lisuna knows before she arrives.
- Thought on the way down: "They keep them by the watch. Twenty steps from where he counts his coins."
- Tavi is as in C2 or C3, by what she remembers.

**C6. She left them** (`FLED_MISSED`; Tavi remembers "The girl left us on the path"). The sisters ran.
- The crew are short-tempered, and the watch is empty.
- Diego puts a coin on the crate: "¿Has visto a dos muchachas? Vestidas como nosotros. Hay moneda para quien las
  encuentre."
- Lisuna can shake her head, say nothing, or point to the trees.
- Pointing sells people. It is the worst sale on the island (proposal: weighs like a betrayal; Jessie to decide).

**C7. The woods went wrong** (`FAILED`: she fought the crew and was killed or taken). There is no trade; this branch
does not exist.

## 5. The third morning

| Beat | What the player can do |
|---|---|
| T07 | Dara's milk "for the goat" tells Mother. Ivo saw her at the landing: "The island isn't ours to sell, kivo." |
| T07b | Breakfast already recalls the sisters (055zzzm). A sale at the landing after the woods adds a private thought: she saw them there, and she sold anyway. |

## Memory

Each person remembers only what they saw, and keeps it on their own ledger (`remember68`, the sisters' `w.memories` keyed
by each woman):

| Who | When | What they keep |
|---|---|---|
| Tavi | C2, sold | "She came with a goat and did not look at us. Good." |
| Tavi | C3, sold | "She sold them food. The men who beat us ate it." |
| Tavi | C4, kept quiet | "She held her tongue. Once." |
| Tavi | C4, spoke | "She spoke to us in front of him. I paid for her." |
| Hesa | C2 to C5 | "The girl from the tree came to the landing. Tavi would not let me look." |
| Diego | a refused haggle | Does not buy that kill again (`k.refused16`, built). |
| Ralena | third morning | What Ivo and Dara tell her (built). |

What Tavi keeps is a deferred field, like the sisters' outcome. It waits for the day she meets Ralena; this scene invents
no outcome.

## Staging
- **The trader.** Diego stands at the landing in daylight, turned toward her, and talks while the trade is open (built).
- **The two moods.** The Castilian trade is a price; the Keilan barter is a gift between hearths. His coins are counted
  without looking at her; Dara's cord is handed over at the door.
- **The sisters.** They stay in the back of the shot, never framed for pity. Their posture carries it, as in the woods.
- **Failure moves on.** A refused trade leaves her with the goat on her shoulders. She can still take it home.
- **What it does to her.** Any sale adds to the 600, darkens the eye's animals and is told at the supper (built).

## Built, and not yet
- **Built:**
  - the three doors and their screens;
  - the haggling and refusal;
  - partial bundles, coin, the knife and the cord;
  - asking for supplies;
  - Diego at the landing;
  - the supper lines.
- **Not built** (waits for Jessie's read of this script):
  - the C1 to C6 landing branches;
  - the sisters standing at the watch during the trade;
  - the new memories;
  - the over-the-shoulder trade camera from the design.
- **Keilan lines.** Every Keilan line needs Jessie and `tools/keilan/check.cjs` before recording, so they are marked
  "Keilan pending", except the phrases already checked.
- **Castilian lines.** Need a native read.

Bring this folder to the `script` branch story library (`docs/scripts/lisuna/day-02/`) once Jessie has reviewed it, as
its README asks.
