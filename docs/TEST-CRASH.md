# The test browser's memory crash (fixed 16 Dec 2026)

**Maintenance — [Development Brief](briefs/current/DEVELOPMENT-BRIEF.md).** Preserve failure history and reproducible evidence; date fixes and distinguish confirmed result from hypothesis. Record date, source, status and resulting changes in the corresponding living brief and handoff; avoid duplicate canon. See [documentation index](INDEX.md).

In about half of all browser test runs the page died ("Target crashed") about 3 minutes in, soon after the game handed
control to the player. Tests retried, so suites still finished, but runs were slow and some never passed.

## What it was
The kernel's own log names the process it killed:

    Memory cgroup out of memory: Killed process 8800 (chrome-headless) ... anon-rss:8746940kB ... oom_score_adj:0

Process 8800 is **Chrome's browser process**, not the game's renderer. That is Playwright's headless shell
(`chromium_headless_shell`), the default for `chromium.launch()`.

**What was measured, with a sampler of every Chrome process's private memory each second:**
- The browser process climbs to 2–6 GB and back, again and again while the island loads. On the last climb it reaches
  8.7 GB and the cgroup kills it.
- The game's renderer sits at 2–4 GB.
- Chrome's own memory-infra dump of the browser process accounts for only about 100 MB of its allocators. The rest is
  memory none of its allocators report.

**What it is not.** Each of these was measured, not assumed:
- **The game's JavaScript:** the JS heap is 100–450 MB.
- **WebGL buffers:** about 200 MB.
- **2D canvases:** about 10 MB.
- **Decoded audio:** about 84 MB.
- **The game's storage writes:** each 5 s, a few small `localStorage` keys and no large IndexedDB writes.
- **Console and network traffic:** about 90 requests (50 MB) per load, and a handful of console lines.
- **The DevTools protocol traffic between the test and the browser:** a few hundred small messages.
- **Pointer events:** only a few reach the page. The dump's "PointerEvent" label for 692 k objects in the renderer's
  Blink heap is not borne out by counting the events the page actually receives.

**The same run on the full Chromium build** (`channel: 'chromium'`, Chrome's new headless mode) behaves differently:
- the browser process stays at about 36 MB;
- the renderer stays under 1 GB;
- the island loads in well under half the time;
- no crash.

## The fix
`tests/wild-arrivals.cjs`, which every browser test goes through, now launches the full Chromium build by default.
- `FULL=0` goes back to the headless shell, for comparison.
- `PERSIST=1` (a profile on disk) still works. With the headless shell it helped only partly: the browser process still
  reached 1.8 GB.

**Gap:** why the headless shell's browser process grows is not known. It's inside Chrome's headless shell, not the
game. On players' phones and desktops the game runs in a full browser, which is the case the full build reproduces.

## Tools left in the harness
- `STALL=1` beats every second. When the page stops for 5 s, it pauses it through the debugger and prints the stack
  with its script name.
  - Long gaps came back with the first JS that ran after native work (a `pointermove` handler), so they were native
    stalls, not game loops.
- `TRAFFIC=1` prints console messages and requests every 10 s.
- `MEMDUMP=MB` takes one memory-infra dump of every process when the browser process passes `MB`, and prints the biggest
  allocators. It doesn't work with `PERSIST`.
- `ECHO=1` prints in-page `[probe] …` lines. `PRE_INIT=file.js` injects a probe.

**Side finding:** `ib82Mesh` builds 1–4 MB vertex arrays for each new instanced mesh name for minutes after the start.
They are cached per name, so this is first-use cost, not a leak.
