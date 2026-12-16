# Handoff: the body controller layout (in progress)

**Branch:** `claude/fix-1.14.10`. Jessie approved this plan on 16 Dec. Any agent can pick up from the checklist below.

## Progress
- [x] YPICK16: Y targets the thing nearest the centre of view (`source/main/055zzz-y-centre.js`, `tests/y-centre.cjs`
      passed). Commit b517e4e.
- [x] Controller research: `docs/CONTROLLER.md` (its section 5 "Esmaru 2" proposal is superseded by this plan).
- [~] BODYPAD16 remap layer (`source/main/055zzz1-body-controls.js`). First run of `tests/body-controls.cjs`: L3 + R3
  Eagle Eye open and the first rude Speak tap failed; under investigation.
- [ ] Hold Y for the list.
- [ ] D-pad: Speak, whistle, satchel and crafting, Build Book and town.
- [x] Body wheel (007 BW16), checked in `tests/torch.cjs`.
- [~] Torch (TORCH16, `055zzz2-torch.js`), with research in `docs/FIRE.md`: written, `tests/torch.cjs` written, not run yet.
  The lit torch is FIRE16's brand with a longer life (P.brand16 carries its burn; P.torch16 is the torch's own fuel).
- [ ] Stale input code removed (list below).
- [ ] Guide rewritten (`rdGuideWalk` and `rdGuideFight` in 007).
- [ ] `tests/body-controls.cjs` and `tests/torch.cjs`.
- [ ] Regression tests, then commit, push, and fast-forward `main`.

**Test harness note:** existing tests press logical buttons. `tests/wild-arrivals.cjs` must set
`localStorage.hh_padlayout='classic'` unless `PADLAYOUT=esmaru`.

---

# Esmaru's own controls: "the pad is your body"

## Context
**What Jessie asked for:**
- Rearrange all of the controls: "original, easy to learn, practical and fun", not copied from other games. The Y
  button, the D-pad and the weapon wheel ("built from Minecraft and GTA") are a mess.
- **Rules, from Jessie's answers:**
  - Don't build gameplay that isn't there. Every button uses what the game already does.
  - Two exceptions Jessie asked for:
    - **a held torch;**
    - **a Speak button on D-pad right.** Álvaro is rude by default, so a tap gives his mean lines. D-pad right + X gives
      nice lines.
  - Speak also takes over greet and antagonize.

**Already done (uncommitted, on `claude/fix-1.14.10`):**
- `055zzz-y-centre.js` (YPICK16): Y targets the thing nearest the centre of your view. The shipmate no longer steals
  the canoe; `tests/y-centre.cjs` passed.
- `docs/CONTROLLER.md` (research), the INDEX row.
- The dead `foodInBag(){}` stub removed from 004.

## The idea: every part of the pad is a part of Álvaro
- **RT and LT are his right and left hands.**
- **LB and RB are his shoulders:** step aside toward that side.
- **The face buttons:** A legs, X foot, B low, Y reach.
- **The D-pad, by place on the body:** up the back, right the mouth, left the satchel at the hip, down plans.
- **Both sticks clicked together are the eyes:** Eagle Eye, in and out.
- **A tap does the obvious thing. A hold does the bigger version:** strong blow, every action, whistle, the gear wheel.

## The layout (all existing gameplay, plus the torch and Speak)
| Pad | Body | Walking | Fighting | Existing code it drives |
|---|---|---|---|---|
| **RT** | right hand | Strike or use what's in hand; hold: keep working ground or tree. Carrying: throw. Bow: loose | Strike / punch; **hold: strong** | old X (2), old RT throw and loose (7), RB-modifier (5) |
| **LT** | left hand | **Torch in hand: raise it** (light ahead, ward off animals). Otherwise: focus on the person in front. Bow: draw | **Guard**, parry on timing, riposte | old LT (6) focus and draw; old RT (7) block |
| **LB / RB** | shoulders | Step aside left / right; both: step back | Same | old LB (4) step with the stick forced to a side |
| **A** | legs | Jump, vault | Jump | old LB (4) jump |
| **X** | foot | Kick | Kick; **hold: strong kick** | old A (0), plus RB-modifier |
| **Y** | reach | **Tap:** obvious action (YPICK16). **Hold:** the full action list (the existing pad-navigable list) | Grab; tap: throw; hold: choke | old Y (3), `openPie(actionsFor())` |
| **B** | low | Crouch or stand; menus: back | Mash to break free | old B (1) |
| **L3 / R3** | | Sprint / **lock on, switch target** | Lock / switch | old L3 (10); old LT lock and R3 switch |
| **L3 + R3 together** | the eyes | **Eagle Eye: in and out.** Click both to open it, click both again to close it early | Same | `eagleEye` (EAGLE1: cost, levels, tracks unchanged) plus a small early close |
| **D-pad up** | back | **Tap:** ready or holster. **Hold: the body wheel** | | `CB.holster`, `cbSetSel` |
| **D-pad right** | mouth | **Tap: Speak** (Álvaro's way, rude). **+ X: Speak kindly.** **Hold: whistle for your horse** | Tap: taunt | `runSocial` greet/antag/defuse, `npcSay`, ALVARO_LIFE16, `whistle111` |
| **D-pad left** | satchel | **Tap:** satchel. **Hold:** crafting | | `openBag()`, `openBag('craft')` |
| **D-pad down** | plans | **Tap:** Build Book. **Hold:** town and goals | | `bbOpen113`, `openTown` |
| **Menu** | | Pause; hold: controller guide | | existing |
| **View / touchpad** | | Map; **hold View: clean view (no HUD)**; LT + touchpad: first or third person | | `clean118Toggle`, the existing camera chord |

### Speak (D-pad right), reusing what exists
Rude speaking is the tap; kind speaking is D-pad right + X.

| Situation | Tap (rude) | + X (kind) |
|---|---|---|
| In a fight | A taunt: `runSocial(e, 'antag')`. They attack sooner and wilder; witnesses remember (event71) | Try to calm it: `defuse` |
| Hurt (low health or bleeding, MORTAL16) | He cries out or curses (ALVARO_LIFE16 hurt lines). Crew or family in earshot react (barks) | Plead or ask for help |
| Calm, facing someone | A rude remark: antagonize, the existing quarrel start | Greet (`runSocial` greet; standing and approval as today) |
| Alone | He mutters (his recorded lines) | — |

- **Kind lines need X,** so Álvaro's default voice stays mean. A later story beat can make kind lines easier. That is not
  in this change.
- **The D-pad right + X camera chord (WK119) is retired.** The camera stays on LT + touchpad and in the pause menu.

### The body wheel (hold D-pad up)
It replaces the Minecraft-hotbar wheel. Gear sits where it hangs:
- **up (back):** axe, mace, club, staff, bow;
- **right (right hip):** knife, sword;
- **left (left hip):** torch, pickaxe, lasso;
- **down (hands):** bare hands, plus hood up or down (moved from 008's RB page).

Picking:
- Point with the right stick, and tap LB or RB to step through a place's items.
- Let go to hold the item. Equipping goes through `hotbar`/`sel`/`cbSetSel`, so keyboard 1–8 and saves are untouched.
- Blocks, seeds, materials and food never appear; they live in the satchel and the Build Book.

### The torch (the one new item)
- **Research first** (CLAUDE.md §1): what 1400s Canarians and Castilians burned for light. Pine heartwood
  (*tea* of *Pinus canariensis*), tallow, rush, fish oil. Notes go in `docs/FIRE.md` with [S]/[G] tags and the gaps
  named.
- **Made at any fire through the existing satchel crafting:** stick + fibre, and resinous pine if the research
  supports it.
- **Lit:**
  - from a fire you stand by (FIRE16 sources);
  - burns for a set time;
  - rain and water put it out (WEB16 weather, the existing wet checks).
- **Held** in the left hand through the existing view-model and pose layer (`poseBones:pose`).
  - It is a light: the FIRE16 fire light, pooled.
  - Animals and the Pale keep back if FIRE16 already gives fire that pull; otherwise it adds no new behaviour.
- **RT with a lit torch** sets thatch, a house or brush alight through FIRE16's existing arson. It is witnessed and
  remembered, as arson is today.
- **Sound and look:** crackle and sparks from FIRE16's existing effects.

## How it is built
- **New module `source/main/055zzz1-body-controls.js` (BODYPAD16): a remap layer at `padGet`.**
  - It turns the physical buttons into the logical ones the game already reads, so `padWalkRD`, combat, the bow,
    carrying and the prompts keep working.
  - Some mappings depend on the moment:
    - RT: strike, loose or throw;
    - LT: torch, focus, draw or guard.
  - A held RT or X becomes the old strong modifier.
  - LB and RB become the old step-aside, with the stick forced to a side.
  - **Eagle Eye on both sticks:**
    - L3 and R3 pressed within 0.2 s of each other toggle Eagle Eye, and both presses are swallowed: no sprint, no
      lock. This uses the WK119 swallow pattern.
    - A lone R3 locks on only after that window has passed.
    - Closing early clears `CB.eagle` and the muted view; the tracks already laid stay.
  - It allocates nothing per frame: one reused buttons array.
- **`bn()`** shows the *physical* button for each logical action, so every prompt and the guide relabel themselves.
- **Settings → Controller layout: "Esmaru" (default for new games) or "Classic".** Old saves keep Classic until changed.
- **The torch:** `055zzz2-torch.js` (TORCH16), hooked into FIRE16, WEB16 and the crafting list.
- **Stale code removed** (every superseded path):
  - the LT + face-button action choosing (013 OBJ837 pad part) and its prompt rows;
  - socialFocus76's face-button quick actions (Speak and the hold-Y list replace them);
  - the D-pad right "more" row;
  - 048's double-tap clean view and the hold-down satchel;
  - 007's triple-tap HUD hide;
  - WK119's D-pad right + X camera chord;
  - 008's hood wheel page;
  - the old hotbar wheel (`wheelShow`, `wheelAimRD`, `wheelDone`);
  - the `story.cjs` shipmate fallback, if `story` passes without it.
  - Anything stale found and not removed is listed in the report.
- **Docs:**
  - rewrite `rdGuideWalk` and `rdGuideFight`;
  - put this design in `docs/CONTROLLER.md`, replacing the copied proposal;
  - add the torch research to `docs/FIRE.md`;
  - add INDEX rows.

## Verification
- **`tests/body-controls.cjs`, on the virtual Xbox pad, Esmaru layout.** Each button does its job:
  - A jumps.
  - X kicks. Held X makes a strong kick.
  - RT strikes. Held RT makes a strong blow; carrying, RT throws.
  - LT guards in a fight.
  - LB and RB step aside.
  - B crouches.
  - R3 locks.
  - Tap Y uses the obvious action; hold Y opens the list.
  - The body wheel picks the knife; blocks and food never appear.
  - L3 + R3 together open Eagle Eye and a second click closes it. A lone L3 sprints and a lone R3 locks on.
  - The D-pad: Speak (rude) gives an antagonize line; + X gives a greeting; hold whistles; satchel and crafting; Build
    Book and town.
  - Hold View toggles clean view.
  - Classic still works.
  - Screenshots go in `qa/body-controls/`, and I look at them.
  - No page errors.
- **`tests/torch.cjs`:**
  - craft the torch, light it at a fire and raise it with LT;
  - it lights the dark;
  - rain puts it out;
  - RT sets thatch alight (FIRE16), and it is witnessed.
- **Regression, one at a time in the background:**
  - `y-centre`, `story`, `holding-house`, `fire`, `fire-hands`;
  - `eagle-eye`, `smooth-frame`, `dragon-tree`;
  - every test that presses pad buttons (they run with `PADLAYOUT=classic` where they press logical indexes).
- **Build:** `python3 build.py` and `node --check`.
- **Ship:** commit with the trailer lines, push `claude/fix-1.14.10`, and fast-forward `main` once the tests pass.
- **Report to Jessie:**
  - what changed;
  - how to play, with a picture of the pad as Álvaro's body;
  - the research.
