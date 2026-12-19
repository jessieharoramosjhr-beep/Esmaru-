# Esmaru 1.10 playtest and development log

Each entry records an observed issue, the implemented correction, verification and remaining limits.

## First encounter and the controller

- On generated island 905357006 the pending ambush fixture in Chromium passed through the refuge and restored the founder. The run included a failed grip, the captured watch, a missed heavy, a paid emergency step, both shoulders, guard, a manual counter and the 82 ms vibration request. It also checked retry, the bone, the deliberate push, treatment, escape and the unfinished signal.
- The initial strike capture showed a visible gap behind Mateo. His revised step checks the ground and the new lens eases over his shoulder. The combined PIN=1 STRIKE=1 run confirmed the two actors were 0.82 m apart at the sampled hit. A single heavy reduced the stranger from six to three. The fight returned control to Lisuna.
- On separate attempts in that run, the shoulder drive led to three punches and a B release. The leg reap led to two kicks. An unattended pin expired without an extra attack. Both browser runs finished with zero page errors.
- See the first two pages of the screenshot PDF and qa/lisuna/encounter-*.png. Frames were rendered on demand in software with the virtual Xbox pad. No physical vibration, continuous frame rate, other seeds, pre-ambush campaign or telephone coverage is implied. Five separate software browser checks hit the time limit. See ../FIRST-ENCOUNTER.md.

## Development findings

- The existing phone crowd wrapper bypassed its limit during dialogue and films. Updated that same owner-codex budget to keep a 24-person cap and reserve the real speaker/filmed actor. Physical iPhone verification remains necessary.
- Old transient work/restraint states could outlive their target or lack a clear controller cancellation path. Added live-state validation and B cancellation through the existing world dispatcher. Current target removal and cancellation are being exercised in browser QA.
- A failed blueprint marker could occur after terrain flattening. Added a placement transaction that restores changed cells and edit records on failure; invalidates the shared support caches.
- Initial assembly development copied full political histories per actor update. Replaced that with shared cached group snapshots and only three nominee relationship lookups per voter.
- A timer-only election would have counted people who never reached the meeting. Added actual gathering tasks, a physical quorum and postponement with a visible reason. Children can share the meal but cannot stand or vote.
- Requests from distant unvisited communities could leak into the journal. Discovery now requires nearby ground-level presence; distant developments stay in their community history until encountered.
- A meal must feed real arriving people, including children. Portion records reject duplicate and non-member claims; promises retain fulfilled/broken outcomes.

Verification results are appended after each controller run.

- Controller meal testing found that a resident could be served and then lose community membership merely by walking beyond the jobs board radius. Replaced positional membership with persistent affiliation; explicit Creative town affiliation can update it. Voting and meal records no longer lose residents during ordinary errands.
- Added a real consequence for refusing an assembly: neighbours can decline new voluntary construction contracts while its need is unresolved. Existing commitments continue. This does not release compulsory workers or rewrite the settlement's existing legal system.
- Placement preflight now uses the existing path finder to test a clear outside approach against nearby paving; isolated homes remain buildable and explicitly need a connection.

- Food deliveries originally required every resident to attend, which could strand a request behind watch, illness or construction commitments. Added explicit reasons in the ledger and a physical handover from the player's own bag. Cancelling a handover spends nothing; the same resident cannot claim another portion.
- Per-portion autosaves and history messages were excessive during a large shared meal. Political records now keep bounded progress milestones, and changes within one JavaScript task share a single queued save.
- Historical vote rows now retain the voter's actual name rather than relabelling a departed resident as the steward. Election records retain the actual ballots and a bounded archive.
- A missing block ID in a transient interaction target could crash the prompt while a newly placed blueprint became active. Guarded absent block definitions in the existing prompt and use handlers; the hillside construction run then completed.
- Fault injection showed that reverting block cells alone left 179 modified height-map entries after a blocked marker. The transaction now restores height maps, terrain overrides, grade records, trees, saplings, flora and scatter flags too. The repeat test found zero changed cells/heights and identical saved edits, trees, flora and overrides.
- A promise made after election could be broken before its stated day, or remain open forever after an earlier challenge. Promise deadlines now advance independently and pause with Creative; late fulfilment cannot erase a broken promise.
- Temporary speaker/cook priority could remain after a request finished. The existing cached-task scan and load/reset now release obsolete role flags, including while Creative is active.

## Verified so far
- Current readable-source cohesion: 21 regression groups passed; hook differential/API tests passed.
- Actual offline installation/cache retirement and on-demand audio replay: three groups passed.
- Hillside controller construction, usable entrance, complete failed-placement rollback, 48-person dialogue submission cap, B exit and urgent-versus-distant AI scheduling passed.
- Full first-settlement controller chapter: 14 checks passed, including actual repair, one-day house, move-in, supplies, watch, morning report and Save/Continue data.
- Shore/canoe/controller regression: 19 checks passed, including shore start, boarding, fishing, map discovery and actual save state.
- The prolonged civic fixture initially let a wild aurochs kill the staged player during a meeting. Wildlife was disabled only in that targeted fixture to isolate voting and resource-transfer assertions. The shipped wildlife simulation is unchanged, and ordinary shore/journey tests retain the game world.
- The controller helper initially matched text on a disconnected old panel button. It now requires a connected visible focus before selection; this was a test-driver error, not a change to the game's bindings.
- The Continue assertion originally compared live attendance as if it were historical data. Attendance may change when a resident resumes moving. The test now compares the full persistent election/resource/promise record while allowing that one recomputed presence count to change.
- Final shore-to-water Dark Path controller walk: 98 route nodes, no stalls or recovery teleports; fishing basket timing, refund, Continue and death/boat ownership recovery passed.
- Current-save journal bounds passed at 844×390, 390×844 and 1280×800. Creative switching preserved the completed chapter, house title and duties.
- Pause/Creative menu playback, reuse, music zero, B exit, current controller guides and background buffer release passed.

## Final verification
- All 12 new community/controller checks passed on the frozen 1.10 build. The election recorded one vote per eligible present resident; rejection caused a real voluntary-work refusal. Five people ate from communal food, and 15 further real hand deliveries answered the remaining current living members. The refusal ended only after the request resolved. B cancellation, Creative deadline pause and actual Continue retained the relevant facts.
- All six hillside/crowd checks passed: controller placement and entrance, complete failure rollback, 48 unbounded versus 24 phone-budget body submissions with the actual speaker selected, B conversation exit, and urgent AI preservation.
- Existing full chapter (14), shore/canoe (19), Dark Path journey (8), current save/responsive journal (5), and menu/music/guides (9) passed on the same main JavaScript hash. The 21 source regression groups, hook differential/API checks, two pure election-model groups and three cache/offline groups passed.
- No recorded JavaScript errors remained in the completed browser runs. All 143 audio files and all 101 current recordings remain byte-identical. Physical-device performance and later branches are outside the evidence collected; no device-FPS or universal bug-free claim is made.

## Lisuna’s reactions and thoughts

- The reaction branch carried 30 files without playback. The new tests check the file list against the cue table, stop a pending clip on a cut, suppress cross-character playback and check English captions on and off. The night frame shows Keilan in gold above English in white. See ../CONTROLLER-FOLLOWUP.md for the controller checks.

### 1495 / Cliff Watch

A Home Screen player on iPhone 13 reported unsupported houses on downhill terrain. The browser reproduction on 905357006 showed a flat site. Tests now include a falling synthetic site and a virtual Xbox capture on the expanded island. See ../ISLAND-1495.md for replay instructions and outstanding device checks.
