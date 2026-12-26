## verdict
NOT READY to call photoreal. The code is sound and nothing crashes, but three pictures fail at the moment that matters. By day the handful of hair is good and much of "My hair" is good.

BLOCKS (all three are framing or light, not the hair itself):
1. "All of it": the blade and the cutting are hidden behind her fist and jaw.
2. "My hair" after dark: no lamp of its own, blue-black hair on black, neon orange skin.
3. The held cut on an upright phone: the person holding the end has no head.

WHAT IS GOOD (seen in my own pictures):
- By day the handful reads as real brown hair. It is round, sags between the hands, goes into both fists and comes out bent, thins at the end, and has loose hairs. Given alone, it hangs over her fist both ways with weight.
- "My hair": her face is clear of the words, her head is not cut off and nothing stands in front of her, wide and on a 390x844 screen, in every picture I took. The style shows from the angle it is given. The right stick turns her.
- The grey is gone from the long strands by day. Middle colour at noon is (47,36,30), red to blue 1.57, and it sits well beside Asha (56,43,31), 1.81. Grey is still at the roots, the parting and the cropped head.

CODE (played and measured on software GL):
- gl.getError after each of 14,778 renders gave 0 errors. HANK16, HAIRLEN16, HAIRSET16 and STRAND16 err were all null, and there were no page errors. One earlier page error came from my own script emptying the cuts list.
- One held handful adds 2 draw calls, 5 getParameter and 2 isEnabled a frame. No buffer or texture is created per frame. Frame time with and without it was the same within noise.
- Only texture unit 0 is bound by the handful, and it is put back; it does not bind slots 9 to 15 itself.
- Y held at the start and Y held after 4 strokes both land on the lap page with the right length, the blade gone and the braid taken off. B before the first stroke goes back to "How far?" with 0 handfuls drawn; "Give it back" then works. B after the first stroke is not offered, by design.
- Losing the WebGL context reloads the whole game (055q), so these buffers need nothing extra.
- game/hollow-hearth.js is md5 9585006f638f7f0f4bf3b431a2dab56c and newer than every source file. I did not rebuild it. I changed nothing in wL, and my browser is stopped.
## faults
[
 {
  "what": "With \"All of it\" the cutting cannot be seen. The blade and the opening in the hair sit behind her right fist and jaw from the game's camera; only a few pixels of blade show. The heart of the scene is hidden, by day and by night.",
  "where": "pic/B0_noon.png, pic/B1_noon.png, pic/B2_noon_1.png, pic/B0_lamp.png. Code: cutting() camera in 055zzz7f-hair-length.js (d=.82, side=.3), RARM at k=0",
  "how_bad": "blocks",
  "idea": "When SAW.s is under about .25, swing the lens round to her left side or a little behind, so it looks at the nape, or drop her right elbow and turn her head away. Check that the blade and the gap each cover at least 40 px at 1600 wide."
 },
 {
  "what": "\"My hair\" after dark is not readable. Her hair is blue-black on black (18:36: 25,22,26, red to blue 0.96; 22:00: 21,20,22, 0.95) while Asha in the same place stays brown (1.15 to 1.24). Her face and shoulder glow neon orange, with red lips. The page has no lamp of its own; the cut, the lap and the places all do. The orange comes from the shared skin shader, which this work did not change, but the new close camera puts it right in front of the player.",
  "where": "pic/T_night.png, pic/C_li_18.png, pic/C_li_22.png, c10.jpg. Code: see() in 055zzz7f has no c117Light; skin in 055zzz7a-lead-skin.js (unchanged against git)",
  "how_bad": "blocks",
  "idea": "Give see() the same warm fill the cut uses when it is dark, from the lens side and a little behind her head, so the edge of the hair catches light. Then mend the orange in the skin shader for everyone: it hits Ralena, Willa and Asha too."
 },
 {
  "what": "On an upright phone (390x844) the person holding the end has no head. Willa is a hand, a skirt and a foot at the right edge while she speaks (\"It never is\"). The upper 40 percent of the picture is trees and wall. The hint line also breaks in the middle: \"Hold Y ·\" / \"Skip\".",
  "where": "pic/PC_0.png, pic/PC_1.png, c13.jpg. Code: the fixed H.camera in cutting(), no upright case",
  "how_bad": "blocks",
  "idea": "For asp < 1 stand the lens further round and further back, or turn the pair so both heads stack in the upper half, as see() already does with its upright case. Shorten the hint or put it on two planned lines."
 },
 {
  "what": "The cutting hardly shows even when it is in view. At half through (\"At my shoulders\", held) the hair looks almost the same as at the start: a few ruffled hairs, no opening. The two pieces are only visible much closer.",
  "where": "pic/A0b_noon.png against pic/A1_noon.png, close: pic/A1_noon_blade.png, c1.jpg",
  "how_bad": "visible",
  "idea": "Open the gap 2 to 3 times wider by half through, let the cut ends spring back and curl, let more cut hair fall, and push the lens in harder as k grows (now .1 over 14 s)."
 },
 {
  "what": "Slate grey is still there by day at the roots. The parting is a grey-blue line, the pulled-back hairline is a grey band, and the 2 cm head shows blue-grey skin between brown tufts. 6 to 18 percent of the pixels there have red to blue under 1.1, for example (46,43,44) on the 2 cm head, against 1.5 to 1.57 on the strands.",
  "where": "pic/H2_own.png, pic/H58_own.png, pic/H58_two-braids.png, pic/H58_temple-plaits.png, pic/L_noon_head.png, pic/LB_noon.png, crops c6.jpg, c9.jpg, c4.jpg",
  "how_bad": "visible",
  "idea": "It looks like the painted roots on the head skin (055zzz7a-lead-skin.js line 117), not the strands; I did not prove it. Give that root layer the same warm bounce and grey mend the strands got, or warm its colour towards (.03,.02,.015)."
 },
 {
  "what": "At 35 cm the ornaments come off the braids. The clay tubes stand beside the two braids as flat red slabs instead of round them. The shells and tubes of the small plaits float off the plait, and one plait end curls into a black ring.",
  "where": "pic/H35_two-braids.png, pic/H35_temple-plaits.png, crop c7.jpg",
  "how_bad": "visible",
  "idea": "In shorten(), move each ornament by the same frame (place and direction) as the row of the braid it lands on, not by distance alone, and centre it on the braid's middle line. At 58 cm the tubes are also a little off centre."
 },
 {
  "what": "\"Pin the braid up\" does not look pinned up. At 58 cm the braid hangs over her shoulder to her chest while the words say \"The braid's pinned up.\" At both lengths the tail leaves the braid behind the tie and hangs beside it; at 35 cm the braid ends in a bent stub on her collarbone.",
  "where": "pic/H58_pinned-braid.png, pic/H35_pinned-braid.png, crop c8.jpg",
  "how_bad": "visible",
  "idea": "Either change the words (\"Bring the braid over my shoulder.\") or model it pinned. Join the tail to the end of the tie. Below about 40 cm do not offer this style."
 },
 {
  "what": "8 cm hair is cut like a plank. A square, near-black block (10,9,8) hangs in front of her ear with a flat bottom edge, and the ear shows through holes. The words say \"It sticks up where I sleep on it\", and nothing sticks up. At 22 cm there is a small skin-coloured hole at the ear.",
  "where": "pic/H8_own.png, pic/PH8_own.png, pic/H22_own.png, crop c9.jpg",
  "how_bad": "visible",
  "idea": "Between 3 and 18 cm vary each lock's length by 15 to 25 percent, taper the last third, lift some locks at the crown, and lighten the inner shade so it is not black."
 },
 {
  "what": "After the shoulder cut, on the lap page, a stiff fin of hair stands straight out sideways from her neck on her right. The front hair forms a hard shelf across her forehead when she looks down.",
  "where": "pic/L_noon.png, pic/L_noon_head.png, pic/LS_skip.png, pic/PC_lap.png, crop c3.jpg",
  "how_bad": "visible",
  "idea": "The shortened locks keep the direction of the long shape after the head tips forward. Let the first frames settle with gravity in the new pose before the page shows, and soften the front edge."
 },
 {
  "what": "The hair in her lap reads as part of the sash. It is about 200 px of 1600, half under her hands, nearly black, and the sash's two dark tails lie at its tied end. Close up, dark strands are drawn over the heel and fingers of her right hand, and the skirt fringe is drawn over the loose end.",
  "where": "pic/L_noon.png, pic/L_noon_near.png, pic/LB_noon.png, crops c3.jpg, c4.jpg. Code: h.near .022 polygon offset in draw(), 055zzz7u-hank.js",
  "how_bad": "visible",
  "idea": "Move the lens lower and nearer (hands and lap fill the lower half), lay the hair across the bare thigh or the pale skirt away from the sash tails, spread the loose end, and lower h.near to about .008 or lift the rope instead."
 },
 {
  "what": "At dusk and by lamp the handful is lost against the dark leaves (dusk 26,24,30, red to blue 0.87; lamp 25,22,26, 0.96). Willa's skirt burns out to pale yellow-white beside it and takes the eye. Her white hair glows as well.",
  "where": "pic/A0_dusk.png, pic/A0_lamp.png, pic/B0_dusk.png, pic/B0_lamp.png, pic/B2_dusk.png, crop c14.jpg",
  "how_bad": "visible",
  "idea": "Put the lamp lower and behind the hair as an edge light, and give the strands a warm share of it. Cap how bright the rush skirt can get under a c117Light (shared cloth, not this module)."
 },
 {
  "what": "The stone hides the hair it is meant to weigh down. Left on the ground with a stone, a 26 cm cut shows as a smooth, faceted grey ball with a bit of hair at each side, with no contact shadow. At dusk the stone turns navy blue.",
  "where": "pic/L1_noon.png, pic/L1_noon_far.png, pic/L1_dusk.png, crop c15.jpg. I put this one down with a script, not through a loss that offers it",
  "how_bad": "visible",
  "idea": "A flat, rough stone a third of the size over the tied end only, so two thirds of the hair lies free, with a dark contact patch under both."
 },
 {
  "what": "White hair is too bright at night. Ralena's hair by lamp is (242,242,218), brighter than at noon (183,176,162), while everything near her is dark. Willa's goes blue-grey at dusk (0.84 to 0.87) next to orange skin.",
  "where": "pic/C_ra_22.png, pic/C_ra_18.png, pic/C_wi_18.png, c10.jpg",
  "how_bad": "visible",
  "idea": "In 055zzz6za cap the lamp's share for white strands to what the skin beside them gets, and use the same lamp colour for both."
 },
 {
  "what": "The hanging handful is matte with black splits and has no soft band of light across it, so from the game's distance it can read as bark. In the shade beside the body it looks like a dark root. Her head has a faint sheen.",
  "where": "pic/B0_noon_near.png, pic/G_noon_near.png, pic/P_noon.png, crop c5.jpg",
  "how_bad": "small",
  "idea": "Add one broad, low highlight across the bundle using its tangent, and lift the black between ribbons to dark brown."
 },
 {
  "what": "The menu rows are hard to read over bright things: grey words over the yellow skirt on the phone, and over white daisies on the wide screen.",
  "where": "c11.jpg (from pic/PH58_own.png and others), pic/H58_own.png, pic/H35_own.png",
  "how_bad": "small",
  "idea": "A soft dark fall-off behind the rows, or a stronger text shadow on this page."
 },
 {
  "what": "The end past the far fist finishes in a thin spike after it gives, not a blunt cut end. From behind there is a flat black wedge and a loose stub of the tie at her nape (not in the game's view).",
  "where": "pic/A2_near_1.png, pic/A1_side.png, pic/A1_back.png, crop c2.jpg",
  "how_bad": "small",
  "idea": "Hold the ribbon width to the end and vary the ends by 1 to 2 cm. Hide the tie stub when the hair is pulled over the shoulder."
 },
 {
  "what": "The blade is a flat black spike like a pen. The scene says light comes through its edge, and none does. Its pale butt glows in her palm by lamp.",
  "where": "pic/A1_noon_blade.png, pic/B0_lamp_near.png. Code: C117_BUILD.flake16",
  "how_bad": "small",
  "idea": "A wider leaf-shaped flake with a thin smoky edge that is lighter than the core, and a darker grip."
 },
 {
  "what": "Willa's head is cut by the top of the frame in the held cut on the wide screen, and her free hand hovers half closed on nothing.",
  "where": "pic/A0b_noon.png, pic/A1_noon.png, pic/A0_lamp.png",
  "how_bad": "small",
  "idea": "Raise the aim by about 4 cm or step back 10 cm when held. Rest her other hand on her knee."
 },
 {
  "what": "Right after the held cut opens, an old stand-in Willa (dark mesh, grey braid) can show until her real model has loaded. In my run it was gone about 30 frames later.",
  "where": "pic/A0_noon.png against pic/A0b_noon.png",
  "how_bad": "small",
  "idea": "Ask for the holder's model when the question is first put, and wait for it before the cut page."
 },
 {
  "what": "Loose ends in the code, none seen to fail. HANK16.done() is exported and nobody calls it, so the cut's data and up to 17 tied ropes stay in memory (small). The first frame settles each rope with 90 steps at once. Each handful reads GL state 7 times a frame, which can stall some phones.",
  "where": "055zzz7u-hank.js: done() line 276, run(), draw()",
  "how_bad": "small",
  "idea": "Call HANK16.done() from leave(). Spread the first settle over the page's opening frames. Keep the texture and buffer bindings the game already tracks instead of asking GL."
 },
 {
  "what": "Seen in the same pictures, not from this work: small pale see-through cubes drift through many daytime shots; Willa's elbow comes through her cloak; sun patches on hair and forehead have straight, hard edges.",
  "where": "pic/A0_nape.png, pic/A1_back.png, pic/A0_lamp.png (right side), pic/H58_tied-back.png, crops c3.jpg, c6.jpg",
  "how_bad": "small",
  "idea": "Turn the cubes off within 3 m of a story lens. Pass the other two to whoever has the clothes and the shadow map."
 }
]
## pictures
The reader's own close pictures were not kept, except the sheets in `handoff/2026-12-26/hair/pictures/`.
