# The ship's company: six new people

Task 10. Jessie, 25 December 2026: "Start making models for the Castilian crew and Mateo now". 28 December: "Yes do the crew as you work on the eagle eye".

**Tags.** **[J]** Jessie's own words. **[S]** sourced. **[G]** our own guess from sourced facts. Sources: `docs/research/CASTILIAN-CREW.md`, `CASTILIAN-DRESS.md`, `WORKING-HANDS.md`. The long casting sheets, one for each, are on the branch `claude/quirky-shannon-679xsr` in `handoff/2026-12-26/crew/`.

Mateo and Gil were done before. These six now have their own face, hair, body, hands and sewn clothes, instead of the old shared figure.

| | Age, height | Face and hair | Clothes | Hands |
|---|---|---|---|---|
| **Fray Tomás**, the friar who keeps the Book | 45, 1.64 m | Broad and rosy, a shaved crown with a ring of brown hair, short round beard | A habit of undyed dark wool mended many times, cape and hood, a rope with three knots, sandals | Ink on the writing finger |
| **Diego**, fisherman | 52, 1.66 m | Long hollow face, white crop, white stubble | Hemp shirt yellow with salt, a short olive-brown country coat with a salt line, patched grey hose, bare feet | Left hand: the little finger gone, the ring finger short. **[J]** "Keep Diego's fingers as is" (`docs/DIEGOS-HAND.md`) |
| **Inés**, baker and builder of households | 31, 1.63 m | Long oval, green-hazel eyes, hair in a low knot under a tied cloth | Her wine-brown gown laced in front, once her red wedding gown [G], a tow-linen apron with a burn hole | An old burn on the right |
| **Battista**, Genoese pilot and trader | 42, 1.70 m | Square and full, black hair, a flat black moustache | A long blue coat bleached by sun, tide lines at its hem, dark doublet with buttons, pale knitted cap | The pale band of a missing ring |
| **Samuel**, physician | 46, 1.69 m | Thin, high temples, grey clipped beard, dark eyes | A physician's long black gown gone brown over a rust doublet, round cap, soft boots. No badge, nothing that marks him | Ink and the stain of herbs |
| **Arkaitz**, hired crossbowman, a Basque | 35, 1.80 m | Long narrow face, grey eyes, black hair tied back, clean-shaven | A brigandine of small riveted plates faced in black, tan doublet, close felt cap, long knife | Calluses of the bow |

## How it is made
- **People:** `tools/people/cast/<name>.py` and `company.py` (heads and measures), `beards.py`, `lids.py`; hair in `tools/hair/styles/` (all twelve new styles are kept for anybody, as Jessie asked on 24 December).
- **Clothes:** `tools/wear/sets/<name>-day.py`, sewn and hung by `cut.py`; the plates in `plates.py`. What went wrong and how to avoid it: `tools/wear/README.md`, "The ship's company".
- **Hands:** `source/main/055vb-own-hands.js`. How to write a list for somebody: `docs/HANDS.md`.
- **In the game:** `055zzz7b-people.js` (who has a model), `055k-peoples-looks.js` (far off, the plain figure has the same colours), `055zzz7k-wear.js` (clothes). They are as broad as they were made: the old figures were drawn 7% narrower.
- **On phones:** the face and body pictures are pressed (`tools/astc/press.py`), a third of a MB each on the chip instead of 5.3. The finer 2048 face is only for chips that read pressed pictures and are not phones.

## Not there yet
- Fray Tomás's second tunic under the habit [G]; one sees only its neck and wrists.
- Arkaitz's crossbow, iron hook, cloak and helmet, and his clothes for camp, night and boat.
- The new eyes and mouths for close-ups (`docs/research/EYES-AND-MOUTHS.md`) are on the same branch.
- Samuel's stoop: 171 cm straight, 168 as he stands. The rest of the bend belongs in his poses.
- **For Jessie:** is every face right, and does Fray Tomás keep the beard or is he shaved?
