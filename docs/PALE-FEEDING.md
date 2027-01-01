# Pale feeding: performance and gameplay

This extends the game's existing consumption ledger (`eatCorpse71`, `feedLiving71`, `memoryMeal71`), individual trust (`bondFed72`), cognition (`mind72`) and adult Pale relationships/families. It does not create a second progression or offspring system. Consuming distinct people already carries memories and increases cognition; that is Esmaru's fiction, not a claim about real biology.

**What they eat (Jessie, 29 Dec 2026): "They do not want animal meat, they will only eat humans."** Said about Halen Reed, who tried many times to feed his brother Joss animals ([HALEN.md](HALEN.md#his-brother)). It holds for every Pale: an animal, alive, dead or cooked, is never an offering, and none of them hunts the herd.
Checked in the sources the same evening: nothing makes a Pale eat an animal; the feeding below knows people's remains and living people only.

**They eat each other when nobody else is left (Jessie, 1 Jan 2027, a yes to the proposal).** The Pale are still people, so one of them feeds another. It is a last resort in lean times and not the usual thing, so that they still hold together. Not built yet: row 100 of the [work sheet](unfinished-work.md) builds it on the hunger (`PALE16`) and the feeding below.

**Who lies there follows who lives there (Jessie, 1 Jan 2027).** "make sure that, the ones that are there are reflective of the population, and if there's nobody, like, most of the time they won't eat the originals, so like they won't start to see, like, settlers start to get eaten until settlers actually come." Then: "that cannibal system [...] where they eat each other if there's no food, I want that to reflect. So it should show pale ones wearing the specific clothing." And what it comes down to: "at the beginning of the game, there is no settlers. So most of the bodies that you see at the beginning are going to be other pale ones that they started to eat."

- **From the start until the first settlers' ship has landed:** most bodies in and around the caves are Pale Ones whom other Pale Ones have eaten, in what they wore when they lived. They were Originals, so that is the grass skirt, the hide, the wrap. No settler and no Castilian clothes among the bodies, the old bones or the Pale Ones themselves. The living Originals are seldom taken.
- **Once settlers have landed:** settlers are among the eaten, and later among the Pale, in shirt, shift and hose, in step with how many of them live on the island. Not all at once: those who lay there before stay who they were.
- **A person the story names is the exception** (Íñigo de Varela, one of the six Castilians left on the beach fifty years before Mateo: [SECOND-SHIP.md](SECOND-SHIP.md)).
- **One count for everybody:** `HH.paleMade16.crowd()` (`055zzzzzzze`, row 99 of the work sheet, on its branch until it is on main) gives the proportions and holds Castilians at nought until a ship has landed. Ask it instead of throwing a people yourself.

## Playing the loop

With a knife equipped, interact with an adult person's remains and choose **Prepare the remains for a Pale**. Preparation takes time, uses the filmed tool-hand motion, and can be cancelled by moving or fighting. Partial preparation remains on the body; finishing makes it ready. The existing carry/set-down flow retains that state.

Offer nearby remains directly, or carry and lay them down using the existing offering action. The Pale approaches, crouches and feeds. An unprepared offering takes longer and uses the braced pulling performance. The existing living-captive offering now also has a visible feeding interval. Damage, a disturbed victim, removal of the remains or a close bright-light threat interrupts feeding. The original consumption, infection and memory logic runs only on completion. Physical remains stay available for recovery or burial and cannot count as another meal. A completed whole-body offering grants **+75 trust**, capped at 100, and the existing named-hearth regard once. Autonomous meals do not award the player trust.

**Read their reaction** shows trust and cognition and explains that shared time and the existing relationship choices govern families. The existing trust threshold for the adult night/relationship choice is 90; cognition stages remain speaking at 2 and whole at 5. Existing conception, pregnancy, inheritance, hybrid and birth rules remain in place. Food does not instantly produce a child.

Hungry Pale can independently notice nearby adult remains, walk over and feed. This is randomized and limited to three active scenes. The existing missing-person/predation system still supplies island victims: when its feeding outcome is due nearby, the victim and Pale are visible for an interruptible interval instead of the outcome being restricted to offscreen. Interrupting that scene releases its captive and records a rescue. Unobserved outcomes retain the original system. No random townspeople are manufactured or deleted to decorate a feeding scene.

With the same knife interaction, **Cut flesh** uses the existing two-portion yield and three-cut limit. Portions enter the bag, can be given raw, cooked at a lit fire, eaten, or offered cooked. Moving away from the fire cancels cooking. Raw/cooked source queues preserve the originating person: multiple portions of the same person cannot create extra distinct-person cognition. The named Pale brain reads acquired cognition without rewriting its baseline. Handling remains leaves persistent blood/remains evidence; bags and cooking do not conceal it. Witnesses remember the suspicion and flee home. See [river bathing](RIVER-BATHING.md) for full washing, smell and captured social reactions.

## Captured references

| Clip | Reviewed game window | Retargeted material |
| --- | --- | --- |
| IMG_2530 | 4.80–16.00 s | Crouched reach, hand-to-mouth movement, head and fingers; 169 samples |
| IMG_2530 | 20.00–31.00 s | Bracing, pulling and feeding from the side; 166 samples |
| IMG_2533 | 4.00–9.80 s | Crouched tool study; 88 samples |
| IMG_2531 | 0.60–4.50 s | Camera-relative tool-hand path/grip study; 59 samples |
| IMG_2532 | 0.50–4.30 s | Second camera-relative tool-hand study; 57 samples |

Holistic returned pose/world tracks on 613/629 samples of IMG_2530 and 377/457 of IMG_2533. The dedicated hand tracker detected a hand on 85/95 samples of IMG_2531 and 71/87 of IMG_2532. Counts describe returned landmarks, not perfect accuracy. Occluded limbs fade toward a documented rest. Hip-local leg fitting permits deep crouches; the rig lowers the pelvis with leg reach. Source videos and raw landmarks stay outside the repository. The first-person references estimate image-plane paths; they cannot measure depth, tissue resistance or applied forces. The runtime uses the filmed wrist path with the game's existing safe tool grip.

The studio adds **Feeding · reach and eat**, **Feeding · brace and pull**, and **Preparation · tool study**. Reference timing bypasses the added feeding time warp. The heightened version introduces a resisted-contact pause and a slower loaded pull, then a release. These timings are authored rather than measured injury mechanics.

## Research and visual decisions

- OpenStax, *Anatomy and Physiology 2e*, [small and large intestines](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines), describes the intestines' supporting attachment. The visual starts with tethered tissue, then a freed end sags; it is not an infinitely stretching loose cord.
- Shergold and Fleck (2004), [*Mechanisms of deep penetration of soft solids*](https://doi.org/10.1098/rspa.2004.1315), models deformation and fracture work rather than effortless travel through empty space. It motivates anticipation, a contact plateau and follow-through. The paper's idealized materials/tools are not a universal human injury-force calibration; no exact force or procedural injury model is implemented.
- Flash and Hogan (1985), [*The coordination of arm movements*](https://doi.org/10.1523/JNEUROSCI.05-07-01688.1985), reports smooth point-to-point reaches with bell-shaped speed profiles. The captured coordination remains the base rather than adding high-frequency limb jitter throughout.
- Baskurt and Meiselman (2003), [*Blood rheology and hemodynamics*](https://doi.org/10.1055/s-2003-44551), describes shear-dependent blood viscosity. The game approximates wet droplets and spreading/darkening pools; this source does not establish a calibrated external-bleeding or ballistic simulation.
- Müller et al. (2007), [*Position based dynamics*](https://doi.org/10.1016/j.jvcir.2007.01.005), provides the constraint-based simulation approach used for bounded secondary motion.

The guts are a short constrained chain with damping, gravity, a fixed length, floor contact and a release phase. Its held end follows the rendered wrist rather than an unrelated sine wave. Small wet lobes and a dark cavity sit at the feeding source. Droplets fall and add to bounded pools that spread and darken; reduced motion omits emitted droplets. Geometry and effects are stylized for the game's renderer, not anatomical or fluid validation.

Transient scenes/reservations are cleared when a world changes and do not enter saves. Existing consumption and trust records remain authoritative. Preparation/depletion flags extend the existing body-save records and survive carrying and save/load. Pools/droplets are capped; raw video, inference, camera access and tracking models are not shipped.

## Reproduce

Use the existing `tools/mocap/requirements.txt` environment. Track IMG_2530 and IMG_2533 with `track.py`, the two first-person clips with `track-hands.py`, then run:

```sh
python tools/mocap/build-feeding-takes.py /private/capture source/main/055zhc-feeding-take-data.js
ESBUILD=/path/to/esbuild python build.py
CHROMIUM_PATH=/usr/bin/chromium node tests/pale-performance.cjs
```

The integration check exercises interruption, completion, reservations, repeated-consumption prevention, trust/cognition progression to existing family thresholds, autonomous meals without player credit, age checks, finite tracking and bounded secondary simulation, plus the existing phone-face/body/encounter checks. Studio and in-game startup renders require visual inspection as well.
