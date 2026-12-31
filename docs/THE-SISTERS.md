# Lisuna · The Sisters | Day 2 handoff

## 98 · Free on Paper · gameplay/sisters-free-on-paper

### Release 1.14.94 · tasks 98 and 09

Select the notary’s letters of freedom at the first oar for the voiced route. The other answer keeps the original encounter. A save keeps its route. The branch used 97 during development. On the shared tracker, 97 belongs to the shore.

[Hesa and Tavi](../qa/sisters-look/5-together.jpg) · [Hand offer](../qa/sisters-free/S06.png) · [Confrontation](../qa/sisters-free/S12.png) · [Held encounter](../qa/sisters-wood/S06.png) · [Seated fit](../qa/sisters-look/10-seated.jpg)

The December 26 bundle at fe15533 supplied the two bodies, hair, gowns and source definitions. We kept the current clothing renderer and Mateo’s changes. Hesa wears blue with an apron and plaited waves. Tavi wears red with a low bun. Both retain their story names, ages, voices and relationships. The mobile setting can replace each model at a distance.

Studio worked well for the camera and timed steps. The [S06 rehearsal](scripts/lisuna/day-02/the-sisters-free-on-paper/offer.scene.json) includes six timed takes. The game handles the choice, camera clearance on a slope, the pursuit and retries. For future work, match batch uploads by speaker and full cue before considering the first number in a filename. A lightweight preview for just the current cast and shot would cut time on software renderers.

Release checks include both woodland routes on a virtual Xbox pad, the opening question, First Light, The Dark Path, the model lab, all 65 files decoded, 25 Keilan readings, Lisuna’s days, legacy slots, voice interruption, music playback, Story, Eagle Eye, Smooth Frame and Dragon Tree. Graphics tests used Chromium with software rendering. The tree test used sampled paints for collision and views, and the default quality for its desktop range assertion. Physical phones and an accent review by a native speaker remain unverified.

### Development log

Jessie requested the freed woods encounter on 31 December. Use Studio for staging and code for the playable choices. Preserve the held route.

- 2026-12-31 02:45 UTC · Claimed. Read the script and original controller. Next check the choice timing, stage the offer and test both routes.

- 2026-12-31 02:49 UTC · Both scripts routed from the first-oar answer. Studio built S06 blocking, render pending. Build, syntax and sisters-wood simulations pass on both routes. Next run the browser pad, check the hand and camp, and add individual memories. No recorded dialogue found.

- 2026-12-31 02:53 UTC · e58ffb2 on the work branch. Jessie requested the complete voice sheet with exact sounds on every Copy button. All 25 Keilan sentences pass both checks against literal readings. Use Eleven v4, one file per cue. Next verify the drop box and saved takes. Studio export succeeded, still render slow, browser pad pending.

[Recording instructions and scene builder file](scripts/lisuna/day-02/the-sisters-free-on-paper/README.md) · [65 exact-sound cards](scripts/lisuna/day-02/the-sisters-free-on-paper/Free-on-Paper.html)

- 2026-12-31 02:58 UTC · Free on Paper · [65 voice cards and recording instructions](scripts/lisuna/day-02/the-sisters-free-on-paper/README.md). Use Eleven v4, copy the tagged IPA, save by cue, drop recordings onto the page, download and return the ZIP. Still needs audio. All Copy buttons, persistence and ZIP passed in Chromium. Build and both route simulations pass. Studio blocking saved, standalone render stalled. Browser pad reached S04. Check framing and S06 next.

- 2026-12-31 03:56 UTC · All 65 voice takes are in, supplied by Jessie: Lisuna 15, Hesa 17, Tavi 16, Gil 17, in `game/audio/voice/`, with lengths and directions in each CREDITS.md. Every file decodes, is 44.1 kHz mono MP3, is not silent and has no duplicate. The words and accent were not checked by ear in this step. Not wired in, offline manifest not rebuilt, no game test run. Next wire the takes into `055zzzn-wood-performance.js` and `055zzzm-sisters-wood.js` (README, step 4), then rebuild the offline manifest and test both routes. The browser pad and S06 framing notes above still stand.

- 2026-12-31 04:00 UTC · Resumed from 9f3e9f3 with all 65 takes decoded. Merging 1.14.83 before wiring voices. Earlier pad reached confrontation but timed out retrying. Next test audio, the fallback camera and retry on both routes.

- 2026-12-31 04:05 UTC · All 65 MP3s connected by speaker and cue with recorded durations, preloading and mouth activity. Build, syntax and sisters-wood simulation pass. Controller run checking live sound, camera and retry after the earlier timeout. Regression suite pending.

- 2026-12-31 10:21 UTC · Resumed. 65 voice checks, 25 Keilan sentences, Lisuna days, open days and score passed. Live audio plays. Pad retry still stalled at Mission failed. Tree fixture missed title, story interrupted. Integrate 1.14.91, verify latest title flow and rerun.

- 2026-12-31 10:22 UTC · Merged code from 1.14.91. Reapplying the scene brief pages, checking retry and the camera on the hill, then running regressions.

- 2026-12-31 10:24 UTC · Merged ed8dcf0 with the 65 voices and preserved the newer brief pages. First 1.14.92 build, syntax, voice coverage and both story simulations pass. Adjusted close-up and hand angles. Checking retry in Chromium before the four regression runs.

### Studio and the recordings

The S06 rehearsal gave us the two footfalls at 0.68 and 1.28 seconds and the 43° lens. On this software renderer Studio took about 117 seconds to start. Authoring and export were quick once open. A standalone render stalled for over five minutes. That measurement was before live changes on main. For this branching encounter use the island for collision, hands, save state and choices.

Studio can record, drop or batch-attach voice files. In source/studio/07-scene.js the first number in a filename can be the scene number. Match a stem like gil_paper_s07_44 to S07.44 plus the speaker, and show duplicates and unassigned cues before applying. Preview the selected branch with a low-detail first frame. The runtime uses the exact stem, recorded length and the island mixer. S10.60 stays centered. Missing audio leaves the captions and timing intact.

- 2026-12-31 10:28 UTC · 1bb25a5 plus exact pause tests and Tavi reaching for the sewn letter. Five local suites pass. Pad retry was blocked by skipped cinematic stage passes in the test harness. Fixed the harness and queued another run. Story regression in progress. Studio feedback above the earlier notes.

- 2026-12-31 10:32 UTC · ce6a9be. Story passed including freedom notices, controller, branch and save. FFmpeg decoded all takes and detected signal. Lengths within 50 ms of credits. Scene controller running, then held route and regressions. No ElevenLabs voice ID in the Hesa sample.

- 2026-12-31 10:37 UTC · 2011267. Confirmed live first call and hand shot, corrected close-up aim. Jessie requests models now. Recovered Hesa and Tavi from handoff/2026-12-26/sisters/sisters.bundle at fe15533. Bring the character, hair and gown files forward without replacing the current coat and cloth engine.

- 2026-12-31 10:42 UTC · Recovered Hesa and Tavi from the cast handoff. Their own faces, skin, hair and gowns now load for both routes. Eight mobile textures built and file checks passed. Checking the new cast on screen.

- 2026-12-31 10:46 UTC · Saved the body, hair and gown sources with model briefs and inventory. The draw test now checks the actor, hair and clothes in the close shots. Story and both controller routes passed before the model change. Eagle Eye is running before the cast and replay checks.

- 2026-12-31 10:48 UTC · 3148f01c. Eagle Eye passed all three levels, the save and page checks. Added notes to the crew, hands, eyes, clothing and phone work. Lab identifies both sisters and Soren. Waiting for draw, distance and wardrobe checks before the voiced replay.

- 2026-12-31 10:51 UTC · 28ce7281. Lab confirms both complete new bodies, hands and hairstyles draw without their old skins. The colour checks, both gown manifests, all eight compressed textures, 65 recorded takes and woods logic passed. Full-body sheets and voiced controller test next.

- 2026-12-31 10:54 UTC · c7611205. Added optional lab warm-up limit for software rendering. Current full run is still drawing the comparisons. Main advanced to 8bf6f9c4 with weather marks. Merge those changes before testing the voiced replay.

- 2026-12-31 18:02 UTC · 51c2ff5c. Merged weather release 8bf6f9c4, rebuilt 1.14.93 and checked syntax. The earlier lab stopped with the workspace after both model checks passed. Replaying Free on Paper, then checking the full sheets and controller regressions.

- 2026-12-31 18:05 UTC · 0e5d0cd0. Studio now knows Hesa and Tavi on a fresh island. Added the six timed S06 voices to the Studio file. Build, syntax, both studio roles, 65 decoded takes, 25 Keilan lines, old saves and scene logic passed. Voiced replay is rendering.

- 2026-12-31 18:08 UTC · 9adaa3a1. The live reach and paper shots drew both sisters, both hairstyles and both gowns, including Tavi seated in red. Saved the call, paper and hand pictures in qa/sisters-free. Continue through pursuit, retry and the lab.

- 2026-12-31 18:10 UTC · d50fb5c1. Voiced freed controller run passed contact, concealment, follow, confrontation, death and retry on the weather build. Added the last three pictures. See [both sisters](../qa/sisters-free/S12.png) and [the offer](../qa/sisters-free/S06.png). Character lab running, held route queued.

- 2026-12-31 18:14 UTC · 2ac9ec1c. Checked the [cast from four angles and walking](../qa/sisters-look/4-whole.jpg). Hesa wears blue and an apron with plaited waves. Tavi wears red with a low bun. Checking distance, reloading and seated poses next.

- 2026-12-31 18:18 UTC · de230a84. Distance, fallback, mobile reload and gowns passed. The arm check failed at 15 to 25 degrees. The test now asks for neutral arms and the standing solver uses each fitted body’s clearance instead of the old skirt. Build and scene logic passed. Lab rerun queued, then controller regressions.

- 2026-12-31 18:22 UTC · fe9d1d4d. The lab verified the skirt shader and both seated heights but exposed clipping in the later slump16 pose. Fitted gowns now use the lower knees from bowls16. Rebuilt and checked syntax. Repeating the arm check and then the seated pictures.

- 2026-12-31 18:25 UTC · 2482d0ef. The neutral arm rerun passed at 8.6 and 12.1 degrees for Hesa and 6.1 and 10.4 for Tavi. Distance fallback, simulated phone release and reload, and page checks passed. Seated close-ups running, then the remaining regression queue.

- 2026-12-31 18:28 UTC · d30af188. Both [seated views](../qa/sisters-look/10-seated.jpg) now cover the knees. Both model checks, neutral arms and page checks passed again. The earlier lab failure is resolved. Smooth Frame and Dragon Tree next.

- 2026-12-31 18:33 UTC · d4bcf314. Smooth Frame failed three scaler checks with my low-quality setting, which caps the range at 0.60 to 0.65. Retrying at the default quality after Dragon Tree with the same assertions. Fixed steps, phone shadows and page checks passed.

- 2026-12-31 18:37 UTC · ecb7a8d4. Dragon Tree reached the spring on island 905357006 and is painting the warm-up frames. The alternate graphics profile for the next scaler run restores the normal resolution range. No new game edits.

- 2026-12-31 18:42 UTC · 3fd9ddbe. The tree, light and retired scan checks passed. The software renderer needs minutes for six frames. Added FULL=0 to test the incremental builder between GPU paints, preserving every assertion, controller walk and camera capture. Use this if the full run times out.

- 2026-12-31 18:46 UTC · 38ee0556. Full-tree rendering timed out during near-mesh preparation. The normal quality test now reports a 60 to 100 percent scale range and passed the pixel ratio check. Sampled tree retry queued, followed by the story tests.

- 2026-12-31 18:49 UTC · a6a87e59. Smooth Frame passed all checks with normal quality. Main now uses 97 for the shore. Free on Paper continues as 98 and preserves that claim. Integrating the shared movement release as 1.14.94 while the tree retry runs.

- 2026-12-31 18:50 UTC · 9e0439ed. Integrated 600df056 with the shoreline claim and village movement intact. 1.14.94 builds, both role checks, six Studio lines, 65 voices, both woods routes and old saves pass. Dragon Tree is testing its near model, then story regressions.

- 2026-12-31 18:54 UTC · 8bb23d98. All six tree shots, seven approach directions, 33 nearby collisions and strips passed. Low graphics draw distance was 15.3 m, below the desktop assertion. Retesting built at default quality. Restored the missing validation directory for the audio report. Story choice in progress.

- 2026-12-31 18:59 UTC · 4e028c82. Audio report and held arrival passed. First Light passed testimony, reunion and save checks, then timed out reading the personal conversation at sisters-story.cjs line 140. Checking the current dialogue selector and the dark route.

- 2026-12-31 19:03 UTC · 4875a27b. Dark Path passed the crew and family conversations, payments, songs and listening checks. First Light rerun now stages a nearby off-duty speaker and checks that the real conversation opened after loading. Gameplay safety checks unchanged. Held, full-quality tree construction and the final freed replay follow.

- 2026-12-31 19:07 UTC · 0dd04c86. First Light passed all 12 groups after the fixture correction. The Dark Path passed all 14. Saved the First Light report. Checking the held cast at S06, then the desktop tree and final voiced route.

- 2026-12-31 19:11 UTC · 11cde8b8. Held S06 drew both complete models and passed the controller retry. On this slope the held camera cut off Hesa’s face. Extended the existing fallback to that angle, rebuilt 1.14.94 and queued a new capture. Merged the latest 97 shoreline notes.

- 2026-12-31 19:16 UTC · e18eda4b. The desktop Dragon Tree build passed distance, identical geometry, all three detail levels and page checks. The camera, collision and strip checks passed on low. Final controller replays running on the slope fix before publishing.

- 2026-12-31 19:18 UTC · 4fddcf07. Final freed controller replay passed through the death retry. Merged the latest shore tracker with no game changes. The held camera retest is running. Inspect its S06 picture before publishing.

- 2026-12-31 19:22 UTC · 27116257. The final held camera capture and retry passed with both sisters and their gowns. Release checks passed with the software settings and retests documented below.

## Earlier notes

Work on gameplay/first-light-landing. Read AGENTS.md and CLAUDE.md. Update this file in each checkpoint and push to that branch immediately. Keep main for the reviewed release.

## Freed version · original planning notes from 22 Dec

[Script and dialogue sheet](scripts/lisuna/day-02/the-sisters-free-on-paper/README.md)

- **Purpose:** the woods scene for a player who answered “No. I paid the notary for their letters of freedom.” The original stays for “Yes.”
- **Finding:** `055zzr-sisters-ask.js` and `055l-two-women.js` save the answer, but `055zzzm-sisters-wood.js` never reads held or freed. Both answers play the held scene.
- **Decision (Jessie, 22 Dec):** they are “technically free” but “not really free”: women in that time, not Castilian, and Hesa “still being forced to marry that man.” The freed version says the marriage aloud in Castilian; the original keeps it hidden.
- **Decision (Jessie, 22 Dec):** the man is **Gil**. Mateo knows and says nothing, because Gil is keeping secrets for him.
- **Decision (Jessie, 22 Dec):** “When they bought those women, Mateo did want to help them, but Gil had other intentions.”
- **Decision (Jessie, 22 Dec):** Mateo can help Hesa, but it hurts him; leaving the sisters alone is in his best interest. His story builds toward that choice (`MATEO.md`, section 2). Not scripted yet.
- **Decision (Jessie, 22 Dec):** both paid. Gil bought Hesa, meaning to marry her; Mateo bought Tavi to keep them together (confirmed). The arrival note in `055l-two-women.js` says Mateo bought both. Change it when building.
- **Decision (Jessie, 22 Dec):** this backstory applies only when the player frees them at the title. Freeing them later stays possible, at a cost; see `MATEO.md`, section 2.
- **Decision (Jessie, 22 Dec):** helping the sisters in any way damages Mateo with Gil, and Gil is the one who helps him advance the most. Gil is not built that way yet (`MATEO.md`, section 2).
- **Companion script, 22 Dec, not built:** [What Did He Say](scripts/mateo/voyage/what-did-he-say/README.md), the same silence from Mateo's side on the voyage. Its README lists what needs approval.
- **What follows (Jessie, 22 Dec), planned, not built:** Gil kidnaps Tavi after she gets home. [plans/MATEO-TWO-ROADS.md](plans/MATEO-TWO-ROADS.md).
- **Done (22 Dec):** Mateo can no longer court or marry Hesa or Tavi for love (`055l-two-women.js`; Jessie: “cut it”). Old saves keep an existing marriage. The Dark Path bargain was removed later the same day.
- **The rule (Jessie, 22 Dec).** Hesa, the older sister: enslaved, she dies; freed, she is forced to marry **Gil**. Tavi, the younger: freed, she gets home; enslaved, she gets home only if Lisuna carries her, and otherwise Gil and another man kill both sisters (Jessie, later on 22 Dec). Mateo never marries either of them; the Dark Path bargain was removed from the game the same day. This replaces “keep Hesa's fate open” below. She dies on the night of *Two Steps Out*.
- **Decision (Jessie, 22 Dec):** Hesa is autistic. How to write her: [research/two-sisters.md](research/two-sisters.md).
- **Decision (Jessie, 25 Dec):** she “is autistic and is taken advantage of and chosen for marriage because of how she looks”, and the two new models change places: Hesa has the long oval face, lighter brown skin and loose waves; Tavi the broad round face, deep brown skin and low bun. Clothes and heights stay with each of them. It is Gil's eye that chooses, never the game's.
- **Decision (Jessie, 22 Dec):** there is "no actual closeness" between Mateo and Gil; "they bond over cruelty." Gil thinks they are friends. He reminds Mateo of the man who brought him up, "so he loves and hates him."
- **After that:** [Four Men](scripts/mateo/ash-vale/four-men/README.md), where the camp blames the Keilan for Gil. Not built.
- **Next script:** [What You Paid For](scripts/mateo/ash-vale/what-you-paid-for/README.md), where Gil wants Tavi back. Not built.
- **Tests (22 Dec, the cut marriage):** the new courting check in `tests/sisters-story.cjs` passes. On the merged build the whole test passes on First Light and on The Dark Path. Earlier First Light runs, with and without this change, sometimes stopped later, at the plans and wages; cause found later the same day, below. Also passing: story, sisters-ask, kill-memory, dragon-tree, smooth-frame, eagle-eye.
- **Tests (22 Dec, the cut bargain):** build and syntax check pass. `sisters-story` passes on First Light and The Dark Path (with a new check that no bargain is offered), and `sisters-ask` and `story` pass.
- **The on-and-off failure, solved (22 Dec):** at the wages and supper steps a sister had fallen ill by chance during the test, and an ill sister refuses a walk. The game was right. The test now sets those conditions first.
- **Scripts:** the Word document was rendered and looked at.
- **Next:** Jessie reads it and settles the open list in its README. Then add it as a second version of the same encounter, choosing by the saved title answer (`ownSlaves16`), and play both answers on the controller.

## The two missing scenes (Jessie, 22 Dec 2026)

1. **Hesa's bargain (freed): written on 25 December, not built.** Jessie liked three of its ideas on 26 December: a real name opens Tavi's door, Hesa's hair stays covered from the wedding until she uncovers it herself, and *the page*. The rest waits for their read. [What She Said](scripts/mateo/ash-vale/what-she-said/README.md). She agrees to marry Gil if he lets Tavi go home. Tavi goes once she is well enough to walk. Then Gil breaks his word: [What You Paid For](scripts/mateo/ash-vale/what-you-paid-for/README.md). Its last part, *the page*, is Hesa's own: with Gil gone she has her words put right, and leaves.
2. **Hesa's death (enslaved): approved by Jessie on 22 December, built on 23 December.** [Two Steps Out](scripts/lisuna/later/two-steps-out/README.md), played as Lisuna, and the days after it. How it was built and tested: [plans/TWO-STEPS-OUT-BUILD.md](plans/TWO-STEPS-OUT-BUILD.md). After that night Mateo no longer gets the old talks, suppers or lessons with Tavi, and the night when both sisters used to be brought home by the family is gone.

## Resume here · gameplay checked at 5c1e47b

[In-game frames](../qa/sisters-wood/README.md) · [Living story brief](https://github.com/jessieharoramosjhr-beep/Esmaru-/blob/docs/repository-organization/docs/briefs/current/STORY-SCRIPT.md) · [Screenplay and dialogue](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts/lisuna/day-02/the-sisters)

Day 1 ends with the ship. After either fold choice on Day 2, stay with Lisuna and approach the woodland refuge in the free afternoon. The encounter is missable. On Day 3, breakfast with Ralena recalls what Lisuna actually experienced before the attempt on Mateo. Leave the freedom route to Álvaro.

Both browser runs passed on 905357006. Desktop followed the spring route through the reach, concealment, escort, resistance, death and retry. The phone layout followed dusk without reaching, then capture and retry. Both restore Hesa beside Tavi at the names. These are staged runs with a virtual Xbox pad, sampled rendering and accelerated waits. The eight rules tests also cover abandonment, save boundaries, line of sight, loss of the escort and reaching the holding point. The full trail to the holding point still needs a continuous manual playthrough.

From the repository root with Playwright and Chromium installed, run one browser at a time. Use SHOTS=none to keep existing pictures. Rebuild with python3 build.py after source changes.

```sh
node --check game/hollow-hearth.js
node tests/sisters-wood.cjs
node tests/sisters-music.cjs
CHROME=/usr/bin/chromium node tests/sisters-wood-play.cjs
CHROME=/usr/bin/chromium DEVICE=iphone SHOTS=S03,S07,S12 node tests/sisters-wood-play.cjs
```

### Next work in order

1. Walk from the fold through the whole escort at normal speed on a physical controller. Try other island seeds. Check the riverbank, branches, hand contact, Gil's approach and whether losing cover feels fair. Review frame time on an actual phone. Start in [encounter logic](../source/main/055zzzm-sisters-wood.js) and [performance](../source/main/055zzzn-wood-performance.js).
2. Review the 43 recording rows and the screenplay approval gates with Jessie. Dialogue currently uses captions, spatial effects, Lisuna’s recorded reaction and the sisters’ existing adaptive themes. Full cast recordings and approved Keilan lines remain outstanding. Keep Hesa’s fate open.
3. On every finished change update this section, rebuild if needed, run the affected tests and push the gameplay checkpoint. Refresh the separate script archive and catalog for new sources or captures. Keep the living briefs on docs/repository-organization.

## Sources and decisions
- [S] Jessie’s *The Sisters — Playable screenplay, shot sequence and Codex implementation handoff*, parts I–IV, and the subsequent direction. Day 1 is the ship. Day 2 is the optional encounter at the nearest reachable dragon tree to Lisuna’s woodland refuge. Day 3 is her attempt on Mateo. Keep both fold choices. Ralena’s memory stays separate.
- [S] docs/briefs v1.10 Game Bible, Gameplay and Controller, Development Notes, Reference Art, playtest captures and log. The player looks and moves on the real seed. Use its world light, cloth, eyes, props and bodies. docs/island art standards, expansion and photo briefs inform the terrain under the newer docs/ISLAND-1495.md.
- [S] Language and Mainland Peoples briefs, docs/research/two-sisters.md. Preserve personal names, ages and saved identities. Distinguish translation from comprehension. Lisuna only speaks Keilan. English in her rows is a writer's gloss only. No invented words or English VO. The imposed names are heard in context. Private history stays out of the scene.
- [S] Music brief and game/audio/music/sisters/RESEARCH-AND-CREDITS.md. Hesa carries the breath call, Tavi answers on struck wood. Reserve the duet for elsewhere. Silence matters when someone can hear them.
- [G] Use the real landing and an occupied crew watch position as the observable holding point. Do not imply a building before one exists. Keep the story ledger keyed by the actual women, apart from Álvaro’s freedom route and Founder status. Hesa's later outcome remains undecided. Only Tavi eventually returns and recognizes Ralena. Never offer a shared rescue in this chapter.

## Implementation

[Script archive](https://github.com/jessieharoramosjhr-beep/Esmaru-/tree/script/docs/scripts) has the unchanged originals, a 43-line recording sheet, and the file catalog. Keep originals and review sheets organized there. The freedom story is played as Álvaro. This optional encounter runs exclusively as Lisuna.

- 055zzzc opens 055zzzm on spring and dusk. 055zzzn draws the original women in scene-only dress, layers the poses, frames the responses and plays the existing score. 055zzzb passes through held controls, the island lens and shared spatial mix. 055zzze yields walking thoughts while the encounter is active.
- On seed 905357006 the refuge is at 118.5, 138.5. The dragon tree is at 116.5, 137.5. The updated riverbank is at 122.5, 130.5. These are QA coordinates only. Go west from the fold. Wait for Hesa's reply, then use Y/E near either woman. Reach during the warning with a fresh Y/E facing Hesa or do nothing. B/C is crouch. Cover and sight matter.
- [G] Hold RT/F during the arrival or escort to commit. Stop resisting for capture or press again after the knife comes out for death. Both use Mission failed. Retry at the names, without replaying the strike, or skip after three losses. Mid-contact reloads also go to the names. A later decision about Hesa remains open.
- Build, bundle syntax, sisters music and Node lisuna-days, lisuna-talk, lisuna-warning and lisuna-cinema passed. No throwable interaction exists on this walk. Noise turns attention but cannot unlock a rescue.

<details>
<summary>Development history · superseded tasks and earlier test runs</summary>


### Branch regression

Run `node tests/sisters-wood.cjs`. Seven checks pass including a newly fixed case where exposure at the clearing used to prevent later detection during pursuit. A stationary witness loses the trail. Standing up beside the guard exposes Lisuna even after a previous encounter. Rebuilt and syntax checked. The preliminary island story and smooth-frame controller runs passed. Continue with the browser fixture for images and both pad outcomes.

### Tracking regression during the island checks

[S] In the seed 905357006 controller run, Eagle Eye acquired the deer and then a passing dove replaced it. The recorder supports five ground species and the selector used to accept every animal. [G] In 055zjx share one eligibility check between the recorder and selector. Birds retain wildlife marks. Build and syntax pass. Rerun eagle-eye.cjs on the same seed to confirm trail retention and experience.

### Performance and file review

Added the captured facial layers for listening, fear and the challenge, and Lisuna’s existing nonverbal pain take for the single impact. The Keilan mutter in the archive carries a different meaning from the supplied line, so do not silently substitute it. Build and bundle syntax passed. The file check found 1,218 readable gameplay paths at this checkpoint, valid JSON and intact ZIP and DOCX containers. Leave same-content runtime copies in place. AGENTS.md records the script library workflow. Use the script branch catalog to navigate the project.

## Earlier capture log · issues addressed below

- Side branch gameplay/first-light-landing, script sources in the separate script branch. Read 055zzzm and 055zzzn, then `tests/sisters-wood-play.cjs`. Run from the repo root with `CHROME=/usr/bin/chromium node tests/sisters-wood-play.cjs` and then `CHROME=/usr/bin/chromium DEVICE=iphone node tests/sisters-wood-play.cjs`. One browser at a time. Outputs to qa/sisters-wood. The fixture stages the appropriate free afternoon, places Lisuna on the test marks, accelerates dialogue and samples paints. The Xbox controller drives talk, reach, crouch, following, challenge and retry.
- First browser run on seed 905357006 reached S10 with Hesa, Tavi and Withheld playing on cue. S12 timed out. The fixture moved inside a trunk near (116,136) and the route passes through the trunk. Fix the mark and NPC routing. The shots also show long chemises overriding skirt dye (006), knees through Tavi’s dress and the Tavi close-up falling back to Hesa. Fix and recapture before checking in images.
- Story, smooth-frame, dragon-tree and sisters-performances passed. Rerun eagle-eye after c849ffa. The older sisters-story launcher targets a retired menu, so test its updated The Story entry with FULL=0. No main release until approvals in the screenplay.

### Follow-up on the first capture

- Adapted tests/sisters-story.cjs to use The Story, skip the opening for this specific regression, and choose Álvaro’s letters of freedom. FULL=0 node tests/sisters-story.cjs passed all 11 groups, including status checks, save round trip, journal, captivity, separate arcs, score priority, performances and the listening page. Running a copy in a scratch directory with a game symlink keeps validation output isolated.
- 002 now accepts an optional set of blocked columns for findPath. Only the two woodland routes pass it. They exclude trunk columns and Tavi’s seat. The escort spaces both crew members ahead of the sisters. S12 fixture finds a dry mark in sight of the guard. 011 supports linen sleeves on the kirtles, and 055zzzn adjusts Tavi's stance, the lens and the grab with a captured finger curl. No wardrobe mutation on the saved women.
- Rebuild, node --check and node tests/sisters-wood.cjs passed. Desktop capture rerunning on the current bundle. Next inspect S03, S04-tavi and S06, verify the challenge and retry, run the phone and eagle-eye checks, then commit the accepted screenshots. Use SHOTS=S03,S04-tavi,S06,S12 for a partial recapture. No dialogue audio has been generated.

### Desktop pad pass and restart correction

- The real Xbox fixture on spring reached S01, S03–04, S06, S07, S10, S12, death and a single retry UI without page errors. On retry the trace showed Hesa on the approach path. Only DORMANT should initialize there. Restored her to Tavi’s side and asserted this on reload and retry. Rebuilt, syntax and state tests pass. Next check the dusk/no-grab/capture phone run and rerun desktop after the latest wardrobe and lens adjustments. The new bank scan found a real riverbank at (122.5, 130.5) on 905357006, superseding the earlier spring route.
- The first dye pass shifted Tavi’s skirt to beige for her saved complexion. Select a contrasted madder from the existing palette system. Widen the search for a clear view of Tavi. Check S04-tavi for shot 17 or a valid live fallback. Review final images before staging qa/sisters-wood. Use the latest test instructions above. Archive the selected shots and test report in script after the gameplay push.

### Dusk check on phone layout

DEVICE=iphone SHOTS=S03,S07,S12 CHROME=/usr/bin/chromium node tests/sisters-wood-play.cjs passed with no page errors on 1078646. This is Chromium emulation at 844 × 390 CSS pixels, reduced motion, and virtual Xbox input. Verified no grab or forced strike, hidden arrival, following, capture and a single retry at the names with Hesa at (115.5, 137.5). See qa/sisters-wood/iphone-S07.png for the two dyes in the same frame. Real device frame time and recording review are open. Next rerun Eagle Eye, finish the confrontation blocking and check the full desktop set.

### Confrontation blocking

On commitment Gil stops, then takes a solved path toward Lisuna as he answers. Advancing the knife and reaching for her follows the spoken cue. A fresh RT/F after commitment is now labelled Fight back. The sisters continue up the path while he turns. The original hold alone still leads to capture. State tests pass. Recheck S12 and the failure screens after rebuilding. The phone run above predates this motion adjustment.

### Day 3 continuity

Both branches now return to Ralena on the third morning, before the attack on Mateo. Replaced Asha’s outdated two-evening greeting. The private thought at breakfast only occurs after the player heard the imposed names. The grab route recalls the sleeve. The other recalls the names in two circles of crumbs. [G] These are silent English narrative glosses. No new VO or knowledge for Ralena. Updated the existing cinema reaction rule and tests for the new heading. lisuna-days, lisuna-cinema, lisuna-talk, sisters-wood, build and bundle syntax pass. Continue with the outstanding browser captures and catalog.

### Regression follow-up

The controller rerun of Eagle Eye at 905357006 passed with ten visible prints after focus closed, the same deer tracked, 15 XP gained, save/load intact and zero page errors. Story, smooth-frame and dragon-tree also passed. Updated LISUNA-DAYS and LISUNA-HANDOFF for the corrected morning and archive links. Final capture pass on 5385eb5 is in progress.

### Reviewed frames S01–S07

Desktop at 5385eb5 shows Hesa fetching water, the two contrasting wool dyes and linen sleeves, the correct close-ups (Tavi shot 17), branch gesture, one contact and the crew arrival. Captures under qa/sisters-wood are sampled WebGL frames. The old test aim walked straight into the tree on the next beat, which could lose the escort. The test now starts the follow from the clear side and uses the analog stick. Movement toward the group is required. All eight rule checks pass, including watching while backing away. Run SHOTS=S10,S12 CHROME=/usr/bin/chromium node tests/sisters-wood-play.cjs for the remaining desktop shots. The living library was updated separately on docs/repository-organization (da703fa), with its 1,185-path checker passing.

</details>
