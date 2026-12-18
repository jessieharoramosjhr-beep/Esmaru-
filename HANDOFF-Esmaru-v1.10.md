# Esmaru 1.10 · Neighbours and Common Ground

This release connects everyday settlement needs to a persistent elected neighbourhood voice, and refines the existing controller, terrain and phone budget systems. It builds from `eda151c72fb3c7ee0171e076b0fe22cc03414d07` (1.9.1). The final release validation and package receipts identify the exact tested/pushed build.

## Shipped behaviour

- After the first settlement chapter, or in ordinary Survival, communities with at least four eligible adults can petition over actual food, water, housing or blocked shared access. Requests use existing residents, shared stores, home assignments and access checks.
- Actual residents walk to a meeting. A majority of eligible adults, minimum three present, is required. Missing quorum postpones the vote with an explanation. Nominees must arrive; children do not work, stand or vote in this system.
- One recorded ballot per present eligible adult. Relationships, existing useful work and trusted support influence the choice. The player can back a nominee with four real bag portions and cast an adult ballot at the meeting, but cannot select the winner directly.
- Named vote records, a bounded election archive, promises, help and political responses persist. A spokesperson is an informal neighbourhood representative, not a replacement for existing settlement government.
- A cook converts a real catch and fuel into a portion at a real hearth. Arriving residents consume actual ready stock once each. Hand delivery lets the player feed someone who cannot attend; B cancellation spends nothing. A food request resolves only after every current living member has been served.
- Recognizing/rejecting an elected voice records relationship and memory consequences. Free neighbours may refuse new voluntary building work while a rejected assembly remains unresolved. Existing commitments continue; compulsory labour law is not rewritten. Public challenges and broken promises remain visible after later solutions.
- Community membership survives errands beyond the noticeboard radius. Notices respect nearby ground-level discovery. Conversations, notices, activities and ledger read the same request. Existing comprehension/interpreter checks remain in force.
- Creative pauses decisions and pending deadlines, including open promises. Buildings, residents, ballots and obligations remain after returning to Survival. The natural Empty Sandbox and existing town-story adaptation remain.

## Controller and world fixes

- Action state is derived from the live owners; no second stored movement lock. B cancels transient work/restraint through the existing dispatcher. Removed/dead targets clear safely. Valid knockdown, custody and defeat are retained.
- Home preflight checks a clear outside approach with the existing support/collision model and, where paving is nearby, the existing pathfinder. Isolated homes remain possible and explicitly need a connection.
- Blocked blueprint markers no longer leave terrain behind. The failed-placement transaction restores cells, height maps, grade/override records, trees, saplings, flora, scatter flags and saved edits; support caches invalidate.
- Missing transient block targets no longer crash the interaction prompt/use handlers.
- The existing phone budget now remains active during conversations/films. It reserves the actual speaker and selects at most 24 people, with bounded mesh/head/cloth caches. Distant ordinary AI updates are cheaper; urgent actors retain priority. Ended assembly roles release their priority flags.
- Low-resource ChromeOS receives a one-time lightweight preset. This does not repeatedly override a later user preference.

Keep the agreed controls: Menu pause, hold Menu Creative tools, Down Build Book, hold Down Inventory, A select, B leave/cancel, Y interact. No new layout selector or touchpad requirement.

## Source and build

`source/hollow-hearth.js` is canonical readable source. The two new named blocks are owned by `codex`; the phone-budget refinement edits the existing owner block rather than adding another scheduler. `source/neighbourhood-stories.js` is a pure persistent model loaded before main; `build.py` compiles whitespace only and copies that model. Names remain available to hooks and QA.

Run `ESBUILD=/absolute/path/to/esbuild python build.py`, or put esbuild on PATH. Run `node check-assemblies.cjs` for the pure model. The full repository browser harness/fixtures and results are retained in `release-validation/esmaru-v1.10`; the code download includes compact evidence, not private browser storage fixtures or screenshot documents.

Every root launcher reaches 1.10. Old launch URLs are redirects, not separate game builds. Cache and tagged scripts share `esmaru-1.10-neighbours1`; the existing manifest identity, origin and browser save namespace remain. No automatic world erasure. Old-save conversion is not a release goal; current new-world Save/Continue is tested.

## Validation and scope

See `validation/validation.json` for the final exact checks and hashes: full first-settlement controller chapter; shore/canoe, fishing and discovery; current Continue and responsive journals; Creative/menu music and guide exit; new election, provisions, refusal, hand delivery, deadlines and persistence; hillside placement/rollback and crowd scheduling; 21 readable-source cohesion regressions; hook differential/API checks; and offline/cache lifecycle.

Testing runs real Chromium/WebGL with a simulated standard Xbox gamepad. Some positions, resources, clocks, medical states and roles are staged. Wildlife is disabled in the prolonged civic fixture to isolate its resource/election checks; this does not change the shipped game. The crowd check counts submitted bodies and scheduling priority, not GPU timing or physical memory. No physical iPhone 13/Safari, Chromebook or controller certification is claimed, and not every later branch or ending was exercised.

The active audio collection is unchanged: 101 current recordings plus ambience, aftermath cues, supporting files and licenses. The lean download omits three unreferenced legacy exports and a duplicate manifest. Identical source/data modules now live only in game/; the canonical main and neighbourhood source remain in source/. Extract the code and audio ZIPs together at the shared `esmaru/game/` root. Bible, reference art, music/mainland/language briefs, gameplay/controller brief, development log and screenshot document are delivered separately.

## Historical boundary

The assembly is fictional informal mutual aid. Its voting rules are a gameplay choice, not universal historical Castilian suffrage or an invented claim about all African/Keilan societies. Council research is documented in the updated Bible/mainland brief. Existing cultural distinctions and language research are retained; no new reconstructed language, historical ritual, recorded singing or music composition is claimed in this pass.


## Archive and maintenance

This release handoff is historical. For current source/build and narrative state, start at [the living development brief](docs/briefs/current/DEVELOPMENT-BRIEF.md) and [handoff index](docs/handoffs/README.md). Preserve historical results and versions; add new progress in the active handoff.
