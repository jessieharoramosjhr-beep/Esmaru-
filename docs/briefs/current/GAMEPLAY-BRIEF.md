# Esmaru — Living gameplay and controller brief

Read together with [Game Bible](GAME-BIBLE.md), [current Story](STORY-SCRIPT.md), [development](DEVELOPMENT-BRIEF.md) and [original controller brief](../source-text/gameplay-controller.md).

**20 Dec 2026 · [The Sisters](STORY-SCRIPT.md)** [G] In the gameplay branch, use Y/E to talk, then a fresh press near Hesa to reach. Crouch with B/C and use real cover. Track by sight. Holding RT/F commits to confrontation. A fresh press to fight back changes capture to death. Retry at the names. [Sources and decisions](DECISIONS.md)

**31 Dec · Free on Paper:** after the first-oar choice, held or absent answer retains the original woods encounter; paying the notary selects the alternate. Both remain missable. Preserve timing, route, witnessed consequences and retry; do not reuse held-route recordings or force participation. [1.14.94 handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/THE-SISTERS.md#release-11494--tasks-98-and-09) — both routes and retry passed on virtual pad, not a physical phone.

## One living island

Weather and a 32-day year drive the field, coast, people and sickness. Food, water, injury, warmth, physical access, path and actual resources are part of gameplay. Death is permanent for NPCs and bodies persist; the heir may continue. Never add an isolated feature that doesn't interact with shared systems.

- **Narrative:** Choices preserve witness memory and approval. Missions finish, retry or skip after repeated failures according to authored rules. Explore between missions. Avoid omniscient quest markers or arbitrary character knowledge; alternate paths remain playable.
- **Settlement:** Water drawn after the households, tools and resources physically available, real materials and build day, occupants arrive, cooking uses real catch/fuel, meal consumes portions, guard must reach site. Earlier guest/conqueror routes are now one dynamic Story.
- **Assembly:** at least four eligible adults to form; vote majority of eligible, minimum three present, nominees must arrive. No timer-only votes or conjured food. Each resident served once; children can eat but not stand/work/vote in assemblies; captive residents excluded from ballots. Public memory of broken promises survives later repair. Creative pauses deadlines and retains world changes.
- **Body/health:** injuries, hunger and sickness use shared MORTAL16, SICK16, ROT16. Fever from every Pale bite is approved but not yet implemented; care helps, no guarantee. Do not make all bite routes mandatory. [Decisions](DECISIONS.md).
- **Coast/land:** canoe leaks and patching, surf and dangerous terrain, swimming, paths and seasonal water. Use the existing collision/support model. [Canoe](../../CANOE.md), [sea caves](../../SEA-CAVES.md), [worn paths](../../WORN-PATHS.md).
- **Movement and interaction:** Use the common pose/body controller, actual work and actor location. Existing statuses (custody, knockdown, death) must not be bypassed by a new input lock. Consult current button map before modifying it.

## River and cave integration (1 Jan)

[I/V] Row 101 published (`d61b512b`, [Publish game run](https://github.com/jessieharoramosjhr-beep/Esmaru-/actions/runs/53198411965)). Shared drawn/support profiles for the fords; 98.94 m grounded dry route and lower ford both ways passed simulated movement. Preserve the flooded tube as water, do not treat a submerged centreline as a dry path. A full swim, listening, physical controller and phone profile remain open. [River handoff](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/NW-RIVER.md) · [48-view survey and movement records](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/qa/nw-river/walk/README.md).

[A/I] The cave-mouth populations and remains reflect arrivals, with named story exceptions; before settlers land the background remains are mostly Pale in Originals' clothing. 1.14.98 scenery depicts the result. [A, not built as of 1 Jan] Pale feed on one another only as a last resort, through existing hunger/feeding systems, not a separate progression. The Pale do not eat animal meat. [Pale feeding](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/PALE-FEEDING.md).

## Continue framing (30 Dec)

[A] Task 90: after opening, show the saved player seated at an appropriate natural spot around the island (steps, paths, rocks); if none is near, use the ground at the saved location. Preserve the saved hour, weather, clothing, character, checkpoint and previous story decisions. Continue uses getting up and walking as loading; subtle idle movement and camera drift and a Studio preview are part of the direction. Approved; sitting implementation was undergoing virtual-pad tests on 31 Dec, not reported shipped beyond the existing shore-rock opening. [Current task and order](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/unfinished-work.md); [Studio guide](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/main/docs/STUDIO-GUIDE.md). No forced replay of Four Doors or answered sisters’ status. 1.14.88 abnormal-restart recovery is live, but physical iPhone verification remains open (73); this is not the scenic Continue feature.

## Sharp tongue: kind or sharp speech, a staple

**21 Dec 2026 · [A] Jessie:** a sharp-tongued way to speak is a staple mechanic for every playable character, not a one-scene feature ([decision](DECISIONS.md)). It replaces the idea of a plain insult button. **Status:** approved; the body controls already have it for Álvaro (D-pad right, `runSocial` insult/greet in `055zzz1`); not yet built for Lisuna or the supper. Lines below are drafts [G].

- **Player goal:** choose how a character speaks to someone, kindly or with an edge, and live with how people take it.
- **Inputs:** Y = the kind or ordinary option, as now. D-pad right = the sharp option, aimed at whoever is in view (the same button as Speak (rude) in the [body controls](../../CONTROLLER.md)). D-pad right + X stays the kind greeting. Touch and keyboard need an equal path.
- **World conditions:** the target is in view and able to hear. The line depends on who it is, the relationship and the moment. Children, the dying and the grieving get no sharp option.
- **Consequences:** most sharp lines are teasing that earns a laugh. Aimed at the wrong person or at the wrong time, they sting: a colder reply, lower approval, a remembered slight (`remember68`, `event71`). A few story moments offer a sharp answer as a real branch, for example when Ralena says “He left us.” after the memory: “Ena, inu” (yes, Mama), “You never tell me anything”, or silence, and the night carries which.
- **Character:** each character has their own edge. Lisuna teases and, when hurt, snaps; her recorded swears stay for danger and fights, never at the family table. Álvaro’s rude speech keeps its own lines.
- **Pose/animation:** a head tilt or chin lift on the speaker; the target reacts (laugh, flinch, stiff silence) through `poseBones:pose`.
- **Dialogue/sound/look:** one reply per target and tone, in the target’s own language (Keilan for Lisuna and her family, with English captions). Laughs and silences are as important as lines.
- **Saved fields:** an optional per-person count of sharp and kind remarks, and the branch picks (old saves load without them).
- **Notifications:** none. The reaction is the feedback.
- **Regression and QA:** a controller test per scene that uses it, checking the reply, the approval change and that nothing sharp plays at a forbidden moment.

Draft lines for the supper (Lisuna):

| Target | Lisuna (sharp) | Reply |
| --- | --- | --- |
| Ivo | “You eat like a goat.” | “A well-fed goat.” The table laughs. |
| Dara | “Is there any honey left, or did you drink it?” | “Cheeky. Just like your mother.” |
| Asha | “You tied it so tight my hand’s gone blue.” | “Then I tied it right.” |
| Ralena | “You count the bread like someone’s going to steal it.” | “Someone usually does.” Colder for a beat. |
| Ralena, at “He left us.” | “You never tell me anything.” | No answer. Lisuna leaves the table angry. |

## Controller and device contract

Keep agreed core ABXY behavior: Menu pauses, hold Menu Creative; D-pad Down Build Book, hold Down Inventory; A select, B leave/cancel, Y interact. Later body controls shift particular actions; read [current controller](../../CONTROLLER.md) and [body control plan](../../plans/BODY-CONTROLS.md), not only historical 1.10 notes. Preserve ordinary touch and phone access; don't require a touchpad. Test actual results, not a button press alone.

## Shared sources

[Controller](../../CONTROLLER.md), [MISSION-CRAFT](../../MISSION-CRAFT.md), [BODY-SHAPE](../../BODY-SHAPE.md), [COOKING](../../COOKING.md), [FIRE](../../FIRE.md), [WORLD-SERVICES-AND-SAVES](../../WORLD-SERVICES-AND-SAVES.md), [CARRY-BATH-WARDROBE-PETS](../../CARRY-BATH-WARDROBE-PETS.md), [IPHONE](../../IPHONE.md), [DEV-TOOLS](../../DEV-TOOLS.md), [source index](../../../source/main/INDEX.md), [tests index](../../../tests/README.md).

Maintenance: for each new mechanic, specify player goal, inputs, world conditions, gameplay consequences, pose/animation, dialogue/sound/look, saved fields, notifications, regression and QA evidence. Keep this summary and primary feature record together. Do not claim controller hardware or release performance from a software fixture.
