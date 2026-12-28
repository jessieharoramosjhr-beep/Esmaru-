# The controller: how other games lay it out, and what Esmaru should do

[S] Current direction for gameplay is first person. Keep scenes free to frame both actors. Use a small compass and a destination. Omit the ground arrows. The former perspective toggle and route guide references below are historical. See [the handoff](ISLAND-1495.md) for build status.

Jessie, 16 Dec: "research other games and how we could best rearrange our controllers to make it easy to control".
Claims are tagged **[S]** (a source is linked) or **[G]** (game inference, or common knowledge not checked against a
source). Button names are Xbox (A B X Y, LB RB, LT RT, L3 R3); PlayStation is Cross Circle Square Triangle.

## Current layout · BODYPAD16
Jessie turned down copying RDR2 or any other game ("let's do our own thing that's new and different and easy"). The
approved design (16 Dec) maps the pad onto Álvaro's body, so it is learned once by your own hands. It is the only
layout: the old one was retired, and everything it reached has a new button (`docs/plans/BODY-CONTROLS.md`, "Where
everything went").

| Button | Body | Walking | Fighting |
|---|---|---|---|
| RT | right hand | Strike or use; hold to keep working. Carrying: throw. Bow: loose. Lit torch: set alight | Strike; hold: strong |
| LT | left hand | Focus or lock on; bow: draw; lit torch: raise it | Guard (perfect block on timing) |
| LB / RB | shoulders | Step left or right. Both step back. With the wheel open, cycle gear. | Same |
| A | legs | Jump, vault; Creative flight: rise | Jump |
| X | foot | Kick; with the lasso: reel | Kick; hold: strong. With the shepherd’s pole: stab with its point; hold: strong stab (1.14.36) |
| B | low | Crouch, back, cancel | Break free, let go |
| Y | reach | Tap: the obvious action (YPICK16). Hold: every action | Grab; tap: throw; hold: choke |
| L3 / R3 | | Sprint / lock on, switch target | Same |
| L3 + R3 | the eyes | Eagle Eye in and out. In a fight it is what Battle Focus was: the world at a third, and with the bow drawn, rest on somebody or press RB to mark them. R3 held no longer does anything of its own | Same |
| D-pad up | back | Tap: holster. Hold to open the body wheel. Point with the right stick, cycle with LB or RB, then release Up to equip. | |
| D-pad right | mouth | Tap: Speak (rude). + X: kindly. Hold: whistle | Taunt; + X: calm it |
| D-pad left | satchel | Tap: satchel. Hold: crafting | |
| D-pad down | plans | Tap: Build Book. Hold: town and goals | |
| View | | Tap: map (in Lisuna's walks: the shots or her own eyes). Hold: clean view, which never hides speech, answers or the pause button. On a screen: tap with two fingers of one hand | |
| Menu | | The hub (map, satchel, needs, Build Book, Town View, clear display, camera, save, guide) | |

What we took from the research [G]: one meaning per button out of a fight and in it where possible (XAG 107), no chords
for the common actions (a hold instead of RB + X), a hold for "the bigger version" everywhere, and nothing that
commits a crime on the most-pressed button (A jumps, it never kicks).

## Current close combat

[S] Jessie requested running straight into a hit, a strike for each tap and the choice to stop. [G] On the body layout above, run barehanded on clear ground and press RT to drive through the shoulder or X to reap the leg. From the pin, tap RT for each punch or X to rise and kick. B backs off and clears waiting strikes. A Pale One can break the pin early if stamina runs out. The maximum is 1.65 seconds.

[G] Use LT to guard. A last-moment LB or RB sidestep against a clear frontal hit produces a short pulse with vibration enabled. Answer with RT within 720 ms. The player chooses whether to take it. A missed heavy leaves the guard open, and an emergency step costs 26 stamina. See FIRST-ENCOUNTER.md and the Gameplay and Controller Brief.

<details>
<summary>Earlier mapping and design research</summary>

## 1. Retired controls · research history only
From `007 rdGuideWalk` / `rdGuideFight` and the pad code (`padWalkRD`):

| Button | Walking | Fighting |
|---|---|---|
| A | Kick ("A never jumps") | Kick |
| B | Crouch toggle; also let go, cancel, back | Break free (mash), let go |
| X | Punch; work the ground or tree (hold) | Punch / strike; twice: disarm |
| Y | **Interact** with what is shown | Grab; tap again throw; hold choke |
| LB | Jump / vault | Step aside |
| RB | Strong modifier (hold, with X or A) | Strong modifier |
| LT | Focus / lock on / bow draw; on objects: choose an action with the face buttons | Lock on |
| RT | Block; loose an arrow; throw the person you carry | Block |
| L3 | Sprint | |
| R3 | Switch target / recentre | Switch target |
| D-pad | Up holster and wheel, Right Eagle Eye (hold: whistle), Left satchel, Down town | |
| View / Menu / touchpad | Guide / pause / map | |

## 2. What the big open-world games do

| Game | Interact | Jump | Sprint | Crouch | Light / heavy attack | Block / parry | Source |
|---|---|---|---|---|---|---|---|
| Red Dead Redemption 2 | **Y** (also mount, enter) | X [G] | A (hold / tap) | L3 [G] | RT fire (guns) | — | [S] [StrategyWiki](https://strategywiki.org/wiki/Red_Dead_Redemption_2/Controls), [ProGameGuides](https://progameguides.com/red-dead-redemption/red-dead-redemption-2-controls-xbox-and-playstation/), [Prima](https://primagames.com/tips/red-dead-redemption-2-controls) |
| Zelda: Breath of the Wild (Switch) | **A** (context action) | X | B | L3 [G] | Y attack | ZL target, shield [G] | [S] [GameWith](https://gamewith.net/zelda-botw/article/show/38874), [Shacknews TotK](https://shacknews.com/article/135460/zelda-totk-controls-switch) |
| Skyrim (Xbox 360) | **A** (activate) | Y | L3 [G] | L3 / R3 [G] | RT / LT hands | LT block [G] | [S] [UESP](https://en.uesp.net/wiki/Skyrim:Controls), [Fextralife](https://skyrim.wiki.fextralife.com/Controls) |
| The Witcher 3 | A (guides disagree) | — | A hold (one guide) | — | **X fast, Y strong** | LT parry (with senses) | [S] [Gamepressure](https://www.gamepressure.com/thewitcher3/xone-xsx-controls/z377c2), [official manual](https://cdn-l-thewitcher.cdprojektred.com/media/TW3/Pdf/Manuals/X1/The_Witcher_3_Wild_Hunt_Game_Manual_X1_EN.pdf) |
| Ghost of Tsushima | **R2** (contextual) | X [G] | — | — | Square light, Triangle heavy [G] | L1 [G] | [S] [HyperX guide](https://blog.hyperx.com/article/10583/ghost-of-tsushima-controls-guide) ("R2 to interact takes a bit of time" to get used to) |
| Kingdom Come: Deliverance (1) | **A** (use, talk, pick up) | — | — | — | — | — | [S] [MagicGameWorld](https://www.magicgameworld.com/kingdom-come-deliverance-xbox-one-controls/) |
| Kingdom Come: Deliverance 2 | not confirmed | B | L3 | — | — | — | [S] [Dot Esports](https://dotesports.com/kingdom-come/news/all-kingdom-come-deliverance-2-controls-pc-and-console-keybinds) |
| Valheim | A or X (guides disagree) | A or B | — | — | **RT attack** | **LT block** | [S] [BisectHosting](https://bisecthosting.com/blog/valheim-controls-guide-pc-console-controller-xbox-keybinds), [Gamepressure](https://www.gamepressure.com/valheim/controls/z5e295) |
| Sons of the Forest | — | — | — | **R3** | — | — | [S] [N4G](https://n4g.com/articles/sons-of-the-forest-best-controller-settings) |

**Gaps:** the guides disagree on Witcher 3 interact, Valheim jump and use, and KCD2 interact. Their in-game menus would
settle it; none was checked here.

### What they have in common
1. **One context button, and the game decides the target by what is centred in view.**
   - RDR2 and Esmaru put it on Y; Zelda, Skyrim and KCD put it on A; Ghost puts it on R2.
   - All of them ask the player to *look at* the thing. [G]
2. **Jump is a face button,** never a bumper (X in RDR2 and Zelda, Y in Skyrim, B in KCD2). [S, table above]
3. **Attack lives on X or Y (light and heavy) or on RT.** Block is on the *left* side: LT in Valheim, Witcher 3 and
   Skyrim, L1 in Ghost. The left hand defends and the right hand strikes. [S] for Valheim and Witcher; [G] for the rest.
4. **Crouch is a stick click (L3 or R3) or B,** never a button that also means "cancel". [S] Sons of the Forest R3; [G]
   for the rest.
5. **Hold for more.** RDR2, Ghost and the Sims let you tap for the obvious action and hold for the alternatives. [G]

### Accessibility rules (platform guidance)
- **Xbox Accessibility Guideline 107** [S] ([Microsoft Learn](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107)):
  - Avoid long holds, and give a less demanding alternative where one is unavoidable.
  - Offer in-game remapping of all controls, even though the platform can remap.
- **Game Accessibility Guidelines** [S] ([avoid holds](https://gameaccessibilityguidelines.com/avoid-provide-alternatives-to-requiring-buttons-to-be-held-down/),
  [remapping](https://gameaccessibilityguidelines.com/allow-controls-to-be-remapped-reconfigured)):
  - Holding takes more motor effort than pressing, worst on L3 and R3.
  - Offer a hold-or-toggle setting.
- **Android game-controller practice** [S] ([developer.android.com](https://developer.android.com/games/sdk/game-controller/recommended-practices)):
  - Remapping lets players match their grip and their muscle memory from other games.

## 3. Where Esmaru fights the player's habits
1. **A kicks.**
   - A is the button every player presses first: to confirm, to skip, to jump.
   - In a mortal world with witnesses, an accidental kick is a crime. That is the worst possible mistake on the most
     pressed button. [G]
2. **Jump is on LB.** No reference game does this. Players reach for A or X, and get a kick. [G]
3. **B is both crouch and cancel.**
   - Backing out of a hold or a task also drops you into a crouch, or stands you up from one.
   - The guide has to explain this. [G]
4. **The strong modifier is a chord** (RB + X, RB + A).
   - Chords are harder than holds, by the accessibility guidance above.
   - Witcher and Ghost give strong its own button. [S/G]
5. **Block is on RT,** the right hand, which every reference game uses to strike. RT also throws the person you carry. [G]
6. **Too many ways to pick an action on an object:** Y, then LT plus face buttons, then D-pad right for "N more". [G]
7. **What Y targets was decided by three separate pieces of code.** Fixed by YPICK16 (section 4).

</details>

## 4. Done now: the Y rule (YPICK16, `055zzz-y-centre.js`)
**The rule:** Y acts on the thing nearest the centre of your view.
- **A person or thing under the crosshair** counts as angle 0.
- **A person found by "the person you face" fallback** counts as the angle to them, less half their body width.
- **The canoe** counts as the angle to it, less half its length, with a small story nudge.
- **Deciding:** the smallest angle wins, and on a tie the nearer one wins.
- **Where the old rule still applies:** with nothing usable at the centre, the person you face still answers Y.
- **Left alone:** a lock (LT), a fight, a carry, menus and Build mode.

**Not done (declined for now):** hold Y for the full action list. Today LT + face buttons and D-pad right "N more"
still choose among several actions.

Test: `tests/y-centre.cjs` (the First Light canoe with a shipmate at the side).

### The eighteenth supper and the memory

[G] Use the right stick to look at a guest, a plate or the empty bowl. Y interacts with the person or item in view. A also confirms the seated action. The left stick leans her where she sits. “Which one?”: LT opens her left hand, RT her right; whatever the player does, the other opens on the next line, and Y eats one of the ends (25 Dec). During the memory, look with the right stick, a drag or the arrow keys. Push the left stick forward, hold W or use the touch prompt to run toward Avela. Keep pressing against the arms holding Ralena or let go and watch her sister's hand. To skip, hold Y for ten seconds. Release and hold again to skip the next part. Back at supper, Y answers gently, D-pad right answers sharply and B or waiting leaves Lisuna silent. The camera returns to the player’s last supper view. The later handoff from the wave to the pursuit takes no button. Push the left stick to follow Aulinai.
