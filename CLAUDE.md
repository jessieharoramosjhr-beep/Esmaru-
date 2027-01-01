# Esmaru: how work is done here

This is the standard for every change, by Claude or any other agent. The rules below are Jessie's own.

## Update the work sheet throughout every task

Open [Unfinished work and agent claims](docs/unfinished-work.md) before starting and follow [the checkpoint instructions](AGENTS.md#keep-the-unfinished-work-sheet-current). Claim the task immediately. Update and push the sheet as you work, after each meaningful change, test run or blocker, and before any pause or handover. Always leave the last working state, what failed or remains untested, the branch and checkpoint, and one concrete next step. Keep the detailed handoff too. Do not wait until the task is finished.

**Working on a place? Claim it on the map** (Jessie, 30 Dec 2026: "highlight the village part that you're working on, and then put it on the tracker so that if another agent starts to do the same work but on a different part of the island, they can do the same thing, like claim that part. So that they work only on that part."). The map and how to claim: [docs/place-map/README.md](docs/place-map/README.md). How a place is worked through, with the checklist, the tools and the traps: [docs/PLACE-PASS.md](docs/PLACE-PASS.md).

**The caves under your part are yours too** (Jessie, 31 Dec 2026: "if there's a cave system, which there most likely is under like the part of the map that you're working on, also work on your part of the cave system if it is in your region. So also research the animals that are in there, if there's plants in there, like what it would look like, that type of thing."). Which caves lie under which part: [the table](docs/place-map/README.md#the-caves-under-each-part).

**Unfinished: on `main`, not in the game. Finished: into the game** (Jessie, 1 Jan 2027: "if it's unfinished, to push to main, just so that other agents can see, but not to the actual game", and "if it's finished, push it to the actual game"). Every push to `main` is published to the players within minutes, with everything in `source/main/` and `game/`. So code
that is not finished lies in [`source/unfinished/`](source/unfinished/README.md), which the game is built without; you build, test and look with it by asking for it by name. Finished, looked at and tested, it moves to `source/main/` and goes live with the same push.

**Every 5 minutes** (Jessie, 27 Dec 2026: "make sure to update the tracker every 5 minutes"). While you are working, your row is never older than five minutes: the time, what is done, what is running, what comes next.

**Other people's rows too** (Jessie, 28 Dec 2026: "Push to main as you finish anything, check to see to if you're changed have anything to with other task and if so add notes for them, off if you did it take it off"). Before each push to main go through the whole sheet: whatever your change touches gets a short note in that task's row (what changed, which file, what to watch), and what you finished moves to the completion log.

## The bar
Esmaru is a survival game on a 1400s Canary island, and it is not light-hearted. Every feature has to feel like part of
one living world, behave the way the real thing would, and show up in gameplay, animation, dialogue and sound, not only in
numbers.

**The look is realism, hyper-realism and photorealism, blood and bloodstains included** (Jessie, 24 Dec 2026: "I want
photorealism, not just realism", then "even the blood and bloodstains, update the art style in the brief to go for, realism,
hyper realism, and photo realism"). A still from the game should be taken for a photograph, and hold when you walk right up
to it. The full standard for faces, hair, clothes, blood, wounds, the island and light opens the Reference Art brief in
`docs/briefs/`; the frame rules in section 5 still govern how it is done.

## 1. Research first, and keep the sources
- **Before building anything that copies the real world, research it:** weather, the sea, plants, animals, bodies,
  sickness, history, people, burial, tools.
  - Use real sources: papers, universities (ULL, ULPGC), field guides, official bodies.
  - Use history for the conquest era: the 1400s and early 1500s.
- **Write the findings and links into `docs/`:** `docs/CANARY-YEAR.md`, or a new file for a new topic.
  - Tag each claim **[S]** (sourced) or **[G]** (a game inference from sourced facts).
  - Name the gaps where no source was found. Never present a guess as a fact.
- **New research goes into the documents and the briefs as you find it** (Jessie, 27 Dec 2026: "as you do more research to update the documents and all the briefs"). Write it into its page in `docs/` the
  same hour, correct older pages that it proves wrong, and give every brief it touches its dated page (section 7). Don't save it for the end.
- **When a game does something well, study how it is done and say what we take:** RDR2's persistent world and decay,
  BG3's reactivity, approval and failing forward.
- **Build from Jessie's own designs and references:** photos, mocap clips, transcripts.

## 2. One connected system, not separate features
- **Hook into the shared systems; never build a parallel one:**
  - the Canary year and the weather (`WEB16`, `055zzd`);
  - the field (water, nutrients, plants, animal life);
  - the body model and know-how (`MORTAL16`);
  - sickness (`SICK16`) and the dead (`ROT16`);
  - memory and witnesses (`event71`, `remember68`), and approval.
- **Everything is cause and effect, the way organisms provide for one another in the real world.**
  - Weather drives the land; the land drives life; life drives people; people change the land.
  - Ask what each new thing gives to and takes from the rest.
- **Seasons matter:** the sky, the sea, plants, animals, sickness, work, sailing and danger all change through the 32-day
  year.

## 3. It has to show
Each system shows in all four of these:
- **Gameplay:** choices, risks, odds, consequences. Failure moves the story on instead of forcing a reload.
- **Animation:** add pose layers on the rig through `poseBones:pose`, plus stateless GPU effects. Show each stage of a
  state (cold, sickness, injury, decay) where you can see it. Prefer Jessie's mocap clips when they exist; build by hand
  until they arrive.
  - **Every pose made in the studio goes into its library** (Jessie, 30 Dec 2026: "each time they use this tool to save the poses that they do in the library"). The studio is the developers' photo mode (`HH.photo16`, `docs/PHOTO-MODE.md`). It files the poses by itself whenever a shot is saved, taken or exported, in `game/studio/library.json`: name each person's pose in the shot, commit the file, and look in it before you make a new pose.
- **Dialogue:** lines for each stage, warnings (the Keilan in their own language, `KEILAN72`), and reactions from
  witnesses, crew and family. The island remembers.
  - **Grow the languages while you write** (Jessie, 27 Dec 2026: "As you write the scripts for the mainland people, make sure
    to like develop their languages as you do that"). Every language has a dictionary in `docs/languages/` and a checker,
    `node tools/tongues/check.cjs` (guide: `docs/LANGUAGE-CHECKERS.md`). New words wait for Jessie's yes.
  - **Captions are only what somebody says** (Jessie, 26 Dec 2026: "You should be able to see it from what they're doing,
    and then the caption should only be what they're saying."). In a scene, show the story by what people do, by a thing
    in the picture or by a face. Never narrate it under the picture.
    Lisuna's small thoughts are the exception, heard and captioned (Jessie, later on 26 Dec 2026: "her thoughts can be said
    with captions and voice but never her describing the whole scene like the player isnt playing it, just like small
    thoughts to bring the scene further").
- **Sound and look:** audio cues, the field texture, and particles.

## 4. A mortal, serious world
- **Anyone can die:** NPCs, crew and family die of weather, terrain, animals, sickness, hunger and other people when they
  don't know how to read the danger.
- **Death is permanent for them.** Bodies stay where people die, decay, and are buried through the churchyard and
  gravedigging.
- **Nobody tidies up a mission's dead** (Jessie, 22 Dec 2026): anyone who dies in a mission and isn't picked up is left to
  rot. They go through every stage and animals eat them, until someone carries or buries them or the sea takes them.
- **Respect history:**
  - the Keilan already lost many to earlier sickness;
  - the enslaved and the conquest are written with care, without spectacle;
  - grief and loss carry weight.

## 5. Performance: Jessie's frame rules, always
- **Before you write anything that runs in play, read [Performance mistakes we made](docs/PERFORMANCE-MISTAKES.md)** and answer its ten questions. **Each performance bug you fix goes in there the same hour,** with how to prevent it
  (Jessie, 28 Dec 2026: "As you fix performance bugs write notes for the agents on how to prevent these mistakes again"). How the parts work: [PERFORMANCE.md](docs/PERFORMANCE.md).
- **Resolution:** pixel ratio capped (1.5 on iOS); the dynamic resolution scaler from `055zzc` stays on.
- **No allocations in loops:** nothing new per frame (objects, arrays, vectors, particles). Use pools and typed arrays.
- **Culling:** skip work for anything off screen or out of range: drawing, collisions and AI.
- **Fixed step:** heavy logic on the fixed step (30 Hz near, slower far away), with visuals blended smoothly between steps.
- **iOS:**
  - `touch-action: none` and `user-select: none` on the game;
  - clean up textures and buffers;
  - no expensive shadows or post-processing on phones.
- **Cheap illusions:** prefer what looks rich and costs little: GPU vertex motion, instancing, impostors, and baking once
  instead of rebuilding every frame.

## 6. Build as you play: test on the controller
- **Use the studio for everything that has to be seen: [how to use it](docs/STUDIO-GUIDE.md)** (Jessie, 30 Dec 2026: "make sure to give instructions to all the agents to use it with instructions on how to use it as well. Like, it's
  gonna be an essential tool that is gonna be used to create, make the game, catch photos, all of that").
  - Look at what you built: `tools/photo/shoot.cjs`. Before and after, concepts, new poses and scenes: the same tool.
  - It runs straight from `source/`: never build or start it again just to see a change, it is there within a second ([how](docs/LIVE-CHANGES.md)). One thing alone in every light: `tools/photo/workbench.cjs`. One view in every light, weather and on a phone: `tools/photo/sheet.cjs`. What floats, gapes or is walked through: `tools/photo/check-place.cjs`.
  - What Jessie tapped and flagged in the game: `node tools/photo/flags.cjs` brings it onto the work sheet ("Seen in the game"). Look there at the start of a task.
  - A bug somebody saw is a file (`moment-….json`, the whole last minute): `node tools/photo/moment.cjs FILE` shows it from every side. Never ask Jessie to make a bug happen again when there is a file.
  - Your own tests keep the last minute when something fails: `tools/photo/keep-moment.cjs`.
- **Every feature gets a test in `tests/`,** played on the virtual Xbox controller (`tests/xbox-pad.cjs`,
  `tests/wild-arrivals.cjs`).
  - It checks real outcomes in the right direction.
  - It saves screenshots or contact sheets in `qa/`, and you look at them.
  - It reports no page errors.
- **Fix bugs and improve gameplay on the spot while playing.**
- **Run heavy browser tests one at a time, in the background.**
- **Run the regression tests per wave:** `story.cjs`, `eagle-eye.cjs`, `smooth-frame.cjs`, `dragon-tree.cjs`, plus those
  for the systems touched.
- **Old saves must load:** new save fields are optional.

## 7. Code and shipping
- **Code:**
  - Source is in `source/main/*.js`; what is not finished in `source/unfinished/*.js`.
  - `python3 build.py` builds `game/hollow-hearth.js`; check it with `node --check`.
  - Add a row to `source/main/INDEX.md` for each module.
  - Wrap existing functions or use the `HH.on` hooks; don't edit old modules unless you have to.
  - `HH.on` accepts only these owners: `claudeA`, `claudeB`, `sol`, `bea`, `codex`, `mantecas`, `claude1`, `claude2`,
    `lead`. Any other owner throws at load and silently stops the whole module.
  - Give each module a header that says what it does, why, and which research it uses.
- **Commits:**
  - No model identifiers anywhere in the repo, in commits or in code.
  - Commit messages end with the session's attribution lines.
  - Tracked QA images go in with `git add -u qa`.
- **Repo hygiene:** keep scratch work out of the repo. Never delete branches.
- **Checkpoints and handoffs for all agents.** Start or update a task handoff in `docs/` as you work. Record the
  work branch, purpose, files and decisions, last working state, tests run and their results, known issues and
  exact next steps another agent can take. Mark anything untested or incomplete clearly.
- **Update the briefs too.** Jessie, 22 Dec: "Any work that you're doing needs to be updated in all of the briefs."
  Read `docs/briefs/` before building, and when work lands give each brief it touches a dated leading page with
  `tools/briefs/lead_page.py` (a JSON of titles and short sections; see the tool's header). Correct out-of-date pages in
  place.
- As soon as each coherent piece is done, commit the relevant files and updated instructions together and push
  the side branch. Verify the push. Do this throughout the session, including before a context limit or handover.
  Keep unrelated edits out. If pushing fails, preserve the local commit and report the branch, commit and blocker.
  Bring it to `main` too, by fast-forward and never by force: finished work into the game, unfinished work into `source/unfinished/` (top of this page; Jessie's standing word, 1 Jan 2027).
