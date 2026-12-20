# Esmaru — Living gameplay and controller brief

Read together with [Game Bible](GAME-BIBLE.md), [current Story](STORY-SCRIPT.md), [development](DEVELOPMENT-BRIEF.md) and [original controller brief](../source-text/gameplay-controller.md).

**20 Dec 2026 · [The Sisters](STORY-SCRIPT.md)** [G] In the gameplay branch, use Y/E to talk, then a fresh press near Hesa to reach. Crouch with B/C and use real cover. Track by sight. Holding RT/F commits to confrontation. A fresh press to fight back changes capture to death. Retry at the names. [Sources and decisions](DECISIONS.md)

## One living island

Weather and a 32-day year drive the field, coast, people and sickness. Food, water, injury, warmth, physical access, path and actual resources are part of gameplay. Death is permanent for NPCs and bodies persist; the heir may continue. Never add an isolated feature that doesn't interact with shared systems.

- **Narrative:** Choices preserve witness memory and approval. Missions finish, retry or skip after repeated failures according to authored rules. Explore between missions. Avoid omniscient quest markers or arbitrary character knowledge; alternate paths remain playable.
- **Settlement:** Water drawn after the households, tools and resources physically available, real materials and build day, occupants arrive, cooking uses real catch/fuel, meal consumes portions, guard must reach site. Earlier guest/conqueror routes are now one dynamic Story.
- **Assembly:** at least four eligible adults to form; vote majority of eligible, minimum three present, nominees must arrive. No timer-only votes or conjured food. Each resident served once; children can eat but not stand/work/vote in assemblies; captive residents excluded from ballots. Public memory of broken promises survives later repair. Creative pauses deadlines and retains world changes.
- **Body/health:** injuries, hunger and sickness use shared MORTAL16, SICK16, ROT16. Fever from every Pale bite is approved but not yet implemented; care helps, no guarantee. Do not make all bite routes mandatory. [Decisions](DECISIONS.md).
- **Coast/land:** canoe leaks and patching, surf and dangerous terrain, swimming, paths and seasonal water. Use the existing collision/support model. [Canoe](../../CANOE.md), [sea caves](../../SEA-CAVES.md), [worn paths](../../WORN-PATHS.md).
- **Movement and interaction:** Use the common pose/body controller, actual work and actor location. Existing statuses (custody, knockdown, death) must not be bypassed by a new input lock. Consult current button map before modifying it.

## Controller and device contract

Keep agreed core ABXY behavior: Menu pauses, hold Menu Creative; D-pad Down Build Book, hold Down Inventory; A select, B leave/cancel, Y interact. Later body controls shift particular actions; read [current controller](../../CONTROLLER.md) and [body control plan](../../plans/BODY-CONTROLS.md), not only historical 1.10 notes. Preserve ordinary touch and phone access; don't require a touchpad. Test actual results, not a button press alone.

## Shared sources

[Controller](../../CONTROLLER.md), [MISSION-CRAFT](../../MISSION-CRAFT.md), [BODY-SHAPE](../../BODY-SHAPE.md), [COOKING](../../COOKING.md), [FIRE](../../FIRE.md), [WORLD-SERVICES-AND-SAVES](../../WORLD-SERVICES-AND-SAVES.md), [CARRY-BATH-WARDROBE-PETS](../../CARRY-BATH-WARDROBE-PETS.md), [IPHONE](../../IPHONE.md), [DEV-TOOLS](../../DEV-TOOLS.md), [source index](../../../source/main/INDEX.md), [tests index](../../../tests/README.md).

Maintenance: for each new mechanic, specify player goal, inputs, world conditions, gameplay consequences, pose/animation, dialogue/sound/look, saved fields, notifications, regression and QA evidence. Keep this summary and primary feature record together. Do not claim controller hardware or release performance from a software fixture.
