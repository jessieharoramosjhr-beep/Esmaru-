> Changed on 25 Dec: read the top of BUILDERS.md first. The six new models are NOT in an A-pose (new-models.md): only Lisuna is, and only she has the `loose` branch.

# Esmaru: facts for helpers (24 Dec 2026). Read this first; do not re-derive it.

Repo: `/home/user/Esmaru-` (branch claude/kind-turing-ar6khu, merged with the newest `main`). WebGL1 browser game. Source `source/main/*.js`, concatenated in NAME ORDER
into ONE closure, so any function declaration can be reassigned by a later file. `source/main/INDEX.md` lists what each file does. Many lines are thousands of characters long:
always cut (`cut -c1-300`, `grep -o '.\{200\}thing.\{300\}'`), never print whole files.

## Pose pipeline
- Drawing a person: `drawHumanMesh(dn, age, outfitKind, eff, x,y,z,yaw, anim, mvf, t, opts, L)` -> `poseBones(base,D,dn,anim,mvf,t,o)` (base body in 006:689-855) -> `HH.run('poseBones:pose',A,D,dn,o)` hooks in
  order -> `rig97Write` (023:~1243) turns the pose object into bone matrices -> leg planting (`rig97PlantLeg`, `rig106FootLock`).
- Pose object `A`: `P0[height,pitch,yaw,roll]` pelvis, `T1[pitch,yaw,roll]` trunk, `H1` head, `la/ra` upper arm forward(+), `lf/rf` elbow bend(+), `lz/rz` arm out to the side (LEFT arm: NEGATIVE lz = away from
  the body; RIGHT arm: POSITIVE rz = away), `legs[thighL,shinL,thighR,shinR]` or null, `kL/kR`,`kl/kr`,`sw`,`ph`,`m` (0 standing..1 moving),`wsh`,`t`; optional `A.feet`,`A.plant[l,r]`,`A.stance16`.
- Signs: `T1[0]` negative = lean forward; thigh + = forward; shin - = knee bent; foot pitch + = toes up. Body faces local -z, left side at -X.
- `o` (opts) carries: `spd`,`face`,`fight`,`work`,`service66`,`act`,`pose117` (story actors, table `C117_POSE`), `seat`,`sit`,`ride`,`carry63`,`corpse63`,`player63`,`chase16` (Lisuna in her act),`eyes16`,`native63` ...
- Standing life: `gait99Arms` (024:616, rest la .12 lf .32), `bodyLife834` (013:419; `POSE834` rest/clasp, weight shift every 4-11 s, breath, talking hand), `nat95LifeExtra` / `nat96PrepBody` (023:~382-640; glance, look behind),
  `carryPose63` wrappers incl. `ARM78` (011:6734: pushes every arm .2 rad forward and .07 out), `HH.hand...` modules, `055zzz*` story modules.
- **Cause of "arms stick out" (measured):** `rig97Write` (023) -> `freeArms16(o)` true -> `armSpace16(D,O)` forces every standing/walking arm at least .085-.34 rad further OUT than the mesh's own bind pose, which is already an A-pose.
  Upper arms end up 25 degrees from vertical, hands .27 m away from the hips. The new models (Lisuna `D.lisunaMesh`, Ralena, Asha, Oren, Dara, Ivo; 055zzz7 / 055zzz7b) have their own branch (`loose`) with the same effect.
- My modules (this branch): `055zzzzzs-stride.js` (`HH.stride16`: legs, pelvis, trunk and arms while moving, planted feet, footsteps), `055zzzzzt-cloth-on-legs.js` (`HH.cloth16`: shader patch, skirts rest on the legs).

## Hooks and rules
- `HH.on(name, fn, {id, owner, order})`; owner must be one of claudeA claudeB sol bea codex mantecas claude1 claude2 lead. A throw at load silently kills that module.
- No per-frame allocation, culling, 30 Hz fixed step for heavy logic, light on iPhone. Old saves must load. A test per feature on the virtual Xbox controller (`tests/xbox-pad.cjs`, `tests/wild-arrivals.cjs`).
- `window.__fix111.ev(code)` evaluates inside the closure when `window.__HH_TEST=1`.

## Lisuna's act walks: `055zzzb-island-night.js` (`HH.islandNight`)
- `stage()` casts Lisuna with `chase16:true`, then `eyes(...)` puts the camera in her eyes (`a.eyes16=true`, `act.camera=lens`), then trail/cast/reveal. `follow(g,b)` turns sticks/keys/touch into `inp.mx/mz`, `P.yaw`, `P.pitch`.
- Walk legs: the woods chase "Follow Aulinai" (no leg id, `runner`); `travel` legs in 055zzz6 `lamp`,`home`,`weaver`,`ridge`; 055zzzzz `crawl16`; 055zzzc `search`,`dara`,`spring`,`dusk`,`night16`,`hunt16`,`later16` (free ones have
  `free:true`),`escort`/`longway` (Asha beside her),`rescue`,`treeline`; 055zzzg ambush, Pale fight, first encounter; 055zzzzq `steps16`.
- `cinematicFrame69()` overwrites `camEx,camEy,camEz,CY,CP` (001:672) when a scene owns the camera; `camFovY(asp)` is the lens; `cameraBlocked104(x,y,z,r)` is the collision test; `NIGHTEYES16` (055zzzzz3) works only on frames her eyes are the view.

## What Jessie (the owner) asked for, in their words
- "I want different shots as you walk through the world. Or, obviously the first person." / "Start building it, but for now, only apply it to, like, the scenes on the missions."
- "I really want this to feel cinematic while still going in the same direction as the story and, like, the briefs and stuff."
- "do better for them, like, idling, because I feel like their arms are always just, like, sticking up, and that looks weird."
- Tone: serious; a mortal 1400s Canary island; photorealism. Research is tagged [S] sourced or [G] a game inference; never present a guess as a fact.
