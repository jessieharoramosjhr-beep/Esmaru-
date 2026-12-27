# Esmaru · Unfinished work

[Gameplay fixes](#gameplay-fixes) · [Work in progress](#work-in-progress) · [Planned work](#planned-work) · [Other follow-ups](#other-follow-ups) · [Decisions](#decisions) · [Update this page](#update-this-page)

**Start here when taking over.** Check the [active claims](#active-claims) and the linked handoff before editing. The numbers match the December takeover list. They identify tasks, not a release order.

**Last full review** · 26 Dec 2026 · [main at 5dbb20a](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/5dbb20a368c9d21e37f4060330031e73fd45cc48). Status and test results below come from the agents’ notes and branch comparisons. Recheck against current main before relying on them. A branch that builds can still contain unfinished work.

## Active claims

| ID | Owner | Work branch or PR | Updated UTC | Last checkpoint and next action |
|---|---|---|---|---|
| 03, 07 | Codex | [Landing](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/13) · [Mateo](finish-five.md) | 2026-12-27 01:26 | Rebuild 03 over burial and tides, then isolate 07 from the original body commit. Capture both model sheets. |
| 08, 01 | Gameplay integration | [PR 12](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/12) | 2026-12-27 01:23 | [Test log](finish-five.md) · 03 and 07 released; that work was paused for Codex to take over. Remaining on this claim: 08, then 01. |
| 23, 24, D2, D3 | Claude, Lisuna's act and burial | [gameplay/seen-not-told](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/seen-not-told) | 2026-12-26 23:50 | The Last Line and burying by hand (16) are live. **23:** every told page of her act is acted, built, being looked at page by page (`tests/acted-pages.cjs`). **24:** blood kept per garment, washing, people asking and the three ways back to a cape are built, being tested (`tests/closet.cjs`). Next: finish the pictures of both, then push each to main. |
| 02, 05 | Claude, movement and mission camera | [claude/kind-turing-ar6khu](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) | 2026-12-27 01:31 | 26f91104, joined with main (burial, The Last Line) · [handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/kind-turing-ar6khu/docs/MOVEMENT-HANDOFF.md) · hand jump on stopping fixed, `stride player` and `story` pass, `stride people` passes but for a timing limit (corrected) · next: rerun `standing`, land walk, run and standing on main · mission camera stays on the branch: Dara and Home framing, sound error, `walk-shots` test |
| 18 | Claude, movement and mission camera | [claude/kind-turing-ar6khu](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) | 2026-12-27 01:31 | Tide fix is on main · strokes pass on the pad (`tests/strokes.cjs`) · wading built (`055zzzzzz8-wading.js`: speed by depth, the sea over the legs, rings and drops), `tests/wading.cjs` running · next: land strokes and wading together with 02 · then floating bodies, wet cloth, spoken lines |
| 19 | Claude, movement and mission camera | [claude/kind-turing-ar6khu](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/kind-turing-ar6khu) | 2026-12-27 01:36 | Started: punches first (order hips, chest, arm, fist; no stop before the blow), then the knife, preparing remains and eating for the cure, the Pale Ones · nothing built yet · next: new clips in a module of their own, seen in the painter, then `tests/blows.cjs` |

**Take over one piece at a time.** The [character branch][cast] combines unfinished features and conflicts with newer house and closet work. Never merge it wholesale. The [movement branch][move] also predates newer models. Compare both against main, rebuild the game from source and preserve other agents’ work.

## Gameplay fixes

| ID | Task and handoff | State | Next action |
|---|---|---|---|
| 01 | [Lisuna’s mourning haircut][cast] §1 | Visual fixes | Show the blade and cut, light the hair menu at night and frame both heads on portrait phones. Rerun all hair-length parts after the camera edits. |
| 02 | [Walk, run and idle][move] §§2–3 | Diagnose | Reproduce the 8 stride failures away from the boulder and 9 standing failures away from the hearth. Fix remaining motion, heel and tunic clipping. Check [PR #10](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/10). |
| 03 | [Story starts as Mateo][move] §5 | In progress | Passed `tests/every-landing.cjs` (17/17 scenarios) and serial `tests/story-start.cjs` (seed `292410118`) on [`gameplay/finish-five`](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/finish-five) (`b5c2b5fd`). Standalone [PR #13](https://github.com/jessieharoramosjhr-beep/Esmaru-/pull/13) (`cursor/story-start-landing-4a6e`, commit `ddd9e249`) is open for task 03 alone. Next: rebase onto current `main` (conflicts with the burial and swimming/water commits that landed after 4:33 PM MT) and merge. Not live on main. |
| 05 | [Mission camera][move] §4 | Incomplete | Trace the non-finite audio value. Fix framing on Dara and Home, film remaining walks and test steering through cuts. Compare the [earlier shots prototype][early] before combining camera work. |
| 06 | [Character hands][cast] §4 | Failing check | After 07, fix the stray skin point tied to Diego’s missing finger. Preserve [his appearance](DIEGOS-HAND.md). Check forearm streaks and finish `own-hands` and `hands`. |

## Work in progress

| ID | Task and handoff | State | Next action |
|---|---|---|---|
| 07 | [Mateo’s body, linen and body hair][cast] §2 | In progress | Passed `tests/mateo-body.cjs`, `tests/body-hair.cjs` (root check updated to measure the skin triangle: `0.0 mm`), `tests/mateo-linen.cjs`, `ROWS=8 node tests/mateo-model.cjs lab` and `tests/dragon-tree.cjs` on [`gameplay/finish-five`](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/gameplay/finish-five) (`b5c2b5fd`), with the lab inverse view fixed for night/firelight. Follow-up close-up crops of the coat shoulder/sleeve underside were inspected and looked clean (red confined to doublet, olive-brown cloth/shadow on sleeve underside). Next for Codex: isolate task 07 cleanly onto `main` (keep `main`’s `055zzz7-lisuna-body.js`, which has newer burial/lift changes, and keep unfinished tasks 08 and 01 out), re-verify with release checks, and land on `main`. Playwright 1.66 hit a strict-mode timeout in `tests/wild-arrivals.cjs` where `#screen [data-own16]` matched 3 buttons on the sisters choice screen. Not live on main. |
| 08 | [Eyes and mouths][cast] §3 | Depends on 07 | Check Mateo’s eyes in reflection, smiling lids, mouth interiors, firelight and darkness. Run Gil’s test. |
| 09 | [Hesa and Tavi][cast] §6 | Separate bundle | Recover `sisters.bundle` from the handoff. Coordinate with 07 on cloth shaders. Inspect hems, seated poses, hands and Mateo’s coat. Recheck both baseline test failures. See D1 for the story. |
| 10 | [Six crew members][cast] §5 | Heads and measures built | See D4. Rebuild bodies with 07’s tools, then dress Diego, Inés, Battista, Fray Tomás, Samuel and Arkaitz. Check distant models before enabling them. |
| 11 | [Oswin Reed][cast] · 25 Dec | Integration needed | Restore Oswin’s model selection without duplicating Aulinai’s Pale shader. Check neck movement and run `people-look` with Oswin included. |
| 12 | [Lina Fen][cast] · 25 Dec | Review | Inspect the final curls and face in the lab, then check the cast entry and appearance notes. Keep private reference material out of the repo. |
| 13 | [Oren’s stone fold][cast] · 25 Dec | Offline preview only | Inspect the wall, capstones and bandage in game. Check the shared bowl in each scene listed in the handoff. |
| 14 | [Wounds on bare skin][cast] · 25 Dec | Partial tests | Run `wounds-models` for Toma, Oren, Ralena and Lisuna with time held still. Verify washing, joints, night, the Pale and the dead. |
| 15 | [Heir creator][cast] · 25 Dec | Partial | The founder identity fix is live. Resume the remaining creator sections, resolve the duplicate module number and test children, old saves and a full controller playthrough. |
| 17 | [Mission replay][replay] | Retest | Rerun `story-mateo` after the loading-screen fix. Verify Mateo’s 15 missions and Two Steps Out, locked entries, checkpoint reload and no progress leaking out of replay. |
| 35 | [The Hungry Men, and the shepherd’s pole at Lisuna’s house](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/epic-ritchie-1iyrqa/docs/HUNGRY-MEN-HANDOFF.md) · [branch](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/epic-ritchie-1iyrqa) | Paused, unclaimed | Never merge the branch wholesale. From a new branch off main, bring over the pole and her house first (both controller parts passed before main moved on; regression tests not rerun). Then fix the listed mission faults before playing it: the caves have never been run and one fault infects the wrong person. |

## Planned work

| ID | Task and handoff | Next action |
|---|---|---|
| 18 | [Swimming and water][move] §7 | Align tide and swimmer height. Improve treading, crawl, breaststroke, floating bodies and night splashes. |
| 19 | [Pale and combat movement][move] §7 | Review the existing takes. Work through Pale movement, punches, knife work and feeding as separate passes. |
| 20 | [Caves, terrain, sea and sky][live] | Start with sea-cave light and seams, then the time-cave transition and [approved story cuts](THE-CALLING.md). Check terrain defects on seed 905357006, glare, fog, foam and sky. |
| 21 | [Mateo’s outfits][cast] §2 | After 07, recut his everyday clothes from the outfit sheet. The lord’s outfit is still planned. |
| 22 | [Village and beach props][cast] | Replace oversized crates and the pale cube near the well. Check scale against the new models. |
| 23 | [Spoken captions only][live] | The closet is done. Review roughly 240 remaining narrated passages scene by scene. Show the action before removing narration and preserve spoken dialogue. Keep Lisuna’s small thoughts, voiced and captioned (CLAUDE.md §3). |
| 24 | [Lisuna’s wardrobe](CLOTHING.md) | Add dirt and blood per garment, washing, hiding, reactions and the three ways to replace a lost cape. |
| 25 | [Remaining villagers][cast] | Plan Amara, Kellan, Bram, Nessa and Tobin individually. Check Willa and Soren’s pending face reviews and remaining fitted clothing. |

## Other follow-ups

| ID | Area | Next action |
|---|---|---|
| 26 | [Black hands report][move] §5 | Unreproduced. Check first-person hands and lighting on a formerly failing island before changing the renderer. |
| 27 | [Grooming][live] | Review beard lengths by area, crew and settler hair growth, barber interactions and missing recordings. |
| 28 | [Named Pale Ones][live] | Check recognition in the open, keeping distance and leaving gifts. Preserve the rule that a name is no cure. |
| 29 | [Hair and loss](HAIR-AND-LOSS.md) | Track Ralena’s cut if Lisuna disappears. Keep the “You cut it” close-up as a note until requested. |
| 30 | [Phone and browser QA][live] | Measure on a real phone and GPU. Check browser memory in smoke, canoe-bail, supplied-bodies and boardwalk-ruins. |
| 31 | [Older unfinished work][older] | Compare hunger, hands, swimming exits and later days against [live work][live]. Two Steps Out and the water exit fixes already landed. Preserve newer voices. |
| 32 | [Earlier clothing and lighting][early] | Compare skirt guides and body lighting with current clothing and true light. Identify any missing pieces before porting. Coordinate shots with 05. |
| 33 | [Voice recording](VOICE-LINES-WANTED.md) | Reconcile requested lines with delivered takes and the [live handoff][live]. Separate missing recordings from recorded lines still awaiting integration. |
| 34 | [Other skeletons][cast] | Check Ivo, Toma, Willa, young Ralena, Aulinai and Oswin for mismatches individually. |

## Decisions

Leave these open until the decision is recorded. Link the answer here and update any dependent task.

| ID | Review | What is waiting |
|---|---|---|
| D1 | [What She Said](scripts/mateo/ash-vale/what-she-said/README.md) | Jessie approved three ideas. The full script still needs review before implementation. Follow [The Sisters](THE-SISTERS.md) mission order. |
| D2 | [The Last Line](scripts/lisuna/open/the-last-line/README.md) | The scene is live and played on the pad. Jessie on its pictures, 26 Dec: "It's looking really good", and captions only for what is said. Still open for Jessie: the song's last line, whether Asha is angry that the song gets finished, Gil's mended red sleeve from day 3, and whether anybody remarks on the matching dress. |
| D3 | [Feet to the Sea](scripts/open/feet-to-the-sea/README.md) | The mechanics (16) are live with the draft's words. Review the script itself: what is said over whom, whose voices, and whether to sit out the first night. |
| D4 | [Crew and character choices][cast] | Check the six faces, period accessories, remaining villager details and who asks Lisuna about her hair. See “Waiting for Jessie”. |
| D5 | [Camera defaults][move] §10 | Confirm ordinary play perspective and whether mission walks default to shots or first person. |
| D6 | [The Hungry Men](scripts/lisuna/open/the-hungry-men/README.md) | Decided: Jessie asked for it to be built on 24 Dec, then paused it unfinished on 26 Dec. See 35. Still waiting: her read of the Keilan lines and a native read of the Castilian. |
| D7 | [Pale children](PALE-CHILDREN.md) | Story proposal only. Wait for Jessie’s decision on the settlers and crew before implementation. |

## Update this page

1. **Claim** an ID in the table at the top. Record a short owner name, branch or PR, UTC date and next action. Check the latest shared copy and open PRs first. Push the claim so other agents can see it.
2. **Checkpoint** after each meaningful step, test run, failure or blocker. Push progress as you work, even when unfinished. Follow the [shared sheet instructions](../AGENTS.md#keep-the-unfinished-work-sheet-current). Update that task’s row and link its detailed handoff with commit, tests, screenshots, remaining failures and any decision needed. Keep other claims intact. Follow [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md).
3. **Hand off** by setting the row to Paused, Blocked or Review and leaving a specific next action. Remove your claim when you stop. Give new tasks the next unused number and preserve existing IDs.
4. **Close** only after checking the result on the intended branch. For game work, distinguish tested on a side branch from live on main. Move completed rows to the log with evidence. This tracker does not authorize a release.

Copy this line into the claims table and replace the fields.

```text
| ID | Owner | [Branch or PR](URL) | YYYY-MM-DD HH:MM | [Checkpoint](URL) · tests run · next action or blocker |
```

## Completion log

| ID | Completed UTC | Result and evidence |
|---|---|---|
| 04 | 2026-12-26 19:27 | [Live on main](https://github.com/jessieharoramosjhr-beep/Esmaru-/commit/231c696a56fafe5923b5b6b793466c03ba9f5c92) · Gil’s skeleton, clothing fit and old saves · [Checks](finish-five.md) |
| 16 | 2026-12-26 23:50 | Live on main · lift, carry, lay down (Y) or throw (B), three stones in the arms, build, the words, the morning after · all six parts of `tests/bury.cjs` pass on the virtual pad, seed 905357006, pictures in `qa/bury/` · [How it works](BURIAL.md) · not tried on a real phone |

## Source handoffs

- [Character takeover, 26 and 25 Dec][cast] · `claude/quirky-shannon-679xsr` · [working folders](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/quirky-shannon-679xsr/handoff)
- [Movement takeover][move] · `claude/kind-turing-ar6khu`
- [Live game notes][live] · [branch map](production/BRANCHES.md) · [production library](production/README.md)
- [Burial][burial] · [replay][replay] · [older gameplay][older] · [earlier visual work][early]

[cast]: https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/quirky-shannon-679xsr/docs/HANDOFF-UNFINISHED.md
[move]: https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/kind-turing-ar6khu/docs/MOVEMENT-HANDOFF.md
[live]: HANDOFF-LIVE.md
[burial]: https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/bury-by-hand/docs/BURIAL.md
[replay]: https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/claude/story-kept-missions-wip/docs/STORY-REPLAY.md
[older]: https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/two-steps-out-wip
[early]: https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/claude/intelligent-planck-7e918e
