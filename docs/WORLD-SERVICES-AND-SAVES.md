# House services and world fixes — 1.14.1

**Maintenance — [Gameplay Brief](briefs/current/GAMEPLAY-BRIEF.md), [Development Brief](briefs/current/DEVELOPMENT-BRIEF.md).** Maintain save migration/compatibility, service changes, reproduction and verification. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

Build the house shell first. In the Build Book's Services page, choose an indoor service and then the house. Completed houses you own, and vacant town houses, can be assigned. Shared and privately owned homes retain their titles. Converting an occupied home asks before relocating its residents; it removes residential capacity. The house panel can change the service or return the building to housing.

Assignments reuse the game's service props as nonblocking, invisible anchors inside the house. Existing staffing, coverage, opening hours, education, campus, social consequences and service interiors remain responsible for gameplay. Fit-out costs are charged once per conversion, with normal ongoing upkeep. Old standalone facilities remain compatible with existing saves. Outdoor wells, churchyards and similar facilities remain outdoors.

European roof masking now derives from blueprint geometry rather than the old 13/14/18-block cutoffs. The three-storey French house was a concrete failing case: its construction roof reaches 15 blocks above its base. Skins hide those construction blocks while retaining their physical structure.

Manual saving captures the complete ordinary save plus live player/actor pose and health, and renders its thumbnail synchronously. Each save point retains its own snapshot. IndexedDB writes must finish before success or departure to the title screen; the save-point capacity prompt is resolved before leaving. A storage failure leaves the running game available for retry. Existing saves remain readable.

In first-person placement, tap RB for a quarter turn or hold it for smooth rotation. Release preserves the angle; aim/move to position the preview and press Y to place. House meshes rotate continuously; construction and collision use inverse-sampled voxel cells. Placement therefore retains the game's terrain, clearance and entrance rules. Fractional rotations and fitting visual angles persist in saved records.

The canoe excludes ordinary water inside a sound hull. Below 35% hull, a matching animated water surface rises inside it. At full flooding the hull sinks to the bed and releases its rider. Patching/bailing costs two logs and one rope. A replacement through Work & Farms / Boats costs eight logs and two rope and preserves the previous wreck. Both timed actions can be interrupted without spending their materials.

Fallen timber support uses the nodes and scale of the rendered trunk, including taper. Cutting requires an axe and removes both the trunk and its crossing support; the saved ecology record prevents repeat harvesting. Resting uses the existing seated action.

## Verification

`node tests/controller-world-fixes.cjs` drives the real menus, movement, building and combat paths through an emulated standard Xbox Gamepad API device. Fixtures arrange terrain, resources and initial contexts; they do not replace button actions. The checks cover manual save/return, thumbnail creation, traversal, service costs/assignment, tall-roof masking, held-RB/Y placement, canoe use/damage/sinking/replacement, storage failure and a fresh-page restore. Physical Xbox hardware is not attached to this environment.
