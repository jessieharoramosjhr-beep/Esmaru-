# The canoe: leaks, bailing and patching

**Maintenance — [Gameplay Brief](briefs/current/GAMEPLAY-BRIEF.md), [World Research Brief](briefs/current/WORLD-RESEARCH-BRIEF.md).** Record boat source, leak/bail/repair rules, route integration, poses and controller test. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

Why: Jessie (15 Dec) could not tell what "Patch and bail" did, and it did not work. It was one button, only from the
bank, that cost 2 logs and a rope even on a sound hull. Out on the water a leaking canoe (it floods in 12–60 s below 35%
hull) could not be saved at all. Now bailing and patching are separate, as they are on a real boat
(`source/main/055zo-canoe-timber.js`).

## Sources

- **[S] Canary pine pitch:** pine pitch (*pez*, *brea*) was boiled out of the Canary pine's resinous heartwood (*tea*) in
  pitch kilns (*hornos de brea*, *peguerías*).
  - Tenerife's kilns date from the late 15th century to the 17th.
  - Pitch was used above all for caulking ships: *calafatear*, sealing the seams with pez, tallow and tow (*estopa*). It
    was continual repair work, because shipworm bored the planking.
  - A 1522 contract hires three caulkers with 95 quintales of pez; a 1524 contract is for two pitch kilns.
  - Viña Brito & González Rodríguez, *Hornos de brea en Tenerife* (Revista de Historia Canaria, 2008), RIULL:
    https://riull.ull.es/xmlui/handle/915/13499 . Viña Brito, *La pez, un complemento a la economía de Tenerife hasta
    mediados del siglo XVI*.
- **[S, general, not dugout-specific] Field repair:** warmed pitch is pressed into cracks; larger damage is reinforced with
  fabric worked through with pitch.
  - Product and craft sources: https://www.canadianoutdoorequipment.com/visk-canoe-pitch-natural-water-sealant-repair.html ,
    https://canoemuseum.ca/being-prepared-backcountry-canoe-repairs-before-duct-tape/ .
  - Dugouts check and crack as their moisture changes (Canadian Conservation Institute, Notes 6/3):
    https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/canadian-conservation-institute-notes/care-canoes-kayaks-umiaks.html .

## What the game does

- **[G] Bail:** scoop the water out, aboard or from the bank, at no cost.
  - Hands: 5% of a full hull a second. A bowl or gourd: 12%.
  - The leak below 35% hull is 1.5–8% a second, so under about 20% hull it comes in faster than hands can throw it out.
    The game says so, and the shore is the only way out (failing forward: swim, then rebuild).
  - Moving the stick stops bailing, so you either paddle or bail.
- **[G] Patch the hull:** 1 rope (picked apart for tow) and 1 log (its heartwood boiled for pitch). Offered only when the
  hull is hurt.
  - On the bank it makes the hull sound (9 s). The canoe is hauled up and tipped out first, to reach the seams, so it
    comes back dry. [G: a dugout is worked on out of the water; caulking wet seams does not take]
  - Afloat it is a stopgap (6 s): the hull goes to 45%, which stops the leak, and the game tells you to patch properly
    on the bank.
- **Gaps:**
  - No source on how Canarian or Castilian small craft were bailed in the 1400s. The bailer is an inference from common
    practice.
  - Pitch boiling is folded into the patch; there is no pitch kiln in the game yet.

## Two loads at the landing

- [S] The game bible (First Light and the Dark Path), the controller brief (opening shore)
  and the reference art brief (wear and weight) guide the scene. The existing shore start
  in 052 sets aside bread and logs from the shared store and draws two tied loads.
- [G] Bread comes off first. Each two-second lift finishes with a handoff. Walking away
  keeps finished work, like the interrupted bailing described above. The remaining cargo
  in the shore save is the manifest. Only an empty canoe triggers the crew's question.
- [G] The timing, gestures and three witnesses' words are staging choices. No historical
  evidence is claimed for this sequence or the way these supplies were handled.

## Reading the beach

- [S] The coastal reference in 038 and the Anaga notes in 055j distinguish basalt sand,
  rounded callaos and sheltered golden beaches. See [the cave research](SEA-CAVES.md)
  for the local rock and water references. The reference art brief calls for natural
  daylight and muted earth colours.
- [G] Keep the basalt dark. Replace the timed sparkle with sparse mineral flecks
  that fade with distance, and reflect a little sky at grazing angles in the existing
  moving wash. No extra light, render pass or texture. Use the recorded reaching
  gesture in 055t for the first-person handoff, paced by the same clock as the body.
