# Author decisions, continuity and open questions

This is the current decision index. Primary source remains the linked author record. Do not turn a proposal, inference, test or old release line into new canon. Record new decisions here with date, source, affected files/briefs, and implementation/verification status.

| Date / area | Decision or conflict | Status and primary source |
|---|---|---|
| 25 Dec 2026 · Hair and loss | [A/I] Lisuna cut her hair when Aulinai disappeared. Aulinai recognizes the cut in the ravine and wears the braid. First-strand discovery is optional; the third-morning callback requires the witness flag. | [Hair and Loss](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/HAIR-AND-LOSS.md); scene beats built, one recording pending. Hair close-up is a shot note; broader mechanics are unbuilt. |
| 23 Dec 2026 · The Calling | [A] The Pale come home from the caves. Someone who loves the returning person must call them home for them to return whole: a Keilan true name or Castilian prayer. If no one calls, the body returns hungry. A loved one may withhold the calling out of hope, because it admits the person is gone; it is not evidence they were unloved. Íñigo is first; Diego’s father returns whole; scientists stay offstage. | [The Calling](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/THE-CALLING.md); approved story, not built. Earlier scientist-experiment origin conflicts; the open-cave reconciliation is not approved. |
| 22 Dec 2026 · The Sisters | [A] Enslaved: Hesa dies; Tavi gets home only if Lisuna carries her. If Lisuna leaves both, both die. Freed: Hesa agrees to marry Gil if he lets Tavi go home. Mateo never marries either sister. | [Latest handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/first-light-landing/docs/THE-SISTERS.md). 23 Dec: [Two Steps Out](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/plans/TWO-STEPS-OUT-BUILD.md) is built on the enslaved route; the freed-route bargain remains unwritten. Hesa’s outcome if freed after starting enslaved is not written. [Free on Paper](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/scripts/lisuna/day-02/the-sisters-free-on-paper/README.md) is a draft, not built. |
| 22 Dec 2026 · Pale cure | [A/I] The cure requires a living bearer, not blood. Lina Fen is fixed in Story, with two random bearers. | [Current bite mechanics](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/PALE-BITE.md); replaces the older blood-treatment guidance. |
| 21 Dec 2026 · Sharp tongue | [A] Jessie asked for an insult button, then chose a sharp-tongue option instead and made it a staple mechanic: kind (Y) or sharp (D-pad right) speech for every playable character, with consequences. First use: Lisuna’s birthday supper. | Approved, not yet implemented for Lisuna (Álvaro’s D-pad right already exists). Jessie in session, 21 Dec. Affects: [Gameplay brief](GAMEPLAY-BRIEF.md), [controller](../../CONTROLLER.md), the supper (`055zzzk-birthday.js`). Open: Keilan wording and recordings of the sharp lines. |
| 20 Dec 2026 · The Sisters | [A] Day 1 ship, Day 2 woodland encounter, Day 3 attempt on Mateo. Use the existing refuge, real water and either capture or death depending on the confrontation. The older freedom route belongs to Álvaro. | [Jessie’s screenplay and dialogue sheet](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts/lisuna/day-02/the-sisters) and subsequent direction. [G] Specific fight-back trigger, costumes and third-morning thought remain subject to review. [Build record](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/gameplay/first-light-landing/docs/THE-SISTERS.md) |
| 2 Dec — name | Esmaru: Those Who Come Home; retain internal legacy names for saves | [A] [Original Bible](../source-text/game-bible.md) |
| 2 Dec — language | Distinct Saro, Tálo, Hiromb, Keilan, Bigbaka; Vaana Nasi and switching as specified, not invented or interchangeable vocabulary | [A] [Original language](../source-text/language.md), [Language brief](LANGUAGE-BRIEF.md) |
| 15 Dec — Story | One dynamic Story, landing begins as guest, choices determine later path | [A/I] [One Story source](../../../source/main/055zz-one-story.js) |
| 17 Dec — Lisuna | Start with Lisuna as a co-lead; equal attention; eighteenth birthday, Aulinai 19 | [A/I] [Character bible](../../LISUNA.md), [handoff](../../LISUNA-HANDOFF.md) |
| 17 Dec — parentage | Ralena is Mira Vale; father died before birth, never turned; twins' fate unknown | [A] [Character bible](../../LISUNA.md) |
| 17–18 Dec — Aulinai | Crew kill her offscreen, Mateo unaware; optional unmarked discovery only | [A/I] [First night](../../LISUNA-FIRST-NIGHT.md), [days](../../LISUNA-DAYS.md) |
| 18 Dec — chronology | Full three-day act, mandatory First Encounter and Lisuna’s aftermath, then rewind to Mateo's landing. His knowledge and later callbacks follow his clock | [A/I] [Latest handoff](../../LISUNA-HANDOFF.md) |
| 18 Dec — fold | Oren/Oswin/Dara pairing agrees with existing canon; disclosure or secrecy changes Asha's risk | [A/I] [Days §11](../../LISUNA-DAYS.md) |
| 18 Dec — doors | After the treeline, Oswin's voices stop at both doors (not on the kept-secret branch) | [A/I] Node test only in handoff |
| 18 Dec — fever | Any Pale bite infects; fever can kill; turn on death; care slows illness and buys time, no guarantee; bitten Lisuna hides it | [A/I] [Bite mechanics](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/PALE-BITE.md); full character-specific story coverage remains open |
| 18 Dec — voice | Current new Keilan lines are provisional until approved and recorded; don't claim voice capture | [OPEN] [Handoff](../../LISUNA-HANDOFF.md) |

## Reconcile, do not guess

- **Lisuna's true name, Bram's relation, thamei outcome, names of twins and their fate:** open. See [LISUNA.md](../../LISUNA.md). True names are not public dialogue.
- **Population count:** older Bible says fourteen after Sela; some older art references say fifteen; Lisuna changes the tally. Don't modify Willa's count until checked against cast and author.
- **Lisuna assets:** the source concept's older cameo and scale note (~1.72 m including hair) are not the current native playable rig/character status (documented 1.60 m runtime stature). Distinguish static reference, shore rig and native body.
- **Older releases:** original art and Bible describe a founder-only opening and older distinct mode starts. Superseded by the latest character and one-Story decisions; don't delete source.
- **Era:** [Island 1495](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/ISLAND-1495.md) sets the production opening in 1495 under Jessie’s 1490s direction. The six men arrive around 1445 per The Calling. Older Bible/audio dates are historical references; do not substitute 1474 or 1402 for these.
- **Next narrative choices:** Dara's ledger response; scene order after first contact; fever and hidden wound branches; later Lisuna/Mateo encounters; language approval and recordings for the eleven prepared spoken turns.

## Add future decisions

Date | subject | exact author instruction or faithful summary | source | affected files/briefs | approved / proposed / implemented / tested status | unresolved consequences.

Do not re-ask the author about a settled choice unless they themselves change it. Do not use a historical agent suggestion as authorization.
