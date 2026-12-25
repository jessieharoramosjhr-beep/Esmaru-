# Aulinai is one of the Pale

Jessie, 24 Dec 2026 (after seeing her brown): **"make sure aulinai has pale skin"**. This stands above every other line about skin in these files.

What the story says of her:
- docs/LISUNA.md: "Aulinai, nineteen, was her childhood friend. She went missing and came back Pale." docs/LISUNA-HANDOFF.md: she "is starving. The Pale are still human, remember their lives and need human flesh."
- The ravine (055zzz6): "Aulinai. Her wrists are thinner than the knots on her ochre wrist cord. She tries to speak. Only air comes out. She keeps looking past me, towards the water." She never speaks. She moves as the Pale do (055zi, `pale:{k:['tilt']}`).
- Before: she climbed trees, tied knots with her teeth, "used to put her whole face in the spring and come up laughing with her hair full of water", strung tiny holed shells on her hair.
- The Art Brief on the Pale: "Chalk pale skin, ribs showing, bands of red ochre and soot hand prints, dirt up the shins, rags of the clothes they wore when they turned. Unsettlingly human, not a zombie or a monster." (Her own paint and clothes are not decided: no ochre bands or hand prints on her; dirt on shins, hands and feet is right.)
- Later her body lies on the first strand (055zzza, 055zzzc:813): the same girl.

The colour. The game turns an islander Pale with `turnedDNA` (011:551): 28 % of their own brown, 72 % chalk (.80,.788,.744). For her that is **sRGB (184,170,154)**, in her dna `skinRGB:[.72,.668,.604]` (the lead is putting that into 052, 055zzza and 055zzzb now, in the main checkout too). Aim there for face, neck, arms, hands, legs: clearly pale beside Lisuna in every light, also by the moon and by a lantern, because all her scenes are at night. Not pink, not a healthy fair European: the blood is gone from it.
- Thin skin over bone: grey-violet in the eye sockets, at the temples and under the cheekbones; faint blue-green veins at the temples, the side of the neck, the inner arm and the back of the hand; knuckles, nostril edges and ears a little darker and colder, not red. Lips grey-mauve, dry, cracked, over the whole lip.
- What the sun left: the freckles stay as faint grey-brown specks, so one still sees who she was.
- The light must not give the blood back: look at what reddens skin in LEADSKIN16 (055zzz7a: thin parts, the edge of the shadow) and in the painter (`red`, flush, lids) and keep it off her.
- Hunger: hollow cheeks and temples, collarbones, tendons of the neck, thin wrists. Still beautiful, still nineteen, still herself.
- Her eyes stay the brown Lisuna knows (Jessie has not asked for the Pale's white eyes), tired, a little dull, with dark rings. Hair, plaits and shells stay as they are.
- No blood on her. No gore. Always dressed.

Oswin (`pale.oswin-reed`) follows the same rule from his own brown, with the Pale's own eyes as the game gives them (`turnedDNA`: the last colour of EYE_COLS).

**Two versions of her (Jessie, 24 Dec, 22:45): "Keep the brown model too just in case we do flashbacks".** The brown one is stored as `aulinai-before` (tools/people/cast/aulinai-before.py, game/characters/people and hair). Do not touch those files. `aulinai` is the pale one. In the mapping: dna.storyWear16==='Aulinai' gives `aulinai`; with dna.before16 also set it gives `aulinai-before`.
