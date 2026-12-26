# Don Álvaro — supplied body and hair

> **Out of date since 25 Dec 2026.** He has a new body, face and hair made for the game ([MATEO.md](MATEO.md), section 4; `055zzz7l-mateo.js`, `tools/people/cast/mateo.py`). What this file
> describes is still loaded: it is drawn far away and if a new file never comes, and the old garments and the bow, sword and climbing poses were fitted on it.

The author supplied `Don_Alvaro_2K.zip` and `Don_Alvaro_Hair_Codex.zip` (containing `Don_Alvaro_Hair_2K.glb`) and directed that these be used for Álvaro. They replace the earlier procedural appearance study as the founder's visible model. This latest hair replaces the earlier normal-map-only hairpiece. Original GLBs are retained in `source/characters/don-alvaro/`.

The body contains 10,000 triangles, a 52-joint Mixamo-style skin, and 2K albedo, normal and roughness maps. Its walking and running clips remain in the source GLB. Runtime uses the existing game pose system so traversal, combat, carrying, bathing and finger poses share one skeleton; the asset's proportions are retained and its overall height is normalized to 1.72 m. Four influences per vertex are retained. The separate hairpiece has its supplied 2K albedo, normal and roughness maps; it is fitted to the supplied scalp, and parented to the head joint. A scalp cap fills gaps beneath the roots. The author chose to keep the supplied golden-brown colour. Internal hair faces crossing the forehead/eye region after fitting are excluded.

This export has **no facial blendshapes or facial bones**. It does not support transferring the detailed facial mocap as supplied. Head and body motion work; facial expression shapes must be authored for this mesh before claiming the earlier detailed lip, cheek, eyelid and brow capture works on it. The source's painted face and eyebrows are retained, with the reference's fixed right-cheek beauty mark added on the head's local surface. Clothes and disguise design remain deferred at the author's request; this asset currently displays its supplied linen undergarments. NPCs and heirs retain the existing character renderer.

## Rebuild

Run from the repository root:

```sh
blender -b -t 2 --python tools/alvaro/export_model.py
python tools/alvaro/export_hair.py
ESBUILD=/path/to/esbuild python build.py
```

The exporters generate the runtime mesh buffers, separate carrying-arm buffer, fitted hair/scalp buffers and extracted texture maps under `game/characters/don-alvaro/`. The original source GLBs are not downloaded by the game. The dedicated first-person tool hands retain their existing renderer and contact animations; the imported arm buffer is used by the body-carrying path. Runtime texture bindings are restored after drawing so the character cannot overwrite terrain or shadow textures. The existing dirt, blood and bathing wetness values also reach the new material. A failed asset load records `ALVARO_MESH.error` and leaves the previous renderer available.

`?charlab&alvaro` shows the supplied founder head; `?charlab&alvaro=body` shows the full supplied model. These views do not modify a saved wardrobe. `node tests/controller-alvaro.cjs` exercises the live Xbox Gamepad API paths for camera switching, movement, first-person camera mode, manual saving and restoration. The controller is emulated; no physical Xbox controller is attached to this environment.

## Clothing: the supplied medieval outfit

The author supplied `medieval_clothing_ass.zip`, a static Meshy FBX of 4,345 vertices with no skeleton: doublet, open coat, sleeves, hose and boots, belt with pouch and dagger, and a flat cap. The original FBX and its maps are kept in `source/characters/don-alvaro/outfit/`. It is now Álvaro's everyday clothing (`alvaroMedieval1`); the earlier note that clothing was deferred no longer applies to him.

`tools/alvaro/export_outfit.py` (Blender or the `bpy` module) fits it to the supplied body:
- The body's arms are posed 50° below horizontal.
- The garment is mapped by landmarks (sole, crotch, armhole, shoulder, collar), with one lateral scale. Each sleeve is moved from its own armhole-to-cuff axis onto his shoulder-to-wrist axis.
- Each vertex's distance from the skin is remapped monotonically, so the layers keep their order and stay outside the body.
- Weights are blended from the nearest body surface in the right region (sleeves on their arm, hose on the legs).
- The result is un-skinned to bind and re-skinned to the game's arms-down rest, exactly as the body is.

Like the native garments, hanging cloth carries a sway weight. The coat and doublet skirts grow toward the hem, and the pouch and dagger toward their bottoms. The runtime drives it with the same per-person clothing spring and breeze (`cloth105Sway`, `uSw`). The coat skirt follows the thigh on its side, as native skirts do. This is skinning plus the game's spring sway, not a cloth simulation.

The cap is fitted around the outside of the supplied hairpiece at the brow band and parented to the head joint. [S] The supplied hat.bin rim rises from about 115 mm at one temple to 150 mm at the back. [G] Keep the dark root mesh intact and trim only the outer curls with a sloped head-local plane overlapping that rim. Skin under the outfit is drawn 1.6 cm inside it, in the cloth's dark under-layer colour, so small gaps read as shadow rather than holes. Feet under the boots are hidden.

At any water's edge, **Look at your reflection** opens a mirrored view from the water. There he changes clothes, takes the cap off or puts it on, and turns the view around himself.

`?charlab&alvaro=body&outfit=on` (or `outfit=nohat`) shows the outfit in the character lab. Rebuild with:

```sh
python tools/alvaro/export_outfit.py      # after export_model.py and export_hair.py
```

## Earlier reference research

The following notes informed the earlier reference study. They are not claims that the supplied AI mesh is an exact historical reconstruction.

## Historical checks and limits

- National Gallery, **Bartolomé Bermejo, Saint Michael Triumphs over the Devil (1468)**: https://www.nationalgallery.org.uk/paintings/bartolome-bermejo-saint-michael-triumphs-over-the-devil . The gallery identifies the human donor Antoni Joan, lord of Tous, describes his silk-brocade robe, and identifies his heavy gold chain and sword as knightly status signals. This is a primary museum catalogue, read directly. The work comes from near Valencia and is nineteen years later than 1449; it supports a broad Iberian elite-material context, not an exact 1449 Castilian haircut. The angel is an idealised religious figure, not a documentary portrait of a working man.
- **Jorge Inglés / Gozos de Santa María altarpiece**, commissioned before June 1455, supplies a much closer Castilian context. Secondary overview: https://en.wikipedia.org/wiki/Jorge_Ingl%C3%A9s . It links the Prado's account of the commission and the portraits of the Marquis of Santillana and his wife. Direct Prado access returned HTTP 403 in this environment, so its text has not been represented as independently read. Catalogue link for later review: https://www.museodelprado.es/en/whats-on/new/the-museo-del-prado-will-be-exhibiting-the-first/55cfd0b5-bf61-47b3-b83e-306b900da5ed . The elite sitters' dress is not evidence that every Castilian wore the same clothes or hairstyle.

Natural ear-to-nape waves and a clean-shaven young face are plausible choices. (Since 25 December 2026 he lands with a goatee, as Jessie decided: "it's his way of rebelling as he does". `docs/MATEO.md`, section 1.) The precise parting, curl arrangement, hair density and body proportions remain artistic decisions rather than verified historical facts. Avoid treating modern labels such as “2B–2C” as period terminology. Rich brocade, formal chains and ceremonial equipment require separate status/costume review when clothing work resumes; none has been applied in this pass.

## Hair construction study

Stan Prokopenko, **How to Draw Hair**, lesson notes (read directly): https://www.proko.com/course-lesson/how-to-draw-hair/notes . The lesson treats hair as sculpted volumes over the head, describes locks as ribbons with thickness, and places strand texture after the large forms and light/shadow design. It recommends varied overlaps, restrained texture in shadow, and a graduated connection to the skin instead of an outlined wig edge.

Applied to the supplied wavy-hair reference: establish the ear-to-nape silhouette and off-centre part; shape overlapping, broad, shallow locks with S bends; taper and stagger ends; use fine lengthwise grooves and restrained highlights after the volumes read. S-curve placement and the specific haircut are an interpretation of the author's sheets, not a hairstyle prescription from this general drawing lesson. No tutorial illustrations or meshes were copied into the game.

The face study also uses authored brow proportions and fine surface hairs, a fixed right-cheek beauty mark, and smaller almond-shaped eyes. These details use the expression mesh's rest coordinates so they remain attached during animation.

## Digital painting and eyebrows

- Eridey, **How to Draw Hair: 3 Tips for Beginners**, Art Rocket / Celsys: https://www.clipstudio.net/how-to-draw/archives/159719 . Read directly, including the “How to Draw Wavy Hair” section: establish the main lock as an S-shaped silhouette; let smaller strands follow that rhythm with variation; add a few opposing strands; use overlapping layers and value changes to describe depth. Establish the hairline and parting first, and let locks wrap around the head with volume above the scalp.
- Esseyli, **How to Draw Hair in Manga and Semi-Realistic Styles**, Art Rocket / Celsys: https://www.clipstudio.net/how-to-draw/archives/162964 . Read directly. The semi-realistic section paints the overall shape before progressively smaller details, establishes a coherent light source, and explains that added strands cannot repair a weak underlying shape or lighting design. Digital layers, clipping, and restrained value changes support revision and control. We apply these painting principles to the mesh and its surface detail, rather than copying the article's illustrated hairstyle.
- YunYiiYeh, **Character Makeup Drawing Techniques**, section 2.1 “Drawing Eyebrows,” Clip Studio TIPS: https://tips.clip-studio.com/en-us/articles/16997 . The public English page is machine-translated from Traditional Chinese. Read directly: separate brow head, arch, and tail; use slightly curved root-to-tip pencil strokes, thicker at the root and thinner at the tip; allow controlled irregularity; keep a soft base under the strokes. It is a makeup tutorial: only its brow construction and brushwork are used here; no makeup is added to Álvaro.
- Stan Prokopenko, **How to Draw Eyes — Anatomy and Structure**, eyebrow section: https://www.proko.com/course-lesson/how-to-draw-eyes-anatomy-and-structure/notes . Read directly. Brows sit on the brow ridge, generally peak toward the outer end, and thin/lighten toward the tail. Placement must be judged together with the eyes and the socket.
- Miyuli, **5 Tips on How to Draw Eyes Easily**, Art Rocket / Celsys: https://www.clipstudio.net/how-to-draw/archives/155631 . Read directly. Judge eyes and brows as one connected facial region; maintain the spherical eye and lid structure in three-quarter views; check expressions rather than making isolated decorative features.

The brow surface is an original deterministic digital paint texture: a soft translucent base followed by varied, slightly curved, tapered strokes. It is mapped to the skin's rest coordinates and uses mipmaps to soften fine strokes at gameplay distance. The supplied reference determines his particular brow height and arch; tutorial generalizations about gender do not override that reference. The hair study remains a stylized real-time asset, not a claim of identical concept-sheet rendering quality.
