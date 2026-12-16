# The test browser's memory crash (open)

In about half of all browser test runs, the renderer is killed for lack of memory (cgroup OOM, about 9 GB anon-rss)
about 3 minutes in, soon after the game hands control to the player. Tests retry, so suites still finish, but the cause
is not fixed. Findings so far, 16 Dec 2026:

- **Normal footprint:** a First Light start reloads once (the world resize, `hhResize`). After that the renderer holds
  2.2–4 GB under software WebGL (SwiftShader) at 1280 × 720.
- **What it is not.** Each was measured with in-page probes, and together they come to under 1 GB:
  - the JS heap: 100–450 MB (precise, `MEM=1`);
  - WebGL buffer data: about 190–290 MB;
  - 2D canvases: about 10 MB;
  - decoded audio: about 84 MB;
  - large typed-array churn: about 0.5 GB in total over the run.
- **What it looks like:** in a crashing run the renderer sat at about 3.4 GB and the page's timers stalled for about 80 s.
  Then, within 2–4 s, the renderer went past 4.6 GB, and the kernel killed it at about 9 GB.
- **What doesn't trigger it:**
  - The game left idle for 6 minutes never crashed (two runs).
  - Pressing A six times after the hand-over didn't crash it either.
  - So it is intermittent and not tied to one button.
- **Still to try:**
  - Chrome's native memory sampling (`--memlog`, or CDP `Memory.getSamplingProfile` with the sampling heap profiler)
    in a crashing run.
  - The GPU-process / renderer split with `--in-process-gpu` off, and texture uploads from images (decoded in the
    renderer).
- **Side finding:** `ib82Mesh` builds 1–4 MB vertex arrays for each new instanced mesh name for minutes after the start.
  They are cached per name, so this is first-use cost, not a leak.

Tools left in place:
- `ECHO=1` in `tests/wild-arrivals.cjs` prints in-page `[probe] …` lines while the game loads;
- `PRE_INIT=file.js` injects a probe.

The probe scripts used live outside the repo (scratch).
