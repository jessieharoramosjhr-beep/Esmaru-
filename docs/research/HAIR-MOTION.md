# How real hair moves, and how Lisuna's hair copies it

Asked by Jessie, 22 Dec: "Research how actual hair flows and like hair physics and all that, and then try to use that
research to implement that." Built in `source/main/055zzz6z-hair-strands.js` (HAIR16) and drawn by
`source/main/055zzz7-lisuna-body.js`. Test: `tests/hair-strands.cjs` (motion) and `tests/lisuna-body.cjs` (in the game).

Tags: **[S]** sourced, **[G]** a game choice made from the sourced facts.

## 1. What a hair is
- A hair fibre bends like a beam: its bending stiffness is Young's modulus times the second moment of area, which for
  a round rod grows with the fourth power of the radius. Reported moduli are about 4 GPa (cortex) and up to 19.8 GPa
  (exocuticle) [S: J. Soc. Cosmetic Chemists, https://library.scconline.org/v029n08/33,
  https://library.scconline.org/v029n08/28].
- So a single hair hardly stretches, but over a long length it bends easily: long hair hangs on gravity and the
  shapes it rests on, while short hair near the scalp holds its style [G, from the r^4 scaling].
- Simulators model a strand as an inextensible rod with bending and twisting stiffness and a damping term
  [S: USPTO patent 8743124, https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8743124].

## 2. Hair hardly stretches: Follow The Leader
- Müller, Kim and Chentanez (2012), "Fast Simulation of Inextensible Hair and Fur" (VRIPHYS): each strand is a chain of
  particles; each particle is moved to its rest distance from the one above it (Follow The Leader). This gives zero
  stretch with one pass per frame. The dynamic form keeps velocities and corrects them:
  `v_i = (p_i - x_i)/dt + s_damping * (-d_(i+1))/dt`, where `d` is the position correction of the next particle
  [S: the equation as reproduced in https://github.com/clach/Realtime-Vulkan-Hair (README, "CorrectedVelocityUpdate");
  paper at https://diglib.eg.org/items/11db9962-07b8-46a1-ab46-ecc9ee05086d].
- One implementation reports `s_damping = 0.9` as the value that looked right [S, secondary:
  https://karthikriyer.github.io/blog/2023/hair-sim]. The method adds energy, which the damping hides [S: survey,
  https://arxiv.org/pdf/2610.09822].
- Gap: the paper itself could not be opened from this session (its host is blocked); the recommended damping value is
  from the secondary source.

## 3. Keeping a hairstyle: shape constraints (Tomb Raider, AMD TressFX)
- TressFX pulls each vertex back toward its styled position (global shape constraint, cheap, holds the overall style)
  and toward its styled bend in the frame of the vertex above (local shape constraint, keeps curls and bends). Order
  per step: gravity and integration, global shape, local shape, wind, length constraints, collision with capsules
  [S: Tomb Raider hair talk, Stuttgart 2013, https://www.slideshare.net/slideshow/hair-intombraider-final/20208628;
  TressFX 2.0, https://www.slideshare.net/slideshow/gs4147-billbilodeau/28502778].
- What we take [G]: both constraints, strong at the scalp and weak at the tips; length after shape; collision last.

## 4. Air
- Blender's hair dynamics expose "air drag" (how thick the air is around the hair, which makes it move more slowly)
  and "internal friction" [S: https://www.blender.org/manual/en/physics/particles/hair/dynamics.html].
- Clump damping in one validated model is split into friction between hairs and friction against air, each tuned by
  comparing to real clumps swinging on a pendulum [S: USPTO 8743124].
- What we take [G]: drag against the moving air, using the island's own wind field (`wind117`), so the same gust moves
  cloth and hair. Drag is set so that at 5 m/s the hair leans about 22 degrees back from hanging.
- Gap: no measured trailing angle of long hair at running speed was found; 22 degrees is a judgement.

## 5. Friction between hairs: clumps
- Petrovic, Henne and Anderson (2005), "Volumetric methods for simulation and rendering of hair" (Pixar): hair-hair
  friction is a smoothing of velocities over nearby hair, so strands that touch move together
  [S: https://graphics.pixar.com/library/Hair/paper.pdf, as used in https://github.com/clach/Realtime-Vulkan-Hair with a
  mix of about 0.05].
- A volumetric hair patent approximates the same loss with drag toward the average velocity of neighbours
  [S: USPTO 7468730, https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7468730].
- What we take [G]: each guide's velocity is mixed 6% per step toward its neighbours', so the hair moves as a mass and
  falls onto itself instead of each lock on its own.

## 6. Waves and curls spring
- Super-helices (Bertails et al. 2006) model a strand as a piecewise helix; curly hair behaves like a spring, and the
  natural curl is set from the radius and step of the real helix near the tips. Validated against real hair
  [S: https://hal.archives-ouvertes.fr/inria-00384718; https://history.siggraph.org/?p=113612].
- What we take [G]: Lisuna's hair is wavy ("Midnight Waves"), so each segment may bunch 5% or stretch 2.5% and springs a
  third of the way back each step; her waves give a little bounce on each step.

## 7. How it should read: follow-through and drag
- Follow-through and overlapping action (Thomas and Johnston, The Illusion of Life): when the body stops, loose parts
  keep going and settle; long hair drifts forward after a sudden stop; loose parts drag behind the body's mass
  [S: https://en.wikipedia.org/wiki/Follow_through_and_overlapping_action;
  https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games].
- Checked in `tests/hair-strands.cjs`: trailing while running, bounce with the steps, swinging past rest after a stop,
  settling within three seconds, falling toward the ground when she bends, lagging behind a head turn.

## 8. What was built [G]
- Seven guides round the back and sides of her head (the two by her face are short), six points each, fitted from her
  own hair mesh. Every hair vertex follows its two nearest guides (angle round the head, height down the hair).
- Fixed 60 Hz step, up to four steps a frame, root positions blended across the steps.
- Colliders on the live bones: skull, nape, three round shapes down the back (round, so hair slides off when she bends),
  both shoulders, the ground. Each fitted so the styled hair just clears it.
- The styled shape already hangs under its own weight, so the shape the strands are pulled toward is raised by exactly
  the sag found when she stands still; gravity acts in full whenever she moves.
- Lying down (head within half a metre of the ground) the hair keeps its styled shape: it is pressed between her and the
  ground.
- A cut (a teleport, a pause over 0.25 s, a facing set more than 40 degrees in one frame) snaps the hair to its style.
- Cost: 42 points, no allocation per frame, only within 22 m of the camera. Falls back to the old single spring when the
  device has too few vertex uniforms.

## 9. Not done yet
- This is only for Lisuna's own body (her supplied hair mesh). Other people keep their own hair motion (islandwear117's
  hair for the MakeHuman people, 032).
- Wet hair (heavier, clumped, darker) after rain or the sea: the bath wetness value exists (`uWet`) and could raise
  the weight and the friction.

## 10. The opening: wind, weight and a hand (29 Dec 2026, `055zzzzzzzu`)
Jessie, of the first film: "the hair still looks a little weird. It doesn't look bad at the very start, but then she gets up and then it looks like her hair is floating ... maybe you could have her fix it when she gets up."
- **What was wrong.** On the title a formula held her hair level in the wind, whatever the wind did. Sitting, it passed; standing, it hung in the air.
- **Wind [S for the law, G for the numbers].** The push of moving air on a body grows with the square of its speed (aerodynamic drag), so hair hangs in a lull and lifts in a gust. HAIR16 pushes in proportion to the
  wind it is given, so it is given speed squared over 7.2: 3.4 m/s in a lull (a loose lock leans about 7 degrees off plumb), 12 m/s in a gust (about 58 degrees; the waves carry the tips higher). Waves run down the locks with the same strength, and are nothing in a lull.
- **After a cut** the wind has blown for 1.7 seconds already, or every cut would begin with hair falling into place.
- **The hand [from Jessie].** Jessie acted the gesture out for the scene, three takes from behind the right shoulder. Measured from the first: the elbow leads, up in front of the body, and the hand follows over the
  shoulder (0.7 s); the elbow stays high for about a second and a half while the fingers gather the hair from the far side of the neck, the head bowed away; the lock comes round (0.7 s); the hand slides down it as the head comes up,
  opens, and falls. The game's is a third shorter while gathering. The two other takes (fingers from the forehead back through the hair, then a toss of the head) are kept in mind for somebody who stands or waits. The recording is private: only these timings are kept.
- **The hold.** While the hand has the lock every guide runs from its root round the neck (never through it) to the hand, and the rest hangs from the hand. Then the combed shape is the same guides led round the nape
  (7 cm from the middle of the neck, crossing it at 1.36 m) and down before the shoulder; the pull toward it is 2.2 times that of loose hair, or the lock slides back as she leans.
- **Kept for anybody:** `HH.herHair16.shape(model, side)`, side 1 or -1.
- **What to watch.** Short locks follow the same guides as long ones. Led round the neck too high or too wide, their ends stand out at the nape like a bob; low and close they lie on the skin.
