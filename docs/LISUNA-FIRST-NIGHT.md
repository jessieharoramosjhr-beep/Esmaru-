# Lisuna • A place at supper

[S] The author’s story and docs/LISUNA-OPENING.md establish the birthday, the hungry friend’s silence, the signal, the approach of the ship and Lisuna’s limited Castilian. Her mother knows more than Lisuna does. Keep the fates of her father, siblings and Aulinai out of this chapter.

[S] The [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#geometry) defines additive morph displacements before skinning. The [Apple face anchor reference](https://developer.apple.com/documentation/arkit/arfaceanchor/blendshapelocation) separates blink, jaw, brow and mouth movements. No performance capture or speech recording is supplied yet.

[G] The fitted head uses hand-authored landmark masks and paired expression controls. The eye surface and lip seam are painted, so shaded lids and mouth interiors accompany vertex deformation in game. Dialogue uses a temporary syllable envelope. No claim of phonetic sync.

## Playable opening

[G] Select The Story. The first film plays intact. A jumps straight into Lisuna’s decisions. B skips to the existing Castilian campaign setup. The birthday is a one-sitting prologue, before a world slot exists. The five fields below travel across island resizing in session storage and into the first canoe checkpoint under shore18.lisuna. Continuing an older save leaves the existing first contact intact.

- Saving half the bread lets Lisuna offer it to Aulinai. Aulinai still knows their childhood rule for sharing but cannot eat it.
- Telling Ralena changes the parting words and the lamp at the return. Lying makes Lisuna’s mother wait without knowing where she went.
- Answering the two knocks slows the three surf windows. Whispering makes Aulinai recoil.
- Movement in a lull adds noise. The next beat lets Lisuna move on without a restart. Crawling trades time for certainty.
- Listening unseen and warning the households reveals the boat’s landing. Otherwise the warning mentions only the sail. Going home silently preserves Ivo’s account. The first understood meeting draws its opening words from this state.

## Performance direction

[G] English represents Keilan here. Preserve Aulinai’s silence. The first line about the smaller piece starts as a complaint and ends in a smile. The same smile should almost return when she divides the bread. On “You remember,” let the first word out on an exhale. On the beach, “Mana” should be barely audible. The warning should come out quickly enough that Mother has to ask which beach. The lines in quotation marks are spoken, the rest are direction or internal narration.

## Later dialogue draft, outside the playable opening

[G] On the first return to the spring, a woman who came to fetch water has moved the teaching tablets into a dry niche. If Lisuna warned the households, the woman asks, “You saw them first. Where can the little boats come in?” If Lisuna stayed silent, she says, “Ivo counted the men. I need to know who counted the boats.”

[G] Lisuna can show her the second inlet if she learned it, admit she lost sight of the ship, or falsely name a farther beach. A false warning can buy Lisuna a private route home at the cost of drawing helpers away from the spring. Track the witness and what she heard, separately from faith or allegiance. Existing household dialogue should remember who came back with the tablets.

## The ravine and the first strand

[S] Author direction, see also LISUNA-OPENING.md. Lisuna follows her starving childhood friend Aulinai, nineteen. After Lisuna leaves, Aulinai rushes at the crew. Gil and the others kill her while Mateo is elsewhere. They move the boat. Nobody tells the player. The body is an optional discovery.

[G] The two taps carry across the ravine. A diamond follows the moving girl. Push the left stick forward, hold D-pad up, W or ↑, or hold the touch surface. Release to slow down. Aulinai waits out of reach if the player stops. After 38 metres the bread and recognition choices resume. This is a projected trail before world generation with a cached run cycle. Aulinai uses a temporary thinner, desaturated version of the runner. The wrist cord is a visual motif in the writing.

[G] On island generation, select a separate walkable ocean shore near the canoe. The site is saved on shore18. The player has to approach it for the body to appear, then get within reach with a clear line of sight to see the description. There is no quest marker here. The native death system owns the remains, including handling and burial. Her date of death stays the landing day. The discovery text changes after two days. The killing is offscreen.

Run tests/lisuna-night.cjs with SECRET=1 for the noisy route and CHASE_SHOT=1 to capture the pursuit. The shore check moves the player directly to the chosen location after the virtual Xbox run.
