# Searchable source: Development-Notes.pdf

**ARCHIVE — generated reading companion, do not hand-edit.** Original: [Esmaru-v1.10-Development-Notes.pdf](../Esmaru-v1.10-Development-Notes.pdf). Original SHA-256: `467db86325b5849067cdb27948199bf2452e70dbef3a79b160ed7a124fa1d6dd`. Text extracted on 18 Dec 2026. Historical automated-contributor labels are normalized; the original retains exact attribution, images, formatting and tables. This is not a new canon edition. Current directions are in [living briefs](../current/README.md). For figures, source citations or uncertain layout verify the original. Regenerate if the original is replaced by a new approved version.

## Original PDF page 1

E S M A R U     /     FIRST ENCOUNTER     •     CAMPAIGN UPDATE

First encounter on the island


Campaign order

The decision at Three nights leads directly to a required mission. 055zzzc hands off to
055zzzg. The existing rewind begins only after the refuge. The actor changes, props,
cameras and journey all share the generated world.


Chapter state

The five resumable legs are ambush, paleFight, flight, homeward and escape. The story
record holds the selected places, injury, weapon ownership and signal. The founder’s
original identity and inventory stay separate from the temporary actor.

Performance

The 031 renderer supports belt and airborne flags. 055zzz7 shades cheek and lip marks
in rest coordinates. 055zi selects the captured watch, stalk and rake tracks. The human
stunt is posed by hand from the boards. Prop placement runs on the story clock even if a
frame is skipped.

Close combat

055zzzh extends ordinary melee. A late step creates a brief target-specific opportunity.
Retain existing armour, damage and martial progression. A heavy miss can consume
extra stamina to leave the exposed position. Mateo’s tutorial uses local health and
stamina.

Reproduction

Run python3 build.py with esbuild available. Check game/hollow-hearth.js with node
--check. Run tests/close-combat.cjs, tests/lisuna-days.cjs and tests/first-encounter.cjs
with Node. The latter uses a virtual Xbox pad. See docs/FIRST-ENCOUNTER.md for scope
and outstanding checks.


Current direction     /     Earlier editions follow for reference

## Original PDF page 2

           Findings, fixes and verification

 Esmaru 1.10 · Neighbours and Common Ground | 7 December 2026


 Each entry records an observed issue, the implemented correction, verification and remaining
 limits.
 Development findings

 The existing phone crowd wrapper bypassed its limit during dialogue and films. Updated that same
 owner-historical contributor budget to keep a 24-person cap and reserve the real speaker/filmed actor. Physical
 iPhone verification remains necessary.

 Old transient work/restraint states could outlive their target or lack a clear controller cancellation
 path. Added live-state validation and B cancellation through the existing world dispatcher. Current
 target removal and cancellation are being exercised in browser QA.

 A failed blueprint marker could occur after terrain flattening. Added a placement transaction that
 restores changed cells and edit records on failure; invalidates the shared support caches.

 Initial assembly development copied full political histories per actor update. Replaced that with
 shared cached group snapshots and only three nominee relationship lookups per voter.

 A timer-only election would have counted people who never reached the meeting. Added actual
 gathering tasks, a physical quorum and postponement with a visible reason. Children can share the
 meal but cannot stand or vote.

 Requests from distant unvisited communities could leak into the journal. Discovery now requires
 nearby ground-level presence; distant developments stay in their community history until
 encountered.

 A meal must feed real arriving people, including children. Portion records reject duplicate and
 non-member claims; promises retain fulfilled/broken outcomes.

 Verification results are appended after each controller run.

 Controller meal testing found that a resident could be served and then lose community
 membership merely by walking beyond the jobs board radius. Replaced positional membership
 with persistent affiliation; explicit Creative town affiliation can update it. Voting and meal records
 no longer lose residents during ordinary errands.

 Added a real consequence for refusing an assembly: neighbours can decline new voluntary
 construction contracts while its need is unresolved. Existing commitments continue. This does not
 release compulsory workers or rewrite the settlement's existing legal system.

 Placement preflight now uses the existing path finder to test a clear outside approach against
 nearby paving; isolated homes remain buildable and explicitly need a connection.

 Food deliveries originally required every resident to attend, which could strand a request behind
 watch, illness or construction commitments. Added explicit reasons in the ledger and a physical
 handover from the player's own bag. Cancelling a handover spends nothing; the same resident
 cannot claim another portion.


Esmaru 1.10 · Neighbours and Common Ground                                                                                1

## Original PDF page 3

 Per-portion autosaves and history messages were excessive during a large shared meal. Political
 records now keep bounded progress milestones, and changes within one JavaScript task share a
 single queued save.

 Historical vote rows now retain the voter's actual name rather than relabelling a departed resident
 as the steward. Election records retain the actual ballots and a bounded archive.

 A missing block ID in a transient interaction target could crash the prompt while a newly placed
 blueprint became active. Guarded absent block definitions in the existing prompt and use handlers;
 the hillside construction run then completed.

 Fault injection showed that reverting block cells alone left 179 modified height-map entries after a
 blocked marker. The transaction now restores height maps, terrain overrides, grade records, trees,
 saplings, flora and scatter flags too. The repeat test found zero changed cells/heights and identical
 saved edits, trees, flora and overrides.

 A promise made after election could be broken before its stated day, or remain open forever after
 an earlier challenge. Promise deadlines now advance independently and pause with Creative; late
 fulfilment cannot erase a broken promise.

 Temporary speaker/cook priority could remain after a request finished. The existing cached-task
 scan and load/reset now release obsolete role flags, including while Creative is active.
 Verified so far

 Current readable-source cohesion: 21 regression groups passed; hook differential/API tests passed.

 Actual offline installation/cache retirement and on-demand audio replay: three groups passed.

 Hillside controller construction, usable entrance, complete failed-placement rollback, 48-person
 dialogue submission cap, B exit and urgent-versus-distant AI scheduling passed.

 Full first-settlement controller chapter: 14 checks passed, including actual repair, one-day house,
 move-in, supplies, watch, morning report and Save/Continue data.

 Shore/canoe/controller regression: 19 checks passed, including shore start, boarding, fishing, map
 discovery and actual save state.

 The prolonged civic fixture initially let a wild aurochs kill the staged player during a meeting.
 Wildlife was disabled only in that targeted fixture to isolate voting and resource-transfer assertions.
 The shipped wildlife simulation is unchanged, and ordinary shore/journey tests retain the game
 world.

 The controller helper initially matched text on a disconnected old panel button. It now requires a
 connected visible focus before selection; this was a test-driver error, not a change to the game's
 bindings.

 The Continue assertion originally compared live attendance as if it were historical data. Attendance
 may change when a resident resumes moving. The test now compares the full persistent
 election/resource/promise record while allowing that one recomputed presence count to change.


Esmaru 1.10 · Neighbours and Common Ground                                                                                    2

## Original PDF page 4

 Final shore-to-water Dark Path controller walk: 98 route nodes, no stalls or recovery teleports;
 fishing basket timing, refund, Continue and death/boat ownership recovery passed.

 Current-save journal bounds passed at 844×390, 390×844 and 1280×800. Creative switching
 preserved the completed chapter, house title and duties.

 Pause/Creative menu playback, reuse, music zero, B exit, current controller guides and background
 buffer release passed.
 Final verification

 All 12 new community/controller checks passed on the frozen 1.10 build. The election recorded one
 vote per eligible present resident; rejection caused a real voluntary-work refusal. Five people ate
 from communal food, and 15 further real hand deliveries answered the remaining current living
 members. The refusal ended only after the request resolved. B cancellation, Creative deadline
 pause and actual Continue retained the relevant facts.

 All six hillside/crowd checks passed: controller placement and entrance, complete failure rollback,
 48 unbounded versus 24 phone-budget body submissions with the actual speaker selected, B
 conversation exit, and urgent AI preservation.

 Existing full chapter (14), shore/canoe (19), Dark Path journey (8), current save/responsive journal
 (5), and menu/music/guides (9) passed on the same main JavaScript hash. The 21 source
 regression groups, hook differential/API checks, two pure election-model groups and three
 cache/offline groups passed.

 No recorded JavaScript errors remained in the completed browser runs. All 143 audio files and all
 101 current recordings remain byte-identical. Physical-device performance and later branches are
 outside the evidence collected; no device-FPS or universal bug-free claim is made.
 Verification boundary

 Verified in real Chromium/WebGL with a simulated standard Xbox gamepad. Some positions,
 supplies, medical states and clocks were staged. This is not physical iPhone 13/Safari, Chromebook
 or controller certification, a measured FPS result, or a claim to have exercised every later story
 branch.


Esmaru 1.10 · Neighbours and Common Ground                                                                                 3
