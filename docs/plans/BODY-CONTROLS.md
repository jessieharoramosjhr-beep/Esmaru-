# Body controls · integration handoff

## Current build check · 20 December

[S] Work on `gameplay/first-light-landing`. The remote fix branch ends at `c02fa57`. That commit is an ancestor of the pre-Sisters base `b2192c2` and the published `104134e` (170 commits ahead, zero missing). The branch name refers to 1.14.10. The deployed version is 1.14.11. Preserve the newer targeting, torch holster, held-Y and sprint combat changes on top of it.

[S] [Pages run 50683576102](https://github.com/jessieharoramosjhr-beep/Esmaru-/actions/runs/50683576102) passed. A clean build of 203 source files at `104134e` with esbuild 0.25.12 matched the checked-in game bundle exactly. After substituting the published timestamp `202612202141` for `202612142252`, the downloaded index, service worker and bundle matched byte for byte. Published bundle SHA-256 was `633f04371fc475ab0b6c5707c3c85c413f35035b63233cb00f40ea7515e0aabe`.

To repeat on a later build, fetch both branches, run `git rev-list --left-right --count HEAD...origin/claude/fix-1.14.10` and check that the second number is zero. Build a clean copy with the compiler version from .github/workflows/pages.yml, run `node --check game/hollow-hearth.js` and compare with the exact script URL in the published index, accounting for the deploy stamp.

[S] The 27 original body-controls checks passed on the virtual Xbox pad with no page errors. The recorded kick, strike and guard labels were X, RT and LT. Turned this output into an assertion. Reviewed the Eagle Eye, action list, canoe and hub images. This fixture skips the prologue and plays as Álvaro. Lisuna's opening reads the pad separately in 055zzz4, 055zzz6 and 055zzzb. A missing action there needs its own reproduction.

Run sequentially from a clean checkout with Playwright and a Chromium executable. These tests write to qa/. Use a scratch copy of tests/ with a sibling link to game/ to preserve the checked-in images.

```sh
export CHROME=/usr/bin/chromium SEED=905357006
node tests/body-controls.cjs
node tests/y-centre.cjs
node tests/torch.cjs
```

Full software rendering timed out at the title. The retry used low graphics, sampled WebGL paints every 180 frames and requested a paint for each screenshot. Input and simulation continued between paints. For this workspace see /workspace/scratch/fix-audit/run.sh, sample.js, tests/wild-arrivals.cjs and the *-pad.log files. This checks in-game behavior on one seed, without measuring physical hardware or device frame rate.

- `tests/body-controls.cjs` passed before converting the label log to an assertion. Replaying the captured labels passed the new assertion and the former A, X, RT layout failed it.
- `tests/y-centre.cjs` passed all seven checks with no page errors. With Diego 0.42 radians off center, a Y tap opened the canoe. Turning to face Diego selected him. Turning away restored the canoe.
- `tests/torch.cjs` passed both depth checks. This bank had no flammable target for the optional RT arson check.

### Corrections after inspecting the wheel

[S] Jessie confirmed the body controls are the game standard. The first controller capture showed “A ◂ ▸ Hold” on the wheel. It used the walking actions for slots 4 and 5. The weapons and survival guides still taught the discarded layout. [G] Use bnP for the actual shoulders and weapon inputs in 007, update 011’s survival guide, and handle a bumper press on the wheel immediately in 055zzz1. This avoids a queued dodge when Up is released. On foot a short bumper tap keeps its side. Keep the backstep on both shoulders.

Rebuilt and syntax checked. All 24 torch assertions passed on the updated wheel, including one selection per bumper press, no dodge, lighting and raising the torch, wading, immersion and no page errors. [In-game body wheel](../../qa/torch/1-body-wheel-left-hip.png).

[G] Lisuna already accepts Y at the table. Her prompt now shows Y to match the woodland encounter. Preserve A as a seated confirmation and retain touch and keyboard access. No change to the flashback, dialogue or mission timing.

### Finished · 20 December, evening

[S] All three open checks ran on the virtual Xbox pad, seed 905357006, one browser at a time, with no page errors:
- `PART=birthday TABLE_ONLY=1 node tests/lisuna-cinema-play.cjs` passed: A between paints, reply and clock, and Y to Asha, Dara and Ivo. The table shows "Y · Talk to Ralena" ([shot](../../qa/lisuna-cinema/birthday-table.png)).
- `node tests/body-controls.cjs` passed all 30 checks (ALL PASS). That includes the weapon and survival guides on RT, and the kick, strike and guard prompts reading X, RT and LT.
- `node tests/torch.cjs` passed 27 checks. RT arson is now checked. When the start has nothing burnable in reach, the test stands Lisuna 2.5 m from the nearest dry land cell (FIRE16.fuelOf ≥ 0.2, no lot, not burning) and faces it. RT set the trees alight and arson counted 0 → 1 ([shot](../../qa/torch/4-torch-arson.png)).

Nothing is open on this hand-off. Still untested anywhere: a physical controller and a real phone.

## Original plan · historical checklist

**Branch:** `claude/fix-1.14.10`. Jessie approved this plan on 16 Dec. Any agent can pick up from the checklist below.

## Current combat additions on gameplay/first-light-landing

[S] Running hit on the initial press and one strike per tap. [G] Keep the physical mapping in 055zzz1. RT drives, X reaps. At the pin RT punches, X rises and kicks, B releases and clears queued inputs. The held trigger never repeats. After a late lateral step RT counters. See ../CONTROLLER.md, ../FIRST-ENCOUNTER.md and tests/ground-combat.cjs. The branch and progress checklist below describe the earlier layout work.

## Progress
- [x] YPICK16: Y targets the thing nearest the centre of view (`source/main/055zzz-y-centre.js`, `tests/y-centre.cjs`
      passed). Commit b517e4e.
- [x] Controller research: `docs/CONTROLLER.md`.
- [x] BODYPAD16 remap layer (`source/main/055zzz1-body-controls.js`). `tests/body-controls.cjs` passed in full (28/28)
  once holds needed three looks at the pad (a slow frame had turned every tap into a hold).
- [x] Hold Y for the list.
- [x] D-pad: Speak, whistle, satchel and crafting, Build Book and town.
- [x] Body wheel (007 BW16), checked in `tests/torch.cjs`.
- [~] Torch (TORCH16, `055zzz2-torch.js`), research in `docs/FIRE.md`, `tests/torch.cjs`: first run under way.
  The lit torch is FIRE16's brand with a longer life (P.brand16 carries its burn; P.torch16 is the torch's own fuel).
- [x] Classic layout retired (Jessie, 16 Dec): one layout. Nothing it reached is lost (table below).
- [x] Stale input code removed (list below).
- [x] Guide rewritten (`rdGuideWalk` and `rdGuideFight` in 007; the law page in 008; help texts in 001, 035, 048, 049).
- [ ] Rerun `tests/body-controls.cjs` and `tests/torch.cjs` on the one-layout build.
- [ ] Regression tests, then commit, push, and fast-forward `main`.

**Test harness note:** every test now plays the body controls (`PADLAYOUT` is gone). A hold on the virtual pad must
last several animation frames: the game wants three looks at the pad before a press counts as held.

## Where everything went (nothing is lost)
| Old button (Classic) | What it did | Now |
|---|---|---|
| LB | jump; in a fight, step aside | A jumps; LB / RB step aside, both together step back |
| RB held + X or A | strong blow or kick | hold RT or X in a fight |
| RT held | block | LT in a fight |
| X | strike, work (hold) | RT |
| A | kick | X |
| D-pad right tap / hold / double tap | Eagle Eye / whistle / clean view | L3 + R3 / hold D-pad right / hold View |
| D-pad down / left | town / satchel | hold D-pad down / D-pad left |
| D-pad right ("N more") | every action | hold Y |
| LT + face buttons on an object or person | choose an action, greet, antagonize | hold Y; D-pad right Speak (+ X kindly) |
| triple-tap D-pad up | clear display (hide everything) | Menu hub "Clear display"; keyboard ArrowUp three times |
| D-pad left while carrying | needs and mood | Menu hub "Needs and mood" |
| View hold (Creative) | creative tools | Menu hub "Creative tools" (hold Menu too) |
| LB while flying (Creative) | rise | A while flying |
| D-pad right + X | camera | LT + touchpad, or the hub |
| RT while carrying / bow drawn | throw / loose | the same (RT) |
| RB while drawing the bow | mark targets | the same; RB does not step while aiming |
| LB / X with the lasso | tie / reel | the same; no step or kick with the lasso |
| RB placing a blueprint | turn it | the same; no step while placing |

Riding now uses the body controls (no side-step on a horse). The canoe, interiors, Town View and menus keep their own
button schemes.

## Stale input code removed
- 013 OBJ837: LT + face-button object choosing (tap Y runs the first action, hold Y lists them).
- 005 / 007 / 012 `socPress`, `QUICK`: face-button greet and antagonize.
- 011: a `promptContext70` wrapper for a flag nothing set; the carry-mode D-pad and LB jump.
- 035: a raw D-pad right reader (Eagle Eye, whistle, clean view) that ran under Speak.
- 038: the D-pad right + X camera chord. 008: the RB items page of the wheel. 007: the hotbar ring.
- 048: the world D-pad down / right handlers. 007 `padWalkRD`: LB jump and dodge, D-pad right / down / left, View guide.
- 029: the pad side of the triple-tap clear display (the keyboard keeps it).
- BODYPAD16's own layout switch.
- Kept on purpose: the four dormant stage-less private-host hooks (028 minimap setting, 052 cinema settings, 041 Ivo
  wake, 044 openCAS music and focus). They are not controls; ask Jessie before removing or enabling them.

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
| **Y** | reach | **Tap:** obvious action (YPICK16). **Hold:** the full action list (the existing pad-navigable list); the villager you hold Y on stops and turns to you for the hold (HEED16, 19 Dec; not yet run on the pad) | Grab; tap: throw; hold: choke | old Y (3), `openPie(actionsFor())` |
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
