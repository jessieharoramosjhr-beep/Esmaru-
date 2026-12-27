# Gameplay and systems

[Production library](README.md) · [Engineering](engineering.md) · [Tests](testing.md)

## Controls, interactions and accessibility

- [docs/CONTROLLER.md](../../docs/CONTROLLER.md)
- [docs/HEIR-CREATOR.md](../../docs/HEIR-CREATOR.md): heirs' character creator, pad and touch
- [docs/CONTROLLER-FOLLOWUP.md](../../docs/CONTROLLER-FOLLOWUP.md)
- [docs/plans/BODY-CONTROLS.md](../../docs/plans/BODY-CONTROLS.md)
- [docs/IPHONE.md](../../docs/IPHONE.md)
- [docs/DEV-TOOLS.md](../../docs/DEV-TOOLS.md)
- [source/main/055zzz1-body-controls.js](../../source/main/055zzz1-body-controls.js)
- [source/main/055p-controller-resume.js](../../source/main/055p-controller-resume.js)
- [source/main/055x-jump-and-crouch.js](../../source/main/055x-jump-and-crouch.js)

## World services, saving and survival

- [docs/WORLD-SERVICES-AND-SAVES.md](../../docs/WORLD-SERVICES-AND-SAVES.md)
- [docs/CARRY-BATH-WARDROBE-PETS.md](../../docs/CARRY-BATH-WARDROBE-PETS.md)
- [docs/COOKING.md](../../docs/COOKING.md)
- [docs/FIRE.md](../../docs/FIRE.md)
- [docs/PALE-BITE.md](../../docs/PALE-BITE.md)
- [docs/PALE-FEEDING.md](../../docs/PALE-FEEDING.md)
- [source/store.js](../../source/store.js)
- [source/neighbourhood-stories.js](../../source/neighbourhood-stories.js)
- [source/main/055c-save-store.js](../../source/main/055c-save-store.js)
- [source/main/055d-save-points.js](../../source/main/055d-save-points.js)
- [source/main/055zzd-living-web.js](../../source/main/055zzd-living-web.js)
- [source/main/055zze-mortal-island.js](../../source/main/055zze-mortal-island.js)
- [source/main/055zzg-sickness.js](../../source/main/055zzg-sickness.js)
- [source/main/055zzj-hunger-and-body.js](../../source/main/055zzj-hunger-and-body.js)

## Combat and core design

- [docs/briefs/Esmaru-v1.10-Gameplay-and-Controller-Brief.pdf](../../docs/briefs/Esmaru-v1.10-Gameplay-and-Controller-Brief.pdf)
- [source/main/008-combat-v104.js](../../source/main/008-combat-v104.js)
- [source/main/040-anim-v119.js](../../source/main/040-anim-v119.js)
- [source/main/055zzzh-close-combat.js](../../source/main/055zzzh-close-combat.js)
- [tests/close-combat.cjs](../../tests/close-combat.cjs)
- [source/main/INDEX.md](../../source/main/INDEX.md)

Story implementation: [story](story.md). Use the shared systems and existing hooks; never add a parallel controller or persistence system.
