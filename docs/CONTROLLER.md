# The controller: how other games lay it out, and what Esmaru should do

Jessie, 16 Dec: "research other games and how we could best rearrange our controllers to make it easy to control".
Claims are tagged **[S]** (a source is linked) or **[G]** (game inference, or common knowledge not checked against a
source). Button names are Xbox (A B X Y, LB RB, LT RT, L3 R3); PlayStation is Cross Circle Square Triangle.

## 1. Esmaru today (walking, 1.14.10)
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

## 5. Recommended layout ("Esmaru 2"), for Jessie to approve
This follows RDR2, whose world Esmaru already borrows (Eagle Eye, the horse whistle). It keeps Y as interact, so the
prompts and Jessie's muscle memory stay put.

| Button | Walking | Fighting | Why |
|---|---|---|---|
| A | **Jump / vault / climb** | Jump | The most pressed button never commits a crime [G] |
| B | **Back, cancel, let go** only | **Dodge / step aside** | One meaning out of a fight [G]; Witcher's dodge is B [S] |
| X | Punch; hold: work the ground or tree | Light strike; hold: **strong** strike | No chord [S XAG / GAG]; hold for strong, as Witcher splits light and heavy [S] |
| Y | **Interact** | Grab; tap: throw; hold: choke | Unchanged; RDR2 [S] |
| LB | — (free: whistle or call to a companion later) | — | |
| RB | **Kick** | Kick; hold: strong kick | Kick keeps its own button, away from A [G] |
| LT | Focus / lock / aim (unchanged) | **Block** while locked; parry on timing | The left hand defends, as in Valheim, Witcher and Skyrim [S/G] |
| RT | Throw what you carry; loose an arrow | **Strike** (same as X) | The right hand strikes [S Valheim] |
| L3 | Sprint (unchanged) | | |
| R3 | **Crouch** toggle | Switch target (stick flick also switches) | Sons of the Forest [S]; frees B |
| D-pad | Unchanged | | |

- **Keep the old layout as "Classic"** in Settings, and add per-button remapping, as XAG 107 asks [S].
- **Hold or toggle.** Every hold (choke, work, strong) gets a "hold or toggle" option [S, GAG].
- **Migration:**
  - Existing saves keep Classic.
  - New games start on Esmaru 2.
  - The guide and the prompts already draw button names through `bn()`, so they follow the layout automatically.

**Still to test before switching the default:**
- Ivo's fight lesson text.
- The `rdGuide*` pages.
- Every test that presses LB to jump or A to kick: `tests/*.cjs` use `__padPress(4…)` and `__padPress(0…)` in places.
