**FIRST: read FIT.md in this folder (Jessie, 24 Dec 23:27: clothes must interact with the skin, not float around it).**

# The clothes of Lisuna's people: how they work, what is planned, who does what

Read first: docs/CLOTHING.md (THE brief: garments, colours and materials may not be swapped; the outfits in the game stay; making the same garment look, sit and move more real is the job), the picture docs/concepts/keilan/hide-and-rush-detail.png
(the target for materials) and docs/concepts/keilan/fifteen-sheet.png (weight and shape: a wide dark sash wound round the waist with a thinner tan belt over it, ends hanging to the thigh; heavy folds; torn uneven hems; plaited wrist cuffs; dark sandals laced above the ankle).
What is wrong now (look at $S/bench/ry.jpg, right-hand picture, and qa/people-look/lab.jpg): clothes are hard, thin, jagged shells with drawn lines on them; tops end in saw teeth on the skin; the skirt is a stiff tube with a gap at the waist; beads float.

## How it works today (source/main/032-cinema-v117…js, "[ISLANDWEAR v117]", about lines 1-870)
- ISW117_C colours; ISW117.looks: each person's outfit (top/topC/topEdge/belt/beads/skirt/over/cape/shawl/extras); isw117Generic (everyone else), isw117LookOf(dn, age).
- isw117Profile(r, dn) on `buildHuman:filter` (r.v stride 16: position relative to bone b0, normal@3, colour@6, b0@9, b2@10, w2@11, tag@12 (material = tag%32: 0 skin, 2 hair, 1/3/4/15 cloth), second-bone offset@13)
  makes ISW117.prof.get(uid) = {bones, list, k0, core, full, O, K, D, made, sig}: the body's outline that hanging pieces are fitted to and collide with.
- isw117MakePiece(kind, spec, P, opt): kinds skirt/over/cape/shawl/tie/pouch/hair: a particle grid with a pinned row in bone space, constraints, tethers. isw117Step: Verlet. isw117Fill writes the vertex buffer (13 floats: position, normal, uv 0..1, AO, -, tangent), isw117Buffers, isw117Size (metres),
  isw117Prog (the ink/hatching shader: to be replaced), isw117Draw on `drawHumanMesh:after` order 900000 (then hands the body program back), isw117Shadow on `light116:shadow` (pc.vb/pc.ib, stride 52).
- isw117Surface via `mbGarments:filter`: tops, trim, sash, sandals and the wrap under it all, as copies of the old body's vertices pushed outward (that is why they are jagged). isw117Details: beads, pins, cuffs.
- New people (PEOPLE16, 055zzz7b; PEOPLEHAIR16, 055zzz6zb) have their own body model on the same 26 joints; `uBare16` 1 hides the old hair, 2 hides the old mesh's skin, face and hair, but the old mesh's clothes are still drawn over the new body. Model .bin 'skin' block: stride 48: P float3@0, N byte4@12, UV u16@16, J 4×u8@20, W 4×u8@24;
  json: origins (26 joints), blocks, head (number of head indices; the body follows). Position relative to joint b = P - origins[b]. Bones on the GPU: rig97Upload(pr), HU.bones.
- Light: LEADSKIN16 (055zzz7a): `LS.glsl`, `LS.ext`, and in GLSL lsLight(thin), lsCloth(al, n, v, ro, oc, wet), lsOut, lsHem, lsSpec, lsFrame(p,uv), lsBend(n,b), lsLin; `LS.lamp(u, L)` sets the uniforms; set LS._pr = pr before; the fragment ends `gl_FragColor = vec4(post(lsOut(l), vD), a)`; needs ${FOGF}. See how 055zzz7b and 055zzz6za (hair) do it and do the same.
- Conventions: everyone is drawn ×.85 tall (009) and ×.93 wide (006); forward = (-sin yaw, -cos yaw); in Lisuna's days `tick:after` never runs, `render:before` does. The old body shader huProg already has 8 varyings: never add one. HH.on owners allowed: claudeA, claudeB, sol, bea, codex, mantecas, claude1, claude2, lead (use claudeB); ids must be unique, or the module dies silently.
  Texture slot 6 is the sun's shadow map, 4 is uXT; use 0 and 1 (and 2, 3 only after checking who uses them) and put back what you bind. No `//` comments inside single-line shader code. WebGL1 only, must run on phones: at most 8 varyings, no derivative tricks without the extension, highp where positions need it.
- CLAUDE.md section 5, always: nothing allocated per frame, culled off screen and by distance, cheap far version, buffers and textures freed.
- Children: isw117Generic gives them 'band' or 'bare' tops. Jessie's rule: anyone under 18 is covered from shoulder to knee. Give them a plain shift.
- Material tiles: tools/cloth/tiles.py makes hide, suede, fur, rush, twine, plait, weave: jpg with lean in R,G and lightness in B, tileable; SIZE says how many metres each covers. Latest results in $S/cloth/*.jpg; viewer: $S/bl/bin/python $S/cloth/view.py out.jpg hide rush. `python tools/cloth/tiles.py <out> [names]`.

## The parts and who makes them
**CLOTH16 = source/main/055zzz7c-cloth-look.js** (agent "hanging"): what cloth looks like, and everything that hangs: skirts, over-skirts, capes, shawls, ties, pouches.
**DRESS16 = source/main/055zzz7d-dress.js** (agent "fitted"): everything that is fitted to the body: tops, shifts, sash, belts, beads, cuffs, sandals.

### The agreement between the two (keep to it exactly)
CLOTH16 publishes on `window.CLOTH16` and as a const:
- `CLOTH16.ready()`: tiles are loaded. `CLOTH16.bind(pr)`: binds the tile atlas/textures for the material and sets its uniforms. `CLOTH16.unbind()`.
- `CLOTH16.glsl`: a GLSL chunk (fragment) with
  `void clothMat(float kind, vec2 m, float edge, float seam, vec4 look, vec3 colA, vec3 colB, out vec3 al, out vec2 bend, out float ro, out float cav, out float a)`
  kind: 0 hide with the hair on, 1 suede (hair worn off, or the inside), 2 fur/fleece, 3 loose rush, 4 plaited rush or cord, 5 twined rush, 6 bare leather (belts, sandals), 7 bead or bone (no tile).
  m: metres along and down the garment (tile space; y runs down with the lie of the hair). edge: metres to the nearest cut edge (9. if none): used for ragged edges (a=0 past them), a paler cut rim, wear and dirt. seam: signed metres across to the nearest sewn seam (9. if none): draws whip stitches and a puckered ridge.
  look: x seed, y how much of colB shows (patches of the goat's coat, edges broken at hair scale), z pattern id (0 none, 1 zigzag, 2 diamond, 3 hem border, 4 upright zigzag: the Keilan's own, as painted today), w wear/dirt.
  al linear colour, bend tangent-space lean for lsFrame/lsBend, ro roughness, cav how closed the hollow is.
Until the other side is there, DRESS16 uses a stand-in with the same signature so it can be written and tested alone. The real one replaces it by definition order (055zzz7c loads before 055zzz7d).
- `CLOTH16.kindOf(spec)` → {kind, colA, colB, look} from a look's entry in ISW117.looks (material and colour names there), used by both, so a sash and a skirt of the same hide match.
- Bodies: `DRESS16.body(dn)` gives CLOTH16 the outline to fit hanging pieces to when the person has a model of their own; before that exists, CLOTH16 fits ISW117.prof from the PEOPLE16 body itself (keep that function in CLOTH16: `CLOTH16.fit(dn)`; DRESS16 may call it).

### How the hanging pieces should be drawn (CLOTH16)
The simulation stays (particles, constraints, wind). What changes: smooth dense surface instead of the coarse grid (Catmull-Rom over the particles; near: dense static grid with positions in a float texture read in the vertex shader, with a CPU path where vertex textures are missing; far: the present buffers), real thickness at hems and openings (a rolled lip),
gathers and folds at the waist that fade down, uneven torn hems (edge), hide panels sewn together, inside in suede, tiers of loose rush strands hanging past the hem for rush skirts and fringes, locks past the edge for fleece. Wet and dirt from the body's own uniforms. The skirt's top row sits ON the body (no gap at the waist) under the sash.
Heavier hide: damping, bending stiffness, slower wind. Shadow pass and far version keep working. Remove ink, hatching and outline from these pieces.

### How the fitted pieces should be made (DRESS16)
Made once per person from the measured body (the PEOPLE16 model if there is one, else the old body's skin triangles) at first need, one person per frame at most, kept in GPU buffers, freed with the person: cut the body with a fan of planes along the garment, take the outline of each cut (convex over hollows, as cloth bridges them), offset by its thickness, resample to an even grid: smooth ribbons with real thickness, rolled hems and gathers,
skinned with weights taken from the body where they lie (4 bones). Pieces: chest band; one-shoulder top (band + strap over one shoulder); crossed wrap; sleeveless shift or dress (to mid-thigh under a skirt); wide wound sash of three or four slightly tilted turns with tan belt over it and hanging ends; bead strings and pendants that rest on skin or cloth; plaited wrist cuffs; ankle ties; laced sandals with a sole from the foot's own outline; the small things each person has in ISW117.looks extras (cord cuff, clay cuff, blue knot, pins, clasps, straps).
For people with a new model the old mesh's clothes are hidden once their dress is there (extend uBare16 in 055zzz6zb: a value that hides everything), hands and feet of the new model stay. For people without one, `mbGarments` keeps a close base layer (hips and chest) under the new pieces. Everyone always covered as CLOTHING.md says, in every pose, also while the dress is still loading (then the old clothes show).
If DRESS16 or CLOTH16 fails for any reason, the old clothes are drawn as before (S.cloth16 === false, S.dress16 === false switch them off).
